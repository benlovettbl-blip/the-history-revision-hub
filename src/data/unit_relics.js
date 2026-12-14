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
        lessonIndex: 4,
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
    era: '1783–1914',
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
    era: '1770–1938',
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
        lessonIndex: 1,
        name: '1813 New South Wales Silver “Holey Dollar”',
        date: '1813 (overstruck on 1796 Spanish dollar)',
        lessonLink: 'Enquiry 2–3 · The Growing Colony',
        accreditationCue: 'Complete Enquiry 2 Quiz (60%+)',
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
        lessonIndex: 4,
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
        lessonIndex: 4,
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

  ks2_ww2: {
    unitId: 'ks2_ww2',
    title: 'World War II & The Home Front',
    era: '1933–1945',
    keyStage: 'KS2',
    curatorDebate: {
      title: 'Settle the History Detectives’ Debate: What Helped People Survive World War II Most?',
      prompt:
        'Using these six unseen museum objects instead of official speeches alone, pick one object that supports each claim below—then write your own Museum Label.',
      writtenRecordsTerm: 'official speeches',
      claimA: {
        label: 'Claim A · Clever Wartime Plans & Inventions',
        text: 'Britain stayed safe mainly through smart government planning, new safety gear, firefighting tools, and secret codebreaking machines.',
      },
      claimB: {
        label: 'Claim B · Everyday Kindness, Creativity & Teamwork',
        text: 'Ordinary families, neighbours, toy-makers, and even brave animals kept hope alive through care, recycling, and helping one another.',
      },
      synthesis:
        'Identity cards, baby anti-gas helmets, stirrup pumps, and Enigma rotors protected millions of lives across Britain. Yet these surviving objects prove survival depended just as much on everyday creativity and teamwork—parents stitching Christmas elephant toys from old cloth scraps, street neighbours working side by side with buckets of water, and wartime pigeons and dogs serving alongside families.',
    },
    exhibits: [
      {
        id: 'ks2ww2_01',
        tier: 1,
        lessonIndex: 0,
        name: '1939 National Registration Identity Card',
        date: 'September 1939',
        lessonLink: 'Enquiries 1–2 · Outbreak & Evacuation',
        accreditationCue: 'Complete Enquiry 1 or 2 Quick Recall (60%+) or Quiz',
        image: 'images/ks2_ww2/museum_01_national_registration_card_1939.jpg',
        archive: 'Imperial War Museums, London (D 1887)',
        mysteryClues: [
          { label: 'Cover', value: 'Folded stiff card stamped with the British Royal Coat of Arms' },
          { label: 'Printing', value: 'Bold capital letters: “NATIONAL REGISTRATION IDENTITY CARD”' },
          { label: 'Date', value: 'Issued to every British citizen on 29 September 1939' },
        ],
        mysteryPrompt:
          'Before 1939, British people did not carry identity cards to go shopping or catch a train. Why did the government suddenly hand one of these folded brown cards to every man, woman, and child?',
        hypotheses: [
          {
            id: 'a',
            text: 'A wartime identity card for rationing, evacuation, and security',
            isMatch: true,
            note: 'Spot on — on 29 September 1939 Britain counted every citizen so families could receive ration books, relocate evacuated children safely, and spot spies.',
          },
          {
            id: 'b',
            text: 'A special train ticket printed for children going to Lake Windermere',
            isMatch: false,
            note: 'Look at the printed title: it was a National Registration Identity Card issued to everyone in Britain at the start of the war in 1939.',
          },
          {
            id: 'c',
            text: 'A secret code sheet used inside Bletchley Park Hut 8',
            isMatch: false,
            note: 'Bletchley Park cipher keys were strictly secret; every family kept a National Registration Identity Card in a pocket or handbag.',
          },
        ],
        placard:
          'On 29 September 1939—just weeks after Britain declared war—enumerators knocked on every front door in the country to register the population. Every person received a folded card like this one bearing a unique registration code and their home address. Citizens had to show it to collect their ration book, register evacuated children, or prove who they were to police and wardens.',
        revealHeading: 'What War Maps Miss',
        revealsWhatChroniclesMiss:
          'History books often focus on tanks and planes, yet wartime life on the Home Front began with a tiny cardboard card in every pocket.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'An unused cover photo shows what the card looked like, not how a specific evacuated child felt carrying it.',
        whyItMatters:
          'Shows how quickly everyday British life was organised for war in September 1939.',
      },
      {
        id: 'ks2ww2_02',
        tier: 2,
        lessonIndex: 5,
        name: 'Baby’s Protective Anti-Gas Helmet',
        date: '1939–1940',
        lessonLink: 'Enquiries 1 & 6 · Civil Defence & The Blitz',
        accreditationCue: 'Complete Enquiry 6 Quick Recall (60%+) or Quiz',
        image: 'images/ks2_ww2/museum_02_baby_antigas_helmet_1940.jpg',
        archive: 'Imperial War Museums, London (D 656)',
        mysteryClues: [
          { label: 'Shape', value: 'Padded canvas hood stretched over a light metal frame' },
          { label: 'Front', value: 'Large clear plastic window so a parent could see inside' },
          { label: 'Hose', value: 'Accordion rubber hand-bellows attached to pump fresh filtered air' },
        ],
        mysteryPrompt:
          'Ordinary rubber gas masks did not fit babies or toddlers safely. Look closely at this padded canvas hood lying beside the hospital cot—how did nurses and parents keep a baby breathing clean air inside it?',
        hypotheses: [
          {
            id: 'a',
            text: 'A special wartime cradle built inside an Anderson shelter',
            isMatch: false,
            note: 'Look at the clear plastic window and metal hood frame—it wrapped directly around the baby’s head and shoulders.',
          },
          {
            id: 'b',
            text: 'A leather flying helmet worn by Women’s ATA ferry pilots',
            isMatch: false,
            note: 'Notice the white hospital cots and nurses teaching mothers—this helmet was designed strictly to protect babies under two.',
          },
          {
            id: 'c',
            text: 'A baby’s anti-gas hood where parents pumped clean air inside',
            isMatch: true,
            note: 'Exactly right — babies could not suck air through a heavy mask filter, so an adult squeezed the hand-pump to push clean air gently into the hood.',
          },
        ],
        placard:
          'Standard civilian rubber gas masks could suffocate a tiny baby who lacked the lung strength to draw air through a filter. British engineers invented this hooded Protective Helmet instead. A parent placed the baby’s head and chest inside, sealed the canvas flap around the waist, watched through the clear window, and steadily squeezed a rubber bellows pump to push clean, filtered air inside.',
        revealHeading: 'What Speeches Miss',
        revealsWhatChroniclesMiss:
          'Wartime posters looked brave and confident, while this hospital photograph reveals how carefully nurses and mothers had to prepare for the worst.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Because poison gas bombs were never dropped on British cities, this drill photo shows practice rather than an actual attack.',
        whyItMatters:
          'Brings home the real daily fear of air raids and how engineers adapted safety gear for the youngest children.',
      },
      {
        id: 'ks2ww2_03',
        tier: 3,
        lessonIndex: 7,
        name: 'Hand-Operated Wartime Stirrup Pump',
        date: '1941',
        lessonLink: 'Enquiries 6 & 8 · Blitz Fire-Watchers & Women at War',
        accreditationCue: 'Complete Enquiry 8 Quick Recall (60%+) or Quiz',
        image: 'images/ks2_ww2/museum_03_stirrup_pump_1941.jpg',
        archive: 'Imperial War Museums, London (D 3581)',
        mysteryClues: [
          { label: 'Handle', value: 'Tall metal T-handle above a narrow vertical cylinder' },
          { label: 'Hose', value: 'Long coiled rubber hose assembled by gloved factory workers' },
          { label: 'Teamwork', value: 'Required one person to pump, one to fetch buckets, and one to aim' },
        ],
        mysteryPrompt:
          'These women factory workers are building hundreds of simple hand-pumps with coiled rubber hoses. How did a basic metal pump inside a household water bucket help save whole streets during Blitz fire-bomb raids?',
        hypotheses: [
          {
            id: 'a',
            text: 'A bicycle tyre pump issued to Land Girls driving farm tractors',
            isMatch: false,
            note: 'Look at the heavy 30-foot coiled fire hose and metal stirrup foot-brace—this pump stood inside a bucket of water.',
          },
          {
            id: 'b',
            text: 'A bucket fire pump worked by three neighbours against bombs',
            isMatch: true,
            note: 'Spot on — fire engines could not reach every blazing roof, so street Fire Watchers teamed up in threes to pump water straight onto sparks and wooden beams.',
          },
          {
            id: 'c',
            text: 'A machine pumping rainwater out of London Underground stations',
            isMatch: false,
            note: 'Stirrup pumps pushed water out through a narrow jet or fine spray to put out small roof fires before fire engines arrived.',
          },
        ],
        placard:
          'During the Blitz, enemy bombers dropped thousands of small incendiary fire-bombs designed to burn roofs and attics before fire brigades could arrive. Every British street formed Fire-Watcher teams armed with a cheap stirrup pump. One person held the pump steady in a bucket of water, a second pumped the handle up and down, and a third crawled forward to spray the flames.',
        revealHeading: 'What Official Chronicles Miss',
        revealsWhatChroniclesMiss:
          'Newsreels often praised big fire engines, while this factory workbench shows both women war workers and ordinary neighbours keeping fires at bay.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A factory assembly photograph shows how pumps were built, not the smoke and danger faced by street Fire Watchers at night.',
        whyItMatters:
          'Shows how everyday neighbourhood teamwork and women’s factory work saved British homes during the Blitz.',
      },
      {
        id: 'ks2ww2_04',
        tier: 4,
        lessonIndex: 6,
        name: '“Make-Do and Mend” Recycled Christmas Elephant Toy',
        date: 'December 1943',
        lessonLink: 'Enquiry 7 · Rationing & Make-Do and Mend',
        accreditationCue: 'Complete Enquiry 7 Quick Recall (60%+) or Quiz',
        image: 'images/ks2_ww2/museum_04_makedo_christmas_dolls_1943.jpg',
        archive: 'Imperial War Museums, London (D 17282)',
        mysteryClues: [
          { label: 'Design', value: 'Stuffed cloth mother elephant holding a tiny baby elephant' },
          { label: 'Clothing', value: 'Patterned cotton apron skirt stitched from leftover dress scraps' },
          { label: 'Occasion', value: 'Made in December 1943 when toy shops had almost empty shelves' },
        ],
        mysteryPrompt:
          'By Christmas 1943, factories were busy making war supplies and new plastic or wooden toys were nearly impossible to buy. What does this handmade cloth elephant toy reveal about families during rationing?',
        hypotheses: [
          {
            id: 'a',
            text: 'An expensive luxury doll imported from Paris before 1939',
            isMatch: false,
            note: 'Look closely at the simple hand-sewn elephant ears and recycled floral apron—this was photographed in London in 1943 as wartime recycling.',
          },
          {
            id: 'b',
            text: 'Parents recycled old cloth scraps into Christmas toys',
            isMatch: true,
            note: 'Yes — under the “Make-Do and Mend” campaign, families turned old curtains, jumper wool, and dress offcuts into beloved handmade toys.',
          },
          {
            id: 'c',
            text: 'A lucky mascot carried by RAF pilots inside Spitfire cockpits',
            isMatch: false,
            note: 'This toy was crafted by civilians for children’s Christmas stockings when shop shelves were bare.',
          },
        ],
        placard:
          'Clothes were strictly rationed with coupons from 1941, and toy factories switched over to making wartime equipment. To give children a happy Christmas in 1943, British parents, grandparents, and women’s clubs joined the “Make-Do and Mend” campaign. Using leftover cotton curtain scraps, worn blankets, and old buttons, they stitched clever toys like this mother-and-baby elephant.',
        revealHeading: 'What Ration Books Miss',
        revealsWhatChroniclesMiss:
          'Ration coupons tell us what families could not buy, while a handmade stuffed elephant shows the love and imagination that filled the gap.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A single studio photograph preserves one toy’s design, though we do not know the name of the child who unwrapped it on Christmas morning.',
        whyItMatters:
          'Connects food and clothes rationing directly to children’s real memories of wartime childhood.',
      },
      {
        id: 'ks2ww2_05',
        tier: 5,
        lessonIndex: 8,
        name: 'Exploded Enigma Cipher Rotor Wheel',
        date: '1940–1945',
        lessonLink: 'Enquiry 9 · Bletchley Park Codebreakers',
        accreditationCue: 'Complete Enquiry 9 Quick Recall (60%+) or Quiz',
        image: 'images/ks2_ww2/museum_05_enigma_wired_rotor_cc0.jpg',
        archive: 'National Cryptologic Museum (Public Domain / CC0)',
        mysteryClues: [
          { label: 'Ring', value: 'Silver alphabet or number wheel marked clearly 01 to 26' },
          { label: 'Inside', value: 'Tangled bundle of green copper wires linking two sides in secret paths' },
          { label: 'Pins', value: 'Twenty-six tiny brass spring pins around the notched black wheel' },
        ],
        mysteryPrompt:
          'This palm-sized metal wheel looks like part of an old clock, yet cracking the secret inside its tangled green wires changed the course of World War II. Why did every single click of this wheel create such a huge puzzle for Bletchley Park?',
        hypotheses: [
          {
            id: 'a',
            text: 'A bicycle gear wheel made in Birmingham to save wartime petrol',
            isMatch: false,
            note: 'Look at the 26 numbered positions and delicate green electrical wires—each wire scrambled a typed letter into another letter.',
          },
          {
            id: 'b',
            text: 'A film reel from a London cinema newsreel projector in 1941',
            isMatch: false,
            note: 'Those 26 brass pins and internal wires belonged inside a German Enigma cipher machine.',
          },
          {
            id: 'c',
            text: 'An Enigma wheel that changed the secret letter code on each press',
            isMatch: true,
            note: 'Spot on — every time an operator pressed a key, the rotor clicked forward one notch, scrambling the electrical path into billions of changing combinations.',
          },
        ],
        placard:
          'Inside a German Enigma machine, three or four rotors like this sat side by side. Each rotor carried 26 brass pins connected through a maze of hidden wires. Every time a key was pressed, the first wheel turned one step—meaning typing “AAA” produced three completely different secret letters. Codebreakers at Bletchley Park used maths, captured rotors, and spinning Bombe machines to crack those daily settings.',
        revealHeading: 'What Maps Miss',
        revealsWhatChroniclesMiss:
          'Battlefield maps show where ships sailed, while this single exposed rotor reveals the invisible battle of brains and electrical maths behind the scenes.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'Inspecting one rotor shows how the Enigma scrambled letters, not the huge teamwork of thousands of WRNS women and mathematicians who broke it.',
        whyItMatters:
          'Makes Alan Turing and Bletchley Park’s codebreaking puzzle concrete and visual for young detectives.',
      },
      {
        id: 'ks2ww2_06',
        tier: 6,
        lessonIndex: null,
        isSynthesisExhibit: true,
        name: 'The PDSA Dickin Medal (“We Also Serve”)',
        date: 'Instituted December 1943',
        lessonLink: 'Hidden History · Courage Beyond Soldiers',
        accreditationCue: 'Settle the History Detectives’ Debate below or finish a unit quiz',
        image: 'images/ks2_ww2/museum_06_pdsa_dickin_medal_ogl.jpg',
        archive: 'Museum of London / Portable Antiquities Scheme (OGL v1.0)',
        mysteryClues: [
          { label: 'Ribbon', value: 'Green, dark brown, and pale-blue striped ribbon representing water, earth, and sky' },
          { label: 'Words', value: 'Embossed laurel wreath reading “For Gallantry” and “WE ALSO SERVE”' },
          { label: 'Rule', value: 'Awarded 54 times in World War II—yet NO human soldier was ever allowed to win it' },
        ],
        mysteryPrompt:
          'This bronze bravery medal was created in Britain in 1943 and carries the words “For Gallantry” and “WE ALSO SERVE”. Yet no human general, pilot, or sailor could ever earn it. Who won it—and what does it change about how we remember World War II?',
        hypotheses: [
          {
            id: 'a',
            text: 'A wartime bravery medal won by heroic animals, not soldiers',
            isMatch: true,
            note: 'Brilliant — Maria Dickin created this medal for animals who saved human lives in wartime: 32 messenger pigeons (such as GI Joe and Paddy), 18 dogs (including Rip who sniffed out Blitz survivors), 3 police horses, and Simon the ship’s cat.',
          },
          {
            id: 'b',
            text: 'A prize given to British school gardens growing large cabbages',
            isMatch: false,
            note: 'Notice the words “For Gallantry” and the green, brown, and blue ribbon standing for sea, land, and air service.',
          },
          {
            id: 'c',
            text: 'A medal awarded exclusively to top-secret Bletchley codebreakers',
            isMatch: false,
            note: 'Codebreakers were sworn to secrecy for decades; this medal honoured brave animals on the Home Front and battlefields.',
          },
        ],
        placard:
          'Founded in 1943 by animal charity pioneer Maria Dickin, the PDSA Dickin Medal is often called the animals’ Victoria Cross. During World War II, messenger pigeons flew coded SOS messages across storms, rescue dogs like Rip pulled trapped families out of bombed Blitz rubble, and horses kept calm beside firefighters. Awarded 54 times between 1943 and 1949, it reminds us that courage and teamwork reached every corner of wartime life.',
        revealHeading: 'What Official Medals Miss',
        revealsWhatChroniclesMiss:
          'Military medals list commanders and regiments, while “We Also Serve” celebrates the rescue dogs, carrier pigeons, and everyday helpers who saved lives at home.',
        limitHeading: 'What This Object Can’t Prove',
        evidenceLimit:
          'A medal honours extraordinary moments of bravery, though millions of ordinary pets and working animals also comforted families quietly without ever winning a medal.',
        whyItMatters:
          'Completes the unit with an unforgettable story of wartime loyalty, empathy, and teamwork.',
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
      heading: 'The Curator’s Challenge · What Forced Change From 1954 to 1968?',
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
        lessonIndex: 5,
        name: 'Graffiti-Painted Berlin Wall Concrete Slabs',
        date: 'Pre-Nov 1989',
        lessonLink: 'Enquiry 6 · Collapse of the Iron Curtain (1989)',
        accreditationCue: 'Complete Enquiry 6 Quick Check (60%+) or Gap Fill',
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
        lessonIndex: 6,
        name: 'Apollo 11 Stainless Steel Lunar Plaque',
        date: 'July 1969',
        lessonLink: 'Enquiry 7 · Reassessing the “Cold” War (1945–91)',
        accreditationCue: 'Complete Enquiry 7 Quick Check (60%+) or Gap Fill',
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
