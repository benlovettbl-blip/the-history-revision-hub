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
 *  - interwar_ww2 (Interwar Dictatorships & The Second World War, KS3)
 *  - cold_war (The Cold War & Global Flashpoints, KS3)
 *  - ks2_ww2 (World War II & The Home Front, KS2 Primary Pilot — KS2-fenced)
 *
 * Ethical & Provenance Guardrails:
 *  1. Zero Atrocity Gamification: EXCLUDED_MUSEUM_UNITS (e.g. `the_shoah`) never display or unlock artefacts.
 *  2. Zero Perpetrator / Hate / Torture Imagery: every exhibit represents civic life, culture, governance, science, or resilience.
 *  3. 100% Commercial-Cleared Authentic Museum Photography (verified via Eyes-First inspection & master_rights_database.json).
 *  4. Zero Multiple-Choice Tells (Hypotheses Anti-Bias): Every 6-exhibit unit MUST balance correct answers (isMatch: true) strictly 2×A, 2×B, 2×C in non-predictable order, keep all 3 option lengths closely matched (correct answer <= 12 chars longer than longest distractor; strictly longest in <= 2/6 exhibits per unit), and pass `npm run audit:museum-hypotheses`.
 */

import { KS2_UNIT_RELIC_COLLECTIONS } from './unit_relics_ks2.js';
import { KS4_UNIT_RELIC_COLLECTIONS } from './unit_relics_ks4.js';
import { getCrossBoardMuseumBridge } from './museum_v2/cross_board_bridges.js';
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
            text: 'A thief’s clipped coin shaved around its rim for spare silver',
            isMatch: false,
            note: 'Coin clippers pared tiny strips around the outer rim rather than cutting cleanly down the centre cross.',
          },
          {
            id: 'b',
            text: 'A coin snipped on purpose to make smaller change',
            isMatch: true,
            note: 'Spot on — before low-value copper coins existed, shoppers and traders snipped silver pennies along the reverse cross to make halfpennies and farthings.',
          },
          {
            id: 'c',
            text: 'A silver penny broken in half as a good-luck battle token',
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
            text: 'A master carpenter’s notched wooden measuring gauge',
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
            text: 'A parish calendar stick marking saints’ feast days',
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
            text: 'A soldier’s pocket gunpowder flask dropped on patrol',
            isMatch: false,
            note: 'Smart deduction from the flask shape, but thin soft lead moulded with a heart and flower came from pilgrimage shrines, not battlefields.',
          },
          {
            id: 'b',
            text: 'A noblewoman’s pocket bottle of rosewater perfume',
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
            text: 'A heavy metal cloak button lost from a knight’s tunic',
            isMatch: false,
            note: 'Good visual comparison, yet its wide 8.3 mm tapered centre hole was shaped to grip a wooden shaft rather than stitched thread.',
          },
          {
            id: 'b',
            text: 'A lead fishing sinker tied to a river eel net',
            isMatch: false,
            note: 'River net weights were usually folded lead strips — balanced discs like this turn up on dry farmland across almost every medieval village.',
          },
          {
            id: 'c',
            text: 'A spinning flywheel twisting raw fleece into yarn',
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

  ks3_migration_britain: {
    unitId: 'ks3_migration_britain',
    title: 'Migration to Britain Through Time',
    era: 'c. AD 43–1905',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: Was Britain Before 1905 Welcoming or Hostile?',
      prompt:
        'Using the six physical objects and buildings below rather than laws alone, pair one relic that supports each claim—then write your own Curator’s Plaque.',
      writtenRecordsTerm: 'royal statutes',
      claimA: {
        label: 'Claim A · Open Doors & Shared Heritage',
        text: 'Before 1905, Britain steadily absorbed newcomers into towns, crafts, trade, and everyday British streets.',
      },
      claimB: {
        label: 'Claim B · Control, Empire & Hostility',
        text: 'Welcome was never unconditional: royal power, slave-trade profits, prejudice, and social hardship shaped who stayed safe.',
      },
      synthesis:
        'Together, these six relics show both sides of migration history at once. Royal charters sheltered Dutch worshippers and Spitalfields designers enriched English fashion, yet Norman stone townhouses, elephant-stamped guinea coins, and Hackney’s blue plaque recall expulsions, empire, and stranded workers.',
    },
    exhibits: [
      {
        id: 'kmb_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Silver Penny of King Cnut (Cracked)',
        date: 'c. 1016–1035',
        lessonLink: 'Enquiry 1 · Early Migrants to Britain',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/migrants_britain/l01_b1_cnut_silver_penny_obv.jpg',
        archive: 'Royal Institution of Cornwall / Portable Antiquities Scheme (CC BY-SA 2.0)',
        mysteryClues: [
          { label: 'Material', value: 'Cracked hammered silver coin (early 11th century)' },
          { label: 'Design', value: 'Crowned king holding a sceptre on the obverse' },
          { label: 'Ruler', value: 'Struck for a Danish-born king ruling England' },
        ],
        mysteryPrompt:
          'This battered silver penny was struck nearly thirty years before the Norman Conquest—yet its ruler came from Denmark. What does a royal English coin minted for a Scandinavian king reveal?',
        hypotheses: [
          {
            id: 'a',
            text: 'Norse leaders only ever smashed churches and never governed towns or trade',
            isMatch: false,
            note: 'Coins funded royal laws and trade—raiders did not run national mints for twenty years.',
          },
          {
            id: 'b',
            text: 'Scandinavian kings ruled England and kept English silver trade running',
            isMatch: true,
            note: 'Correct — Danish-born King Cnut ruled England, Denmark, and Norway together, minting familiar English silver pennies across towns before 1066.',
          },
          {
            id: 'c',
            text: 'Roman soldiers still guarded northern stone forts during Cnut’s short reign',
            isMatch: false,
            note: 'Roman rule ended around AD 410, over six centuries before Cnut’s silver penny.',
          },
        ],
        placard:
          'Struck for Danish-born King Cnut (r. 1016–1035), this silver penny proves Scandinavian influence ran far deeper than 793 coastal raids. Cnut kept English laws, Church ties, and trusted local mints running—linking England inside a North Sea empire long before 1066.',
        revealHeading: 'What Raid Stories Miss',
        revealText: 'Monastic chronicles stressed sudden violence, while a hammered silver penny reveals stable taxes, trade, and rule by a Scandinavian king before William arrived.',
        debateSide: 'claimA',
      },
      {
        id: 'kmb_02',
        tier: 2,
        lessonIndex: 1,
        name: 'Jew’s House & Jew’s Court, Steep Hill',
        date: 'c. 1170–1180',
        lessonLink: 'Enquiry 2 · Medieval Migrants in England',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/migrants_britain/l03_b1_steep_hill_lincoln_stone.jpg',
        archive: 'Steep Hill, Lincoln · Photo: Tilman2007 (CC BY-SA 4.0)',
        mysteryClues: [
          { label: 'Material', value: 'Carved 12th-century limestone townhouses' },
          { label: 'Location', value: 'Steep Hill, right below Lincoln Cathedral' },
          { label: 'Feature', value: 'Rare Romanesque arched stone doorway built to last' },
        ],
        mysteryPrompt:
          'Most medieval townspeople lived inside timber-and-thatch huts—yet these carved stone houses stood right beneath Lincoln Cathedral. What do they tell us about medieval Jewish life before 1290?',
        hypotheses: [
          {
            id: 'a',
            text: 'Jewish families lived beside cathedrals and built rare stone homes',
            isMatch: true,
            note: 'Correct — stone townhouses beside Lincoln’s cathedral show an established, skilled Jewish community decades before heavy tallage taxes and the 1290 expulsion.',
          },
          {
            id: 'b',
            text: 'They were built as fortified castles by Dutch wool weavers after 1565',
            isMatch: false,
            note: 'Look at the carved Romanesque arch—these are 12th-century Norman-era townhouses in Lincoln, not Tudor weavers’ halls.',
          },
          {
            id: 'c',
            text: 'Medieval Jews were completely banned from entering English towns after 1066',
            isMatch: false,
            note: 'Kings invited Jewish families from Rouen right after 1066 to settle in London, Lincoln, and York.',
          },
        ],
        placard:
          'Standing on Steep Hill in Lincoln, Jew’s House and neighbouring Jew’s Court are among England’s oldest surviving stone townhouses (c. 1170). Built during the decades when Aaron of Lincoln funded abbeys and castles, they prove Jewish communities stood right at the heart of English cities—until Edward I’s 1290 expulsion emptied their streets.',
        revealHeading: 'What Expulsion Alone Hides',
        revealText: 'Focusing only on 1290 makes medieval Jews look temporary; carved stone houses prove they belonged in English towns for over two centuries.',
        debateSide: 'claimA',
      },
      {
        id: 'kmb_03',
        tier: 3,
        lessonIndex: 2,
        name: 'Dutch Church, Austin Friars, London',
        date: 'Charter 1550 (rebuilt 1954)',
        lessonLink: 'Enquiry 3 · Black Tudors, Strangers & Huguenots',
        accreditationCue: 'Complete Enquiry 3 Quick Check (60%+) or Gap Fill',
        image: 'images/migrants_britain/l06_src_a_dutch_church_austin_friars.jpg',
        archive: 'Austin Friars, City of London · Photo: Duncan Harris (CC BY 2.0)',
        mysteryClues: [
          { label: 'Location', value: 'Hidden lane inside London’s modern financial square' },
          { label: 'Royal link', value: 'Granted to Dutch Protestants by King Edward VI in 1550' },
          { label: 'Inscription', value: 'Dutch church sign carved above the stone bench' },
        ],
        mysteryPrompt:
          'Why would a Dutch Protestant congregation hold its own church right inside the busy City of London for nearly five hundred years?',
        hypotheses: [
          {
            id: 'a',
            text: 'It was built as a Norman royal tax office after the 1086 Domesday survey',
            isMatch: false,
            note: 'Read the clue on the wall: it belongs to London’s Dutch-speaking Stranger congregation granted royal charter in 1550.',
          },
          {
            id: 'b',
            text: 'Dutch merchants conquered London by sea during Queen Elizabeth I’s reign',
            isMatch: false,
            note: 'England invited Protestant refugees peacefully—never through a Dutch military invasion.',
          },
          {
            id: 'c',
            text: 'English kings sheltered foreign Protestants with royal charters',
            isMatch: true,
            note: 'Correct — Edward VI’s 1550 charter gave Dutch Strangers a permanent London home, surviving wars, plague, and rebuilding after wartime bombing.',
          },
        ],
        placard:
          'First granted by young King Edward VI in 1550 as a sanctuary for Dutch and Flemish Protestants fleeing religious persecution, the Dutch Church at Austin Friars still serves congregations inside the City of London today. Rebuilt after Blitz bombing, it shows how royal pull factors built institutions that endured for centuries.',
        revealHeading: 'What Short-Term Crisis Charts Miss',
        revealText: 'Even alongside guild complaints, a 1550 Stranger church still operating beside skyscrapers proves refugee roots ran deep into London’s core.',
        debateSide: 'claimA',
      },
      {
        id: 'kmb_04',
        tier: 4,
        lessonIndex: 3,
        name: '1686 Gold Guinea of James II (Elephant Mark)',
        date: '1686',
        lessonLink: 'Enquiry 4 · Black Georgians, Ayahs & Lascars',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/migrants_britain/l05_src_c_james_ii_elephant_guinea_1686.jpg',
        archive: 'Royal Mint Collection (Public Domain)',
        mysteryClues: [
          { label: 'Metal', value: 'High-purity gold coin minted in London (1686)' },
          { label: 'Tiny symbol', value: 'Look directly beneath the king’s bust on the left coin' },
          { label: 'Company', value: 'Stamped by the Royal African Company using West African gold' },
        ],
        mysteryPrompt:
          'Zoom closely beneath King James II’s portrait: a tiny elephant and castle sits on a British gold coin. What uncomfortable link does that miniature emblem expose?',
        hypotheses: [
          {
            id: 'a',
            text: 'Indian spice merchants minted British currency inside London’s Steelyard',
            isMatch: false,
            note: 'London’s Steelyard held German Hanseatic traders, not Royal African Company gold.',
          },
          {
            id: 'b',
            text: 'British royal coins relied directly on West African gold and slave-trade companies',
            isMatch: true,
            note: 'Correct — the elephant and castle stamped coins struck from gold shipped by the Royal African Company, which also trafficked enslaved Africans to the Americas.',
          },
          {
            id: 'c',
            text: 'It celebrated Lord Mansfield’s 1772 Somerset ruling against forced removal',
            isMatch: false,
            note: 'Look at the date: 1686—almost a full century before Mansfield’s 1772 courtroom ruling.',
          },
        ],
        placard:
          'Named after West Africa’s Guinea coast, this 1686 gold coin carries the tiny elephant-and-castle emblem of the Royal African Company—headed by James II himself. That company traded both African gold and enslaved human beings. Coins like this tie ordinary British pockets straight to the global empire challenged by Equiano, Sancho, and Somerset.',
        revealHeading: 'What Polite Georgian Portraits Hide',
        revealText: 'Oil portraits and tea tables looked refined, yet everyday gold coins in British pockets carried the mark of the Royal African Company.',
        debateSide: 'claimB',
      },
      {
        id: 'kmb_05',
        tier: 5,
        lessonIndex: 4,
        name: 'The Ayahs’ Home Blue Plaque, Hackney',
        date: '1900–1921',
        lessonLink: 'Enquiry 5 · Irish Famine, East End Jews & 1905',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/migrants_britain/l10_b4_ayahs_home_blue_plaque_hackney.jpg',
        archive: 'Hackney, East London · Photo: Matt Brown (CC BY 2.0)',
        mysteryClues: [
          { label: 'Location', value: 'Victorian brick townhouse in Hackney, east London' },
          { label: 'Dates', value: '1900–1921 (opened at the end of Queen Victoria’s reign)' },
          { label: 'Purpose', value: 'Named for “nannies and nursemaids from Asia”' },
        ],
        mysteryPrompt:
          'Why did a quiet Hackney street need a dedicated hostel for South Asian nannies between 1900 and 1921?',
        hypotheses: [
          {
            id: 'a',
            text: 'Some families dismissed ayahs in London without return tickets',
            isMatch: true,
            note: 'Correct — employers relied on ayahs across long voyages yet often left them stranded without passages home, creating the need for a shelter in Hackney.',
          },
          {
            id: 'b',
            text: 'Parliament banned all Indian sailors from entering British ports in 1900',
            isMatch: false,
            note: 'The 1905 Aliens Act targeted poor foreign passengers, not British-subject Indian workers on East India ships.',
          },
          {
            id: 'c',
            text: 'It housed Huguenot silk weavers arriving in London from France after 1685',
            isMatch: false,
            note: 'Read the plaque carefully: it names nannies and nursemaids from Asia, not French Protestants.',
          },
        ],
        placard:
          'Mounted on a Hackney brick wall, this English Heritage blue plaque marks the Ayahs’ Home (1900–1921). South Asian nannies cared for British officers’ children across harsh sea voyages—yet some employers dismissed them on arrival in London without funding a return ship. Charities stepped in to house them, exposing the gap between imperial service and welcome.',
        revealHeading: 'What Official Migration Acts Leave Out',
        revealText: 'Parliament’s 1905 debates focused on European steamships, while this blue plaque preserves the quieter struggle of South Asian women working right inside Britain.',
        debateSide: 'claimB',
      },
      {
        id: 'kmb_06',
        tier: 6,
        lessonIndex: 5,
        isSynthesisExhibit: true,
        name: 'Anna Maria Garthwaite’s House, Spitalfields',
        date: '1728–1763',
        lessonLink: 'Enquiry 6 · Welcoming or Hostile? The Big Debate',
        accreditationCue: 'Complete Enquiry 6 Quick Check (60%+) or Gap Fill',
        image: 'images/migrants_britain/l08_src_d_princelet_street_spitalfields.jpg',
        archive: 'Princelet Street & Wilkes Street, Spitalfields · Photo: Spudgun67 (CC BY-SA 4.0)',
        mysteryClues: [
          { label: 'Street view', value: 'Corner brick house looking straight toward Christ Church' },
          { label: 'Detail', value: 'Look closely at the blue plaque above the ground-floor stone' },
          { label: 'District', value: 'Heart of London’s Huguenot silk-weaving neighbourhood' },
        ],
        mysteryPrompt:
          'Inspect the blue plaque closely: this corner house stood right in the centre of London’s Huguenot silk quarter. What does its story reveal about Britain’s long debate over migration?',
        hypotheses: [
          {
            id: 'a',
            text: 'French Huguenots lived sealed off and never collaborated with English designers',
            isMatch: false,
            note: 'Garthwaite was an Englishwoman whose floral patterns were woven directly onto Huguenot silk looms.',
          },
          {
            id: 'b',
            text: 'Spitalfields buildings were only used by railway navvies after 1847',
            isMatch: false,
            note: 'Look at the Georgian windows and Christ Church behind it—this street thrived on silk weaving a century earlier.',
          },
          {
            id: 'c',
            text: 'English artists and refugee weavers worked together to reshape British fashion',
            isMatch: true,
            note: 'Correct — English designer Anna Maria Garthwaite created floral silk patterns right beside Huguenot master weavers, turning Spitalfields into a shared creative triumph.',
          },
        ],
        placard:
          'On the corner of Princelet Street and Wilkes Street in Spitalfields stands the home of English silk designer Anna Maria Garthwaite (1688–1763). Working shoulder to shoulder with French Huguenot master weavers, she produced over 1,000 dazzling botanical silk designs. The house captures both sides of our debate: bright collaboration—inside a district built by refugees who had fled persecution.',
        revealHeading: 'Mystery Finale Clue',
        revealText: 'Read that corner carefully: bright English-Huguenot creativity thrived on the very streets where refugees had arrived fleeing war—showing why Winder and Panayi both hold part of the truth.',
        debateSide: 'claimB',
      },
    ],
  },


  stuarts_civil_war: {
    unitId: 'stuarts_civil_war',
    title: 'A World Turned Upside Down',
    era: '1603–1689',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: Did 1603–1689 Break Royal Power for Good?',
      prompt:
        'Using the six physical objects, prints, and portraits below rather than speeches alone, pair one relic showing fierce conflict with one showing lasting change—then write your own Curator’s Plaque.',
      writtenRecordsTerm: 'royal speeches',
      claimA: {
        label: 'Claim A · Faith, Force & Fragile Order',
        text: 'Across 1603–1689, fear of betrayal, weapons, and rival churches drove Britain repeatedly towards brutal civil conflict.',
      },
      claimB: {
        label: 'Claim B · New Limits on the Crown',
        text: 'From soldiers’ pocket faith to a king on trial and a signed coronation, ordinary defiance steadily put Parliament beside the throne.',
      },
      synthesis:
        'Together, these six relics capture both turmoil and lasting limits. A marked matchlock musket, battered cavalry helmet, and 1643 propaganda woodcut prove how fiercely Britain fractured—while a pocket Bible, Charles I’s trial portrait, and the 1689 joint coronation trace power moving permanently toward law and Parliament.',
    },
    exhibits: [
      {
        id: 'scw_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Matchlock Musket & Powder Flask (“MH”)',
        date: 'c. 1640s',
        lessonLink: 'Enquiry 1 · Two Crowns & Gunpowder',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/warfare_british_society/l05_cameo_matchlock_musket.jpg',
        archive: 'Photo: Thomas Quine / Wikimedia Commons (CC BY 2.0)',
        mysteryClues: [
          { label: 'Material', value: 'Wooden gunstock paired with curved horn powder flask' },
          { label: 'Detail', value: 'Initials “MH” scratched firmly onto the lower butt' },
          { label: 'Use', value: 'Loaded slowly with loose black powder and burning cord' },
        ],
        mysteryPrompt:
          'Ordinary foot soldiers carried heavy matchlocks like this alongside a loose flask of explosive black powder. Why did a soldier bother scratching “MH” into his weapon?',
        hypotheses: [
          {
            id: 'a',
            text: 'Royal nobles engraved crests before leaving weapons in castles',
            isMatch: false,
            note: 'Expensive noble pistols bore family coats of arms—plain scratched initials belonged to ordinary musketeers guarding their gear.',
          },
          {
            id: 'b',
            text: 'Ordinary musketeers marked issued gear to keep track on march',
            isMatch: true,
            note: 'Correct — clumsy black-powder weapons had to be guarded and returned in camp, so foot soldiers scratched simple initials into wooden stocks.',
          },
          {
            id: 'c',
            text: 'Parliament paid Spanish makers to stamp export codes on stocks',
            isMatch: false,
            note: '“MH” are personal initials rather than a foreign workshop mark.',
          },
        ],
        placard:
          'Fired with glowing slow-match beside an open horn of black powder, this matchlock musket puts an ordinary soldier’s daily danger straight into our hands. Scratched initials remind us civil war depended on thousands of named farmhands and townsmen—not just famous generals.',
        revealHeading: 'From Secret Cellar to Open War',
        revealText: 'In 1605 gunpowder stayed hidden beneath Westminster; forty years later, black powder filled wooden flasks strapped across ordinary soldiers’ chests across all Three Kingdoms.',
        debateSide: 'claimA',
      },
      {
        id: 'scw_02',
        tier: 1,
        lessonIndex: 1,
        name: 'Excavated Lobster-Tail Pot Helmet',
        date: 'c. 1645–1650',
        lessonLink: 'Enquiry 2 · Wars of Three Kingdoms',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/warfare_british_society/l06_b3_lobster_helmet_ironside.jpg',
        archive: 'Lincolnshire County Council / PAS (CC BY 2.0)',
        mysteryClues: [
          { label: 'Material', value: 'Two riveted iron plates shaped to guard skull and neck' },
          { label: 'Condition', value: 'Heavily rusted; face-guard bars missing from the visor' },
          { label: 'Discovery', value: 'Found buried in English soil after the Civil War' },
        ],
        mysteryPrompt:
          'This battered iron helmet was dug up in Lincolnshire without its face bars. What does cheap, two-piece riveted iron reveal about fighting in the 1640s?',
        hypotheses: [
          {
            id: 'a',
            text: 'Armies needed cheap, mass-made helmets for fast cavalry riders',
            isMatch: true,
            note: 'Correct — overlapping neck plates protected riders from sword cuts while riveted two-piece iron stayed far cheaper than gilded Tudor armour.',
          },
          {
            id: 'b',
            text: 'Wealthy knights wore it solely for royal jousting tournaments',
            isMatch: false,
            note: 'Plain iron pots were built for brutal battlefield survival, never decorative palace jousts.',
          },
          {
            id: 'c',
            text: 'Scottish bishops wore iron caps inside St Giles’ Cathedral',
            isMatch: false,
            note: 'This was a cavalry rider’s pot helmet designed to deflect blades on horseback.',
          },
        ],
        placard:
          'Known as a “lobster-tail” pot because overlapping iron plates fanned across the back of the neck, this helmet guarded Civil War cavalry against sabre cuts. Rusted and torn from Lincolnshire earth, it shows practical wartime gear replacing older aristocratic plate.',
        revealHeading: 'Built to Work, Not Impress',
        revealText: 'Mass-produced two-piece iron helped Parliament equip disciplined riders quickly—linking directly to why the New Model Army outlasted Charles I’s forces.',
        debateSide: 'claimA',
      },
      {
        id: 'scw_03',
        tier: 2,
        lessonIndex: 2,
        name: 'The Souldiers Pocket Bible (August 1643)',
        date: '1643',
        lessonLink: 'Enquiry 3 · Civil War & Regicide',
        accreditationCue: 'Complete Enquiry 3 Quick Check (60%+) or Gap Fill',
        image: 'images/warfare_british_society/l06_src_c_soldiers_pocket_bible.jpg',
        archive: 'Printed in London by G.B. & R.W., 1643 (Public Domain)',
        mysteryClues: [
          { label: 'Format', value: 'Thin sixteen-page pamphlet small enough to fit inside a coat' },
          { label: 'Date', value: 'Printed in London on 3 August 1643 during fierce fighting' },
          { label: 'Audience', value: 'Issued for foot soldiers fighting “before, in, and after” battle' },
        ],
        mysteryPrompt:
          'Full leather Bibles were bulky and pricey—so London printers stitched this tiny sixteen-page booklet for soldiers’ coats. Why did Parliament’s leaders think it mattered?',
        hypotheses: [
          {
            id: 'a',
            text: 'Soldiers used the blank reverse pages to record weekly horse feed',
            isMatch: false,
            note: 'Every page held selected scripture verses chosen to steel morale in camp and combat.',
          },
          {
            id: 'b',
            text: 'It listed secret Scottish border bridges for King Charles’s riders',
            isMatch: false,
            note: 'Printed in London with Puritan approval, it carried Bible verses for Parliament’s troops.',
          },
          {
            id: 'c',
            text: 'Short verses convinced troops their hard cause carried God’s backing',
            isMatch: true,
            note: 'Correct — cheap pocket scripture taught soldiers they fought “the Lord’s battles,” hardening morale and bold political conviction.',
          },
        ],
        placard:
          'Printed in London in August 1643, The Souldiers Pocket Bible condensed fighting scripture into sixteen light pages tucked right inside a redcoat’s pocket. Belief that they served God’s justice helped explain both their discipline at Naseby and their bold demands at Putney.',
        revealHeading: 'Faith Inside the Ranks',
        revealText: 'Pay kept troops fed; shared scripture convinced them they had earned a real voice in how victorious England should be ruled.',
        debateSide: 'claimB',
      },
      {
        id: 'scw_04',
        tier: 2,
        lessonIndex: 3,
        name: 'Prince Rupert Attacking Birmingham Woodcut',
        date: '1643',
        lessonLink: 'Enquiry 4 · Witchcraft Trials (1645–1647)',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/warfare_british_society/l07_b3_17c_plunder_broadside.jpg',
        archive: 'Parliamentarian Pamphlet Frontispiece, 1643 (Public Domain)',
        mysteryClues: [
          { label: 'Medium', value: 'Cheap black-and-white woodcut on a folded news sheet' },
          { label: 'Scene', value: 'Armed horseman riding beside burning houses labelled “Brimidgham”' },
          { label: 'Lower corner', value: 'A shaggy dog walking right beneath the charging hooves' },
        ],
        mysteryPrompt:
          'This cheap 1643 woodcut shows a Royalist general attacking a town—with his pet dog trotting beneath the horse. Why did hostile pamphlets obsess over that animal?',
        hypotheses: [
          {
            id: 'a',
            text: 'Royal painters added the poodle simply to advertise fine hunting dogs',
            isMatch: false,
            note: 'This was a hostile Parliamentarian news sheet attacking Rupert’s “barbarous cruelty,” not a noble hunting print.',
          },
          {
            id: 'b',
            text: 'Rival prints hinted the dog might act as a magical witch familiar',
            isMatch: true,
            note: 'Correct — wartime propaganda blurred battlefield fear with witchcraft rumours, claiming Prince Rupert’s dog Boye guarded him with evil magic.',
          },
          {
            id: 'c',
            text: 'Scottish merchants printed it to advertise wool dogs at markets',
            isMatch: false,
            note: 'Burning “Brimidgham” in the background proves it was fierce wartime propaganda.',
          },
        ],
        placard:
          'In 1643 Parliamentarian pamphlets turned Prince Rupert’s dog Boye into a sinister “familiar” protecting his master from bullets. Seeing war destruction and animal-imp rumours side by side shows how effortlessly cheap print fed England’s 1645 witchcraft panic.',
        revealHeading: 'Propaganda Meets Panic',
        revealText: 'Long before Matthew Hopkins sold his 1647 woodcut of “Vinegar Tom,” wartime news sheets had already taught ordinary readers to suspect evil behind pets.',
        debateSide: 'claimA',
      },
      {
        id: 'scw_05',
        tier: 2,
        lessonIndex: 4,
        name: 'Charles I at His Trial (Edward Bower)',
        date: 'January 1649',
        lessonLink: 'Enquiry 5 · Cromwell & The Republic',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/warfare_british_society/l07_src_d_english_civil_war_tax.jpg',
        archive: 'All Souls College, Oxford / Wikimedia Commons (Public Domain)',
        mysteryClues: [
          { label: 'Artist', value: 'Edward Bower, who sketched inside Westminster Hall in 1649' },
          { label: 'Clothing', value: 'Dark mourning-like cloak, blue ribbon, and tall black hat' },
          { label: 'Hands', value: 'Holding folded court papers while facing straight at the viewer' },
        ],
        mysteryPrompt:
          'Painted during January 1649, Charles I sits straight-backed wearing his tall black hat indoors. What silent message did keeping his hat on send to the judges?',
        hypotheses: [
          {
            id: 'a',
            text: 'He hoped wool felt would block fierce winter rain inside Westminster',
            isMatch: false,
            note: 'Westminster Hall was roofed; in 17th-century etiquette, men removed hats to honour superiors.',
          },
          {
            id: 'b',
            text: 'He dressed plainly to pretend he backed the Leveller army leaders',
            isMatch: false,
            note: 'The royal blue Garter ribbon across his chest fiercely signalled his kingly rank.',
          },
          {
            id: 'c',
            text: 'He refused to show respect to a court he believed lacked authority',
            isMatch: true,
            note: 'Correct — keeping his hat firmly on rejected the court’s right to judge an anointed king, backing his demand “by what power I am called hither.”',
          },
        ],
        placard:
          'Edward Bower sketched Charles I directly from life during his January 1649 trial inside Westminster Hall. Clad in black with his hat stubbornly unremoved, the King silently defied a revolutionary court—setting up both the shock of regicide and the divided verdicts of Cromwell’s republic.',
        revealHeading: 'Even Hats Spoke Politics',
        revealText: 'Removing a hat admitted a court sat higher than you; Charles kept his on to the end, forcing Parliament to claim law stood above the Crown.',
        debateSide: 'claimB',
      },
      {
        id: 'scw_06',
        tier: 3,
        isSynthesisExhibit: true,
        lessonIndex: 5,
        name: 'Coronation of William & Mary (Romeyn de Hooghe)',
        date: 'April 1689',
        lessonLink: 'Enquiry 6 · Plague, Fire & 1689',
        accreditationCue: 'Complete Enquiry 6 Quick Check (60%+) or Gap Fill',
        image: 'images/ks3_mrp/mrp_l4_b4_coronation_william_mary_westminster_1689.jpg',
        archive: 'Rijksmuseum, Amsterdam RP-P-OB-67.721 (CC0 1.0)',
        mysteryClues: [
          { label: 'Medium', value: 'Detailed copperplate etching printed in the Dutch Republic' },
          { label: 'Scene D', value: 'Monarchs taking a solemn oath over an open Bible' },
          { label: 'Figures', value: 'Not one ruler—a joint king and queen crowned side by side' },
        ],
        mysteryPrompt:
          'Inspect this Dutch etching of Westminster Abbey in April 1689 carefully. Unlike James I riding alone in 1603, what extraordinary change sits right at the centre?',
        hypotheses: [
          {
            id: 'a',
            text: 'Parliament crowned joint monarchs who swore to obey signed laws',
            isMatch: true,
            note: 'Correct — invited by English nobles, William and Mary shared the throne on Parliament’s terms, swearing to govern by statutes rather than Divine Right.',
          },
          {
            id: 'b',
            text: 'Oliver Cromwell returned to accept a golden crown inside London',
            isMatch: false,
            note: 'Cromwell died in 1658 after refusing the crown in 1657.',
          },
          {
            id: 'c',
            text: 'The Dutch fleet burned Westminster Abbey to punish English traders',
            isMatch: false,
            note: 'Scene D shows orderly ceremony, royal oaths, and Westminster cheering.',
          },
        ],
        placard:
          'Printed in Amsterdam after William of Orange sailed across the Channel, Romeyn de Hooghe’s etching celebrates an unprecedented joint coronation on 11 April 1689. Placing two monarchs beside Westminster’s open Bible closed the 86-year struggle begun under James I—ending unchecked Divine Right for good.',
        revealHeading: 'Completing the 1603–1689 Arc',
        revealText: 'James I claimed God placed kings above laws; eighty-six years later, William and Mary accepted a crown bound openly by Parliament’s written limits.',
        debateSide: 'claimB',
      },
    ],
  },

  medieval_world_connected: {
    unitId: 'medieval_world_connected',
    title: 'The Medieval World Connected',
    era: 'c. 900–1500',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: Who Really Connected the Medieval World?',
      prompt:
        'Using the six physical objects across this unit rather than royal chronicles alone, pair one object that supports each claim below—then write your own Curator’s Plaque.',
      writtenRecordsTerm: 'royal chronicles',
      claimA: {
        label: 'Claim A · Caliphs, Conquerors & Royal Courts',
        text: 'Medieval global networks were built mainly from the top down—by rival caliphates, Mongol khans, Crusader kings, and West African empires.',
      },
      claimB: {
        label: 'Claim B · Merchants, Craftspeople & Everyday Workers',
        text: 'Ordinary people actually stitched Afro-Eurasia together—through daily market exchanges, long-distance workshops, port craftsmanship, and local trade across oceans and deserts.',
      },
      synthesis:
        'Rival caliphs, khans, and royal embassies set taxes, mints, and roads from above. Yet surviving material objects prove global links rested just as heavily on bazaar inspectors weighing coins, ordinary potters blending Christian and Islamic styles at port, Bandiagara weavers, Sapi ivory guilds, and coastal women harvesting shells across oceans.',
    },
    exhibits: [
      {
        id: 'mwc_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Fatimid Stamped Green Glass Coin Weight',
        date: '10th–11th century',
        lessonLink: 'Enquiry 1 · Baghdad, Cairo & Córdoba',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/medieval_world_connected/museum_01_fatimid_glass_coin_weight_met.jpg',
        archive: 'The Metropolitan Museum of Art, New York (08.256.11)',
        mysteryClues: [
          { label: 'Material', value: 'Stamped olive-green bottle glass (1.7 cm wide)' },
          { label: 'Mass', value: 'Exactly 1.13 grams (stamped with Arabic Kufic letters)' },
          { label: 'Find-spot', value: 'Fustat / Old Cairo markets, Egypt' },
        ],
        mysteryPrompt:
          'This tiny dark-green glass disc could never buy bread on its own—yet market inspectors stamped a ruler’s name into melted glass across Cairo. What daily trade problem did a 1.13-gram glass disc solve?',
        hypotheses: [
          {
            id: 'a',
            text: 'A stained-glass window fragment from Córdoba’s Great Mosque',
            isMatch: false,
            note: 'Notice its round coin-like rim and exact 1.13-gram mass—it sat on a merchant’s balance scale rather than in a mosque window.',
          },
          {
            id: 'b',
            text: 'A brass-rimmed astrolabe sighting disc from Red Sea dhows',
            isMatch: false,
            note: 'Astrolabes were brass star-measuring instruments; this stamped glass disc stayed inside bazaars to test coins.',
          },
          {
            id: 'c',
            text: 'A bazaar reference weight to spot clipped or fake coins',
            isMatch: true,
            note: 'Correct — Fatimid glass weights (sanjahs) could not be shaved down without shattering, giving Cairo Genizah partners and shopkeepers an exact standard to weigh silver and gold on pocket balances.',
          },
        ],
        placard:
          'Measuring barely 1.7 cm across and weighing 1.13 grams, this stamped green glass disc comes from Fatimid Egypt (10th–11th century). Because dishonest dealers clipped slivers off gold and silver coins, market inspectors (muhtasibs) issued glass weights—since glass chips or shatters if tampered with. Alongside Cairo Genizah letters, it shows how state standards created daily trust among Jewish, Muslim, and Christian merchants.',
        revealHeading: 'What Royal Chronicles Miss',
        revealsWhatChroniclesMiss:
          'Court chronicles focus on caliphs and armies, yet Cairo’s everyday prosperity relied on tiny regulated glass discs guaranteeing honest prices at market stalls.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A surviving glass weight proves rulers issued fair standards—it cannot show how often corrupt sellers dodged the market inspector.',
        whyItMatters:
          'Explains the practical bazaar trust that kept cross-border trade humming while Baghdad, Cairo, and Córdoba split politically.',
      },
      {
        id: 'mwc_02',
        tier: 2,
        lessonIndex: 1,
        name: 'Samanid Silver Dirham Struck at Bukhara',
        date: '374 AH / 983–984 CE',
        lessonLink: 'Enquiry 2 · Silk Roads & Silver',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/medieval_world_connected/museum_02_samanid_dirham_bukhara_met.jpg',
        archive: 'The Metropolitan Museum of Art, New York (39.40.127.61)',
        mysteryClues: [
          { label: 'Metal & Size', value: 'Wafer-thin struck silver coin (3.2 cm wide, 1 mm thick)' },
          { label: 'Mint & Date', value: 'Stamped at Bukhara, Uzbekistan, 374 AH (983–84 CE)' },
          { label: 'Archaeology', value: 'Identical coins are dug up across Russia, Sweden, and northern England' },
        ],
        mysteryPrompt:
          'Why do archaeologists keep digging up Central Asian silver coins like this one inside Viking-age hoards in Sweden and England—thousands of miles from any silk factory?',
        hypotheses: [
          {
            id: 'a',
            text: 'Silk Road oasis towns exported mined silver to buy northern furs',
            isMatch: true,
            note: 'Spot on — Bukhara and Samarkand silver mines poured hundreds of thousands of dirhams westward along steppes and rivers, proving Eurasian trade carried silver and everyday commodities, not just luxury silk.',
          },
          {
            id: 'b',
            text: 'Marco Polo dropped Bukhara coins returning to Venice in 1295',
            isMatch: false,
            note: 'Look at the Arabic date: 374 AH is 983–84 CE—nearly 300 years before Marco Polo was born.',
          },
          {
            id: 'c',
            text: 'A Mongol imperial bronze passport carried by court diplomats',
            isMatch: false,
            note: 'Mongol paizas were iron or bronze tablets inlaid with Phakpa script in the 1200s; this is 10th-century pure silver pocket currency.',
          },
        ],
        placard:
          'Struck in Bukhara (modern Uzbekistan) in 374 AH (983–84 CE), this wafer-thin silver dirham carries dense Kufic Arabic inscriptions naming the mint, year, and Samanid ruler. Over 400,000 similar Central Asian silver dirhams have been excavated along river routes from Kiev and Novgorod to Gotland and York—concrete evidence against the myth that medieval Eurasian trade was merely emperors buying Chinese silk.',
        revealHeading: 'What Caravan Tales Miss',
        revealsWhatChroniclesMiss:
          'While travel writers dazzled readers with palaces and spices, silver coins buried in rural hoards expose the everyday metal payments driving northern and Eurasian relays.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A single minted coin shows silver moved thousands of miles, but does not reveal which goods were swapped at each stop or whether carriers traded freely or as captives.',
        whyItMatters:
          'Anchors Valerie Hansen’s insight that Eurasia’s networks carried silver, furs, and local relays long before 13th-century travelers.',
      },
      {
        id: 'mwc_03',
        tier: 3,
        lessonIndex: 3,
        name: 'Port Saint Symeon Glazed Pottery Bowl with Rider',
        date: '1200–1268 CE',
        lessonLink: 'Enquiries 3–4 · Crusades & Outremer',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/medieval_world_connected/museum_03_port_saint_symeon_bowl_met.jpg',
        archive: 'The Metropolitan Museum of Art, New York (1984.181)',
        mysteryClues: [
          { label: 'Material', value: 'Red terracotta bowl scratched in slip and glazed green and ochre' },
          { label: 'Design', value: 'Armed mounted rider holding a lance inside Greek-style leaf borders' },
          { label: 'Origin', value: 'Kilns at Port Saint Symeon (al-Mina), Crusader Antioch, 1200–1268' },
        ],
        mysteryPrompt:
          'This ordinary dinner bowl was dug from kilns inside the Crusader state of Antioch—yet it mixes Greek, Islamic, and Western European craft in a single dish. Why did wartime workshops blend traditions so freely?',
        hypotheses: [
          {
            id: 'a',
            text: 'A cathedral communion plate shipped east from 12th-century England',
            isMatch: false,
            note: 'Excavations prove this bright lead-glazed terracotta was potted locally on the Syrian coast at Al-Mina, not imported from England.',
          },
          {
            id: 'b',
            text: 'Multi-faith port kilns sold blended bowls to all local buyers',
            isMatch: true,
            note: 'Exactly right — Al-Mina potters combined Byzantine incised sgraffito lines, Near Eastern lead-glaze colours, and chivalric rider scenes for everyday households across Outremer.',
          },
          {
            id: 'c',
            text: 'Proof that Richard I and Saladin shared dinner at Jaffa in 1192',
            isMatch: false,
            note: 'Richard and Saladin never met face to face, and this bowl dates slightly later (1200–1268).',
          },
        ],
        placard:
          'Thrown in coastal workshops at Port Saint Symeon (al-Mina, port of Crusader Antioch) between 1200 and 1268, this fragmentary terracotta dining bowl (originally 29.5 cm wide) fuses three cultures. Potters scratched the horse and rider in Byzantine sgraffito style, splashed it with Islamic green and amber glazes, and sold it across Mediterranean ports until Mamluk forces captured Antioch in 1268.',
        revealHeading: 'What Battle Chronicles Miss',
        revealsWhatChroniclesMiss:
          'Crusading chronicles describe endless holy war, yet cheap household pottery proves workshops and markets mixed Eastern and Western tastes every day.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Shared tableware shows cultural contact and commerce at port cities—it does not prove peace reigned everywhere, as Acre’s 1291 fall soon showed.',
        whyItMatters:
          'Provides kitchen-table archaeological proof supporting Paul M. Cobb’s argument for coexistence alongside fierce conflict in Outremer.',
      },
      {
        id: 'mwc_04',
        tier: 4,
        lessonIndex: 4,
        name: 'Tellem Woven Fiber Garment Fragment',
        date: '12th century',
        lessonLink: 'Enquiry 5 · Mali & Timbuktu',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/medieval_world_connected/museum_04_tellem_woven_garment_mali_met.jpg',
        archive: 'The Metropolitan Museum of Art, New York (1998.478.4)',
        mysteryClues: [
          { label: 'Material', value: 'Tightly plaited and spun natural plant-fiber cloth with long fringes' },
          { label: 'Date & Site', value: '12th century, high cliff caves of Mali’s Bandiagara Escarpment' },
          { label: 'Detail', value: 'Survives dry desert air from before Mali’s 13th-century imperial peak' },
        ],
        mysteryPrompt:
          'European maps painted Mali as a land obsessed only with gold nuggets—yet dry Bandiagara cliff caves preserve finely woven 12th-century cloth like this. What does everyday fabric change about Mali’s story?',
        hypotheses: [
          {
            id: 'a',
            text: 'A silk sack brought to Timbuktu by architect al-Saheli in 1325',
            isMatch: false,
            note: 'Radiocarbon and site dating place this Tellem cave garment in the 12th century—around 200 years before al-Saheli ever reached Mali.',
          },
          {
            id: 'b',
            text: 'Heavy hemp rigging stripped from a Portuguese caravel in the 1480s',
            isMatch: false,
            note: 'Bandiagara lies hundreds of miles inland in central Mali, and this garment is centuries older than Portuguese coastal voyages.',
          },
          {
            id: 'c',
            text: 'West Africans ran skilled weaving networks before outsiders arrived',
            isMatch: true,
            note: 'Yes — preserved Tellem cave textiles date back to the 11th–12th centuries, proving local craft mastery and cloth trade long before Mansa Musa’s 1324 Hajj or European Atlantic ships.',
          },
        ],
        placard:
          'Preserved inside the dry sandstone caves of Mali’s Bandiagara Escarpment, this 12th-century woven frontal garment with dense braiding and twisted fringes was crafted by Tellem textile makers. Because cloth perished in damp savanna soils elsewhere, Bandiagara caves offer rare surviving proof of medieval West Africa’s everyday spinners, weavers, and regional cloth markets.',
        revealHeading: 'What Travel Accounts Miss',
        revealsWhatChroniclesMiss:
          'Foreign writers obsessed over royal gold processions, overlooking the everyday spinners and weavers whose cloth clothed communities and functioned as local money.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A fragile cave fragment cannot name the individual weaver or reveal whether the owner lived under regional clans or wider Sahelian trade networks.',
        whyItMatters:
          'Centres West African technological and artistic skill—pairing directly with Timbuktu libraries to bust outsider myths about medieval Mali.',
      },
      {
        id: 'mwc_05',
        tier: 5,
        lessonIndex: 5,
        name: 'Sapi–Portuguese Carved Ivory Lidded Saltcellar',
        date: 'ca. 1490–1530',
        lessonLink: 'Enquiry 6 · Afro-Eurasia Before 1500',
        accreditationCue: 'Complete Enquiry 6 Quick Check (60%+) or Gap Fill',
        image: 'images/medieval_world_connected/museum_05_sapi_portuguese_saltcellar_met.jpg',
        archive: 'The Metropolitan Museum of Art, New York (1991.435a, b)',
        mysteryClues: [
          { label: 'Material', value: 'Lidded ivory vessel standing 29.8 cm tall' },
          { label: 'Carving', value: 'West African geometric braiding beside European heraldic motifs' },
          { label: 'Date', value: 'Commissioned on Sierra Leone’s coast, ca. 1490–1530' },
        ],
        mysteryPrompt:
          'Right around 1500, wealthy European noblemen eagerly ordered saltcellars like this from West African ivory workshops. Why does an exported dinner-table vessel surprise anyone who assumes Europe already ruled West Africa?',
        hypotheses: [
          {
            id: 'a',
            text: 'Loot seized after a Portuguese conquest of Benin City in 1485',
            isMatch: false,
            note: 'Portuguese visitors never conquered inland kingdoms before 1500; these saltcellars were peaceful commercial commissions crafted in Sierra Leone.',
          },
          {
            id: 'b',
            text: 'Early coastal contact worked as a trade of equals',
            isMatch: true,
            note: 'Correct — Temne and Bullom master carvers adapted European cup shapes using superior West African ivory carving skills, proving sovereign kingdoms negotiated trade as equals around 1490–1500.',
          },
          {
            id: 'c',
            text: 'A European church reliquary shipped south to medieval Mali',
            isMatch: false,
            note: 'The ivory was carved in coastal Sierra Leone for export north to elite Portuguese dining tables, not made in Europe.',
          },
        ],
        placard:
          'Carved from elephant ivory around 1490–1530 by master Temne or Bullom artists in coastal Sierra Leone, this lidded saltcellar held precious table salt for noble Portuguese buyers. Mixing African latticework, coiled serpents, and standing warriors with European cup designs, Sapi–Portuguese ivories show European patrons eagerly purchasing African luxury skill before transatlantic empires reshaped the world.',
        revealHeading: 'What Maps Leave Out',
        revealsWhatChroniclesMiss:
          'Arrows on world maps make 1490s contact look like one-way European expansion—while finely carved ivory proves African artisans set standards of prestige and trade.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'An elite dining saltcellar reveals noble patronage on the eve of 1500, but does not predict how the transatlantic slave trade later shattered that balance.',
        whyItMatters:
          'Makes historian Toby Green’s phrase “a trade of equals” tangible in carved ivory right alongside Oba Ozolua’s Lisbon embassy.',
      },
      {
        id: 'mwc_06',
        tier: 6,
        lessonIndex: null,
        isSynthesisExhibit: true,
        name: 'Money Cowrie Shells (Monetaria moneta)',
        date: 'Pre-modern Indian Ocean & Trans-Saharan Currency Network',
        lessonLink: 'Hidden History · What Chronicles Left Out',
        accreditationCue: 'Settle the Curator’s Debate below or finish a unit retrieval round',
        image: 'images/medieval_world_connected/museum_06_money_cowrie_shells_cc0.jpg',
        archive: 'Shanghai Museum Coin Gallery / Wikimedia Commons (CC0)',
        mysteryClues: [
          { label: 'Material', value: 'Glossy ivory-white marine shells (2–3 cm) with curved backs filed flat' },
          { label: 'Origin', value: 'Shallow coral lagoons in the Maldives, 4,000+ miles from West Africa' },
          { label: 'Scale', value: 'Packed into palm baskets as monsoon ship ballast before crossing the Sahara' },
        ],
        mysteryPrompt:
          'Royal chronicles boast of kings scattering gold nuggets—yet everyday shoppers from Cairo and Kilwa to Timbuktu relied on tiny natural tokens gathered mainly by coastal women across an entire ocean. What did this humble object make possible that gold could not?',
        hypotheses: [
          {
            id: 'a',
            text: 'Small-change currency linking Maldivian gatherers to Mali markets',
            isMatch: true,
            note: 'Yes — money cowrie shells (Monetaria moneta) were durable, impossible to forge, and light enough to ballast monsoon dhows to Kilwa and Cairo before Sahara caravans carried them to Mali and Songhai as daily market change.',
          },
          {
            id: 'b',
            text: 'Pilgrim scallop badges worn by First Crusaders sailing east',
            isMatch: false,
            note: 'Pilgrims wore scallop shells from Santiago de Compostela or lead flasks—these Indian Ocean Monetaria moneta shells have their backs filed flat for counting and stringing as money.',
          },
          {
            id: 'c',
            text: 'Raw ivory blanks prepared by Benin guild carvers in the 1480s',
            isMatch: false,
            note: 'Look closely at the 2–3 cm ridges and filed openings—these are tiny sea snail shells used whole as coins, never carved elephant ivory.',
          },
        ],
        placard:
          'Small enough to fit twenty in a palm, Indian Ocean money cowrie shells (Monetaria moneta) had their rounded tops filed flat so traders could string or count them by hundreds and thousands. Collected largely by Maldivian coastal women—an industry Ibn Battuta personally witnessed in the 1340s before visiting Mali—shells rode monsoon dhows to Kilwa, Bengal, and Cairo, then crossed the Sahara to serve as Mali, Songhai, and Benin’s everyday small change for millet, salt, onions, and cloth.',
        revealHeading: 'What Chronicles of Kings Miss',
        revealsWhatChroniclesMiss:
          'Gold nuggets and royal processions make dramatic headlines, yet ordinary families could not buy daily grain with a gold dinar. Cowries put anonymous Maldivian women gatherers and West African market buyers at the very heart of Afro-Eurasian connection.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Shell piles show enormous circulation and everyday trust, yet archaeological shells alone do not record the voices of the women who gathered them or set local market prices.',
        whyItMatters:
          'Unites Baghdad, the Indian Ocean monsoon, Cairo, Kilwa, Mali, and Songhai in a single handful of everyday small change.',
      },
    ],
  },

  monarchy_religion_power: {

    "unitId": "monarchy_religion_power",

    "title": "The Unexpected Museum: Six Objects That Witnessed Crown, Church & Parliament",

    "subtitle": "Examine six surviving physical objects—never shown in your lesson spreads—to test whether 1517–1689 shifted power in Britain from kings alone to Parliament and people.",

    "era": "1517–1689",

    "keyStage": "KS3",

    "curatorDebate": {

      "title": "Settle the Historian’s Debate: Who Won Power Across 1517–1689—Crown, Church, or Parliament?",

      "prompt": "Using surviving physical objects across this unit rather than royal charters alone, pair one object for each claim below—then write your Curator’s Plaque.",

      "writtenRecordsTerm": "royal charters and statute books",

      "claimA": {

        "label": "Claim A · Crown Power Endured Through Every Crisis (1517–1689)",

        "text": "Monarchs snapped papal ties, stabilised Tudor silver, outlasted Armada fleets, and still reclaimed a crowned joint throne by 1689."

      },

      "claimB": {

        "label": "Claim B · Parliament & Law Bound the Monarchy (1517–1689)",

        "text": "Discarded papal seals, bloody Civil War cavalry clashes, plain-English republican silver, and conditional joint monarchs prove law outranked kings."

      },

      "synthesis": "Statute books can make 1517–1689 look like one tidy ladder of parliamentary progress, yet six physical objects catch a fierce, two-sided tug-of-war in metal and clay: a discarded Clement VII lead papal seal from Hertfordshire soil captures Rome’s sudden fall; Elizabeth I’s crisp 1562 milled silver sixpence broadcast royal stability; a heavy bronze siege cannon raised from Armada wreck La Trinidad Valencera exposes Philip II’s land-invasion gamble; a Greenwich harquebusier’s steel helmet recalls bloody cavalry clashes over Divine Right; a 1653 silver shilling dropped Latin and kingly heads for plain English; and a c. 1690 Delftware plate shows royal authority surviving—yet crowning joint monarchs bound beneath Parliament’s Bill of Rights."

    },

    "exhibits": [

      {

        "id": "mrp_01",

        "tier": 1,

        "lessonIndex": 0,

        "name": "Lead Papal Bulla of Pope Clement VII",

        "date": "1523–1534",

        "lessonLink": "Enquiry 1 · The Break with Rome (1517–1547)",

        "accreditationCue": "Complete Enquiry 1 Quick Check (60%+) or Gap Fill",

        "image": "images/monarchy_religion_power/museum/museum_01_clement_vii_papal_bulla.jpg",

        "archive": "Portable Antiquities Scheme / Suffolk County Council (FindID 869584, CC BY 2.0)",

        "mysteryClues": [

          {

            "label": "Material",

            "value": "Cast lead-alloy disc (52.5 g) notched at top and bottom for fastening cords"

          },

          {

            "label": "Lettering",

            "value": "Reads “+ / CLE / MENS / P...” (Pope Clement VII) on one face; two bearded saints opposite"

          },

          {

            "label": "Find-spot",

            "value": "Recovered from rural ploughsoil at Little Munden, Hertfordshire (SF-08A2B4)"

          }

        ],

        "mysteryPrompt": "Look closely at the bold Latin letters “CLE / MENS” on this weathered lead seal dug up in a Hertfordshire field. Why did papal seals from Pope Clement VII vanish from England right after 1534?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Monks hid golden chalices inside stone altars during Viking raids",

            "isMatch": false,

            "note": "Viking raids ended centuries earlier; this thick lead seal carries the Latin name of Pope Clement VII (1523–1534)."

          },

          {

            "id": "b",

            "text": "Parliament’s Break with Rome ended Pope Clement VII’s rule in England",

            "isMatch": true,

            "note": "Spot on — Clement VII was the very pope who refused to annul Henry VIII’s marriage, so the 1534 Act of Supremacy made his seals redundant."

          },

          {

            "id": "c",

            "text": "Roman merchants stamped spare lead weights for wool markets in London",

            "isMatch": false,

            "note": "Look at the two bearded saints opposite the Latin name: papal bullae sealed Church decrees with silk or hemp cords, never wool bales."

          }

        ],

        "placard": "Hung by hemp or silk cords beneath official decrees from Rome, cast lead bullae carried the Pope’s name on one side and Saints Peter and Paul flanking a cross and a small shield on the other. Pope Clement VII—who reigned from 1523 to 1534—refused to annul Henry VIII’s marriage to Catherine of Aragon while pressured by Emperor Charles V. Once Parliament passed the 1534 Act of Supremacy, Clement VII became the last pope whose legal seals held force in England.",

        "revealHeading": "What Royal Palace Histories Miss",

        "revealsWhatChroniclesMiss": "Westminster statutes record Henry VIII claiming supremacy on parchment, while a weathered lead seal lost in Hertfordshire soil reveals how everyday church links to Rome snapped across local parishes.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A discarded lead seal found in ploughsoil cannot tell us whether the parish priest or local landowner tore it off in anger, fear, or quiet obedience.",

        "whyItMatters": "Preserves physical proof from English soil of the exact pope whose deadlock with Henry VIII triggered the Break with Rome."

      },

      {

        "id": "mrp_02",

        "tier": 2,

        "lessonIndex": 1,

        "name": "Elizabeth I Milled Silver Sixpence",

        "date": "1562",

        "lessonLink": "Enquiry 2 · Elizabeth I & The Middle Way (1558–1588)",

        "accreditationCue": "Complete Enquiry 2 Quick Check (60%+) or Gap Fill",

        "image": "images/monarchy_religion_power/museum/museum_02_elizabeth_milled_sixpence_1562.jpg",

        "archive": "The Metropolitan Museum of Art, New York (Accession 2000.601.9, CC0)",

        "mysteryClues": [

          {

            "label": "Material",

            "value": "Machine-milled sterling silver (25.4 mm) with crisp toothed anti-clipping rim"

          },

          {

            "label": "Portrait",

            "value": "Crowned Queen Elizabeth I in a ruffled collar beside a five-petalled Tudor rose"

          },

          {

            "label": "Legend",

            "value": "Latin rim reads “ELIZABETH · D · G · ANG · FRA · ET · HIB · REGINA”"

          }

        ],

        "mysteryPrompt": "Why did Elizabeth I’s Mint strike crisp machine-pressed silver sixpences stamped with a Tudor rose just three years into her reign?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Spanish shipbuilders paid English dockyards using stamped silver",

            "isMatch": false,

            "note": "Read the Latin legend around the rim: “ELIZABETH · D · G · ANG · FRA · ET · HIB · REGINA” — struck at the Tower of London Mint."

          },

          {

            "id": "b",

            "text": "Puritan elders minted private tokens to replace official gold coins",

            "isMatch": false,

            "note": "Notice the royal crown and Tudor rose behind her ear: this was official sterling silver currency, not a private Puritan token."

          },

          {

            "id": "c",

            "text": "Pure milled silver rebuilt royal trust across divided parishes",

            "isMatch": true,

            "note": "Spot on — recalling debased Tudor coins into crisp sterling silver stabilised trade, while two sixpences equalled the 12d Sunday recusant fine."

          }

        ],

        "placard": "Struck at the Tower of London in 1562 using French moneyer Eloye Mestrelle’s horse-driven screw press, this machine-milled silver sixpence is dramatically rounder and sharper than older hammered coins. Its serrated rim deterred thieves from clipping silver edges, while the Tudor rose behind Elizabeth’s ruffled collar broadcast royal continuity right after her 1559 Religious Settlement and 1560–61 recoinage. In daily life, two sixpences equalled the 12d fine charged to Catholic recusants who skipped Sunday service.",

        "revealHeading": "What Religious Acts Miss",

        "revealsWhatChroniclesMiss": "Parliamentary statutes show Elizabeth’s Middle Way on paper, whereas pocket silver reveals how she cemented public loyalty through trustworthy money and uniform royal imagery.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A finely preserved sixpence reveals royal mint reform and propaganda—not whether ordinary villagers conformed out of genuine faith or fear of 12d fines.",

        "whyItMatters": "Demonstrates how economic stability and everyday royal coinage reinforced Elizabeth I’s fragile throne."

      },

      {

        "id": "mrp_03",

        "tier": 3,

        "lessonIndex": 2,

        "name": "Bronze Siege Gun from Armada Wreck La Trinidad Valencera",

        "date": "Cast 1556 · Wrecked 1588",

        "lessonLink": "Enquiry 3 · The Spanish Armada (1588)",

        "accreditationCue": "Complete Enquiry 3 Quick Check (60%+) or Gap Fill",

        "image": "images/monarchy_religion_power/museum/museum_03_armada_trinidad_siege_gun.jpg",

        "archive": "Ulster Museum, Belfast / National Museums NI (CC BY-SA 3.0)",

        "mysteryClues": [

          {

            "label": "Material",

            "value": "Heavy cast-bronze barrel with twin curved lifting handles on top"

          },

          {

            "label": "Display",

            "value": "Mounted on a tall reconstructed two-wheeled spoked field carriage"

          },

          {

            "label": "Origin",

            "value": "Cast in Brussels in 1556; raised off County Donegal in 1971"

          }

        ],

        "mysteryPrompt": "Look at this heavy bronze cannon raised from a wrecked 1588 Armada ship (shown on a modern two-wheeled field carriage). Why did a Spanish warship carry heavy land siege guns into the English Channel?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Philip II packed siege artillery to batter English towns after landing",

            "isMatch": true,

            "note": "Spot on — La Trinidad Valencera carried heavy siege-train guns to support Parma’s invasion army once ashore, yet storms wrecked her off Ireland."

          },

          {

            "id": "b",

            "text": "English sailors strapped shore cannons onto Armada hulks after Gravelines",

            "isMatch": false,

            "note": "Divers raised this gun in 1971 from Kinnagoe Bay, Ireland, where the Venetian-built Spanish transport La Trinidad Valencera sank in September 1588."

          },

          {

            "id": "c",

            "text": "Spanish captains carried empty bronze cannons solely as extra ship ballast",

            "isMatch": false,

            "note": "Cast in Brussels by royal founder Remigy de Halut, this precision bronze siege piece was vital invasion ordnance—never scrap ballast."

          }

        ],

        "placard": "Cast in Brussels in 1556 by master founder Remigy de Halut, this massive bronze siege cannon went down on 14 September 1588 aboard La Trinidad Valencera, a 1,100-tonne converted Venetian merchant ship in Philip II’s Armada. Excavated by divers in Kinnagoe Bay, County Donegal, in 1971—and displayed here on a reconstructed field carriage—heavy guns like this expose Spain’s strategy: the fleet sailed packed with land siege artillery meant to smash English forts after linking up with Parma’s army, only to scatter under English broadsides and fierce Atlantic gales.",

        "revealHeading": "What Victory Paintings Miss",

        "revealsWhatChroniclesMiss": "Triumphant court paintings focus on fireships and burning hulls, while heavy salvaged siege artillery reveals both Spain’s ambitious land-invasion plan and the gun-handling limits that crippled Spanish decks.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A single salvaged bronze barrel explains Spanish logistical weight and shipwreck off Ulster—not the tactical choices made by Howard and Drake at Gravelines.",

        "whyItMatters": "Captures the fatal mismatch between Spain’s land-invasion siege cargo and fast English broadside warfare in 1588."

      },

      {

        "id": "mrp_04",

        "tier": 4,

        "lessonIndex": 3,

        "name": "British Harquebusier’s “Lobster-Tail” Pot Helmet",

        "date": "c. 1630–1640",

        "lessonLink": "Enquiry 4 · Civil War & New Model Army (1642–1648)",

        "accreditationCue": "Complete Enquiry 4 Quick Check (60%+) or Gap Fill",

        "image": "images/monarchy_religion_power/museum/museum_04_civil_war_lobster_pot_helmet.jpg",

        "archive": "The Metropolitan Museum of Art, New York (Accession 2012.15, CC0)",

        "mysteryClues": [

          {

            "label": "Material",

            "value": "Forged steel bowl (2.01 kg) trimmed with silvered and gilded borders"

          },

          {

            "label": "Design",

            "value": "Four overlapping rear neck plates and a projecting peak with curved face bars"

          },

          {

            "label": "Side Guard",

            "value": "Hinged side cheek strap beside a raised central ridge across the crown"

          }

        ],

        "mysteryPrompt": "Inspect the curved face bars, side cheek strap, and overlapping tail plates of this English steel helmet. Why did 1640s Civil War cavalry troopers choose this lighter open-faced design over closed knight visors?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Navy gunners wore open steel pots to dodge falling wooden ship masts",

            "isMatch": false,

            "note": "This Greenwich-made helmet belonged to mounted harquebusier cavalry fighting on battlefields like Marston Moor and Naseby, never warship decks."

          },

          {

            "id": "b",

            "text": "Horsemen gained wide vision, sword-slash neck cover, and pistol defence",

            "isMatch": true,

            "note": "Spot on — articulated tail plates shielded the neck from cavalry sabres while the open peak let troopers hear orders and aim flintlock pistols."

          },

          {

            "id": "c",

            "text": "London guilds gifted ceremonial helmets solely for royal coronation rides",

            "isMatch": false,

            "note": "Though richly decorated with silvered floral bands for a wealthy officer, its stout forged steel bowl and face bars were genuine combat armour."

          }

        ],

        "placard": "Crafted in London or the Royal Armouries at Greenwich shortly before the English Civil War, this harquebusier’s helmet pairs a stout steel skull with a hinged side strap, curved face-guard bars, and four overlapping neck plates (lames) that earned the style its nickname “lobster-tail pot”. Fast-moving cavalry charges by Prince Rupert’s Cavaliers and Oliver Cromwell’s disciplined Ironsides cavalry demanded wide vision, clear hearing, and tough steel protection against pistol shot and sabre slashes at clashes like Naseby in 1645.",

        "revealHeading": "What Constitutional Speeches Miss",

        "revealsWhatChroniclesMiss": "Parliamentary speeches explain the arguments over Ship Money and Divine Right, yet battle-ready steel armour shows how swiftly constitutional deadlock tore England into brutal cavalry warfare.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "Officer-grade Greenwich armour shows cavalry tactics and craftsmanship—not whether ordinary troopers fought out of Puritan conviction, royal loyalty, or army wages.",

        "whyItMatters": "Makes tangible the mobile cavalry warfare that broke Charles I’s field armies and carried the New Model Army to victory."

      },

      {

        "id": "mrp_05",

        "tier": 5,

        "lessonIndex": 4,

        "name": "Commonwealth of England Silver Shilling",

        "date": "1653",

        "lessonLink": "Enquiry 5 · Shifting Power: Crown & Parliament (1649–1660)",

        "accreditationCue": "Complete Enquiry 5 Quick Check (60%+) or Gap Fill",

        "image": "images/monarchy_religion_power/museum/museum_05_commonwealth_silver_shilling_1653.jpg",

        "archive": "Portable Antiquities Scheme / Kent County Council (FindID 1012109, CC BY 2.0)",

        "mysteryClues": [

          {

            "label": "Material",

            "value": "Hammered sterling silver shilling (5.69 g, 30.5 mm) struck at the Tower Mint"

          },

          {

            "label": "Language",

            "value": "Plain English legend on left face: “THE COMMONWEALTH OF ENGLAND”"

          },

          {

            "label": "Motif",

            "value": "St George’s Cross in a wreath opposite twin cross-and-harp shields and “XII”"

          }

        ],

        "mysteryPrompt": "Compare this 1653 silver shilling with earlier Tudor coins. Why did England’s new government erase both the monarch’s face and every Latin word from everyday market silver?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Parliament’s kingless republic replaced royal symbols with plain English",

            "isMatch": true,

            "note": "Spot on — after executing Charles I in 1649, the Rump Parliament turned everyday silver into plain-English proof that England was now a kingless republic."

          },

          {

            "id": "b",

            "text": "English mint workers ran short of dies and copied Dutch trading medals",

            "isMatch": false,

            "note": "These official Tower Mint dies deliberately replaced the royal crest with a palm-and-laurel wreath and twin cross-and-harp shields stamped “1653” and “GOD WITH VS”."

          },

          {

            "id": "c",

            "text": "Oliver Cromwell stamped his own family arms to crown himself absolute king",

            "isMatch": false,

            "note": "Look closely at both faces: there is no human portrait or crown at all—only “THE COMMONWEALTH OF ENGLAND” and the value “XII” (12 pence)."

          }

        ],

        "placard": "Struck at the Tower of London Mint in 1653, four years after Charles I’s execution, this silver shilling shocked everyday shoppers across England. Gone were the crowned royal profile and centuries-old Latin titles; in their place stood plain English capitals—“THE COMMONWEALTH OF ENGLAND” and “GOD WITH VS”—framing St George’s Cross and the Irish harp. Royalist critics mocked the twin shields side by side as “a pair of breeches”, yet every coin carried the Rump Parliament’s republic into ordinary pockets.",

        "revealHeading": "What Trial Warrants Miss",

        "revealsWhatChroniclesMiss": "Westminster decrees abolished kingship inside Parliament, whereas pocket shillings prove how urgently the republic reshaped ordinary speech, religion, and national symbols in every marketplace.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A republican shilling proves official state messaging—not how warmly ordinary villagers welcomed losing their king, festivals, and parish traditions before the 1660 Restoration.",

        "whyItMatters": "Provides pocket-sized evidence of Britain’s sole kingless republic and its break from Latin and royal rule."

      },

      {

        "id": "mrp_06",

        "tier": 6,

        "lessonIndex": null,

        "isSynthesisExhibit": true,

        "name": "Delftware Double-Portrait Charger of William III & Mary II",

        "date": "c. 1690",

        "lessonLink": "Enquiry 5 · Shifting Power & 1689 Bill of Rights",

        "accreditationCue": "Unit Finale Synthesis Mystery (Complete the Curator’s Debate)",

        "image": "images/monarchy_religion_power/museum/museum_06_william_mary_delftware_charger.jpg",

        "archive": "The Metropolitan Museum of Art, New York (Accession 2014.712.3, CC0)",

        "mysteryClues": [

          {

            "label": "Material",

            "value": "Tin-glazed blue-and-white earthenware dish (34.6 cm across)"

          },

          {

            "label": "Composition",

            "value": "Twin crowned figures placed side-by-side at equal height beneath one canopy"

          },

          {

            "label": "Inscription",

            "value": "Painted ribbon reads “K · W · D · 3” and “M · S · K · G” inside a floral border"

          }

        ],

        "mysteryPrompt": "Look at the two crowned heads sharing equal space beneath one royal curtain. Why does this c. 1690 household plate celebrate TWO joint monarchs together instead of one ruler ruling alone?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Twin Stuart brothers agreed to split England and Scotland down the Thames",

            "isMatch": false,

            "note": "Parliament never split England between twin brothers; William of Orange and Mary II ruled jointly after James II fled to France in 1688."

          },

          {

            "id": "b",

            "text": "Dutch potters accidentally painted Queen Mary’s sister beside King James II",

            "isMatch": false,

            "note": "Check the shorthand ribbon “K · W · D · 3” and “M · S · K · G” beneath them: Dutch initials naming King William III and Queen Mary Stuart."

          },

          {

            "id": "c",

            "text": "Parliament asked William and Mary to co-rule under the 1689 Bill of Rights",

            "isMatch": true,

            "note": "Spot on — William and Mary accepted Parliament’s Declaration and 1689 Bill of Rights together, locking royal rule beneath parliamentary law."

          }

        ],

        "placard": "Painted in cobalt blue across tin-glazed earthenware around 1690, this large 34.6 cm Delftware charger displays King William III and Queen Mary II crowned side-by-side at equal height beneath a parted canopy. Above Dutch shorthand lettering (“K · W · D · 3” and “M · S · K · G”) naming King William III and Queen Mary Stuart, the twin portraits celebrate an unprecedented constitutional settlement: following James II’s flight in 1688, Parliament invited William and Mary to share the crown only after agreeing to the 1689 Bill of Rights.",

        "revealHeading": "What Legal Statutes Miss",

        "revealsWhatChroniclesMiss": "Printed copies of the 1689 Bill of Rights capture Westminster’s legal victory, whereas a bright blue-and-white Delft dish shows ordinary families displaying constitutional monarchy on their own walls.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A celebratory Protestant parlour dish reflects supporters’ pride in 1688–1689—not Jacobite opposition in Scotland and Ireland or how little poor labourers’ voting rights changed.",

        "whyItMatters": "Crowns the 1517–1689 journey by turning parliamentary conditional monarchy into a visible domestic heirloom."

      }

    ]

  },

  edexcel_medicine: {

    "unitId": "edexcel_medicine",

    "title": "The Unexpected Museum: Six Everyday Objects Across 700 Years of Medicine",

    "subtitle": "Investigate six physical objects—never shown in your lesson spreads—to test whether medical breakthroughs came from lone scientific discoveries or faith, trade, war, and state care.",

    "era": "c. 1250–Present",

    "keyStage": "GCSE",

    "curatorDebate": {

      "title": "Settle the Historian’s Debate: What Drove British Medical Progress Most—Science or Organised Care?",

      "prompt": "Using these six everyday objects rather than medical treatises and statutes alone, pair one object that supports each historical claim below—then write your Curator’s Plaque.",

      "writtenRecordsTerm": "medical treatises and Acts of Parliament",

      "claimA": {

        "label": "Claim A · Scientific Method, Measurement & New Tools",

        "text": "Lasting breakthroughs required sharper observation, clinical instruments, and exact scientific standards—from wooden stethoscopes listening inside chests to sealed penicillin potency ampoules."

      },

      "claimB": {

        "label": "Claim B · Faith, Trade Networks, War & Public Systems",

        "text": "What actually reached ordinary patients depended on institutions and logistics—medieval monastic craft, apothecary shops, frontline Army triage cards, and the universal National Health Service."

      },

      "synthesis": "Great medical discoveries never cured patients in isolation. Across seven centuries, medieval brass mortars blended Christian devotion with herbal grinding, Restoration delftware jars stored traditional poppy conserves behind Latin guild labels, turned wooden stethoscopes sharpened bedside diagnosis inside Victorian hospitals, red-bordered Army Book 166 tags turned frontline mud into organised evacuation, sealed 1946 penicillin ampoules enforced global dosage standards after wartime factory scaling, and plain pink NHS spectacles put free eye care into millions of ordinary British homes."

    },

    "exhibits": [

      {

        "id": "edmed_01",

        "tier": 1,

        "lessonIndex": 3,

        "name": "Late Medieval Gothic Brass Apothecary Mortar",

        "date": "c. 1451",

        "lessonLink": "KT1.4 · Medieval Care Providers & Monastic Hospitals",

        "accreditationCue": "Complete KT1.4 Quick Check (60%+) or Gap Fill",

        "image": "images/edexcel_medicine/museum/museum_01_gothic_brass_mortar_1451.jpg",

        "archive": "The Metropolitan Museum of Art, New York (64.101.1540, CC0)",

        "mysteryClues": [

          {

            "label": "Material",

            "value": "Heavy cast brass vessel (25 cm tall) with thick rope-twisted square handles"

          },

          {

            "label": "Decoration",

            "value": "Twin pointed Gothic arches framing the Virgin and Child beside a haloed saint"

          },

          {

            "label": "Base",

            "value": "Flared thick circular foot studded with raised cast knobs around the lower rim"

          }

        ],

        "mysteryPrompt": "Look closely at the thick square handles, heavy studded base, and pointed church arches framing religious figures. Why would a fifteenth-century craftsman combine such massive weight with sacred Christian carving?",

        "hypotheses": [

          {

            "id": "a",

            "text": "A medieval abbey incense burner swung through crowded wards",

            "isMatch": false,

            "note": "No chain rings or pierced lid appear here—the thick flat-bottomed walls and square handles were built to withstand vigorous pestle pounding on an apothecary or abbey bench."

          },

          {

            "id": "b",

            "text": "A church-cast apothecary mortar linking faith to herbal cures",

            "isMatch": true,

            "note": "Spot on — medieval bell-founders often cast abbey bells and heavy apothecary mortars together, uniting Christian devotion to saints with daily grinding of herbal remedies and theriaca."

          },

          {

            "id": "c",

            "text": "A monastic brass holy-water basin placed beside church doorways",

            "isMatch": false,

            "note": "Church stoups held holy water near entrances, whereas this sturdy 25 cm brass vessel with heavy side-handles was forged to crush dry ingredients under a heavy pestle."

          }

        ],

        "placard": "Cast around 1451 in Austria in heavy brass with rope-twisted square handles, vessels of this 25-centimetre pattern sat on late medieval apothecary or monastic infirmary benches. Skilled metalworkers—often the same bell-founders who cast church bells—poured molten alloy into moulds carved with pointed Gothic arches, the Virgin and Child, and a haloed saint holding a crozier, reminding healers that crushing herbs, resins, and spices went hand in hand with prayer.",

        "revealHeading": "What Monastic Chronicles Miss",

        "revealsWhatChroniclesMiss": "Medieval medicine did not split strictly into ‘religious prayer’ versus ‘rational herbalism’: even practical tools for grinding remedies wrapped Christian devotion straight around everyday apothecary craft.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A surviving luxury brass mortar from a wealthy European town or abbey cannot show the cheap wooden bowls used by rural English wise women or how well its herbal mixes cured fever.",

        "whyItMatters": "Captures the fusion of Christian faith, bell-foundry metalwork, and everyday apothecary remedies in medieval Europe."

      },

      {

        "id": "edmed_02",

        "tier": 2,

        "lessonIndex": 6,

        "name": "English Delftware Drug Jar for Poppy Conserve (“C:PAP:ERR”)",

        "date": "c. 1670–1740",

        "lessonLink": "KT2.2 · Thomas Sydenham & Restoration Apothecaries",

        "accreditationCue": "Complete KT2.2 Quick Check (60%+) or Gap Fill",

        "image": "images/edexcel_medicine/museum/museum_02_english_delftware_poppy_jar.jpg",

        "archive": "Wellcome Collection / Science Museum Group, London (L0058378, CC BY 4.0)",

        "mysteryClues": [

          {

            "label": "Label",

            "value": "Blue-painted ribbon reading “C:PAP:ERR” beneath a fruit basket and perched bird"

          },

          {

            "label": "Motif",

            "value": "Winged cherub face painted below the blue ribbon on crazed white tin-glazed pottery"

          },

          {

            "label": "Rim",

            "value": "Smooth flared open neck with no screw threads or matching ceramic lid"

          }

        ],

        "mysteryPrompt": "Inspect the abbreviated letters “C:PAP:ERR” painted inside the blue scroll—and notice the smooth, unthreaded open rim. What did jars like this store, and why had they no screw-top ceramic lid?",

        "hypotheses": [

          {

            "id": "a",

            "text": "A Georgian porcelain tea jar storing costly imported tea leaf",

            "isMatch": false,

            "note": "Tea caddies used fitted porcelain or pewter lids to keep aroma fresh; this tin-glazed delftware jar (c. 1670–1740) bears coded apothecary lettering from an English druggist’s shelf."

          },

          {

            "id": "b",

            "text": "A Victorian hospital specimen jar sealed for germ samples",

            "isMatch": false,

            "note": "Pasteur proved Germ Theory in 1861, whereas this crazed English delftware jar dates from 1670–1740 and held a soothing corn-poppy petal conserve."

          },

          {

            "id": "c",

            "text": "An apothecary poppy-conserve jar sealed with tied parchment",

            "isMatch": true,

            "note": "Spot on — apothecaries tied oiled bladder or parchment tightly under the flared lip to keep wild red poppy conserve dry, while abbreviated Latin guarded trade formulas."

          }

        ],

        "placard": "Made in England between 1670 and 1740 in fashionable blue-and-white tin-glazed delftware, this jar bears the abbreviated Latin label C:PAP:ERR—standing for wild red corn-poppy petal conserve, a sweet mixture beaten with sugar to soothe pain, sleeplessness, and chest pleurisy. Even as Thomas Sydenham championed bedside observation and imported New World barks in Restoration London, street apothecaries stocked ornate Latin-labelled jars sealed with tied parchment.",

        "revealHeading": "What Medical Books Miss",

        "revealsWhatChroniclesMiss": "Printed Renaissance books by Vesalius and Harvey suggest rapid transformation, yet a shop jar of poppy conserve proves traditional herbal cures and Latin guild mystique stayed central to ordinary customers.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A decorative shelf jar reveals what fashionable Restoration apothecaries advertised to paying townsfolk, not how poorer English families brewed home poppy teas or survived the 1665 plague.",

        "whyItMatters": "Illustrates everyday continuity and guild professionalism in English apothecary shops during the Medical Renaissance."

      },

      {

        "id": "edmed_03",

        "tier": 3,

        "lessonIndex": 12,

        "name": "Laennec-Type Turned Wooden Monaural Stethoscope",

        "date": "1851–1900",

        "lessonLink": "KT3.3 · Victorian Hospitals & Clinical Care",

        "accreditationCue": "Complete KT3.3 Quick Check (60%+) or Gap Fill",

        "image": "images/edexcel_medicine/museum/museum_03_laennec_wooden_stethoscope.jpg",

        "archive": "Wellcome Collection / Science Museum Group (L0057235, CC BY 4.0)",

        "mysteryClues": [

          {

            "label": "Construction",

            "value": "Polished turned hardwood cylinder built in three tightly fitting jointed sections"

          },

          {

            "label": "End-Disc",

            "value": "Flat circular wooden end-disc pierced by one narrow metal-lined central bore"

          },

          {

            "label": "Design",

            "value": "Completely rigid turned timber with zero glass lenses, hinges, or flexible tubing"

          }

        ],

        "mysteryPrompt": "Examine this rigid three-piece wooden cylinder with its narrow metal-lined opening—no glass lenses, no rubber tubes, and no cutting blade. How could carrying a hollow piece of turned wood change nineteenth-century hospital care?",

        "hypotheses": [

          {

            "id": "a",

            "text": "A single-ear acoustic tube letting doctors hear chest sounds",

            "isMatch": true,

            "note": "Spot on — invented by René Laennec in 1816 and carried by physicians like Dr Paul Gachet, a hollow wooden tube amplified heartbeat and lung sounds while preserving bedside modesty."

          },

          {

            "id": "b",

            "text": "A Victorian wooden syringe built to flush carbolic into cuts",

            "isMatch": false,

            "note": "Lister sprayed carbolic acid over surgical wounds from 1865 using metal-and-glass atomisers; this dry wooden cylinder held no liquid plunger and touched intact skin."

          },

          {

            "id": "c",

            "text": "A barber-surgeon’s hollow wooden splint for broken arms",

            "isMatch": false,

            "note": "Notice the flat wide ear disc and narrow metal-lined acoustic bore—this French instrument was held gently against a patient’s ribs to carry internal chest sounds to one ear."

          }

        ],

        "placard": "Crafted in France during the second half of the nineteenth century and once owned by physician Dr Paul Gachet, this three-piece turned wooden monaural stethoscope follows René Laennec’s revolutionary 1816 design. Pressing the chest end against a patient’s ribs and one ear to the flat metal-lined disc let hospital doctors distinguish bronchitis, fluid on the lungs, and heart murmurs without laying a bare ear directly against the body.",

        "revealHeading": "What Sanitary Charts Miss",

        "revealsWhatChroniclesMiss": "Nineteenth-century hospital reform was not only about scrubbing floors and opening windows: portable clinical tools began turning quiet bedside examination into measurable diagnosis inside the chest.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "Hearing crackles inside a tuberculous lung through wood helped a doctor name the sickness, yet before antibiotics or safe chest surgery it could not cure the patient.",

        "whyItMatters": "Bridges early modern bedside guesswork and twentieth-century high-tech internal diagnosis."

      },

      {

        "id": "edmed_04",

        "tier": 4,

        "lessonIndex": 23,

        "name": "British Army Book 166 Red-Bordered Field Wound Tags",

        "date": "1900–1918 (First World War)",

        "lessonLink": "KT5.4 · The Chain of Evacuation (1914–1918)",

        "accreditationCue": "Complete KT5.4 Quick Check (60%+) or Gap Fill",

        "image": "images/edexcel_medicine/museum/museum_04_ww1_army_book_wound_tags.jpg",

        "archive": "Wellcome Collection / Science Museum Group (L0058806, CC BY 4.0)",

        "mysteryClues": [

          {

            "label": "Binding",

            "value": "Pocket-sized maroon bound book with marbled endpapers and black cloth tie strap"

          },

          {

            "label": "Printed Fields",

            "value": "Punched cream cards reading “No. or Name”, “Rank or Regt.”, “Wound”, “Treatment”, “Signature”"

          },

          {

            "label": "Colour Cue",

            "value": "Thick bright-red border printed around priority card stacks beside plain cream cards"

          }

        ],

        "mysteryPrompt": "Look at the punched circular hole on each stiff card, the printed headings ‘Wound’ and ‘Treatment’, and why only some cards carry a thick red border. Why were pocket books like this issued during the First World War?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Hospital discharge passes handed to troops returning to Britain",

            "isMatch": false,

            "note": "Notice the punched string hole and urgent red border—these pocket cards travelled forward from aid posts near the trenches, not home at discharge."

          },

          {

            "id": "b",

            "text": "Triage tags tied to uniforms to log urgent frontline doses",

            "isMatch": true,

            "note": "Spot on — tied to a soldier’s tunic button at the Regimental Aid Post or Dressing Station, red-bordered tags flagged severe wounds and recorded morphine or anti-tetanus serum."

          },

          {

            "id": "c",

            "text": "Post-war pension forms completed in London after November 1918",

            "isMatch": false,

            "note": "Pocket-sized Army Book 166 travelled in muddy forward aid posts so stretcher-bearers and Casualty Clearing Station surgeons saw urgent treatment details in seconds."

          }

        ],

        "placard": "Issued to British Royal Army Medical Corps officers in pocket-sized Army Book 166, these punched cards travelled straight down the Western Front Chain of Evacuation tied to wounded men’s tunic buttons. As casualties moved from muddy Regimental Aid Posts to Advanced Dressing Stations and Casualty Clearing Stations, medics pencilled in morphine injections and anti-tetanus serum—while a vivid red border instantly flagged severe cases needing priority surgery.",

        "revealHeading": "What Battle Maps Miss",

        "revealsWhatChroniclesMiss": "Saving lives in Flanders mud depended just as heavily on swift triage paperwork—making sure a semiconscious soldier never received a fatal double morphine dose or missed life-saving surgery—as on surgical skill.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "An unused book of clean red-bordered wound tags shows how RAMC triage was meant to work on paper, not how pouring rain, shellfire, and Somme-scale surges could overwhelm record-keeping.",

        "whyItMatters": "Reveals the practical paper system that turned the four-stage Western Front evacuation chain into coordinated medical triage."

      },

      {

        "id": "edmed_05",

        "tier": 5,

        "lessonIndex": 18,

        "name": "Medical Research Council British Standard Penicillin Ampoule",

        "date": "27 April 1946",

        "lessonLink": "KT4.4 · The Penicillin Breakthrough",

        "accreditationCue": "Complete KT4.4 Quick Check (60%+) or Gap Fill",

        "image": "images/edexcel_medicine/museum/museum_05_british_standard_penicillin_phial.jpg",

        "archive": "Wellcome Collection / Science Museum Group (L0059573, CC BY 4.0)",

        "mysteryClues": [

          {

            "label": "Container",

            "value": "Flame-sealed glass ampoule holding white powder beside a brown cardboard tube"

          },

          {

            "label": "Measurement",

            "value": "Printed label reads “Contents = approx. 30 mgm.” and “1 MGM. = 1600 INTERNATIONAL UNITS”"

          },

          {

            "label": "Warning",

            "value": "Printed “Issued” filled in by hand “27.4.46” beside “Keep Dry. Store at 0°C. or below.”"

          }

        ],

        "mysteryPrompt": "Alexander Fleming noticed Penicillium mould in 1928, and Oxford purified early batches in 1940. Why did Britain’s Medical Research Council later seal tiny 30-milligram glass samples inside cold-stored tubes marked “1600 INTERNATIONAL UNITS”?",

        "hypotheses": [

          {

            "id": "a",

            "text": "A potency benchmark keeping mass-made penicillin doses reliable",

            "isMatch": true,

            "note": "Spot on — once US and British factories scaled production for D-Day and post-war hospitals, chemists needed fixed International Standards (1944) so every hospital dose worked reliably."

          },

          {

            "id": "b",

            "text": "A single frontline injection mailed to wounded D-Day troops",

            "isMatch": false,

            "note": "Look at the handwritten issue date “27.4.46”—almost two years after D-Day—and the strict 0°C storage rule for a tiny 30 mgm laboratory reference sample."

          },

          {

            "id": "c",

            "text": "Fleming’s first pure powder sent to Oxford in September 1928",

            "isMatch": false,

            "note": "Fleming could never purify or dry white penicillin powder; Florey and Chain’s Oxford team achieved purification in 1940, and this reference ampoule was issued in 1946."

          }

        ],

        "placard": "Issued on 27 April 1946 by the National Institute for Medical Research in Hampstead, London (N.W.3), this flame-sealed glass ampoule preserved dry British Standard penicillin powder inside a sturdy mailing cylinder. Once wartime collaboration between Oxford scientists and US pharmaceutical firms turned penicillin into a mass-produced antibiotic for D-Day, international committees fixed a global potency benchmark—1,600 units per milligram—so every hospital could trust every dose.",

        "revealHeading": "What Discovery Stories Miss",

        "revealsWhatChroniclesMiss": "Textbooks celebrate Fleming’s lucky mould and Florey’s mice, yet turning a fragile broth into everyday safe medicine required rigorous chemical standardisation, freeze-drying, and state quality control.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A pristine laboratory reference ampoule stored at freezing temperatures cannot show how over-prescribing penicillin in clinics soon selected resistant hospital superbugs like MRSA.",

        "whyItMatters": "Demonstrates how industrial mass production and scientific standardisation turned penicillin into reliable modern therapy."

      },

      {

        "id": "edmed_06",

        "tier": 6,

        "lessonIndex": 17,

        "isSynthesisExhibit": true,

        "name": "National Health Service (NHS) Issue Coil-Spring Spectacles",

        "date": "1950s (following July 1948 NHS launch)",

        "lessonLink": "KT4.3 · Birth of the NHS & Universal Care",

        "accreditationCue": "Complete KT4.3 Quick Check (60%+) to Unlock Finale",

        "image": "images/edexcel_medicine/museum/museum_06_nhs_coil_spring_spectacles.jpg",

        "archive": "Wellcome Collection / Science Museum Group (L0059061, CC BY 4.0)",

        "mysteryClues": [

          {

            "label": "Frame",

            "value": "Translucent pale-pink plastic bridge with plain oval-round clear lenses"

          },

          {

            "label": "Arms",

            "value": "Slender pink side-arms joining curved metal wire hooks behind the ears"

          },

          {

            "label": "Finish",

            "value": "Simple mass-made metal hinges with zero decorative engraving or trim"

          }

        ],

        "mysteryPrompt": "Look at the plain pale-pink frames, sturdy curved wire earhooks, and complete lack of luxury decoration. Why did millions of ordinary people suddenly claim spectacles just like these from July 1948—and why did that surge soon spark a political crisis?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Protective safety glasses issued to wartime munition workers",

            "isMatch": false,

            "note": "Factory goggles used heavy side guards and thick toughened glass; these light pale-pink prescription frames were everyday British NHS eyewear issued from the 1950s."

          },

          {

            "id": "b",

            "text": "Private spectacles sold cheaply under the 1911 Insurance Act",

            "isMatch": false,

            "note": "The 1911 National Insurance Act excluded wives, children, and pensioners from hospital or optical benefits; mass-produced plain NHS frames brought free eye care to everyone."

          },

          {

            "id": "c",

            "text": "Free NHS glasses meeting huge need yet forcing 1951 charges",

            "isMatch": true,

            "note": "Spot on — millions claimed free spectacles after July 1948, proving huge unmet poverty need while driving costs so high that 50% spectacle charges began in 1951."

          }

        ],

        "placard": "Mass-produced in Britain during the 1950s with practical pink plastic frames and curved wire earhooks, utility spectacles like these transformed everyday sight across working-class communities. When Aneurin Bevan launched the National Health Service in July 1948—free at the point of delivery—millions of pairs of spectacles were claimed without charge, exposing centuries of neglected health needs while forcing Parliament to introduce partial charges in 1951.",

        "revealHeading": "What Legislation Texts Miss",

        "revealsWhatChroniclesMiss": "An ordinary pair of pink utility glasses brings the abstract 1948 NHS Act down to street level—showing both immediate relief from poor eyesight and the lifelong tension between unlimited public demand and Treasury budgets.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "Sturdy optical frames reveal universal post-war access to everyday clinics, yet cannot convey the fierce resistance of BMA doctors before 1948 or modern lifestyle challenges like smoking and heart disease.",

        "whyItMatters": "Crowns the 700-year journey from charitable care and fee-paying healers to tax-funded universal healthcare in modern Britain."

      }

    ]

  },

  weimar_nazi_germany: {

    "unitId": "weimar_nazi_germany",

    "title": "The Unexpected Museum: Six Objects That Track Germany From Republic to Dictatorship",

    "subtitle": "Examine six everyday physical objects—never shown in your lesson spreads—to test whether Weimar’s collapse and Nazi rule rested mainly on coercion or everyday compliance.",

    "era": "1918–1939",

    "keyStage": "GCSE",

    "curatorDebate": {

      "title": "Settle the Historian’s Debate: Did Weimar Collapse and Nazi Rule Rest Mainly on Coercion or Compliance?",

      "prompt": "Using everyday physical objects across this unit rather than government decrees alone, pair one object for each claim below—then write your Curator’s Plaque.",

      "writtenRecordsTerm": "official government decrees",

      "claimA": {

        "label": "Claim A · Economic Shock & State Coercion (1918–1939)",

        "text": "Currency collapse, proportional-voting paralysis, pressured street collections, and police-stamped identity passes trapped Germans through hardship and force."

      },

      "claimB": {

        "label": "Claim B · Fragile Loyalty, Spectacle & Everyday Participation (1918–1939)",

        "text": "Constitutional coins needing to plead for loyalty, multi-party voter splits, Olympic pageantry, and badge-wearing conformity show how public attitudes shaped outcomes."

      },

      "synthesis": "Official laws alone make 1918–1939 look like a simple story of brute force, yet six surviving objects expose how material crisis and public compliance reinforced one another. Fired stoneware tram tokens (1921) reveal early monetary fragility before 1923 hyperinflation, while a 1929 Constitution coin still had to beg citizens for loyalty on the eve of the Wall Street Crash. In November 1932, twenty-two competing party lists on one ballot gridlocked democracy without giving Hitler a majority—before 1936 Olympic steel torches masked terror for foreign guests, Winterhilfswerk pins policed conformity on winter coats, and 1939 ‘J’-stamped passports turned prejudice into inescapable state paperwork."

    },

    "exhibits": [

      {

        "id": "wng_01",

        "tier": 1,

        "lessonIndex": 1,

        "name": "Meissen Stoneware “Notgeld” 40-Pfennig Coin",

        "date": "1921",

        "lessonLink": "KT1.2 · Early Challenges to the Republic (1919–1923)",

        "accreditationCue": "Complete KT1.2 Quick Check (60%+) or Exam Practice",

        "image": "images/weimar_nazi_germany/museum/museum_01_meissen_notgeld_1921.jpg",

        "archive": "State Porcelain Manufactory Meissen / Numismatic Archive (Public Domain)",

        "mysteryClues": [

          {

            "label": "Material",

            "value": "Terracotta-brown fired ceramic (stoneware), not bronze, nickel, or silver"

          },

          {

            "label": "Inscription",

            "value": "Front reads “HOCHBAHN” above “40” and “HAMBURG” inside a scalloped border"

          },

          {

            "label": "Mintmark",

            "value": "Tiny crossed swords beneath a winged figure on the reverse—the Meissen emblem"

          }

        ],

        "mysteryPrompt": "Why was Germany’s luxury Meissen porcelain factory firing reddish-brown clay 40-pfennig tram tokens for Hamburg commuters in 1921?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Hamburg sold luxury china plates to repay reparations to France",

            "isMatch": false,

            "note": "Notice the figure ‘40’ and ‘HOCHBAHN’ (Hamburg’s elevated railway)—these small 27 mm discs circulated as everyday tram change, not luxury dinner plates."

          },

          {

            "id": "b",

            "text": "Coin metals vanished in inflation so cities minted ceramic money",

            "isMatch": true,

            "note": "Spot on — post-war metal shortages and rising inflation made copper and nickel worth more than coins’ face value, so transit networks and towns ordered ceramic ‘Notgeld’ (emergency money) from Meissen kilns."

          },

          {

            "id": "c",

            "text": "Kaiser Wilhelm’s royal mint replaced banknotes across all states",

            "isMatch": false,

            "note": "Kaiser Wilhelm had abdicated in November 1918, and these emergency tokens were issued locally in 1921—before 1923 hyperinflation made even ceramic pfennigs worthless."

          }

        ],

        "placard": "Struck in brown Böttger stoneware by the State Porcelain Manufactory at Meissen in 1921, this 40-pfennig token served commuters on Hamburg’s elevated railway during Weimar’s post-war economic crisis. Because metal shortages and rising inflation drove copper and nickel coins out of pockets into melting pots, German municipalities and transport firms issued emergency currency (‘Notgeld’) in clay—before 1923 hyperinflation turned even 40-pfennig tokens into worthless relics.",

        "revealHeading": "What 1923 Wheelbarrow Photos Miss",

        "revealsWhatChroniclesMiss": "Famous 1923 photos of trillion-mark stacks make hyperinflation look sudden, yet a 1921 ceramic tram coin proves small-change confidence was already crumbling two years before the Ruhr occupation.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A 1921 emergency coin reflects early currency stress and metal hoarding—not the deliberate passive-resistance strikes in the 1923 Ruhr that triggered runaway hyperinflation.",

        "whyItMatters": "Exposes early Weimar economic fragility long before the 1923 hyperinflation crash wiped out middle-class savings."

      },

      {

        "id": "wng_02",

        "tier": 2,

        "lessonIndex": 2,

        "name": "Weimar Constitution 10th-Anniversary 3-Reichsmark Coin",

        "date": "11 August 1929",

        "lessonLink": "KT1.3 · Recovery of the Republic (1924–1929)",

        "accreditationCue": "Complete KT1.3 Quick Check (60%+) or Exam Practice",

        "image": "images/weimar_nazi_germany/museum/museum_02_weimar_constitution_coin_1929.jpg",

        "archive": "German Numismatic Collection / Karlsruhe Mint Mark “G” (CC0)",

        "mysteryClues": [

          {

            "label": "Symbol",

            "value": "A bare right hand raised in a two-fingered oath (‘Schwurhand’) inside an arch"

          },

          {

            "label": "Motto",

            "value": "Rim lettering reads ‘TREUE DER VERFASSUNG’ (Loyalty to the Constitution)"

          },

          {

            "label": "Date",

            "value": "Lower band stamped ‘1919·1929 / 11.AUGUST / G’ below the raised oath hand"

          }

        ],

        "mysteryPrompt": "Look at the raised oath hand and motto ‘Loyalty to the Constitution’ dated 11 August 1929. Why did the republic still have to press that plea into silver at the peak of its ‘Golden Twenties’?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Nazi MPs forced the Berlin mint to stamp loyalty oaths in 1929",

            "isMatch": false,

            "note": "In 1929 the Nazis held only 12 Reichstag seats (2.6% of the vote); Hindenburg himself appeared on the coin’s obverse as President."

          },

          {

            "id": "b",

            "text": "Stresemann replaced paper notes with silver under Locarno",

            "isMatch": false,

            "note": "The Reichsmark replaced the Rentenmark in 1924 under the Dawes Plan—this commemorative 3-Reichsmark piece celebrated ten years since the 1919 Constitution."

          },

          {

            "id": "c",

            "text": "Democrats hailed recovery while defending shaky loyalty",

            "isMatch": true,

            "note": "Spot on — despite economic loans and Locarno treaties, monarchists, nationalists, and communists still rejected the 1919 Constitution, forcing democrats to rally civic loyalty weeks before Stresemann died and Wall Street crashed."

          }

        ],

        "placard": "Minted in silver on 11 August 1929—ten years to the day after President Ebert signed the Weimar Constitution—this 3-Reichsmark coin paired President Hindenburg’s portrait with a sworn hand pledging ‘Loyalty to the Constitution’. Yet just weeks after its issue, Gustav Stresemann died on 3 October and the Wall Street Crash recalled American loans, exposing how brittle Weimar’s political consensus really remained.",

        "revealHeading": "What Golden-Twenties Recovery Stats Miss",

        "revealsWhatChroniclesMiss": "Rising factory output and Dawes loans suggest a settled democracy by 1928–29, yet minting a silver coin begging for constitutional loyalty betrays deep continuing hostility from old elites and extremists.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A celebratory state coin expresses official republican hopes in August 1929—not how millions of unemployed voters would abandon democratic parties once US loans vanished that autumn.",

        "whyItMatters": "Captures Weimar’s ‘dancing on a volcano’ zenith right before October 1929 shattered economic recovery."

      },

      {

        "id": "wng_03",

        "tier": 3,

        "lessonIndex": 6,

        "name": "November 1932 Württemberg Reichstag Election Ballot",

        "date": "6 November 1932",

        "lessonLink": "KT2.3 · The Growth of Nazi Support (1929–1932)",

        "accreditationCue": "Complete KT2.3 Quick Check (60%+) or Exam Practice",

        "image": "images/weimar_nazi_germany/museum/museum_03_reichstag_ballot_nov1932.jpg",

        "archive": "Norwegian Center for Holocaust and Minority Studies (HL-senteret), Oslo (CC BY-SA 4.0)",

        "mysteryClues": [

          {

            "label": "Top Lists",

            "value": "Headed by 1. Nazi Party (Hitlerbewegung), 2. Sozialdemokratische Partei (marked ‘X’), and 3. Kommunistische Partei (Frau Zetkin)"

          },

          {

            "label": "Fragmentation",

            "value": "Twenty-two competing party lists crammed down one sheet, numbered up to list 29"

          },

          {

            "label": "Depression Splinters",

            "value": "Single-issue lists include 9a (Erwerbslosenfront — Unemployed Front) and 27 (Inflation Victims)"

          }

        ],

        "mysteryPrompt": "Inspect the top three party lines and the tiny single-issue groups squeezed down to number 29. What does this actual November 1932 ballot expose about both Nazi strength and Weimar’s democratic deadlock?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Proportional voting split seats while Nazis lacked a majority",

            "isMatch": true,

            "note": "Spot on — proportional representation let 22 Depression splinter lists compete on one ballot, leaving coalitions paralysed while the NSDAP topped the list yet still dropped to 33.1%—and this voter marked ‘X’ for the SPD."

          },

          {

            "id": "b",

            "text": "Hindenburg outlawed rival parties before November voting opened",

            "isMatch": false,

            "note": "Look down the ballot from 1 to 29: Nazi Party (1), Social Democrats (2), Communists (3), Centre (4), and 18 other lists all stood openly in November 1932."

          },

          {

            "id": "c",

            "text": "Hitler captured an outright Reichstag majority in a two-way contest",

            "isMatch": false,

            "note": "The NSDAP never won an outright majority in a free Weimar election—in November 1932 their Reichstag seats actually fell from 230 to 196."

          }

        ],

        "placard": "Used in the constituency of Württemberg on 6 November 1932, this tall printed ballot lists twenty-two rival parties—from the NSDAP at line 1 and the SPD (crossed by this voter at line 2) to Communist leader Clara Zetkin at line 3 and Depression grievance lists for unemployed workers and inflation pensioners. Weimar’s proportional voting let small factions splinter parliament, yet the Nazis still fell from 230 seats to 196—forcing Hitler to rely on Hindenburg’s January 1933 backstairs deal.",

        "revealHeading": "What Seat-Count Bar Charts Miss",

        "revealsWhatChroniclesMiss": "Summary election graphs hide the bewildering clutter voters faced in the booth: twenty-two competing lists driven by Depression grievances—plus proof that many Germans still voted SPD or KPD against Hitler.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A single marked ballot shows democratic choice in November 1932—not the secret Villa Schröder talks in January 1933 where Papen and Hindenburg handed Hitler the Chancellorship.",

        "whyItMatters": "Demonstrates simultaneously how Weimar’s voting system fractured coalitions and why Nazi electoral power alone could not win a majority."

      },

      {

        "id": "wng_04",

        "tier": 4,

        "lessonIndex": 10,

        "name": "1936 Berlin Olympic Krupp Stainless Steel Torch",

        "date": "July–August 1936",

        "lessonLink": "KT3.3 · Controlling and Influencing Attitudes (1933–1939)",

        "accreditationCue": "Complete KT3.3 Quick Check (60%+) or Exam Practice",

        "image": "images/weimar_nazi_germany/museum/museum_04_olympic_torch_1936.jpg",

        "archive": "The Olympic Museum, Lausanne, Switzerland (CC BY-SA 4.0)",

        "mysteryClues": [

          {

            "label": "Material & Form",

            "value": "Precision-machined silver-grey steel cylinder topped by a wide circular burner plate"

          },

          {

            "label": "Engraving",

            "value": "Top rim reads ‘ALS DANK DEM TRÄGER · ORGANISATIONS-KOMITEE FÜR DIE XI. OLYMPIADE BERLIN 1936’"

          },

          {

            "label": "Dedication",

            "value": "Inscription translates as ‘As thanks to the bearer’—naming only the Berlin 1936 Olympic Committee"

          }

        ],

        "mysteryPrompt": "No Olympic Games before 1936 had ever staged a torch relay. Why did the Nazi regime ask Krupp armaments engineers to forge 3,840 steel torches for a relay from ancient Olympia to Berlin?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Weimar democrats started the relay in 1931 to celebrate Versailles",

            "isMatch": false,

            "note": "Read the engraved dedication on the steel ring: ‘BERLIN 1936’—the torch relay was invented specifically for the 1936 Nazi-hosted Games."

          },

          {

            "id": "b",

            "text": "Classical prestige and modern steel masked police-state terror abroad",

            "isMatch": true,

            "note": "Spot on — orchestrated with Goebbels’s propaganda team, the 1936 torch relay linked Nazi Germany to ancient Greece and Krupp engineering while temporarily hiding antisemitic signs from foreign visitors."

          },

          {

            "id": "c",

            "text": "Jesse Owens carried this torch to protest the 1935 Nuremberg Laws",

            "isMatch": false,

            "note": "Jesse Owens won four gold medals on the track despite Nazi racial myths, while German athletes carried the Krupp torches along the relay route."

          }

        ],

        "placard": "Designed by sculptor Walter Lemcke and manufactured in Nirosta stainless steel by industrial giant Krupp, torches like this carried flame from Olympia in Greece to Berlin in summer 1936—the first torch relay in modern Olympic history. Dedicated on its rim ‘As thanks to the bearer’, the relay paired classical prestige with German engineering to project peace and ‘normalcy’ abroad while anti-Jewish signs were briefly hidden from tourists.",

        "revealHeading": "What Medal Tables Miss",

        "revealsWhatChroniclesMiss": "Sporting results focus on Jesse Owens’s four golds, whereas a Krupp steel torch exposes how carefully the regime choreographed ritual, architecture, and technology for global prestige.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A gleaming museum torch reveals the regime’s polished international shopfront—not the Gestapo ‘protective custody’ camps and censorship operating undisturbed inside Germany.",

        "whyItMatters": "Exposes the deliberate contrast between Nazi Germany’s cultured international ‘facade of normalcy’ and domestic dictatorship."

      },

      {

        "id": "wng_05",

        "tier": 5,

        "lessonIndex": 14,

        "name": "‘Winterhilfswerk’ (Winter Relief) Embroidered Pin Badge",

        "date": "1935–1936",

        "lessonLink": "KT4.3 · Employment and Living Standards (1933–1939)",

        "accreditationCue": "Complete KT4.3 Quick Check (60%+) or Exam Practice",

        "image": "images/weimar_nazi_germany/museum/museum_05_whw_fundraising_badge_1935.jpg",

        "archive": "Auckland War Memorial Museum Tāmaki Paenga Hira (1996.71.385, CC BY 4.0)",

        "mysteryClues": [

          {

            "label": "Design",

            "value": "Silver-framed cream cloth embroidered with an orange-and-brown lute-playing jester"

          },

          {

            "label": "Motto",

            "value": "Red-brown lettering reads ‘Willst Du rechte Freud’ so mildere Anderer Leid!’"

          },

          {

            "label": "Date Stamp",

            "value": "Lower left stitched in dark blue Gothic thread: ‘W.H.W. 1935/36’"

          }

        ],

        "mysteryPrompt": "Why did a dictatorship boasting of ‘zero unemployment’ sell millions of cheerful folk-art badges like this on German streets—and watch closely to see who pinned one onto their winter coat?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Rearmament squeezed welfare so street collections enforced conformity",

            "isMatch": true,

            "note": "Spot on — under ‘Guns before Butter’, state budgets favoured weapons over poor relief, so Winterhilfswerk collections docked pay and pressured Germans into buying lapel badges to prove ‘Volksgemeinschaft’ loyalty."

          },

          {

            "id": "b",

            "text": "Trade unions sold these pins to fund strike pay under the DAF",

            "isMatch": false,

            "note": "Independent trade unions and strikes were banned in May 1933 when Robert Ley’s German Labour Front (DAF) took over workers’ lives."

          },

          {

            "id": "c",

            "text": "Only unemployed factory workers could wear Winterhilfswerk badges",

            "isMatch": false,

            "note": "Badges were sold to employed shoppers, commuters, and families—anyone walking coat-bare past Hitler Youth tin-collectors risked public suspicion."

          }

        ],

        "placard": "Stitched in bright folk colours with a cheerful lute player and the motto ‘If you wish true joy, soothe another’s suffering’, this 1935–36 Winterhilfswerk pin hid a harsh economic bargain. As accelerating rearmament (‘Guns before Butter’—expanded under the 1936 Four-Year Plan) squeezed state welfare budgets and kept wages tight, Nazi authorities pushed winter poverty relief onto workers through wage deductions and insistent street collections—turning a tiny charity pin into a wearable test of political loyalty.",

        "revealHeading": "What Nazi Employment Figures Miss",

        "revealsWhatChroniclesMiss": "Propaganda posters promised shared prosperity inside the Volksgemeinschaft, yet a mass-produced winter charity pin proves hardship persisted while ‘voluntary’ giving functioned as a conformity tax.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A decorative pin reveals street-level social pressure and coerced charity—not how the Reich Labour Service (RAD), rearmament, and conscription concealed ‘invisible unemployment’.",

        "whyItMatters": "Reveals the everyday reality behind ‘Guns before Butter’ and how social conformity operated in 1930s German streets."

      },

      {

        "id": "wng_06",

        "tier": 6,

        "lessonIndex": 15,

        "isSynthesisExhibit": true,

        "name": "German ‘J’-Stamped Passport of Siegfried Jacobsberg",

        "date": "3 April 1939",

        "lessonLink": "KT4.4 · The Persecution of Minorities (1933–1939)",

        "accreditationCue": "Complete KT4.4 Quick Check (60%+) or Exam Practice",

        "image": "images/weimar_nazi_germany/museum/museum_06_passport_j_stamp_1939.jpg",

        "archive": "United States Holocaust Memorial Museum (USHMM), Public Domain",

        "mysteryClues": [

          {

            "label": "Margin Stamp",

            "value": "Large ‘J’ stamped beside ‘REISEPASS’ with the handwritten date ‘3.4.39’ inside"

          },

          {

            "label": "Added Name",

            "value": "Faint handwritten ‘Israel’ inserted in the left margin beside ‘Siegfried Jacobsberg’"

          },

          {

            "label": "Authority",

            "value": "Printed ‘DEUTSCHES REICH · REISEPASS’ beneath a round ‘Polizeipräsident in Stettin’ seal"

          }

        ],

        "mysteryPrompt": "Look at the giant stamped ‘J’, the date ‘3.4.39’, and the added name ‘Israel’ beside ‘Siegfried Jacobsberg’. Why did Nazi bureaucracy mark citizens’ passports this way in 1938–1939?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Only foreign diplomats received lettered Reich travel permits",

            "isMatch": false,

            "note": "Notice ‘STAATSANGEHÖRIGKEIT: DEUTSCHES REICH’—Jacobsberg was a German citizen stripped of equal rights, not a foreign diplomat."

          },

          {

            "id": "b",

            "text": "Weimar border guards stamped ‘J’ to track 1923 currency smugglers",

            "isMatch": false,

            "note": "Check the date inked inside the ‘J’: ‘3.4.39’ (3 April 1939), issued after the October 1938 Nazi decree targeting German Jews."

          },

          {

            "id": "c",

            "text": "Police marked Jewish passports to enforce exclusion and flight",

            "isMatch": true,

            "note": "Spot on — after Swiss border officials sought a way to spot German Jewish refugees, the October 1938 decree invalidated Jewish passports unless stamped ‘J’, pushing targets like Jacobsberg into desperate pre-war exile."

          }

        ],

        "placard": "Stamped on 3 April 1939 by the Stettin Police President, this German passport (numbered J. 34/37) bears the forced extra name ‘Israel’ (effective from January 1939) and the large ‘J’ (stamped in red ink on original booklets, shown here in a monochrome archive copy) ordered by the October 1938 passport decree after Swiss authorities requested a border marker. Siegfried Jacobsberg used this document to reach Shanghai—one of the last visa-free havens open after the 1938 Evian Conference—in June 1939, weeks before war engulfed Europe.",

        "revealHeading": "What Foreign Border Policies Miss",

        "revealsWhatChroniclesMiss": "Standard timelines skip straight from the 1935 Nuremberg Laws to November 1938 Kristallnacht, whereas one passport reveals how Nazi decrees and international border barriers combined to trap German Jews.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A pre-war passport proves bureaucratic persecution and forced flight before September 1939—not the separate fate of disabled people, Roma and Sinti, or the wartime escalation after 1939.",

        "whyItMatters": "Crowns the 1918–1939 unit by showing how state prejudice became stamped onto everyday identity papers before war began."

      }

    ]

  },

  eee: {

    "unitId": "eee",

    "title": "The Unexpected Museum: Six Objects That Shaped Elizabethan England",

    "subtitle": "Examine six physical artefacts—never shown in your lesson spreads—to test whether Elizabeth I secured her throne through royal command and warships alone, or through everyday faith, trade, and social survival.",

    "era": "1558–1588",

    "keyStage": "GCSE",

    "curatorDebate": {

      "title": "Settle the Historian’s Debate: How Did Elizabeth I Really Secure Her Throne (1558–1588)?",

      "prompt": "Using the six unseen physical objects across this unit rather than parliamentary statutes and official chronicles alone, pair one object that supports each claim below—then write your own Curator’s Plaque.",

      "writtenRecordsTerm": "parliamentary statutes and official chronicles",

      "claimA": {

        "label": "Claim A · Crown Policy, Royal Diplomacy & Armed Defence",

        "text": "Elizabeth kept control mainly from above—through the 1559 Religious Settlement’s parish laws, tight inquiries into Mary Stuart’s letters, Habsburg rivalry in Europe, and naval victory in 1588."

      },

      "claimB": {

        "label": "Claim B · Parish Adaptation, Everyday Wealth & Changing Habits",

        "text": "Ordinary worshippers, rich merchants, struggling townsfolk, and tavern smokers shaped Elizabethan England from below—adapting church worship, guarding against plague, and buying New World goods."

      },

      "synthesis": "Statutes and battle maps make 1558–1588 look purely top-down, yet six physical objects reveal how state power and daily life collided: an engraved parish communion cup carried the 1559 Settlement onto local altars; a French silver casket captures the contested evidence behind Mary Stuart’s 1568 downfall; a 1558 silver Philipsdaalder reminds us Philip II once claimed England’s crown before war broke out; a 1588 Dutch medal framed Armada triumph as God’s wind; a London silver pomander reveals elite anxiety over urban crowding and plague; and a fingertip-sized clay tobacco pipe proves Raleigh’s Virginia ventures transformed everyday English habits even while Roanoke vanished."

    },

    "exhibits": [

      {

        "id": "eee_01",

        "tier": 1,

        "lessonIndex": 1,

        "name": "Elizabethan Silver Communion Cup (“SOUTH MORTON”)",

        "date": "1584–85",

        "lessonLink": "KT 1.2 · The ‘Settlement’ of Religion, 1559",

        "accreditationCue": "Complete KT 1.2 Quick Check (60%+) or Exam Practice",

        "image": "images/eee/museum/museum_01_elizabethan_communion_cup_1584.jpg",

        "archive": "The Metropolitan Museum of Art, New York (Accession 68.141.296, CC0)",

        "mysteryClues": [

          {

            "label": "Material & Marks",

            "value": "Tall silver cup (18.4 cm) stamped below the rim with four hallmarks including date letter ‘G’"

          },

          {

            "label": "Engraving",

            "value": "Scrolled foliate rim and mid-bowl band visibly engraved with the capital letters ‘SOVTH’"

          },

          {

            "label": "Proportion",

            "value": "Deep, wide straight-sided beaker bowl set on a narrow knopped stem and stepped circular foot"

          }

        ],

        "mysteryPrompt": "Inspect the four hallmarks stamped below the rim, the deep straight-sided bowl, and the broad capital letters ‘SOVTH…’ curving around the belly. Who commissioned large silver cups of this shape in Tudor England, and why were they made?",

        "hypotheses": [

          {

            "id": "a",

            "text": "A medieval massing cup reserved solely for parish priests",

            "isMatch": false,

            "note": "Medieval Catholic massing chalices had small shallow bowls because only the priest drank the wine; this deep 1584–85 London cup was hammered much larger so whole congregations could share."

          },

          {

            "id": "b",

            "text": "A Protestant communion cup made so parishioners shared wine",

            "isMatch": true,

            "note": "Spot on — following Elizabeth’s 1559 Settlement and Royal Injunctions, bishops ordered parishes to melt down Catholic massing chalices into taller communion cups so ordinary villagers drank both bread and wine."

          },

          {

            "id": "c",

            "text": "A royal banquet goblet presented to Francis Drake after Cadiz",

            "isMatch": false,

            "note": "Look at the plain parish inscription ‘SOVTH MORTON’ (South Moreton, wrapping past ‘SOVTH’ on the front) and the 1584–85 London date letter ‘G’—this was everyday parish church plate made before Drake’s 1587 Cadiz raid."

          }

        ],

        "placard": "Crafted in London in 1584–85 and stamped beside the rim with the crowned leopard’s head, lion passant, and date letter ‘G’, this 18.4 cm parcel-gilt silver cup belonged to the parish of South Moreton (inscribed around the belly as ‘SOVTH MORTON’). Under the 1559 Act of Uniformity and Royal Injunctions—enforced through episcopal visitations—parishes across England melted down old Catholic ‘massing chalices’ (which only priests drank from) and hammered them into deep, straight-sided communion cups so the whole congregation could drink the communion wine.",

        "revealHeading": "What Parliamentary Statutes Miss",

        "revealsWhatChroniclesMiss": "The 1559 Act of Uniformity records legal clauses at Westminster, whereas an engraved parish communion cup proves how Elizabeth’s ‘Middle Way’ physically remade Sunday worship on village altars across England.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "Conforming to a new parish silver cup cannot tell us whether South Moreton villagers genuinely embraced Protestant doctrine inside their hearts, or simply obeyed visitations to avoid one-shilling (12d) recusancy fines.",

        "whyItMatters": "Makes the everyday impact of Elizabeth’s 1559 Religious Settlement tangible through surviving parish silver."

      },

      {

        "id": "eee_02",

        "tier": 2,

        "lessonIndex": 3,

        "name": "Silver-Gilt French Strongbox Linked to the “Casket Letters”",

        "date": "c. 1500 (1568 Inquiry)",

        "lessonLink": "KT 1.4 · The Problem of Mary, Queen of Scots, 1568–69",

        "accreditationCue": "Complete KT 1.4 Quick Check (60%+) or Exam Practice",

        "image": "images/eee/museum/museum_02_mary_stuart_silver_casket.jpg",

        "archive": "National Museums Scotland, Edinburgh (CC BY-SA 4.0)",

        "mysteryClues": [

          {

            "label": "Craftsmanship",

            "value": "Domed silver-gilt miniature strongbox covered in pierced scrollwork panels and rosette rivets"

          },

          {

            "label": "Security",

            "value": "Front clasp frame and lid loop paired with a detached metal lock and ornate trefoil-handled key"

          },

          {

            "label": "Central Frame",

            "value": "Blank silver plaque with twisted border framed beneath the front lid clasp"

          }

        ],

        "mysteryPrompt": "Examine the pierced silver-gilt lid, blank front frame, and detached lock and key laid out before this miniature strongbox. What made a small locked chest like this so prized—and later infamous—in Elizabethan Britain?",

        "hypotheses": [

          {

            "id": "a",

            "text": "A London treasury chest storing customs duties on wool exports",

            "isMatch": false,

            "note": "Made in Paris around 1493–1510, this dainty pierced silver-gilt chest was built to guard royal jewels or private papers—not bulky customs ledgers or wool tax silver."

          },

          {

            "id": "b",

            "text": "An Elizabethan reliquary built to conceal illegal rosaries",

            "isMatch": false,

            "note": "English Catholic recusants hid small rosaries inside secret priest holes; this aristocratic French royal box was produced openly in court by Mary’s Scottish rivals."

          },

          {

            "id": "c",

            "text": "The silver box tied to Mary Stuart’s 1568 letters case",

            "isMatch": true,

            "note": "Spot on — at the 1568–69 York and Westminster conferences, the Earl of Moray produced a locked silver casket carrying the ‘Casket Letters’ accusing Mary, Queen of Scots of Lord Darnley’s murder."

          }

        ],

        "placard": "Crafted in Paris between 1493 and 1510 and preserved for centuries at Lennoxlove House before entering National Museums Scotland, this silver-gilt coffret with a detached lock and key is traditionally identified as the casket opened at Westminster in December 1568. When Mary, Queen of Scots fled to England after Darnley’s murder and Lochleven, her half-brother Moray presented love poems and letters allegedly locked inside this chest—handing Elizabeth an insoluble dilemma between freeing a dangerous Catholic rival and executing an anointed queen.",

        "revealHeading": "What Inquiry Transcripts Miss",

        "revealsWhatChroniclesMiss": "Official summaries record legal charges at York and Westminster, while seeing a tiny lockable royal box captures the theatrical court drama that tarnished Mary’s reputation without letting Elizabeth risk a guilty verdict.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "Historians cannot prove beyond doubt that this exact Lennoxlove casket was the one opened in 1568—nor settle whether the original ‘Casket Letters’ inside were genuine letters or clever forgeries by Mary’s Scottish enemies.",

        "whyItMatters": "Anchors the 1568–69 Casket Letters inquiry and teaches rigorous caution about provenance and forgery."

      },

      {

        "id": "eee_03",

        "tier": 3,

        "lessonIndex": 5,

        "name": "King Philip II Silver “Philipsdaalder” Coin",

        "date": "1558",

        "lessonLink": "KT 2.2 · Relations with Spain, 1569–1585",

        "accreditationCue": "Complete KT 2.2 Quick Check (60%+) or Exam Practice",

        "image": "images/eee/museum/museum_03_philip_ii_philipsdaalder_1558.jpg",

        "archive": "Teylers Museum, Haarlem, Netherlands (CC0)",

        "mysteryClues": [

          {

            "label": "Portrait",

            "value": "Bearded left-facing bust in plate armour and ruffled collar struck on a wide silver coin"

          },

          {

            "label": "Latin Rim",

            "value": "Reads ‘PHS · D · G · HISP · ANG · Z · REX · DVX · GEL ·’ inside a beaded border"

          },

          {

            "label": "Year Stamped",

            "value": "Dated ‘1558’ along the lower rim beneath the armoured bust"

          }

        ],

        "mysteryPrompt": "Read the year ‘1558’ at the base and the Latin rim title ‘PHS · D · G · HISP · ANG · Z · REX’—pairing Spain (‘HISP’) and England (‘ANG’). What historical moment explains this silver coin?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Philip’s 1558 English claim before war erupted in the 1580s",

            "isMatch": true,

            "note": "Spot on — married to Queen Mary I until November 1558, Philip II styled himself King of England (‘ANG REX’) and even proposed to Elizabeth before Protestant reform, Drake’s raids, and the Dutch Revolt tore Spain and England apart."

          },

          {

            "id": "b",

            "text": "A silver token minted by Drake after capturing Peru gold",

            "isMatch": false,

            "note": "Francis Drake captured Spanish silver off Peru twenty-one years later in 1579; this official Nijmegen coin bears Philip II’s own portrait and royal titles in 1558."

          },

          {

            "id": "c",

            "text": "Elizabeth’s coinage celebrating her victory at Gravelines",

            "isMatch": false,

            "note": "Look at the bearded profile in Habsburg plate armour and the ‘1558’ date—this coin shows Philip II of Spain thirty years before Gravelines."

          }

        ],

        "placard": "Struck at Nijmegen in the Duchy of Guelders (‘DVX GEL’) in 1558, this heavy silver Philipsdaalder depicts King Philip II in plate armour and ruffled collar. Its bold rim legend—‘PHS · D · G · HISP · ANG · Z · REX’—proclaims him King of Spain and England (‘Angliae’) alongside his rule over the Low Countries. Because Philip had wed Mary I, he spent 1558–59 trying to preserve an alliance against France, yet England’s Protestant settlement, Drake’s privateering raids, and Elizabeth’s backing for Dutch rebels in provinces like Guelders (‘DVX GEL’) steadily turned uneasy partners into deadly enemies by 1585.",

        "revealHeading": "What War Timelines Miss",

        "revealsWhatChroniclesMiss": "Studying 1585–88 alone makes Anglo-Spanish war look inevitable from birth, whereas a 1558 coin stamped ‘King of England’ proves Philip and Elizabeth began as cautious dynastic allies before trade, faith, and the Netherlands split them.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A 1558 Netherlands silver coin reveals Philip II’s dynastic claim at the start of Elizabeth’s reign—it cannot explain how Drake’s 1577–80 Pacific plunder or William of Orange’s 1584 assassination later drove both kingdoms to war.",

        "whyItMatters": "Illuminates both Spain’s wealth in the Low Countries and how sharply Anglo-Spanish relations deteriorated after 1558."

      },

      {

        "id": "eee_04",

        "tier": 4,

        "lessonIndex": 7,

        "name": "Dutch Silver Armada Medal (“Flavit Jehovah et Dissipati Sunt”)",

        "date": "1588",

        "lessonLink": "KT 2.4 · The Spanish Armada: Strategy, Conflict & Defeat, 1588",

        "accreditationCue": "Complete KT 2.4 Quick Check (60%+) or Exam Practice",

        "image": "images/eee/museum/museum_04_armada_flavit_silver_medal_1588.jpg",

        "archive": "Rijksmuseum, Amsterdam (Accession NG-VG-1-471, CC0)",

        "mysteryClues": [

          {

            "label": "Obverse Scene",

            "value": "Crowded sailing warships pitching in high waves beneath storm clouds, light rays, and Hebrew script"

          },

          {

            "label": "Latin Motto",

            "value": "Rim reads ‘FLAVIT [יהוה] ET · DISSIPATI · SVNT · 1588’ (right face: ‘ALLIDOR · NON · LÆDOR’)"

          },

          {

            "label": "Reverse Scene",

            "value": "Church standing fast on a craggy sea rock above a crowned coat of arms in stormy waves"

          }

        ],

        "mysteryPrompt": "Inspect both sides of this 1588 silver piece: sailing ships tossed beneath storm clouds on the left, and a rock-perched church above a crowned coat of arms on the right. Who struck it, and what message did it broadcast?",

        "hypotheses": [

          {

            "id": "a",

            "text": "A Spanish victory coin struck in Madrid to honour Parma’s troops",

            "isMatch": false,

            "note": "Read the Latin border ‘FLAVIT ... ET DISSIPATI SVNT 1588’ on the left and see the crowned shield of Dutch leader Maurice of Nassau on the reverse—this medal celebrates the scattering of Spain’s Armada, not Spanish victory."

          },

          {

            "id": "b",

            "text": "A 1588 Dutch medal crediting God’s storm for Armada ruin",

            "isMatch": true,

            "note": "Spot on — Dutch medallist Gerard van Bylaer captured Protestant Europe’s joyful belief that divine gales destroyed Philip II’s fleet, though English fireships and Gravelines broadsides first broke its crescent formation."

          },

          {

            "id": "c",

            "text": "A sea pass issued by Drake during his Pacific voyage",

            "isMatch": false,

            "note": "Dated clearly ‘1588’ with battered Armada galleons and Dutch shields, this 5.2 cm commemorative silver piece marked the defeat of Philip II’s invasion fleet."

          }

        ],

        "placard": "Struck in silver at Dordrecht in 1588 by medallist Gerard van Bylaer, this medal became one of the most famous pieces of propaganda celebrating the Spanish Armada’s defeat. One side portrays Spanish galleons scattered beneath heavenly wind rays and the Hebrew name of God (‘FLAVIT יהוה ET DISSIPATI SVNT 1588’); the reverse shows the Protestant Church perched securely on a rock amidst raging waves (‘ALLIDOR NON LAEDOR’ — ‘I am struck, not harmed’). For Dutch rebels and English Protestants alike, it turned fierce North Sea and Atlantic gales into proof that God Himself had saved their faith.",

        "revealHeading": "What Naval Diagrams Miss",

        "revealsWhatChroniclesMiss": "Battle charts track ship speeds and cannon range, whereas a celebratory 1588 silver medal reveals the intense religious propaganda—the ‘Protestant Wind’—that shaped how contemporaries interpreted victory across Europe.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "Crediting ‘Jehovah’s breath’ alone erases the human reasons the Armada failed: Lord Howard’s midnight fireships breaking anchor off Calais, faster English race-built galleons outgunning Spain at Gravelines, and Parma’s missing deep-water port.",

        "whyItMatters": "Tests the central GCSE Armada debate directly in metal: weather and providence versus English tactics and Spanish mistakes."

      },

      {

        "id": "eee_05",

        "tier": 5,

        "lessonIndex": 9,

        "name": "Elizabethan Hinged Silver Spice Pomander",

        "date": "c. 1580",

        "lessonLink": "KT 3.2 · The Problem of the Poor and Vagabondage, 1558–1588",

        "accreditationCue": "Complete KT 3.2 Quick Check (60%+) or Exam Practice",

        "image": "images/eee/museum/museum_05_elizabethan_silver_pomander_1580.jpg",

        "archive": "The Metropolitan Museum of Art, New York (Accession 68.141.321, CC0)",

        "mysteryClues": [

          {

            "label": "Construction",

            "value": "Small silver sphere (6.4 cm tall) divided into foliate-engraved vertical segments on bottom hinges"

          },

          {

            "label": "Suspension",

            "value": "Large circular hanging ring mounted above a scalloped finial and domed floral cap"

          },

          {

            "label": "Base & Opening",

            "value": "Clustered bottom hinge knuckles sitting above a smooth, solid flared circular foot"

          }

        ],

        "mysteryPrompt": "Look at the top hanging ring, clustered bottom hinge knuckles, and engraved vertical segments on this 6.4 cm silver sphere. What was this pocket-sized sphere used for in Elizabethan England?",

        "hypotheses": [

          {

            "id": "a",

            "text": "A spice locket worn by the rich against street plague",

            "isMatch": true,

            "note": "Spot on — fearing deadly plague ‘miasma’ rising from crowded London streets and destitute districts, rich Elizabethans opened sweet spice compartments to sniff cloves and ambergris while poor townsfolk faced disease without shelter."

          },

          {

            "id": "b",

            "text": "A parish alms box collecting poor rates under the 1572 law",

            "isMatch": false,

            "note": "Notice there is no coin slot—these tiny hinged wedges fold outward from a central post to hold crushed aromatic spices, not silver pennies for the parish overseer."

          },

          {

            "id": "c",

            "text": "A silver pocket compass carried by English sailors to Roanoke",

            "isMatch": false,

            "note": "Mariners used brass magnetic needles and astrolabes; this delicately engraved silver orb (maker ‘S. B.’, London) held perfumes inside its segmented compartments."

          }

        ],

        "placard": "Crafted in London around 1580 by a silversmith signing ‘S. B.’, this compact 6.4 cm pomander (from the French ‘pomme d’ambre’, or apple of ambergris) unscrews at the finial so its engraved silver wedges hinge open like orange slices. Wealthy gentlemen and court ladies packed each compartment with costly imported cloves, cinnamon, musk, and ambergris, holding the scented ball to their noses to ward off foul urban smells and plague—striking proof of social inequality as England’s booming population crowded towns with poor migrants and ‘vagabonds’.",

        "revealHeading": "What Poor Law Acts Miss",

        "revealsWhatChroniclesMiss": "The 1572 Vagabonds Act and 1576 Poor Relief Act list harsh penalties and parish work schemes, whereas a jewel-like silver spice ball exposes how wealthy Elizabethans viewed crowded urban poverty through fear of contagion and smell.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A gentleman’s silver pomander reflects elite urban anxieties and global luxury spice access—it leaves zero physical trace of how destitute rural families survived bad harvests, enclosure, or parish houses of correction.",

        "whyItMatters": "Brings Elizabethan urban overcrowding, social divide, and Tudor miasma fears to life inside a single personal accessory."

      },

      {

        "id": "eee_06",

        "tier": 6,

        "lessonIndex": 11,

        "isSynthesisExhibit": true,

        "name": "Early Elizabethan London Clay Tobacco Pipe",

        "date": "c. 1580–1610",

        "lessonLink": "KT 3.4 · Raleigh and the Colonisation of Virginia, 1584–1588",

        "accreditationCue": "Complete KT 3.4 Quick Check (60%+) to Unlock Finale",

        "image": "images/eee/museum/museum_06_london_clay_tobacco_pipe_1580.jpg",

        "archive": "Museum of London / Portable Antiquities Scheme (FindID 587393, CC BY-SA 2.0)",

        "mysteryClues": [

          {

            "label": "Tiny Scale",

            "value": "Burnished white clay bowl—barely 1.5 cm wide outside on the scale bar (9.29 mm internal bore)"

          },

          {

            "label": "Maker’s Mark",

            "value": "Flat circular underside heel stamped with a shell or fleur-de-lys mark; notched border circling the bowl rim"

          },

          {

            "label": "Broken Form",

            "value": "Tilted, chipped bowl attached to a thick snapped cylindrical stem (47 mm long)"

          }

        ],

        "mysteryPrompt": "Check the centimetre scale bars beside this broken white clay object: its tilted bowl is barely 1.5 cm wide outside. What explains this miniature clay artefact?",

        "hypotheses": [

          {

            "id": "a",

            "text": "A medical tube blowing herbal steam into London hospitals",

            "isMatch": false,

            "note": "Examine the tilted rouletted bowl and flat stamped smoking heel (Atkinson & Oswald Type 2)—archaeologists identify this as one of London’s earliest clay tobacco pipes."

          },

          {

            "id": "b",

            "text": "A medieval church incense pipe buried beneath Durham Cathedral",

            "isMatch": false,

            "note": "Tobacco did not exist in Europe before Atlantic voyages; white ball-clay pipes only reached London workshops in the late Elizabethan era after Virginia expeditions."

          },

          {

            "id": "c",

            "text": "A tiny pipe built when Raleigh’s tobacco was scarce and dear",

            "isMatch": true,

            "note": "Spot on — after Raleigh’s 1584–88 Roanoke expeditions and Thomas Harriot’s ‘Briefe and True Report’ popularised Virginia tobacco, dried leaves cost silver weight for weight, so London pipemakers moulded tiny 9 mm bowls."

          }

        ],

        "placard": "Excavated in London and photographed here beside its stamped maker’s heel (PAS FindID 587393), this broken white clay pipe (surviving length 47 mm) has a burnished bowl measuring barely 9.29 mm across inside. When Sir Walter Raleigh’s 1585–86 Roanoke colonists and Thomas Harriot brought Virginia tobacco back to England—inspired by Algonquian smoking customs—scarce New World leaves fetched steep prices, forcing London workshops to mould miniature bowls during the 1580s.",

        "revealHeading": "What Colony Charters Miss",

        "revealsWhatChroniclesMiss": "Judged purely by abandoned Roanoke Island, Raleigh’s 1584–88 Virginia ventures look like total failures—yet tiny clay pipes littered across London show oceanic voyages had already reshaped English pockets and habits.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "Because early Type 2 clay pipes span c. 1580–1610 in archaeology, a single broken stem in London cannot prove whether it was smoked during Raleigh’s 1580s voyages or shortly after 1588—nor record the Secotan people’s bitter clashes with English settlers.",

        "whyItMatters": "Crowns the 1558–1588 unit by linking Atlantic exploration directly to everyday archaeological evidence under London streets."

      }

    ]

  },

  cme_new: {

    "unitId": "cme_new",

    "title": "The Unexpected Museum: Six Objects Across Conflict & Peacemaking",

    "subtitle": "Examine six everyday physical objects—never shown in your lesson spreads—to test whether 1945–1995 was shaped mainly by great-power diplomacy or by local survival, identity, and pressure.",

    "era": "1945–1995",

    "keyStage": "GCSE",

    "curatorDebate": {

      "title": "Settle the Historian’s Debate: Did Great-Power Diplomacy or Local Pressure Drive Conflict and Peace (1945–1995)?",

      "prompt": "Using everyday physical objects across this unit rather than treaty clauses alone, pair one object for each claim below—then write your Curator’s Plaque.",

      "writtenRecordsTerm": "peace treaties and government memos",

      "claimA": {

        "label": "Claim A · Great-Power & State Diplomacy Shaped the Region",

        "text": "British Mandate administration, UN peacekeeping forces, Cold War superpower intervention, and formal treaties at Camp David and Oslo drew the borders and set the terms."

      },

      "claimB": {

        "label": "Claim B · Local Survival, Economic Leverage & Grassroots Identity Forced Change",

        "text": "Israeli wartime state-building, Arab oil-embargo pressure, Egyptian border recovery, and Palestinian cultural defiance during the First Intifada compelled world leaders to react."

      },

      "synthesis": "Formal declarations and summit handshakes tell only half the story of 1945–1995, whereas six everyday objects expose both forces pulling together: trilingual Mandate silver stamped Britain’s clashing pledges onto pocket change, emergency Tel Aviv banknotes kept a fragile new state functioning in 1948, a brass UNEF badge reveals how removing an international buffer in May 1967 cleared the path to war, 1974 US petrol coupons prove how the 1973 Arab oil weapon rocked Western capitals, a 1982 MFO peacekeeping medal shows how Camp David required an independent Sinai buffer amid Soviet vetoes and Arab isolation, and an embroidered Intifada thobe reveals how Palestinian women carried national identity into daily life until diplomacy shifted toward Madrid and Oslo."

    },

    "exhibits": [

      {

        "id": "cme_01",

        "tier": 1,

        "lessonIndex": 0,

        "name": "British Mandate Palestine 100 Mils Silver Coin",

        "date": "1935",

        "lessonLink": "KT1 · Imperial Promises & The British Mandate (1915–39)",

        "accreditationCue": "Complete KT1 Quick Check (60%+) or Exam Practice",

        "image": "images/cme_new/museum/cme_museum_01_mandate_100_mils_1935.png",

        "archive": "Palestine Currency Board Issue / Wikimedia Commons (CC0)",

        "mysteryClues": [

          {

            "label": "Material",

            "value": "Struck silver coin showing raised beaded rims and natural tarnish on both faces"

          },

          {

            "label": "Inscriptions",

            "value": "Front reads “PALESTINE” in English, Arabic (فلسطين), and Hebrew (פלשתינה (א״י))"

          },

          {

            "label": "Motif & Date",

            "value": "Seven-leaved olive sprig set above twin dates “1935” and “١٩٣٥”"

          }

        ],

        "mysteryPrompt": "Examine the inscriptions around the olive sprig on this 1935 silver coin: English “PALESTINE”, Arabic “فلسطين”, and Hebrew “פלשתינה (א״י)”. Why did the ruling power stamp three scripts—including Hebrew initials meaning “Land of Israel”—onto one coin?",

        "hypotheses": [

          {

            "id": "a",

            "text": "League of Nations judges minted neutral coins for foreign tourists",

            "isMatch": false,

            "note": "The League of Nations held no mint; Britain governed the Mandate from Jerusalem and issued the Palestine pound as everyday legal currency."

          },

          {

            "id": "b",

            "text": "British rule balanced clashing promises to Arabs and Zionists",

            "isMatch": true,

            "note": "Spot on — Britain’s Mandate incorporated the 1917 Balfour Declaration alongside administration of an Arab majority, so officials paired Arabic “Filastin” with Hebrew initials “(א״י)” for Eretz Yisrael."

          },

          {

            "id": "c",

            "text": "Municipal councils in Jerusalem stamped local coins for trade fairs",

            "isMatch": false,

            "note": "Look at the official English, Arabic, and Hebrew lettering—this was national Mandate legal tender circulating from Haifa to Gaza, not a local fair token."

          }

        ],

        "placard": "Struck in 1935 for the Palestine Currency Board, this silver 100-mil coin carried three official languages across every market stall under the British Mandate. While the English and Arabic inscriptions named the territory Palestine, the bracketed Hebrew initials “(א״י)” stood for Eretz Yisrael (“Land of Israel”)—stamping Britain’s competing wartime pledges to Arab leaders and the Zionist movement onto ordinary pocket change on the eve of the 1936–39 Arab Revolt.",

        "revealHeading": "What Imperial Treaties Miss",

        "revealsWhatChroniclesMiss": "McMahon’s letters and Balfour’s 1917 declaration stayed locked in diplomatic files, whereas a trilingual silver coin put London’s unresolved dual mandate into every shopper’s palm.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A silver coin confirms Britain’s official trilingual compromise—not why rising Jewish immigration, land sales, and the 1936–39 Arab Revolt drove London toward the 1939 White Paper.",

        "whyItMatters": "Makes the central dilemma of British Mandate Palestine physically visible before the post-1945 crisis erupted."

      },

      {

        "id": "cme_02",

        "tier": 2,

        "lessonIndex": 2,

        "name": "Anglo-Palestine Bank 500 Mils Provisional Banknote",

        "date": "August 1948",

        "lessonLink": "KT1 · Creation of Israel & The 1948–49 War",

        "accreditationCue": "Complete KT1 Quick Check (60%+) or Exam Practice",

        "image": "images/cme_new/museum/cme_museum_02_anglo_palestine_500_mils_1948.jpg",

        "archive": "Anglo-Palestine Bank Issue / Wikimedia Commons (Public Domain)",

        "mysteryClues": [

          {

            "label": "Condition",

            "value": "Creased, heavily circulated paper banknote stamped with red serial “B047762”"

          },

          {

            "label": "Scripts",

            "value": "Visible face bears Hebrew and English text only—no Arabic on this side"

          },

          {

            "label": "Issuer Line",

            "value": "English lines read “THE ANGLO-PALESTINE BANK LIMITED”, “FIVE HUNDRED MILS”, and “TEL-AVIV”"

          }

        ],

        "mysteryPrompt": "Printed in dark slate-blue ink with red serial numbers, this worn August 1948 Tel Aviv banknote bears “THE ANGLO-PALESTINE BANK LIMITED” and “FIVE HUNDRED MILS”—nowhere does it say “State of Israel”. Why?",

        "hypotheses": [

          {

            "id": "a",

            "text": "British Mandate offices printed emergency notes inside Tel Aviv",

            "isMatch": false,

            "note": "British Mandate offices shut down on 14 May 1948, and Mandate currency always carried the British Palestine Currency Board name—never “The Anglo-Palestine Bank Limited, Tel-Aviv”."

          },

          {

            "id": "b",

            "text": "Jordanian banks supplied Tel Aviv with reserve currency in 1948",

            "isMatch": false,

            "note": "Jordan’s Arab Legion was fighting Israeli forces around Jerusalem in 1948; this note came from the Zionist-linked Anglo-Palestine Bank in Tel Aviv."

          },

          {

            "id": "c",

            "text": "Israel rushed out interim banknotes before naming its new currency",

            "isMatch": true,

            "note": "Spot on — printed secretly before independence while leaders had not yet chosen the name “Israel” or the Israeli pound, these notes entered circulation on 18 August 1948 during the war."

          }

        ],

        "placard": "Folded through countless pockets in wartime Tel Aviv, this 500-mil note was issued on 18 August 1948 by the Anglo-Palestine Bank—a financial arm of the World Zionist Organisation. Ordered in New York before Ben-Gurion proclaimed independence on 14 May 1948, the provisional note kept Mandate “mil” units and the old bank name (with Arabic on the reverse) rather than “State of Israel”, holding the newborn state’s economy together amid the 1948–49 Arab–Israeli War.",

        "revealHeading": "What Battle Maps Miss",

        "revealsWhatChroniclesMiss": "War maps track shifting front lines and armistices, whereas a hastily named provisional banknote reveals the day-to-day scramble to build state institutions under siege.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A Tel Aviv banknote documents Israeli emergency finance—not the displacement of over 700,000 Palestinians during al-Nakba or the separate Jordanian and Egyptian currencies used in the West Bank and Gaza.",

        "whyItMatters": "Demonstrates how sovereign statehood in 1948–49 depended on rapid economic improvisation as well as armed survival."

      },

      {

        "id": "cme_03",

        "tier": 3,

        "lessonIndex": 5,

        "name": "United Nations Emergency Force (UNEF) Peacekeeping Badge",

        "date": "1956–1967",

        "lessonLink": "KT2 · The Six-Day War (May–June 1967)",

        "accreditationCue": "Complete KT2 Quick Check (60%+) or Exam Practice",

        "image": "images/cme_new/museum/cme_museum_03_unef_peacekeeping_badge_1956.jpg",

        "archive": "Musée de la Défense aérienne, Bagotville (CC BY-SA 4.0)",

        "mysteryClues": [

          {

            "label": "Material",

            "value": "Circular brass-and-enamel pin mounted upright on frosted museum acrylic"

          },

          {

            "label": "Lettering",

            "value": "Textured outer brass ring incised with the words “UN EMERGENCY FORCE”"

          },

          {

            "label": "Centre Seal",

            "value": "Light-blue enamel disc showing a white globe framed by gold olive branches and “UNITED NATIONS”"

          }

        ],

        "mysteryPrompt": "Worn by soldiers patrolling Gaza and the Sinai desert from late 1956, this brass-and-enamel badge reads “UN EMERGENCY FORCE”. How did this peacekeeping force trigger a crisis in May 1967?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Nasser ordered UN peacekeepers out, removing the Sinai war buffer",

            "isMatch": true,

            "note": "Spot on — formed after the 1956 Suez Crisis, UNEF kept Egyptian and Israeli forces apart until Nasser demanded its withdrawal in May 1967 and closed the Straits of Tiran."

          },

          {

            "id": "b",

            "text": "UN troops joined Israeli tank columns attacking Egypt across Sinai",

            "isMatch": false,

            "note": "UNEF was an impartial international peacekeeping force from neutral states such as Canada, India, and Norway—never an invading army."

          },

          {

            "id": "c",

            "text": "Soviet peacekeepers replaced blue helmets along the Suez Canal",

            "isMatch": false,

            "note": "Moscow did not deploy troops to replace UNEF; instead, false Soviet warnings on 13 May 1967 pushed Nasser to mobilise Sinai himself."

          }

        ],

        "placard": "Created during the November 1956 Suez Crisis, the United Nations Emergency Force (UNEF) served as the world’s first armed UN peacekeeping buffer along the Gaza Strip, the Sinai border, and Sharm el-Sheikh. For over a decade this brass-and-enamel badge symbolised fragile calm—until false Soviet intelligence in May 1967 prompted President Nasser to expel UNEF, close the Straits of Tiran, and set the stage for the Six-Day War.",

        "revealHeading": "What Air-Strike Accounts Miss",

        "revealsWhatChroniclesMiss": "Accounts of Operation Focus begin with jets taking off on 5 June 1967, whereas this peacekeeping badge highlights the ten-year international buffer whose collapse removed the brakes on war.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A UNEF insignia shows the international presence on Egyptian soil—not why Nasser feared losing Arab leadership or how Israel’s National Unity Cabinet weighed pre-emptive attack.",

        "whyItMatters": "Connects the end of the 1956 Suez Crisis directly to the fatal escalation of May–June 1967."

      },

      {

        "id": "cme_04",

        "tier": 4,

        "lessonIndex": 8,

        "name": "U.S. Bureau of Engraving Emergency Gasoline Rationing Stamps",

        "date": "31 January 1974",

        "lessonLink": "KT2 · War of Attrition & Yom Kippur War (1969–73)",

        "accreditationCue": "Complete KT2 Quick Check (60%+) or Exam Practice",

        "image": "images/cme_new/museum/cme_museum_04_us_gas_rationing_stamps_1974.jpg",

        "archive": "U.S. Library of Congress (LC-DIG-ppmsca-03428, Public Domain)",

        "mysteryClues": [

          {

            "label": "Printing",

            "value": "Uncut sheets of small engraved coupons inspected under a magnifying glass"

          },

          {

            "label": "Wording",

            "value": "Every stamp bears George Washington beside “UNITED STATES ONE UNIT GASOLINE”"

          },

          {

            "label": "Blanks",

            "value": "Blank lines marked “SIGNED” and “TAG NO.” appear below “GASOLINE” on every stamp"

          }

        ],

        "mysteryPrompt": "Inspect this 1974 magnifying-glass photograph from the U.S. Bureau of Engraving and Printing. Why were American workers printing millions of emergency “ONE UNIT GASOLINE” coupons straight after an October 1973 Middle East war?",

        "hypotheses": [

          {

            "id": "a",

            "text": "US refineries halted petrol sales to fund Israeli fighter-jet airlifts",

            "isMatch": false,

            "note": "Washington supplied military airlifts from Pentagon reserves; fuel shortages on US highways came from Arab oil producers cutting exports to Western backers."

          },

          {

            "id": "b",

            "text": "OAPEC oil embargoes in the 1973 war squeezed Western fuel supplies",

            "isMatch": true,

            "note": "Spot on — on 17 October 1973 Arab oil ministers inside OAPEC cut oil output and embargoed countries backing Israel, quadrupling prices and sparking severe petrol queues."

          },

          {

            "id": "c",

            "text": "Soviet naval blockades cut off Atlantic oil shipments in early 1974",

            "isMatch": false,

            "note": "No Soviet naval blockade took place; Arab OAPEC states used commercial oil exports directly as diplomatic leverage during the Yom Kippur War."

          }

        ],

        "placard": "Photographed on 31 January 1974 at the U.S. Bureau of Engraving and Printing, these uncut sheets of “ONE UNIT GASOLINE” coupons were prepared for emergency motor rationing across the United States. After Egypt and Syria launched their surprise Yom Kippur offensive on 6 October 1973 and Washington airlifted emergency weapons to Israel, Arab OAPEC oil ministers cut production and imposed an oil embargo—quadrupling crude prices and turning Middle Eastern geopolitics into a daily crisis at Western petrol pumps.",

        "revealHeading": "What Battlefield Charts Miss",

        "revealsWhatChroniclesMiss": "Suez Canal crossing maps focus on tanks and SAM-6 missiles, whereas emergency petrol coupons prove how Arab oil diplomacy forced the United States into active post-war mediation.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "American petrol coupons illustrate the global economic shock on Israel’s chief ally—not the heavy frontline losses along the Bar-Lev Line and Golan Heights or Sadat’s wider political aims.",

        "whyItMatters": "Demonstrates why the 1973 Yom Kippur War broke years of diplomatic deadlock and launched Kissinger’s shuttle diplomacy."

      },

      {

        "id": "cme_05",

        "tier": 5,

        "lessonIndex": 9,

        "name": "Multinational Force & Observers (MFO) Sinai Medal",

        "date": "March 1982",

        "lessonLink": "KT3 · Shuttle Diplomacy to Camp David (1974–81)",

        "accreditationCue": "Complete KT3 Quick Check (60%+) or Exam Practice",

        "image": "images/cme_new/museum/cme_museum_05_mfo_sinai_medal_1982.jpg",

        "archive": "Multinational Force & Observers Issue / Wikimedia Commons (Public Domain)",

        "mysteryClues": [

          {

            "label": "Ribbon",

            "value": "Striped orange, white, black, and olive-green ribbon hanging from a pin-back bar"

          },

          {

            "label": "Front",

            "value": "Bronze medallion showing a dove and olive branches inside “MULTINATIONAL FORCE & OBSERVERS”"

          },

          {

            "label": "Back",

            "value": "Reverse face stamped in five raised lines reading “UNITED IN SERVICE FOR PEACE”"

          }

        ],

        "mysteryPrompt": "Both faces of this 1982 bronze medal show a dove, olive branches, and “MULTINATIONAL FORCE & OBSERVERS”—with no United Nations emblem anywhere. Why was an independent non-UN force formed after Camp David to monitor peace between Egypt and Israel?",

        "hypotheses": [

          {

            "id": "a",

            "text": "A Soviet UN veto threat forced an independent Sinai monitor",

            "isMatch": true,

            "note": "Spot on — after the Arab League condemned Camp David and the USSR threatened to veto a UN Sinai mission, Egypt, Israel, and the USA signed a 1981 protocol creating the independent MFO."

          },

          {

            "id": "b",

            "text": "Arab League ministers set up a joint Sinai patrol after 1979",

            "isMatch": false,

            "note": "No — the Arab League suspended and boycotted Egypt in 1979 over Sadat’s separate peace; Egypt, Israel, and the United States created the independent MFO instead."

          },

          {

            "id": "c",

            "text": "The UN renamed its existing Sinai peacekeeping force in 1982",

            "isMatch": false,

            "note": "Look closely—this medal bears no UN emblem because the UNEF II mandate lapsed in 1979 and Soviet veto threats blocked a new UN Sinai force."

          }

        ],

        "placard": "Instituted on 24 March 1982 as Israel prepared to complete its final Sinai withdrawal under the 1979 Egypt–Israel Peace Treaty, this bronze medal was awarded to soldiers and civilians serving in the Multinational Force & Observers (MFO). When Arab League condemnation of Sadat’s separate peace and Soviet veto threats blocked a UN peacekeeping mission, Egypt, Israel, and the United States created an independent observer force—policing Sinai’s demilitarised Zones A–D while leaving Palestinian autonomy unresolved.",

        "revealHeading": "What White House Lawn Photos Miss",

        "revealsWhatChroniclesMiss": "US treaty photos freeze the March 1979 Washington handshake, whereas an independent MFO medal proves it took a brand-new non-UN peacekeeping system to hold Sinai’s peace after the UN was sidelined.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A Sinai observer medal documents the security machinery keeping Egypt–Israel peace intact—not the Arab League boycott, Sadat’s 1981 assassination, or stalled Palestinian self-rule in the West Bank and Gaza.",

        "whyItMatters": "Captures both the durable security architecture born at Camp David and the fierce diplomatic isolation that surrounded it."

      },

      {

        "id": "cme_06",

        "tier": 6,

        "lessonIndex": 11,

        "isSynthesisExhibit": true,

        "name": "Palestinian Embroidered “Intifada Thobe” Dress",

        "date": "Late 1980s",

        "lessonLink": "KT3 · Occupied Territories, First Intifada & 1988 UN Speech (1987–93)",

        "accreditationCue": "Complete KT3 Quick Check (60%+) or Exam Practice",

        "image": "images/cme_new/museum/cme_museum_06_palestinian_intifada_thobe_1980s.jpg",

        "archive": "Palestinian Cultural Heritage Collection / Wikimedia Commons (CC BY-SA 4.0)",

        "mysteryClues": [

          {

            "label": "Garment",

            "value": "Full-length grey dress decorated with cross-stitch panels on chest, cuffs, and skirt"

          },

          {

            "label": "Colours",

            "value": "Chest V-panel and skirt bands repeat black, white, green, and red flag triangles"

          },

          {

            "label": "Motifs",

            "value": "Central gold-domed shrine flanked by green outline maps and red “PALESTINE” stitching"

          }

        ],

        "mysteryPrompt": "Look closely at the bold black, white, green, and red triangles, gold dome, and green outline maps stitched onto this late-1980s dress. Why did women embroider political emblems directly onto traditional clothing during this crisis?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Oslo delegates wore matching ceremonial robes at the 1993 talks",

            "isMatch": false,

            "note": "Diplomatic teams at Oslo and Washington wore formal Western suits and keffiyehs; dresses like this emerged inside the Occupied Territories during the late-1980s uprising."

          },

          {

            "id": "b",

            "text": "UNRWA relief workshops sold embroidered export robes to foreign buyers",

            "isMatch": false,

            "note": "Notice the bold black, white, green, and red triangles and Dome of the Rock—women stitched these symbols for local cultural visibility rather than tourist craft sales."

          },

          {

            "id": "c",

            "text": "Women stitched banned flag motifs onto dresses during the Intifada",

            "isMatch": true,

            "note": "Spot on — when Israeli military authorities banned public displays of the Palestinian flag during the First Intifada, women adapted traditional tatreez needlework to wear those emblems publicly."

          }

        ],

        "placard": "Worn during the First Palestinian Intifada (1987–1993), this grey dress adapts centuries-old tatreez cross-stitch into a striking statement of civilian identity. After Israeli military orders banned flying the Palestinian flag or displaying nationalist symbols in the West Bank and Gaza, women embroidered black, white, green, and red triangles, maps, and the Dome of the Rock straight onto everyday garments—helping sustain grassroots solidarity that shifted international attention and pushed Israeli and PLO leaders toward dialogue.",

        "revealHeading": "What Street Clash Footage Misses",

        "revealsWhatChroniclesMiss": "News reports focus almost solely on stone-throwing protests and curfews, whereas a hand-stitched dress reveals the peaceful role of Palestinian women and cultural heritage inside the First Intifada.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "An embroidered thobe highlights civilian identity and non-violent defiance—not the violent street clashes, Israeli “Iron Fist” curfews and arrests, casualties on both sides, or the rivalry between the PLO and Hamas.",

        "whyItMatters": "Shows how grassroots Palestinian mobilisation in 1987–93 transformed international diplomacy from Arafat’s 1988 UN speech to Oslo."

      }

    ]

  },

  water_and_sanitation: {
    unitId: 'water_and_sanitation',
    title: 'The Unexpected Museum: Six Objects of Clean Water & Survival',
    subtitle:
      'Investigate six everyday Roman, medieval, early-modern, and Victorian hygiene objects before checking official laws—then judge what really cleaned up Britain.',
    era: 'AD 43–1900',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: What Really Cleaned Up Britain’s Towns?',
      prompt:
        'Using the six physical objects across this unit rather than Parliament’s statutes alone, pair one object that supports each claim below—then write your own Curator’s Plaque.',
      writtenRecordsTerm: 'official records',
      claimA: {
        label: 'Claim A · Great Engineers & Government Laws',
        text: 'Clean towns depended mainly on big public engineering and strict rulers—Roman aqueducts, monastic pipes, Bazalgette’s sewers, and the 1875 Public Health Act.',
      },
      claimB: {
        label: 'Claim B · Daily Habits, Beliefs & Street Proof',
        text: 'Everyday habits, medical beliefs, and scientific proof drove change—from scraping skin with bronze strigils and sniffing spice balls to spotting microbes under brass lenses.',
      },
      synthesis:
        'Giant brick sewers and Acts of Parliament built the pipes, yet everyday objects reveal how ordinary people actually fought dirt and sickness: scraping oil from skin with Roman strigils, washing hands from bronze lion jugs, carrying sweet pomanders against bad air, emptying pewter chamber pots, and inspecting water with cholera-ward microscopes and porcelain filters.',
    },
    exhibits: [
      {
        id: 'was_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Curved Roman Bronze Bathhouse Strigil',
        date: '1st–2nd century AD',
        lessonLink: 'Enquiry 1 · Roman Aqueducts & Baths',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/water_and_sanitation/museum_01_roman_bronze_strigil_met.jpg',
        archive: 'Metropolitan Museum of Art, New York (Accession 74.51.5597, CC0)',
        mysteryClues: [
          { label: 'Material', value: 'Cast green-patinated bronze with slotted handle' },
          { label: 'Shape', value: 'Long curved scoop grooved along its inner edge' },
          { label: 'Missing Item', value: 'No bristles, sponge, or soap residue' },
        ],
        mysteryPrompt:
          'This curved bronze tool has no sharp cutting edge and no bristles. Why did Romans carry one straight into steaming public bathhouses instead of soap?',
        hypotheses: [
          {
            id: 'a',
            text: 'A Roman army sickle used to clear weeds along aqueduct banks',
            isMatch: false,
            note: 'Notice the smooth blunt tip and shallow sweat-channel scoop—made gently for bare skin, not cutting tough brush.',
          },
          {
            id: 'b',
            text: 'A bathhouse scraper lifting olive oil and sweat off skin',
            isMatch: true,
            note: 'Spot on — Romans did not bathe with soap; bathers oiled their skin, worked up a sweat in hot hypocaust rooms, and scraped grime away with a curved strigil.',
          },
          {
            id: 'c',
            text: 'A Stuart barber-surgeon’s hook used during the 1665 plague',
            isMatch: false,
            note: 'This bronze piece comes from Roman antiquity—sixteen centuries before Stuart London.',
          },
        ],
        placard:
          'Cast in solid bronze with a lightweight slotted grip, this curved scraper (strigil) belonged to an everyday Roman bath kit. Rather than lathering soap, Roman bathers rubbed olive oil over their bodies after exercise and used the smooth hollow blade to scrape sweat, oil, and street dust away before plunging into cold pools.',
        revealHeading: 'What Aqueduct Ruins Miss',
        revealsWhatChroniclesMiss:
          'Stone arches show how Romans moved millions of gallons of water, while a simple pocket scraper shows how cleaning became a daily social ritual for ordinary townsfolk.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A surviving bronze strigil proves how bathers cleaned visible skin grime, but cannot show whether unchlorinated warm bathwater spread stomach bugs underneath.',
        whyItMatters:
          'Brings Roman personal hygiene to life as an oily, physical daily habit rather than modern soap-and-shower bathing.',
      },
      {
        id: 'was_02',
        tier: 2,
        lessonIndex: 1,
        name: 'Medieval Bronze Lion Hand-Washing Ewer (Aquamanile)',
        date: 'c. 1250–1300',
        lessonLink: 'Enquiry 2 · Medieval Towns & Monasteries',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/water_and_sanitation/museum_02_medieval_lion_aquamanile_met.jpg',
        archive: 'Metropolitan Museum of Art, New York (Accession 1975.1.1416, CC0)',
        mysteryClues: [
          { label: 'Material', value: 'Hollow cast bronze with hinged opening on top of skull' },
          { label: 'Rear Handle', value: 'Curved dragon handle behind the mane' },
          { label: 'Front Spout', value: 'Small opening inside the lion’s jaws' },
        ],
        mysteryPrompt:
          'Why did medieval abbeys and halls cast hollow bronze lions with a hole in the skull and a spout in the mouth, long before indoor kitchen taps?',
        hypotheses: [
          {
            id: 'a',
            text: 'A street coal brazier burned in 1348 to banish foul air',
            isMatch: false,
            note: 'Look at the narrow water-pouring spout at the mouth and sealed lid on the head—built to hold liquid, not glowing embers.',
          },
          {
            id: 'b',
            text: 'A decorative brass weight bolted to the Broad Street pump',
            isMatch: false,
            note: 'This bronze lion dates to the thirteenth century, nearly six hundred years before Victorian Soho.',
          },
          {
            id: 'c',
            text: 'A table water jug pouring clean water over hands before meals',
            isMatch: true,
            note: 'Spot on — before forks existed, people ate with their fingers, so servants poured warm scented water from animal-shaped aquamanilia over guests’ hands.',
          },
        ],
        placard:
          'Filled through a small hinged lid atop the lion’s head and tilted by its curved dragon handle, this thirteenth-century bronze aquamanile poured thin streams of water from the lion’s mouth. In wealthy medieval monasteries, castles, and guildhalls—long before table forks became common—washing hands at the table was treated as essential good manners.',
        revealHeading: 'What Plague Rolls Miss',
        revealsWhatChroniclesMiss:
          'Medieval life was not simply indifferent to dirt: wealthy households and abbeys valued table cleanliness, even while poor streets lacked piped water.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A luxury cast-bronze lion shows elite and monastic hand-washing habits, not whether ordinary alley dwellers could afford clean water.',
        whyItMatters:
          'Challenges the Victorian myth that medieval people never cared about washing or clean water.',
      },
      {
        id: 'was_03',
        tier: 3,
        lessonIndex: 2,
        name: 'Early Modern Silver & Gold Plague Pomanders',
        date: '16th–17th century',
        lessonLink: 'Enquiry 3 · Early Modern London & Plague',
        accreditationCue: 'Complete Enquiry 3 Quick Check (60%+) or Gap Fill',
        image: 'images/water_and_sanitation/museum_03_early_modern_pomanders_wellcome.jpg',
        archive: 'Wellcome Collection, London (L0058230, CC BY 4.0)',
        mysteryClues: [
          { label: 'Design', value: 'Hollow metal spheres with top hanging loops' },
          { label: 'Inside Mechanism', value: 'Opens like citrus wedges engraved with spice names (“Macis”)' },
          { label: 'Use', value: 'Worn on belts or neck chains in crowded city streets' },
        ],
        mysteryPrompt:
          'Notice the engraved spice compartment (“Macis” for mace) inside the open silver ball on the right. Why did Tudor and Stuart citizens pay fortunes for wearable spice spheres?',
        hypotheses: [
          {
            id: 'a',
            text: 'A wearable spice case held to the nose against plague air',
            isMatch: true,
            note: 'Spot on — believing deadly plague rode on rotting smells, citizens stuffed cloves, mace, ambergris, and vinegar into pomanders to mask foul air.',
          },
          {
            id: 'b',
            text: 'A sealed laboratory specimen flask used by Louis Pasteur in 1861',
            isMatch: false,
            note: 'Goldsmiths engraved these hinged spice wedges centuries before anyone discovered microbes.',
          },
          {
            id: 'c',
            text: 'A pocket surveyor’s compass carried by canal-building engineers',
            isMatch: false,
            note: 'Each wedge holds aromatic spices like mace—made for smelling, not navigating.',
          },
        ],
        placard:
          'Unscrew the top collar of the silver sphere on the right and its curved petals fold open to reveal tiny compartments labelled with spices such as “Macis” (mace). Because Tudor and Stuart doctors blamed the 1665 Great Plague on poisoned miasma vapours rather than rat fleas, nervous Londoners wore scented pomanders near their faces whenever passing sick alleys.',
        revealHeading: 'What Bills of Mortality Miss',
        revealsWhatChroniclesMiss:
          'Weekly death lists count burials in numbers, while a hinged silver spice ball lets us sense the everyday fear and false medical logic on London’s streets.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Gold and silver pomanders show how wealthier citizens tried to ward off bad smells; poorer alley families relied on cheap vinegar rags or tobacco.',
        whyItMatters:
          'Proves how firmly belief in miasma (“bad air”) shaped daily survival habits long after 1500.',
      },
      {
        id: 'was_04',
        tier: 4,
        lessonIndex: 3,
        name: 'Heavy Pewter Bedside Chamber Pot (“SUR 22”)',
        date: '18th–early 19th century',
        lessonLink: 'Enquiry 4 · Slums, Cholera & The Great Stink',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/water_and_sanitation/museum_04_pewter_chamber_pot_wellcome.jpg',
        archive: 'Wellcome Collection, London (L0008771, CC BY 4.0)',
        mysteryClues: [
          { label: 'Material', value: 'Thick, heavy cast pewter (tin-lead alloy)' },
          { label: 'Top Rim', value: 'Extra-wide flat flanged lip all the way round' },
          { label: 'Handle', value: 'Single side loop with raised thumb-rest' },
        ],
        mysteryPrompt:
          'At first glance this looks like a sturdy stew pot—yet look at its extra-wide flat rim and single thumb-handle. Why was a vessel like this essential in millions of British homes before 1860?',
        hypotheses: [
          {
            id: 'a',
            text: 'A heavy bronze cauldron from a Roman bathhouse furnace',
            isMatch: false,
            note: 'Its flat wide sitting flange and thumb-lever handle belong to an 18th–19th-century indoor pewter chamber pot.',
          },
          {
            id: 'b',
            text: 'A copper boiler tank from Abbey Mills steam pumping station',
            isMatch: false,
            note: 'Abbey Mills used giant iron steam cylinders; this hand-held vessel sat indoors beside ordinary beds.',
          },
          {
            id: 'c',
            text: 'An indoor night-time chamber pot kept under beds',
            isMatch: true,
            note: 'Spot on — before piped mains and sewers reached ordinary houses, families used bedside chamber pots at night and emptied them into overflowing backyard cesspits or shared court privies.',
          },
        ],
        placard:
          'Cast from sturdy pewter so it would not shatter like cheap clay pottery, this wide-rimmed chamber pot served households long before piped toilets reached working-class terraces. Every morning, its contents had to be carried outside and tipped into shared courtyard privies or overflowing cesspools—feeding the very puddles that poisoned shallow pumps.',
        revealHeading: 'What Parliamentary Reports Miss',
        revealsWhatChroniclesMiss:
          'Even after Harington’s 1596 toilet and the 1848 Act, an unglamorous pewter pot proves that indoor plumbing remained rare in everyday British homes.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A pewter chamber pot reveals domestic toilet habits, yet cannot show whether it belonged to a crowded Manchester court or a comfortable townhouse.',
        whyItMatters:
          'Explains at human scale why backyard cesspools overflowed before Joseph Bazalgette’s sewers and the 1875 Act.',
      },
      {
        id: 'was_05',
        tier: 5,
        lessonIndex: 4,
        name: 'Dr Henry Sutton’s Cholera-Ward Brass Binocular Microscope',
        date: '1863–1866',
        lessonLink: 'Enquiry 5 · John Snow, Germ Theory & 1875 Act',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/water_and_sanitation/museum_05_sutton_cholera_microscope_wellcome.jpg',
        archive: 'Wellcome Collection / Science Museum Group (L0057298, CC BY 4.0)',
        mysteryClues: [
          { label: 'Makers', value: 'Smith, Beck & Beck, London (1863–1866)' },
          { label: 'Design', value: 'Twin angled brass eyepiece tubes and adjustable mirror below' },
          { label: 'Dedication', value: 'Presented to Dr Henry Sutton for work in London Hospital cholera wards' },
        ],
        mysteryPrompt:
          'Built in London a decade after John Snow removed the Broad Street pump handle, how did twin-tube brass instruments like this transform Victorian doctors’ battle against cholera?',
        hypotheses: [
          {
            id: 'a',
            text: 'A twin-lens microscope letting doctors inspect water microbes',
            isMatch: true,
            note: 'Spot on — presented to Dr Henry Sutton for his work in London’s 1866 cholera wards, precision compound microscopes let scientists finally see invisible germs.',
          },
          {
            id: 'b',
            text: 'A brass surveying transit built to level Roman aqueduct slopes',
            isMatch: false,
            note: 'This twin-eyepiece brass optical instrument was built in London in the 1860s with glass lenses and specimen stage.',
          },
          {
            id: 'c',
            text: 'An instrument measuring Thames wind speed during the Great Stink',
            isMatch: false,
            note: 'Look at the glass slide stage and bottom reflecting mirror—designed strictly to shine light upward through tiny water or tissue slides.',
          },
        ],
        placard:
          'Crafted in brass by London instrument makers Smith, Beck & Beck between 1863 and 1866, this twin-eyepiece compound microscope was presented to physician Dr Henry Sutton for treating patients in the London Hospital cholera wards. Precision lenses finally bridged the gap between John Snow’s 1854 street map and Robert Koch’s 1884 sighting of the cholera microbe.',
        revealHeading: 'What Street Maps Miss',
        revealsWhatChroniclesMiss:
          'Shows why officials doubted Snow in 1854 and why optical engineering in the 1860s–80s gave doctors the eyes to prove Germ Theory.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Owning a fine microscope helped doctors inspect samples, yet stopping outbreaks still required voters and the compulsory 1875 Public Health Act.',
        whyItMatters:
          'Connects Victorian precision engineering directly to the defeat of miasma theory.',
      },
      {
        id: 'was_06',
        tier: 6,
        lessonIndex: 5,
        isSynthesisExhibit: true,
        name: 'Pasteur–Chamberland Glazed Stoneware Water Filter (J. Defries & Sons, London)',
        date: 'c. 1884–1895',
        lessonLink: 'Enquiry 5 · Germ Theory & Safe Drinking Water',
        accreditationCue: 'Get 100 correct answers across 5 rounds to unlock the Finale',
        image: 'images/water_and_sanitation/museum_06_chamberland_water_filter_wellcome.jpg',
        archive: 'Wellcome Collection, London (L0003764, CC BY 4.0)',
        mysteryClues: [
          { label: 'Material', value: 'Tall glazed stoneware cylinder with royal coat of arms & two side handles' },
          { label: 'Interior Secret', value: 'Holds an unglazed porcelain tube inside to strain cloudy water' },
          { label: 'Base Socket', value: 'Single round brass-tap opening near the bottom rim' },
        ],
        mysteryPrompt:
          'Standing upright like a lidded stoneware jar with two side handles and a single round outlet near the base, this late-Victorian cylinder held an unglazed porcelain tube inside. Why did city families buy it in the 1880s?',
        hypotheses: [
          {
            id: 'a',
            text: 'An early medieval stone settling jar dug at Canterbury Priory',
            isMatch: false,
            note: 'Canterbury’s five settling tanks were huge stone basins underground; this portable glazed jar carries a Victorian London maker’s plate.',
          },
          {
            id: 'b',
            text: 'A porcelain water filter trapping bacteria in households',
            isMatch: true,
            note: 'Spot on — invented by Pasteur’s colleague Charles Chamberland in 1884 and sold in London, unglazed porcelain pores were tiny enough to block cholera and typhoid germs.',
          },
          {
            id: 'c',
            text: 'A 1831 Sunderland furnace jar burning tar against foul miasma',
            isMatch: false,
            note: 'Look at the bottom tap hole and fine interior porcelain tube—water poured in the top emerged cleaner at the bottom.',
          },
        ],
        placard:
          'Developed in Louis Pasteur’s Paris laboratory by Charles Chamberland in 1884 and sold across London by J. Defries & Sons of Houndsditch, this stoneware cylinder encased an unglazed porcelain candle filter. Unlike older sand jars that only caught visible mud, Chamberland’s microscopic porcelain pores trapped deadly waterborne bacteria—turning laboratory Germ Theory into a kitchen appliance.',
        revealHeading: 'What Parliamentary Acts Miss',
        revealsWhatChroniclesMiss:
          'Proves how swiftly scientific discoveries reshaped ordinary Victorian kitchens once people trusted that invisible microbes, not bad air, lurked in murky water.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A branded household stoneware filter shows how middle-class families protected their own taps, whereas millions in poorer streets relied on councils obeying the 1875 Act.',
        whyItMatters:
          'Synthesises engineering, Germ Theory, and everyday public health into one physical object at the end of the century.',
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
            text: 'Coarse woven blankets keeping British sailors warm at sea',
            isMatch: false,
            note: 'Look closely at the crisp crimson blossoms and indigo leaves—this is fine, feather-light Indian cotton, not rough sea wool.',
          },
          {
            id: 'b',
            text: 'An official royal treaty banner signed by Mughal emperors',
            isMatch: false,
            note: 'It uses luxury Coromandel Coast textile art rather than official state script—hanging in prosperous homes across Europe and India.',
          },
          {
            id: 'c',
            text: 'Bright hand-painted cotton outshining heavy British wool',
            isMatch: true,
            note: 'Spot on — Indian weavers mastered vivid natural dyes that stayed bright after washing, sparking huge British demand and East India Company fortunes.',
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
            text: 'A commemorative souvenir token sold to London zoo visitors',
            isMatch: false,
            note: 'This was full legal tender worth 21 shillings, circulating in shops, banks, and pockets across Britain.',
          },
          {
            id: 'b',
            text: 'West African gold stamped with a slave-trade company badge',
            isMatch: true,
            note: 'Spot on — James II chaired the Royal African Company himself, so coins struck from its gold carried the company’s elephant-and-castle badge (and even gave us the word “guinea”).',
          },
          {
            id: 'c',
            text: 'French pirate treasure seized by warships off coastal Jamaica',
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
            text: 'Table tongs for gripping sugar loaves from slave estates',
            isMatch: true,
            note: 'Spot on — Britain’s boom in sweet tea filled drawing rooms with silver sugar tongs while planters in Jamaica forced enslaved gangs—and battled Maroon fighters—to feed that appetite.',
          },
          {
            id: 'b',
            text: 'Surgical forceps packed inside British army field medicine chests',
            isMatch: false,
            note: 'Notice the decorative shell bowls at the tip—these were polished table tools, not battlefield instruments.',
          },
          {
            id: 'c',
            text: 'Fine wool-shearing scissors used in Yorkshire weaving cottages',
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
            text: 'An official royal gift sent by King George III to Boston port',
            isMatch: false,
            note: 'King George III resented bowing to colonial rioters; this was commercial consumer ware chasing North American customers.',
          },
          {
            id: 'b',
            text: 'Export ware crafted to win back angry colonial tea drinkers',
            isMatch: true,
            note: 'Spot on — American non-importation boycotts hit British factory owners’ wallets so hard that merchants lobbied Parliament to repeal the Stamp Act—and immediately rushed “Repeal’d” teapots to port.',
          },
          {
            id: 'c',
            text: 'Teaware used by customs officers inside British port offices',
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
            text: 'A ration voucher issued by British troops holding New York',
            isMatch: false,
            note: 'Look at the thirteen colony names inked into each chain link—British army notes never celebrated “AMERICAN CONGRESS”.',
          },
          {
            id: 'b',
            text: 'A French naval pass handed to Admiral de Grasse in 1781',
            isMatch: false,
            note: 'Dated 1776 in English by Philadelphia printers, two full years before France officially entered the war.',
          },
          {
            id: 'c',
            text: 'Emergency paper money rallying 13 colonies with no gold backing',
            isMatch: true,
            note: 'Spot on — Congress lacked King George III’s gold reserves, so Hall & Sellers printed unity slogans onto paper dollars to keep rebel armies fed until French aid arrived (though runaway inflation still made “not worth a Continental” a catchphrase).',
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
          'Crafted in a famous British slave-trading port yet designed for an ordinary family dining table—how did this cobalt-blue table vessel turn everyday tea-drinking into a political protest against Caribbean slavery?',
        hypotheses: [
          {
            id: 'a',
            text: 'A boycott bowl advertising slave-free Indian sugar at tea',
            isMatch: true,
            note: 'Spot on — painted in gold “EAST INDIA SUGAR / not made by / SLAVES”, bowls like this let British women and families—barred from voting or sitting in Parliament—wage a public moral boycott at every meal.',
          },
          {
            id: 'b',
            text: 'A Royal Navy rum goblet issued to West Africa patrol crews',
            isMatch: false,
            note: 'Its wide rounded profile with no stem was shaped to hold sugar lumps beside family teacups, not shipboard rum.',
          },
          {
            id: 'c',
            text: 'A promotional bowl paid for by Jamaican cane estate owners',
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
    title: 'The Unexpected Museum: Six Objects of Industrial Britain',
    subtitle:
      'Solve each everyday Georgian and Victorian artefact before checking the official records—then judge who truly built the “Workshop of the World”.',
    era: '1750–1872',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: Who Really Built Industrial Britain?',
      prompt:
        'Using the six physical objects across this unit rather than Parliament’s records alone, pair one object that supports each claim below—then write your own Curator’s Plaque.',
      writtenRecordsTerm: 'parliamentary records',
      claimA: {
        label: 'Claim A · Ironmasters, Inventors & Westminster MPs',
        text: 'Industrial Britain was shaped mainly from above—by wealthy employers, pioneering engineers, parish authorities, and parliamentary reformers who set the rules of the new age.',
      },
      claimB: {
        label: 'Claim B · Mill Hands, Miners & Everyday Protesters',
        text: 'Ordinary working people built and reshaped industrial Britain—through gruelling daily labour above and below ground, quiet endurance, and organised political protest.',
      },
      synthesis:
        'Great inventors and MPs owned the furnaces and passed the statutes, yet physical objects show ordinary people drove industrial Britain every day: workers spent Wilkinson’s copper tokens, threw hardwood shuttles across deafening mills, hung Peterloo plaques to remember fallen neighbours, and descended dark pits with brass safety lamps to fuel every steam engine.',
    },
    exhibits: [
      {
        id: 'ind_01',
        tier: 1,
        lessonIndex: 0,
        name: 'John Wilkinson “Iron Master” Copper Halfpenny Token',
        date: '1793',
        lessonLink: 'Enquiry 1 · Steam, Coal & Iron',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/industrialisation_and_empire/museum_01_wilkinson_ironmaster_token_1793.jpg',
        archive: 'Portable Antiquities Scheme (PAS FindID 659420, CC BY-SA 4.0)',
        mysteryClues: [
          { label: 'Material', value: 'Struck copper coin (~29 mm wide) with profile portrait' },
          { label: 'Front Text', value: '“IOHN WILKINSON IRON MASTER” around the rim' },
          { label: 'Back Scene', value: 'Seated smith raising a hammer over an anvil (“HALFPENNY”)' },
        ],
        mysteryPrompt:
          'Why on earth did a private ironworks boss stamp his own face onto copper halfpennies instead of waiting for King George III’s Royal Mint?',
        hypotheses: [
          {
            id: 'a',
            text: 'A royal coronation medal gifted to Portsmouth Dockyard admirals',
            isMatch: false,
            note: 'Notice “HALFPENNY” and the blacksmith striking an anvil—this was working small change, not a royal medal.',
          },
          {
            id: 'b',
            text: 'Private copper small change minted to pay weekly foundry wages',
            isMatch: true,
            note: 'Spot on — booming ironworks and mills needed vast piles of low-value coins for weekly wages, so industrialists like “Iron-Mad” John Wilkinson minted millions of their own copper tokens.',
          },
          {
            id: 'c',
            text: 'A counterfeit coin struck secretly by Luddite weavers in 1812',
            isMatch: false,
            note: 'This token bears Wilkinson’s full name and ironworks proudly in 1793—nearly twenty years before the Luddites.',
          },
        ],
        placard:
          'Struck in 1793 by Shropshire and Midlands ironmaster John “Iron-Mad” Wilkinson, this copper halfpenny shows his own profile on the front and a blacksmith hammering hot iron on the back. Because the Royal Mint stopped striking enough small copper coins during the late 1700s, factory owners minted private trade tokens so workers could buy bread and rent every Friday.',
        revealHeading: 'What Patent Drawings Miss',
        revealsWhatChroniclesMiss:
          'Industrialisation changed everyday pocket money as well as furnaces—private ironmasters grew so powerful they briefly ran Britain’s small-change currency.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A single copper token shows Wilkinson paid wages in private coin, but cannot tell us whether shopkeepers accepted it at full value or how harsh his foundry hours were.',
        whyItMatters:
          'Proves Britain’s iron revolution reshaped everyday cash and wage labour far beyond the blast furnace.',
      },
      {
        id: 'ind_02',
        tier: 2,
        lessonIndex: 1,
        name: 'Pair of Metal-Tipped Wooden Weaving Shuttles',
        date: '19th century',
        lessonLink: 'Enquiry 2 · Factory Mills & Child Labour',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/industrialisation_and_empire/museum_02_bradford_flying_shuttles.jpg',
        archive: 'Bradford Industrial Museum, West Yorkshire (CC BY 3.0)',
        mysteryClues: [
          { label: 'Material', value: 'Polished boat-shaped hardwood with pointed steel tips' },
          { label: 'Inside Hollow', value: 'Spun dark yarn wound tightly onto a removable wooden pirn' },
          { label: 'Origin', value: 'West Yorkshire textile mill collection' },
        ],
        mysteryPrompt:
          'Why were wooden weaving shuttles fitted with heavy pointed metal noses—and what happened if one flew loose inside a crowded steam mill?',
        hypotheses: [
          {
            id: 'a',
            text: 'Hardwood yarn shuttles fired back and forth across steam looms',
            isMatch: true,
            note: 'Spot on — powerlooms hammered heavy metal-tipped shuttles back and forth hundreds of times a minute; flying shuttles could blind or seriously injure nearby mill hands.',
          },
          {
            id: 'b',
            text: 'Wooden model ships carved by Royal Navy apprentices in dockyards',
            isMatch: false,
            note: 'Look inside the hollow slot: each boat holds a tight bobbin of dark yarn feeding weft thread through a loom.',
          },
          {
            id: 'c',
            text: 'Hardwood truncheons carried by 1833 Factory Act inspectors',
            isMatch: false,
            note: 'The four 1833 inspectors carried notebooks and legal warrants—these worn hardwood shuttles ran inside the weaving sheds themselves.',
          },
        ],
        placard:
          'Preserved at Bradford Industrial Museum, these boat-shaped hardwood shuttles hold dark spun yarn on central bobbins and end in pointed iron tips. Inside roaring Lancashire and Yorkshire weaving sheds, steam powerlooms slammed shuttles back and forth across warp threads at blinding speed—making cloth cheap while threatening weavers with flying-shuttle injuries and deafening noise.',
        revealHeading: 'What Parliamentary Acts Miss',
        revealsWhatChroniclesMiss:
          'Statute books list age limits and hours, yet holding a heavy steel-tipped shuttle makes the real speed, noise, and physical danger of the weaving shed tangible.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A surviving museum shuttle cannot tell us the age of the weaver who threaded it or whether their mill obeyed the 1833 Factory Act.',
        whyItMatters:
          'Connects the speed of Britain’s textile boom directly to the daily risks faced by mill hands and child piecers.',
      },
      {
        id: 'ind_03',
        tier: 3,
        lessonIndex: 2,
        name: 'Clerkenwell Parish “Indian Cholera” Warning Broadsheet',
        date: '1 November 1831',
        lessonLink: 'Enquiry 3 · Boomtowns, Cholera & Sewers',
        accreditationCue: 'Complete Enquiry 3 Quick Check (60%+) or Gap Fill',
        image: 'images/industrialisation_and_empire/museum_03_cholera_warning_handbill_1831.jpg',
        archive: 'Wellcome Collection, London (L0000611, CC BY 4.0)',
        mysteryClues: [
          { label: 'Date & Place', value: 'Printed 1 November 1831 for Clerkenwell Parish, London' },
          { label: 'Symptoms Listed', value: '“Change of colour to a leaden blue, purple, black or brown”' },
          { label: 'Remedies Printed', value: 'Hot blankets, mustard poultices, brandy, and drops of laudanum' },
        ],
        mysteryPrompt:
          'Look closely at the remedies recommended by London’s Board of Health in November 1831—hot blankets, mustard, and brandy. What vital cause of cholera is completely missing from this poster?',
        hypotheses: [
          {
            id: 'a',
            text: 'Antibiotic injections invented by Joseph Bazalgette in 1858',
            isMatch: false,
            note: 'Bazalgette was London’s civil sewer engineer, not a drug maker—and antibiotics were not discovered until the 20th century.',
          },
          {
            id: 'b',
            text: 'A parish warning to close all northern cotton mills in winter',
            isMatch: false,
            note: 'This handbill was posted by Clerkenwell churchwardens in London specifically to warn residents about “the alarming approach of the Indian Cholera”.',
          },
          {
            id: 'c',
            text: 'Clean boiled water and sewers—doctors still blamed foul air',
            isMatch: true,
            note: 'Spot on — printed days after cholera reached Sunderland in October 1831, this notice warns of “leaden blue” skin and suggests brandy and hot flannels, saying nothing about sewage-tainted water pumps.',
          },
        ],
        placard:
          'Issued by churchwardens Thomas Key and George Tindall in Clerkenwell, London, on 1 November 1831—just days after cholera docked at Sunderland—this printed handbill begged households to keep the sheet on their walls. It accurately described victims turning “leaden blue”, yet could offer only hot blankets, mustard plasters, brandy, and laudanum while ignoring the poisoned street pumps outside.',
        revealHeading: 'What Sewer Maps Miss',
        revealsWhatChroniclesMiss:
          'Captures the sheer terror and medical helplessness of ordinary London parishes twenty-seven years before Parliament finally funded Bazalgette’s sewers.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A clean printed broadsheet shows what parish officials advised, not whether poor cellar tenants could read it or afford brandy and hot flannels.',
        whyItMatters:
          'Proves why the 1831 “Blue Terror” terrified rich and poor parishes alike long before anyone understood waterborne germs.',
      },
      {
        id: 'ind_04',
        tier: 4,
        lessonIndex: 3,
        name: '“Manchester Massacre” Commemorative Earthenware Wall Plaque',
        date: '1819',
        lessonLink: 'Enquiry 4 · Luddites, Peterloo, Swing & Tolpuddle',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/industrialisation_and_empire/museum_04_peterloo_earthenware_plaque_1819.jpg',
        archive: 'British Museum / Regional Museum Collection (CC BY-SA 4.0)',
        mysteryClues: [
          { label: 'Material', value: 'Round glazed cream pottery plaque with black rim & two hanging holes' },
          { label: 'Top Title', value: 'Purple transfer print reading “MANCHESTER MASSACRE”' },
          { label: 'Scene', value: 'Mounted trooper riding over fallen women and a fallen “JUSTICE” banner' },
        ],
        mysteryPrompt:
          'Why did British potters print a scene of cavalry riding down fallen women onto a cheap hanging wall plaque meant for ordinary cottages?',
        hypotheses: [
          {
            id: 'a',
            text: 'An official award gifted to Manchester Yeomanry cavalry officers',
            isMatch: false,
            note: 'Look at the top title “MANCHESTER MASSACRE” and the trampled “JUSTICE” banner—this plaque fiercely condemns the cavalry charge.',
          },
          {
            id: 'b',
            text: 'Affordable protest pottery hanging memory of Peterloo in cottages',
            isMatch: true,
            note: 'Spot on — even after ministers taxed radical newspapers under the 1819 Six Acts, potters sold affordable commemorative plaques so families could hang defiance right on their kitchen wall.',
          },
          {
            id: 'c',
            text: 'A dinner plate made to celebrate Wellington’s 1815 Waterloo victory',
            isMatch: false,
            note: 'The wording “MANCHESTER MASSACRE” and the fallen women prove this commemorates St Peter’s Field on 16 August 1819, not Waterloo.',
          },
        ],
        placard:
          'Punched with two suspension holes for hanging in a cottage parlour, this 1819 glazed earthenware plaque shows a mounted Manchester Yeomanry trooper trampling women and a fallen “JUSTICE” banner beneath the bold title “MANCHESTER MASSACRE”. After ministers passed the Six Acts to curb radical meetings and papers, household ceramics kept the memory of Peterloo alive.',
        revealHeading: 'What Courtroom Records Miss',
        revealsWhatChroniclesMiss:
          'Magistrates tried to silence radical speech after 1819, yet cheap kitchen pottery proves outrage at Peterloo lived on inside ordinary British homes.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'We do not know which family hung this plaque or how many neighbours risked buying one in Lancashire towns watched by magistrates.',
        whyItMatters:
          'Shows how working-class memory and protest survived state repression through everyday household objects.',
      },
      {
        id: 'ind_05',
        tier: 5,
        lessonIndex: 4,
        name: 'Bronze Commemorative Medal for the 1832 Reform Act',
        date: '1832',
        lessonLink: 'Enquiry 5 · Rotten Boroughs, Chartism & Ballot',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/industrialisation_and_empire/museum_05_reform_bill_medal_1832_met.jpg',
        archive: 'The Metropolitan Museum of Art, New York (CC0)',
        mysteryClues: [
          { label: 'Material & Artist', value: 'Cast bronze medal signed “B. WYON” (“2ND & 3RD WILLIAM IV”)' },
          { label: 'Names Listed', value: 'Plaque listing Whig ministers “GREY · BROUGHAM · ALTHORP · RUSSELL”' },
          { label: 'Scrolls at Feet', value: 'Britannia receives a “REFORM” scroll above “MAGNA CHARTA” & “BILL OF RIGHTS”' },
        ],
        mysteryPrompt:
          'Look at the four names carved onto this gleaming 1832 medal—Grey, Brougham, Althorp, Russell—and the famous charters at Britannia’s feet. Whose voices and struggles are completely left off the bronze?',
        hypotheses: [
          {
            id: 'a',
            text: 'Earl Grey and King William IV, who both opposed the Reform Bill',
            isMatch: false,
            note: 'Earl Grey’s name sits first on the plaque and King William IV’s portrait crowns the top of the medal.',
          },
          {
            id: 'b',
            text: 'William Lovett and the 1838 Chartists who designed this bronze',
            isMatch: false,
            note: 'Struck in 1832 by Whig supporters, this medal celebrated the £10 Reform Act six years before Lovett wrote the People’s Charter.',
          },
          {
            id: 'c',
            text: 'Working rioters and millions shut out by the £10 voting rule',
            isMatch: true,
            note: 'Spot on — this celebratory Whig medal credits noble ministers and King William IV alone, erasing street protest and the “Great Betrayal” that soon sparked Chartism.',
          },
        ],
        placard:
          'Struck in bronze in 1832 by medallist Benjamin Wyon, this celebratory token links Earl Grey’s Great Reform Act directly to Magna Carta (1215) and the 1689 Bill of Rights. Yet by praising four aristocratic Whig ministers while ignoring Bristol’s riots, Francis Place’s bank run, and the £10 lockout of working men, it reveals exactly how Britain’s ruling elite wanted 1832 remembered.',
        revealHeading: 'What Triumphal Medals Miss',
        revealsWhatChroniclesMiss:
          'Exposes the elite “top-down” version of 1832—explaining why angry working radicals called the Act the “Great Betrayal” and launched Chartism six years later.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A celebratory Whig bronze shows middle-class pride in 1832, not how excluded factory workers or women reacted to the new voting map.',
        whyItMatters:
          'Gives physical proof for the Enquiry 5 debate: was 1832 a noble gift from above or a cautious compromise forced from below?',
      },
      {
        id: 'ind_06',
        tier: 6,
        lessonIndex: null,
        isSynthesisExhibit: true,
        name: 'Brass & Steel Coal Miner’s Safety Lamp',
        date: '19th century',
        lessonLink: 'Hidden History · The Unseen Workforce',
        accreditationCue: 'Settle the Curator’s Debate below or finish a unit retrieval round',
        image: 'images/industrialisation_and_empire/museum_06_brass_miners_safety_lamp.jpg',
        archive: 'Auckland War Memorial Museum (AM 68587-5, CC BY 4.0)',
        mysteryClues: [
          { label: 'Material', value: 'Heavy riveted metal bonnet, thick glass cylinder & screw-on brass base' },
          { label: 'Size & Form', value: '22 cm tall enclosed flame chamber with curved iron hanging hook' },
          { label: 'Clue', value: 'Carried deep underground into dark tunnels filled with explosive gas' },
        ],
        mysteryPrompt:
          'Why did workers descending hundreds of feet underground carry a heavy enclosed flame cage like this—and whose hidden labour kept every steam engine and iron furnace alive?',
        hypotheses: [
          {
            id: 'a',
            text: 'A miner’s safety lamp letting workers dig deeper coal seams',
            isMatch: true,
            note: 'Spot on — inspired by Humphry Davy’s 1815 safety lamp, enclosed pit lamps let colliery owners sink deeper, more dangerous coal shafts worked by unnamed men, women, and children.',
          },
          {
            id: 'b',
            text: 'A railway guard’s signal lantern waved from trains in 1872',
            isMatch: false,
            note: 'Railway lanterns had coloured glass lenses and side handles; this riveted bonnet and protective glass cylinder were built to stop naked flames igniting explosive coal gas.',
          },
          {
            id: 'c',
            text: 'A portable oil stove carried by clerks during the 1858 Great Stink',
            isMatch: false,
            note: 'Its curved iron hanging hook was built to clip onto underground pit props in narrow coal seams.',
          },
        ],
        placard:
          'Standing 22 cm tall with a riveted metal bonnet, protective glass cylinder, and brass oil base, this 19th-century miner’s safety lamp grew out of Humphry Davy’s 1815 breakthrough to stop open candle flames exploding deadly methane gas (“firedamp”). Ironically, safety lamps let owners dig even deeper, hotter pits—relying on unnamed colliers, female hauliers, and child trappers whose coal fuelled Britain’s entire Industrial Revolution.',
        revealHeading: 'What Inventor Biographies Miss',
        revealsWhatChroniclesMiss:
          'Textbooks celebrate Watt’s steam engines and Cort’s furnaces, yet every boiler and mill depended on hundreds of thousands of unnamed coal miners working in pitch-black shafts.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A surviving brass pit lamp reveals engineering ingenuity against gas explosions, but cannot capture the coal dust, roof falls, or low pay endured by mining families.',
        whyItMatters:
          'Restores Britain’s coal-pit workforce to the heart of the Industrial Revolution alongside inventors, mill hands, and reformers.',
      },
    ],
  },

  second_british_empire: {
    unitId: 'second_british_empire',
    title: 'The Unexpected Museum: Six Objects of the Second Empire',
    subtitle: 'Solve each everyday artefact before looking up the official histories—then judge who built and who paid for the empire.',
    era: '1783–1965',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: Who Built—and Who Paid For—the Second Empire?',
      prompt:
        'Using the six physical objects across this unit rather than official speeches alone, pair one object that supports each claim below—then write your own Curator’s Plaque.',
      claimA: {
        label: 'Claim A · British Steam, Laws & Trade',
        text: 'Britain’s second empire grew mainly through factory precision, steamships, legal decrees, and European technology that linked the globe.',
      },
      claimB: {
        label: 'Claim B · Colonial Wealth, Resistance & Human Cost',
        text: 'Ordinary Indian weavers, sepoys, African kingdoms, and London factory workers built—or confronted—this empire behind the triumphant flags.',
      },
      writtenRecordsTerm: 'official speeches',
      synthesis:
        'Precision naval blocks, coin dies, and factory bottles built Britain’s global reach, yet everyday objects expose the human bargain underneath. East India Company copper cash and 1857 Enfield paper cartridges trace how finance and soldiers’ beliefs shaped rule in Asia, while East London safety matchboxes and red commemorative cotton squares prove that Victorian industrial power rested on overseas timber, cotton, and underpaid labour at both ends of empire.',
    },
    intro:
      'Official Victorian maps painted entire continents pink to look tidy and inevitable. Open six museum drawers instead—from a Portsmouth dockyard pulley block and an 1803 Company coin to a London matchbox and a red cotton souvenir—to weigh what ships, factories, and laws achieved against what colonised people and workers experienced.',
    exhibits: [
      {
        id: 'sbe_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Machined Elm & Lignum-Vitae Pulley Blocks (Three Stages of Production)',
        date: '1803–1808',
        lessonLink: 'Enquiry 1 · Ruling the Waves',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/second_british_empire/museum_01_portsmouth_pulley_blocks.jpg',
        archive: 'Science Museum, London / Portsmouth Royal Dockyard (CC BY 2.0)',
        mysteryClues: [
          { label: 'Material', value: 'Dense tropical hardwood and English elm cut with identical precision' },
          { label: 'Form', value: 'Five wooden blocks shown at successive stages from square blank to grooved pulley' },
          { label: 'Scale', value: 'A single 74-gun warship required around 1,400 pulleys in its rigging' },
        ],
        mysteryPrompt:
          'Before iron hulls or steam turbines took over, why were forty-five steam-driven machines at Portsmouth Dockyard turning out 130,000 wooden pulley blocks like these every year at the height of the Napoleonic Wars?',
        hypotheses: [
          {
            id: 'a',
            text: 'Deck weights dropped into Portsmouth Harbour to test ship speed',
            isMatch: false,
            note: 'Look closely at the deep rope grooves and axle holes—these were precision rigging pulleys built to haul heavy canvas sails and cannons.',
          },
          {
            id: 'b',
            text: 'Wooden printing stamps for Walter Crane’s 1886 pink empire map',
            isMatch: false,
            note: 'Crane’s map used colour lithography eighty years later; these dense tropical lignum-vitae sheaves carried miles of naval rope.',
          },
          {
            id: 'c',
            text: 'Mass-produced naval rigging pulleys keeping fleets at sea',
            isMatch: true,
            note: 'Spot on — Marc Brunel and Henry Maudslay’s 45 steam-driven machines at Portsmouth cut pulley-making labour by 90%, keeping over 100 warships rigged to guard choke points after Trafalgar.',
          },
        ],
        placard:
          'Carved by Marc Isambard Brunel and Henry Maudslay’s machine tools at Portsmouth Dockyard between 1803 and 1808, these elm shells and dark tropical lignum-vitae pulley wheels mark the birth of modern mass production. With ten semi-skilled workers replacing a hundred craftsmen, the dockyard supplied more than 130,000 blocks a year so British squadrons could stay at sea longer than French and Spanish fleets.',
        revealHeading: 'What Battle Paintings Miss',
        revealsWhatChroniclesMiss:
          'Naval supremacy after 1805 depended on dockyard factories, timber imports, and interchangeable spare parts long before a single cannon fired.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Smooth oak and tropical pulley wheels reveal engineering efficiency, not the terror of press-gangs or the harsh floggings endured by sailors like William Robinson.',
        whyItMatters:
          'Connects Britain’s early Industrial Revolution directly to Royal Navy command of global sea lanes.',
      },
      {
        id: 'sbe_02',
        tier: 2,
        lessonIndex: 1,
        name: 'East India Company Copper 20 Cash Coin (Soho Mint, Madras Presidency)',
        date: '1803',
        lessonLink: 'Enquiry 2 · De-industrialisation of India',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/second_british_empire/museum_02_eic_20_cash_coin_1803.jpg',
        archive: 'British India / Birmingham Soho Mint Numismatic Collection (CC0)',
        mysteryClues: [
          { label: 'Metal & Size', value: 'Thick, machine-struck copper token bearing Persian script on one face' },
          { label: 'Crest & Motto', value: 'Two lions hold crossed flags above the date “1803” and “EAST INDIA COMPANY”' },
          { label: 'Origin', value: 'Minted in Birmingham, England, yet denominated “XX CASH” for southern India' },
        ],
        mysteryPrompt:
          'Notice two rival worlds on one copper coin: “XX CASH” with Persian script on the front, yet struck by Matthew Boulton’s steam presses in Birmingham for a London trading firm. What does shipping everyday coins from Britain to India reveal about Company rule?',
        hypotheses: [
          {
            id: 'a',
            text: 'Company trading coin wiring Indian markets to British industry',
            isMatch: true,
            note: 'Spot on — using steam presses in Birmingham, the East India Company issued coin in both Persian and English while taxing Bengali looms and opening India to British manufactures.',
          },
          {
            id: 'b',
            text: 'A souvenir medal gifted to MPs after the 1813 Charter Act',
            isMatch: false,
            note: 'Copper “cash” was small change for Indian bazaars—ten years before 1813, the Company already minted money like a sovereign state.',
          },
          {
            id: 'c',
            text: 'A Mughal coin forged secretly by Dhaka muslin weavers for tax relief',
            isMatch: false,
            note: 'Matthew Boulton’s famous Soho Mint struck these flawless machine-edged coins under official Company contracts.',
          },
        ],
        placard:
          'Struck in 1803 by Matthew Boulton’s steam-powered Soho Mint in Birmingham and shipped round the Cape to Madras, this copper 20-cash piece carries Persian script alongside “EAST INDIA COMPANY”. Acting simultaneously as landlord, tax collector, and sovereign ruler, the Company integrated Indian markets into British industrial trade—helping turn the world’s chief cotton exporter into an importer within a generation.',
        revealHeading: 'What Official Trade Charts Miss',
        revealsWhatChroniclesMiss:
          'British industrial steam technology reached Indian pockets directly as money, backed by the legal authority of a private London corporation.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A clean mint-condition copper coin cannot show the ruined wages of Dacca and Santipore weavers who petitioned against Company buying monopolies.',
        whyItMatters:
          'Illustrates how political control and British industrial manufacturing worked hand in hand across India.',
      },
      {
        id: 'sbe_03',
        tier: 3,
        lessonIndex: 2,
        name: 'Pattern 1853 Enfield Paper Cartridge & Hollow-Base Conical Bullet (Sectional View)',
        date: '1857 (drawn 1859)',
        lessonLink: 'Enquiry 3 · 1857 Rebellion & Crown Raj',
        accreditationCue: 'Complete Enquiry 3 Quick Check (60%+) or Gap Fill',
        image: 'images/second_british_empire/museum_03_enfield_cartridge_1857.jpg',
        archive: 'Royal Arsenal Woolwich / Arthur Briscoe Hawes Rifle Ammunition Plate (Public Domain)',
        mysteryClues: [
          { label: 'Structure', value: 'Rolled paper cylinder holding dark gunpowder above a conical lead bullet' },
          { label: 'Lower Coating', value: 'Shaded band around the base dipped in tallow grease for waterproofing and loading' },
          { label: 'Drill Step', value: 'Soldiers were ordered to tear or bite the twisted top open with their teeth' },
        ],
        mysteryPrompt:
          'At first glance this looks like a routine paper-wrapped bullet. Yet rumours about that dark lower coating helped ignite mass rebellion from Barrackpore and Meerut to Jhansi in 1857—why?',
        hypotheses: [
          {
            id: 'a',
            text: 'A ceremonial firework rocket packed for Victoria’s Delhi Durbar',
            isMatch: false,
            note: 'Notice the pointed hollow-base Minié bullet and powder tube—this was standard infantry ammunition issued twenty years earlier.',
          },
          {
            id: 'b',
            text: 'Greased paper suspected of pig and cow fat, sparking 1857 revolt',
            isMatch: true,
            note: 'Spot on — the new Enfield rifle drill forced Hindu and Muslim sepoys to bite greased paper coated in suspected tallow, proving the spark across long-building anger over annexations, pay, and religion.',
          },
          {
            id: 'c',
            text: 'A faulty bullet design that jammed hopelessly in Indian heat',
            isMatch: false,
            note: 'In fact, the Pattern 1853 Enfield was deadly accurate out to hundreds of yards—making Company refusal to trust sepoys’ objections even costlier.',
          },
        ],
        placard:
          'Shown from outside (left) and in cross-section (right), the Pattern 1853 Enfield cartridge combined a greased paper wrap, 68 grains of black powder, and an expanding conical Minié bullet. In early 1857, contractors in Calcutta used beef and pork tallow in the grease. When sepoys were still pressured to bite and load the tubes—following decades of land annexations and missionary insult—regiments at Barrackpore and Meerut rose against Company rule.',
        revealHeading: 'What Imperial Official Reports Miss',
        revealsWhatChroniclesMiss:
          'Tiny military details collided with deep religious, economic, and political grievances—proving sepoys and Indian princes acted with clear political intent, not blind panic.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A technical diagram of bullets and paper cannot explain why farmers, artisans, and leaders like Rani Lakshmibai joined the uprising, or record Britain’s brutal reprisals.',
        whyItMatters:
          'Shows how the 1857 spark ignited wider anti-Company grievances and led directly to Crown Raj in 1858.',
      },
      {
        id: 'sbe_04',
        tier: 4,
        lessonIndex: 3,
        name: 'Glass Apothecary Bottle of Sulphate of Quinine (Howards & Sons, Stratford, London)',
        date: '1860–1910',
        lessonLink: 'Enquiry 4 · Scramble for Africa',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/second_british_empire/museum_04_quinine_bottle_wellcome.jpg',
        archive: 'Science Museum / Wellcome Collection, London (L0058980, CC BY 4.0)',
        mysteryClues: [
          { label: 'Contents', value: 'Bitter crystalline powder extracted originally from South American cinchona bark' },
          { label: 'Manufacturer', value: 'Prepared in Stratford, East London by chemist firm Howards & Sons' },
          { label: 'Imperial Role', value: 'Taken daily by European officers travelling inland along tropical river valleys' },
        ],
        mysteryPrompt:
          'No guns or borders appear inside this chemist’s bottle from East London. Why did historians argue bitter white crystals like these altered West and Central Africa’s fate in the late 1800s as profoundly as the Maxim gun?',
        hypotheses: [
          {
            id: 'a',
            text: 'Malaria medicine letting Europeans survive inland Africa',
            isMatch: true,
            note: 'Spot on — before regular quinine doses and cinchona plantations in India, malaria had earned coastal West Africa the dread label “the white man’s grave”.',
          },
          {
            id: 'b',
            text: 'An explosive chemical poured into Sahara telegraph trenches',
            isMatch: false,
            note: '“Sulphate of Quinine” was a bitter medicine, not blasting powder—taken by mouth in water or wine.',
          },
          {
            id: 'c',
            text: 'A silver polish issued to Queen Victoria’s palace staff in 1885',
            isMatch: false,
            note: 'Look at the tall apothecary bottle—chemists in London refined cinchona bark into anti-malarial medicine used across Asia and Africa.',
          },
        ],
        placard:
          'Refined at Howards & Sons’ Stratford works in East London from Andes cinchona bark—and later vast plantations transplanted to British India—sulphate of quinine dramatically cut European death rates from malaria. Alongside steamboats, railways, telegraph wires, and the Maxim machine gun, reliable anti-malarial medicine removed the climate barrier that had kept European empires restricted to Africa’s coasts before 1880.',
        revealHeading: 'What Berlin Conference Maps Miss',
        revealsWhatChroniclesMiss:
          'Border lines drawn with rulers in Berlin only stuck on the ground because medicine, weapons, and steam logistics tipped power away from local polities.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A medicine bottle made no empire inevitable—African leaders such as King Lobengula of Matabeleland resisted or negotiated shrewdly against treaties backed by firepower and deceit.',
        whyItMatters:
          'Balances weapons and treaties with medical technology as a forgotten driver of late-19th-century African partition.',
      },
      {
        id: 'sbe_05',
        tier: 5,
        lessonIndex: 4,
        name: 'Bryant & May Safety Matchboxes (“Special Safety Match — Is Not Poisonous”)',
        date: '1890–1910',
        lessonLink: 'Enquiry 5 · Balance Sheet & Legacy',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/second_british_empire/museum_05_bryant_may_matchbox_wellcome.jpg',
        archive: 'Science Museum / Wellcome Collection, London (L0058858, CC BY 4.0)',
        mysteryClues: [
          { label: 'Label Claim', value: 'Buff box boasts “PRIZE MEDALS • SPECIAL SAFETY MATCH • IS NOT POISONOUS”' },
          { label: 'Place Name', value: 'Made in Bow, East London, where 1,400 women and girls struck for safety in 1888' },
          { label: 'Supply Chain', value: 'Timber splints shipped from Canadian forests across British Atlantic lanes' },
        ],
        mysteryPrompt:
          'Why did a cheap household matchbox from East London start stamping the urgent boast “IS NOT POISONOUS” on its front after 1888—and how does it bridge Britain’s imperial heartland and its colonial supply chains?',
        hypotheses: [
          {
            id: 'a',
            text: 'A military flare issued to Royal Navy crews at Trafalgar in 1805',
            isMatch: false,
            note: 'Red-tipped friction safety matches arrived later in the Victorian era—these boxes sold for pennies in ordinary British kitchens.',
          },
          {
            id: 'b',
            text: 'Proof that Victorian empire trade brought healthy wages across London',
            isMatch: false,
            note: 'Printing “IS NOT POISONOUS” only became necessary because cheaper yellow-phosphorus matches had poisoned workers’ jaws for decades.',
          },
          {
            id: 'c',
            text: 'Safe matches printed after Bow’s 1888 matchgirls strike exposed poison',
            isMatch: true,
            note: 'Spot on — Annie Besant and 1,400 East London women workers won better conditions in 1888 after exposing toxic “phossy jaw”, linking empire timber profits directly to harsh labour at home as well as overseas.',
          },
        ],
        placard:
          'At Bryant & May’s Bow factory in East London, timber cut across Canadian forests became penny matchboxes lighting British hearths—yet mostly teenage matchgirls dipped white phosphorus for starvation wages while contracting deadly bone necrosis (“phossy jaw”). Their victorious July 1888 strike forced reforms and helped trigger London’s “New Unionism”, reminding us to ask who truly profited from an empire of low-wage labour.',
        revealHeading: 'What Imperial GDP Totals Miss',
        revealsWhatChroniclesMiss:
          'Even inside London, imperial trade enriched shareholders and Prize-Medal brands far more than the poorly paid women and children packing those goods.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'An East London box cannot show India’s home-charge tax drain argued by Dadabhai Naoroji—yet placing both side by side challenges simple claims that “Britain won, colonies lost” uniformly.',
        whyItMatters:
          'Weighs imperial wealth at home against lived working-class and colonial costs for Enquiry 5.',
      },
      {
        id: 'sbe_06',
        tier: 6,
        lessonIndex: null,
        isSynthesisExhibit: true,
        name: '“The Great Industrial Palace” Printed Turkey-Red Souvenir Handkerchief',
        date: '1851',
        lessonLink: 'Hidden History · Workshop of the World',
        accreditationCue: 'End-of-Unit Mystery Object (p. 14)',
        image: 'images/second_british_empire/museum_06_great_exhibition_handkerchief_1851.jpg',
        archive: 'Cooper Hewitt, Smithsonian Design Museum, New York (18669969, Public Domain)',
        mysteryClues: [
          { label: 'Material', value: 'Square Turkey-red roller-printed cotton cloth (approx. 80 × 70 cm)' },
          { label: 'Corner Labels', value: 'Frames “EUROPE”, “ASIA”, “AFRICA”, and “AMERICA” around two royal portraits' },
          { label: 'Centre Scene', value: 'Crowds promenade before a vast arched glass-and-iron pavilion flying rows of flags' },
        ],
        mysteryPrompt:
          'Printed on vivid red cotton for ordinary buyers, why did this Victorian pocket souvenir crowd symbols of ships, machinery, wheat sheaves, and four continents around one London glass building?',
        hypotheses: [
          {
            id: 'a',
            text: 'A diplomatic treaty scarf gifted at the 1884 Berlin Conference',
            isMatch: false,
            note: 'Notice the Hyde Park crowds and carriages in front of a long glass greenhouse—and English banners praising an industrial showcase decades earlier.',
          },
          {
            id: 'b',
            text: 'A Crystal Palace souvenir framing empire as peaceful progress',
            isMatch: true,
            note: 'Spot on — six million visitors flocked to Paxton’s Crystal Palace in Hyde Park for the Great Exhibition of 1851, where cheap cotton kerchiefs turned British steam machinery and imperial raw materials into an everyday celebratory image.',
          },
          {
            id: 'c',
            text: 'An Indian hand-woven muslin banner protesting Bengal tariffs',
            isMatch: false,
            note: 'Roller-printed in British mills on bright Turkey-red cotton, it proudly pairs royal portraits with steam engines and anchors rather than protesting tariffs.',
          },
        ],
        placard:
          'Printed on cotton—the very crop grown in the Americas and spun in Lancashire mills while Bengal handlooms collapsed—this bright red souvenir commemorates the 1851 Great Exhibition at Hyde Park’s Crystal Palace. Beneath Queen Victoria and Prince Albert, the four corner roundels claim “Europe, Asia, Africa, America” gather harmoniously beneath British industry, hiding naval coercion, colonial taxes, and resistance outside its pretty border.',
        revealHeading: 'What Sovereign Exhibitions Miss',
        revealsWhatChroniclesMiss:
          'Even an everyday pocket cloth sold to working-class day-trippers carried imperial confidence—depicting global inequality as tidy decorative corners around British industry.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Celebratory cotton shows what British buyers wanted to believe in mid-century, not the voices of Indian weavers, 1857 rebels, or African monarchs confronting that system.',
        whyItMatters:
          'Unites the unit on cotton, technology, global trade, and royal propaganda inside one everyday textile object.',
      },
    ],
  },

  australia: {
    unitId: 'australia',
    title: 'The Unexpected Museum: Six Objects of Country & Empire',
    subtitle:
      'Solve six genuine physical objects—never shown in your lesson spreads—before checking colonial files, then judge what really shaped Australia.',
    era: '1770–1901',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: Who Shaped Modern Australia Most?',
      prompt:
        'Using physical objects across this unit rather than official colonial files alone, pair one object for each claim below—then write your Curator’s Plaque.',
      writtenRecordsTerm: 'official colonial records',
      claimA: {
        label: 'Claim A · Crown Orders, Courts & Colonial Rule',
        text: 'Britain’s governors, laws, and currency policies held the real power—turning distant lands into a tightly controlled colonial economy.',
      },
      claimB: {
        label: 'Claim B · Survival, Craft & Resistance From Below',
        text: 'Ordinary people—First Nations custodians, transported convicts, goldfields diggers, and campaigners—forged real life, memory, and rights from below.',
      },
      synthesis:
        'Governors stamped coins and wrote dispatches, yet physical survivals show power never ran one way: carved message sticks carried Aboriginal law across borders, copper convict tokens kept separated families alive in memory, Fanny Cochrane Smith preserved Palawa shell craft, and Jack Patten’s 1938 newspaper demanded full citizen rights.',
    },
    exhibits: [
      {
        id: 'aus_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Carved Hardwood Aboriginal Message Stick',
        date: '19th–early 20th century (ancient tradition)',
        lessonLink: 'Enquiry 1 · Claiming Australia',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/australia/museum/aus_museum_message_stick.jpg',
        archive: 'National Museum of Australia, Canberra (1985.0002.0300, CC BY-SA 4.0)',
        mysteryClues: [
          { label: 'Material', value: 'Hand-shaped hardwood strip roughly palm-length, smoothed at both ends' },
          { label: 'Surface', value: 'Crisp incised geometric cuts, parallel notches, triangles, and bars carved along the grain' },
          { label: 'Function', value: 'Carried between clan nations across hundreds of miles before any paper reached Australia' },
        ],
        mysteryPrompt:
          'Why did Aboriginal messengers carry notched pieces of carved wood across neighbouring borders—and what does it prove about Cook’s claim of “terra nullius”?',
        hypotheses: [
          {
            id: 'a',
            text: 'A surveyor’s wooden tent peg dropped by Cook’s crew in 1770',
            isMatch: false,
            note: 'Look at the deliberate symbolic notches and cross-bars along the polished timber—this was an Aboriginal diplomatic pass, not British camp gear.',
          },
          {
            id: 'b',
            text: 'A carved pass granting safe travel across clan borders',
            isMatch: true,
            note: 'Spot on — message sticks carried formal safe-conduct authority and memory prompts for corroborees, trade, funerals, and law meetings across distinct First Nations countries.',
          },
          {
            id: 'c',
            text: 'A First Fleet tally stick counting Sydney Cove wheat sacks',
            isMatch: false,
            note: 'This traditional wooden message stick represents First Nations diplomatic law, completely separate from Sydney’s commissariat stores.',
          },
        ],
        placard:
          'Held in the National Museum of Australia (accession 1985.0002.0300), carved wooden message sticks served as diplomatic passports across Aboriginal Australia. Envoys travelling long distances carried specific notched patterns granting safe passage across neighbouring countries while recalling exact invitations, mourning notices, and legal agreements.',
        revealHeading: 'What British Ship Logs Miss',
        revealsWhatChroniclesMiss:
          'British lawyers claimed Australia had “no law” because it lacked paper deeds—yet carved message sticks prove complex diplomacy, borders, and permission protocols operated across Country.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'An isolated museum message stick without its spoken messenger cannot let outsiders translate its exact lost message—spoken words and wood always worked together.',
        whyItMatters:
          'Refutes the 1770 myth of an empty, lawless continent through tangible Indigenous diplomacy.',
      },
      {
        id: 'aus_02',
        tier: 2,
        lessonIndex: 1,
        name: 'Engraved Copper Convict Love Token',
        date: 'c. 1787–1840',
        lessonLink: 'Enquiry 2 · First Fleet & Penal Colony',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/australia/museum/aus_museum_convict_love_token.jpg',
        archive: 'National Museum of Australia, Canberra (CC BY 3.0 AU)',
        mysteryClues: [
          { label: 'Material', value: 'Sanded copper British coin worn flat on a ship or hulk' },
          { label: 'Technique', value: 'Hundreds of tiny hand-punched stipple dots forming ruled lines of text' },
          { label: 'Inscription', value: '“WHEN THIS YOU SEE REMEMBER ME WHEN I AM FAR from the...”' },
        ],
        mysteryPrompt:
          'Why did prisoners facing 15,000 miles of exile patiently rub old copper coins flat and punch farewell messages onto them dot by dot?',
        hypotheses: [
          {
            id: 'a',
            text: 'An official boarding pass handed out on First Fleet hulks',
            isMatch: false,
            note: 'Prisoners made these illegally by defacing royal coinage themselves—not for officials, but for loved ones they feared never seeing again.',
          },
          {
            id: 'b',
            text: 'An early gold-rush weighing token minted in 1850s Ballarat',
            isMatch: false,
            note: 'Read the farewell rhyme—“WHEN I AM FAR”—which belongs to the painful moment of convict transportation.',
          },
          {
            id: 'c',
            text: 'A heartfelt parting keepsake left with loved ones before exile',
            isMatch: true,
            note: 'Correct — convicts on hulks and transport ships scraped copper pennies smooth and stipple-punched affectionate verses to leave one lasting physical memory behind in Britain.',
          },
        ],
        placard:
          'Crafted by hand-punching hundreds of tiny dots across a smoothed Georgian copper penny, this convict love token reads: “WHEN THIS YOU SEE REMEMBER ME WHEN I AM FAR from the...” Known as “leaden hearts”, hundreds of these tokens survived in British families long after transported relatives vanished across the ocean.',
        revealHeading: 'What Prison Ledgers Miss',
        revealsWhatChroniclesMiss:
          'Old Bailey trial records reduce convicts to crime numbers and sentences—this coin uncovers grief, literacy, craft, and enduring family love among Britain’s poorest outcasts.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'While this token proves deep emotional ties before sailing, the worn bottom line leaves the maker’s name, crime, and fate in Australia unknown.',
        whyItMatters:
          'Restores human feeling and personal identity to convicts written off in official files as hardened felons.',
      },
      {
        id: 'aus_03',
        tier: 3,
        lessonIndex: 2,
        name: '1813 New South Wales Silver “Holey Dollar”',
        date: '1813 (overstruck on 1796 Spanish dollar)',
        lessonLink: 'Enquiry 2–3 · The Growing Colony',
        accreditationCue: 'Complete Enquiry 3 Quiz (60%+)',
        image: 'images/australia/museum/aus_museum_holey_dollar_1813.jpg',
        archive: 'National Museum of Australia, Canberra (CC BY-SA 4.0)',
        mysteryClues: [
          { label: 'Outer Rim Text', value: '“CAROLUS IIII • DEI • GRATIA • 1796” (King Charles IV of Spain)' },
          { label: 'Middle Punch', value: 'Neatly stamped hole cutting a coin cleanly out of the middle' },
          { label: 'Inner Stamp', value: '“NEW SOUTH WALES • 1813” stamped round the milled hole' },
        ],
        mysteryPrompt:
          'Why did Governor Lachlan Macquarie punch the middle out of 40,000 silver Spanish dollars in 1813—turning one coin into two?',
        hypotheses: [
          {
            id: 'a',
            text: 'Local stamped currency to keep silver inside cash-starved Sydney',
            isMatch: true,
            note: 'Exactly right — Sydney ran desperately short of coins because foreign traders drained all British cash. Defacing Spanish dollars into an outer Holey Dollar (5s) and inner “Dump” (15d) kept money circulating inside Australia.',
          },
          {
            id: 'b',
            text: 'A convict coin drilled to thread onto heavy shipboard leg-irons',
            isMatch: false,
            note: 'Notice the precision inner milling and official “NEW SOUTH WALES 1813” mint stamp—forged convict work could never produce crisp Royal mint lettering.',
          },
          {
            id: 'c',
            text: 'A ceremonial shell ornament gifted to Governor Phillip in 1788',
            isMatch: false,
            note: 'Look at the date “1813” and Spanish silver rim dated “1796”—this was Australia’s very first official home-minted colonial coinage.',
          },
        ],
        placard:
          'Because merchant ships drained coins out of early New South Wales, settlers bartered with rum and IOUs until Governor Macquarie ordered convicted forger William Henshall in 1813 to punch centres from 40,000 Spanish silver dollars. Stamped “NEW SOUTH WALES 1813”, the outer Holey Dollar was valued at five shillings while the punched centre “Dump” bought goods locally without leaving the colony.',
        revealHeading: 'What Political Timelines Miss',
        revealsWhatChroniclesMiss:
          'Demonstrates how even a convict settlement lacking coins had to improvise its own sovereign currency—ironically hiring a transported forger to mint Australia’s first official money.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'One surviving silver Holey Dollar shows how colonial trade stabilised, yet tells us nothing about whether dispossessed First Nations people gained access to wages or cash.',
        whyItMatters:
          'Marks the moment a struggling penal camp invented Australia’s first distinctive currency.',
      },
      {
        id: 'aus_04',
        tier: 4,
        lessonIndex: 3,
        name: 'Fanny Cochrane Smith Wearing Palawa Shell Necklaces',
        date: 'c. 1890s',
        lessonLink: 'Enquiry 4 · Black War & Palawa Survival',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/australia/museum/aus_museum_fanny_cochrane_smith_shells.jpg',
        archive: 'Tasmanian Archives / Libraries Tasmania (Public Domain)',
        mysteryClues: [
          { label: 'Subject', value: 'Studio portrait signed “Fanny C. Smith” at bottom border' },
          { label: 'Adornment', value: 'Four shimmering coiled strands of tiny iridescent sea-shells around her neck' },
          { label: 'Origin', value: 'Daughter of Wybalenna exile Sarah, who refused Victorian colonial extinction myths' },
        ],
        mysteryPrompt:
          'Victorian textbooks claimed Truganini’s death in 1876 meant “no Tasmanian Aboriginal people remained”. How does this photograph overturn that lie?',
        hypotheses: [
          {
            id: 'a',
            text: 'A fashion portrait of an English squatter’s wife in London',
            isMatch: false,
            note: 'The four distinctive strands of iridescent Palawa shell necklaces identify a Tasmanian Aboriginal elder asserting proud cultural heritage.',
          },
          {
            id: 'b',
            text: 'A Palawa woman thriving and keeping sacred craft alive',
            isMatch: true,
            note: 'Spot on — born at Wybalenna in 1834, Fanny Cochrane Smith kept Palawa shell-stringing alive, raised eleven children, and even recorded Tasmanian songs onto wax cylinders in 1899.',
          },
          {
            id: 'c',
            text: 'Governor Arthur’s proclamation portrait before the 1830 Black Line',
            isMatch: false,
            note: 'Studio photography did not even exist in 1830—this late-Victorian portrait directly answers colonial “extinction” myths.',
          },
        ],
        placard:
          'Born at bleak Wybalenna camp on Flinders Island in 1834 during the Black War aftermath, Fanny Cochrane Smith proudly wears coiled traditional Tasmanian shell necklaces in this late-19th-century studio portrait. While British officials falsely proclaimed Palawa people extinct, she farmed in Tasmania, raised a large family, preserved sacred craft, and recorded Palawa language songs onto wax cylinders.',
        revealHeading: 'What Governor Files Miss',
        revealsWhatChroniclesMiss:
          'Official Tasmanian dispatches wrote Palawa society off as vanished after Truganini—yet this portrait proves living women carried language, kinship, and shell artistry intact into the 20th century.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A posed formal studio portrait hides the daily racism, land hardship, and fierce fight for community recognition her descendants still faced.',
        whyItMatters:
          'Shatters the colonial extinction myth through visible Palawa strength and cultural continuity.',
      },
      {
        id: 'aus_05',
        tier: 5,
        lessonIndex: 4,
        name: 'Victorian Alluvial Gold Nugget Specimen',
        date: 'Mid-19th century',
        lessonLink: 'Enquiry 5 · Gold Fever & Ballarat',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+)',
        image: 'images/australia/museum/aus_museum_gold_nugget_victoria.jpg',
        archive: 'Field Museum / Australian Goldfields Natural History Collection (CC BY 2.0)',
        mysteryClues: [
          { label: 'Material', value: 'Solid heavy native metallic gold twisted by ancient riverbed gravel' },
          { label: 'Texture', value: 'Coarse natural lumps, quartz pits, and flattened water-worn ridges' },
          { label: 'Effect', value: 'Drew half a million hopefuls to Victoria—and made the 30s monthly tax look unbearable' },
        ],
        mysteryPrompt:
          'Why did irregular nuggets like this shatter Australia’s old convict hierarchy in a single decade—while failing to protect Asian or Indigenous neighbours?',
        hypotheses: [
          {
            id: 'a',
            text: 'Alluvial gold drew free migrants and sparked anti-Chinese riots',
            isMatch: true,
            note: 'Spot on — gold transformed Australia into a wealthy migrant society fighting for democratic votes at Eureka, yet fierce claim jealousy fuelled anti-Chinese riots at Lambing Flat.',
          },
          {
            id: 'b',
            text: 'Brass scale weights carried by Sir Joseph Banks on HMS Endeavour',
            isMatch: false,
            note: 'Examine those rough, unmelted natural contours—this is raw alluvial river gold, never refined or cast in a workshop.',
          },
          {
            id: 'c',
            text: 'Ship ballast melted down during Sydney’s 1789 food crisis',
            isMatch: false,
            note: 'Payable Victorian gold remained hidden for over sixty years after 1788 until 1851 strikes transformed the colonies.',
          },
        ],
        placard:
          'Tumbled smooth inside ancient creeks on Wadawurrung and Dja Dja Wurrung Country, surface alluvial gold allowed ordinary diggers with pans, picks, and cradles to dream of instant freedom. After 1851, Victorian gold ended convict shipping to eastern Australia, paid for Melbourne’s railways, ignited Eureka’s ballot rebellion—and devastated Aboriginal waterways while sparking anti-Chinese goldfield violence.',
        revealHeading: 'What Parliamentary Acts Miss',
        revealsWhatChroniclesMiss:
          'Statute books list licence fees and voting laws, whereas raw river gold captures the physical fever that transformed demographics, democracy, and racial tension together.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A gold specimen showcases the wealth most miners dreamed of—not the empty muddy shafts, debts, and licensed raids most diggers endured.',
        whyItMatters:
          'Captures the twin engine of Australia’s 1850s demographic boom and bitter goldfields conflicts.',
      },
      {
        id: 'aus_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: null,
        name: '“The Australian Abo Call” Newspaper (Issue No. 1)',
        date: 'April 1938',
        lessonLink: 'Enquiry 5 · Day of Mourning & Civil Rights',
        accreditationCue: 'Unit Finale Synthesis Mystery',
        image: 'images/australia/museum/aus_museum_abo_call_1938.jpg',
        archive: 'State Library of New South Wales, Sydney (Public Domain)',
        mysteryClues: [
          { label: 'Publication', value: 'First national Indigenous civil-rights newspaper edited by J. T. Patten (April 1938)' },
          { label: 'Demand', value: '“We ask for Education, Opportunity, and Full Citizen Rights” • “OUR TEN POINTS”' },
          { label: 'Event Link', value: 'Reports the 26 January 1938 Day of Mourning protest conference in Sydney' },
        ],
        mysteryPrompt:
          'Printed in April 1938 (Price 3d), edited by Jack Patten straight after the January Day of Mourning, demanding “Full Citizen Rights” and opposing the myth of an “inferior” race. How does this front page bind 1770, 1901, and 1992 together?',
        hypotheses: [
          {
            id: 'a',
            text: 'A 1901 Federal leaflet explaining Asian migrant dictation tests',
            isMatch: false,
            note: 'Look at the masthead—“THE VOICE OF THE ABORIGINES” (1938)—written BY Aboriginal leaders demanding citizen equality and education.',
          },
          {
            id: 'b',
            text: 'Governor Macquarie’s 1813 paper announcing Sydney’s Holey Dollars',
            isMatch: false,
            note: 'The 1938 date and explicit Ten Points civil rights programme place this firmly at the dawn of modern Aboriginal political organising.',
          },
          {
            id: 'c',
            text: 'First Nations activists seized print to demand equal rights',
            isMatch: true,
            note: 'Genius deduction — printed in Sydney just months after the 26 January 1938 Day of Mourning, Patten’s newspaper turned Indigenous protest into organised national print, paving the road toward 1992’s Mabo victory.',
          },
        ],
        placard:
          'Edited in Sydney by Aborigines Progressive Association leader John Thomas (Jack) Patten in April 1938—weeks after the landmark 26 January Day of Mourning—this monthly newspaper gave First Nations campaigners an independent national voice. Calling for “Education, Opportunity, and Full Citizen Rights”, its Ten Points challenged child removals, state protection boards, and 150 years of colonial dispossession.',
        revealHeading: 'What Settler Papers Miss',
        revealsWhatChroniclesMiss:
          'Mainstream white newspapers treated January 1938 as a cheerful 150th birthday—Patten’s front page shows First Nations activists seizing print itself to demand equality across the whole continent.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'This bold April 1938 first edition shows what urban campaigners demanded in Sydney, but cannot alone measure the decades of quiet survival and remote court battles needed before 1992.',
        whyItMatters:
          'Unites Cook’s 1770 claim, 1901 exclusion, the 1938 Day of Mourning, and Eddie Mabo’s 1992 triumph into one continuous First Nations struggle.',
      },
    ],
  },

  great_war: {
    unitId: 'great_war',
    title: 'The Unexpected Museum: Six Objects of Peace & Peril',
    subtitle:
      'Solve six genuine physical objects—never shown in your lesson spreads—before checking diplomatic files, then judge what really pushed Europe to war.',
    era: '1871–1914',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: What Drove Europe to War in 1914?',
      prompt:
        'Using physical objects across this unit rather than diplomatic memos alone, pair one object for each claim below—then write your Curator’s Plaque.',
      writtenRecordsTerm: 'official diplomatic telegrams',
      claimA: {
        label: 'Claim A · Deep Long-Term Rivalries (1871–1913)',
        text: 'Forty years of border hatred, imperial land-grabs, naval scares, and Balkan nationalism wound tension so tight that war became almost unavoidable.',
      },
      claimB: {
        label: 'Claim B · Fatal Summer Choices & Timetables (1914)',
        text: 'Peace still held until Sarajevo in June 1914—it took reckless pledges, failed talks, and unstoppable mobilisation orders in July and August to trigger war.',
      },
      synthesis:
        'Foreign ministers traded telegrams in quiet rooms, yet everyday objects expose how widely war readiness reached: Bismarck’s 1871 victory medal celebrated humiliation inside France, 1890 East African coinage and nursery Dreadnought toys normalised global rivalry, Austro-Hungarian Bosnia stamps stamped imperial rule onto Balkan valleys, and one unguarded touring car triggered General Mobilisation placards across every town.',
    },
    exhibits: [
      {
        id: 'gw1_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Gottfried Drentwett Victory & Unity Medal',
        date: '1871',
        lessonLink: 'Enquiry 1 · German Unification (1871)',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/great_war/museum/gw1_museum_1871_unity_medal.jpg',
        archive: 'Musée Carnavalet / Paris Musées (ND5106, CC0)',
        mysteryClues: [
          { label: 'Material', value: 'Heavy silvered-bronze commemorative medallion, struck 1871' },
          { label: 'Symbol', value: 'Armoured female figure in chainmail clutching a sword above a fallen enemy eagle banner' },
          { label: 'Inscription', value: 'German verse boasting: “The foe was beaten down, the Frankish eagle sank”' },
        ],
        mysteryPrompt:
          'Why did German engravers mint bronze and silver pocket medals trampling defeated enemy banners in 1871—and what mood did that spread across Europe?',
        hypotheses: [
          {
            id: 'a',
            text: 'A 1914 British Red Cross badge gifted to Belgian refugees',
            isMatch: false,
            note: 'Look at the German verse around the rim praising victory over “der Franken” and the armoured figure of Germania trampling a fallen eagle flag—this belongs to 1871.',
          },
          {
            id: 'b',
            text: 'A silver trade token from Prussia’s 1834 customs union fair',
            isMatch: false,
            note: 'Notice the drawn sword, coat of chainmail, and captured rifle beneath her boot—this celebrates battlefield conquest in 1871, not customs tariffs.',
          },
          {
            id: 'c',
            text: 'A German medal celebrating 1871 victory over France and unity',
            isMatch: true,
            note: 'Spot on — struck by Gottfried Drentwett in 1871, this medal glorified defeating France (“der Franken Aar”) and turning Prussia into an empire, while bitter French souvenirs mourned lost Alsace-Lorraine.',
          },
        ],
        placard:
          'Struck in 1871 by engraver Gottfried Drentwett and preserved today at the Musée Carnavalet in Paris (ND5106), this commemorative medallion depicts Germania armoured in chainmail standing triumphantly over fallen French imperial flags and weapons while verse celebrates Prussia’s victory.',
        revealHeading: 'What Peace Treaties Miss',
        revealsWhatChroniclesMiss:
          'History books quote five billion gold francs and treaty clauses, yet pocket medals prove victory and humiliation were carried straight into everyday homes on both sides of the Rhine.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A celebratory German medal shows wartime pride in 1871, not whether Chancellor Bismarck quietly feared a future two-front war against France and Russia.',
        whyItMatters:
          'Shows how 1871 unification forged deep national pride in Germany alongside bitter French longing for payback.',
      },
      {
        id: 'gw1_02',
        tier: 2,
        lessonIndex: 1,
        name: 'German East Africa Silver Rupie Coin (Wilhelm II)',
        date: '1890',
        lessonLink: 'Enquiry 2 · Weltpolitik & Empire',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/great_war/museum/gw1_museum_german_east_africa_coin.jpg',
        archive: 'Historical Numismatic Archive (1890 German East Africa Issue, CC0)',
        mysteryClues: [
          { label: 'Metal & Size', value: 'Milled silver trade coin struck in 1890 for an African colony' },
          { label: 'Portrait', value: 'Young ruler wearing a steel helmet crowned by a wide-winged imperial eagle' },
          { label: 'Latin Text', value: '“GUILELMUS II IMPERATOR” stamped sharply around the rim' },
        ],
        mysteryPrompt:
          'In the exact year Bismarck lost office (1890), Berlin minted this silver coin for African ports. Why put the young Kaiser in a military eagle helmet on colonial pocket money?',
        hypotheses: [
          {
            id: 'a',
            text: 'An Austro-Hungarian medal marking the 1908 Bosnian takeover',
            isMatch: false,
            note: 'Check the Latin inscription: “GUILELMUS II IMPERATOR” names Germany’s Kaiser Wilhelm II, not Austria’s Emperor Franz Joseph.',
          },
          {
            id: 'b',
            text: 'A colonial silver rupie advertising Wilhelm II’s Weltpolitik',
            isMatch: true,
            note: 'Spot on — struck in 1890, the first year of Wilhelm II’s personal “Weltpolitik”, German East Africa’s silver rupies projected imperial German prestige directly into African trade.',
          },
          {
            id: 'c',
            text: 'A copper souvenir token from London’s 1851 Great Exhibition',
            isMatch: false,
            note: 'That bearded young emperor in a spiked eagle helmet is Wilhelm II, who took over German policy in 1888–1890 and chased an overseas “place in the sun”.',
          },
        ],
        placard:
          'Struck in silver in 1890 for the German East Africa Company, this coin pairs traditional rupee currency values with a bold military portrait of twenty-nine-year-old Kaiser Wilhelm II wearing his eagle-crested Gardes du Corps helmet—marking the shift from Bismarck’s European caution to global colonial ambition.',
        revealHeading: 'What Berlin Maps Miss',
        revealsWhatChroniclesMiss:
          'Colour lines on classroom maps look bloodless, yet German silver coinage reveals how European rulers stamped armed authority onto daily wages and markets across Africa.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Imperial coins show how Berlin wished to appear overseas, yet they leave out fierce African resistance by leaders like Samuel Maharero and everyday colonised workers.',
        whyItMatters:
          'Links Wilhelm II’s dismissal of Bismarck in 1890 directly to overseas colonial competition and imperial rivalry.',
      },
      {
        id: 'gw1_03',
        tier: 3,
        lessonIndex: 2,
        name: 'Edwardian Painted Wooden “Dreadnaught” Toy Battleship',
        date: 'c. 1906–1913',
        lessonLink: 'Enquiry 3 · The Naval Arms Race',
        accreditationCue: 'Complete Enquiry 3 Quick Check (60%+) or Gap Fill',
        image: 'images/great_war/museum/gw1_museum_dreadnought_toy.jpg',
        archive: 'Museum of Childhood, Edinburgh (Photo: Kim Traynor, CC BY-SA 3.0)',
        mysteryClues: [
          { label: 'Materials', value: 'Grey-painted wooden blocks fitted with gun turrets, three funnels, and miniature artillery' },
          { label: 'Original Box', value: 'Labelled “DREADNAUGHT BATTLESHIP BUILDER” beside a drawing of a kneeling child' },
          { label: 'Setting', value: 'Preserved in a Scottish children’s museum—not a naval dockyard' },
        ],
        mysteryPrompt:
          'No sailor ever fired this wooden ship at sea—it sat on a child’s bedroom carpet! How does a nursery toy help explain the 1906–1909 naval race?',
        hypotheses: [
          {
            id: 'a',
            text: 'Proof warship rivalry swept into ordinary Edwardian playrooms',
            isMatch: true,
            note: 'Spot on — launched in 1906, all-big-gun “Dreadnought” warships sparked such public craze across Britain and America that toymakers sold wooden turret-building sets for children.',
          },
          {
            id: 'b',
            text: 'An Admiralty scale hull Admiral Fisher used for dockyard tests',
            isMatch: false,
            note: 'Read the painted cardboard lid behind the hull: “DREADNAUGHT BATTLESHIP BUILDER” shows a kneeling schoolboy playing with blocks on a living-room rug.',
          },
          {
            id: 'c',
            text: 'A German Reichstag model Tirpitz used for his 1898 Navy Law',
            isMatch: false,
            note: 'Tirpitz used pre-dreadnought cruiser models in 1898—all-big-gun “Dreadnought” toys only swept shops after Britain launched HMS Dreadnought in 1906.',
          },
        ],
        placard:
          'Displayed at the Museum of Childhood in Edinburgh, this pre-1914 wooden construction set lets children assemble modular grey hulls, spinning gun turrets, and tall funnels from box illustrations—showing how warship rivalry seeped far beyond admirals into Edwardian nurseries and shops.',
        revealHeading: 'What Parliamentary Votes Miss',
        revealsWhatChroniclesMiss:
          'Admiralty ledgers count tonnes of steel and pounds spent, whereas children’s warship toys show naval panic became popular culture long before crowds shouted “We want eight!”',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A surviving toy reveals enthusiasm on nursery carpets, not the bitter diplomatic deadlock behind closed doors during the 1912 Haldane Mission.',
        whyItMatters:
          'Proves the Anglo-German battleship race reshaped public imagination across ordinary households after 1906.',
      },
      {
        id: 'gw1_04',
        tier: 4,
        lessonIndex: 3,
        name: 'Austro-Hungarian “Bosnien-Herzegowina” 30-Heller Stamp',
        date: '1906',
        lessonLink: 'Enquiry 4 · Alliances & Balkan Powder Keg',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/great_war/museum/gw1_museum_bosnia_1906_stamp.jpg',
        archive: 'Balkan Philatelic Archive (Imperial Military Post Issue 1906, Public Domain)',
        mysteryClues: [
          { label: 'Header Text', value: 'Printed in German spelling (“BOSNIEN-HERZEGOWINA”) rather than local Serbian Cyrillic' },
          { label: 'Scene', value: 'Engraved mountain pass showing a pack-horse and guide wearing a fez' },
          { label: 'Currency', value: 'Value marked as “30” Austro-Hungarian heller with postmark cancellation' },
        ],
        mysteryPrompt:
          'Before Vienna formally seized Bosnia in October 1908, imperial mail in Balkan towns already used this green 30-heller stamp. Why did stamps printed in German language anger South Slavs?',
        hypotheses: [
          {
            id: 'a',
            text: 'An Austrian stamp proving Vienna taxed Bosnia before 1908',
            isMatch: true,
            note: 'Spot on — Austria-Hungary had occupied Bosnia since 1878, stamping German titles and imperial currency onto daily letters, then shocked Serbia and Russia by annexing it outright in October 1908.',
          },
          {
            id: 'b',
            text: 'An Ottoman tax stamp minted after Serbia’s 1913 Balkan victory',
            isMatch: false,
            note: 'Notice the German spelling “BOSNIEN-HERZEGOWINA” and 30-heller Austrian currency—Vienna, not Ottoman Constantinople or Belgrade, issued this stamp.',
          },
          {
            id: 'c',
            text: 'A Russian railway parcel label aiding Pan-Slav volunteers',
            isMatch: false,
            note: 'Russian stamps used Cyrillic lettering and roubles; Austro-Hungarian postal administrators stuck this green heller stamp on Bosnian mail.',
          },
        ],
        placard:
          'Issued by Austria-Hungary’s military administration in 1906, this engraved 30-heller stamp carries the German spelling “BOSNIEN-HERZEGOWINA” above a local mountain caravan. Two years later, Vienna ended temporary occupation by formally annexing the province in October 1908.',
        revealHeading: 'What Grand Alliance Maps Miss',
        revealsWhatChroniclesMiss:
          'Coloured alliance diagrams make empires look solid, whereas an everyday postal stamp reveals German-speaking Vienna ruling Slavic towns where Serbian nationalists longed to break free.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A postal stamp cannot show how angrily Russian ministers felt humiliated by Germany’s 1908 threat—or how Serbia’s 1912–13 victories scared Vienna.',
        whyItMatters:
          'Brings the contested Balkan “powder keg” right down to an ordinary envelope sealed before the 1908 Bosnian Crisis.',
      },
      {
        id: 'gw1_05',
        tier: 5,
        lessonIndex: 4,
        name: 'Open-Top Gräf & Stift Double Phaeton Touring Car',
        date: 'Built 1910 · Preserved 1914',
        lessonLink: 'Enquiry 5 · Sarajevo & July Crisis',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/great_war/museum/gw1_museum_sarajevo_car_hgm.jpg',
        archive: 'Heeresgeschichtliches Museum, Vienna (Photo: Hubertl, CC BY-SA 4.0)',
        mysteryClues: [
          { label: 'Vehicle', value: 'Dark-green open-top Austrian luxury touring car with fold-down leather hood' },
          { label: 'Preservation', value: 'Roped off inside Vienna’s main military museum beside an old street photograph' },
          { label: 'Clue', value: 'Exposed open seating—no roof armour or bullet-proof glass—with a wrong turn built into its fame' },
        ],
        mysteryPrompt:
          'Thousands of rich pre-1914 nobles rode in open touring cars, yet Vienna preserves this single green vehicle behind red museum ropes. What disaster unfolded beside its running board?',
        hypotheses: [
          {
            id: 'a',
            text: 'Kaiser Wilhelm II’s parade car used outside Versailles in 1871',
            isMatch: false,
            note: 'Motorcars like this four-cylinder 1910 Gräf & Stift Double Phaeton did not exist in 1871; it belongs to Sarajevo on 28 June 1914.',
          },
          {
            id: 'b',
            text: 'A British Red Cross ambulance shipped to Belgium in August 1914',
            isMatch: false,
            note: 'Notice the luxury leather seats, brass lamps, and Austrian Vienna museum display—this aristocratic passenger car sparked the July Crisis itself.',
          },
          {
            id: 'c',
            text: 'The open touring car in which Franz Ferdinand was shot dead',
            isMatch: true,
            note: 'Spot on — when their driver accidentally turned onto Franz Josef Street and stopped outside Schiller’s café, nineteen-year-old Gavrilo Princip stepped beside this open Gräf & Stift car and fired two fatal shots.',
          },
        ],
        placard:
          'Preserved inside the Museum of Military History (Heeresgeschichtliches Museum) in Vienna, this 1910 Gräf & Stift Double Phaeton carried Archduke Franz Ferdinand and Duchess Sophie through Sarajevo on Sunday 28 June 1914. After surviving an earlier bomb, their chauffeur stalled near Schiller’s delicatessen—allowing Gavrilo Princip to strike at point-blank range.',
        revealHeading: 'What Mobilisation Timetables Miss',
        revealsWhatChroniclesMiss:
          'Clean causal flowcharts make war seem pre-programmed, yet seeing this unarmoured open car beside museum cobblestones reminds us how tiny street accidents and wrong turns altered history.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Preserved coachwork marks the 28 June spark, yet it cannot explain why Germany’s 5 July “blank cheque” and Austria’s ultimatum turned a murder into continental war.',
        whyItMatters:
          'Connects one street corner mistake in Bosnia directly to the five-week July Crisis that shattered European peace.',
      },
      {
        id: 'gw1_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 5,
        name: '“Ordre de Mobilisation Générale” Public Street Placard',
        date: 'Sunday, 2 August 1914',
        lessonLink: 'Enquiry 5 · Railway Timetables & War',
        accreditationCue: 'Unit Finale Synthesis Mystery',
        image: 'images/great_war/museum/gw1_museum_mobilisation_order_1914.jpg',
        archive: 'Bibliothèque nationale de France, Paris (Gallica btv1b9017865v, Public Domain)',
        mysteryClues: [
          { label: 'Headline', value: '“ARMÉE DE TERRE ET ARMÉE DE MER — ORDRE DE MOBILISATION GÉNÉRALE”' },
          { label: 'Inked Date', value: 'Blank space completed by hand: “Dimanche deux Août 1914” beneath crossed flags' },
          { label: 'Scope', value: 'Orders ALL men across mainland towns and overseas colonies to obey railway booklet timetables' },
        ],
        mysteryPrompt:
          'Printed ready in peacetime with blank spaces left just for the date, officials pasted this sheet outside village halls as bells tolled in early August 1914. Which earlier enquiries on pp. 2–13 explain why reserve soldiers and colonial units knew at once how to report?',
        hypotheses: [
          {
            id: 'a',
            text: 'An 1871 surrender notice collecting Bismarck’s war indemnity',
            isMatch: false,
            note: 'Read the handwritten date carefully: “Dimanche deux Août 1914” — Sunday 2 August 1914, calling up land, sea, and colonial forces across France.',
          },
          {
            id: 'b',
            text: 'A pre-printed call-up sheet proving mass war plans stood ready',
            isMatch: true,
            note: 'Genius deduction — notice two haunting details: the poster was pre-printed waiting for a handwritten date (“Dimanche deux Août 1914”), and it summons both metropolitan reserves (built since 1871 revanche) and “TROUPES COLONIALES” across Europe’s alliance web.',
          },
          {
            id: 'c',
            text: 'A 1909 British Navy League flyer demanding eight dreadnoughts',
            isMatch: false,
            note: 'Crossed French tricolours, the “Président de la République”, and “FASCICULE DE MOBILISATION” show France’s national mobilisation decree on 2 August 1914.',
          },
        ],
        placard:
          'Preserved in the Bibliothèque nationale de France (btv1b9017865v), France’s General Mobilisation Order was pre-printed by the state press in peacetime with only a blank line left for the date: filled in as “Sunday, 2 August 1914”. Within forty-eight hours, German forces crossed neutral Belgium under the Schlieffen Plan and Britain entered war on 4 August 1914.',
        revealHeading: 'What Diplomacy Telegrams Miss',
        revealsWhatChroniclesMiss:
          'Peace-talk telegrams make August 1914 look sudden—yet pre-printed mobilisation posters with blank date lines prove generals had wired conscription trains, colonial troops, and alliances long before Sarajevo.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A French call-up poster shows military readiness in Paris, not why Germany’s 4 August breach of Belgium’s neutrality pushed Britain’s Parliament into war.',
        whyItMatters:
          'Binds long-term French conscription, overseas empires, alliance pledges, and July 1914 railway timetables onto one unforgettable sheet of paper.',
      },
    ],
  },

  great_war_part2: {

    "unitId": "great_war_part2",

    "title": "The Unexpected Museum: Six Pocket Objects From Total War",

    "subtitle": "Examine six everyday physical objects—never shown in your lesson spreads—to test whether 1914–1919 was shaped mainly by generals and diplomats or by ordinary people’s endurance.",

    "era": "1914–1919",

    "keyStage": "KS3",

    "curatorDebate": {

      "title": "Settle the Historian’s Debate: Who Shaped 1914–1919—High Command or Ordinary People?",

      "prompt": "Using everyday physical objects across this unit rather than battle maps and treaties alone, pair one object for each claim below—then write your Curator’s Plaque.",

      "writtenRecordsTerm": "official war dispatches and treaties",

      "claimA": {

        "label": "Claim A · State Power, Generals & Industrial War (1914–1919)",

        "text": "Governments, army headquarters, and wartime ministries directed millions—turning whistles into infantry waves, factories into shell mills, and Versailles into an imposed peace."

      },

      "claimB": {

        "label": "Claim B · Soldiers, Workers & Communities (1914–1919)",

        "text": "Volunteers, Dominion and colonial families, home-front workers, wounded veterans, and cash-starved towns endured—and questioned—every sacrifice in trenches, factories, and post-war streets."

      },

      "synthesis": "Whitehall telegrams and Versailles’ 440 articles highlight statesmen drawing borders, yet six everyday artefacts reveal how deeply industrial war gripped private life: Princess Mary’s 1914 brass gift tin reached mud trenches when “over by Christmas” collapsed, a verdigris-stained officer’s whistle recalls 7:30 a.m. Somme waves facing machine guns, a Melbourne slouch-hat medallion honoured distant ANZAC losses, an “On War Service 1915” badge shielded vital workers from street shaming, a 1919 Rhineland note exposed Germany’s cash-starved peace, and a Silver War Badge defended discharged survivors in civilian coats."

    },

    "exhibits": [

      {

        "id": "gw2_01",

        "tier": 1,

        "lessonIndex": 0,

        "name": "Princess Mary’s 1914 Christmas Brass Gift Tin",

        "date": "December 1914",

        "lessonLink": "Enquiry 1 · 1914 & The Rush to the Colours",

        "accreditationCue": "Complete Enquiry 1 Quick Check (60%+) or Gap Fill",

        "image": "images/great_war_part2/museum/gw2_museum_01_princess_mary_tin_1914.jpg",

        "archive": "Auckland War Memorial Museum (CC BY 4.0)",

        "mysteryClues": [

          {

            "label": "Portrait",

            "value": "Embossed brass box lid framing Princess Mary inside a laurel wreath and twin “M” monograms"

          },

          {

            "label": "Allies",

            "value": "Corner and side roundels stamped “BELGIUM”, “FRANCE”, “RUSSIA”, “JAPAN”, “SERVIA”, and “MONTE NEGRO”"

          },

          {

            "label": "Inscriptions",

            "value": "Top scroll reads “IMPERIUM BRITANNICUM”; lower banner reads “CHRISTMAS 1914” between warship bows"

          }

        ],

        "mysteryPrompt": "Why did Britain’s royal family ship over 426,000 embossed brass gift boxes—stamped “BELGIUM” and “CHRISTMAS 1914”—to troops just four months after war began?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Soldiers bought fancy brass cases to store private wedding rings",

            "isMatch": false,

            "note": "Check the embossed date “CHRISTMAS 1914” and “IMPERIUM BRITANNICUM”—the Princess Mary Fund mailed these tins free to troops on active service."

          },

          {

            "id": "b",

            "text": "Troops were still fighting at Christmas so gifts rallied morale",

            "isMatch": true,

            "note": "Spot on — 1914 volunteers thought war would end by Christmas; instead, over 426,000 British and Empire troops spent winter in the field, where gifts reminded them of Belgium and home."

          },

          {

            "id": "c",

            "text": "Belgian silversmiths mailed empty tins as neutral peace trophies",

            "isMatch": false,

            "note": "These British-made brass boxes arrived filled with tobacco, sweets, or spices—celebrating the Allied coalition fighting after Belgium’s invasion."

          }

        ],

        "placard": "Funded by a public appeal launched by seventeen-year-old Princess Mary in October 1914, this hinged brass box belonged to New Zealand engineer Corporal Sydney Webb. Over 426,000 tins reached British, Indian, and Dominion volunteers serving at Christmas 1914, stuffed with cigarettes, chocolates, or spices and stamped with the Allied nations—starting with Belgium in the top-left corner.",

        "revealHeading": "What Recruitment Posters Miss",

        "revealsWhatChroniclesMiss": "August 1914 posters promised a swift adventure “over by Christmas”, whereas a worn winter brass box reveals Britain’s volunteers already dug into mud by December.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A royal keepsake tin celebrates imperial solidarity—not the grim poverty, factory drudgery, or White Feather pressure that first drove many youths to enlist.",

        "whyItMatters": "Marks the exact moment 1914’s cheerful rush to the colours hardened into a long, winter-bound world war."

      },

      {

        "id": "gw2_02",

        "tier": 2,

        "lessonIndex": 1,

        "name": "Acme “Rose” Nickel-Plated Brass Trench Whistle",

        "date": "1914–1918",

        "lessonLink": "Enquiry 2 · Trench Warfare & The Somme",

        "accreditationCue": "Complete Enquiry 2 Quick Check (60%+) or Gap Fill",

        "image": "images/great_war_part2/museum/gw2_museum_02_acme_trench_whistle.jpg",

        "archive": "Auckland War Memorial Museum (CC BY 4.0)",

        "mysteryClues": [

          {

            "label": "Metalwork",

            "value": "52 mm cylindrical whistle showing green verdigris corrosion and golden brass beneath worn plating"

          },

          {

            "label": "Markings",

            "value": "Embossed rose on the circular drum beside stamped design number “576579” and worn letters on the mouthpiece"

          },

          {

            "label": "Fittings",

            "value": "Heavy split ring on a cast rear loop, plus an open sound slot along the top of the drum"

          }

        ],

        "mysteryPrompt": "Look at the verdigris and brass showing through this trench whistle. Why did frontline officers blow piercing pea-whistles instead of shouting orders on 1 July 1916?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Gas masks muffled bugles, so platoon sergeants played brass flutes",

            "isMatch": false,

            "note": "This tiny 52 mm “Acme” pea-whistle produced a single shrill blast to signal troops over the parapet—not musical bugle tunes."

          },

          {

            "id": "b",

            "text": "Generals banned spoken commands to fool nearby enemy radio posts",

            "isMatch": false,

            "note": "Wireless radios barely worked in 1916 frontline trenches; shrill whistles carried above deafening shellfire when voices failed."

          },

          {

            "id": "c",

            "text": "Artillery thunder drowned voices, so whistles signalled attacks",

            "isMatch": true,

            "note": "Spot on — after 1.5 million British shells pounded the Somme, deafening gunfire drowned out shouts, so whistles ordered waves over the top at 7:30 a.m."

          }

        ],

        "placard": "Made in Birmingham by J. Hudson & Co. and stamped “THE ACME • REGD • ROSE” with design number “576579”, this nickel-plated brass pea-whistle belonged to Second Lieutenant Daniel Patrick Reardon of the New Zealand Field Artillery. Its green copper verdigris and worn plating recall damp frontline conditions where officers’ shrill whistles launched infantry out of chalk trenches—only to be drowned out once enemy Maxim guns opened fire.",

        "revealHeading": "What Battle Maps Miss",

        "revealsWhatChroniclesMiss": "Neat Somme arrows look coordinated on paper, yet a mud-pitted whistle shows how fragile frontline command became without portable radios or tank-infantry links.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A single trench whistle captures how attacks began in 1916—not how later creeping barrages, smoke screens, and platoon tactics finally broke stalemate in 1918.",

        "whyItMatters": "Brings the terrifying 7:30 a.m. signal of 1 July 1916 straight into the palm of a student’s hand."

      },

      {

        "id": "gw2_03",

        "tier": 3,

        "lessonIndex": 2,

        "name": "1918 “Honor to the A.I.F.” Anzac Day Medallion",

        "date": "April 1918",

        "lessonLink": "Enquiry 3 · Global Empire & Forgotten Fronts",

        "accreditationCue": "Complete Enquiry 3 Quick Check (60%+) or Gap Fill",

        "image": "images/great_war_part2/museum/gw2_museum_03_anzac_aif_medal_1918.jpg",

        "archive": "Auckland War Memorial Museum (CC BY 4.0)",

        "mysteryClues": [

          {

            "label": "Portrait",

            "value": "Silvered 26 mm medal showing a soldier in a wide-brimmed slouch hat pinned with the Rising Sun badge"

          },

          {

            "label": "Legend",

            "value": "Bold rim lettering reads “HONOR TO THE A.I.F.” above tiny maker’s mark “S & S” at lower left"

          },

          {

            "label": "Mounting",

            "value": "26 mm tarnished silvered disc with a fixed top suspension ring for hanging on a ribbon or pin"

          }

        ],

        "mysteryPrompt": "Read “HONOR TO THE A.I.F.” around the slouch-hat soldier. Why were medallions like this sold in Victoria in 1918—thousands of miles from Europe?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Gallipoli forged ANZAC pride and raised funds for wounded troops",

            "isMatch": true,

            "note": "Spot on — though Gallipoli ended in evacuation, 25 April (“Anzac Day”) bound Australian identity to sacrifice across Gallipoli, France, and Palestine."

          },

          {

            "id": "b",

            "text": "British tax collectors fined colonial citizens who skipped drills",

            "isMatch": false,

            "note": "Look at the inscription “HONOR TO THE A.I.F.”—Australians bought this charity medallion voluntarily to support wounded Red Cross soldiers."

          },

          {

            "id": "c",

            "text": "Melbourne factories minted uniform buttons for French infantry",

            "isMatch": false,

            "note": "Note the suspension loop at the top and upturned Australian slouch hat—this was a commemorative pendant for Australian civilians, not French uniform kit."

          }

        ],

        "placard": "Struck by Stokes & Sons of Melbourne in 1918 and sold through Victorian schools for the Australian Red Cross, this silvered pendant pairs the Australian Imperial Force’s upturned slouch hat and Rising Sun badge with the opposite side’s slogan “ANZAC DAY. 1918. GALLIPOLI – FRANCE – PALESTINE”. It shows how a bloody 1915 defeat turned into a fierce new Dominion national identity.",

        "revealHeading": "What Whitehall Totals Miss",

        "revealsWhatChroniclesMiss": "Whitehall counted four million imperial personnel in columns, yet a school fundraising pendant shows ordinary families ten thousand miles away grieving and paying for distant battles.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "An A.I.F. tribute medal spotlights white Dominion troops—leaving out over 1.3 million Indian volunteers, 15,600 Black Caribbean soldiers, one million African porters, and Ottoman defenders.",

        "whyItMatters": "Reveals both the pride Gallipoli forged across Oceania and whose imperial sacrifices went unminted after 1918."

      },

      {

        "id": "gw2_04",

        "tier": 4,

        "lessonIndex": 3,

        "name": "Ministry of Munitions “On War Service 1915” Brass Badge",

        "date": "1915",

        "lessonLink": "Enquiry 4 · Home Front & Women’s Total War",

        "accreditationCue": "Complete Enquiry 4 Quick Check (60%+) or Gap Fill",

        "image": "images/great_war_part2/museum/gw2_museum_04_on_war_service_badge_1915.jpg",

        "archive": "Europeana 1914–1918 Sheffield Archive (CC BY-SA 3.0)",

        "mysteryClues": [

          {

            "label": "Inscriptions",

            "value": "Oval brass lapel badge topped by the Royal Crown reading “ON WAR SERVICE” above “1915”"

          },

          {

            "label": "Emblem",

            "value": "Central shield displays three stacked field cannons beneath three cannonballs (Board of Ordnance arms)"

          },

          {

            "label": "Fastening",

            "value": "Open-cut brass oval revealing a curved rear buttonhole clasp behind the central shield"

          }

        ],

        "mysteryPrompt": "Notice the three cannons and “ON WAR SERVICE 1915” stamped on this brass lapel badge. Why did civilian steelworkers and munitions staff need official badges to walk British streets?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Union bosses fined night-shift machinists who forgot metal passes",

            "isMatch": false,

            "note": "Look at the Royal Crown at the top—this was a state Ministry of Munitions badge for public street wear, not a private factory timecard."

          },

          {

            "id": "b",

            "text": "Essential factory workers needed proof against White Feather shame",

            "isMatch": true,

            "note": "Spot on — after the May 1915 Shell Crisis, skilled steelworkers and munitionettes stayed in Britain’s war plants, wearing brass badges to fend off accusations of shirking."

          },

          {

            "id": "c",

            "text": "Parliament ordered every shopkeeper to wear army artillery crests",

            "isMatch": false,

            "note": "Shopkeepers did not wear Ordnance cannon shields; only certified workers in munitions, steelworks, and vital war industries qualified."

          }

        ],

        "placard": "Issued during the 1915 Shell Crisis—first by the War Office and then under David Lloyd George’s new Ministry of Munitions—numbered brass “ON WAR SERVICE 1915” badges carried the Board of Ordnance’s three cannons. Saved by the family of Sheffield steelworker Alfred (who held reserved status before later enlisting with his mates), such badges shielded vital home-front specialists from White Feather insults while nearly a million women munitionettes joined the filling sheds.",

        "revealHeading": "What DORA Laws Miss",

        "revealsWhatChroniclesMiss": "Parliamentary Acts sound purely top-down, whereas a street lapel badge reveals intense neighbourly suspicion—forcing total-war factory workers to prove their loyalty in public.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A reserved steelworker’s 1915 badge cannot show the toxic TNT yellow skin suffered by women “Canary Girls” or the prison cells of 1916 Conscientious Objectors.",

        "whyItMatters": "Links the 1915 Shell Crisis on the Western Front directly to daily social tension on British high streets."

      },

      {

        "id": "gw2_05",

        "tier": 5,

        "lessonIndex": 4,

        "name": "Kreis Wittlich 50-Pfennig “Notgeld” Emergency Note",

        "date": "15 September 1919",

        "lessonLink": "Enquiry 5 · Versailles & The Flawed Peace",

        "accreditationCue": "Complete Enquiry 5 Quick Check (60%+) or Gap Fill",

        "image": "images/great_war_part2/museum/gw2_museum_05_wittlich_notgeld_1919.jpg",

        "archive": "Kreis Wittlich Municipal Notgeld Archive (Public Domain)",

        "mysteryClues": [

          {

            "label": "Issue Date",

            "value": "Front dated “Wittlich, den 15. Sept. 1919.” in blackletter with red serial “C 003967” at top"

          },

          {

            "label": "Authority",

            "value": "Issued locally by “Der Kreisausschuß” (district council) of “KREIS WITTLICH” beside a crowned twin-key crest"

          },

          {

            "label": "Back Scene",

            "value": "Manderscheid castle ruins and grape borders above verse citing “die geldarme Zeit” (“this money-poor time”)"

          }

        ],

        "mysteryPrompt": "Dated “15. Sept. 1919”, this Rhineland paper note points to a “money-poor time”. Why did German towns print their own local emergency cash three months after Versailles?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Blockade, war debt, and treaty strain starved towns of state cash",

            "isMatch": true,

            "note": "Spot on — years of British blockade, war debt, and Versailles’ loss of coal, territory, and reparations strained German coins, forcing towns to issue local “Notgeld” vouchers."

          },

          {

            "id": "b",

            "text": "Allied tourists traded silver coins for Rhineland wine vouchers",

            "isMatch": false,

            "note": "Check the legal notice: Kreis Wittlich’s treasury promised to honour this 50-Pfennig voucher locally because official Reichsbank small change had vanished."

          },

          {

            "id": "c",

            "text": "Weimar ministers banned Reichsbank coins across Rhineland railways",

            "isMatch": false,

            "note": "Weimar never banned its own money—Germans hoarded silver and copper coins amid economic collapse, leaving local councils no choice but to print paper substitutes."

          }

        ],

        "placard": "Printed on 15 September 1919—barely eleven weeks after German delegates signed the Treaty of Versailles—this 50-Pfennig “Notgeld” (emergency money) circulated in Kreis Wittlich inside the Allied-occupied Rhineland. Even its engraved back verse pointed wryly to “this money-poor time”, echoing John Maynard Keynes’s warning that crippling Central Europe’s economy would destabilise the fragile Weimar Republic.",

        "revealHeading": "What Versailles Clauses Miss",

        "revealsWhatChroniclesMiss": "Printed treaty articles list billions in gold marks, whereas a 50-Pfennig town voucher exposes the everyday cash shortage and fragile trust hitting ordinary German shops in 1919.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "Local Rhineland emergency notes show post-war economic stress—not why nationalist politicians falsely blamed democrats with the “stab-in-the-back” myth or why America rejected the League.",

        "whyItMatters": "Makes Keynes’s 1919 warning of a “Carthaginian peace” tangible inside an ordinary German pocket."

      },

      {

        "id": "gw2_06",

        "tier": 6,

        "lessonIndex": null,

        "isSynthesisExhibit": true,

        "name": "1914–1918 Silver War Badge (“Services Rendered”)",

        "date": "1916–1920",

        "lessonLink": "Unit Synthesis · Human Cost & Aftermath",

        "accreditationCue": "Settle the Curator’s Debate below or finish a unit retrieval round",

        "image": "images/great_war_part2/museum/gw2_museum_06_silver_war_badge.jpg",

        "archive": "Auckland War Memorial Museum (CC BY 4.0)",

        "mysteryClues": [

          {

            "label": "Inscription",

            "value": "Circular silver brooch reading “FOR KING AND EMPIRE” above “SERVICES RENDERED” around the rim"

          },

          {

            "label": "Centre Motif",

            "value": "Pierced royal cypher “GRI” (Georgius Rex Imperator) topped by the Imperial Crown"

          },

          {

            "label": "Fastening",

            "value": "30 mm pierced open-work frame showing a horizontal brooch pin bar across the rear"

          }

        ],

        "mysteryPrompt": "Engraved “FOR KING AND EMPIRE” and “SERVICES RENDERED”, this silver pin was worn only on civilian jackets—never military tunics. Why does it tie together trenches, Empire, and Home Front?",

        "hypotheses": [

          {

            "id": "a",

            "text": "Munitions managers gave silver pins to obedient shift foremen",

            "isMatch": false,

            "note": "Munitions workers received brass “On War Service” badges—this War Office sterling silver badge (numbered “NZ7138” on its back) went strictly to discharged soldiers and nurses."

          },

          {

            "id": "b",

            "text": "Admiralty clerks sold souvenir brooches to fund new dreadnoughts",

            "isMatch": false,

            "note": "No civilian could buy a Silver War Badge; each numbered disc came with a signed Card of Authority proving honourable medical discharge."

          },

          {

            "id": "c",

            "text": "Wounded imperial troops proved honourable service out of uniform",

            "isMatch": true,

            "note": "Spot on — over 1.15 million Silver War Badges let maimed or shell-shocked British and Empire survivors walk home-front streets without being handed White Feathers."

          }

        ],

        "placard": "Issued from September 1916 onwards—and stamped on the back “NZ7138” for a discharged New Zealand soldier—the sterling Silver War Badge was strictly banned from military tunics. Wounded, gassed, or shell-shocked survivors pinned it onto civilian lapels across Britain and the Empire to prove they had already bled in France, Gallipoli, or Flanders, warding off hostile stares and White Feathers after returning home.",

        "revealHeading": "What Casualty Figures Miss",

        "revealsWhatChroniclesMiss": "Textbook tables separate dead from wounded, whereas a civilian silver brooch proves how trench trauma, imperial reach, White Feather stigma, and broken post-war lives collided on city streets.",

        "limitHeading": "What This Object Can’t Prove",

        "evidenceLimit": "A silver imperial discharge pin honours recognised troops—not African carriers or Chinese labourers whose post-war war graves and pensions were widely denied after 1919.",

        "whyItMatters": "Crowns the unit by showing how total war scarred survivors’ daily dignity long after 11 November 1918."

      }

    ]

  },

  interwar_ww2: {
    unitId: 'interwar_ww2',
    title: 'Interwar Dictatorships & WWII',
    era: '1919–1945',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: Who Really Decided 1919–1945—States & Machines, or Ordinary People?',
      prompt:
        'Using the six physical objects across this unit rather than official speeches alone, pair one object that supports each claim below—then write your own Curator’s Plaque.',
      writtenRecordsTerm: 'official speeches',
      claimA: {
        label: 'Claim A · States, Scientists & High Command',
        text: 'Between 1919 and 1945, history was shaped mainly from the top down—by state propaganda, cabinet decisions, scientific breakthroughs, and new weapons of war.',
      },
      claimB: {
        label: 'Claim B · Everyday Citizens, Soldiers & Witnesses',
        text: 'Ordinary workers, home-front volunteers, soldiers, separated Commonwealth families, and civilian survivors bore the real weight—and truth—of total war.',
      },
      synthesis:
        'Top-down state propaganda and scientific breakthroughs reshaped the 1930s and 1940s, from Leningrad porcelain plates to Birmingham’s copper cavity magnetron. Yet every major shift rested on everyday people: air-raid wardens drilling with wooden rattles, paratroopers signalling in Normandy darkness with penny brass clickers, families shrinking letters onto Commonwealth Airgraphs, and civilian survivors whose frozen watches bear quiet witness to August 1945.',
    },
    exhibits: [
      {
        id: 'iww2_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Soviet Agitprop Porcelain Plate (Leningrad State Porcelain Factory)',
        date: '1925',
        lessonLink: 'Enquiry 1 · Interwar Dictatorships',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/interwar_ww2/museum_01_soviet_agitprop_plate_1925.jpg',
        archive: 'British Museum, London (MLA 1990,0506.2)',
        mysteryClues: [
          { label: 'Material', value: 'Fine glazed white porcelain with gold rim and painted flowers' },
          { label: 'Centre', value: 'Bold red banner and star stamped “КИМ” (Communist Youth)' },
          { label: 'Rim', value: 'Russian slogan calling youth into the Communist Party' },
        ],
        mysteryPrompt:
          'This looks like delicate floral china made for a royal palace—yet a bold red star and party slogan are painted straight across the middle! Why did Soviet factories paint political slogans onto dinner plates in the 1920s?',
        hypotheses: [
          {
            id: 'a',
            text: 'A wartime ration token used inside 1941 Moscow soup kitchens',
            isMatch: false,
            note: 'Notice the gold rim and hand-painted flowers—this 1925 Leningrad plate was agitational porcelain (“agitfarfor”), not a metal or paper ration token.',
          },
          {
            id: 'b',
            text: 'Luxury porcelain repainted with Soviet slogans for tables',
            isMatch: true,
            note: 'Spot on — Soviet artists took stacked blank plates from the former Imperial Porcelain Factory and painted bright revolutionary slogans over them so ideology reached kitchens, canteens, and museums.',
          },
          {
            id: 'c',
            text: 'An underground anti-Stalin protest plate smuggled from Siberia',
            isMatch: false,
            note: 'Its rim openly urges youth to join the Communist Party (“Through Leninist study into the ranks of the RCP(b)”)—it was state propaganda, not underground resistance.',
          },
        ],
        placard:
          'Produced at the Leningrad State Porcelain Factory in 1925 after a design by Sergei Chekhonin, this dish repurposed old pre-revolutionary white porcelain blanks. Painted with a bright red banner bearing the Youth International emblem and a bold Cyrillic rim slogan, “agitprop porcelain” carried single-party political messages out of rallies and straight into domestic parlours and public exhibitions.',
        revealHeading: 'What Election Posters Miss',
        revealsWhatChroniclesMiss:
          'Interwar dictatorships did not stop at speeches or police decrees: they tried to reshape daily home life—even what citizens saw when setting a dining table.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A surviving museum exhibition plate cannot tell us whether ordinary families believed its slogans or simply kept it locked in a cupboard.',
        whyItMatters:
          'Shows how interwar one-party states blended everyday household objects with relentless political propaganda.',
      },
      {
        id: 'iww2_02',
        tier: 2,
        lessonIndex: 1,
        name: 'British ARP Warden’s Wooden Gas-Warning Rattle',
        date: '1938–1941',
        lessonLink: 'Enquiry 2 · Appeasement & Road to War',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/interwar_ww2/museum_02_arp_gas_rattle_iwm.jpg',
        archive: 'Imperial War Museums, London (D 3938)',
        mysteryClues: [
          { label: 'Material', value: 'Simple turned wooden handle with rotating slatted clacker' },
          { label: 'Sound', value: 'Produces a sharp, rapid cracking noise when swung overhead' },
          { label: 'Timing', value: 'Stockpiled across British towns from 1938 onwards' },
        ],
        mysteryPrompt:
          'Before the Second World War, this wooden clacker was used by excited football fans on Saturday afternoons. Why did the British government stockpile millions of them for street wardens in 1938–1939?',
        hypotheses: [
          {
            id: 'a',
            text: 'A percussion clacker issued to RAF military marching bands',
            isMatch: false,
            note: 'Look at the heavy protective rubber glove holding it in this official Ministry of Information photo—it was Civil Defence equipment, not band kit.',
          },
          {
            id: 'b',
            text: 'A mechanical Morse-code tapper built inside Bletchley Park',
            isMatch: false,
            note: 'Codebreakers used silent electrical relays and Bombes—a swinging wooden ratchet was designed to wake an entire street in seconds.',
          },
          {
            id: 'c',
            text: 'A street poison-gas alarm carried by local ARP wardens',
            isMatch: true,
            note: 'Spot on — after Mussolini used mustard gas in Abyssinia (1935) and German bombers flattened Guernica (1937), British planners feared poison-gas raids and armed wardens with loud wooden rattles.',
          },
        ],
        placard:
          'Photographed here in a warden’s gas-proof gloved hand for the Ministry of Information in 1941, this simple wooden rattle became Britain’s standard local warning for poison gas. Memories of First World War trenches, alongside newsreels of Italian mustard gas in Abyssinia and air raids on Guernica, convinced British voters and leaders in 1938 that cities faced immediate chemical devastation.',
        revealHeading: 'What Munich Headlines Miss',
        revealsWhatChroniclesMiss:
          'Appeasement was not decided in abstract Whitehall memos alone: genuine public dread of bombers and poison gas shaped every 1938 street drill and diplomatic compromise.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Because poison gas was thankfully never dropped on British cities, a surviving rattle shows what planners feared rather than how civilians actually experienced Blitz high explosives.',
        whyItMatters:
          'Captures the real civilian fear of gas and air raids driving Britain’s 1938 Munich crisis.',
      },
      {
        id: 'iww2_03',
        tier: 3,
        lessonIndex: 2,
        name: 'Randall & Boot Copper Cavity Magnetron',
        date: '1940–1941',
        lessonLink: 'Enquiry 3 · 1940 Survival & The Blitz',
        accreditationCue: 'Complete Enquiry 3 Quick Check (60%+) or Gap Fill',
        image: 'images/interwar_ww2/museum_03_cavity_magnetron_1940.jpg',
        archive: 'Thinktank Birmingham Science Museum (1972S02605.00004)',
        mysteryClues: [
          { label: 'Material', value: 'Fist-sized solid copper block drilled with eight neat round cavities' },
          { label: 'Origin', value: 'University of Birmingham physics lab, February 1940' },
          { label: 'Papers', value: 'Rests on handwritten 9.1 cm microwave wavelength notes' },
        ],
        mysteryPrompt:
          'This palm-sized disc of drilled copper looks like an ordinary piece of Victorian plumbing—yet historians call it one of the most decisive inventions of the Second World War. What did it help Allied ships and aircraft do?',
        hypotheses: [
          {
            id: 'a',
            text: 'A compact microwave emitter shrinking radar onto planes and ships',
            isMatch: true,
            note: 'Spot on — invented by John Randall and Harry Boot in Birmingham in February 1940, the cavity magnetron boosted radar power a thousandfold, hunting night bombers and later U-boats.',
          },
          {
            id: 'b',
            text: 'A heavy brass pressure valve from a Tube air-raid shelter',
            isMatch: false,
            note: 'Look at the handwritten sheets beneath it—“9.1 cm” and “wavelength due to slots”—these are physics calculations, not shelter plumbing.',
          },
          {
            id: 'c',
            text: 'A rotary cipher wheel captured from a German Enigma machine',
            isMatch: false,
            note: 'Enigma rotors were wired Bakelite wheels for letters; eight precision cavities machined into solid copper generated powerful short-wave radar beams.',
          },
        ],
        placard:
          'Developed in February 1940 by John Randall and Harry Boot at the University of Birmingham and photographed beside 1941 laboratory calculations, the cavity magnetron generated high-powered centimetre-wavelength microwaves inside a device small enough to mount in planes and destroyers. While tall Chain Home coastal masts protected the Battle of Britain, this breakthrough opened night-fighter interception and mid-Atlantic U-boat hunting.',
        revealHeading: 'What “Blitz Spirit” Posters Miss',
        revealsWhatChroniclesMiss:
          'Britain’s 1940–43 survival relied as heavily on university laboratories, precision workshops, and secret electronics as on Churchill’s speeches.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A silent copper component on a lab desk leaves out the thousands of WAAF radar plotters, aircraft mechanics, and convoy sailors who turned raw signals into survival.',
        whyItMatters:
          'Demonstrates how rapid British scientific teamwork—beginning in 1940 Birmingham—gave Allied radar a decisive edge.',
      },
      {
        id: 'iww2_04',
        tier: 4,
        lessonIndex: 3,
        name: 'Allied Paratrooper Brass “Cricket” Clicker',
        date: 'June 1944',
        lessonLink: 'Enquiry 4 · Global Turning Points',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/interwar_ww2/museum_04_dday_cricket_clicker_1944.jpg',
        archive: 'Normandy Airborne Material Collection (Operation Overlord)',
        mysteryClues: [
          { label: 'Material', value: 'Stamped brass casing with an inner spring-steel tongue' },
          { label: 'Scale', value: 'Fits neatly between a thumb and forefinger inside a uniform pocket' },
          { label: 'Sound', value: 'One sharp double “click-clack” when pressed' },
        ],
        mysteryPrompt:
          'In peacetime Birmingham, toy factories sold these tiny brass snappers for a penny to children. Why were thousands shipped urgently to Allied paratroopers hours before dropping into Normandy on the night of 5–6 June 1944?',
        hypotheses: [
          {
            id: 'a',
            text: 'A dark-night signal helping D-Day paratroopers find allies',
            isMatch: true,
            note: 'Spot on — dropped over flooded Normandy fields in pitch darkness, US 101st Airborne paratroopers clicked once and waited for two clicks back before approaching.',
          },
          {
            id: 'b',
            text: 'A miniature telegraph key bolted onto Omaha landing craft',
            isMatch: false,
            note: 'This has no electrical wires or battery—it is a mechanical thumb-snapper small enough to hold silently in one palm.',
          },
          {
            id: 'c',
            text: 'A brass clip fastening ration coupons aboard Allied troopships',
            isMatch: false,
            note: 'Notice the curved spring-steel tongue tucked inside the brass shell—pressing it snaps a sharp metallic “click-clack” heard across dark hedgerows.',
          },
        ],
        placard:
          'Originally manufactured in Birmingham by J. Hudson & Co. (Acme) as a children’s toy clicker and band cue, thousands of these miniature brass snappers were issued to US 101st Airborne paratroopers before the night drop into Normandy on 5–6 June 1944. Scattered across dark hedgerows and flooded fields behind Utah Beach, troopers clicked once in the dark—listening anxiously for two crisp clicks in reply.',
        revealHeading: 'What Campaign Arrows Miss',
        revealsWhatChroniclesMiss:
          'Textbooks show D-Day as neat sweeping arrows across the English Channel, yet on the ground in Normandy survival depended on terrified nineteen-year-olds finding one another in pitch blackness.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A single brass clicker cannot show how D-Day depended just as heavily on Soviet victories bleeding German divisions at Stalingrad and Allied escorts winning the 1943 Atlantic.',
        whyItMatters:
          'Brings the human tension of 6 June 1944 alive inside the wider story of Allied turning points.',
      },
      {
        id: 'iww2_05',
        tier: 5,
        lessonIndex: 4,
        name: 'Commonwealth “Airgraph” Microfilm Family Letter',
        date: '3 November 1943',
        lessonLink: 'Enquiry 5 · Empire & Commonwealth Forces',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/interwar_ww2/museum_05_airgraph_letter_1943.png',
        archive: 'Royal Australian Air Force / Commonwealth Postal Archive',
        mysteryClues: [
          { label: 'Header', value: 'Addressed to “F/O W. M. Wilson, c/o RAAF Base Post Office, Middle East”' },
          { label: 'Format', value: 'Single printed sheet with striped edges and censor stamp' },
          { label: 'Scale', value: 'Shrunk onto 16mm film so 1,600 letters weighed just 5 ounces' },
        ],
        mysteryPrompt:
          'Notice the striped border and tiny address box at the top of this mother’s 1943 letter to her airman son in the Middle East. Why did Commonwealth post offices photograph millions of ordinary family letters onto tiny cinema film strips?',
        hypotheses: [
          {
            id: 'a',
            text: 'A secret military invasion order sent only to generals',
            isMatch: false,
            note: 'Read Edith Wilson’s loving handwriting: “Thank you so much for the parcel... take care of yourself. With all my love.” It is ordinary family news.',
          },
          {
            id: 'b',
            text: 'Microfilmed mail saving vital ship and aircraft cargo space',
            isMatch: true,
            note: 'Spot on — launched across Britain, India, East Africa, Australia, and Egypt in 1941–1943, the Airgraph service shrunk 1,600 letters onto one 5-ounce microfilm reel before printing them back out near the front.',
          },
          {
            id: 'c',
            text: 'A London newspaper clipping printed shortly after VE Day',
            isMatch: false,
            note: 'The date reads “Nov 3rd 1943” and carries a Western Australia postmark sending news from Shenton Park straight to the Middle East.',
          },
        ],
        placard:
          'Written on 3 November 1943 by Edith Wilson in Western Australia to her son William serving with the RAAF in the Middle East, this Airgraph form was photographed onto 16mm microfilm, flown across oceans in tiny reels alongside military cargo, and enlarged back onto photographic paper near the recipient. Over 330 million Airgraphs linked soldiers from India, Kenya, Australia, Canada, and the Caribbean with home.',
        revealHeading: 'What Troop Totals Miss',
        revealsWhatChroniclesMiss:
          'Behind raw statistics of 2.5 million Indian, African, and Dominion volunteers stood millions of families anxiously exchanging parcels, worries, and love across wartime oceans.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Surviving Commonwealth family Airgraphs seldom capture the voices of Indian peasants facing the 1943 Bengal Famine or colonial soldiers barred from equal officer pay.',
        whyItMatters:
          'Illuminates both the global logistical reach of the Commonwealth war effort and the human bonds sustaining distant troops.',
      },
      {
        id: 'iww2_06',
        tier: 6,
        lessonIndex: 5,
        isSynthesisExhibit: true,
        name: 'Stopped Wristwatch Frozen at 8:15 am',
        date: '6 August 1945',
        lessonLink: 'Enquiry 6 · Pacific War & 1945 Aftermath',
        accreditationCue: 'Complete Enquiry 6 Quick Check (60%+) or Gap Fill',
        image: 'images/interwar_ww2/museum_06_hiroshima_stopped_watch_1945.jpg',
        archive: 'Hiroshima Peace Memorial Museum, Japan',
        mysteryClues: [
          { label: 'Object', value: 'Everyday leather-strapped timepiece with scorched dial' },
          { label: 'Hands', value: 'Both hands permanently halted at exactly 8:15' },
          { label: 'Date', value: 'Recovered from ruined city streets, August 1945' },
        ],
        mysteryPrompt:
          'Look gently at the cracked face and frozen hands on this ordinary wristwatch. Why do both hands sit permanently stopped at 8:15 on a morning in August 1945—and what does a personal timepiece reveal that government cables leave out?',
        hypotheses: [
          {
            id: 'a',
            text: 'A ceremonial clock presented aboard USS Missouri in 1945',
            isMatch: false,
            note: 'The scorched leather strap and blistered dial mark sudden blast heat on a street morning, not a formal naval surrender table.',
          },
          {
            id: 'b',
            text: 'A British navigator’s stopwatch timed for D-Day landings',
            isMatch: false,
            note: 'The August 1945 date and exact 8:15 halt belong to the morning of 6 August 1945 in Japan.',
          },
          {
            id: 'c',
            text: 'A watch halted by the blast at Hiroshima at 8:15 am',
            isMatch: true,
            note: 'Yes — preserved at the Hiroshima Peace Memorial Museum, this timepiece froze at the exact minute the first atomic bomb detonated overhead, bearing silent witness to tens of thousands of ordinary civilian lives caught in a single morning.',
          },
        ],
        placard:
          'Displayed in silent witness at the Hiroshima Peace Memorial Museum, this leather-strapped wristwatch stopped permanently at 8:15 am on 6 August 1945, when the first atomic bomb detonated above the city. While Potsdam summit records track Truman’s strategic calculations and superpower rivalry with Stalin, a scorched watch holds the exact second that civilian city life was shattered.',
        revealHeading: 'What Summit Transcripts Miss',
        revealsWhatChroniclesMiss:
          'Military invasion estimates and Big Three diplomacy never capture the human reality of 8:15 am on an ordinary Monday morning for schoolchildren, commuters, and families.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A frozen watch bears solemn witness to the moment of impact—yet cannot by itself settle the historical debate over Truman’s invasion estimates, Soviet entry into Manchuria, or the start of the Cold War.',
        whyItMatters:
          'Anchors the closing chapter of the Second World War and the dawn of the nuclear age in dignified human witness.',
      },
    ],
  },

  age_of_revolutions: {
    unitId: 'age_of_revolutions',
    title: 'Age of Revolutions & Votes for Women',
    era: '1789–1928',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: Were Rights Won Mainly Inside Parliaments — or Through Everyday Protest & Objects?',
      prompt:
        'Using these six everyday objects alongside official speeches, match one object supporting each claim below—then write your own Curator’s Plaque.',
      writtenRecordsTerm: 'parliamentary speeches',
      claimA: {
        label: 'Claim A · Ideas, Money & Parliamentary Laws',
        text: 'Big shifts from 1789 to 1928 depended on new state institutions—centralised finance, sweeping national reforms, and hard-won parliamentary statutes.',
      },
      claimB: {
        label: 'Claim B · Everyday Citizens, Kitchens & Street Defiance',
        text: 'Ordinary buyers, families, campaigners, and defiant protesters forced old regimes to move by turning everyday life into visible political pressure.',
      },
      synthesis:
        'Formal laws like France’s 1792 Republic and Britain’s 1918–1928 Acts changed constitutions on paper. Yet revolutions lived inside ordinary kitchens and pockets too—whether French families eating off tricolour pottery, spending paper assignats, checking decimal watches, playing suffrage parlour games, pinning Holloway prison badges, or passing defaced copper pennies from hand to hand.',
    },
    exhibits: [
      {
        id: 'aor_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Nevers Scalloped Tricolour Faience Plate',
        date: '1789–1792',
        lessonLink: 'Enquiry 1 · Fall of the Old Regime',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/age_of_revolutions/museum_01_tricolour_plate_carnavalet.jpg',
        archive: 'Musée Carnavalet, Paris (CC0)',
        mysteryClues: [
          { label: 'Shape', value: 'Scalloped tin-glazed earthenware dinner plate from Nevers' },
          { label: 'Centre', value: 'Hand-painted central cockade rosette flanked by green leaves' },
          { label: 'Use', value: 'Cheap domestic crockery sold during the first years of 1789–1792' },
        ],
        mysteryPrompt:
          'Long before television or T-shirts, French potters painted a bold rosette surrounded by green leaves onto ordinary dinner plates. Why did everyday kitchens suddenly buy patriotic crockery in 1789?',
        hypotheses: [
          {
            id: 'a',
            text: 'Silver banquet china made for Louis XVI’s private Versailles lodge',
            isMatch: false,
            note: 'Notice it is cheap glazed earthenware with revolutionary cockade colours—not royal silver.',
          },
          {
            id: 'b',
            text: 'Patriotic faience turning supper tables into 1789 support',
            isMatch: true,
            note: 'Spot on — Nevers potters made affordable “faïence patriotique” stamped with tricolour cockades so citizens showed loyalty at the supper table.',
          },
          {
            id: 'c',
            text: 'A commemorative British plate from the 1918 election victory',
            isMatch: false,
            note: 'Look at its scalloped French Nevers style—made right at the birth of the French Revolution in 1789–1792.',
          },
        ],
        placard:
          'Fired by workshops in Nevers between 1789 and 1792, “faïence patriotique” put revolutionary cockades and slogans straight onto soup bowls and supper plates. When royal silver was melted down to fund wars, glazed pottery let artisans, bakers, and village families signal daily political allegiance across France.',
        revealHeading: 'What Assembly Debates Miss',
        revealsWhatChroniclesMiss:
          'The French Revolution was not merely speeches in Versailles: ordinary potters turned kitchen tables into quiet spaces of political pride.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A surviving Museum plate shows what workshops sold—not whether every household felt enthusiastic or bought dishes simply to look safe.',
        whyItMatters:
          'Proves revolutionary identity spread into everyday kitchens and market towns across France.',
      },
      {
        id: 'aor_02',
        tier: 2,
        lessonIndex: 1,
        name: 'French Republic 10-Livres Paper Assignat',
        date: '24 October 1792 (Year I)',
        lessonLink: 'Enquiry 2 · Liberty, Equality — or Terror?',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/age_of_revolutions/museum_02_assignat_10_livres_1792.jpg',
        archive: 'Rijksmuseum, Amsterdam (RP-P-OB-207.295, CC0)',
        mysteryClues: [
          { label: 'Text', value: 'Printed “Assignat de dix livres” dated October 1792, Year 1 of the Republic' },
          { label: 'Guarantee', value: 'Backed originally by seized Church lands rather than gold coins' },
          { label: 'Problem', value: 'Printed in millions of sheets until loaf prices spiralled' },
        ],
        mysteryPrompt:
          'This thin printed banknote carries no king’s face—only the law of October 1792, Year 1 of the Republic. Why did printing millions of these notes fuel anger in Paris bread queues?',
        hypotheses: [
          {
            id: 'a',
            text: 'Paper money backed by Church land whose value sank in war',
            isMatch: true,
            note: 'Exactly right — printing too many assignats made their buying power plummet, forcing Robespierre’s government to pass strict Law of the Maximum price caps in 1793.',
          },
          {
            id: 'b',
            text: 'A free train ticket printed for 1848 Chartist marchers in London',
            isMatch: false,
            note: 'Look at the French phrase “L’An 1er de la République” and “dix livres” from October 1792.',
          },
          {
            id: 'c',
            text: 'An English Suffragette fine receipt issued at Holloway Prison',
            isMatch: false,
            note: 'This is French paper currency from Month 2 of the brand-new French Republic.',
          },
        ],
        placard:
          'Issued on 24 October 1792—just weeks after France abolished the monarchy—this 10-livre assignat replaced royal gold currency with paper notes guaranteed by confiscated Church lands. As foreign war forced ministers to print billions of livres, notes collapsed in value, bread soared, and starving sans-culottes forced price controls and Terror.',
        revealHeading: 'What War Speeches Miss',
        revealsWhatChroniclesMiss:
          'Inflation in ordinary pockets pushed bakers and shoppers toward radical Jacobin controls just as powerfully as speeches.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A crisp banknote in a museum keeps its face value of 10 livres—only shopkeepers’ ledgers prove how little bread it actually bought by 1794.',
        whyItMatters:
          'Connects royal bankruptcy, Church land seizures, bread queues, and emergency economic Terror.',
      },
      {
        id: 'aor_03',
        tier: 3,
        lessonIndex: 2,
        name: 'French Decimal Pocket Watch (10-Hour & Traditional Dial)',
        date: '1794–1795',
        lessonLink: 'Enquiry 3 · Napoleon Bonaparte',
        accreditationCue: 'Complete Enquiry 3 Quick Check (60%+) or Gap Fill',
        image: 'images/age_of_revolutions/museum_03_decimal_watch_cnam.jpg',
        archive: 'Musée des Arts et Métiers, Paris (Inv. 04215, CC BY-SA 3.0)',
        mysteryClues: [
          { label: 'Outer Ring', value: 'Familiar Roman numbers I to XII for traditional 12-hour days' },
          { label: 'Inner Ring', value: 'Decimal numbers 1 to 10 dividing each day into 10 hours of 100 minutes' },
          { label: 'Bottom Dial', value: 'Counts a 30-day Republican month and 10-day “Décade” week' },
        ],
        mysteryPrompt:
          'Look closely at both rings on this strange silver pocket watch: why does its face run to TWELVE on the outside and TEN on the inside?',
        hypotheses: [
          {
            id: 'a',
            text: 'A Royal Navy sea compass built for Lord Nelson at Trafalgar',
            isMatch: false,
            note: 'Look at the Arabic numerals 1–10 and Roman I–XII—this measures hours and Republican calendar days, not compass bearings.',
          },
          {
            id: 'b',
            text: 'A steward’s stopwatch timing horses at the 1913 Epsom Derby',
            isMatch: false,
            note: 'The 1–30 calendar subdial tracks French Republican 30-day months.',
          },
          {
            id: 'c',
            text: 'A dual-dial watch pairing old 12-hour and new decimal time',
            isMatch: true,
            note: 'Spot on — revolutionaries tried wiping out Sunday and old clocks using 10-hour days and 10-day weeks, though citizens disliked losing weekly rest until Napoleon officially restored traditional calendars.',
          },
        ],
        placard:
          'Revolutionaries wanted a complete break from Church time as well as kings: renaming months after seasons, swapping seven-day weeks for ten-day Décades, and dividing days into ten decimal hours. Watchmakers squeezed both rings onto one dial so confused buyers could translate old and new hours until Napoleon restored the familiar calendar alongside metric weights.',
        revealHeading: 'What Law Books Miss',
        revealsWhatChroniclesMiss:
          'Napoleon’s popularity rested partly on knowing which revolutionary changes citizens welcomed (metric metres, clear courts) and which daily disruptions (like decimal clocks) they quietly hated.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Expensive gold or silver dual-dial watches belonged mainly to rich officials—ordinary villagers kept setting life by church bells.',
        whyItMatters:
          'Reveals how fiercely 1790s revolutions tried remaking everyday habits—and why some changes lasted while others vanished.',
      },
      {
        id: 'aor_04',
        tier: 4,
        lessonIndex: 4,
        name: '“Pank-A-Squith” Suffragette Board Game',
        date: 'c. 1909',
        lessonLink: 'Enquiry 5 · Petitions to “Deeds, Not Words”',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/age_of_revolutions/museum_04_pank_a_squith_game_phm.jpg',
        archive: 'People’s History Museum, Manchester (CC BY 2.0)',
        mysteryClues: [
          { label: 'Title Pun', value: 'Named after Emmeline Pankhurst and Prime Minister Herbert Asquith' },
          { label: 'Format', value: 'Spiral illustrated board-game squares for family sitting-room tables' },
          { label: 'Hazards', value: 'Squares make players dodge police lines, jail, or cheering rallies to reach Parliament' },
        ],
        mysteryPrompt:
          'Sold in WSPU shops for two shillings and sixpence, this bright illustrated game let families roll dice from a woman’s home toward Parliament. Why did suffragettes turn bitter political conflict into a family parlour board game?',
        hypotheses: [
          {
            id: 'a',
            text: 'A police training board built by Asquith to plan marcher arrests',
            isMatch: false,
            note: 'Sold by WSPU branches, Pank-A-Squith clearly celebrates brave suffragettes outsmarting Westminster politicians.',
          },
          {
            id: 'b',
            text: 'A Napoleonic campaign game tracking troops to Moscow in 1812',
            isMatch: false,
            note: 'Look at the game cards beneath modern wooden figures: they show 1909 London streets, Edwardian suffragettes, and Parliament.',
          },
          {
            id: 'c',
            text: 'A suffrage fundraising game teaching families about the cause',
            isMatch: true,
            note: 'Spot on — the WSPU ran profitable high-street merchandise shops selling games, scarves, tea sets, and badges to fund organisers and keep Votes for Women normal inside living rooms.',
          },
        ],
        placard:
          'Sold across WSPU branches around 1909, Pank-A-Squith invited families to race counters down a swirling Edwardian spiral—landing on setbacks like hostile MPs or Holloway Prison before reaching the House of Commons. Merchandising turned kitchen tables and Christmas gifts into smart fundraising for full-time suffrage organisers.',
        revealHeading: 'What Marches Miss',
        revealsWhatChroniclesMiss:
          'Winning women’s votes was also a brilliant consumer and fundraising movement that reached kitchens, tea parties, and children’s games—not just Hyde Park rallies.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'At two shillings and sixpence, middle-class parlours bought this box easily—lower-paid mill workers rarely had spare money for board games.',
        whyItMatters:
          'Exposes the clever organisation, money, and cultural persuasion driving Edwardian Votes for Women.',
      },
      {
        id: 'aor_05',
        tier: 5,
        lessonIndex: 5,
        name: 'Margaret Haly’s Holloway Prison Brooch',
        date: '1912',
        lessonLink: 'Enquiry 6 · Militancy, Martyrdom & Backlash',
        accreditationCue: 'Complete Enquiry 6 Quick Check (60%+) or Gap Fill',
        image: 'images/age_of_revolutions/museum_05_holloway_brooch_1912.jpg',
        archive: 'National Library of Wales / Museum Collections (CC BY 4.0)',
        mysteryClues: [
          { label: 'Metal', value: 'Small silver brooch shaped like Parliament’s chained portcullis gate' },
          { label: 'Enamel', value: 'Broad convict prison arrow painted in purple, white, and green' },
          { label: 'Awarded', value: 'Presented exclusively at grand ceremonies to women who served time in Holloway Prison' },
        ],
        mysteryPrompt:
          'Governments locked suffragettes away hoping prison shame would silence them. Why did suffragettes instead invent this silver jewel—featuring a convict’s arrow—and wear it proudly on Sunday coats?',
        hypotheses: [
          {
            id: 'a',
            text: 'A WSPU “Victoria Cross” turning jail terms into public honour',
            isMatch: true,
            note: 'Exactly right — Christabel Pankhurst called the Holloway Brooch the women’s “Victoria Cross,” flipping prison disgrace into badge-of-courage prestige.',
          },
          {
            id: 'b',
            text: 'A silver House of Commons pass worn by male cabinet ministers',
            isMatch: false,
            note: 'Over the Parliament gate sits a purple, white, and green prison broad arrow—it celebrated imprisoned WSPU activists like Margaret Haly.',
          },
          {
            id: 'c',
            text: 'A Chartist committee badge distributed at Kennington in 1848',
            isMatch: false,
            note: 'The purple, white, and green enamel belongs strictly to the WSPU and 1909–1914 Holloway prisoners.',
          },
        ],
        placard:
          'Awarded here to Cardiff teacher Margaret Haly after her 1912 imprisonment, the silver Holloway Brooch joined Westminster’s iron portcullis symbol with a colourful prison broad-arrow across the centre. By calling imprisonment Britain’s “Victoria Cross” for women, the WSPU stripped away jail stigma and bonded ex-prisoners across the nation.',
        revealHeading: 'What Prison Records Miss',
        revealsWhatChroniclesMiss:
          'Inside the WSPU, jail and hunger strikes became social honour rather than shame—explaining why the 1913 Cat and Mouse Act failed to break morale.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A treasured prison badge captures deep pride among militant veterans, yet hides how thousands of constitutional NUWSS suffragists rejected prison tactics.',
        whyItMatters:
          'Reveals how militant camaraderie reversed state punishment during 1909–1914.',
      },
      {
        id: 'aor_06',
        tier: 6,
        lessonIndex: 6,
        isSynthesisExhibit: true,
        name: 'Edward VII Copper Penny Defaced “VOTES FOR WOMEN”',
        date: 'c. 1913',
        lessonLink: 'Enquiry 7 & Full 1789–1928 Synthesis',
        accreditationCue: 'Complete Enquiry 7 Quick Check (60%+) to Unlock Finale',
        image: 'images/age_of_revolutions/museum_06_votes_for_women_penny_bm.jpg',
        archive: 'The British Museum, London (2004,1112.1, Public Domain)',
        mysteryClues: [
          { label: 'Base Object', value: 'Everyday 1903 bronze coin circulating in British shops and trams' },
          { label: 'Hidden Alteration', value: 'Three defiant words hammered letter-by-letter straight across the king’s profile' },
          { label: 'Why It Worked', value: 'Banks rarely destroyed metal currency, carrying the secret slogan from pocket to pocket' },
        ],
        mysteryPrompt:
          'Why did militants secretly hammer a three-word slogan across an everyday 1903 coin before spending it at bakers and bus conductors?',
        hypotheses: [
          {
            id: 'a',
            text: 'An official coin minted by Stanley Baldwin’s cabinet in 1928',
            isMatch: false,
            note: 'Look closely at the uneven hand-hammered letters struck directly over the dead king’s profile on a 1903 penny.',
          },
          {
            id: 'b',
            text: 'A pocket-sized protest circulating daily in shoppers’ change',
            isMatch: true,
            note: 'Spot on — smashing glass drew arrest, whereas stamping cheap pennies carried “Votes for Women” safely through thousands of bakers, trams, and pockets.',
          },
          {
            id: 'c',
            text: 'An emergency metal token used during the 1793 Terror in Paris',
            isMatch: false,
            note: 'The stamped English words VOTES FOR WOMEN cross a British 1903 Edward VII copper coin.',
          },
        ],
        placard:
          'Held today in the British Museum, this worn 1903 penny bears bold letter punches hammered directly across King Edward VII’s portrait: VOTES FOR WOMEN. Unlike smashed windows or torched sheds, stamped pennies were awkward to pull from circulation—turning everyday tram fares and bread coins into silent ambassadors of citizenship.',
        revealHeading: 'What Laws & Statutes Miss',
        revealsWhatChroniclesMiss:
          'Rights battles from 1789 to 1928 unfolded not just in statutes and barricades, but through cheap, indestructible everyday tricks in pockets and kitchens.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Few defaced coins survive compared with millions spent—we cannot measure whether stamped pennies changed MPs’ votes as directly as WWI service and pre-war lobbies.',
        whyItMatters:
          'Unites the full 1789–1928 arc: everyday objects forced citizens’ demands straight into rulers’ sight.',
      },
    ],
  },
  us_civil_rights: {
    unitId: 'us_civil_rights',
    title: 'US Civil Rights & Global Protest',
    era: '1954–1968',
    keyStage: 'KS3 · Year 9',
    themeColor: '#1d4ed8',
    curatorDebate: {
      title: 'The Curator’s Challenge · What Forced Change From 1954 to 1968?',
      prompt:
        'Using these six physical objects instead of laws and speeches alone, pair one object that supports each historical claim below—then write your own Curator’s Plaque.',
      writtenRecordsTerm: 'speeches and statutes',
      claimA: {
        label: 'Claim A · Ordinary People & Daily Survival',
        text: 'Everyday travellers, students, and local commuters across both sides of the Atlantic endured daily humiliation and forced change through quiet organisation from below.',
      },
      claimB: {
        label: 'Claim B · National Laws & Historic Ceremonies',
        text: 'Washington rallies, White House signings, and national legal victories were needed to turn local bravery into enforceable rights across whole countries.',
      },
      synthesis:
        'From the 1954 Green Book guiding safe family travel to Rosa Parks’s preserved Montgomery Bus #2857, Woolworth’s Greensboro lunch counter, the 1963 March on Washington programme, President Johnson’s 1965 signing pen, and Bristol’s 1960s Setright bus ticket, freedom required both fearless everyday persistence and decisive legal change on both sides of the Atlantic.',
    },
    exhibits: [
      {
        id: 'uscr_01',
        tier: 1,
        lessonIndex: 0,
        name: 'The Negro Travelers’ Green Book (1954 Edition)',
        date: '1954',
        lessonLink: 'Enquiry 1 · Jim Crow & Emmett Till',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/us_civil_rights/museum_01_green_book_1954.jpg',
        archive: 'New York Public Library / Schomburg Center (CC0)',
        mysteryClues: [
          { label: 'Format', value: '80-page pocket travel handbook costing under one dollar' },
          { label: 'Author', value: 'Published yearly from 1936 by New York postman Victor Hugo Green' },
          { label: 'Rule', value: 'Subtitled "Never leave home without it" for Black motorists' },
        ],
        mysteryPrompt:
          'This worn 1954 booklet looks like an ordinary holiday map guide—yet Black parents across America would not drive across state lines without locking it in their glovebox. Why was this small green handbook essential?',
        hypotheses: [
          {
            id: 'a',
            text: 'A federal railway timetable printed for Supreme Court lawyers',
            isMatch: false,
            note: 'Look at its 1954 cover and Victor Hugo Green’s Harlem address—Black motorists needed it because state road guides left them stranded at night.',
          },
          {
            id: 'b',
            text: 'A school civics textbook issued after the 1954 Brown ruling',
            isMatch: false,
            note: 'Notice it lists "Hotels, Tourist Homes, Barber Shops, Restaurants"—practical roadside shelters for travellers, not classroom lessons.',
          },
          {
            id: 'c',
            text: 'A survival guide listing safe hotels and cafes under Jim Crow',
            isMatch: true,
            note: 'Spot on — because whites-only towns ("sundown towns") and segregated motels put Black drivers in real danger, Victor Hugo Green listed safe Black-owned rooms and friendly businesses city by city.',
          },
        ],
        placard:
          'Compiled by Harlem postman Victor Hugo Green from 1936 to 1966, the Green Book became an indispensable survival kit for Black motorists during the Jim Crow era. In the very year the Supreme Court handed down Brown v. Board, Black drivers still risked refusal, arrest, or mob attack after dark if they entered an unknown town without checking Green’s verified list of safe homes and cafes.',
        revealHeading: 'What Court Rulings Miss',
        revealsWhatChroniclesMiss:
          'Even as NAACP lawyers won headline court battles in Washington, daily travel and family holidays stayed dangerous and humbling for ordinary families across America.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'The Green Book shows where safe havens existed for car owners—not the deeper isolation of poorer rural sharecroppers who could not afford a car or leave their county.',
        whyItMatters:
          'Reveals the hidden geography of everyday fear that drove families toward the civil rights struggle.',
      },
      {
        id: 'uscr_02',
        tier: 2,
        lessonIndex: 1,
        name: 'Montgomery City Lines Bus No. 2857 (Preserved 1948 GM Coach)',
        date: '1955',
        lessonLink: 'Enquiry 2 · Montgomery & Little Rock',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/us_civil_rights/museum_02_montgomery_bus_2857_henry_ford.jpg',
        archive: 'The Henry Ford Museum, Dearborn, Michigan (CC BY 2.0)',
        mysteryClues: [
          { label: 'Vehicle', value: 'Yellow-and-green General Motors transit bus, fleet number 2857' },
          { label: 'Layout', value: 'Ten front rows behind the driver plus middle row behind "White Only"' },
          { label: 'Condition', value: 'Rescued from a rusting Alabama cotton field in 2001 and restored' },
        ],
        mysteryPrompt:
          'Restored down to its green metal seats and overhead hand straps, this heavy 1948 city bus spent thirty years rotting beside an Alabama farm field. Why did museum curators spend hundreds of thousands of pounds saving this exact vehicle?',
        hypotheses: [
          {
            id: 'a',
            text: 'A US Army troop carrier used in Little Rock during autumn 1957',
            isMatch: false,
            note: 'Look at the bright yellow-and-green city transit paint and fare box by the door—this was a civilian municipal bus in Alabama, not an Arkansas Army truck.',
          },
          {
            id: 'b',
            text: 'Montgomery Bus 2857 on which Rosa Parks refused to stand',
            isMatch: true,
            note: 'Spot on — serial plates and Alabama state records confirmed this exact GM coach ran the Cleveland Avenue line where driver James Blake ordered Rosa Parks to stand on 1 December 1955.',
          },
          {
            id: 'c',
            text: 'The Greyhound coach firebombed by Klansmen in Anniston in 1961',
            isMatch: false,
            note: 'The Anniston Greyhound bus burned down to a twisted metal shell in 1961; Bus 2857 was a local city transit bus preserved intact.',
          },
        ],
        placard:
          'Built in Pontiac, Michigan in 1948 and shipped south to Montgomery City Lines, Bus 2857 carried hundreds of domestic maids, factory hands, and schoolchildren daily. When Rosa Parks sat calmly in row five on 1 December 1955—legally in the middle section, yet ordered back so a white man could sit—this narrow steel aisle became the starting line of a 381-day mass boycott.',
        revealHeading: 'What Trial Transcripts Miss',
        revealsWhatChroniclesMiss:
          'Stepping inside the cramped aisle proves segregation was not an abstract court clause: drivers controlled tiny everyday movements down to the exact row where tired workers could rest.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Looking at a quiet museum bus today cannot capture the bitter rain walks, 300 church carpool dispatchers, and Jo Ann Robinson’s 52,000 leaflets that kept this bus empty for over a year.',
        whyItMatters:
          'Anchors the Montgomery Bus Boycott inside the real, physical space where one woman’s "No" changed history.',
      },
      {
        id: 'uscr_03',
        tier: 3,
        lessonIndex: 2,
        name: 'Greensboro F. W. Woolworth Porcelain Lunch Counter & Chrome Stools',
        date: '1960',
        lessonLink: 'Enquiry 3 · Sit-Ins & Freedom Rides',
        accreditationCue: 'Complete Enquiry 3 Quick Check (60%+) or Gap Fill',
        image: 'images/us_civil_rights/museum_03_woolworth_lunch_counter_nmah.jpg',
        archive: 'Smithsonian National Museum of American History, Washington D.C. (CC BY 2.0)',
        mysteryClues: [
          { label: 'Fixtures', value: 'Four fixed chrome-plated swivel stools facing a marble-effect bar' },
          { label: 'Rule', value: 'Black customers could buy notebooks and toothpaste, yet never sit here' },
          { label: 'Moment', value: 'Four students ordered coffee and apple pie at 4:30 p.m. in winter 1960' },
        ],
        mysteryPrompt:
          'Why did four padded diner stools and a clean plastic-topped counter earn a place of honour inside America’s national history museum in Washington D.C.?',
        hypotheses: [
          {
            id: 'a',
            text: 'Four Black students launched the 1960 sit-ins at these stools',
            isMatch: true,
            note: 'Spot on — Ezell Blair Jr., Franklin McCain, Joseph McNeil, and David Richmond sat quietly at this exact counter on 1 February 1960, sparking sit-ins across 55 cities.',
          },
          {
            id: 'b',
            text: 'A Northern cafe opened for Black Panther Free Breakfasts in 1966',
            isMatch: false,
            note: 'The Panthers served hot breakfasts inside church halls and community centres in Oakland and Chicago, not commercial F. W. Woolworth department stores.',
          },
          {
            id: 'c',
            text: 'An integrated Birmingham diner shut down by Bull Connor in 1963',
            isMatch: false,
            note: 'This exact four-seat section comes from Greensboro, North Carolina, saved when the Woolworth store closed decades later.',
          },
        ],
        placard:
          'In February 1960, Black shoppers at F. W. Woolworth’s Greensboro branch could spend their wages freely at stationery and clothing counters—yet staff barred them from sitting on these four chrome stools for coffee. By staying dressed in suits and remaining calm until closing time, four teenage students turned an everyday dime-store counter into the spark of student-led direct action.',
        revealHeading: 'What National Laws Miss',
        revealsWhatChroniclesMiss:
          'Jim Crow humiliation often hit young customers inside ordinary shops they already funded—making commercial lunch counters an ideal stage for non-violent pressure.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Four quiet stools behind museum glass do not show the spitting, ketchup poured over student heads, or Ella Baker’s crucial organising conference that turned one store protest into SNCC.',
        whyItMatters:
          'Shows how ordinary nineteen-year-old students used consumer spaces to transform civil rights tactics.',
      },
      {
        id: 'uscr_04',
        tier: 4,
        lessonIndex: 3,
        name: 'Official Programme: March on Washington for Jobs and Freedom (28 August 1963)',
        date: '28 Aug 1963',
        lessonLink: 'Enquiry 4 · Birmingham & March on Washington',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/us_civil_rights/museum_04_march_on_washington_program_1963.jpg',
        archive: 'Library of Congress / National Museum of African American History & Culture (Public Domain)',
        mysteryClues: [
          { label: 'Format', value: 'Folded black-and-white printed handout handed out on the National Mall' },
          { label: 'Details', value: 'Lists hymns, speakers, and "For Jobs and Freedom" alongside full 10 demands' },
          { label: 'Design', value: 'Planned carefully in Harlem by Bayard Rustin for 250,000 arrivals' },
        ],
        mysteryPrompt:
          'Most textbooks remember only four famous words—"I Have a Dream"—from August 1963. Look closely at this original folded programme handed to marchers: what else does it prove was central to that day?',
        hypotheses: [
          {
            id: 'a',
            text: 'A ticket brochure for Bristol Omnibus riders in western England',
            isMatch: false,
            note: 'Its cover clearly names the "Lincoln Memorial, Washington, D.C., August 28, 1963"—though Bristol protesters won their own bus battle on that very same date!',
          },
          {
            id: 'b',
            text: 'Marchers demanded jobs, pay, and housing alongside civil rights',
            isMatch: true,
            note: 'Spot on — printed inside the title "For Jobs and Freedom", the flyer lists a higher minimum wage, fair hiring, and ending segregation in every school and ballot box.',
          },
          {
            id: 'c',
            text: 'A White House banquet programme printed by Lyndon Johnson',
            isMatch: false,
            note: 'Civil rights organiser Bayard Rustin and union leader A. Philip Randolph printed this programme for 250,000 citizens pressing Congress from the street.',
          },
        ],
        placard:
          'Distributed along Constitution Avenue to 250,000 marchers on 28 August 1963, this simple folded programme captures the sheer discipline behind the March on Washington. Bayard Rustin’s team arranged trains, first-aid tents, marshals, and strict timings—uniting churches, student SNCC activists, and trade unions behind both federal laws and economic justice.',
        revealHeading: 'What One Speech Misses',
        revealsWhatChroniclesMiss:
          'Martin Luther King Jr.’s "I Have a Dream" soared last on the bill, yet the march was built equally around Bayard Rustin’s union planning and the fight for jobs and fair pay.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A tidy printed timetable hides last-minute tensions—such as leaders forcing young SNCC chair John Lewis to soften his angry speech minutes before stepping up to the microphones.',
        whyItMatters:
          'Restores the economic demands ("For Jobs and Freedom") and hidden organisation behind 28 August 1963.',
      },
      {
        id: 'uscr_05',
        tier: 5,
        lessonIndex: 4,
        name: 'President Johnson’s Signing Pen (Voting Rights Act, 6 August 1965)',
        date: '6 Aug 1965',
        lessonLink: 'Enquiry 5 · Freedom Summer & Selma',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/us_civil_rights/museum_05_lbj_voting_rights_pen_1965.jpg',
        archive: 'National Museum of American History, Smithsonian / The White House (CC0)',
        mysteryClues: [
          { label: 'Object', value: 'Blue-and-silver Esterbrook fountain pen stamped "THE PRESIDENT — THE WHITE HOUSE"' },
          { label: 'Customs', value: 'Lyndon Johnson used dozens of pens, writing one tiny stroke of his name with each' },
          { label: 'Recipient', value: 'Presented after signing to pioneering Black journalist Ethel L. Payne' },
        ],
        mysteryPrompt:
          'Why did President Lyndon Johnson swap between dozens of almost identical blue pens during a single ceremony in the Capitol Rotunda on 6 August 1965?',
        hypotheses: [
          {
            id: 'a',
            text: 'To gift a historic pen to campaigners like Parks and Payne',
            isMatch: true,
            note: 'Spot on — Johnson signed the Voting Rights Act slowly using multiple pens so key activists, lawmakers, and Black press reporter Ethel Payne could keep the instruments that ended Southern literacy tests.',
          },
          {
            id: 'b',
            text: 'Because cheap fountain ink dried fast in Montgomery bus offices',
            isMatch: false,
            note: 'Stamped "THE PRESIDENT — THE WHITE HOUSE", this ceremonial gift pen was kept by journalist Ethel Payne as a keepsake of federal voting law.',
          },
          {
            id: 'c',
            text: 'It belonged to Chief Justice Earl Warren when he signed Brown',
            isMatch: false,
            note: 'Notice "THE PRESIDENT — THE WHITE HOUSE" stamped on its blue barrel—President Johnson awarded these pens on 6 August 1965.',
          },
        ],
        placard:
          'On 6 August 1965, inside the US Capitol room where Abraham Lincoln had signed wartime emancipation measures a century earlier, President Lyndon Johnson used over fifty Esterbrook pens to sign the Voting Rights Act. He handed this pen to Ethel L. Payne—the "First Lady of the Black Press"—honouring the reporters and Selma marchers whose persistence forced Washington to act.',
        revealHeading: 'What Street Photos Miss',
        revealsWhatChroniclesMiss:
          'Signing ceremonies turned five months of terror on Selma’s bridge into permanent federal power—banning literacy tests immediately and sending registrars across the Deep South.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A shiny White House pen cannot show why six months later Alice Irby still paid a Selma poll tax, or why federal ballot laws never ended urban unemployment in northern cities.',
        whyItMatters:
          'Connects grassroots courage on Edmund Pettus Bridge directly to the pen strokes that rewrote Southern voting.',
      },
      {
        id: 'uscr_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 6,
        name: 'Bristol Omnibus Company Setright Paper Ticket (1960s)',
        date: '1960–1963',
        lessonLink: 'Enquiry 7 · Global Protest: Bristol & 1968',
        accreditationCue: 'Complete Enquiry 7 Quick Check (60%+) or Gap Fill',
        image: 'images/us_civil_rights/museum_06_bristol_omnibus_setright_ticket_1960.jpg',
        archive: 'Bristol Transport Collection / Wikimedia Commons (CC BY-SA 4.0)',
        mysteryClues: [
          { label: 'Currency', value: 'British pre-decimal fare stamped "1s 3d" (one shilling and threepence)' },
          { label: 'Machine', value: 'Cranked out on a chest-strapped mechanical roll dispenser used by uniformed UK ticket staff' },
          { label: 'Detail', value: 'Serial code "390" printed atop narrow paper strip from a western city route' },
        ],
        mysteryPrompt:
          'Look closely at the currency ("1s 3d") and torn paper edge. This cheap travel slip never crossed an American highway—yet it sits directly beside Montgomery and Selma in our global civil rights story. How could refusing to buy slips like this force a British city to drop an unwritten colour bar?',
        hypotheses: [
          {
            id: 'a',
            text: 'An Alabama poll tax receipt proving voters paid in Dallas County',
            isMatch: false,
            note: 'Check the pre-decimal British coin price ("1s 3d")—this ticket came from British daily transit, not US county tax offices.',
          },
          {
            id: 'b',
            text: 'A security pass for students entering Little Rock High in 1957',
            isMatch: false,
            note: 'A mechanical Setright machine printed fare tickets for paying UK passengers, not Arkansas school security passes.',
          },
          {
            id: 'c',
            text: 'A boycott hit sales so Bristol buses dropped their colour bar',
            isMatch: true,
            note: 'Spot on — in April 1963, Paul Stephenson, Guy Bailey, Roy Hackett, and Owen Henry launched a Bristol Omnibus boycott inspired by Rosa Parks, forcing the company to end its whites-only crew rule on 28 August 1963.',
          },
        ],
        placard:
          'Cranked from a Setright Speed ticket machine worn around a conductor’s chest, this narrow paper slip reminds us how British transport looked during the early 1960s. Because an unwritten union and company colour bar excluded qualified Caribbean and Asian staff like eighteen-year-old Guy Bailey, Bristolians stopped buying these tickets until the ban fell on 28 August 1963—the exact day Dr King spoke in Washington.',
        revealHeading: 'What US-Only Timelines Miss',
        revealsWhatChroniclesMiss:
          'Civil rights was never solely an American story: Black and Asian Britons adapted US boycott tactics to win real British change before Westminster passed the 1965 Race Relations Act.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A single surviving fare ticket shows everyday revenue on city streets—not the older anti-colonial roots of Claudia Jones’s West Indian Gazette or Indian Workers’ Associations.',
        whyItMatters:
          'Crowns the 1954–1968 unit by proving how cheap everyday choices across the Atlantic linked global freedom struggles.',
      },
    ],
  },

  cold_war: {
    unitId: 'cold_war',
    title: 'The Unexpected Museum: Six Objects That Outlasted the Iron Curtain',
    subtitle:
      'Examine six everyday physical objects—never shown in your lesson spreads—to test whether 1945–1991 was really a quiet "Long Peace" or a tense global conflict.',
    era: '1945–1991',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: Was 1945–1991 Really a Quiet “Long Peace”?',
      prompt:
        'Using everyday physical objects across this unit rather than treaty texts alone, pair one object for each claim below—then write your Curator’s Plaque.',
      writtenRecordsTerm: 'official diplomatic treaties',
      claimA: {
        label: 'Claim A · Deterrence Kept Direct Peace (1945–1991)',
        text: 'Nuclear fear, rival pacts, and aid parcels kept armies from fighting a third world war across Europe until calm civic change ended the divide in 1989–91.',
      },
      claimB: {
        label: 'Claim B · A Global War of Fear & Proxies (1945–1991)',
        text: 'Civil Defence shelters, recycled tyre sandals in Vietnam, consumer shortages inside East Germany, and dual-use Moon rockets prove rivalry reshaped daily survival worldwide.',
      },
      synthesis:
        'Treaties signed in Vienna or Geneva suggest a quiet standoff, yet six physical objects reveal how deeply Cold War rivalry penetrated daily life: 30lb US CARE cartons brought food diplomacy to ruined cities, tin shelter signs hung on quiet main-street banks during the 1962 missile scare, hand-cut rubber sandals outmarched helicopters along jungle trails, cotton-resin Trabant cars laid bare Eastern Bloc stagnation before chisels shattered Berlin’s Wall, and Apollo’s peaceful steel plaque rode aboard converted ICBM booster rockets.',
    },
    exhibits: [
      {
        id: 'cw_01',
        tier: 1,
        lessonIndex: 2,
        name: '30lb U.S. CARE Relief Parcel',
        date: '1948–1962',
        lessonLink: 'Enquiry 3 · Iron Curtain & Berlin Blockade',
        accreditationCue: 'Complete Enquiry 3 Quick Check (60%+) or Gap Fill',
        image: 'images/cold_war/museum/museum_01b_care_package.jpg',
        archive: 'National Museum of American History (Public Domain)',
        mysteryClues: [
          { label: 'Stencil', value: 'Thick brown cardboard carton stamped “GR. WT. 30 LBS. • CARE • UNITED STATES OF AMERICA”' },
          { label: 'Contents', value: 'Packed originally with 10-in-1 tinned meat, chocolate, powdered milk, coffee, and soap' },
          { label: 'Scale', value: 'Over 100 million parcels shipped to hungry European families between 1946 and the early 1960s' },
        ],
        mysteryPrompt:
          'Why did the United States ship millions of 30-pound stencilled food cartons to hungry civilians across Europe right after 1946?',
        hypotheses: [
          {
            id: 'a',
            text: 'Soldiers dropped ration tins only to supply frontline US bases',
            isMatch: false,
            note: 'US Army bases received military rations; CARE parcels went directly to ordinary European families facing hunger.',
          },
          {
            id: 'b',
            text: 'Soviet factories paid war debts back to ruined Western cities',
            isMatch: false,
            note: 'Check the stencil: “UNITED STATES OF AMERICA”. Moscow never sent consumer aid cartons to Western cities.',
          },
          {
            id: 'c',
            text: 'Washington used food aid so hunger would not spread communism',
            isMatch: true,
            note: 'Spot on — President Truman feared despair fed communism, so US relief parcels and Marshall aid rebuilt everyday trust.',
          },
        ],
        placard:
          'Before Marshall Plan freighters docked at Hamburg or Antwerp, ordinary Americans bought 30lb CARE packages for $10 each to feed hungry European families. During Stalin’s 1948–49 Berlin Blockade, US cargo crews flew thousands of these heavy cardboard boxes straight over Soviet roadblocks, turning kitchen groceries into front-line Cold War containment.',
        revealHeading: 'What Diplomacy Summaries Miss',
        revealsWhatChroniclesMiss:
          'Marshall Plan billions are often taught only as industrial steel loans—this worn carton shows containment fought in crowded kitchens through soap, powdered milk, and coffee.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A surviving CARE parcel shows Western consumer reach—not why East German ministers refused Marshall aid under Stalin’s Cominform orders.',
        whyItMatters:
          'Proves food and daily living standards served as decisive Cold War weapons before a shot was fired in Europe.',
      },
      {
        id: 'cw_02',
        tier: 2,
        lessonIndex: 3,
        name: 'U.S. Civil Defense Fallout Shelter Sign',
        date: '1961–1962',
        lessonLink: 'Enquiry 4 · Cuban Missile Crisis (1962)',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/cold_war/museum/museum_02_fallout_shelter_sign.jpg',
        archive: 'National Museum of American History / Civil Defense Archive (CC0)',
        mysteryClues: [
          { label: 'Material', value: 'Weatherproof painted aluminium plaque nailed onto small-town brick walls' },
          { label: 'Symbol', value: 'Three mustard-yellow triangles inside a white disc with a blank “CAPACITY” circle' },
          { label: 'Scale', value: 'Over 1.4 million plaques posted across US schools, basements, and bank vaults in 1961–62' },
        ],
        mysteryPrompt:
          'Why did town councils bolt yellow-and-black three-triangle metal signs onto schools and bank basements during 1961–1962?',
        hypotheses: [
          {
            id: 'a',
            text: 'Nuclear war fears pushed towns to mark fallout bunker spaces',
            isMatch: true,
            note: 'Spot on — the Berlin Wall crisis and October 1962 Cuban Missile scare led Washington to mark thick basements against radioactive dust.',
          },
          {
            id: 'b',
            text: 'Electrical engineers flagged high-voltage power stations',
            isMatch: false,
            note: 'Look at the wording below the triangles: “FALLOUT SHELTER • CAPACITY” marked human refuge basements, not electrical grids.',
          },
          {
            id: 'c',
            text: 'Shipping crews labelled safe ports during naval trade blocks',
            isMatch: false,
            note: 'These plaques appeared on inland school and bank walls across America—like Madison, Minnesota—not harbour shipping docks.',
          },
        ],
        placard:
          'Bold enough to read through smoke or panic, this painted aluminium triangle emblem hung on bank cellars, schools, and post offices during the height of Berlin and Cuban missile fears. Its blank circle invited officials to stencil how many neighbours could crowd underground for two weeks behind tinned water drums and civil defence biscuits.',
        revealHeading: 'What Summit Transcripts Miss',
        revealsWhatChroniclesMiss:
          'Kennedy and Khrushchev’s hotlines stayed hidden inside capitals, whereas tin shelter signs turned nuclear brinkmanship into a daily sight on small-town brick walls.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A metal shelter plaque shows official survival plans—not whether flimsy basement ceilings could genuinely withstand a hydrogen bomb blast.',
        whyItMatters:
          'Captures how October 1962 brought atomic fear onto ordinary streets thousands of miles from Cuba or Moscow.',
      },
      {
        id: 'cw_03',
        tier: 3,
        lessonIndex: 4,
        name: 'Rubber-Tyre Ho Chi Minh Sandals',
        date: 'c. 1966',
        lessonLink: 'Enquiry 5 · Proxy Wars in Korea & Vietnam',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/cold_war/museum/museum_03_ho_chi_minh_sandals.jpg',
        archive: 'Vietnam Military History Museum / Hanoi Exhibition Archive (CC0)',
        mysteryClues: [
          { label: 'Material', value: 'Thick ridged soles carved by knife from scrap lorry and aircraft tyres' },
          { label: 'Design', value: 'Simple crossed rubber straps slipped easily on and off beside muddy trails' },
          { label: 'Clue', value: 'Ridged tyre treads dried rapidly in rain and wore out slowly on stone paths' },
        ],
        mysteryPrompt:
          'Look closely at the grooved rubber soles. Why did Vietnamese fighters pick scrap-tyre sandals over heavy steel-capped army boots?',
        hypotheses: [
          {
            id: 'a',
            text: 'Paratroopers needed padded soles to jump from US cargo planes',
            isMatch: false,
            note: 'American helicopters and paratroopers wore tall leather combat boots; guerrillas marched silently along forest paths on foot.',
          },
          {
            id: 'b',
            text: 'Quiet, waterproof tyre sandals outlasted jungle mud and rain',
            isMatch: true,
            note: 'Spot on — leather boots rotted in monsoon swamps, whereas recycled rubber never decayed, dried in minutes, and gripped hills.',
          },
          {
            id: 'c',
            text: 'Soviet shoe mills shipped them south for formal military parades',
            isMatch: false,
            note: 'Fighters carved these sandals by hand along the Ho Chi Minh Trail from scrapped French and US lorry tyres—never factory parades.',
          },
        ],
        placard:
          'Carved from wrecked truck tyres and named after North Vietnamese leader Ho Chi Minh, rubber sandals (“dép lốp”) carried supplies down hundreds of miles of jungle mountain paths. Where US soldiers’ expensive leather boots rotted off their feet in swampy monsoon mud, scrap tyre treads stayed silent, waterproof, and cheap to repair.',
        revealHeading: 'What Firepower Charts Miss',
        revealsWhatChroniclesMiss:
          'Bombing tonnage counts miss why a superpower failed to win: low-tech everyday survival kit matched tropical jungle conditions far better than heavy modern armour.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A pair of tyre sandals explains jungle endurance—not the heavy civilian suffering caused by napalm, Agent Orange, and carpet bombing.',
        whyItMatters:
          'Proves how determined local invention helped guerrilla armies blunt the wealth of a nuclear superpower.',
      },
      {
        id: 'cw_04',
        tier: 4,
        lessonIndex: 5,
        name: 'East German Trabant 601 S “Delux”',
        date: '1988',
        lessonLink: 'Enquiry 6 · Fall of the Wall & USSR Collapse',
        accreditationCue: 'Complete Enquiry 6 Quick Check (60%+) or Gap Fill',
        image: 'images/cold_war/museum/museum_04_trabant_601_nmusaf.jpg',
        archive: 'National Museum of the U.S. Air Force Cold War Gallery (CC BY 2.0)',
        mysteryClues: [
          { label: 'Bodywork', value: 'Moulded from Duroplast—recycled Soviet cotton waste pressed in hard resin' },
          { label: 'Engine', value: 'Smoky 26-horsepower two-stroke motor lacking even a fuel gauge or clean heater' },
          { label: 'Waiting List', value: 'East German families ordered one at age eighteen and waited ten to fifteen years' },
        ],
        mysteryPrompt:
          'Why did East German families wait over ten years on a list for a smoky, resin-bodied Trabant car by the late 1980s?',
        hypotheses: [
          {
            id: 'a',
            text: 'Command-economy shortages slowed car output behind Western tech',
            isMatch: true,
            note: 'Spot on — Soviet-bloc factories lacked steel and modern parts, so 1960s Trabant designs stalled while West Germans drove sleek modern cars.',
          },
          {
            id: 'b',
            text: 'Luxury racing rules made hand-built resin cars scarce in Berlin',
            isMatch: false,
            note: 'With only 26 horsepower and zero fuel gauge, the Trabant was built cheaply out of cotton waste because steel ran short—not for racing.',
          },
          {
            id: 'c',
            text: 'Western trade tariffs kept cheap East German cars out of Bonn',
            isMatch: false,
            note: 'The ten-year backlog hit ordinary East German buyers inside East Berlin and Leipzig because planned state factories lagged demand.',
          },
        ],
        placard:
          'For millions living behind the Iron Curtain, the rattling two-cylinder Trabant came to stand for Soviet-style command planning itself. Moulded from cotton scraps and resin to save scarce steel, the car barely changed between 1964 and 1989 while families waited over a decade for delivery—and promptly drove their “Trabis” across Hungary’s cut fence in September 1989.',
        revealHeading: 'What Arms Treaties Miss',
        revealsWhatChroniclesMiss:
          'High-level Reagan–Gorbachev summits show diplomacy, yet a rattling Duroplast saloon explains why ordinary citizens lost faith in Soviet-bloc promises by 1989.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A museum car highlights consumer stagnation—not Mikhail Gorbachev’s decision to lift censorship under Glasnost and withdraw Soviet tanks.',
        whyItMatters:
          'Shows how everyday queues and outdated factory goods hollowed out East Germany before crowds touched the Berlin Wall.',
      },
      {
        id: 'cw_05',
        tier: 5,
        lessonIndex: 6,
        name: 'Graffiti-Painted Berlin Wall Concrete Slabs',
        date: 'Pre-Nov 1989',
        lessonLink: 'Enquiry 7 · Collapse of the Iron Curtain & Cold War End (1989–91)',
        accreditationCue: 'Complete Enquiry 7 Quick Check (60%+) or Gap Fill',
        image: 'images/cold_war/museum/museum_05_berlin_wall_segment.jpg',
        archive: 'NATO Archives & Headquarters Collection / U.S. DoD (Public Domain)',
        mysteryClues: [
          { label: 'Structure', value: 'Twin 3.6-metre steel-reinforced concrete L-slabs once capped with smooth pipe' },
          { label: 'Contrast', value: 'Right slab covered in bright Western spray paint; left inner face left stark bare concrete' },
          { label: 'Damage', value: 'Missing lower plaster chips knocked away by hand hammers and chisels in November 1989' },
        ],
        mysteryPrompt:
          'Notice one slab face is bright with spray paint while the twin face beside it stays stark grey. Why does that contrast split a single city wall?',
        hypotheses: [
          {
            id: 'a',
            text: 'Town planners left side streets unpainted until 1990 rebuilding',
            isMatch: false,
            note: 'These towering L-shaped concrete sections belonged to no ordinary street corner—note the steel lifting holes and armed border design.',
          },
          {
            id: 'b',
            text: 'West Berliners painted freely while East guards kept borders bare',
            isMatch: true,
            note: 'Spot on — West Berliners walked right up to spray protest art on the western side, while East Berliners faced mines and guards inside.',
          },
          {
            id: 'c',
            text: 'Rainstorms washed off graffiti on only the north-facing slabs',
            isMatch: false,
            note: 'The eastern face stayed bare because East German border guards shot or arrested anyone crossing the armed death strip to touch it.',
          },
        ],
        placard:
          'Each pre-cast concrete segment once stood inside West Berlin’s 155-kilometre ring, topped with rounded pipe so desperate climbers could find no fingerhold. When Günter Schabowski fumbled on live television on 9 November 1989, Berliners swarmed past bewildered guards with hammers and chisels, turning a symbol of lethal division into open pocket souvenirs overnight.',
        revealHeading: 'What Broadcast Footage Misses',
        revealsWhatChroniclesMiss:
          'TV clips capture joyful crowds atop the Wall, whereas seeing its bright western graffiti beside blank eastern grey preserves the sharp unfreedom on one side.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Concrete slabs mark the Wall’s 1989 breach—not the August 1991 Moscow coup that finally ended the USSR two years later.',
        whyItMatters:
          'Makes Europe’s forty-year Cold War divide literally touchable inside concrete chipped apart by peaceful citizens.',
      },
      {
        id: 'cw_06',
        tier: 6,
        lessonIndex: null,
        isSynthesisExhibit: true,
        name: 'Apollo 11 Stainless Steel Lunar Plaque',
        date: 'July 1969',
        lessonLink: 'Enquiry 7 · Reassessing the “Cold” War (1945–91)',
        accreditationCue: 'Unit Finale Synthesis Mystery (Complete the Curator’s Debate)',
        image: 'images/cold_war/museum/museum_06_apollo_11_lunar_plaque.jpg',
        archive: 'NASA History & Image Archive (Public Domain)',
        mysteryClues: [
          { label: 'Engraving', value: 'World hemispheres etched in stainless steel above the words “WE CAME IN PEACE FOR ALL MANKIND”' },
          { label: 'Location', value: 'Bolted onto the descent stage ladder leg of Eagle left standing in the Sea of Tranquillity' },
          { label: 'Carrier', value: 'Launched skyward atop a colossal 110-metre rocket engineered from Cold War missile designs' },
        ],
        mysteryPrompt:
          'Read the famous promise etched onto this 1969 steel plate: “WE CAME IN PEACE FOR ALL MANKIND.” Why does this peaceful moon plaque sit directly inside a unit about nuclear missiles, coups, and twenty million dead?',
        hypotheses: [
          {
            id: 'a',
            text: 'Soviet cosmonauts left the plate behind during a joint mission',
            isMatch: false,
            note: 'Check the lower signatures right beneath the hemispheres—it bears the name of US President Richard Nixon alongside Armstrong, Aldrin, and Collins.',
          },
          {
            id: 'b',
            text: 'NASA banned all military rocket research immediately after Sputnik',
            isMatch: false,
            note: 'Far from ending missile work, Apollo’s huge rocket programme grew straight out of the military contest to throw heavier nuclear warheads farther.',
          },
          {
            id: 'c',
            text: 'Peaceful space triumph grew out of a fierce military missile race',
            isMatch: true,
            note: 'Spot on — Sputnik 1 and Apollo 11 won global prestige in peace, yet every orbital rocket proved long-range nuclear missile reach.',
          },
        ],
        placard:
          'Bolted to Apollo 11’s lunar module leg on 20 July 1969, this brushed steel plaque promised global unity and bore no Stars and Stripes beside its engraved map. Yet behind NASA’s peaceful motto lay fierce Cold War rivalry: the exact engineering race that carried astronauts to the Moon after Sputnik 1 also aimed intercontinental nuclear missiles between Moscow and Washington.',
        revealHeading: 'What Pure Diplomatic Timelines Miss',
        revealsWhatChroniclesMiss:
          'Viewing the Space Race as detached astronomy hides how Sputnik and Apollo stood back-to-back with nuclear deterrence across the wider Cold War.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A moon plaque celebrates scientific brilliance—not the twenty million people killed in proxy wars across Korea, Vietnam, Congo, and Afghanistan.',
        whyItMatters:
          'Crowns Enquiry 7 by uniting both faces of 1945–1991: peaceful scientific marvels alongside global terror and hidden proxy violence.',
      },
    ],
  },

  post_war_britain: {
    unitId: 'post_war_britain',
    title: 'The Unexpected Museum: Six Everyday Objects That Remade Modern Britain',
    subtitle:
      'Examine six everyday physical objects—never shown in your lesson spreads—to test whether twentieth-century British rights were gifted by Parliament or won from below.',
    era: '1897–1995',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: Were Modern British Rights Gifted From Above or Won From Below?',
      prompt:
        'Using everyday physical objects across this unit rather than Acts of Parliament alone, pair one object for each claim below—then write your Curator’s Plaque.',
      writtenRecordsTerm: 'Acts of Parliament',
      claimA: {
        label: 'Claim A · State Reform & Law Built Modern Britain (1897–1995)',
        text: 'Wartime state organisation, new citizenship laws, civil defence planning, and landmark Westminster statutes steadily built a fairer, safer welfare democracy.',
      },
      claimB: {
        label: 'Claim B · Ordinary Citizens Forced Every Breakthrough (1897–1995)',
        text: 'Grassroots campaigning, local boycotts, mass anti-nuclear marches, and working-class solidarity prove public pressure drove Parliament to act.',
      },
      synthesis:
        'Statute books make twentieth-century progress look smooth and top-down, yet six everyday objects expose the tug-of-war behind every law: purple-white-and-green WSPU rosettes turned street dress into defiance, 1942 ration books forged wartime cross-class fairness, navy 1945 passports promised equal imperial citizenship, a 1960 Bristol Omnibus ticket represents the fares withheld in 1963, a Royal Observer Corps Ground Zero Indicator reveals secret nuclear dread, and a yellow 1984 Coal Not Dole badge captures grassroots solidarity in hard times.',
    },
    exhibits: [
      {
        id: 'pwb_01',
        tier: 1,
        lessonIndex: 0,
        name: 'WSPU “Votes for Women” Satin Rosette',
        date: 'c. 1913',
        lessonLink: 'Enquiry 1 · Votes for Women (1897–1918)',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/post_war_britain/museum/pwb_museum_01_wspu_rosette_1913.jpg',
        archive: 'The Women’s Library at LSE (No Known Copyright Restrictions / Public Domain)',
        mysteryClues: [
          { label: 'Colours', value: 'Pleated purple, white, and green satin ribbon sewn into a circular lapel rosette' },
          { label: 'Button', value: 'Central celluloid disc printed in bold capitals: “VOTES FOR WOMEN.”' },
          { label: 'Use', value: 'Pinned onto coats and dresses on trains, high streets, and public suffrage marches' },
        ],
        mysteryPrompt:
          'Why did Suffragettes design a bright three-colour pleated rosette to pin onto everyday coats rather than relying only on written petitions?',
        hypotheses: [
          {
            id: 'a',
            text: 'Parliament issued official cloth badges to all voters in 1913',
            isMatch: false,
            note: 'Parliament never issued suffrage rosettes — women still had zero national votes in 1913.',
          },
          {
            id: 'b',
            text: 'Bold purple, white, and green dress made suffrage impossible to ignore',
            isMatch: true,
            note: 'Spot on — the WSPU chose purple for dignity, white for purity, and green for hope so supporters turned ordinary streets into visible protests.',
          },
          {
            id: 'c',
            text: 'Munitions factories required yellow and green badges for safety',
            isMatch: false,
            note: 'This c. 1913 rosette predated First World War shell factories and carried the WSPU’s purple, white, and green colours.',
          },
        ],
        placard:
          'Pinned to Edwardian coats and hats, this pleated purple, white, and green satin rosette turned ordinary commuters into walking billboards for the Women’s Social and Political Union. By giving supporters unmistakable colours and slogans, the WSPU made votes for women visible on every high street long before MPs passed the 1918 Act.',
        revealHeading: 'What Parliamentary Debates Miss',
        revealsWhatChroniclesMiss:
          'Hansard transcripts record male MPs arguing in Westminster, whereas a worn lapel rosette shows how thousands of ordinary women branded their campaign in public life.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A surviving WSPU rosette proves militant visibility and pride—not whether peaceful NUWSS lobbying or wartime factory work persuaded MPs more in 1918.',
        whyItMatters:
          'Shows how visual branding and public courage kept female suffrage on British streets before women held a single ballot.',
      },
      {
        id: 'pwb_02',
        tier: 2,
        lessonIndex: 1,
        name: 'Ministry of Food Ration Book & 1942–43 Clothing Book',
        date: 'July 1942',
        lessonLink: 'Enquiry 2 · Welfare State & NHS (1939–1948)',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/post_war_britain/museum/pwb_museum_02_ration_clothing_books_1942.jpg',
        archive: 'Imperial War Museums D 11310 (Crown Copyright Expired / Public Domain)',
        mysteryClues: [
          { label: 'Stamp', value: 'Ministry of Food book stamped “ISSUED JULY 1942 • Ealing” with official crown seal' },
          { label: 'Owner', value: 'Handwritten in ink for Janet M. Smart of Gunnersbury Gardens, London W.3' },
          { label: 'Companion', value: 'Paired with a 1942–43 Clothing Book limiting coats, shoes, and wool for rich and poor alike' },
        ],
        mysteryPrompt:
          'Issued five months before the Beveridge Report, how did everyday paper ration and clothing books help prepare British voters for the 1945 Welfare State?',
        hypotheses: [
          {
            id: 'a',
            text: 'Shared wartime rationing convinced voters the state could share fairly',
            isMatch: true,
            note: 'Spot on — watching the state ration food and clothing equally across classes made a universal Welfare State feel both practical and just in 1945.',
          },
          {
            id: 'b',
            text: 'Ration books ended private shops forever under Attlee’s 1945 plan',
            isMatch: false,
            note: 'Private grocers stayed open throughout rationing; Labour nationalised coal, rail, and power—not corner shops.',
          },
          {
            id: 'c',
            text: 'Only wealthy London families qualified for Ministry of Food books',
            isMatch: false,
            note: 'Every British civilian—rich or poor—received the same Ministry of Food ration book and clothing coupons.',
          },
        ],
        placard:
          'Issued in Ealing in July 1942 to Janet M. Smart, these paper Ministry of Food and Board of Trade coupon books governed every meal and winter coat on the British home front. Because rich and poor households queued with identical coupons, wartime rationing proved state planning could protect basic living standards—paving the way for Beveridge and Attlee.',
        revealHeading: 'What Election Manifestos Miss',
        revealsWhatChroniclesMiss:
          'Manifestos list big laws, whereas ink-filled coupon books show the daily wartime habit of “fair shares” that made 1945 voters trust a universal Welfare State.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A 1942 ration book reflects wartime solidarity—not the fierce negotiations Aneurin Bevan faced with BMA doctors before opening the NHS in 1948.',
        whyItMatters:
          'Explains why voters who cheered Churchill on VE Day still backed Labour’s cradle-to-grave reforms two months later.',
      },
      {
        id: 'pwb_03',
        tier: 3,
        lessonIndex: 2,
        name: 'Hardcover Navy British Passport',
        date: '4 September 1945',
        lessonLink: 'Enquiry 3 · Empire Windrush & Pioneers (1948–1959)',
        accreditationCue: 'Complete Enquiry 3 Quick Check (60%+) or Gap Fill',
        image: 'images/post_war_britain/museum/pwb_museum_03_british_passport_1945.jpg',
        archive: 'UK Foreign Office / Wikimedia Commons (Public Domain)',
        mysteryClues: [
          { label: 'Cover', value: 'Stiff navy cloth embossed in gold with the Royal Coat of Arms and “BRITISH PASSPORT”' },
          { label: 'Date', value: 'Top window stamped “-4 SEP 1945” with serial number G O 70240' },
          { label: 'Status', value: 'Same blue-and-gold British passport design held across Britain and Caribbean colonies in 1948' },
        ],
        mysteryPrompt:
          'Why did arriving at Tilbury carrying a hardcover gold-stamped British passport make 1950s “No Blacks, No Dogs, No Irish” window signs such a bitter shock?',
        hypotheses: [
          {
            id: 'a',
            text: 'Caribbean newcomers had to apply for foreign visitor visas first',
            isMatch: false,
            note: 'Under the British Nationality Act 1948, Caribbean passengers were full British citizens, not foreign visa holders.',
          },
          {
            id: 'b',
            text: 'Navy passports guaranteed every holder a free council house on arrival',
            isMatch: false,
            note: 'Passports guaranteed legal entry, work, and voting rights, not automatic council housing—forcing families into private lodgings.',
          },
          {
            id: 'c',
            text: 'Passports proved equal citizenship, yet street racism broke that vow',
            isMatch: true,
            note: 'Spot on — Windrush pioneers carried British passports as equal citizens, exposing the stark gap between statutory law and everyday prejudice.',
          },
        ],
        placard:
          'Stamped in September 1945, this gold-embossed navy passport represents the shared British status affirmed for 800 million people under the British Nationality Act 1948. Caribbean nurses, mechanics, and returning RAF veterans sailed to Britain holding British passports as equal citizens—only to discover that legal status offered no shield against private landlords’ colour bars.',
        revealHeading: 'What Street Signs Miss',
        revealsWhatChroniclesMiss:
          'Hostile 1950s rooming cards treated newcomers as outsiders; holding this navy passport restores the legal truth that Windrush pioneers arrived as British citizens.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A passport cover confirms legal citizenship—not how Caribbean families used “pardner” clubs and Claudia Jones’s Carnival to beat daily exclusion.',
        whyItMatters:
          'Captures the central paradox of post-war Britain: full citizenship on paper colliding with informal racial barriers on British streets.',
      },
      {
        id: 'pwb_04',
        tier: 4,
        lessonIndex: 3,
        name: 'Bristol Omnibus Co. Ltd. Setright Bus Ticket',
        date: 'July 1960',
        lessonLink: 'Enquiry 4 · 1963 Bristol Bus Boycott & Race Laws',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/post_war_britain/museum/pwb_museum_04_bristol_omnibus_ticket_1960.jpg',
        archive: 'Bristol Transport Archive / Wikimedia Commons (CC BY-SA 4.0)',
        mysteryClues: [
          { label: 'Heading', value: 'Cream paper slip printed across the top: “BRISTOL OMNIBUS CO. LTD.”' },
          { label: 'Fare', value: 'Purple ink stamp reading “1 SHILLINGS 3 PENCE • SINGLE • JUL”' },
          { label: 'Small Print', value: 'Footer reads “NOT TRANSFERABLE • Subject to Company Regulations”' },
        ],
        mysteryPrompt:
          'How did refusing to buy tiny cream paper fare slips like this 1s 3d Bristol Omnibus ticket help force Britain’s first Race Relations Acts?',
        hypotheses: [
          {
            id: 'a',
            text: 'Withholding fares cut company revenue and drew national pressure',
            isMatch: true,
            note: 'Spot on — four months of empty seats slashed ticket sales and brought students, Tony Benn, and Harold Wilson into a campaign that reshaped UK law.',
          },
          {
            id: 'b',
            text: 'Bus fares doubled in 1963, sparking a citywide commuter tax strike',
            isMatch: false,
            note: 'The 1963 boycott protested the company’s racist colour bar after Guy Bailey’s rejection—not a fare rise.',
          },
          {
            id: 'c',
            text: 'Conductors refused to print tickets until Parliament raised bus wages',
            isMatch: false,
            note: 'Passengers—led by Bristol’s West Indian community and student allies—stopped buying tickets to defeat the hiring ban.',
          },
        ],
        placard:
          'Punched out of a conductor’s chest-mounted Setright machine for one shilling and three pence, this modest paper slip was the lifeblood of the Bristol Omnibus Company. When 3,000 West Indian residents and white allies walked to work from April to August 1963, millions of unbought tickets forced bosses to drop the colour bar—and pushed Harold Wilson toward the 1965 and 1968 Race Relations Acts.',
        revealHeading: 'What Statute Books Miss',
        revealsWhatChroniclesMiss:
          'Acts of Parliament record Westminster’s final signature, whereas a 1s 3d bus ticket shows the everyday economic lever ordinary Bristolians used to win.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A 1960 bus ticket shows the fare system—not the courage of Guy Bailey’s phone test, student marches, or Sikh conductor Raghbir Singh’s hiring in September 1963.',
        whyItMatters:
          'Turns a four-month civil rights victory into something pocket-sized: every unbought ticket weakened an unjust hiring ban.',
      },
      {
        id: 'pwb_05',
        tier: 5,
        lessonIndex: 4,
        name: 'Royal Observer Corps Ground Zero Indicator (GZI)',
        date: '1960s',
        lessonLink: 'Enquiry 5 · Nuclear Fear, CND & Cold War Culture',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/post_war_britain/museum/pwb_museum_05_roc_ground_zero_indicator.jpg',
        archive: 'Royal Observer Corps Heritage Archive / Wikimedia Commons (CC BY 3.0)',
        mysteryClues: [
          { label: 'Exterior', value: 'White-painted steel drum mounted on a short pole outside underground ROC posts' },
          { label: 'Interior', value: 'Four curved gridded photosensitive paper cards facing North, South, East, and West' },
          { label: 'Mechanism', value: 'Pinhole lenses burned a black dot onto the grid to locate a nuclear fireball’s height and bearing' },
        ],
        mysteryPrompt:
          'Look at the four curved gridded cards inside this metal drum. Why did secret British bunkers rely on pinhole paper cards to measure atomic blasts?',
        hypotheses: [
          {
            id: 'a',
            text: 'Meteorologists tracked rainfall across Yorkshire farm valleys',
            isMatch: false,
            note: 'Rain gauges never used four directional pinhole photographic cards; this ROC instrument recorded nuclear flash bearings.',
          },
          {
            id: 'b',
            text: 'Simple pinhole cards worked without power after a nuclear flash',
            isMatch: true,
            note: 'Spot on — electromagnetic pulses could fry radios and electronics, so ROC crews pulled out scorched paper cards to plot fallout clouds.',
          },
          {
            id: 'c',
            text: 'CND marchers built portable compasses for the Aldermaston walk',
            isMatch: false,
            note: 'The Ground Zero Indicator was secret Home Office equipment bolted above Royal Observer Corps bunkers like York.',
          },
        ],
        placard:
          'Mounted quietly above underground Royal Observer Corps monitoring posts across Britain, this metal drum held four curved photosensitive cards facing the compass points. If a hydrogen bomb detonated, its blinding flash burned a pinhole dot onto the paper grid even if electricity failed—allowing sealed crews at headquarters like York to plot lethal fallout drifting across British towns.',
        revealHeading: 'What Protest Banners Miss',
        revealsWhatChroniclesMiss:
          'CND marches show public fear outside wire fences, while a scorch-card nuclear gauge reveals how seriously Whitehall prepared for catastrophic fallout behind closed doors.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A monitoring gauge shows how state crews planned to measure blasts—not why millions ridiculed the 1980 Protect and Survive indoor-door shelter leaflet.',
        whyItMatters:
          'Exposes the chilling Cold War contrast between secret state fallout tracking and the absence of public bomb shelters for ordinary families.',
      },
      {
        id: 'pwb_06',
        tier: 6,
        lessonIndex: 5,
        isSynthesisExhibit: true,
        name: 'NUM “Coal Not Dole” Miners’ Strike Badge',
        date: '1984–1985',
        lessonLink: 'Enquiry 6 · Equal Pay, Pride, Unions & Disability',
        accreditationCue: 'Complete Enquiry 6 Quick Check (60%+) or Gap Fill',
        image: 'images/post_war_britain/museum/pwb_museum_06_coal_not_dole_badge_1984.jpg',
        archive: 'Social History Pin Collection / Wikimedia Commons (CC BY-SA 4.0)',
        mysteryClues: [
          { label: 'Form', value: 'Small round tin-and-celluloid pin badge sold for coins outside halls and high streets' },
          { label: 'Design', value: 'Bright yellow face with bold black block slogan ringed by red union lettering' },
          { label: 'Purpose', value: 'Sold by supporters across British cities to buy food parcels for striking families' },
        ],
        mysteryPrompt:
          'A tiny round yellow tin pin sold for spare change in London pubs and rallies during 1984–85. Why do historians place this cheap fundraising badge beside landmark Acts of Parliament from 1967 to 1995?',
        hypotheses: [
          {
            id: 'a',
            text: 'Employers handed out yellow safety pins to pit managers in 1984',
            isMatch: false,
            note: 'Read the red rim: this badge was issued by the National Union of Mineworkers to rally public strike support, not by pit managers.',
          },
          {
            id: 'b',
            text: 'Parliament sold commemorative pins to fund the 1970 Equal Pay Act',
            isMatch: false,
            note: 'Westminster never sold strike badges; ordinary citizens and allies bought them to feed striking communities.',
          },
          {
            id: 'c',
            text: 'Grassroots solidarity linked unions and allies beyond one dispute',
            isMatch: true,
            note: 'Spot on — selling badges and shaking buckets united London LGBTQ+ activists (LGSM) with Welsh pit villages, reshaping British equality politics.',
          },
        ],
        placard:
          'Pinned to jackets from South Wales to Islington during the bitter 1984–85 Miners’ Strike, this bright yellow “Coal Not Dole” badge raised food money for striking pit families. When London LGBTQ+ campaigners in Mark Ashton’s LGSM shook collection buckets for Welsh villages, Welsh miners marched at the head of London Pride in 1985—proving solidarity outlasted industrial defeat.',
        revealHeading: 'What Government Files Miss',
        revealsWhatChroniclesMiss:
          'Cabinet papers focus on coal stocks and picket clashes, whereas a penny fundraising badge preserves the cross-community alliances that drove equality from Dagenham to DAN.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A miners’ badge captures 1984–85 solidarity—not the separate legal victories won by Ford Dagenham women (1970), Stonewall (1989), or DAN wheelchair activists (1995).',
        whyItMatters:
          'Crowns Enquiry 6 by showing how ordinary Britons forged alliances across class, race, gender, and sexuality to press for dignity.',
      },
    ],
  },
  spain_new_world: {
    unitId: 'spain_new_world',
    title: 'The Unexpected Museum: Six Objects Across Two Worlds',
    subtitle:
      'Examine six physical artefacts—never shown in your lesson spreads—to test whether Spain built its American empire through daring and steel alone, or through Indigenous worlds, trade tools, and silver extraction.',
    era: 'c1490–c1555',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: What Really Built Spain’s American Empire (c1490–c1555)?',
      prompt:
        'Using the six unseen physical objects across this unit rather than conquistador letters and royal chronicles alone, pair one object that supports each claim below—then write your own Curator’s Plaque.',
      writtenRecordsTerm: 'conquistador letters and royal chronicles',
      claimA: {
        label: 'Claim A · European Navigation, Steel & Royal Power',
        text: 'Spain built its empire primarily from outside—using ocean-going navigation tools, steel weapons, royal mint marks, and imperial wealth extracted straight back to Seville.',
      },
      claimB: {
        label: 'Claim B · Complex Indigenous Worlds & Adaptation',
        text: 'The Americas were never empty wilderness—Taino, Aztec, and Inca societies possessed sophisticated craft, agriculture, and diplomacy, shaping and surviving conquest far more than Spanish boasts admit.',
      },
      synthesis:
        'Royal chronicles make 1490–1555 look like a simple Spanish march, yet six physical objects reveal two complex worlds colliding: a carved Taino zemí exposes deep Caribbean spiritual life; a heavy open-spoke bronze astrolabe reveals both European skill and longitude limits; a volcanic Aztec maize goddess honours the harvests feeding Tenochtitlan; a lacquered Inca kero vessel preserves Andean diplomacy and survival; a gilded parade morion tests the myth of steel invincibility; and a Potosí silver eight-reales coin shows the global bullion boom funded by Andean labour.',
    },
    exhibits: [
      {
        id: 'snw_01',
        tier: 1,
        lessonIndex: 2,
        name: 'Carved Taino Ceremonial Figure (Zemí) with Shell Inlay',
        date: 'c1000–1500 CE',
        lessonLink: 'KT 1.3 · Tainos, Caribs, Gold & Tordesillas (1494)',
        accreditationCue: 'Complete KT 1.3 Quick Check (60%+) or Exam Practice',
        image: 'images/spain_new_world/museum/museum_01_taino_zemi.jpg',
        archive: 'The Metropolitan Museum of Art, New York (CC0)',
        mysteryClues: [
          { label: 'Headpiece', value: 'Flat circular saucer carved above the brow, designed to hold sacred ceremonial snuff' },
          { label: 'Inlay', value: 'Crisp white marine shell teeth carefully set inside dark polished tropical hardwood' },
          { label: 'Survival', value: 'Rare wooden survival preserved in dry caves after colonial destruction' },
        ],
        mysteryPrompt:
          'Look closely at the polished round dish perched atop the head and the crisp white shell teeth inlaid into dark wood. What does this pre-1492 carving challenge about Columbus’s journal descriptions of Taino villages?',
        hypotheses: [
          {
            id: 'a',
            text: 'A European trade gift brought ashore by sailors in 1492',
            isMatch: false,
            note: 'Carved from dense Caribbean hardwood with marine shell teeth, this pre-contact sculpture belonged wholly to Taino spiritual life.',
          },
          {
            id: 'b',
            text: 'A sacred Taino zemí honouring ancestor spirits before contact',
            isMatch: true,
            note: 'Spot on — carved long before Columbus landed, Taino zemís held cohoba snuff on the crown dish during ceremonies guiding chiefs’ decisions.',
          },
          {
            id: 'c',
            text: 'A Spanish tax marker stamped for gold tribute payments across Hispaniola',
            isMatch: false,
            note: 'Columbus’s 1494 gold tribute used small stamped copper tags around the neck—never monumental wooden ancestor sculptures.',
          },
        ],
        placard:
          'Carved from dense tropical hardwood before 1492 and finished with crisp white shell teeth, this Taino zemí supported a flat dish holding cohoba snuff during sacred ceremonies. Spanish writers often portrayed islanders as simple people needing European rule—yet intricate master carvings prove Taino communities led rich spiritual, artistic, and political lives before Columbus arrived.',
        revealHeading: 'What Columbus’s Journal Misses',
        revealsWhatChroniclesMiss:
          'Columbus dismissed Taino hosts as ‘good servants’ ready to obey Spain, whereas skilled hardwood carving reveals organised spiritual authority across the islands.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A surviving zemí reveals artistry and religious belief before 1492—it cannot record exact Taino population numbers or military resistance after Spanish tribute began.',
        whyItMatters:
          'Restores pre-contact Caribbean civilisation alongside early Spanish accounts in KT1.',
      },
      {
        id: 'snw_02',
        tier: 2,
        lessonIndex: 1,
        name: 'Open-Wheel Bronze Mariner’s Astrolabe',
        date: '16th–17th Century Type',
        lessonLink: 'KT 1.2 · Columbus’s First Voyage (1492) & La Navidad',
        accreditationCue: 'Complete KT 1.2 Quick Check (60%+) or Exam Practice',
        image: 'images/spain_new_world/museum/museum_02_mariner_astrolabe.jpg',
        archive: 'Western Australian Maritime Museum (CC BY-SA 4.0)',
        mysteryClues: [
          { label: 'Shape', value: 'Thick cast-bronze wheel cut hollow with open gaps between heavy spokes' },
          { label: 'Pointer', value: 'Pivoting metal sighting arm (alidade) pinned across the centre ring' },
          { label: 'Limit', value: 'Measured north–south latitude from the sun, never east–west longitude' },
        ],
        mysteryPrompt:
          'Notice how thick and hollow this corroded brass wheel is—with huge open gaps instead of a solid engraved plate. Why did Atlantic and Pacific captains rely on this exact cut-out shape?',
        hypotheses: [
          {
            id: 'a',
            text: 'A decorative ship steering wheel prized by mutinous crews aboard ship',
            isMatch: false,
            note: 'At roughly 18 cm across, it fitted easily in one hand to sight the noon sun—far too small to steer a wooden caravel.',
          },
          {
            id: 'b',
            text: 'A royal wax seal press built to stamp papal treaty parchment quickly',
            isMatch: false,
            note: 'Treaties used flat wax seal matrices, never a rotating bronze sighting bar built to measure solar angles at sea.',
          },
          {
            id: 'c',
            text: 'A wind-pierced bronze sighting wheel measuring latitude at sea',
            isMatch: true,
            note: 'Spot on — storm gusts tore thin palace plates out of sailors’ hands, so heavy hollow bronze kept latitude readings steadier on pitching decks.',
          },
        ],
        placard:
          'Recovered from the shipwreck of the Vergulde Draeck, this cast-bronze mariner’s astrolabe shows the rugged open-wheel design Iberian navigators carried across Atlantic and Pacific routes after the 1490s. Heavy bronze stayed steady on rolling decks while hollow spokes prevented trade winds from tipping the angle—helping measure latitude, though east–west longitude stayed dangerously guesswork.',
        revealHeading: 'What Voyage Logs Miss',
        revealsWhatChroniclesMiss:
          'Shipboard journals boast of confident discovery, whereas heavy wind-pierced bronze shows both how clever Renaissance sailors were and how terrifying open-ocean uncertainty felt.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'This surviving instrument comes from a later Dutch East Indiaman wreck, illustrating the type used by Iberian fleets—not an object physically carried aboard Columbus’s Niña.',
        whyItMatters:
          'Explains how Renaissance sailing tools made Atlantic crossings possible—yet left distance errors that misled Columbus and Magellan.',
      },
      {
        id: 'snw_03',
        tier: 3,
        lessonIndex: 6,
        name: 'Aztec Volcanic Basalt Sculpture of Maize Deity (Chicomecoatl)',
        date: 'c1450–1521 CE',
        lessonLink: 'KT 2.3 · Cortés’s Expedition to Mexico (1519) & Tlaxcalans',
        accreditationCue: 'Complete KT 2.3 Quick Check (60%+) or Exam Practice',
        image: 'images/spain_new_world/museum/museum_03_aztec_maize_deity.jpg',
        archive: 'The Metropolitan Museum of Art, New York (CC0)',
        mysteryClues: [
          { label: 'Hands', value: 'Right hand grips two thick rounded ears of corn beside her belt' },
          { label: 'Headdress', value: 'Tall rectangular pleated headdress accented with carved side rosettes' },
          { label: 'Material', value: 'Dense grey volcanic basalt carved smoothly without iron chisels' },
        ],
        mysteryPrompt:
          'Look closely at the twin rounded objects held tightly in her right hand below a towering pleated stone headdress. What core pillar of Tenochtitlan’s power does this goddess celebrate?',
        hypotheses: [
          {
            id: 'a',
            text: 'Steel cannonballs seized during Spanish beach landings near Veracruz',
            isMatch: false,
            note: 'Carved in the late Aztec Empire long before iron weapons arrived, the rounded shapes are double ears of ripe maize corn.',
          },
          {
            id: 'b',
            text: 'Gold ingots mined inside Mexico for Charles I’s distant European wars',
            isMatch: false,
            note: 'Aztecs prized featherwork, jade, and reliable food harvests far higher than European-style gold coin hoards.',
          },
          {
            id: 'c',
            text: 'Ripe ears of maize feeding Tenochtitlan’s city',
            isMatch: true,
            note: 'Spot on — Chicomecoatl honoured the rich maize harvests grown on chinampa lake beds that fed a city larger than London or Seville.',
          },
        ],
        placard:
          'Chiselled from hard volcanic basalt without iron tools, this late Aztec statue depicts Chicomecoatl—Seven Serpent—goddess of ripe maize. Dressed in a tall pleated headdress with rosettes, she clutches twin ears of corn reflecting the chinampa farming system that fed Tenochtitlan’s huge urban population—until the 1521 lake blockade cut canoe food deliveries off.',
        revealHeading: 'What Conquistador Gold Tales Miss',
        revealsWhatChroniclesMiss:
          'Cortés’s letters obsessed over glittering gold rooms, whereas carving a maize goddess in volcanic stone reveals that disciplined farming sustained the Aztec Empire.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A civic maize sculpture illustrates Aztec agriculture and faith—it cannot explain the bitter tribute rivalries that pushed Tlaxcalan allies to join Cortés.',
        whyItMatters:
          'Anchors Tenochtitlan’s strength in chinampa food engineering—showing why cutting supply canoes broke the 1521 siege.',
      },
      {
        id: 'snw_04',
        tier: 4,
        lessonIndex: 9,
        name: 'Polychrome Lacquered Wooden Inca Kero (Feline Head)',
        date: '16th Century',
        lessonLink: 'KT 3.1 · Contact with the Incas (1528), Civil War & Pizarro',
        accreditationCue: 'Complete KT 3.1 Quick Check (60%+) or Exam Practice',
        image: 'images/spain_new_world/museum/museum_04_inca_kero.jpg',
        archive: 'Museo de América, Madrid (CC0)',
        mysteryClues: [
          { label: 'Form', value: 'Hollow drinking vessel sculpted as a snarling feline jaguar or puma head' },
          { label: 'Surface', value: 'Glossy red, black, and white plant-resin lacquer circling the lower rim' },
          { label: 'Survival', value: 'Wood escaped Spanish melting furnaces that destroyed gold goblets' },
        ],
        mysteryPrompt:
          'Stare past the painted fangs down to the bold black-and-white geometric band wrapping the base. Why did Inca lords drink maize beer from paired wooden cups like this before Pizarro arrived?',
        hypotheses: [
          {
            id: 'a',
            text: 'To seal alliances, hospitality, and mit’a duties',
            isMatch: true,
            note: 'Spot on — Inca emperors shared maize beer toasts from paired keros with regional chiefs, holding twelve million subjects together through reciprocity.',
          },
          {
            id: 'b',
            text: 'To test water for smallpox during mountain sieges',
            isMatch: false,
            note: 'Andean people had zero prior knowledge of European smallpox until germs raced south along Inca roads around 1527.',
          },
          {
            id: 'c',
            text: 'To melt silver ore inside high Potosí smelting huts after 1545',
            isMatch: false,
            note: 'Lacquered hardwood would char instantly over refining fires; keros were prestige ritual cups, not mining crucibles.',
          },
        ],
        placard:
          'Sculpted from dense wood and coated in vivid plant-resin mopa-mopa lacquer, this feline-head Inca kero (quero) belonged to sacred Andean ceremony. Emperors drank chicha maize beer from paired keros with local nobles to cement loyalty and mit’a labour obligations. Because Spanish conquerors melted down gold cups instead of wood, keros survived and carried Inca artistry deep into the colonial era.',
        revealHeading: 'What Ransom Inventories Miss',
        revealsWhatChroniclesMiss:
          'Spanish clerks weighed Inca vessels solely as melted gold bars at Cajamarca, whereas wooden keros preserve how diplomacy and mutual duty bound Andean society.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A surviving ceremonial cup shows royal culture and survival—it cannot capture the deadly split between Atahuallpa and Huascar during civil war.',
        whyItMatters:
          'Shows both the sophistication of the pre-conquest Inca state and how Andean identity endured beyond 1532.',
      },
      {
        id: 'snw_05',
        tier: 5,
        lessonIndex: 7,
        name: 'Etched and Gilded Steel Morion Helmet',
        date: 'Late 16th Century',
        lessonLink: 'KT 2.4 · The Fall of Tenochtitlan (1521) & Surrender',
        accreditationCue: 'Complete KT 2.4 Quick Check (60%+) or Exam Practice',
        image: 'images/spain_new_world/museum/museum_05_spanish_morion.jpg',
        archive: 'The Metropolitan Museum of Art, New York (CC0)',
        mysteryClues: [
          { label: 'Shape', value: 'High arched central steel fin sweeping sharply into pointed front and back brims' },
          { label: 'Finish', value: 'Gilded etched bands and brass rosette rivets decorating the skull' },
          { label: 'Date Check', value: 'Mainly popular after 1550 for guards, not early 1519 marches' },
        ],
        mysteryPrompt:
          'Look closely at the towering gilded fin and gleaming brass rivets. Why should historians be cautious before picturing Cortés’s 1519 soldiers wearing helmets exactly like this one?',
        hypotheses: [
          {
            id: 'a',
            text: 'It was hammered inside Tenochtitlan from silver bullion',
            isMatch: false,
            note: 'Forged from European steel with etched gold decoration, this helmet shows European parade armoury rather than Andean metallurgy.',
          },
          {
            id: 'b',
            text: 'Ornate morions peaked after 1550, not on 1519 marches',
            isMatch: true,
            note: 'Spot on — later art froze the morion as the conquest icon, yet early marches relied heavily on lighter steel caps, quilted Indigenous cotton, and thousands of allies.',
          },
          {
            id: 'c',
            text: 'Tall steel combs shielded soldiers completely from deadly smallpox',
            isMatch: false,
            note: 'European armies survived smallpox through earlier childhood exposure—never because of helmet design.',
          },
        ],
        placard:
          'Hammered from steel with etched gold bands and brass rosette rivets, this late sixteenth-century morion shaped the classic image of Spanish conquistadors. Its sweeping comb deflected downward strikes while leaving ears clear for orders. Yet historians note early expeditions like Cortés’s and Pizarro’s wore plainer helmets—and often swapped roasting steel for quilted Indigenous cotton armour.',
        revealHeading: 'What Popular Paintings Exaggerate',
        revealsWhatChroniclesMiss:
          'Heroic later paintings make gleaming steel appear unbeatable, whereas dating real armour proves steel alone never won Mexico or Peru.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A parade-grade royal guard helmet illustrates European metalcraft and status—not what ordinary exhausted foot soldiers actually wore during lake sieges.',
        whyItMatters:
          'Helps students evaluate visual reliability and avoid simplistic ‘steel won everything’ exam answers.',
      },
      {
        id: 'snw_06',
        tier: 6,
        isSynthesisExhibit: true,
        lessonIndex: 12,
        name: 'Potosí Mint Silver 8-Reales Coin (“Piece of Eight”)',
        date: 'c1621–1665 (Successor Minting)',
        lessonLink: 'KT 3.4 · Potosí & Zacatecas (1545–46) & La Paz (1548)',
        accreditationCue: 'Complete KT 3.4 Quick Check (60%+) or Exam Practice',
        image: 'images/spain_new_world/museum/museum_06_potosi_8_reales.jpg',
        archive: 'Wikimedia Commons (CC BY-SA 4.0)',
        mysteryClues: [
          { label: 'Mintmark', value: 'Crisp stamped letter ‘P’ on the left arm of the cross marking Potosí mint' },
          { label: 'Arms', value: 'Quartered castles of Castile and lions of León around a Jerusalem cross' },
          { label: 'Weight', value: 'Heavy ~27g solid silver disc accepted from London to China' },
        ],
        mysteryPrompt:
          'Spot the bold capital ‘P’ resting beside Castile’s castles and León’s lions on this hammered silver disc. Why did coins carrying this mark simultaneously enrich and weaken Spain?',
        hypotheses: [
          {
            id: 'a',
            text: 'It fuelled global trade yet sparked Spanish inflation',
            isMatch: true,
            note: 'Spot on — trusted worldwide, pieces of eight nonetheless drove rising prices inside Spain and flowed straight out to foreign war bankers.',
          },
          {
            id: 'b',
            text: 'It was banned across Europe under the 1494 Treaty of Tordesillas',
            isMatch: false,
            note: 'Tordesillas divided discovery zones in 1494; European, Ottoman, and Asian merchants eagerly accepted pure Potosí silver.',
          },
          {
            id: 'c',
            text: 'It replaced maize, potatoes, and cattle across Mexico and Peru',
            isMatch: false,
            note: 'Maize, potatoes, cattle, and sugar sustained colonies daily; silver coins financed global trade and crown debt.',
          },
        ],
        placard:
          'Hammered at the Potosí mint (mintmark ‘P’, assayer ‘E’) under Philip IV from ore first struck in 1545, this heavy 8-reales coin carried Castile’s castles and León’s lions around a Jerusalem cross. Extracted through brutal mit’a drafts and toxic mercury refining, Potosí silver became the first global currency—yet triggered inflation and drained wealth into foreign war loans.',
        revealHeading: 'What Treasure Fleet Lists Miss',
        revealsWhatChroniclesMiss:
          'Seville shipping ledgers celebrate towering bullion totals, whereas tracing one ‘P’-stamped coin exposes both Andean human cost and Spain’s inflation trap.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Struck under Philip IV in the seventeenth century, this coin shows Potosí’s lasting global legacy—not the exact earliest 1545–55 cob dies.',
        whyItMatters:
          'Unifies KT3 by linking Cerro Rico mines, forced mit’a labour, global trade, and Spain’s fragile economy inside a single pocket-sized disc.',
      },
    ],
  },
  british_america: {
    unitId: 'british_america',
    title: 'British America, 1713–83',
    subtitle:
      'Examine six genuine artefacts from across British America—spanning Atlantic silver coins, plantation culture, colonial cartoons, boycotts, propaganda, and Black Loyalist freedom passes.',
    era: '1713–1783',
    keyStage: 'GCSE',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: What Transformed British America (1713–83)?',
      prompt:
        'Using the six physical objects across this unit alongside political treaties, pair one object supporting each claim below—then write your own Curator’s Plaque.',
      writtenRecordsTerm: 'acts of Parliament and political speeches',
      claimA: {
        label: 'Claim A · Commerce, Print & Colonial Resistance',
        text: 'British America broke apart mainly because booming trade, print culture, boycotts, and political propaganda turned divided provinces into a defiant Atlantic alliance.',
      },
      claimB: {
        label: 'Claim B · Unequal Freedom & Human Cost',
        text: 'Behind slogans of liberty, the real story of 1713–83 was fought over enslavement, cultural survival, broken alliances, and who actually won freedom in exile.',
      },
      synthesis:
        'Acts of Parliament make 1713–83 look like a neat political march to independence, yet six objects reveal competing pressures: a 1739 Spanish silver Piece of Eight proves British colonies depended on global silver trade vulnerable to pirates and smugglers; The Old Plantation preserves enslaved African culture beneath harsh slave codes; Franklin’s Join, or Die woodcut proves unity first served Britain against France; a Stamp Act repeal teapot shows kitchen boycotts squeezing London factories; Revere’s Bloody Massacre engraving bends facts into continental outrage; and Cato Ramsay’s 1783 Birch Certificate testifies to fragile hard-won Black Loyalist freedom.',
    },
    exhibits: [
      {
        id: 'ba_01',
        tier: 1,
        lessonIndex: 1,
        name: 'Spanish Silver Eight-Reales Coin (“Piece of Eight”)',
        date: '1739',
        lessonLink: 'KT 1.2 · Atlantic Trade, Piracy & Governor Spotswood (1713–22)',
        accreditationCue: 'Complete KT 1.2 Quick Check (60%+) or Exam Practice',
        image: 'images/british_america/museum_01_piece_of_eight.jpg',
        archive: 'Mexico City Mint • Wikimedia Commons (Public Domain)',
        mysteryClues: [
          { label: 'Two Globes', value: 'Twin crowned globes above ocean waves stamped VTRAQUE VNUM (“both are one”) and date 1739' },
          { label: 'Mint Mark', value: 'M° mark of Mexico City beneath the Pillars of Hercules — stamped “8” for eight reales' },
          { label: 'Colonial Use', value: 'Because Britain banned colonial mints, merchants and pirates alike traded Spanish silver coins' },
        ],
        mysteryPrompt:
          'This silver coin carries King Philip V of Spain’s crest and the date 1739. Why was Spanish silver legal everyday money across British America and a prized pirate target?',
        hypotheses: [
          {
            id: 'a',
            text: 'Britain starved colonies of silver coins',
            isMatch: true,
            note: 'Spot on — mercantilism drained coin back to London, so colonists, smugglers, and Atlantic pirates relied on Spanish silver “Pieces of Eight” to settle debts and pay crews.',
          },
          {
            id: 'b',
            text: 'Spain ruled Boston and Virginia directly under Philip V until 1776',
            isMatch: false,
            note: 'Boston and Virginia were British colonies; foreign Spanish silver filled the coin gap left by strict British currency rules.',
          },
          {
            id: 'c',
            text: 'Parliament banned colonists from touching any metal currency after 1713',
            isMatch: false,
            note: 'Parliament restricted local paper money and mints, forcing traders to rely on trusted Spanish silver coins.',
          },
        ],
        placard:
          'Struck at Mexico City Mint in 1739 under King Philip V, this silver eight-reales coin—known worldwide as a “Piece of Eight” or Pillar Dollar—shows twin globes between the Pillars of Hercules. Because Britain banned colonial mints and drained coin to London, Spanish silver became everyday currency across British America and the richest cargo sought by Atlantic pirates and Caribbean smugglers.',
        revealHeading: 'What Customs Ledgers Miss',
        revealsWhatChroniclesMiss:
          'Official British trade records imply a neat closed empire, yet a single silver coin proves American commerce, piracy, and smuggling ran across rival imperial borders.',
        limitHeading: 'Limits of This Coin',
        evidenceLimit:
          'Minting in 1739 proves steady silver circulation, not which exact port pocketed this particular disc—or how enslaved workers received zero share of its wealth.',
        whyItMatters:
          'Connects KT 1.2 piracy suppression directly to KT 1.5 smuggling and Britain’s later 1764 Currency Act.',
      },
      {
        id: 'ba_02',
        tier: 2,
        lessonIndex: 2,
        name: 'The Old Plantation (South Carolina Watercolour)',
        date: 'c.1785–1795',
        lessonLink: 'KT 1.3 · Transatlantic Slavery, Plantations & Colonial Society (1713–41)',
        accreditationCue: 'Complete KT 1.3 Quick Check (60%+) or Exam Practice',
        image: 'images/british_america/plate_rice_plantation_sc.jpg',
        archive: 'Abby Aldrich Rockefeller Folk Art Museum, Williamsburg (Public Domain)',
        mysteryClues: [
          { label: 'Instruments', value: 'A stringed gourd banjo (mbanza) and percussion gourd drum played outside quarters' },
          { label: 'Dress', value: 'Crisp patterned headwraps and scarves linking coastal Carolina directly to West African heritage' },
          { label: 'Perspective', value: 'Painted by a white planter—capturing culture while omitting daily plantation violence' },
        ],
        mysteryPrompt:
          'Study the stringed gourd instrument, drum, and headwraps painted outside these wooden plantation quarters. What does this rare image reveal—and what does it hide?',
        hypotheses: [
          {
            id: 'a',
            text: 'Enslaved people held equal legal rights and leisure time with planters',
            isMatch: false,
            note: 'Colonial slave codes stripped enslaved Africans of marriage, property, literacy, and legal testimony; this single gathering omits harsh daily coercion.',
          },
          {
            id: 'b',
            text: 'Enslaved Africans kept West African music alive',
            isMatch: true,
            note: 'Correct — even under strict slave codes and the 1740 Negro Act banning drums, families safeguarded African instruments, dress, and dignity.',
          },
          {
            id: 'c',
            text: 'South Carolina relied on European folk musicians instead of African labour',
            isMatch: false,
            note: 'West African captives built Carolina’s rice wealth and carried the musical traditions depicted right here.',
          },
        ],
        placard:
          'Attributed to planter John Rose in Beaufort County, South Carolina around 1785–95, The Old Plantation offers one of the rarest early depictions of enslaved Africans gathered outside working hours. Beside wooden quarters, musicians play an African-derived gourd banjo and drum—proof that African heritage survived beneath harsh colonial slave codes and the 1740 Negro Act.',
        revealHeading: 'What Law Codes Miss',
        revealsWhatChroniclesMiss:
          'Plantation ledgers and slave statutes describe Africans only as labour or threats, whereas this watercolour preserves living music, style, and community resilience.',
        limitHeading: 'Limits of This Painting',
        evidenceLimit:
          'Painted by a white enslaver after 1783, its calm mood leaves out field toil, punishment, and family separation—requiring careful provenance scrutiny.',
        whyItMatters:
          'Grounds KT 1.3 and KT 1.4 in real human culture surviving under Britain’s plantation economy.',
      },
      {
        id: 'ba_03',
        tier: 3,
        lessonIndex: 6,
        name: 'Benjamin Franklin’s “JOIN, or DIE.” Woodcut',
        date: '9 May 1754',
        lessonLink: 'KT 2.2 · The Enlightenment & Benjamin Franklin (1742–64)',
        accreditationCue: 'Complete KT 2.2 Quick Check (60%+) or Exam Practice',
        image: 'images/british_america/plate_join_or_die.jpg',
        archive: 'Library of Congress / Wikimedia Commons (Public Domain)',
        mysteryClues: [
          { label: 'Segments', value: 'Eight severed snake pieces labelled SC, NC, V, M, P, NJ, NY, and NE' },
          { label: 'Date Check', value: 'First printed in May 1754—eleven years BEFORE the Stamp Act crisis' },
          { label: 'Afterlife', value: 'Recycled across newspapers in 1765 and 1774 against Parliament itself' },
        ],
        mysteryPrompt:
          'Read the initials beside each chopped piece of snake. Who did Benjamin Franklin originally warn divided colonies to unite against in May 1754?',
        hypotheses: [
          {
            id: 'a',
            text: 'French forces and their allies in 1754',
            isMatch: true,
            note: 'Spot on — Franklin published this to rally support for Britain and his 1754 Albany Plan; only later did Patriot printers aim it against London.',
          },
          {
            id: 'b',
            text: 'King George III during the 1776 Declaration of Independence',
            isMatch: false,
            note: 'George III did not even become king until 1760—six years after Franklin first printed this cartoon in Philadelphia.',
          },
          {
            id: 'c',
            text: 'Blackbeard and Atlantic pirates off North Carolina',
            isMatch: false,
            note: 'Blackbeard died in 1718, thirty-six years before the Pennsylvania Gazette printed Join, or Die.',
          },
        ],
        placard:
          'Published by Benjamin Franklin in the Pennsylvania Gazette on 9 May 1754, Join, or Die is the earliest famous political cartoon in British America. Sliced into eight labelled colonial regions from South Carolina to New England, it backed Franklin’s Albany Plan for shared frontier defence against France—yet jealous assemblies rejected unity until British taxes hit a decade later.',
        revealHeading: 'What Treaties Miss',
        revealsWhatChroniclesMiss:
          'Shows how cheap colonial newspapers turned complex defence arguments into one unforgettable visual warning ordinary readers grasped instantly.',
        limitHeading: 'Limits of This Cartoon',
        evidenceLimit:
          'Franklin’s plea did not persuade assemblies to share power in 1754—colonial division persisted until 1765 and 1774.',
        whyItMatters:
          'Connects KT 2.2 print culture and Franklin’s statesmen role straight across to KT 3 revolutionary unity.',
      },
      {
        id: 'ba_04',
        tier: 4,
        lessonIndex: 10,
        name: '“Stamp Act Repeal’d” Creamware Teapot',
        date: 'c.1766',
        lessonLink: 'KT 2.6 · Postwar Relations, War Debt & the Sugar Act (1763–64)',
        accreditationCue: 'Complete KT 2.6 Quick Check (60%+) or Exam Practice',
        image: 'images/british_america/plate_stamp_act_teapot.jpg',
        archive: 'Peabody Essex Museum (Wikimedia Commons, CC BY-SA)',
        mysteryClues: [
          { label: 'Inscription', value: 'Hand-painted bold red lettering inside a floral wreath: “Stamp Act Repeal’d”' },
          { label: 'Origin', value: 'Manufactured in English potteries specifically to win back American buyers' },
          { label: 'Blind Spot', value: 'Celebration hides Parliament’s Declaratory Act passed the very same month' },
        ],
        mysteryPrompt:
          'Why did a pottery factory in England rush to paint “Stamp Act Repeal’d” across a teapot aimed at American kitchens in 1766?',
        hypotheses: [
          {
            id: 'a',
            text: 'Parliament had already granted the thirteen colonies full independence',
            isMatch: false,
            note: 'Independence lay ten years away in 1776; in March 1766, Parliament passed the Declaratory Act claiming full authority over America.',
          },
          {
            id: 'b',
            text: 'Boycotts squeezed English factories to back repeal',
            isMatch: true,
            note: 'Correct — non-importation agreements squeezed English weavers and potters hard enough to push Parliament into repealing the Stamp Act inside a year.',
          },
          {
            id: 'c',
            text: 'American colonists banned tea forever after March 1766',
            isMatch: false,
            note: 'Celebratory teapots prove colonists welcomed British goods back briefly—until the 1767 Townshend Duties reignited boycotts.',
          },
        ],
        placard:
          'Produced in English creamware right after March 1766, this teapot celebrates Parliament’s repeal of the hated Stamp Act. American boycotts had choked sales for Staffordshire potters and Manchester cloth makers, forcing British merchants to pressure MPs into backing down—yet joyful drinkers largely ignored the Declaratory Act claiming Parliament’s right to bind America “in all cases whatsoever.”',
        revealHeading: 'What Parliamentary Votes Miss',
        revealsWhatChroniclesMiss:
          'An everyday teapot brings transatlantic economic leverage to life, showing how colonial kitchen choices forced Westminster to retreat.',
        limitHeading: 'Limits of This Object',
        evidenceLimit:
          'Celebration teapots reflect brief goodwill in 1766 rather than the simmering constitutional clash that flared again in 1767.',
        whyItMatters:
          'Proves why boycotts and merchant pressure worked—and explains why colonists felt confident confronting London again.',
      },
      {
        id: 'ba_05',
        tier: 5,
        lessonIndex: 11,
        name: 'Paul Revere’s “The Bloody Massacre” Engraving',
        date: 'March 1770',
        lessonLink: 'KT 3.1 · Stamp Act, Townshend Duties & Boston Massacre (1765–70)',
        accreditationCue: 'Complete KT 3.1 Quick Check (60%+) or Exam Practice',
        image: 'images/british_america/plate_boston_massacre_revere.jpg',
        archive: 'Library of Congress / Wikimedia Commons (Public Domain)',
        mysteryClues: [
          { label: 'Background Sign', value: 'Custom House mockingly relabelled “BUTCHER’S HALL” above the firing redcoats' },
          { label: 'Missing Weapons', value: 'Snowballs, ice chunks, and clubs thrown by the angry crowd are completely erased' },
          { label: 'Victim List', value: 'Bottom caption names five dead civilians including African–Wampanoag sailor Crispus Attucks' },
        ],
        mysteryPrompt:
          'Look above the soldiers’ heads for the sign reading “BUTCHER’S HALL” and at the neat redcoat firing line. Why did Paul Revere distort what happened on King Street?',
        hypotheses: [
          {
            id: 'a',
            text: 'He lacked paper large enough to sketch snowballs and crowd members',
            isMatch: false,
            note: 'Revere packed dense verse, buildings, and even a grieving dog into the frame; omitting crowd weapons was a deliberate persuasive choice.',
          },
          {
            id: 'b',
            text: 'He was hired by King George III to defend Captain Preston in court',
            isMatch: false,
            note: 'John Adams defended Captain Preston in court; Patriot silversmith Revere printed furious anti-British propaganda.',
          },
          {
            id: 'c',
            text: 'To turn a messy clash into anti-British propaganda',
            isMatch: true,
            note: 'Spot on — bright daylight, neat volleys, and “Butcher’s Hall” transformed five tragic deaths into a continent-wide rallying symbol.',
          },
        ],
        placard:
          'Engraved by Boston silversmith Paul Revere days after 5 March 1770, The Bloody Massacre simplified a dark, chaotic clash into blistering Patriot propaganda. Beneath a mocking “Butcher’s Hall” sign, redcoats shoot calmly into helpless citizens, while mourning verse names five dead—including Crispus Attucks. In court, lawyer John Adams defended Captain Preston by insisting “facts are stubborn things.”',
        revealHeading: 'What Trial Transcripts Miss',
        revealsWhatChroniclesMiss:
          'Trial verdicts acquitted most soldiers, yet Revere’s vivid print shows how outrage—not courtroom nuance—shaped American memory across all thirteen colonies.',
        limitHeading: 'Limits of This Print',
        evidenceLimit:
          'As overt political propaganda copied partly from Henry Pelham, it cannot be trusted as an accurate diagram of King Street’s clash.',
        whyItMatters:
          'Anchors KT 3.1 propaganda analysis alongside Crispus Attucks and John Adams’s defence.',
      },
      {
        id: 'ba_06',
        tier: 6,
        lessonIndex: 15,
        isSynthesisExhibit: true,
        name: 'Cato Ramsay’s Birch Certificate Freedom Pass',
        date: '21 April 1783',
        lessonLink: 'KT 3.5 · Aftermath: Slavery, Indigenous Peoples & Loyalists (1775–83+)',
        accreditationCue: 'Complete KT 3.5 Quick Check (60%+) or Exam Practice',
        image: 'images/british_america/plate_book_of_negroes.jpg',
        archive: 'National Archives / Wikimedia Commons (Public Domain)',
        mysteryClues: [
          { label: 'Handwritten Name', value: 'Ink script fills the blank line for Cato Ramsay, naming him free to sail' },
          { label: 'Date & Authority', value: 'Dated New-York, 21st April 1783 under order of Sir Guy Carleton and General Birch' },
          { label: 'Destination', value: 'Grants explicit permission “to go to Nova-Scotia, or wherever else He may think proper”' },
        ],
        mysteryPrompt:
          'Why did British officers in New York hand out printed freedom passes like Cato Ramsay’s certificate right as Britain lost the War of Independence?',
        hypotheses: [
          {
            id: 'a',
            text: 'To tax departing white Patriots leaving Boston after 1775',
            isMatch: false,
            note: 'The certificate explicitly names an escaped formerly enslaved man granted permission to leave British lines for Nova Scotia.',
          },
          {
            id: 'b',
            text: 'To enforce Thomas Jefferson’s plan ending southern slavery in 1783',
            isMatch: false,
            note: 'Patriot leaders demanded Britain return runaway enslaved people; Sir Guy Carleton refused for anyone who joined before peace.',
          },
          {
            id: 'c',
            text: 'To honour wartime promises to Black Loyalists',
            isMatch: true,
            note: 'Correct — issued alongside the Book of Negroes (3,000+ names), Birch Certificates shielded refugees from re-enslavement on New York docks.',
          },
        ],
        placard:
          'Dated New York, 21 April 1783, this Birch Certificate guaranteed Cato Ramsay Sir Guy Carleton’s permission to sail free to Nova Scotia. Printed alongside the Book of Negroes ledger recording over 3,000 Black Loyalists, such fragile papers blocked Patriot demands to return wartime escapees—though many freed exiles faced cold winters and unequal land plots in Birchtown.',
        revealHeading: 'What Peace Treaties Miss',
        revealsWhatChroniclesMiss:
          'While grand treaties redraw national borders, one ink-signed passport preserves an individual formerly enslaved man’s name and legal claim to liberty.',
        limitHeading: 'Limits of This Document',
        evidenceLimit:
          'A British evacuation pass proves departure freedom—not whether recipients later received fair farmland or equality inside Nova Scotia.',
        whyItMatters:
          'Completes British America by testing who truly gained liberty in 1783.',
      },
    ],
  },
  ks3_local_history_detective: {
    unitId: 'ks3_local_history_detective',
    title: 'Local History Detective Toolkit',
    era: 'AD 43 – Present',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: What Reveals a Place Best — Official Records or Everyday Traces?',
      prompt:
        'Using the six places and archival photographs from the Full Gallery QR (or class whiteboard), pair one official or planned trace with one lived everyday record—then write your own Curator’s Plaque.',
      writtenRecordsTerm: 'council minutes',
      claimA: {
        label: 'Claim A · Planned Layers & Civic Records',
        text: 'Official plans, grand chimneys, and city monuments explain how Britain’s streets were built, funded, and reshaped from above.',
      },
      claimB: {
        label: 'Claim B · Lived Evidence & Contested Memory',
        text: 'Canals, wartime street photographs, dockside crews, and revised plaques expose ordinary survival and changing public verdicts.',
      },
      synthesis:
        'Good local history pairs both. Milton Keynes’s grid, Wolverton’s 1811 aqueduct, Cox’s Stack, and Edinburgh’s Melville Monument reveal planning and civic ambition, while Belfast’s Blitz rubble clearance and Cardiff’s coal-dock crews foreground ordinary survival and missing voices.',
    },
    exhibits: [
      {
        id: 'lhd_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Central Milton Keynes Grid Boulevard',
        date: '1967–Today',
        lessonLink: 'Enquiry 1 · Peeling Back the Map',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/ks3_local_history_detective/lhd_l1_mk_grid.jpg',
        archive: 'Wikimedia Commons (CC BY-SA 3.0)',
        mysteryClues: [
          { label: 'Layout', value: 'Wide straight dual carriageways and modern glass halls' },
          { label: 'Date', value: 'Designated across 22,000 acres in January 1967' },
          { label: 'Clue', value: 'Older villages and Roman A5 still run nearby' },
        ],
        mysteryPrompt:
          'Why can a town that looks brand-new from the road still be a rich historical palimpsest?',
        hypotheses: [
          {
            id: 'a',
            text: 'Because builders demolished every single village inside the district',
            isMatch: false,
            note: 'No — 1967 planners kept Bradwell Abbey, thirteen older villages, and Watling Street inside the new map.',
          },
          {
            id: 'b',
            text: 'Older roads and villages survived below',
            isMatch: true,
            note: 'Correct — map regression shows Roman, medieval, canal, and railway layers surviving beneath the grid.',
          },
          {
            id: 'c',
            text: 'Because no one farmed north Buckinghamshire before 1967 arrived',
            isMatch: false,
            note: 'No — Domesday Book lists active ploughlands and mills here nearly nine centuries before 1967.',
          },
        ],
        placard:
          'Central Milton Keynes looks gleaming and brand new — yet peeling back the 1967 grid uncovers Roman Watling Street, thirteen older parishes, Bradwell Abbey, and Victorian Wolverton.',
        revealHeading: 'Continuity Inside Rapid Change',
        revealText: 'Even Britain’s newest planned city carries layered centuries beneath its smooth grey roads.',
        debateSide: 'claimA',
      },
      {
        id: 'lhd_03',
        tier: 2,
        lessonIndex: 1,
        name: 'Cox’s Stack, Camperdown Works (Lochee)',
        date: '1866',
        lessonLink: 'Enquiry 2 · Adopt a House in Dundee',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/ks3_local_history_detective/lhd_l2_coxs_stack.jpg',
        archive: 'Wikimedia Commons (CC BY-SA 4.0)',
        mysteryClues: [
          { label: 'Height', value: '86 metres of patterned red and blue brick' },
          { label: 'Purpose', value: 'Vented smoke from 29 steam boilers at Camperdown Works' },
          { label: 'Design', value: 'Built to resemble an ornate Italian bell tower' },
        ],
        mysteryPrompt:
          'Why did Cox Brothers spend heavily to decorate a factory chimney like an Italian tower?',
        hypotheses: [
          {
            id: 'a',
            text: 'To broadcast wealth and civic pride',
            isMatch: true,
            note: 'Correct — Dundee’s jute giants turned practical coal chimneys into towering statements of global commercial power.',
          },
          {
            id: 'b',
            text: 'Because city inspectors banned plain round brick chimneys in 1866',
            isMatch: false,
            note: 'No — patterned Italianate brickwork was a costly design choice, not a legal safety requirement.',
          },
          {
            id: 'c',
            text: 'To hide the stack from merchant ships entering the River Tay',
            isMatch: false,
            note: 'No — its height and decorative arches made it deliberately unmistakable for miles around.',
          },
        ],
        placard:
          'Rising 86 metres above Lochee, Cox’s Stack celebrates the wealth of Dundee’s jute boom. Pair it with 1901 census sheets and school logbooks to uncover the families and half-timers who kept those twenty-nine boilers running.',
        revealHeading: 'Skyline Pride vs Street Records',
        revealText: 'Bricks show the owners’ ambition; census schedules and logbooks reveal the workers’ daily lives.',
        debateSide: 'claimA',
      },
      {
        id: 'lhd_04',
        tier: 3,
        lessonIndex: 2,
        name: 'Belfast Blitz Street Rubble Clearance',
        date: 'April 1941',
        lessonLink: 'Enquiry 3 · Total War in Belfast',
        accreditationCue: 'Complete Enquiry 3 Quick Check (60%+) or Gap Fill',
        image: 'images/ks3_local_history_detective/lhd_l3_belfast_blitz.jpg',
        archive: 'Imperial War Museums / Crown Copyright (IWM H9464, PD)',
        mysteryClues: [
          { label: 'Date', value: 'Taken after Easter Tuesday, 15–16 April 1941' },
          { label: 'Setting', value: 'Shattered brick terraces in Belfast during total war' },
          { label: 'Context', value: 'Too few shelters and guns guarded the city' },
        ],
        mysteryPrompt:
          'Why did Belfast experience such severe devastation when air raids struck in April 1941?',
        hypotheses: [
          {
            id: 'a',
            text: 'The city had closed its fire brigade permanently before the war',
            isMatch: false,
            note: 'No — local crews fought desperately alongside thirteen engines sent north from neutral Ireland.',
          },
          {
            id: 'b',
            text: 'Planners assumed Belfast lay out of range',
            isMatch: true,
            note: 'Correct — planners left far too few shelters and guns assuming the city lay too far west for heavy raids.',
          },
          {
            id: 'c',
            text: 'Ships at Harland and Wolff blocked every street in central Belfast',
            isMatch: false,
            note: 'No — the severe toll stemmed from thin air defences, broken water mains, and exposed brick streets.',
          },
        ],
        placard:
          'This Imperial War Museums photograph (H9464) shows total war reaching Belfast’s doorstep. Over 700 civilians died on Easter Tuesday, sparking nightly hillside walks by ditchers and cross-border fire aid.',
        revealHeading: 'When War Reached Home Streets',
        revealText: 'Unlike 1914–1918 memorials recording distant graves, 1941 photographs capture homes struck directly.',
        debateSide: 'claimB',
      },
      {
        id: 'lhd_05',
        tier: 4,
        lessonIndex: 3,
        name: 'Coal Ships & Merchant Crews at Cardiff Docks',
        date: 'c. 1890s–1920s',
        lessonLink: 'Enquiry 4 · Oral History in Cardiff',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/ks3_local_history_detective/lhd_l4_cardiff_docks.jpg',
        archive: 'Archival photographer (Public Domain)',
        mysteryClues: [
          { label: 'Export', value: 'Welsh steam coal sailed across every ocean' },
          { label: 'Community', value: 'Tiger Bay lay directly behind these coal cranes' },
          { label: 'Silence', value: 'Official dock files logged tons, not neighbours' },
        ],
        mysteryPrompt:
          'Why does a port photograph like this need to be paired with Butetown oral histories?',
        hypotheses: [
          {
            id: 'a',
            text: 'Because dock cameras could never capture brick warehouses clearly',
            isMatch: false,
            note: 'No — ships, cranes, and quay buildings appear clearly; what disappears is residents’ daily spoken life.',
          },
          {
            id: 'b',
            text: 'Because historians stopped trusting Welsh shipping dates after 1960',
            isMatch: false,
            note: 'No — dock tonnage and dates remain reliable; oral history adds missing community perspectives.',
          },
          {
            id: 'c',
            text: 'Dock records missed residents’ daily lives',
            isMatch: true,
            note: 'Correct — coal ledgers and housing surveys left out Tiger Bay’s warmth, languages, and community ties.',
          },
        ],
        placard:
          'Coal ships made Cardiff one of the busiest ports on earth — yet dock archives measured cargo while 1988 oral history tapes preserved the multicultural streets behind Bute Docks.',
        revealHeading: 'Cargo vs Community',
        revealText: 'Shipping photos reveal global scale; kitchen-table tapes reveal the neighbours who built Tiger Bay.',
        debateSide: 'claimB',
      },
      {
        id: 'lhd_06',
        tier: 5,
        lessonIndex: 4,
        name: 'Melville Monument, St Andrew Square',
        date: '1827 / 2020s Plaque',
        lessonLink: 'Enquiry 5 · Statues & Public Memory',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/ks3_local_history_detective/lhd_l5_melville_monument.jpg',
        archive: 'Wikimedia Commons (CC BY-SA 4.0)',
        mysteryClues: [
          { label: 'Structure', value: 'Tall sandstone column in Edinburgh’s New Town' },
          { label: 'Subject', value: 'Honours Henry Dundas, 1st Viscount Melville' },
          { label: 'Approach', value: 'Kept outdoors beside a revised factual plaque' },
        ],
        mysteryPrompt:
          'How did Edinburgh’s response to the Melville Monument differ from Bristol’s choice for Colston?',
        hypotheses: [
          {
            id: 'a',
            text: 'Edinburgh kept it standing with a plaque',
            isMatch: true,
            note: 'Correct — Edinburgh followed retain-and-explain outdoors, while Bristol moved Colston horizontally inside M Shed.',
          },
          {
            id: 'b',
            text: 'Edinburgh shipped the sandstone column to Bristol’s M Shed gallery',
            isMatch: false,
            note: 'No — the column remains standing in St Andrew Square with updated historical context.',
          },
          {
            id: 'c',
            text: 'Edinburgh removed every statue built across Scotland before 1900',
            isMatch: false,
            note: 'No — Edinburgh kept the listed column standing while debating clearer wording on its plaque.',
          },
        ],
        placard:
          'Standing high above St Andrew Square since 1827, the Melville Monument shows retain-and-explain in action — contrasting sharply with Bristol’s decision to move Colston indoors.',
        revealHeading: 'History vs Public Memory',
        revealText: 'Proof establishes what happened; living citizens still debate what shared streets ought to explain.',
        debateSide: 'claimA',
      },
      {
        id: 'lhd_02',
        tier: 6,
        lessonIndex: null,
        isSynthesisExhibit: true,
        name: 'Wolverton Iron Trunk Aqueduct',
        date: '1811',
        lessonLink: 'Hidden History · Layers Beneath Any Town',
        accreditationCue: 'Unit Synthesis Exhibit · Complete 3+ Enquiries',
        image: 'images/ks3_local_history_detective/lhd_l1_wolverton_aqueduct.jpg',
        archive: 'Geograph contributor (CC BY-SA 2.0)',
        mysteryClues: [
          { label: 'Material', value: 'Bolted cast-iron trough carrying water over stone piers' },
          { label: 'Date', value: 'Opened in 1811 after a brick predecessor collapsed' },
          { label: 'Neighbour', value: 'Victorian railway workshops arrived beside it in 1838' },
        ],
        mysteryPrompt:
          'What does this 1811 iron canal bridge reveal about Buckinghamshire 156 years before Milton Keynes?',
        hypotheses: [
          {
            id: 'a',
            text: 'The valley stayed completely isolated until modern motorways opened',
            isMatch: false,
            note: 'No — canal barges and then the 1838 London to Birmingham Railway brought heavy industry long before 1967.',
          },
          {
            id: 'b',
            text: 'It carried drinking water exclusively to Roman garrison forts nearby',
            isMatch: false,
            note: 'No — Roman Watling Street ran nearby, yet this cast-iron trough served the Georgian Grand Union Canal.',
          },
          {
            id: 'c',
            text: 'Canals reshaped the valley before 1967',
            isMatch: true,
            note: 'Correct — iron canals, coaching inns, and railway works reshaped this valley in waves before the 1967 new town.',
          },
        ],
        placard:
          'Carrying Grand Union Canal barges across the Great Ouse since 1811, the Iron Trunk Aqueduct shows that rapid transport change arrived long before 1967 planners drew a single roundabout.',
        revealHeading: 'Waves of Transport History',
        revealText: 'Each generation adds a new layer — Roman road, Georgian canal, Victorian rail, and modern grid.',
        debateSide: 'claimB',
      },
    ],
  },
  pre_1066_britain: {
    unitId: 'pre_1066_britain',
    title: 'Before 1066: Thinking Like a Historian & Early Britain',
    era: 'c. 400 BC – Jan 1066',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: Were the Centuries Before 1066 Really a “Dark Age”?',
      prompt:
        'Using these six museum treasures, pair one object showing wealth or global trade with one proving learning, craft, or mixed cultures—then write your own Curator’s Plaque.',
      writtenRecordsTerm: 'chronicles',
      claimA: {
        label: 'Claim A · Raids, Collapse & Written Warnings',
        text: 'Written chronicles and sermons stress war, Viking attacks, lost Roman towns, and fragile kingdoms fighting to survive.',
      },
      claimB: {
        label: 'Claim B · Craft, Trade & Connected Cultures',
        text: 'Twisted gold, Indian-spice silver, whalebone riddles, Scottish brooches, signed blades, and Five-Senses art prove vibrant sophistication.',
      },
      synthesis:
        'Early Britain held both danger and brilliance. Calling centuries before 1066 “dark” trusts only one set of sources while ignoring remarkable metalcraft, literacy, and global trade.',
    },
    exhibits: [
      {
        id: 'pre1066_01',
        tier: 1,
        lessonIndex: 0,
        name: 'The Snettisham Great Torc',
        date: 'c. 75 BC',
        lessonLink: 'Enquiry 1 · Iron Age Power & Roman Voices',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/pre_1066_britain/museum/pre1066_mus_snettisham_torc.jpg',
        archive: 'British Museum · Wikimedia Commons (CC BY-SA 3.0)',
        mysteryClues: [
          { label: 'Metal', value: 'Eight twisted ropes of gold-silver alloy (~1 kg)' },
          { label: 'Find', value: 'Buried deliberately inside a Norfolk field' },
          { label: 'Clash', value: 'Roman writers mocked Britons as primitive' },
        ],
        mysteryPrompt:
          'What does this heavy twisted gold neck-ring tell us that Caesar’s book leaves out?',
        hypotheses: [
          {
            id: 'a',
            text: 'Romans imported twisted bronze bracelets after AD 43',
            isMatch: false,
            note: 'No — this torc is gold-silver alloy made roughly a century before Rome invaded in AD 43.',
          },
          {
            id: 'b',
            text: 'Goldsmiths worked for rival tribes with shared wealth',
            isMatch: true,
            note: 'Correct — skilled metalcraft and hoards prove rich, organised Iron Age societies existed before Rome.',
          },
          {
            id: 'c',
            text: 'Farmers bent spare iron wire into heavy plough chains',
            isMatch: false,
            note: 'No — sixty-four thin twisted precious-metal wires formed a royal status collar, not farm iron.',
          },
        ],
        placard:
          'Sixty-four thin twisted gold-silver wires made this Norfolk collar a powerful check against Roman stereotypes about Iron Age Britain.',
        revealHeading: 'Archaeology Tests Written Bias',
        revealText: 'Physical treasures let historians challenge one-sided reports written by invading armies.',
        debateSide: 'claimB',
      },
      {
        id: 'pre1066_03',
        tier: 1,
        lessonIndex: 1,
        name: 'Franks Casket (Front Panel)',
        date: 'c. AD 700',
        lessonLink: 'Enquiry 2 · Kingdoms, Faith & Global Links',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/pre_1066_britain/museum/pre1066_mus_franks_casket.jpg',
        archive: 'British Museum · John W. Schulze (CC BY 2.0)',
        mysteryClues: [
          { label: 'Left', value: 'Weland the Smith from northern pagan myth' },
          { label: 'Right', value: 'The Three Magi visiting Mary and Jesus' },
          { label: 'Edge', value: 'Runic riddle describing a stranded whale' },
        ],
        mysteryPrompt:
          'Why did a Northumbrian carver put a pagan smith beside a Christian scene?',
        hypotheses: [
          {
            id: 'a',
            text: 'Carvers strictly banned every pre-Christian northern myth',
            isMatch: false,
            note: 'No — Weland stands openly right beside the Magi on the very same whalebone panel.',
          },
          {
            id: 'b',
            text: 'Viking traders brought finished ivory boxes from Denmark',
            isMatch: false,
            note: 'No — it is Northumbrian whalebone carved with Old English runes roughly a century before Lindisfarne.',
          },
          {
            id: 'c',
            text: 'Christian monks mixed northern myth and Bible tales',
            isMatch: true,
            note: 'Correct — early medieval Northumbria blended older northern stories smoothly with Christian learning.',
          },
        ],
        placard:
          'Carved from whalebone around AD 700, the Franks Casket blends Old English runes, northern myth, and Christian scripture on one gleaming lid.',
        revealHeading: 'Layered Cultures & Faith',
        revealText: 'New religions rarely erased older stories overnight—they spoke side by side.',
        debateSide: 'claimB',
      },
      {
        id: 'pre1066_05',
        tier: 2,
        lessonIndex: 2,
        name: 'The Sittingbourne Seax',
        date: 'c. AD 900',
        lessonLink: 'Enquiry 3 · Alfred, Æthelflæd & Making England',
        accreditationCue: 'Complete Enquiry 3 Quick Check (60%+) or Gap Fill',
        image: 'images/pre_1066_britain/museum/pre1066_mus_sittingbourne_seax.jpg',
        archive: 'British Museum · Wikimedia Commons (CC0)',
        mysteryClues: [
          { label: 'Blade', value: 'Heavy iron fighting knife found in Kent' },
          { label: 'Inlay', value: 'Crisp silver and brass strips hammered in' },
          { label: 'Words', value: 'Inscribed with maker’s name, Sigeberht' },
        ],
        mysteryPrompt:
          'Why hammer tiny silver letters proudly onto a heavy fighting blade?',
        hypotheses: [
          {
            id: 'a',
            text: 'Skilled makers signed prized iron blades with names',
            isMatch: true,
            note: 'Correct — naming the maker advertised pride, skill, and status in Alfred’s century.',
          },
          {
            id: 'b',
            text: 'Only kings in Wessex owned knives carved with letters',
            isMatch: false,
            note: 'No — this signed blade came from Kent and proudly named its craftworker, Sigeberht.',
          },
          {
            id: 'c',
            text: 'Latin scribes replaced iron blades with painted wood',
            isMatch: false,
            note: 'No — this is a real solid iron seax inlaid permanently with gleaming brass and silver.',
          },
        ],
        placard:
          'Recovered in Kent, the Sittingbourne Seax pairs deadly ironwork with gleaming silver lettering signing the proud name of maker Sigeberht.',
        revealHeading: 'Signed Craft in Tumultuous Times',
        revealText: 'Warfare in the age of Alfred sat right beside dazzling personal craftsmanship.',
        debateSide: 'claimA',
      },
      {
        id: 'pre1066_04',
        tier: 2,
        lessonIndex: 3,
        name: 'The Hunterston Brooch',
        date: 'c. AD 700',
        lessonLink: 'Enquiry 4 · Raiders, Traders & the Dark Ages Myth',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/pre_1066_britain/museum/pre1066_mus_hunterston_brooch.jpg',
        archive: 'National Museums Scotland (CC BY-SA 4.0)',
        mysteryClues: [
          { label: 'Origin', value: 'Silver-gilt, gold filigree & amber, Ayrshire' },
          { label: 'Back', value: 'Later Norse runes reading “Melbrigda owns this”' },
          { label: 'Name', value: 'Gaelic owner’s name carved in Viking script' },
        ],
        mysteryPrompt:
          'What does a Norse-runic Gaelic name on an older Scottish jewel suggest?',
        hypotheses: [
          {
            id: 'a',
            text: 'Roman governors issued brooches to northern foot troops',
            isMatch: false,
            note: 'No — it was crafted nearly three centuries after Roman rule ended in Britain.',
          },
          {
            id: 'b',
            text: 'Norse newcomers kept and prized older Scottish jewels',
            isMatch: true,
            note: 'Correct — instead of melting it for scrap, a Norse-speaking owner with a Gaelic name cherished it.',
          },
          {
            id: 'c',
            text: 'Brooches stayed sealed inside graves from the day made',
            isMatch: false,
            note: 'No — the runes prove it passed between hands and generations for roughly two hundred years.',
          },
        ],
        placard:
          'Made in Scotland around AD 700 and later inscribed in Norse runes with a Gaelic name, this brooch links Celtic craftsmanship with Viking settlement.',
        revealHeading: 'Four Nations, Shared Craft',
        revealText: 'Scottish, Irish, and Norse traditions met inside single treasured objects.',
        debateSide: 'claimB',
      },
      {
        id: 'pre1066_06',
        tier: 3,
        lessonIndex: 4,
        name: 'The Fuller Brooch',
        date: 'Late 9th Century',
        lessonLink: 'Enquiry 5 · Emma, Godwin & the Prize of 1066',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/pre_1066_britain/museum/pre1066_mus_fuller_brooch.jpg',
        archive: 'British Museum · Wikimedia Commons (CC BY-SA 4.0)',
        mysteryClues: [
          { label: 'Centre', value: 'Wide-eyed figure representing Sight' },
          { label: 'Ring', value: 'Hearing, Smell, Taste, and Touch around it' },
          { label: 'Craft', value: 'Hammered bright silver with black niello' },
        ],
        mysteryPrompt:
          'What does depicting the Five Senses prove about late Anglo-Saxon minds?',
        hypotheses: [
          {
            id: 'a',
            text: 'English thinkers explored human senses in fine silver',
            isMatch: true,
            note: 'Correct — it is among the earliest surviving artworks showing the Five Senses in Europe.',
          },
          {
            id: 'b',
            text: 'Early English artists only painted rough battle scenes',
            isMatch: false,
            note: 'No — this intricate silver disc turns abstract ideas about human senses into playful art.',
          },
          {
            id: 'c',
            text: 'Brooches strictly showed five rival kings of Northumbria',
            isMatch: false,
            note: 'No — each gesture signals a sense: eyes for Sight, ear for Hearing, mouth for Taste.',
          },
        ],
        placard:
          'One of Europe’s earliest images of the Five Senses, the Fuller Brooch proves late Anglo-Saxon England prized sharp ideas and dazzling silvercraft.',
        revealHeading: 'Not a “Dark Age” at All',
        revealText: 'By 1066, England stood rich in silver, ideas, laws, and connected European culture.',
        debateSide: 'claimB',
      },
      {
        id: 'pre1066_02',
        tier: 3,
        lessonIndex: null,
        isSynthesisExhibit: true,
        name: 'Hoxne “Empress” Pepper Pot',
        date: 'c. AD 400',
        lessonLink: 'Synthesis · Britain & the Wider World',
        accreditationCue: 'Unlock the synthesis exhibit by completing the unit enquiries',
        image: 'images/pre_1066_britain/museum/pre1066_mus_hoxne_pepper_pot.jpg',
        archive: 'British Museum · Wikimedia Commons (CC0)',
        mysteryClues: [
          { label: 'Design', value: 'Hollow gilt-silver bust with spinning base holes' },
          { label: 'Use', value: 'Sprinkling crushed black pepper from India' },
          { label: 'Date', value: 'Buried inside an oak chest around AD 407' },
        ],
        mysteryPrompt:
          'Why is a tiny silver pepper shaker such surprising proof about late Roman Britain?',
        hypotheses: [
          {
            id: 'a',
            text: 'A medieval bishop hid incense beside stone altars',
            isMatch: false,
            note: 'No — it sat with Roman gold spoons and coins buried around AD 407, long before medieval parishes.',
          },
          {
            id: 'b',
            text: 'British soldiers melted bronze coins for table spoons',
            isMatch: false,
            note: 'No — this bust is carefully cast gilt silver designed specifically for costly imported pepper.',
          },
          {
            id: 'c',
            text: 'Wealthy Roman diners bought Asian spices like pepper',
            isMatch: true,
            note: 'Correct — black pepper travelled thousands of miles from India to wealthy Suffolk dining tables.',
          },
        ],
        placard:
          'Found inside the Suffolk oak chest from around AD 407, this gilt-silver pepper pot links late Roman Britain directly to Indian Ocean trade.',
        revealHeading: 'Global Links on a Table',
        revealText: 'Even small everyday objects expose trade routes stretching across continents.',
        debateSide: 'claimB',
      },
    ],
  },
  medieval_lives_and_wars: {
    unitId: 'medieval_lives_and_wars',
    title: 'Medieval Lives, Faith, Women & Divided Kingdoms (1100–1485)',
    era: '1100–1485',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: Were Late Medieval Lives Really Driven Only by Fear, Kings & Chaos?',
      prompt:
        'Using these six museum artefacts, pair one object revealing community faith, women’s voices, or national identity with one revealing how warfare and archaeology challenge old myths — then write your Curator’s Plaque.',
      writtenRecordsTerm: 'chronicles',
      claimA: {
        label: 'Claim A · Doom Fear, Male Rules & Tudor Tales',
        text: 'Sermons, Latin laws, and hostile Tudor histories paint ordinary medieval life as gloomy, passive, and reshaped cleanly by kings in 1485.',
      },
      claimB: {
        label: 'Claim B · Colour, Agency, Identity & Archaeology',
        text: 'Carved religious art, personal prayer books, diplomatic letters, battlefield finds, and royal jewellery prove lively skill, agency, and complexity.',
      },
      synthesis:
        'Late medieval Britain mixed real fear and brutal wars with colourful parish care, bold women, proud Four Nations identities, and evidence-led surprises beneath the soil.',
    },
    exhibits: [
      {
        id: 'mlw_01',
        tier: 1,
        lessonIndex: 0,
        name: 'English Carved Alabaster Nativity Panel',
        date: 'c. 1420–1450',
        lessonLink: 'Enquiry 1 · Parish Faith & Calendars',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/medieval_lives_and_wars/museum/mlw_mus_nottingham_alabaster.jpg',
        archive: 'Musée de Cluny, Paris (MNMA Cl.23755) · Public Domain',
        mysteryClues: [
          { label: 'Stone', value: 'Soft Midlands alabaster carved in bright relief' },
          { label: 'Colour', value: 'Traces of ochre, red & green paint still survive' },
          { label: 'Market', value: 'Exported to ordinary parishes across Europe' },
        ],
        mysteryPrompt:
          'What does surviving paint on this carved Nativity panel disprove about medieval parish churches?',
        hypotheses: [
          { id: 'a', text: 'Only royal cathedrals owned carved stone artwork', isMatch: false, note: 'No — Midlands workshops produced affordable panels sold widely to ordinary town parishes.' },
          { id: 'b', text: 'Churches glowed with painted colour', isMatch: true, note: 'Correct — original red, ochre, and green pigments prove churches looked vibrant, not grey.' },
          { id: 'c', text: 'Carvings arrived strictly from Italian builders', isMatch: false, note: 'No — Nottinghamshire workshops exported English alabaster straight across the Channel.' },
        ],
        revealHeading: 'Colourful Parish Storytelling',
        revealText: 'Painted alabasters brought Bible stories alive in vivid colour for parishioners who could not read Latin.',
        debateSide: 'claimB',
      },
      {
        id: 'mlw_02',
        tier: 1,
        lessonIndex: 1,
        name: 'Illuminated Book of Hours Folio (Office of the Dead)',
        date: '15th Century',
        lessonLink: 'Enquiry 2 · Medieval Women: Agency & Voice',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/medieval_lives_and_wars/museum/mlw_mus_book_of_hours.jpg',
        archive: '15th-Century Devotional Manuscript · Public Domain',
        mysteryClues: [
          { label: 'Owners', value: 'Most common home book left mother-to-daughter' },
          { label: 'Scene', value: 'Candlelit funeral prayers beside floral margins' },
          { label: 'Detail', value: 'Skeleton tucked inside the gold letter R' },
        ],
        mysteryPrompt:
          'Why were small Books of Hours so strongly linked to medieval women’s everyday agency?',
        hypotheses: [
          { id: 'a', text: 'Mothers kept them to pray at home', isMatch: true, note: 'Correct — wills show women kept, read, and passed Books of Hours down to daughters.' },
          { id: 'b', text: 'Guild laws strictly banned women from Latin books', isMatch: false, note: 'No — wealthy and middling women were among the biggest buyers of Books of Hours.' },
          { id: 'c', text: 'Kings printed thousands on steam presses in 1410', isMatch: false, note: 'No — these were hand-painted on vellum decades before England’s first printing press.' },
        ],
        revealHeading: 'Reading & Memory Beside the Hearth',
        revealText: 'Personal prayer books connected literacy, family grief, and female household leadership across generations.',
        debateSide: 'claimB',
      },
      {
        id: 'mlw_03',
        tier: 2,
        lessonIndex: 2,
        name: 'Owain Glyndŵr’s Pennal Letter Endorsement',
        date: '31 March 1406',
        lessonLink: 'Enquiry 3 · Four Nations: Wales & Scotland',
        accreditationCue: 'Complete Enquiry 3 Quick Check (60%+) or Gap Fill',
        image: 'images/medieval_lives_and_wars/museum/mlw_mus_glyndwr_seal.jpg',
        archive: 'Archives Nationales, Paris · Public Domain',
        mysteryClues: [
          { label: 'Label', value: 'Latin note naming Owain, Prince of Wales' },
          { label: 'Origin', value: 'Written at Pennal during revolt against Henry IV' },
          { label: 'Home', value: 'Preserved inside France’s national archive today' },
        ],
        mysteryPrompt:
          'What does saving this letter inside Paris tell us about Wales in 1406?',
        hypotheses: [
          { id: 'a', text: 'Welsh leaders copied English royal tax books quietly', isMatch: false, note: 'No — Glyndŵr sent bold independent diplomacy straight to King Charles VI of France.' },
          { id: 'b', text: 'Wales dropped all national pride after 1284 castles', isMatch: false, note: 'No — over a century later, Glyndŵr planned a Welsh Church and two universities.' },
          { id: 'c', text: 'Glyndŵr sought French backing as a prince', isMatch: true, note: 'Correct — writing to France claimed full European standing beyond English rule.' },
        ],
        revealHeading: 'Four Nations Diplomacy in Ink',
        revealText: 'The Pennal Letter survives in Paris, proving Welsh sovereignty looked outward to Europe long after 1284.',
        debateSide: 'claimB',
      },
      {
        id: 'mlw_04',
        tier: 2,
        lessonIndex: 3,
        name: 'Forged Iron Bodkin Arrowhead',
        date: '15th Century',
        lessonLink: 'Enquiry 4 · Hundred Years’ War & Joan of Arc',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/medieval_lives_and_wars/museum/mlw_mus_bodkin_arrowhead.jpg',
        archive: 'Medieval Archery Artefact · Public Domain',
        mysteryClues: [
          { label: 'Shape', value: 'Slender four-sided needle tip of forged iron' },
          { label: 'Cost', value: 'Forged cheaply in huge barrels counted by clerks' },
          { label: 'Use', value: 'Fired by sixpence-a-day longbowmen at Agincourt' },
        ],
        mysteryPrompt:
          'How does this plain iron tip challenge film legends of medieval battle?',
        hypotheses: [
          { id: 'a', text: 'Paid archers and bulk supply decided key fights', isMatch: true, note: 'Correct — royal clerks logged barrels of cheap arrows backing skilled ordinary archers.' },
          { id: 'b', text: 'Only dukes fired iron tips from golden bows', isMatch: false, note: 'No — ordinary paid foot archers loosed longbows behind stakes at Agincourt.' },
          { id: 'c', text: 'Arrows stopped working completely before 1350', isMatch: false, note: 'No — English longbowmen remained decisive right into the early 1400s.' },
        ],
        revealHeading: 'Penny Iron Over Noble Glory',
        revealText: 'Mass-produced arrowheads show logistics and ordinary archers drove Agincourt far more than lone royal duels.',
        debateSide: 'claimA',
      },
      {
        id: 'mlw_05',
        tier: 3,
        lessonIndex: 4,
        name: 'White Boar Livery Pendant (Norbury Tomb)',
        date: '1483',
        lessonLink: 'Enquiry 5 · Wars of the Roses & Bosworth 1485',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/medieval_lives_and_wars/museum/mlw_mus_bosworth_boar.jpg',
        archive: 'St Mary’s Church, Norbury · Wikimedia Commons (CC BY-SA 3.0)',
        mysteryClues: [
          { label: 'Carving', value: 'Small white boar pinned to a knight’s collar' },
          { label: 'Date', value: 'Carved in 1483, two years before Bosworth' },
          { label: 'Echo', value: 'Matches the real 2009 Fenn Lane silver-gilt boar' },
        ],
        mysteryPrompt:
          'Why does a knight wearing Richard III’s boar on his 1483 tomb test later Tudor tales?',
        hypotheses: [
          { id: 'a', text: 'Tudor painters invented boar badges after 1550', isMatch: false, note: 'No — this 1483 tomb proves loyalists genuinely wore Richard’s white boar in his lifetime.' },
          { id: 'b', text: 'It proves who killed the princes in the Tower', isMatch: false, note: 'No — livery badges reveal loyalty and identity, never private murder plots.' },
          { id: 'c', text: 'Some gentry backed Richard before 1485', isMatch: true, note: 'Correct — contemporary loyalty complicates later black-and-white Tudor villain stories.' },
        ],
        revealHeading: 'Testing Tudor Hindsight in Stone',
        revealText: 'Real contemporary badges show how armed noble networks worked — and caution against trusting victors blindly.',
        debateSide: 'claimB',
      },
      {
        id: 'mlw_06',
        tier: 3,
        lessonIndex: null,
        isSynthesisExhibit: true,
        name: 'The Middleham Jewel',
        date: 'c. 1450–1475',
        lessonLink: 'Synthesis · Faith, Women, Trade & Yorkist North',
        accreditationCue: 'Unlock the synthesis exhibit by completing the unit enquiries',
        image: 'images/medieval_lives_and_wars/museum/mlw_mus_middleham_jewel.jpg',
        archive: 'Yorkshire Museum (YORYM 1991.43) · CC BY-SA 4.0',
        mysteryClues: [
          { label: 'Gem', value: 'Deep blue cabochon sapphire set in pure gold' },
          { label: 'Engraving', value: 'Trinity, Latin Mass words & 15 childbirth saints' },
          { label: 'Find', value: 'Found beside Middleham Castle, Richard’s base' },
        ],
        mysteryPrompt:
          'How does this single Yorkshire gold pendant tie together all five enquiries?',
        hypotheses: [
          { id: 'a', text: 'It proves Scotland conquered York before 1475', isMatch: false, note: 'No — Middleham was a major northern English Yorkist castle tied to Richard III.' },
          { id: 'b', text: 'It blends faith, women’s care, trade & Yorkist life', isMatch: true, note: 'Correct — Latin prayers, childbirth saints, distant sapphire trade, and Richard’s north unite inside one locket.' },
          { id: 'c', text: 'It belonged strictly to a peasant ploughman', isMatch: false, note: 'No — high-purity gold and a 10-carat sapphire mark wealthy elite craftsmanship.' },
        ],
        revealHeading: 'One World Inside One Locket',
        revealText: 'One palm-sized treasure unites lived faith, women’s protection, global trade, and the late-15th-century Wars of the Roses.',
        debateSide: 'claimB',
      },
    ],
  },
  early_modern_empires: {
    unitId: 'early_modern_empires',
    title: 'Gunpowder & Oceanic Empires (c. 1450–1750)',
    era: 'c. 1450–1750',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: Was Europe Already Number One Across the World by 1700?',
      prompt:
        'Pair one museum artefact showing Asian or Andean craft, power, and wealth with one artefact revealing how oceans, silver, and instruments knitted continents together — then write your Curator’s Plaque.',
      writtenRecordsTerm: 'court chronicles and merchant ledgers',
      claimA: {
        label: 'Claim A · European Navigation & Ocean Links',
        text: 'Older accounts stressed European precision instruments, printing, and chartered ocean ships after 1492 as proof that Europe already led the globe by 1700.',
      },
      claimB: {
        label: 'Claim B · Asian & Andean Craft Leadership',
        text: 'Material remains from Ottoman, Mughal, Ming-Qing, and Andean workshops prove that Asian and Indigenous craft, skill, and output drove global demand until after 1750.',
      },
      synthesis:
        'Between 1450 and 1750, European ships connected oceans and silver routes, yet Ottoman, Mughal, and Ming-Qing workshops still set global standards of craft, trade, and output.',
    },
    exhibits: [
      {
        id: 'eme_01',
        tier: 1,
        lessonIndex: 0,
        name: 'Ottoman Iznik Tile with Cintamani Pattern',
        date: 'c. 1570s',
        lessonLink: 'Enquiry 1 · Ottoman Empire & Suleiman',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/early_modern_empires/museum/eme_mus_iznik_tile.jpg',
        archive: 'Metropolitan Museum of Art (DP-19634-001) · CC0',
        mysteryClues: [
          { label: 'Glaze', value: 'Brilliant coral red, turquoise & cobalt quartz' },
          { label: 'Motif', value: 'Triple orbs & wavy bands linked to royal strength' },
          { label: 'Setting', value: 'Tiled mosques, bathhouses & Topkapi halls' },
        ],
        mysteryPrompt:
          'What does this glazed Iznik tile reveal about Ottoman power under Suleiman and Sinan?',
        hypotheses: [
          { id: 'a', text: 'Ottoman kilns imported plain bricks from Spain', isMatch: false, note: 'No — imperial workshops at Iznik in Anatolia perfected their own bright quartz glazes.' },
          { id: 'b', text: 'Imperial kilns backed lasting public splendour', isMatch: true, note: 'Correct — state-backed Iznik workshops dressed mosques, kitchens, and palaces in bold royal motifs.' },
          { id: 'c', text: 'Ottoman art used dull stone without bright dyes', isMatch: false, note: 'No — the vivid coral-red, turquoise, and cobalt glaze proves bold Ottoman technical mastery.' },
        ],
        revealHeading: 'Colour, Craft & Imperial Reach',
        revealText: 'Iznik tile kilns turned quartz sand and cobalt into luminous public walls across Ottoman cities from Istanbul to Damascus.',
        debateSide: 'claimB',
      },
      {
        id: 'eme_02',
        tier: 2,
        lessonIndex: 1,
        name: 'Mughal Nephrite Jade-Hilted Khanjar Dagger',
        date: '17th Century',
        lessonLink: 'Enquiry 2 · Mughal India: Akbar & Nur Jahan',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/early_modern_empires/museum/eme_mus_mughal_khanjar.jpg',
        archive: 'Metropolitan Museum of Art (36.25.681a, b) · CC0',
        mysteryClues: [
          { label: 'Hilt', value: 'Pale Central Asian jade inlaid with gold vines' },
          { label: 'Sheath', value: 'Black velvet stitched with bright turquoise beads' },
          { label: 'Use', value: 'Worn at court to show noble rank and royal favour' },
        ],
        mysteryPrompt:
          'Why did Mughal workshops inlay hard imported jade with delicate gold vines for court gifts?',
        hypotheses: [
          { id: 'a', text: 'Court workshops showed wealth and trade reach', isMatch: true, note: 'Correct — Central Asian jade, gold, and turquoise linked Mughal royal status to booming Asian workshops.' },
          { id: 'b', text: 'Mughal nobles lacked iron to forge steel blades', isMatch: false, note: 'No — Mughal armourers forged renowned watered steel; jade hilts signalled luxury and royal favour.' },
          { id: 'c', text: 'British factories shipped these hilts to Agra', isMatch: false, note: 'No — Mughal imperial artisans crafted these masterpieces long before British military rule.' },
        ],
        revealHeading: 'Artistry at the Wealthiest Court',
        revealText: 'Carving hard nephrite jade and setting gold flowers into stone took master artisans backed by Mughal India’s vast output.',
        debateSide: 'claimB',
      },
      {
        id: 'eme_03',
        tier: 3,
        lessonIndex: 2,
        name: 'Ming Blue-and-White Cylindrical Porcelain Vase',
        date: '17th Century',
        lessonLink: 'Enquiry 3 · Ming & Qing China & Silver',
        accreditationCue: 'Complete Enquiry 3 Quick Check (60%+) or Gap Fill',
        image: 'images/early_modern_empires/museum/eme_mus_ming_porcelain_vase.jpg',
        archive: 'Jingdezhen Kilns · Wikimedia Commons CC0',
        mysteryClues: [
          { label: 'Clay', value: 'Fine white kaolin fired white-hot at Jingdezhen' },
          { label: 'Pigment', value: 'Rich cobalt blue imported via Persian trade routes' },
          { label: 'Scene', value: 'Scholar riding beneath a silk canopy by mountains' },
        ],
        mysteryPrompt:
          'How does this blue-and-white vase disprove the myth that China cut itself off after 1433?',
        hypotheses: [
          { id: 'a', text: 'European potters copied it in London by 1450', isMatch: false, note: 'No — Europe could not make true hard-paste porcelain until the early 1700s.' },
          { id: 'b', text: 'Chinese kilns closed to foreign buyers in 1500', isMatch: false, note: 'No — Jingdezhen fired millions of vessels paid for with global silver.' },
          { id: 'c', text: 'Persian cobalt met Jingdezhen kiln skill', isMatch: true, note: 'Correct — blue-and-white porcelain fused imported cobalt with unmatched Chinese kiln skill prized worldwide.' },
        ],
        revealHeading: 'White Gold of Jingdezhen',
        revealText: 'High-fired Chinese porcelain pulled silver across the Pacific and Indian Oceans long after Zheng He’s fleets stopped sailing.',
        debateSide: 'claimB',
      },
      {
        id: 'eme_04',
        tier: 4,
        lessonIndex: 3,
        name: 'Gilt-Brass Planispheric Astrolabe (Arsenius)',
        date: '1569',
        lessonLink: 'Enquiry 4 · Print, Renaissance & Science',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/early_modern_empires/museum/eme_mus_arsenius_astrolabe.jpg',
        archive: 'Musée des Arts et Métiers, Paris (Inv. 3907) · CC BY-SA 3.0',
        mysteryClues: [
          { label: 'Maker', value: 'Engraved in Louvain by the Arsenius workshop, 1569' },
          { label: 'Pointers', value: 'Curved brass tips mark star positions overhead' },
          { label: 'Roots', value: 'Built on centuries of Islamic & Greek astronomy' },
        ],
        mysteryPrompt:
          'What does this 1569 European brass astrolabe show about how the Scientific Revolution grew?',
        hypotheses: [
          { id: 'a', text: 'European science built on Islamic & Greek skill', isMatch: true, note: 'Correct — Flemish instrument makers refined astrolabe geometry preserved and advanced by Islamic astronomers.' },
          { id: 'b', text: 'Galileo invented every brass star chart alone', isMatch: false, note: 'No — astrolabes dated back centuries before Galileo’s 1609 telescope.' },
          { id: 'c', text: 'Sixteenth-century Europe banned sky measurement', isMatch: false, note: 'No — scholars and navigators eagerly commissioned precision astronomical brass.' },
        ],
        revealHeading: 'Shared Skies Across Civilisations',
        revealText: 'Precision Flemish brasswork carried star tables rooted in Baghdad, Córdoba, and ancient Alexandria into early modern Europe.',
        debateSide: 'claimA',
      },
      {
        id: 'eme_05',
        tier: 5,
        lessonIndex: 4,
        name: 'Inca Carved Hardwood Ceremonial Kero',
        date: '15th–16th Century',
        lessonLink: 'Enquiry 5 · Aztec & Inca Worlds',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/early_modern_empires/museum/eme_mus_inca_kero.jpg',
        archive: 'Walters Art Museum, Baltimore (Acc. 61.345) · Public Domain',
        mysteryClues: [
          { label: 'Carving', value: 'Single block of dense Andean wood with puma handle' },
          { label: 'Ritual', value: 'Used in matching pairs to share maize chicha toasts' },
          { label: 'Meaning', value: 'Sealed alliances between Inca rulers and communities' },
        ],
        mysteryPrompt:
          'Why did Inca rulers and local leaders drink maize beer from matching wooden keros together?',
        hypotheses: [
          { id: 'a', text: 'Spanish troops handed out wooden mugs in 1532', isMatch: false, note: 'No — paired ceremonial keros were an ancient Andean tradition long before Pizarro.' },
          { id: 'b', text: 'Andean craft vanished completely after conquest', isMatch: false, note: 'No — Andean carvers kept making keros well into the colonial period to preserve memory.' },
          { id: 'c', text: 'Shared toasts bound Andean groups together', isMatch: true, note: 'Correct — paired kero toasts celebrated shared labour, festivals, and mutual duty across Tawantinsuyu.' },
        ],
        revealHeading: 'Diplomacy Carved in Hardwood',
        revealText: 'Before and after 1532, paired wooden keros reminded Andean people of hospitality, pride, and survival beyond Spanish records.',
        debateSide: 'claimB',
      },
      {
        id: 'eme_06',
        tier: 6,
        lessonIndex: 5,
        isSynthesisExhibit: true,
        name: 'Ming Kraak Porcelain Cup From the Witte Leeuw',
        date: 'Before 1613',
        lessonLink: 'Enquiry 6 · Connected Global Comparison',
        accreditationCue: 'Complete Enquiry 6 Quick Check (60%+) or Gap Fill',
        image: 'images/early_modern_empires/museum/eme_mus_witte_leeuw_bowl.jpg',
        archive: 'Rijksmuseum, Amsterdam (NG-1978-127-9503-W) · Public Domain',
        mysteryClues: [
          { label: 'Cargo', value: 'Chinese blue-and-white cup painted for export' },
          { label: 'Wreck', value: 'Sunk in 1613 off St Helena in the South Atlantic' },
          { label: 'Ship', value: 'Carried aboard a Dutch East India Company vessel' },
        ],
        mysteryPrompt:
          'How does one broken cup from a 1613 South Atlantic shipwreck capture the whole early modern globe?',
        hypotheses: [
          { id: 'a', text: 'Europe stopped buying Asian craft after 1600', isMatch: false, note: 'No — European companies risked ocean voyages precisely to buy Chinese porcelain, silk, and spices.' },
          { id: 'b', text: 'European ships carried Asian craft paid in silver', isMatch: true, note: 'Correct — a Dutch ship sailing home from Asia carrying Jingdezhen cups links American silver, Asian kilns, and Atlantic lanes.' },
          { id: 'c', text: 'Dutch potters shipped tea bowls east to Beijing', isMatch: false, note: 'No — trade flowed the opposite way: Asian workshops manufactured the prized porcelain Europeans craved.' },
        ],
        revealHeading: 'One Shipwreck, Four Continents',
        revealText: 'Fired in China, bought with global silver, and carried by a Dutch ship into the Atlantic, this cup ties the entire unit together.',
        debateSide: 'claimA',
      },
    ],
  },
  russia_china_revolutions: {
    unitId: 'russia_china_revolutions',
    title: 'Revolutions of the East: Russia & China (1900–1976)',
    era: '1900–1976',
    keyStage: 'KS3',
    curatorDebate: {
      title: 'Settle the Historian’s Debate: Were the Russian and Chinese Revolutions Driven From Above or From Below?',
      prompt:
        'Pair one artefact showing top-down state control or ideology with one artefact revealing everyday people navigating currency collapse, rights, or daily rations — then write your Curator’s Plaque.',
      writtenRecordsTerm: 'party decrees and state archives',
      claimA: {
        label: 'Claim A · Power & Control From Above',
        text: 'Traditional accounts stress single-party states using strict everyday controls, public loyalty symbols, and police power to command daily survival from the top down.',
      },
      claimB: {
        label: 'Claim B · Everyday Life & Agency From Below',
        text: 'Social historians point to everyday artefacts of upheaval, new citizenship, and family law—showing ordinary people claiming rights and navigating crisis from below.',
      },
      synthesis:
        'Across 1900–1976, ruthless single-party control from above and ordinary people’s struggles for bread, rights, and survival from below constantly collided to shape Russia and China.',
    },
    exhibits: [
      {
        id: 'rcr_01',
        tier: 1,
        lessonIndex: 0,
        name: '1917 Russian Provisional Government 20-Rouble “Kerenki” Note',
        date: '1917',
        lessonLink: 'Enquiry 1 · Tsarist Collapse & 1917',
        accreditationCue: 'Complete Enquiry 1 Quick Check (60%+) or Gap Fill',
        image: 'images/russia_china_revolutions/museum/rcr_mus_01_kerenki_1917.jpg',
        archive: 'State Bank of Russia (1917) · Public Domain',
        mysteryClues: [
          { label: 'Emblem', value: 'Double-headed eagle stripped of royal crowns & orb' },
          { label: 'Print', value: 'Small stamp-sized sheet with no serial number' },
          { label: 'Value', value: 'Printed fast as wartime bread prices soared' },
        ],
        mysteryPrompt:
          'What does this tiny 1917 crownless 20-rouble emergency note reveal about Russia between February and October?',
        hypotheses: [
          { id: 'a', text: 'Tsar Nicholas II minted silver coins for soldiers', isMatch: false, note: 'No — Nicholas II had already abdicated in March 1917, which is why the imperial crowns are gone.' },
          { id: 'b', text: 'Emergency paper shows inflation and lost crowns', isMatch: true, note: 'Correct — removing royal crowns shows Tsarism had fallen, while unnumbered paper notes expose runaway wartime inflation.' },
          { id: 'c', text: 'Foreign banks shipped crisp notes into Moscow', isMatch: false, note: 'No — Russia’s Provisional Government printed these cheap emergency notes itself to keep paying wartime bills.' },
        ],
        revealHeading: 'A Crownless Eagle & Melting Money',
        revealText: 'Cut from uncut sheets with scissors, Kerenki notes show a revolution caught between ending Tsarism and failing to stop wartime hunger.',
        debateSide: 'claimB',
      },
      {
        id: 'rcr_02',
        tier: 2,
        lessonIndex: 1,
        name: '1920s Soviet Railway Worker’s Bread Ration Card (Kartochka)',
        date: '1920s',
        lessonLink: 'Enquiry 2 · Civil War & Stalin’s USSR',
        accreditationCue: 'Complete Enquiry 2 Quick Check (60%+) or Gap Fill',
        image: 'images/russia_china_revolutions/museum/rcr_mus_02_soviet_bread_ration_card.jpg',
        archive: 'Mogilev Regional Museum via Wikimedia · Public Domain',
        mysteryClues: [
          { label: 'Vignette', value: 'Steam locomotive stamped with RSFSR emblem' },
          { label: 'Coupons', value: 'Fifty-six tear-off squares marked for daily bread' },
          { label: 'Holder', value: 'Issued strictly by job category and workplace' },
        ],
        mysteryPrompt:
          'Why did early Soviet authorities tie daily bread coupons directly to a citizen’s job title?',
        hypotheses: [
          { id: 'a', text: 'State work tiers controlled daily family bread', isMatch: true, note: 'Correct — railway and heavy-industry workers received priority rations while losing your ration card risked hunger.' },
          { id: 'b', text: 'Private bakers sold cheap bread without checks', isMatch: false, note: 'No — state rationing replaced free grain markets during war and rapid industrialisation.' },
          { id: 'c', text: 'Soviet rail workers bought food using gold coins', isMatch: false, note: 'No — numbered paper coupons decided how many grams of bread each household could collect.' },
        ],
        revealHeading: 'Bread Tied to the State Plan',
        revealText: 'Every snipped coupon square shows how the Soviet state linked food access to industrial labour and political obedience.',
        debateSide: 'claimA',
      },
      {
        id: 'rcr_03',
        tier: 3,
        lessonIndex: 2,
        name: '1912 Sun Yat-sen “Memento of the Republic” Silver Coin',
        date: '1912',
        lessonLink: 'Enquiry 3 · Fall of the Qing & 1949',
        accreditationCue: 'Complete Enquiry 3 Quick Check (60%+) or Gap Fill',
        image: 'images/russia_china_revolutions/museum/rcr_mus_03_sun_yatsen_1912_coin.jpg',
        archive: 'Nanjing Mint (1912) / Scott Semans · CC BY 3.0',
        mysteryClues: [
          { label: 'Front', value: 'Sun Yat-sen profile ringed in English & silver' },
          { label: 'Back', value: 'Crossed five-bar & revolutionary army flags' },
          { label: 'Shift', value: 'Zero imperial dragon or Qing dynasty title' },
        ],
        mysteryPrompt:
          'Why did Nanjing’s mint strike this 1912 silver coin with crossed flags instead of an imperial dragon?',
        hypotheses: [
          { id: 'a', text: 'Qing emperors minted silver coins for Beijing', isMatch: false, note: 'No — the Qing dynasty fell in 1911–1912 and Sun Yat-sen led the new Chinese Republic.' },
          { id: 'b', text: 'Warlord armies banned all Chinese silver coins', isMatch: false, note: 'No — Nanjing’s new republican mint struck these commemorative coins in 1912 to celebrate the end of empire.' },
          { id: 'c', text: 'New republican emblems replaced imperial dragons', isMatch: true, note: 'Correct — replacing the Qing dragon with Sun Yat-sen and crossed flags put the 1911–12 revolution into everyday pockets.' },
        ],
        revealHeading: 'A Revolution in Everyday Pockets',
        revealText: 'Even ordinary market change broadcast the end of two thousand years of Chinese emperors—and the fragile hopes of 1912.',
        debateSide: 'claimB',
      },
      {
        id: 'rcr_04',
        tier: 4,
        lessonIndex: 3,
        name: '1951 Changzhou Municipal People’s Government Marriage Certificate',
        date: '1951',
        lessonLink: 'Enquiry 4 · Red China & Great Leap',
        accreditationCue: 'Complete Enquiry 4 Quick Check (60%+) or Gap Fill',
        image: 'images/russia_china_revolutions/museum/rcr_mus_04_marriage_cert_1951.jpg',
        archive: 'Changzhou Municipal Archive (1951) · Public Domain',
        mysteryClues: [
          { label: 'Border', value: 'Crowned by a five-pointed star & wheat sheaves' },
          { label: 'Clause', value: 'States both partners marry by free mutual choice' },
          { label: 'Stamp', value: 'Sealed by Changzhou city government in 1951' },
        ],
        mysteryPrompt:
          'How did this 1951 printed marriage certificate signal a dramatic break with older Chinese family customs?',
        hypotheses: [
          { id: 'a', text: 'Free-choice state law replaced arranged matches', isMatch: true, note: 'Correct — issued under the May 1950 Marriage Law, it recorded free mutual consent and banned arranged child marriages.' },
          { id: 'b', text: 'Landlords still signed rural family contracts', isMatch: false, note: 'No — municipal government clerks replaced family patriarchs and landlords as the legal authority.' },
          { id: 'c', text: 'Beijing banned legal marriage across all towns', isMatch: false, note: 'No — the 1950 Marriage Law actively encouraged free-choice registered marriages with equal rights for women.' },
        ],
        revealHeading: 'Legal Equality Printed in Black & Red',
        revealText: 'For millions of young women after 1950, a plain paper certificate meant legal protection against forced marriage and abuse.',
        debateSide: 'claimB',
      },
      {
        id: 'rcr_05',
        tier: 5,
        lessonIndex: 4,
        name: 'Chairman Mao Porcelain & Aluminium Lapel Badges',
        date: 'c. 1967–1969',
        lessonLink: 'Enquiry 5 · Cultural Revolution & Youth',
        accreditationCue: 'Complete Enquiry 5 Quick Check (60%+) or Gap Fill',
        image: 'images/russia_china_revolutions/museum/rcr_mus_05_mao_badges_1968.jpg',
        archive: 'Gary Todd Museum Collection · CC0 Public Domain',
        mysteryClues: [
          { label: 'Craft', value: 'Glazed porcelain & red-anodised metal portraits' },
          { label: 'Scale', value: 'Hundreds of millions pinned to everyday jackets' },
          { label: 'Use', value: 'Swapped, collected & worn as visible loyalty' },
        ],
        mysteryPrompt:
          'Why did ordinary students and workers pin Chairman Mao badges onto jackets every day during 1966–1969?',
        hypotheses: [
          { id: 'a', text: 'Only senior generals wore small portrait pins', isMatch: false, note: 'No — ordinary pupils, factory hands, and peasants wore hundreds of millions of badges nationwide.' },
          { id: 'b', text: 'Mass lapel badges showed a public loyalty cult', isMatch: true, note: 'Correct — wearing a badge signalled personal devotion to Mao—and kept wearers safer from Red Guard suspicion.' },
          { id: 'c', text: 'Red Guards destroyed every painted image of Mao', isMatch: false, note: 'No — Red Guards smashed “Four Olds” relics while multiplying images and badges of Chairman Mao everywhere.' },
        ],
        revealHeading: 'Loyalty Pinned to Every Chest',
        revealText: 'Mass-produced in aluminium and porcelain, Mao badges turned personal clothing into a daily test of political devotion.',
        debateSide: 'claimA',
      },
      {
        id: 'rcr_06',
        tier: 6,
        lessonIndex: 5,
        isSynthesisExhibit: true,
        name: '1962 Nanjing Everyday Industrial Goods Ration Coupon',
        date: '1962',
        lessonLink: 'Enquiry 6 · Comparing Revolutions',
        accreditationCue: 'Complete Enquiry 6 Quick Check (60%+) or Gap Fill',
        image: 'images/russia_china_revolutions/museum/rcr_mus_06_china_ration_coupon_1962.jpg',
        archive: 'Nanjing Municipal Bureau of Commerce (1962) · CC BY-SA 3.0',
        mysteryClues: [
          { label: 'Issued', value: 'Nanjing city bureau, stamped 1962 in red ink' },
          { label: 'Picture', value: 'Tall modern steel blast furnace engraved right' },
          { label: 'Purpose', value: 'Exchanged in shops for soap, cloth & daily wares' },
        ],
        mysteryPrompt:
          'Inspect the engraved steelworks, red 1962 stamp, and shop unit on this mystery paper slip: what shared daily reality does it reveal across both revolutions?',
        hypotheses: [
          { id: 'a', text: 'Free village markets replaced all ration tickets', isMatch: false, note: 'No — strict urban ration coupons remained essential across China right after the 1959–1962 Great Famine.' },
          { id: 'b', text: 'Backyard furnaces solved every household need', isMatch: false, note: 'No — backyard furnaces ruined farm tools; scarcity forced cities to ration even soap, cloth, and pots.' },
          { id: 'c', text: 'Planned rationing controlled basic daily goods', isMatch: true, note: 'Correct — in both Stalin’s USSR and Mao’s China, heavy-industry drives left everyday goods scarce and tightly rationed.' },
        ],
        revealHeading: 'Two Planned Economies, One Shared Scarcity',
        revealText: 'Engraved with a proud blast furnace yet rationing basic soap and cloth in 1962, this slip links Soviet and Chinese daily life.',
        debateSide: 'claimA',
      },
    ],
  },
  ...KS2_UNIT_RELIC_COLLECTIONS,
  ...KS4_UNIT_RELIC_COLLECTIONS,
};

export const ALL_PILOT_UNIT_IDS = Object.keys(UNIT_RELIC_COLLECTIONS);

const EXHIBIT_BY_ID = new Map();
const EXHIBITS_BY_IMAGE = new Map();

function normalizeMuseumAssetPath(rawPath) {
  return String(rawPath || '')
    .trim()
    .replace(/^https?:\/\/[^/]+/i, '')
    .replace(/[?#].*$/, '')
    .replace(/^\/+/, '')
    .toLowerCase();
}

function registerExhibitImagePath(rawPath, record) {
  const key = normalizeMuseumAssetPath(rawPath);
  if (!key) return;
  if (!EXHIBITS_BY_IMAGE.has(key)) EXHIBITS_BY_IMAGE.set(key, []);
  const list = EXHIBITS_BY_IMAGE.get(key);
  if (!list.some((item) => item.id === record.id)) {
    list.push(record);
  }
}

const SOLEMN_EXHIBIT_IDS = new Set(['wng_06', 'iww2_06', 'ks2lhd_05', 'ba_02']);

for (const col of Object.values(UNIT_RELIC_COLLECTIONS)) {
  for (const ex of col.exhibits) {
    const rec = {
      ...ex,
      unitId: col.unitId,
      unitTitle: col.title,
      era: col.era,
      keyStage: col.keyStage,
      ...(SOLEMN_EXHIBIT_IDS.has(ex.id) ? { tone: 'solemn' } : {}),
    };
    EXHIBIT_BY_ID.set(ex.id, rec);
    registerExhibitImagePath(ex.image, rec);
  }
}

// Register The Shoah solemn archival witness paths for quiet in-lesson deep-links
// (kept strictly out of UNIT_RELIC_COLLECTIONS / gamification / KS2 scope).
const SHOAH_SOLEMN_IMAGE_REFS = [
  {
    id: 'shoah_01',
    name: 'Vilna Yiddish Children’s Monthly “Grininke beymelekh” (October 1926)',
    image: 'images/the_shoah/shoah_gr0_vilna_yiddish_youth_journal_1926.jpg',
    lessonIndex: 0,
  },
  {
    id: 'shoah_02',
    name: 'Official Nuremberg Laws Racial Classification Chart (“Die Nürnberger Gesetze”)',
    image: 'images/nuremberg_laws_chart_1935.jpg',
    lessonIndex: 1,
  },
  {
    id: 'shoah_03',
    name: 'Star of David Armband Mandated in Occupied Poland',
    image: 'images/yellow_badge_armband_poland_1939.jpg',
    lessonIndex: 2,
  },
  {
    id: 'shoah_04',
    name: 'Aluminium Milk Cans & Tin Boxes of the Oneg Shabbat Archive (Warsaw Ghetto)',
    image: 'images/oneg_shabbat_milk_can_1942.jpg',
    lessonIndex: 2,
  },
  {
    id: 'shoah_05',
    name: 'The Höfle Telegram Decrypted British Radio Intercept (11 January 1943)',
    image: 'images/hofle_telegram_intercept_1943.jpg',
    lessonIndex: 4,
  },
  {
    id: 'shoah_06',
    name: 'Japanese Transit Visa Issued by Chiune Sugihara (Kaunas, 1940)',
    image: 'images/sugihara_visas_for_life_1940.jpg',
    lessonIndex: 5,
  },
];

for (const sRef of SHOAH_SOLEMN_IMAGE_REFS) {
  registerExhibitImagePath(sRef.image, {
    ...sRef,
    unitId: 'the_shoah',
    unitTitle: 'The Shoah (1933–1948)',
    era: '1926–1948',
    keyStage: 'KS3',
    tone: 'solemn',
  });
}

const BRIDGED_COLLECTION_CACHE = new Map();

function buildBridgedUnitCollection(unitId) {
  const clean = String(unitId || '').trim();
  if (!clean) return null;
  if (BRIDGED_COLLECTION_CACHE.has(clean)) return BRIDGED_COLLECTION_CACHE.get(clean);
  const bridge = getCrossBoardMuseumBridge(clean);
  if (!bridge || !Array.isArray(bridge.exhibits)) return null;
  const synthesizedExhibits = [];
  bridge.exhibits.forEach((slot, idx) => {
    const srcEx = EXHIBIT_BY_ID.get(slot.exhibitId);
    if (!srcEx) return;
    synthesizedExhibits.push({
      ...srcEx,
      tier: idx + 1,
      lessonIndex: slot.lessonIndex,
      lessonLink: slot.lessonLink || srcEx.lessonLink,
      unitId: bridge.unitId,
      unitTitle: bridge.title,
      era: bridge.era,
      keyStage: bridge.keyStage,
      sourceUnitId: srcEx.unitId,
    });
  });
  if (!synthesizedExhibits.length) return null;
  const col = {
    unitId: bridge.unitId,
    title: bridge.title,
    era: bridge.era,
    keyStage: bridge.keyStage,
    isBridgedCollection: true,
    exhibits: synthesizedExhibits,
  };
  BRIDGED_COLLECTION_CACHE.set(clean, col);
  return col;
}

export function findMuseumExhibitByImage(imagePath, preferredUnitId = '') {
  const key = normalizeMuseumAssetPath(imagePath);
  if (!key) return null;
  const matches = EXHIBITS_BY_IMAGE.get(key);
  if (!matches || matches.length === 0) return null;
  const pref = String(preferredUnitId || '').trim();
  if (pref) {
    const exactUnit = matches.find((m) => m.unitId === pref);
    if (exactUnit) return exactUnit;
    const bridged = buildBridgedUnitCollection(pref);
    if (bridged) {
      const bridgedHit = bridged.exhibits.find(
        (ex) => normalizeMuseumAssetPath(ex.image) === key,
      );
      if (bridgedHit) return bridgedHit;
    }
  }
  return matches[0];
}

export function getUnitRelicCollection(unitId) {
  const clean = String(unitId || '').trim();
  if (!clean || isMuseumExcludedUnit(clean)) return null;
  return UNIT_RELIC_COLLECTIONS[clean] || buildBridgedUnitCollection(clean) || null;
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
