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
  ks2_stone_to_iron_age: {
    "unitId": "ks2_stone_to_iron_age",
    "title": "Stone Age to Iron Age Britain",
    "era": "c. 800,000 BC–AD 43",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: What Shaped Prehistoric Britain Most?",
      "prompt": "Using these six unseen museum finds instead of big monuments and hillforts alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "big monuments and hillforts",
      "claimA": {
        "label": "Claim A · Sacred Beliefs, Rituals & Treasured Power",
        "text": "Prehistoric Britons poured their greatest skill into shared beliefs, sacred symbols, and glittering treasures that marked special people and ceremonies."
      },
      "claimB": {
        "label": "Claim B · Everyday Craft, Art & Clever Making",
        "text": "Ordinary artists, stone-carvers, and metalworkers shaped prehistoric life just as much through patient daily craft, storytelling art, and finely made personal objects."
      },
      "synthesis": "Huge monuments like Stonehenge and Maiden Castle show communities working together on a grand scale. Yet these six small museum treasures prove prehistoric Britain was rich in imagination and craft too—from Ice Age hunters scratching a horse onto a cave rib and Neolithic carvers shaping palm-sized stone balls and chalk drums, to Bronze Age goldsmiths hammering corrugated cups and sun pendants and Iron Age smiths swirling spirals onto bronze mirrors."
    },
    "exhibits": [
      {
        "id": "ks2_s2i_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Creswell Crags Engraved Horse Bone (“The Ochre Horse”)",
        "date": "c. 10,500 BC",
        "lessonLink": "Enquiry 1 · Ice Age Hunters & Doggerland",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_stone_to_iron_age/museum/museum_01_creswell_horse_rib.jpg",
        "archive": "The British Museum, London (Palart.855)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Smooth pale animal rib bone found deep inside Robin Hood Cave at Creswell Crags"
          },
          {
            "label": "Marks",
            "value": "Fine lines scratched with a sharp flint point showing a wild horse’s head and mane"
          },
          {
            "label": "Age",
            "value": "Carved around 12,500 years ago—Britain’s oldest known animal picture"
          }
        ],
        "mysteryPrompt": "Inside a dark Ice Age cave at Creswell Crags, someone sat by firelight with a sliver of flint and scratched faint lines into this flat rib bone. Why does this small piece of bone amaze archaeologists today?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Roman soldier’s tally stick used to count shields at Hadrian’s Wall",
            "isMatch": false,
            "note": "Look closely at the scratched mane and horse muzzle—this rib bone comes from an Ice Age cave over 10,000 years before Rome."
          },
          {
            "id": "b",
            "text": "Britain’s oldest Ice Age drawing, carved onto bone with flint",
            "isMatch": true,
            "note": "Spot on — excavated in Robin Hood Cave in 1876, this horse head engraving is the oldest piece of animal art ever found in Britain."
          },
          {
            "id": "c",
            "text": "A Neolithic wooden flute buried beneath Stonehenge’s sarsen stones",
            "isMatch": false,
            "note": "Notice there are no finger holes for music—someone carefully engraved a wild horse onto an animal rib bone with flint."
          }
        ],
        "placard": "Excavated in 1876 inside Robin Hood Cave at Creswell Crags in Derbyshire, this small rib bone carries the oldest figurative animal carving ever found in Britain. Using a razor-sharp flint blade, an Ice Age hunter-gatherer carefully incised the upright mane, arched neck, eye, and muzzle of a wild horse. Traces of reddish ochre dust clung to the cave floor, giving the carving its nickname.",
        "revealHeading": "What Flint Tools Miss",
        "revealsWhatChroniclesMiss": "Chipped handaxes show how Ice Age people hunted to stay alive, while this tiny horse engraving shows they also noticed beauty, told stories, and made art.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "We can see the skilled strokes of the flint tool, though nobody knows whether the artist carved the horse for good luck before a hunt, teaching, or fun.",
        "whyItMatters": "Proves Ice Age Britons living in caves at Creswell Crags created expressive animal art over 12,000 years ago."
      },
      {
        "id": "ks2_s2i_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Neolithic Multi-Knobbed Carved Stone Ball",
        "date": "c. 3200–2500 BC",
        "lessonLink": "Enquiry 2 · The First Farmers & Skara Brae",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_stone_to_iron_age/museum/museum_02_neolithic_carved_stone_ball.jpg",
        "archive": "The British Museum, London (Prehistoric Europe Gallery, Room 51)",
        "mysteryClues": [
          {
            "label": "Size",
            "value": "Fits neatly in the palm of one hand—about the size of a tennis ball"
          },
          {
            "label": "Surface",
            "value": "Dozens of smooth rounded bumps carefully pecked out of hard dark stone"
          },
          {
            "label": "Origin",
            "value": "Part of a mystery group of over 500 carved stone balls found mainly in Scotland"
          }
        ],
        "mysteryPrompt": "Neolithic people spent weeks grinding hard rock with sand and stone hammers—without any metal tools—to shape this palm-sized sphere covered in neat rounded knobs. Why did Stone Age farmers in Scotland spend so long making objects like this?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A rough slingstone thrown from Iron Age hillforts like Maiden Castle",
            "isMatch": false,
            "note": "Slingstones were quick, smooth river pebbles—nobody spent weeks carving neat symmetrical knobs onto a stone only to hurl it away."
          },
          {
            "id": "b",
            "text": "A Bronze Age stone mould used to cast flat copper axe heads",
            "isMatch": false,
            "note": "Look at the round bumpy surface: this is a solid carved ball from Neolithic Scotland, long before metal-casting moulds arrived."
          },
          {
            "id": "c",
            "text": "A prized Neolithic stone symbol passed around during ceremonies",
            "isMatch": true,
            "note": "Yes — these carefully shaped Scottish spheres show zero battle chips, so archaeologists think elders held them as badges of pride or ceremony."
          }
        ],
        "placard": "Over 500 carved stone balls—known as petrospheres—have been found across Scotland, including in Neolithic houses like Skara Brae on Orkney. Makers used harder cobbles and wet sand to peck and polish tough rock into neat balls with anywhere from three to more than a hundred bosses. None show heavy battle damage, so archaeologists think elders or community leaders held them as symbols of pride, status, or meeting rituals.",
        "revealHeading": "What Stone Houses Miss",
        "revealsWhatChroniclesMiss": "Stone beds and hearths show how Skara Brae families stayed warm, while this painstakingly carved ball hints at art, ceremony, and pride.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "With no written rules surviving from 3000 BC, historians still debate whether these balls were leadership badges, rolling weights, or ritual objects.",
        "whyItMatters": "Shows the patience, geometry, and mysterious traditions of Britain’s earliest farming villages."
      },
      {
        "id": "ks2_s2i_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "The Folkton Drums (Carved Chalk Cylinders)",
        "date": "c. 2600–2000 BC",
        "lessonLink": "Enquiry 3 · Secrets of Stonehenge",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_stone_to_iron_age/museum/museum_03_folkton_chalk_drums.jpg",
        "archive": "The British Museum, London (1893,1228.15–17)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Three solid drums carved out of soft white Yorkshire chalk"
          },
          {
            "label": "Carvings",
            "value": "Swirling spirals on top and wide staring eyebrows and eyes on the sides"
          },
          {
            "label": "Findspot",
            "value": "Buried beside a Neolithic child’s grave at Folkton in East Yorkshire"
          }
        ],
        "mysteryPrompt": "Despite their name, these three solid white cylinders cannot be beaten to make music. Look closely at the carved spirals and wide staring eyes on their sides—what secrets do archaeologists think these chalk “drums” hold?",
        "hypotheses": [
          {
            "id": "a",
            "text": "Solid chalk sculptures with patterns linked to Stonehenge makers",
            "isMatch": true,
            "note": "Spot on — their carvings match Neolithic art across Britain, and their sizes even match the measuring unit used to build Stonehenge!"
          },
          {
            "id": "b",
            "text": "Hollow clay porridge pots from Must Farm’s burnt river roundhouses",
            "isMatch": false,
            "note": "Look closely at the white chalk cylinders: they are solid carved chalk from Yorkshire around 2500 BC, not burnt Bronze Age clay pots."
          },
          {
            "id": "c",
            "text": "Roman stone mile-markers placed along straight cobbled British roads",
            "isMatch": false,
            "note": "These tiny drums carry prehistoric spiral and eyebrow art from the age of Stonehenge—over 2,000 years before Roman roads."
          }
        ],
        "placard": "Discovered in 1889 inside a child’s burial mound at Folkton in East Yorkshire, these three solid chalk cylinders were carved around the same time builders raised the giant stones at Stonehenge. Their zigzags, cross-hatching, and spirals match patterns carved in stone tombs from Orkney to Ireland. Amazingly, recent studies show the circumferences of the three drums divide neatly into the exact measuring unit used at Stonehenge!",
        "revealHeading": "What Giant Stones Miss",
        "revealsWhatChroniclesMiss": "Standing circles show huge teamwork outdoors, while these delicate chalk drums reveal shared symbols and measuring traditions linking communities hundreds of miles apart.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Seeing the eyebrow faces and spirals tells us what symbols mattered to Neolithic people, not the exact story or blessing spoken at the child’s funeral.",
        "whyItMatters": "Connects Stonehenge’s builders with shared art, measurement, and care across Neolithic Britain."
      },
      {
        "id": "ks2_s2i_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "The Ringlemere Early Bronze Age Gold Cup",
        "date": "c. 1700–1500 BC",
        "lessonLink": "Enquiry 4 · Bronze Age & Beaker People",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_stone_to_iron_age/museum/museum_04_ringlemere_gold_cup.jpg",
        "archive": "The British Museum, London (2003,0501.1) / Portable Antiquities Scheme",
        "mysteryClues": [
          {
            "label": "Metal",
            "value": "Thin ribbed sheet beaten out of a single precious lump of solid gold"
          },
          {
            "label": "Handle",
            "value": "Broad strap handle attached near the rim with diamond-shaped rivets"
          },
          {
            "label": "Damage",
            "value": "Squashed sideways like an accordion after 3,500 years under farm soil"
          }
        ],
        "mysteryPrompt": "A metal-detectorist spotted a gleam in a Kent ploughed field in 2001 and pulled out this crumpled yellow cup. Even battered and bent, why is this object one of the greatest wonders of Britain’s Early Bronze Age?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A clay Bell Beaker drinking mug shaped on a potter’s wheel",
            "isMatch": false,
            "note": "Look at the gleaming metal and wavy beaten ribs—this is solid gold, not clay pottery."
          },
          {
            "id": "b",
            "text": "A rare ritual cup beaten from one piece of gold, hit by ploughs",
            "isMatch": true,
            "note": "Exactly right — a Bronze Age master goldsmith hammered it from one lump of gold before modern farm ploughs squashed it underground."
          },
          {
            "id": "c",
            "text": "An Iron Age chariot hub-cap made for a Celtic hillfort commander",
            "isMatch": false,
            "note": "Look at the handle and flared rim at the top: it is a ceremonial Early Bronze Age drinking cup dating to around 1700–1500 BC."
          }
        ],
        "placard": "Crafted around 1700–1500 BC, this cup was hammered from a single solid nugget of gold into wavy horizontal ribs—a rare technique shared with goldsmiths across the English Channel. Only a handful of Early Bronze Age gold cups survive in all of Europe. Buried beside a monumental barrow at Ringlemere in Kent, it was squashed flat by modern farm ploughs before metal-detectorist Cliff Bradshaw discovered it in 2001.",
        "revealHeading": "What Graves Miss",
        "revealsWhatChroniclesMiss": "Skeletons show who was buried with weapons, while a beaten gold cup proves British Bronze Age metalworkers mastered extraordinary skill and cross-Channel links.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Plough damage twisted the cup’s shape and disturbed the soil around it, making it harder to tell whether it was buried with a chief or left as a shrine gift.",
        "whyItMatters": "Highlights Early Bronze Age goldsmith mastery and long-distance prestige across southern Britain."
      },
      {
        "id": "ks2_s2i_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "The Shropshire Sun Pendant (Late Bronze Age Bulla)",
        "date": "c. 1000–750 BC",
        "lessonLink": "Enquiry 5 · Must Farm — “Britain’s Pompeii”",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_stone_to_iron_age/museum/museum_05_shropshire_sun_pendant.jpg",
        "archive": "The British Museum, London / Portable Antiquities Scheme (HESH-43148A)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "D-shaped hollow gold pendant—only 4.7 cm across—with loop tubes at each corner"
          },
          {
            "label": "Patterns",
            "value": "Tiny hatched triangles and curved arcs shining like rising sunbeams"
          },
          {
            "label": "Era",
            "value": "Found in wet Shropshire ground from the exact era of Must Farm (c. 1000–750 BC)"
          }
        ],
        "mysteryPrompt": "Tiny enough to sit on a child’s palm, this hollow gold jewel dates to around 1000–750 BC—the very centuries when families lived in stilt houses at Must Farm. What do its glowing sun-ray patterns and boggy hiding place suggest?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Late Bronze Age sun pendant with delicate lines on thin gold",
            "isMatch": true,
            "note": "Spot on — called a bulla, this 3,000-year-old jewel shows sun-ray geometry carved onto paper-thin gold without any magnifying glass."
          },
          {
            "id": "b",
            "text": "A heavy iron neck-collar worn by Celtic warriors at Maiden Castle",
            "isMatch": false,
            "note": "Look at its size and bright yellow glow: it is a tiny Late Bronze Age gold pendant hung on a cord, not an iron Iron Age collar."
          },
          {
            "id": "c",
            "text": "A Roman emperor’s gold coin stamped in London after AD 43 invasion",
            "isMatch": false,
            "note": "Notice the two hanging tubes at the top corners and geometric triangles—it was worn as a sacred Late Bronze Age pendant long before Rome."
          }
        ],
        "placard": "Discovered in the Shropshire Marches in 2018, this D-shaped gold pendant—called a bulla—dates to 1000–750 BC, the Late Bronze Age world of Must Farm and Flag Fen. Without any magnifying glasses, a master craftworker engraved razor-sharp triangles and curved sun-arcs onto hollow sheet gold. Like bronze swords and shields at Flag Fen, precious objects were often placed in watery bogs as sacred gifts.",
        "revealHeading": "What Stilt Villages Miss",
        "revealsWhatChroniclesMiss": "Burnt pots and eel traps show everyday village life at Must Farm, while this miniature sun pendant reveals the glowing artistry and sky beliefs of the same era.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "X-rays showed dark earthy clay packed inside the hollow gold, though scientists cannot be sure whether the smith put it there to shape the gold or if wet peat slipped in later.",
        "whyItMatters": "Connects Late Bronze Age craftsmanship with sacred wetland offerings across Britain."
      },
      {
        "id": "ks2_s2i_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "The Desborough Engraved Celtic Bronze Mirror",
        "date": "c. 50 BC–AD 50",
        "lessonLink": "Hidden History · Enquiry 6 · Iron Age Celts & Hillforts",
        "accreditationCue": "Complete Enquiry 6 Quick Recall (60%+) or finish the unit debate",
        "image": "images/ks2_stone_to_iron_age/museum/museum_06_desborough_bronze_mirror.jpg",
        "archive": "The British Museum, London (1924,0109.1)",
        "mysteryClues": [
          {
            "label": "Two Sides",
            "value": "Front side polished bright to reflect a face; back side covered in swirling art"
          },
          {
            "label": "Handle",
            "value": "Cast bronze handle shaped like curving Celtic loops and trumpet rings"
          },
          {
            "label": "Detail",
            "value": "Hundreds of tiny crisscross hatched lines etched with compass-like precision"
          }
        ],
        "mysteryPrompt": "Found by ironstone diggers in Northamptonshire in 1908, this gleaming bronze circle is NOT a warrior’s shield or weapon. Look closely at the swirling trumpet curves and looped handle—what was it used for, and how does it change our picture of Iron Age Britons?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A small Celtic shield carried into battle against Roman soldiers",
            "isMatch": false,
            "note": "Look at the ornate bottom loop handle for holding in one hand—this delicate engraved bronze disc was a mirror, not battle armour."
          },
          {
            "id": "b",
            "text": "A Bronze Age frying pan discovered in the burnt ruins of Must Farm",
            "isMatch": false,
            "note": "Notice the swirling Celtic La Tène patterns on the back and polished front—it is an Iron Age mirror from around 50 BC–AD 50."
          },
          {
            "id": "c",
            "text": "An Iron Age bronze mirror showing peaceful everyday Celtic artistry",
            "isMatch": true,
            "note": "Brilliant — Roman writers often called Britons “barbarians”, yet this mirror proves Celtic craftworkers made breathtaking personal luxury."
          }
        ],
        "placard": "Dated to c. 50 BC–AD 50, the Desborough Mirror is one of the finest works of Celtic art ever found in Britain. The front was rubbed to a bright golden reflection so its owner could check hair, braids, or face paint, while the back bursts with swirling La Tène spirals filled in with tiny compass-planned basket hatching. Roman writers called Iron Age Britons “barbarians”, yet this mirror proves Celtic workshops produced breathtaking beauty and personal luxury.",
        "revealHeading": "What Hillfort Walls Miss",
        "revealsWhatChroniclesMiss": "Hillfort ditches and horned helmets highlight fighting and defence, while this mirror reveals daily grooming, pride, and brilliant Celtic geometry.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Quarry workers dug the mirror up in 1908 without recording the grave around it, so we do not know the name or life story of the person who held it.",
        "whyItMatters": "Refutes the myth of “primitive” Iron Age life and crowns the unit with unforgettable Celtic craftsmanship."
      }
    ]
  },
  ks2_ancient_egypt: {
    "unitId": "ks2_ancient_egypt",
    "title": "Ancient Egypt",
    "era": "c. 3500–30 BC",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: What Built Ancient Egypt’s 3,000-Year Story?",
      "prompt": "Using these six unseen museum objects instead of temple carvings and royal statues alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "temple carvings and royal statues",
      "claimA": {
        "label": "Claim A · Powerful Pharaohs & Sacred Beliefs",
        "text": "Ancient Egypt lasted three thousand years because powerful pharaohs, priests, and temple builders shaped every kingdom with royal monuments and protective magic."
      },
      "claimB": {
        "label": "Claim B · Everyday Hands, River Life & Ordinary People",
        "text": "Ordinary potters, quarry workers, scribes, and grieving mourners kept Egypt alive every day through skilled craft, hard work, and care for one another."
      },
      "synthesis": "Royal monuments like Hatshepsut’s buried adze and turquoise Wedjat charms prove how deeply pharaohs and temple beliefs united Egypt. Yet these six museum finds reveal that everyday hands built that world too—Predynastic potters painting Nile boats before any pharaoh ruled, Old Kingdom masons swinging worn wooden mallets, scribes grinding red and black ink, and mourners weaving spring wildflowers for Tutankhamun’s funeral feast."
    },
    "exhibits": [
      {
        "id": "ks2egypt_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Predynastic Decorated Pottery Jar with Nile Boat",
        "date": "c. 3500–3300 BC",
        "lessonLink": "Enquiry 1 · Four River Cradles & The Gift of the Nile",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_egypt/museum/museum_01_predynastic_boat_jar_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (20.2.10)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Rounded golden clay pot (30 cm tall) painted with dark reddish-brown lines"
          },
          {
            "label": "Picture",
            "value": "A long curved boat with dozens of oars, two square cabins, and standing people"
          },
          {
            "label": "Scenery",
            "value": "Zig-zag water bands, pointed desert hills, wild ibexes, and wading flamingos"
          }
        ],
        "mysteryPrompt": "This clay jar was baked around 3500–3300 BC—hundreds of years before King Narmer united Egypt and long before any stone pyramid existed. What does the lively boat painted around its belly tell us about the earliest Nile villages?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A king’s golden honey jar buried beside the Great Sphinx",
            "isMatch": false,
            "note": "Look at the plain baked clay and early reddish paint—this pot dates to c. 3500–3300 BC, nearly a thousand years before the Great Sphinx was carved."
          },
          {
            "id": "b",
            "text": "A cooking pot brought from Ancient Sumer in a backpack",
            "isMatch": false,
            "note": "Check the painted scenery: Nile flamingos, desert ibexes, and a many-oared Egyptian river boat show local life right beside the River Nile."
          },
          {
            "id": "c",
            "text": "Early river villagers painted Nile boats before pharaohs",
            "isMatch": true,
            "note": "Spot on — even before Egypt had pharaohs or cities, skilled potters shaped desert marl clay and painted busy Nile boats carrying people, cargo, and tall standards along the river."
          }
        ],
        "placard": "Shaped around 3500–3300 BC during Egypt’s Predynastic period, this pale marl-clay jar (30 cm tall) was painted before King Narmer wore the Double Crown. Around its sides glide multi-oared Nile boats with twin cabins, human figures, and a palm frond at the prow, framed by wavy river lines, desert triangles, horned ibexes, and rows of long-legged flamingos.",
        "revealHeading": "What Royal Lists Miss",
        "revealsWhatChroniclesMiss": "Later pharaohs carved king lists starting with Narmer, yet this painted jar proves Egyptians already mastered river boats, trade, and vivid art centuries earlier.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A painted burial jar shows what boats and wildlife villagers celebrated, though it cannot tell us the exact words or songs rowers chanted on the water.",
        "whyItMatters": "Shows how the River Nile connected villages into a thriving culture long before the first pyramids."
      },
      {
        "id": "ks2egypt_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Old Kingdom Builder’s Wooden Mallet",
        "date": "c. 2649–2100 BC",
        "lessonLink": "Enquiry 2 · Pyramids of Giza & The Great Sphinx",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_egypt/museum/museum_02_old_kingdom_mallet_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (97.4.65)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "One-piece carved hardwood tool (27.5 cm long) with a thick rounded head and narrow handle"
          },
          {
            "label": "Damage",
            "value": "Deep dents, gouges, and splintered wood chewed into the rounded top"
          },
          {
            "label": "Age",
            "value": "Dated to Egypt’s Old Kingdom—the exact era of the great stone pyramids"
          }
        ],
        "mysteryPrompt": "Old Kingdom builders had no iron hammers, steel cranes, or power drills. Look closely at the battered, chewed-up head of this 4,500-year-old wooden club—what tough daily job left those deep marks?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A wooden mallet used to hammer stone chisels",
            "isMatch": true,
            "note": "Exactly right — masons swung heavy hardwood mallets like this thousands of times a day to drive soft copper chisels and wooden wedges into limestone blocks."
          },
          {
            "id": "b",
            "text": "A smooth rolling pin used by palace bakers to flatten wheat dough",
            "isMatch": false,
            "note": "Notice the narrow hand-grip at the bottom and the deep splintered dents across the thick head—dough never battered hard wood like that!"
          },
          {
            "id": "c",
            "text": "A royal sceptre carried inside Tutankhamun’s funeral procession",
            "isMatch": false,
            "note": "Royal sceptres gleamed with gold and precious stones, and Tutankhamun lived over a thousand years after this Old Kingdom tool."
          }
        ],
        "placard": "Carved from a single dense piece of wood during Egypt’s Old Kingdom (c. 2649–2100 BC), this 27.5 cm mason’s mallet survives with every dent and splinter intact. Quarry workers and stone-dressers gripped the slim lower handle and brought the heavy rounded head crashing down onto copper chisels and wooden wedges to split and smooth giant limestone blocks.",
        "revealHeading": "What Grand Pyramids Miss",
        "revealsWhatChroniclesMiss": "Tourists admire the gleaming smooth sides of Giza’s pyramids, while a scarred wooden mallet lets us feel the sore arms and steady rhythm of ordinary stone-dressers.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A battered wooden mallet proves how masons struck chisels by hand, yet one tool cannot show how teams hauled multi-tonne blocks up mud-brick ramps.",
        "whyItMatters": "Makes Old Kingdom engineering real by showing the simple muscle-powered tools behind giant monuments."
      },
      {
        "id": "ks2egypt_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Wooden Scribe’s Palette with Red & Black Ink and Reed Brushes",
        "date": "c. 1002–1000 BC",
        "lessonLink": "Enquiry 3 · Scribes, Hieroglyphs & Everyday Life",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_egypt/museum/museum_03_scribe_palette_brushes_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (47.123a–g)",
        "mysteryClues": [
          {
            "label": "Colours",
            "value": "Two solid paint blocks at one end—one jet black, one bright brick-red"
          },
          {
            "label": "Tools",
            "value": "Thin dried river reeds tucked inside a long wooden slot down the middle"
          },
          {
            "label": "Writing",
            "value": "Tiny carved hieroglyphs running neatly along the wooden side edge"
          }
        ],
        "mysteryPrompt": "This sleek 48 cm wooden board belonged to a real Egyptian temple scribe. Why did its owner carry solid red and black cakes of ink—instead of liquid ink bottles—and why tuck slim river reeds inside the centre slot?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A carpenter’s flat wooden ruler marked in royal cubits",
            "isMatch": false,
            "note": "Look at the thick black and red ink cakes on the left end and the narrow reed pens—this was a writing kit, not a measuring stick."
          },
          {
            "id": "b",
            "text": "A scribe’s ink tray with red and black paint and reed pens",
            "isMatch": true,
            "note": "Spot on — scribes dipped chewed reed brushes in water to wet the black soot cake for main writing and the red-ochre cake for titles, dates, and special warnings."
          },
          {
            "id": "c",
            "text": "A painted wooden game board with ivory pieces for playing Senet",
            "isMatch": false,
            "note": "Senet boards have a 30-square grid; this board has ink wells and a sliding pen holder for writing on papyrus scrolls."
          }
        ],
        "placard": "Carved from pale wood nearly half a metre long and inscribed for Smendes II, a High Priest of Amun at Thebes (c. 1002–1000 BC), this complete scribe’s palette still holds its original black carbon-soot cake, brick-red ochre cake, and slender rush pens. Scribes chewed the reed tips to soften the fibres like tiny paintbrushes, wet a cake with Nile water, and wrote neat columns across papyrus.",
        "revealHeading": "What Papyrus Scrolls Miss",
        "revealsWhatChroniclesMiss": "Finished scrolls look effortless in museum cases, whereas a dusty wooden palette shows the practical pocket pencil-case every Egyptian scribe carried to work.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A High Priest’s inscribed palette proves how wealthy trained scribes worked, not whether village farmers could read or write a single sign.",
        "whyItMatters": "Connects how hieroglyphs and medical scrolls were physically written using river reeds and mineral inks."
      },
      {
        "id": "ks2egypt_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "Faience Eye of Horus (Wedjat) Protective Amulet",
        "date": "c. 1080–664 BC",
        "lessonLink": "Enquiry 4 · Gods, Mummies & Weighing the Heart",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_egypt/museum/museum_04_wedjat_eye_amulet_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (26.7.1032)",
        "mysteryClues": [
          {
            "label": "Colour",
            "value": "Bright turquoise-blue glazed ceramic (6.5 cm wide) with black eyebrow and white stone eye"
          },
          {
            "label": "Guardians",
            "value": "A rearing yellow-and-blue cobra on the right and a winged lioness tucked underneath"
          },
          {
            "label": "Meaning",
            "value": "Shaped like the healed falcon-eye of sky god Horus, symbolising wholeness and safety"
          }
        ],
        "mysteryPrompt": "Egyptian embalmers spent seventy days wrapping a mummy in long strips of linen—and tucked dozens of small glowing blue charms like this right inside the bandages. Why place a sky god’s eye over a person’s chest?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A blue glass bracelet worn by children swimming in the Nile",
            "isMatch": false,
            "note": "Notice its flat openwork square shape with no wrist loop—this fragile glazed charm was sewn or tucked inside mummy wrappings."
          },
          {
            "id": "b",
            "text": "A decorative stone tile glued onto a pyramid’s outer wall",
            "isMatch": false,
            "note": "At just 6.5 centimetres wide, this delicate turquoise amulet with a rearing cobra and lioness was worn on a person, not cemented onto a giant wall."
          },
          {
            "id": "c",
            "text": "A magical Eye of Horus charm tucked inside mummy wrappings",
            "isMatch": true,
            "note": "Brilliant — Egyptians believed the Wedjat (Eye of Horus), backed by a cobra and fierce lioness, healed wounds and shielded the soul on its journey to the Hall of Judgement."
          }
        ],
        "placard": "Shining in vivid turquoise faience with a pale aragonite eye and jet-black pupil (c. 1080–664 BC), this 6.5 cm openwork Wedjat amulet represents the healed eye of the falcon god Horus. Below the eye crouch two fierce guardians—a rearing cobra (Wadjet) and a winged lioness—meant to protect both living wearers and wrapped mummies on the dangerous road to the Afterlife.",
        "revealHeading": "What Painted Tombs Miss",
        "revealsWhatChroniclesMiss": "Massive temple statues make Egyptian religion look distant and royal, while this palm-sized charm shows the everyday comfort families tucked beside loved ones.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A museum amulet shows what protective symbols priests and families trusted, though it cannot tell us the name of the person buried with it.",
        "whyItMatters": "Helps pupils connect Egyptian gods, magic charms, and the seventy-day mummification ritual."
      },
      {
        "id": "ks2egypt_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Ceremonial Adze from Hatshepsut’s Hidden Temple Pit",
        "date": "c. 1473–1458 BC",
        "lessonLink": "Enquiry 5 · Hatshepsut, Nefertiti & Ramesses II",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_egypt/museum/museum_05_hatshepsut_foundation_adze_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (96.4.7)",
        "mysteryClues": [
          {
            "label": "Parts",
            "value": "Curved wooden handle bound tightly with crisscrossing brown leather straps to a metal blade"
          },
          {
            "label": "Condition",
            "value": "Blade shows zero carpenter wear—it was never used to chop real timber"
          },
          {
            "label": "Hiding-place",
            "value": "Dug out of a sealed pit buried deep beneath Pharaoh Hatshepsut’s cliff temple"
          }
        ],
        "mysteryPrompt": "Years after female Pharaoh Hatshepsut died, workers chiselled her name and statues off temple walls across Egypt. So how did this clean wooden-and-copper builder’s tool survive intact—and why was it buried under a stone floor?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A bronze farming hoe lost beside an ordinary Nile shaduf",
            "isMatch": false,
            "note": "Look at its neat leather binding and sharp flat woodworker’s blade—this ceremonial adze came from a sealed temple pit at Deir el-Bahari, not a muddy field."
          },
          {
            "id": "b",
            "text": "A builder’s tool buried under Hatshepsut’s temple",
            "isMatch": true,
            "note": "Spot on — before raising her cliff temple at Deir el-Bahari, Hatshepsut buried miniature tools and plaques in secret corner pits, leaving underground proof of her reign."
          },
          {
            "id": "c",
            "text": "A Roman soldier’s iron axe captured near Alexandria",
            "isMatch": false,
            "note": "Look at the curved handle and flat copper-alloy blade—it is a traditional Egyptian woodworking adze dated c. 1473–1458 BC, 1,400 years before Rome."
          }
        ],
        "placard": "Crafted from wood, dark copper alloy, and braided leather thongs around 1473–1458 BC, this ceremonial adze was buried in Foundation Deposit 1 beneath Queen Hatshepsut’s cliff-side temple at Deir el-Bahari. Builders sealed model tools, food offerings, and inscribed plaques into corner pits to bless the temple—creating underground time capsules that survived later erasures above ground.",
        "revealHeading": "What Chiselled Walls Miss",
        "revealsWhatChroniclesMiss": "When later rulers smashed Hatshepsut’s public statues and erased her cartouches, sealed foundation pits preserved quiet, unbreakable proof of who built the temple.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A buried foundation tool proves Hatshepsut commissioned her temple with full royal rituals, though it cannot explain why later rulers tried to erase her name.",
        "whyItMatters": "Shows young historians how archaeology uncovers evidence that later rulers tried to wipe away."
      },
      {
        "id": "ks2egypt_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "Dried Flower & Olive-Leaf Collar from Tutankhamun’s Funeral",
        "date": "c. 1328–1318 BC",
        "lessonLink": "Enquiry 6 · Tutankhamun’s Tomb & Cleopatra VII",
        "accreditationCue": "Complete Enquiry 6 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_egypt/museum/museum_06_tutankhamun_floral_collar_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (09.184.214)",
        "mysteryClues": [
          {
            "label": "Materials",
            "value": "Real dried olive leaves, blue cornflowers, yellow petals, and berries sewn onto papyrus"
          },
          {
            "label": "Fastening",
            "value": "Twisted linen tie-cords at the top so a real guest could wear it around the neck"
          },
          {
            "label": "Discovery",
            "value": "Packed inside a pottery jar in Tutankhamun’s embalming pit—15 years before Howard Carter’s 1922 find"
          }
        ],
        "mysteryPrompt": "Tutankhamun’s tomb glittered with solid gold masks and gilded chariots—yet fifteen years before Carter’s 1922 breakthrough, archaeologists found this fragile collar of real leaves and garden flowers in a nearby pit. What can dried petals reveal that solid gold hides?",
        "hypotheses": [
          {
            "id": "a",
            "text": "Real garden flowers and leaves woven for Tutankhamun’s funeral",
            "isMatch": true,
            "note": "Wonderful detective work — mourners wore fresh spring flower collars at Tutankhamun’s funeral meal before sealing them in jars, revealing both the spring season (March–April) and real human grief."
          },
          {
            "id": "b",
            "text": "A bright golden breastplate hammered for Queen Cleopatra’s crown",
            "isMatch": false,
            "note": "Look closely at the brittle brown olive leaves, tiny seeds, and woven papyrus backing—there is no solid gold here, and it dates 1,300 years before Cleopatra."
          },
          {
            "id": "c",
            "text": "A woven straw basket used to carry limestone blocks up Giza ramps",
            "isMatch": false,
            "note": "Notice the curved U-shaped neck opening, colourful beads, and delicate linen neck ties—it was worn around the shoulders at a royal funeral feast."
          }
        ],
        "placard": "Over 3,300 years old, this broad collar (40 cm wide) was woven from real olive and persea leaves, cornflowers, blue lotus petals, nightshade berries, and tiny turquoise beads stitched onto papyrus. Found in Tutankhamun’s embalming cache (KV54) in 1907—before Howard Carter uncovered KV62—it was worn at the boy-pharaoh’s final funeral meal, proving by its spring blooms that he was buried in March or April.",
        "revealHeading": "What Golden Masks Miss",
        "revealsWhatChroniclesMiss": "Solid gold coffins and royal decrees dazzle us with power, whereas fragile dried petals reveal the exact spring month Tutankhamun was buried and the ordinary flowers people brought to say goodbye.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A single funeral-feast collar tells us the season and ceremony of Tutankhamun’s burial, yet cannot solve how the teenage king died or how Egypt finally fell under Cleopatra VII.",
        "whyItMatters": "Brings the entire 3,000-year Egyptian story down to real human feeling—showing ordinary petals beside royal gold."
      }
    ]
  },
  ks2_ancient_greece: {
    "unitId": "ks2_ancient_greece",
    "title": "Ancient Greece",
    "era": "c. 800–146 BC",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: What Tells Us Most About Ancient Greece?",
      "prompt": "Using these six unseen museum objects instead of marble temples and hero poems alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "marble temples and hero poems",
      "claimA": {
        "label": "Claim A · Clever Skills, Trade & Inventions",
        "text": "Ancient Greece thrived because of practical skills—sea-trading jars, hoplite gear, medical tools, and clever gear-wheel calculators."
      },
      "claimB": {
        "label": "Claim B · Everyday Life, Childhood & Shared Sport",
        "text": "Ordinary people’s daily lives—children’s toys, Olympic athletes’ training weights, and shared beliefs—tell us just as much as famous battles."
      },
      "synthesis": "Marble temples and hero poems show how Greeks wanted to be remembered, yet these six surviving objects reveal how Greece really worked. Sea-traders carried perfumed oil in octopus jars while children played with jointed clay dolls, Olympic jumpers swung heavy lead weights to fly further, hoplites planted inscribed spear-butts in camp, doctors warmed bronze cupping vessels, and Hellenistic engineers built gear-wheel calculators that even tracked future Olympic Games."
    },
    "exhibits": [
      {
        "id": "ks2ag_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Mycenaean Terracotta Octopus Stirrup Jar",
        "date": "c. 1200–1100 BC",
        "lessonLink": "Enquiry 1 · Mountains, Islands & City-States",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_greece/museum/greece_museum_01_octopus_stirrup_jar_met.jpg",
        "archive": "The Metropolitan Museum of Art, New York (53.11.6)",
        "mysteryClues": [
          {
            "label": "Artwork",
            "value": "Swirling black-brown octopus with wide ringed eyes, curling tentacles, and painted fish"
          },
          {
            "label": "Top Handles",
            "value": "Two loop handles meet a solid closed-off centre stem beside a narrow side spout"
          },
          {
            "label": "Size",
            "value": "26 cm tall rounded clay vase built to sit steady without tipping easily"
          }
        ],
        "mysteryPrompt": "Look at the top of this Mycenaean clay jar: the tall middle neck between the two handles is completely sealed shut, so liquid only drips out of a tiny side spout! Why did Bronze Age Greek potters build jars like this—and paint an octopus wrapping all the way round?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A sealed sea-trader's jar built to keep oil from spilling",
            "isMatch": true,
            "note": "Spot on — called a “stirrup jar” because its handles look like riding stirrups, this clever narrow-spouted bottle stopped precious olive oil or scented perfume from splashing out on rocking wooden ships."
          },
          {
            "id": "b",
            "text": "A Greek soldier's water bottle carried across mountain paths",
            "isMatch": false,
            "note": "Look at the wide 21.5 cm belly and sea creatures painted on the clay—this 26 cm storage jar was packed inside wooden merchant ships, not clipped to a soldier's belt."
          },
          {
            "id": "c",
            "text": "A painted honey bowl left beside Mycenae's stone Lion Gate",
            "isMatch": false,
            "note": "Its closed-off middle stem and narrow pouring spout were designed for pouring liquid oil drop by drop rather than scooping thick honey."
          }
        ],
        "placard": "Made in the Mycenaean Bronze Age around 1200–1100 BC, this rounded clay “stirrup jar” was built for life at sea. Potters sealed the tall central stem between the two loop handles and added a narrow spout on the shoulder so expensive olive oil or perfumed oil could be poured slowly without spilling on a rolling ship. Its bold octopus and darting fish celebrate the Aegean Sea that linked Greek islands and mainland ports.",
        "revealHeading": "What Fortress Walls Miss",
        "revealsWhatChroniclesMiss": "Stone ruins like Mycenae's Lion Gate show mighty kings, while one octopus jar proves ordinary sailors and potters turned Greece's rocky seas into busy trade highways.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A museum jar shows how Mycenaean traders packed liquid oil, though it cannot tell us which island harbour the ship sailed from or what the buyer traded back.",
        "whyItMatters": "Brings Bronze Age Greek sea-trade and clever everyday pottery design vividly to life."
      },
      {
        "id": "ks2ag_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Corinthian Jointed Terracotta Doll",
        "date": "5th century BC",
        "lessonLink": "Enquiry 2 · Growing Up in Athens and Sparta",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_greece/museum/greece_museum_02_corinthian_jointed_doll_met.jpg",
        "archive": "The Metropolitan Museum of Art, New York (44.11.8)",
        "mysteryClues": [
          {
            "label": "Size",
            "value": "12 cm tall baked clay figure painted in red and dark brown patterns"
          },
          {
            "label": "Joints",
            "value": "Tiny drilled holes at both shoulders and hips where separate clay arms and legs hang"
          },
          {
            "label": "Headwear",
            "value": "Tall cylindrical headdress above painted curls and a patterned tunic"
          }
        ],
        "mysteryPrompt": "Most famous stories about Athens and Sparta talk about grown men voting on the Pnyx or training for war. Look closely at this tiny 12 cm clay figure's shoulders and hips—who owned it, and why did the potter bake its arms and legs as separate pieces?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A temple statue hidden inside an Athenian voting hall",
            "isMatch": false,
            "note": "Look at the hanging separate arms and legs—temple statues were carved solid, while holes at the shoulders and thighs allowed limbs to swing."
          },
          {
            "id": "b",
            "text": "A wooden-style prize given to Spartan boys in the barracks",
            "isMatch": false,
            "note": "This tiny painted figure was made in Corinth as an articulated doll—showing childhood play that grown-up war histories rarely mention."
          },
          {
            "id": "c",
            "text": "A child's clay doll with string holes for moving limbs",
            "isMatch": true,
            "note": "Spot on — Greek potters pierced little holes at the shoulders and thighs so cord or wire could tie the clay arms and legs on, letting children pose and move their doll."
          }
        ],
        "placard": "Crafted in Corinth in the 5th century BC—the same century Athens built its democracy and clashed with Sparta—this 12 cm terracotta doll was made to move. Potters pierced tiny holes through the shoulders and upper legs so string could hold separate clay limbs in place, letting girls pose their toy and dress it in tiny woven scraps. Greek girls sometimes dedicated their beloved childhood dolls at a temple just before getting married.",
        "revealHeading": "What Speeches Miss",
        "revealsWhatChroniclesMiss": "Athenian law speeches and Spartan military rules focus on adult men, whereas a jointed clay doll restores the hidden story of Greek children and girls' everyday play.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "We can see how the potter painted its dress and pierced its joints, yet we do not know the name of the girl who played with it or whether she grew up free or enslaved.",
        "whyItMatters": "Reminds young historians that Ancient Greek city-states were full of children playing, not just politicians and soldiers."
      },
      {
        "id": "ks2ag_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Pair of Ancient Greek Lead Jumping Weights (Halteres)",
        "date": "5th century BC",
        "lessonLink": "Enquiry 3 · Myths & The Ancient Olympics",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_greece/museum/greece_museum_03_lead_jumping_weights_bm.jpg",
        "archive": "The British Museum, London (GR 1837,0609.83)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Heavy cast grey lead shaped into two matching curved handles"
          },
          {
            "label": "Weight",
            "value": "Slightly over 1 kilogram each—solid metal with a deep palm grip"
          },
          {
            "label": "Use",
            "value": "Carried in both hands by Olympic pentathlon athletes in the sand-pit event"
          }
        ],
        "mysteryPrompt": "Wait a minute—why on earth would an Ancient Olympic long-jumper pick up two heavy curved lumps of solid lead weighing over a kilogram each before leaping into the sand pit? Wouldn't extra weight pull a jumper straight down?",
        "hypotheses": [
          {
            "id": "a",
            "text": "Heavy iron door handles from Zeus's stone temple",
            "isMatch": false,
            "note": "Look at the smooth curved grip sized cleanly for human fists—these matching lead pieces were athletic weights called halteres."
          },
          {
            "id": "b",
            "text": "Hand weights swung by Olympic athletes to leap further",
            "isMatch": true,
            "note": "Spot on — athletes swung heavy halteres forward as they sprang off the board, then thrust them backward mid-air to push their body further into the sand."
          },
          {
            "id": "c",
            "text": "Curved lead horseshoes nailed onto chariot ponies",
            "isMatch": false,
            "note": "Ancient Greek horses were usually unshod, and these 1 kg curved grips have no nail holes—they fitted right inside a runner's palms."
          }
        ],
        "placard": "Called halteres (from the Greek word for leaping), these curved 5th-century BC lead weights from The British Museum helped Ancient Olympic athletes beat gravity. Long-jumpers held one weight in each hand, swung them hard forward at take-off to boost their spring, and snapped them backward just before landing. Tests by modern sports scientists prove swinging halteres really can add extra centimetres to a standing jump!",
        "revealHeading": "What Marble Statues Miss",
        "revealsWhatChroniclesMiss": "Grand statues of Zeus celebrate the sacred truce, while a scarred pair of lead hand-weights reveals the clever sports science and hard training behind Olympic glory.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Holding surviving halteres shows what equipment jumpers used, not whether athletes made standing jumps or a running leap in one single bound or five.",
        "whyItMatters": "Turns the Ancient Olympic pentathlon into a surprising, hands-on physics puzzle pupils never forget."
      },
      {
        "id": "ks2ag_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "Inscribed Greek Bronze Spear-Butt (Sauroter)",
        "date": "c. 500 BC",
        "lessonLink": "Enquiry 4 · Marathon, Thermopylae & Salamis",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_greece/museum/greece_museum_04_bronze_spear_butt_met.jpg",
        "archive": "The Metropolitan Museum of Art, New York (38.11.7)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "42.3 cm long four-sided green-patinated bronze spike with a hollow round socket"
          },
          {
            "label": "Decoration",
            "value": "Delicate silver-inlaid ivy leaves circling the socket rim"
          },
          {
            "label": "Words",
            "value": "Carved Greek letters dedicating the weapon after battle as sacred war spoils"
          }
        ],
        "mysteryPrompt": "At first glance this 42 cm pointed bronze spike looks like the front tip of a spear. Yet Greek hoplites bolted this spike onto the BOTTOM back end of their wooden spear shaft! Why put a sharp bronze point on the tail end of a spear?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A bronze spike fitted onto the back end of a hoplite spear",
            "isMatch": true,
            "note": "Spot on — a sauroter balanced the front iron spearhead, stuck the spear upright in camp so wood stayed dry, and worked as a spare point if the shaft snapped."
          },
          {
            "id": "b",
            "text": "A Persian archer's giant arrow tip dropped near Thermopylae",
            "isMatch": false,
            "note": "At 42.3 cm long and solid cast bronze, this was far too large and heavy for an arrow—it capped the wooden butt of an infantry spear."
          },
          {
            "id": "c",
            "text": "A bronze shipbuilding chisel carried aboard Athenian triremes",
            "isMatch": false,
            "note": "Read the carved Greek letters along its side: victorious soldiers dedicated this bronze spear-butt at a temple after capturing it in battle."
          }
        ],
        "placard": "Dated around 500 BC—just ten years before the Battle of Marathon—this four-sided bronze spike is a hoplite spear-butt, nicknamed a sauroter (“lizard-killer”). Fitted to the bottom of a long wooden spear, it balanced the heavy iron tip in front, let soldiers plant spears upright in the ground at camp, and became a deadly backup point if the wooden pole broke in a phalanx push. Carved Greek letters record it was taken from the Heraeans and dedicated to twin heroes Castor and Pollux.",
        "revealHeading": "What Battle Maps Miss",
        "revealsWhatChroniclesMiss": "Arrows on battle maps show big troop moves, whereas a silver-inlaid spear-butt reveals both the practical design of phalanx gear and soldiers' thank-offerings after surviving war.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A dedicated spear-butt proves Greek soldiers fought fiercely and thanked the gods with war spoils, though it cannot tell us the personal courage or fear of the fighter who carried it.",
        "whyItMatters": "Helps pupils picture how a two-ended Greek hoplite spear actually worked inside a tight phalanx wall."
      },
      {
        "id": "ks2ag_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Ancient Greek Bronze Medical Cupping Vessel",
        "date": "c. 400–100 BC",
        "lessonLink": "Enquiry 5 · Theatre, Philosophy, Maths & Medicine",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_greece/museum/greece_museum_05_bronze_cupping_vessel_wellcome.jpg",
        "archive": "Wellcome Collection, London (A.67418 / L0057304)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Round-bellied hammered bronze cup with green patina and flared smooth rim"
          },
          {
            "label": "Find-spot",
            "value": "Dug up by archaeologists in Greek-settled Syracuse, Sicily, in 1926"
          },
          {
            "label": "Method",
            "value": "Doctors warmed the metal cup briefly before pressing its smooth lip against skin"
          }
        ],
        "mysteryPrompt": "Around the time of Hippocrates, Greek doctors started hunting for physical causes of sickness instead of blaming angry gods. Why did a Greek healer keep this round, smooth-rimmed bronze cup—and gently warm it before pressing it onto a patient's back?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A bronze ink pot used by Athens's barefoot philosophers",
            "isMatch": false,
            "note": "Look at the wide flared drinking-cup rim and rounded bowl—ancient ink pots had narrow necks to keep ink from drying out."
          },
          {
            "id": "b",
            "text": "A tiny theatre bell rung before tragedies began",
            "isMatch": false,
            "note": "There is no clapper hook inside, and this bronze pot was excavated with ancient medical tools for treating sick patients."
          },
          {
            "id": "c",
            "text": "A doctor's heated bronze cup that created skin suction",
            "isMatch": true,
            "note": "Spot on — as warm air inside the bronze cup cooled against the skin, gentle suction pulled blood to the surface to try to rebalance the patient's body."
          }
        ],
        "placard": "Excavated in 1926 in Syracuse—a bustling Greek city on Sicily—this battered bronze cupping vessel dates from 400–100 BC. Followers of Hippocrates believed sickness happened when the body's four natural fluids, or “humours”, fell out of balance. To treat pain or fever without magic spells, a doctor warmed the cup's inside air and pressed its wide rim onto a patient's skin; as the air cooled, gentle suction drew blood toward the surface.",
        "revealHeading": "What Marble Busts Miss",
        "revealsWhatChroniclesMiss": "Statues of Hippocrates honour a wise thinker, while a worn bronze cupping pot puts real Ancient Greek medical tools right inside the doctor's clinic.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A surviving bronze cup proves Greek healers practised physical treatments, though today's doctors know balancing “four humours” did not actually cure infections.",
        "whyItMatters": "Shows the real shift from temple prayers to hands-on observation and medical instruments in Ancient Greece."
      },
      {
        "id": "ks2ag_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "The Antikythera Mechanism (Fragment A Bronze Gears)",
        "date": "c. 150–100 BC",
        "lessonLink": "Enquiry 6 · Alexander the Great & Legacy Today",
        "accreditationCue": "Complete Enquiry 6 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_ancient_greece/museum/greece_museum_06_antikythera_mechanism_nama.jpg",
        "archive": "National Archaeological Museum, Athens (X 15087)",
        "mysteryClues": [
          {
            "label": "Discovery",
            "value": "Pulled by sponge divers in 1901 from an ancient Roman-era shipwreck off Antikythera"
          },
          {
            "label": "Mechanism",
            "value": "Four-spoked bronze wheel interlocking with dozens of tiny hand-cut toothed gears"
          },
          {
            "label": "Inscriptions",
            "value": "Microscopic Greek dial letters naming months, eclipses, and Pan-Hellenic games"
          }
        ],
        "mysteryPrompt": "Sponge divers found this encrusted lump of green bronze gears at the bottom of the sea in 1901. When scientists X-rayed it, they discovered over thirty interlocking toothed wheels marked with Greek months, eclipses, and Olympic years! What was this astonishing Hellenistic invention?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A rusted warship shield plate stamped with an owl",
            "isMatch": false,
            "note": "Look closely at the four-spoked gear wheel and stacked toothed cogs—shield plates were hammered flat rather than built like clockwork."
          },
          {
            "id": "b",
            "text": "A geared bronze calculator that tracked eclipses and games",
            "isMatch": true,
            "note": "Spot on — turning a side crank spun thirty bronze gears to predict sun and moon eclipses and even count down the four-year cycle of the Olympic Games."
          },
          {
            "id": "c",
            "text": "A bronze door lock from Alexandria's Great Library",
            "isMatch": false,
            "note": "X-rays revealed intricate planetary dials and Greek astronomical inscriptions—making this the world's oldest surviving geared computer."
          }
        ],
        "placard": "Recovered from a sunken merchant ship off the Greek island of Antikythera in 1901, this green bronze fragment (c. 150–100 BC) stunned modern scientists. Inside its wooden box, over thirty precision-cut toothed bronze gears worked together when an operator turned a hand crank. Built during the Hellenistic age that followed Alexander's conquests, it combined Greek geometry and Babylonian star records to predict eclipses, moon phases, and the exact dates of the Ancient Olympic Games.",
        "revealHeading": "What Conquerors’ Coins Miss",
        "revealsWhatChroniclesMiss": "Coins and mosaics show Alexander's armies, while this sunken bronze gear-machine reveals how Hellenistic thinkers turned Greek maths into the world's first known mechanical computer.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because the wooden case rotted away and several fragments are missing, archaeologists still debate which Greek workshop—perhaps in Rhodes or Syracuse—built this exact machine.",
        "whyItMatters": "Unites the whole unit by linking Greek maths, sea trade, the Olympics, and Hellenistic science in one breathtaking machine."
      }
    ]
  },
  ks2_romans: {
    "unitId": "ks2_romans",
    "title": "The Romans in Britain",
    "era": "55 BC–AD 410",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: Did Rome’s Story in Britain Belong Only to Emperors & Soldiers — Or Everyday Makers & Local People Too?",
      "prompt": "Using these six unseen museum objects instead of Roman stone forts and generals’ books alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "Roman stone forts and generals’ books",
      "claimA": {
        "label": "Claim A · Roman Army Power, Roads & Imperial Rule",
        "text": "Roman rule reshaped Britain through unstoppable army engineering, straight paved highways, Latin milestones, and emperors’ statues."
      },
      "claimB": {
        "label": "Claim B · British Craftworkers, Resistance & Everyday Life",
        "text": "Local Celtic makers, fierce rebels, frontier travellers, and ordinary town traders kept their own skills, voices, and daily habits alive."
      },
      "synthesis": "Roman pickaxes, Latin milestones, and bronze imperial statues prove how powerfully Rome’s army and laws reshaped Britain. Yet these six finds tell a richer story too: Celtic craftworkers hammered enamelled chariot rings and wall cups, rebels toppled an emperor’s head into a Suffolk river, and freedmen like Tibullus bought and sold goods in London’s muddy streets."
    },
    "exhibits": [
      {
        "id": "ks2rom_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Celtic Enamelled Bronze Chariot Terret Ring",
        "date": "1st century AD",
        "lessonLink": "Enquiry 1 · Celtic Britain Before the Romans",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_romans/museum/museum_01_norfolk_celtic_terret_ring.jpg",
        "archive": "The Metropolitan Museum of Art, New York (1988.79)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "Heavy green-patinated bronze loop with a smooth, slightly curved strap bar along the bottom"
          },
          {
            "label": "Enamel",
            "value": "Carved swirls and dots filled with bright red melted glass enamel"
          },
          {
            "label": "Findspot",
            "value": "Unearthed by a farmer ploughing a field near Norwich, Norfolk, in Iceni lands"
          }
        ],
        "mysteryPrompt": "Romans often wrote that Iron Age Britons were wild fighters with simple gear. Look closely at this glowing bronze and red-enamel ring ploughed up in Norfolk—why did Celtic craftworkers fasten it to a chariot yoke?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Roman bronze bracelet worn by wealthy town governors",
            "isMatch": false,
            "note": "Look at the thick projecting collars and flat base bar—far too chunky for a human wrist, this looped ring bolted onto wood to guide horse reins."
          },
          {
            "id": "b",
            "text": "A Celtic bronze rein ring from a horse’s harness",
            "isMatch": true,
            "note": "Spot on — called a terret ring, it strapped onto a wooden chariot yoke so leather reins glided smoothly while bright red enamel flashed in the sun."
          },
          {
            "id": "c",
            "text": "A bronze door knocker from an Iron Age hillfort hut",
            "isMatch": false,
            "note": "Thatched roundhouses had wooden doors without metal knockers; Celtic chariot drivers relied on flanged bronze rein rings like this to steer fast horses."
          }
        ],
        "placard": "Reportedly ploughed up by a farmer near Norwich in East Anglia—heartland of the Iceni tribe—this glittering ring was a terret, or rein guide, strapped to a two-horse chariot yoke. Iron Age smiths cast the heavy flanged bronze loop and inlaid carved curves with molten red glass enamel. When Julius Caesar landed in 55 BC, skilled Celtic charioteers steered fast teams using fittings just like this.",
        "revealHeading": "What Roman Writers Miss",
        "revealsWhatChroniclesMiss": "Julius Caesar feared Celtic war chariots in battle, while this bright red-enamelled ring proves British smiths turned everyday horse gear into dazzling art.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because a plough turned up this single ring by chance without the wooden chariot beside it, we do not know whether it belonged to a battle chariot or a proud tribal cart.",
        "whyItMatters": "Shows the skill, colour, and chariot craft of Iron Age tribes in eastern Britain."
      },
      {
        "id": "ks2rom_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Roman Iron Legionary Dolabra (Pickaxe-Axe)",
        "date": "1st–2nd century AD",
        "lessonLink": "Enquiry 2 · Emperor Claudius Invades Britain",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_romans/museum/museum_02_roman_legionary_dolabra.jpg",
        "archive": "Museo de Prehistoria de Valencia (1st–2nd c. AD)",
        "mysteryClues": [
          {
            "label": "Left End",
            "value": "Broad, flat iron axe blade sharpened for chopping thick timber"
          },
          {
            "label": "Right End",
            "value": "Long, curved iron pick blade built for breaking hard earth and stone"
          },
          {
            "label": "Centre",
            "value": "Heavy oval socket hole where a stout wooden handle slotted tightly"
          }
        ],
        "mysteryPrompt": "Every Roman legionary marched 20 miles a day carrying weapons, food, and this double-ended iron tool. Why was it just as vital to Claudius’s AD 43 invasion as a sword or shield?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Roman army pickaxe-axe for chopping and digging",
            "isMatch": true,
            "note": "Exactly right — called a dolabra, this clever two-in-one tool let legions chop trees, clear roads, and dig deep camp ditches every single evening."
          },
          {
            "id": "b",
            "text": "A Celtic blacksmith’s hammer for shaping heavy gold torcs",
            "isMatch": false,
            "note": "Gold torc smiths needed tiny fine hammers and chisels; this chunky iron head combines a woodcutter’s axe with a tough earth-breaking pick."
          },
          {
            "id": "c",
            "text": "A stone quarry chisel used to carve town statues",
            "isMatch": false,
            "note": "Notice the oval wooden-shaft hole in the middle—soldiers swung this heavy tool two-handed to fell trees and hack out fort trenches."
          }
        ],
        "placard": "Roman legions won Britain as much with spades and axes as with swords. At the end of every day’s march, soldiers slung off their iron dolabra to fell woodland, level ground, and dig a deep defensive ditch and bank around their camp. By nightfall, 5,000 troops slept safely inside an instant wooden fortress—leaving enemy tribes nowhere easy to strike.",
        "revealHeading": "What Battle Stories Miss",
        "revealsWhatChroniclesMiss": "Invasion tales love charging elephants and clashing swords, while this plain iron tool shows that teamwork and camp-building won the conquest.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because its wooden handle rotted away centuries ago and this example survived in Spain, it shows the standard Roman kit rather than one named soldier’s camp in Kent.",
        "whyItMatters": "Explains how Emperor Claudius’s legions marched across Britain so swiftly in AD 43."
      },
      {
        "id": "ks2rom_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Severed Bronze Head of Emperor Claudius",
        "date": "1st century AD",
        "lessonLink": "Enquiry 3 · Boudicca’s Iceni Rebellion",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_romans/museum/museum_03_claudius_bronze_head_suffolk.jpg",
        "archive": "The British Museum, London (BEP 1965,1201.1)",
        "mysteryClues": [
          {
            "label": "Face",
            "value": "Life-size hollow cast bronze head with short hair, prominent ears, and empty eye sockets"
          },
          {
            "label": "Neck",
            "value": "Jagged, violently snapped metal edge where the head was wrenched off a body"
          },
          {
            "label": "Findspot",
            "value": "Pulled from mud in the River Alde at Rendham, Suffolk, in East Anglia"
          }
        ],
        "mysteryPrompt": "In 1907, a boy digging beside a quiet Suffolk river spotted dark metal poking from the mud. Look at the jagged, snapped bronze neck—what dramatic AD 60–61 event does this torn head capture?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Roman soldier’s bronze parade helmet worn in battles",
            "isMatch": false,
            "note": "Look underneath the chin—there is a rough, torn bronze neck where this solid portrait head was hacked off a full standing statue."
          },
          {
            "id": "b",
            "text": "A Celtic Druid’s temple mask carved for river prayers",
            "isMatch": false,
            "note": "Compare the cropped Roman hairstyle and sharp nose with Emperor Claudius’s coins—this was a Roman imperial statue, not a Celtic mask."
          },
          {
            "id": "c",
            "text": "A bronze emperor’s statue head hacked off in revolt",
            "isMatch": true,
            "note": "Brilliant detective work — historians think Boudicca’s rebels smashed Claudius’s statue at Camulodunum (Colchester) and dumped his head as a trophy in Iceni river waters."
          }
        ],
        "placard": "Cast slightly larger than life size, this bronze portrait depicts Emperor Claudius, whose invasion brought Roman taxes to East Anglia. Its glass or stone eyes were prized out and the neck was violently hacked from a standing statue—likely outside Colchester’s Roman temple during Boudicca’s AD 60 rebellion. Carried north into Iceni territory, it ended up buried in the River Alde.",
        "revealHeading": "What Roman Histories Miss",
        "revealsWhatChroniclesMiss": "Roman books wrote down Boudicca’s speeches from afar, while this torn bronze head puts real rebel anger and triumph right in front of our eyes.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "No eyewitness label was buried with the statue, so historians cannot prove 100% whether it came from Colchester in AD 60 or whether it portrays young Nero instead of Claudius.",
        "whyItMatters": "Brings the fury of Boudicca’s Iceni uprising vividly to life without any guesswork."
      },
      {
        "id": "ks2rom_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "The Staffordshire Moorlands Enamelled Wall Cup",
        "date": "2nd century AD",
        "lessonLink": "Enquiry 4 · Hadrian’s Wall & Frontier Soldiers",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_romans/museum/museum_04_hadrians_wall_enamelled_cup.jpg",
        "archive": "British Museum / Potteries / Tullie House (2005,1204.1)",
        "mysteryClues": [
          {
            "label": "Colours",
            "value": "Swirling turquoise, cobalt-blue, and red melted glass enamel patterns"
          },
          {
            "label": "Letters",
            "value": "Engraved Latin names around the rim: MAIS, COGGABATA, VXELODVNVM, CAMMOGLANNA"
          },
          {
            "label": "Inscription",
            "value": "Also names Hadrian’s frontier as VAL[L]I AELI and its owner, Draco"
          }
        ],
        "mysteryPrompt": "Zoom in on the capital letters carved along this little bronze bowl’s rim. Why would a soldier or traveller carry a colourful cup printed with four real Roman fort names?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Roman officer’s gold wine bowl imported from Italy",
            "isMatch": false,
            "note": "Look at the swirling Celtic-style curves and the British fort names around the rim—this was crafted in Britain, not imported from Rome."
          },
          {
            "id": "b",
            "text": "A colourful enamel souvenir cup naming Hadrian’s Wall forts",
            "isMatch": true,
            "note": "Spot on — just like modern holiday mugs, this enamelled cup celebrated the western forts of Hadrian’s Wall (Vali Aeli) for a proud veteran named Draco."
          },
          {
            "id": "c",
            "text": "A secret measuring scoop used for weighing silver coins",
            "isMatch": false,
            "note": "Read the carved words above the blue and red swirls: they spell out four real forts guarding the western edge of Hadrian’s Wall."
          }
        ],
        "placard": "Found by metal detectorists in Staffordshire in 2003, this small bronze pan originally had a flat handle. Its colourful turquoise, blue, and red swirls blend traditional Celtic enamelwork with Roman Latin letters. Around the rim it lists four forts on the western end of Hadrian’s Wall—Bowness, Drumburgh, Stanwix, and Castlesteads—naming the Wall Vali Aeli after Emperor Hadrian’s family name.",
        "revealHeading": "What Stone Ruins Miss",
        "revealsWhatChroniclesMiss": "Grey wall stones make the frontier look bleak and lonely, while this bright cup proves soldiers kept proud souvenirs and blended Roman and Celtic tastes.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Although the cup names Draco and four western forts, it does not tell us whether Draco marched down to Staffordshire himself or gave the cup as a gift.",
        "whyItMatters": "Connects real Latin place names on Hadrian’s Wall to the people who lived and served there."
      },
      {
        "id": "ks2rom_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Londinium Wooden Wax Writing Tablet & Iron Stylus",
        "date": "8 January AD 57",
        "lessonLink": "Enquiry 5 · Life in Roman Towns",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_romans/museum/museum_05_londinium_wax_tablet_stylus.jpg",
        "archive": "London Mithraeum Bloomberg SPACE (Tab.Lond.Bloomberg WT44)",
        "mysteryClues": [
          {
            "label": "Board",
            "value": "Hollowed-out wooden rectangle with a raised rim and thumb notch at the top"
          },
          {
            "label": "Pen",
            "value": "Slender iron rod with a sharp tip at one end and a flat scraper blade at the other"
          },
          {
            "label": "Scratches",
            "value": "Faint Latin marks pressed right through vanished black beeswax into the wood"
          }
        ],
        "mysteryPrompt": "Paper cost too much for everyday shopping lists and business bills in Roman London. Look at the hollow wooden tray and its two-ended iron rod—how did townspeople write and erase messages on them?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A carpenter’s wooden ruler and chisel for laying floors",
            "isMatch": false,
            "note": "Look closely at the thin wood tray and pointed iron pen—builders used sighting tools and plumb lines, while merchants wrote notes on this."
          },
          {
            "id": "b",
            "text": "A bathhouse soap tray and bronze scraper for olive oil",
            "isMatch": false,
            "note": "Bathhouse scrapers (strigils) had deeply curved blades; this straight iron stylus has a writing point at one end and a wax-smoothing blade at the other."
          },
          {
            "id": "c",
            "text": "An erasable beeswax writing board and iron metal pen",
            "isMatch": true,
            "note": "Spot on — scribes filled the tray with soft black beeswax, scratched Latin words with the sharp point, and smoothed wax flat again with the blunt blade."
          }
        ],
        "placard": "Excavated from wet mud beneath London’s financial district, this wooden tablet once held a coat of soft black beeswax. On 8 January AD 57, a formerly enslaved man named Tibullus pressed his iron stylus too hard, leaving faint scratches right into the wood underneath: an IOU promising to pay Gratus 105 silver denarii for town goods. It is the oldest dated handwritten document ever found in Britain.",
        "revealHeading": "What Grand Forums Miss",
        "revealsWhatChroniclesMiss": "Town plans show huge marble temples, while this everyday reusable notepad lets us hear two ordinary freedmen doing business in noisy Roman London.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because Tibullus’s note only lists 105 denarii for merchandise, we still do not know what exact goods—cloth, wine, pottery, or grain—changed hands that winter day.",
        "whyItMatters": "Brings everyday Latin reading, writing, and town trade vividly to life in Londinium."
      },
      {
        "id": "ks2rom_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "The Rhiwiau-uchaf Farm Romano-British Milestone",
        "date": "AD 120–121",
        "lessonLink": "Enquiry 6 · Farewell to the Legions & Roman Legacy",
        "accreditationCue": "Complete Enquiry 6 Quick Recall (60%+) or finish a unit quiz",
        "image": "images/ks2_romans/museum/museum_06_rhiwiau_roman_milestone.jpg",
        "archive": "The British Museum, London (PRB 1883,0725.1 / RIB 2265)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "Two-metre-tall cylindrical gritstone pillar dug out of a farm field in North Wales"
          },
          {
            "label": "Words",
            "value": "Six rows of carved capital Latin letters naming Emperor Hadrian and A KANOVIO"
          },
          {
            "label": "Numbers",
            "value": "Ends clearly at the bottom line with Roman numerals: M P VIII"
          }
        ],
        "mysteryPrompt": "Farmers uncovered this two-metre-tall stone pillar beside an old North Wales route in 1883. Look at the carved Latin letters and the Roman numerals VIII at the bottom—why did Rome plant stones like this across Britain?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A carved Roman stone road marker showing miles in Latin",
            "isMatch": true,
            "note": "Spot on — M P VIII stands for eight Roman miles from Canovium fort, showing travellers both the distance and which emperor built the road."
          },
          {
            "id": "b",
            "text": "A Celtic standing stone carved with Druids’ star charts",
            "isMatch": false,
            "note": "Look at the crisp Roman capital letters and the Roman numerals VIII—this was carved in Latin by Roman road engineers, not Iron Age Druids."
          },
          {
            "id": "c",
            "text": "A broken marble pillar from a noisy town bathhouse",
            "isMatch": false,
            "note": "Town bathhouses used smooth columns to hold up roofs; this rough gritstone pillar stood outdoors along a highway to tell travellers how many miles remained."
          }
        ],
        "placard": "Found near Llanfairfechan in Gwynedd in 1883, this towering milestone stood beside the Roman road linking forts along North Wales. Carved between AD 120 and 121, its Latin inscription names Emperor Hadrian before ending with A KANOVIO M P VIII—eight Roman miles from the fort of Canovium. Even after the legions sailed away in AD 410, straight Roman highways, Latin letters, and Roman numerals I, V, and X stayed woven into British life.",
        "revealHeading": "What Timelines Miss",
        "revealsWhatChroniclesMiss": "Timelines end Roman Britain abruptly in AD 410, while a weathered stone pillar proves roads, forts, Latin letters, and Roman numerals endured for centuries.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "One buried milestone proves how well-marked Roman highways were under Hadrian, though it cannot show how muddy or damaged that road became after AD 410.",
        "whyItMatters": "Ties together the whole unit’s big legacy: Roman roads, forts, Latin, and Roman numerals."
      }
    ]
  },
  ks2_anglo_saxons_vikings: {
    "unitId": "ks2_anglo_saxons_vikings",
    "title": "Anglo-Saxons & Vikings",
    "era": "AD 410–1066",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: Were Anglo-Saxon & Viking Times Mostly About Fierce Battles — Or Everyday Craft, Trade & Ideas?",
      "prompt": "Using these six unseen museum objects instead of chronicles and stone crosses alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "chronicles and stone crosses",
      "claimA": {
        "label": "Claim A · Sea Voyages, Royal Power & Turning Points",
        "text": "Early medieval Britain was shaped mainly by daring ship journeys, rival kings and queens, shiny status treasures, and sudden clashes for the crown."
      },
      "claimB": {
        "label": "Claim B · Everyday Craft, Winter Skill & Shared Stories",
        "text": "Skilled metalworkers, bone-carvers, winter skaters, and ordinary townspeople kept communities thriving with clever inventions, art, and beliefs."
      },
      "synthesis": "Gilt-bronze ship weathervanes, royal brooches, and Halley’s Comet in 1066 show how fiercely rulers and seafarers shaped Britain’s fate. Yet these six finds reveal just as much everyday skill and imagination—carvers weaving Germanic myths beside Christian stories on whalebone, jewel-makers celebrating the five senses in silver, and winter skaters strapping polished animal bones to their boots."
    },
    "exhibits": [
      {
        "id": "ks2asv_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Silver-Gilt Square-Headed Brooch (Isle of Wight)",
        "date": "6th century AD (c. AD 500–575)",
        "lessonLink": "Enquiry 1 · Angles, Saxons & Jutes Settle in Britain",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_anglo_saxons_vikings/museum/museum_01_isle_of_wight_square_brooch.jpg",
        "archive": "The British Museum, London (Chessell Down / Isle of Wight)",
        "mysteryClues": [
          {
            "label": "Top Plate",
            "value": "Flat square headplate framed by beaded borders and swirling golden curls"
          },
          {
            "label": "Middle Bow",
            "value": "Arched bridge with a dark central stripe lifted to let woollen cloak cloth pass underneath"
          },
          {
            "label": "Lower Tip",
            "value": "Tiny round human-face masks and twisting animal shapes cast in glowing silver-gilt"
          }
        ],
        "mysteryPrompt": "In the 500s AD, Angles, Saxons, and Jutes settled across southern and eastern Britain. Look at that raised arched bridge in the middle of this glittering brooch from a woman’s grave on the Isle of Wight—how was it used every day?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A heavy gold belt buckle worn by Roman frontier captains",
            "isMatch": false,
            "note": "Roman soldiers had left Britain decades earlier; notice the swirling animal patterns and raised middle bridge made to fasten a thick woollen cloak."
          },
          {
            "id": "b",
            "text": "A bronze horse-harness strap ring from an Iron Age chariot",
            "isMatch": false,
            "note": "Look closely at the long flat silver-gilt shape and hidden back pin space—this fastened clothing on a person’s shoulder, not a horse’s reins."
          },
          {
            "id": "c",
            "text": "A grand Anglo-Saxon brooch pinning a woman’s heavy wool cloak",
            "isMatch": true,
            "note": "Spot on — Jutish and Anglo-Saxon women wore square-headed brooches like this on their chest or shoulder, using the curved arch to bunch thick woven cloak folds cleanly."
          }
        ],
        "placard": "Buried in a sixth-century grave on the Isle of Wight—a coastal island settled by the Jutes—this dazzling brooch was cast in silver and coated in bright gold gilding. Smiths carved tiny swirling animal shapes and hidden human faces across the metal in what historians call Style I art. The raised middle arch gave room for thick woollen dress or cloak fabric to tuck neatly over the pin behind it.",
        "revealHeading": "What Chroniclers Miss",
        "revealsWhatChroniclesMiss": "Later writers pictured early Anglo-Saxon settlers as simple invaders, while this brooch proves Jutish and Saxon workshops crafted intricate, gleaming jewellery.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because fine gold-coated brooches survived mainly in wealthier graves, this find cannot tell us what everyday clothes poorer farm families wore.",
        "whyItMatters": "Shows the artistry, wealth, and Continental roots of early Anglo-Saxon and Jutish settlers."
      },
      {
        "id": "ks2asv_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "The Franks Casket (Carved Whalebone Box)",
        "date": "c. AD 700",
        "lessonLink": "Enquiry 2 · Sutton Hoo & Christian Monasteries",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_anglo_saxons_vikings/museum/museum_02_franks_casket_front_panel.jpg",
        "archive": "The British Museum, London (1867,0120.1)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Creamy carved whalebone box framed all around by sharp Old English runes"
          },
          {
            "label": "Left Scene",
            "value": "A legendary Germanic blacksmith working with tongs at his forge anvil"
          },
          {
            "label": "Right Scene",
            "value": "Three gift-bearers labelled MAGI walking under a bright starburst toward baby Jesus"
          }
        ],
        "mysteryPrompt": "Runes along the top explain that this little treasure chest was carved from a stranded whale’s bone in Northumbria around AD 700. Why did its carver place a pagan smith legend right beside the Three Wise Men?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Viking merchant’s tool chest holding iron ship nails at York",
            "isMatch": false,
            "note": "Notice the carved Old English runes and Christian Nativity scene—Northumbrian Anglo-Saxons crafted this delicate whalebone box nearly a century before Viking raids began."
          },
          {
            "id": "b",
            "text": "A Northumbrian box blending old Saxon legends with Christian faith",
            "isMatch": true,
            "note": "Exactly right — in Bede’s Northumbria, monks and noble patrons treasured older Germanic hero stories alongside Bible scenes and carved both together in runes."
          },
          {
            "id": "c",
            "text": "A plain stone coffin lid carved for an abbot at Lindisfarne",
            "isMatch": false,
            "note": "Look at the missing metal keyhole slot in the top centre and the creamy bone grain—this was a small locked keepsake chest made from whalebone, not stone."
          }
        ],
        "placard": "Named after collector Augustus Franks who gave it to the British Museum, this tiny chest was carved in Northumbria around AD 700—when Bede lived nearby at Jarrow. Its Old English runes tell a riddle: the whale swam ashore onto shingle so its bone could hold treasures. Putting Weland the Smith beside the Three Wise Men (labelled MAGI in runes) reveals how Anglo-Saxon scholars wove old stories and Christianity together.",
        "revealHeading": "What Gospel Books Miss",
        "revealsWhatChroniclesMiss": "Monastery manuscripts focused strictly on Bible teachings, whereas this whalebone chest shows educated Northumbrians still loved ancient hero legends and clever riddles too.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because the box turned up in France centuries later without its original owner’s name, we cannot prove which Northumbrian monastery or royal hall ordered it.",
        "whyItMatters": "Captures the exact moment old Anglo-Saxon storytelling and new Christian learning met in Northumbria."
      },
      {
        "id": "ks2asv_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Söderala Gilt-Bronze Viking Ship Weathervane",
        "date": "Viking Age, c. AD 1000–1050",
        "lessonLink": "Enquiry 3 · Viking Longships, Lindisfarne & Conquest",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_anglo_saxons_vikings/museum/museum_03_soderala_ship_weathervane.jpg",
        "archive": "The Swedish History Museum, Stockholm (SHM 16023)",
        "mysteryClues": [
          {
            "label": "Top Crest",
            "value": "A fierce cast-bronze beast standing proudly on the upper corner with open jaws"
          },
          {
            "label": "Openwork",
            "value": "Golden gilded plate cut through with twisting Viking serpent-dragon coils"
          },
          {
            "label": "Curved Rim",
            "value": "A neat row of tiny round holes along the curved outer edge for hanging streamers"
          }
        ],
        "mysteryPrompt": "Imagine this gleaming golden vane bolted onto the front prow of a sleek clinker-built Viking longship out at sea. Why did sailors mount a shiny dragon plate with fluttering streamers high on the bow?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A longship weathervane showing wind direction and fierce sea pride",
            "isMatch": true,
            "note": "Spot on — streamers hung from those tiny bottom holes fluttered in the breeze so steersmen could read the wind, while the golden dragon warned watchers of an approaching fleet."
          },
          {
            "id": "b",
            "text": "A heavy iron plough blade dragged behind oxen on Danelaw farms",
            "isMatch": false,
            "note": "Look at the delicate pierced gilt-bronze scrollwork and tiny streamer holes—mud and stones would snap thin bronze instantly; this sailed high above the waves."
          },
          {
            "id": "c",
            "text": "A silver shield boss bolted to the middle of a round wooden shield",
            "isMatch": false,
            "note": "Shield bosses were round iron domes protecting a warrior’s knuckles; this flat triangular bronze plate pivoted on a tall pole at a ship’s prow."
          }
        ],
        "placard": "Found beside Söderala church in Sweden, this gleaming gilt-bronze weathervane (known in Old Norse as a fløyen) once flashed sunlight over the sea from a Viking longship’s prow or masthead. Colourful cloth ribbons or jingling pendants hung from the small holes along its curved edge, showing the crew which way the wind blew. Only four Viking ship weathervanes survive today—later parishes reused them as church steeple vanes.",
        "revealHeading": "What Monks’ Annals Miss",
        "revealsWhatChroniclesMiss": "Frightened chroniclers remembered only burning roofs and dragon prows, while this weathervane reveals the clever wind-reading gear and dazzling metalwork aboard Viking ships.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This surviving weathervane was made around AD 1000–1050 in Sweden, so it illustrates the later Viking ship tradition rather than an exact AD 793 Lindisfarne vessel.",
        "whyItMatters": "Brings Viking longship engineering, wind navigation, and dragon-prow artistry vividly to life."
      },
      {
        "id": "ks2asv_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "The Fuller Brooch (Anglo-Saxon Five Senses Brooch)",
        "date": "Late 9th century AD (Reign of Alfred the Great)",
        "lessonLink": "Enquiry 4 · Alfred the Great, Burhs & The Danelaw",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_anglo_saxons_vikings/museum/museum_04_fuller_brooch_five_senses.jpg",
        "archive": "The British Museum, London (1952,0404.1)",
        "mysteryClues": [
          {
            "label": "Centre Figure",
            "value": "Wide-eyed person staring straight out and holding two leafy sprigs"
          },
          {
            "label": "Four Petals",
            "value": "Four figures around the middle smelling, touching, tasting, and listening"
          },
          {
            "label": "Outer Ring",
            "value": "Sixteen silver-and-black medallions showing human heads, birds, animals, and flowers"
          }
        ],
        "mysteryPrompt": "Crafted in hammered silver and dark black niello during King Alfred the Great’s reign, this disc brooch shows five people around its centre—with wide-eyed Sight standing largest of all. Why did Anglo-Saxon thinkers honour Sight most?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Danish Viking silver coin stamped inside a fortified burh market",
            "isMatch": false,
            "note": "Silver pennies were tiny coins smaller than a fingernail; this large 11-centimetre silver disc is a luxury Anglo-Saxon cloak brooch engraved with human senses."
          },
          {
            "id": "b",
            "text": "A bronze compass dial used by Alfred’s new Wessex war fleet",
            "isMatch": false,
            "note": "Look at the five human figures—one tasting, one touching, one smelling, one listening, and Sight staring out in the centre—this was art about human wisdom, not steering."
          },
          {
            "id": "c",
            "text": "An Alfredian silver brooch celebrating Sight and human learning",
            "isMatch": true,
            "note": "Brilliant — King Alfred wrote that the mind’s eye needed light to gain wisdom, so the goldsmith placed wide-eyed Sight at the centre of all Five Senses."
          }
        ],
        "placard": "Made in late ninth-century England—the very era King Alfred defended Wessex, built fortified burhs, and championed English schools—the Fuller Brooch is a masterpiece of silver and black niello inlay. Around wide-eyed Sight in the centre sit Taste (hand to mouth), Smell (with a flower), Touch (rubbing hands), and Hearing (hand cupped by an ear). For centuries scholars thought it was a fake because its design looked too bold to be Anglo-Saxon!",
        "revealHeading": "What Battle Chronicles Miss",
        "revealsWhatChroniclesMiss": "War reports paint Alfred’s reign as endless marches and sieges, while this brooch proves Anglo-Saxon thinkers and silver-workers still prized learning, curiosity, and beauty.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because the brooch had no recorded archaeological dig site before entering a private collection, we cannot say which noble Wessex or Mercian town owned it.",
        "whyItMatters": "Connects Alfred the Great’s love of wisdom directly to surviving ninth-century silver craft."
      },
      {
        "id": "ks2asv_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Viking Carved Animal-Bone Ice Skates",
        "date": "9th–10th century AD",
        "lessonLink": "Enquiry 5 · Everyday Viking Life in Jorvik",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_anglo_saxons_vikings/museum/museum_05_viking_bone_ice_skates.jpg",
        "archive": "The Swedish History Museum, Stockholm (Birka / SHM 5208:1640)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "Four long, pale horse or cattle leg bones worn glassy-smooth along one flat side"
          },
          {
            "label": "Tiny Holes",
            "value": "Small circular holes drilled carefully near the ends for threading leather laces"
          },
          {
            "label": "Grip Marks",
            "value": "Cross-hatched knife grooves cut across the top of two bones where a boot heel sat"
          }
        ],
        "mysteryPrompt": "In Viking towns like Jorvik and Birka, rivers and marshes froze solid each winter—turning muddy tracks into ice highways. How did ordinary townspeople turn leftover cattle and horse bones into clever winter transport?",
        "hypotheses": [
          {
            "id": "a",
            "text": "Bone ice skates tied under leather boots to glide over ice",
            "isMatch": true,
            "note": "Spot on — skaters threaded leather straps through those drilled holes, stood on the rough knife-cut grip marks, and pushed themselves forward across frozen rivers using a pointed wooden pole."
          },
          {
            "id": "b",
            "text": "Carved flute pipes played at noisy winter feasts inside longhalls",
            "isMatch": false,
            "note": "Bone flutes have neat rows of finger holes along the hollow middle; look instead at the single strap holes at the ends and the rough cross-cuts carved for boot grip."
          },
          {
            "id": "c",
            "text": "Heavy antler hair combs carved by Coppergate workshop crafters",
            "isMatch": false,
            "note": "Jorvik combs had dozens of fine sawn teeth for combing hair; these thick solid leg bones are polished flat underneath so they slid effortlessly over ice."
          }
        ],
        "placard": "Archaeologists have dug up dozens of bone skates just like these across Viking Age trading towns—from Birka in Sweden all the way to Coppergate in Jorvik (York). Families saved long, strong horse or cattle leg bones, flattened the underside until it shone smooth, scored rough grip lines on top, and drilled strap holes to lash them under wool-lined leather shoes. Pushing with an iron-tipped pole, skaters raced swiftly across frozen rivers!",
        "revealHeading": "What Trade Lists Miss",
        "revealsWhatChroniclesMiss": "Merchant records count silver coins and silk cloth, while simple bone skates let us picture Viking children and traders laughing and gliding down frozen winter rivers.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This well-preserved set comes from Birka in Sweden rather than York, though identical bone skates were excavated along the frozen River Ouse and Foss in Jorvik.",
        "whyItMatters": "Proves Viking townspeople recycled everyday animal bones into ingenious winter gear."
      },
      {
        "id": "ks2asv_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "Bayeux Tapestry Scene: Halley’s Comet Over England (1066)",
        "date": "c. AD 1070s (Depicting April 1066)",
        "lessonLink": "Synthesis · From 410 to 1066: One Crown, Three Rivals",
        "accreditationCue": "Settle the History Detectives’ Debate below or finish a unit quiz",
        "image": "images/ks2_anglo_saxons_vikings/museum/museum_06_bayeux_halleys_comet_1066.jpg",
        "archive": "Bayeux Museum, Normandy (Public Domain Artwork)",
        "mysteryClues": [
          {
            "label": "Sky Sign",
            "value": "A blazing spiky red-and-gold star with long fiery tails across the top right"
          },
          {
            "label": "Latin Words",
            "value": "Stitched letters above the tower reading ISTI MIRANT STELLA (“They marvel at the star”)"
          },
          {
            "label": "Lower Border",
            "value": "A crowd pointing upward in fear above faint ghostly ship hulls waiting below"
          }
        ],
        "mysteryPrompt": "In April 1066, weeks after King Harold Godwinson took the English throne, a dazzling comet blazed across the night sky for seven days. Why did embroiderers stitch frightened onlookers AND ghostly ships beside this fiery star?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A Viking star-map guiding longships from Norway to Lindisfarne",
            "isMatch": false,
            "note": "Look at the frightened crowd pointing up outside an English palace tower—this 1066 embroidery shows people fearing bad luck for newly crowned King Harold."
          },
          {
            "id": "b",
            "text": "Halley’s Comet seen in 1066 as a frightening omen of invasion",
            "isMatch": true,
            "note": "Exactly right — medieval people saw comets as warnings of doom; soon Harold faced Viking King Harald Hardrada at Stamford Bridge and Duke William’s ships at Hastings."
          },
          {
            "id": "c",
            "text": "A bright Christmas bonfire painted by monks at Canterbury Abbey",
            "isMatch": false,
            "note": "Notice the stitched Latin words ISTI MIRANT STELLA (“These men marvel at the star”) and the long streaming comet tail high above the castle roofs."
          }
        ],
        "placard": "In spring 1066, Halley’s Comet streaked across Europe’s sky just as three rivals—Harold Godwinson of England, Viking King Harald Hardrada of Norway, and Duke William of Normandy—prepared to clash for the English crown. Embroidered in coloured wool onto 70 metres of linen soon after 1066, this dramatic scene shows onlookers pointing anxiously upward while ghostly invasion ships gather in the border below.",
        "revealHeading": "What Battle Maps Miss",
        "revealsWhatChroniclesMiss": "Battle arrows show armies marching to Stamford Bridge and Hastings, while this stitched wool scene captures the fear and wonder felt by ordinary onlookers watching the 1066 sky.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because the Bayeux Tapestry was ordered by Duke William’s Norman circle after Hastings, it frames Halley’s Comet to make Harold’s defeat look doomed from the start.",
        "whyItMatters": "Draws together six centuries of Anglo-Saxon and Viking rule at the decisive turning point of 1066."
      }
    ]
  },
  ks2_early_islamic_baghdad: {
    "unitId": "ks2_early_islamic_baghdad",
    "title": "Early Islamic Civilisation: Baghdad",
    "era": "c. AD 750–1258",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: What Made Baghdad’s Golden Age Shine Brightest?",
      "prompt": "Using these six unseen museum objects instead of palace books and city maps alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "palace books and city maps",
      "claimA": {
        "label": "Claim A · Caliphs, Scholars & Grand Ideas",
        "text": "Baghdad’s Golden Age shone because rich caliphs, star-mappers, and House of Wisdom translators gathered royal knowledge, medicine, and astronomy."
      },
      "claimB": {
        "label": "Claim B · Craftspeople, Travellers & Everyday Makers",
        "text": "Skilled builders, glassblowers, clay potters, metalworkers, and caravan travellers made the Golden Age real with clever everyday tools and art."
      },
      "synthesis": "Royal courts and star-maps like the silver-inlaid celestial globe prove how deeply caliphs and astronomers chased new ideas. Yet these six finds show ordinary hands built Baghdad’s fame too: plaster-carvers shaping Samarra’s walls, glassblowers crafting hospital alembics, potters packing desert canteens and golden lustre bowls, and metalworkers engraving travel inkwells."
    },
    "exhibits": [
      {
        "id": "ks2baghdad_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Carved Abbasid Stucco Wall Panel from Samarra",
        "date": "9th century AD",
        "lessonLink": "Enquiry 1 · Building the Round City of Baghdad",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_early_islamic_baghdad/museum/museum_01_samarra_stucco_panel.jpg",
        "archive": "The Iraq Museum, Baghdad (Samarra Collection, 3rd c. AH)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Thick pale gypsum plaster (stucco) deeply carved in relief"
          },
          {
            "label": "Pattern",
            "value": "Swirling grapevines, notched leaves, and beaded diamond frames"
          },
          {
            "label": "Origin",
            "value": "Excavated at Samarra, the Abbasid royal city north of Baghdad"
          }
        ],
        "mysteryPrompt": "When Caliph al-Mansur built the Round City beside the River Tigris, Iraq had very few stone quarries nearby—so builders raised walls from baked river-clay bricks. How did Abbasid artists turn plain brick walls into dazzling palace rooms?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A stone Roman temple block hauled from Hadrian’s Wall",
            "isMatch": false,
            "note": "Look at the soft gypsum plaster and beaded grapevine frames—this panel was carved in 9th-century Abbasid Iraq, not cut from Roman stone in Britain."
          },
          {
            "id": "b",
            "text": "Carved plaster art covering plain mud-brick walls",
            "isMatch": true,
            "note": "Spot on — Abbasid craftworkers coated plain baked-brick walls in smooth gypsum stucco and carved deep, shadowy patterns of vines and geometric frames."
          },
          {
            "id": "c",
            "text": "A wooden shield carved for Viking sailors in Jorvik",
            "isMatch": false,
            "note": "Viking shields were thin painted wood planks; this heavy gypsum plaster panel lined warm courtyard walls along the River Tigris."
          }
        ],
        "placard": "Carved in Iraq during the 9th century AD (3rd century AH) and preserved in the Iraq Museum in Baghdad, this gypsum-plaster (stucco) wall panel comes from Samarra—the sister Abbasid capital north of Baghdad. Because river-clay bricks looked plain on their own, skilled plaster-carvers pressed and gouged damp stucco into swirling grape leaves, pinecones, and beaded diamond borders that caught soft sunlight inside shaded halls.",
        "revealHeading": "What City Maps Miss",
        "revealsWhatChroniclesMiss": "Maps of Baghdad show giant circular walls and gates from above, whereas this carved stucco slab lets us touch the cool, leafy rooms builders actually shaped inside.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A surviving palace wall panel from Samarra shows how grand Abbasid rooms looked, though it cannot tell us what ordinary riverside mud-brick cottages looked like inside.",
        "whyItMatters": "Shows how Abbasid builders turned simple Tigris river clay and plaster into world-famous art."
      },
      {
        "id": "ks2baghdad_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Silver- and Copper-Inlaid Bronze Inkwell (Dawāt)",
        "date": "c. AD 1200",
        "lessonLink": "Enquiry 2 · Paper & The House of Wisdom",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_early_islamic_baghdad/museum/museum_02_inlaid_bronze_inkwell_walters.jpg",
        "archive": "The Walters Art Museum, Baltimore (54.514)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "Sturdy bronze pot (8 cm tall) with a domed lid and tiny top knob"
          },
          {
            "label": "Detail",
            "value": "Bands of silver Arabic script and curling copper vines wrapped around the body"
          },
          {
            "label": "Side Rings",
            "value": "Two small metal loop-rings fastened on opposite sides for carrying"
          }
        ],
        "mysteryPrompt": "Paper books turned Baghdad’s House of Wisdom into a bustling hub of translators and poets. Look closely at this tiny 8 cm bronze pot—why did a scholar’s inkwell need a tight-fitting domed lid and two metal side-rings?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A travel-safe bronze inkpot slung from a scholar’s belt",
            "isMatch": true,
            "note": "Exactly right — called a dawāt, this heavy bronze inkwell closed tightly with its domed lid so precious soot ink never spilled when hung from a belt or book bag."
          },
          {
            "id": "b",
            "text": "A bronze oil lamp hung high inside a mosque dome",
            "isMatch": false,
            "note": "Mosque lamps were open glass bowls with chains so candlelight shone out; this solid 8 cm bronze pot has a closed lid to keep liquid ink inside."
          },
          {
            "id": "c",
            "text": "A royal cooking pot used to boil cardamom and honey",
            "isMatch": false,
            "note": "At just 8 cm tall—shorter than a coffee mug—this jewel-like bronze pot is inlaid with silver Arabic blessings wishing joy and wisdom to a writer."
          }
        ],
        "placard": "Cast in bronze around AD 1200 and signed by metalworker Muhammad ibn Abu Sahl al-Harawi, this 8 cm cylindrical inkwell gleams with silver and reddish copper inlay. Two crisp bands of Arabic calligraphy wish the owner “joy, divine grace, fortune, spiritual integrity, and piety.” Side suspension loops let clerks, translators, and officials thread a cord through the pot and carry black ink safely from library to court.",
        "revealHeading": "What Manuscript Pages Miss",
        "revealsWhatChroniclesMiss": "Completed manuscripts show neat calligraphy and finished ideas, whereas a scarred metal inkwell reveals the pocket tools scholars trusted every day to keep writing.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A luxury silver-inlaid inkwell shows what wealthy court scribes owned, not the simple wooden or clay inkpots used by students and market clerks.",
        "whyItMatters": "Connects Baghdad’s paper revolution to the everyday writing gear that kept knowledge moving."
      },
      {
        "id": "ks2baghdad_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Early Islamic Blown-Glass Alembic (al-Inbīq)",
        "date": "9th–11th century AD",
        "lessonLink": "Enquiry 3 · Zero, Astrolabes & Free Hospitals",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_early_islamic_baghdad/museum/museum_03_islamic_glass_alembic_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (38.40.195)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Thin blown green glass (10 cm long) frosted with white age marks"
          },
          {
            "label": "Shape",
            "value": "A small open-topped round cup with a long, narrow sloping beak"
          },
          {
            "label": "Era",
            "value": "Dated to the 9th–11th centuries, the height of Baghdad’s Golden Age"
          }
        ],
        "mysteryPrompt": "Chemists and hospital doctors in Baghdad turned plain herbs and flowers into pure rosewater, soothing oils, and liquid medicines. How did this strange green glass cup with a long bird-like beak help them do it?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A glass drinking cup for feeding thirsty camels on desert roads",
            "isMatch": false,
            "note": "At just 10 cm long and thin blown glass, one clumsy camel bump would snap that slender spout—this belonged on a chemist’s workbench, not in a stable."
          },
          {
            "id": "b",
            "text": "A glass musical whistle blown by watchmen on Baghdad’s walls",
            "isMatch": false,
            "note": "Check the wide open rim and hollow downward tube: this vessel sat upside-down over a heated flask to collect cooling steam droplets."
          },
          {
            "id": "c",
            "text": "A glass steam-catcher used to drip pure medicines",
            "isMatch": true,
            "note": "Brilliant detective work — called an alembic (from Arabic al-inbīq), this glass head caught rising steam over boiling herbs and dripped pure liquid out its long beak."
          }
        ],
        "placard": "Blown from translucent green glass between the 9th and 11th centuries, this delicate 10 cm alembic—from the Arabic word al-inbīq—sat upside-down atop a heated boiling flask. As steam from crushed roses, herbs, or minerals rose into the cool glass dome, it turned back into pure liquid drops and trickled safely down the long sloping beak into a waiting medicine bottle inside pharmacies and free bimaristan hospitals.",
        "revealHeading": "What Medical Books Miss",
        "revealsWhatChroniclesMiss": "Hospital rulebooks describe doctors like al-Razi mixing syrups and eye drops, while a fragile glass alembic lets us see the exact laboratory glass that made pure medicines possible.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A single dug-up glass alembic proves chemists distilled liquids across the early Islamic world, though it cannot tell us which herb or oil its owner brewed.",
        "whyItMatters": "Proves how Baghdad’s chemists and hospital pharmacists built real laboratory glassware—and gave English the word “alembic”."
      },
      {
        "id": "ks2baghdad_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "Silk Road Unglazed Clay Canteen (Pilgrim Flask)",
        "date": "12th–13th century AD",
        "lessonLink": "Enquiry 4 · Silk Road Caravans, Dhows & Viking Coins",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_early_islamic_baghdad/museum/museum_04_silk_road_canteen_flask_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (38.40.146)",
        "mysteryClues": [
          {
            "label": "Clay",
            "value": "Pale unglazed buff earthenware with a slightly rough, sandy feel"
          },
          {
            "label": "Top",
            "value": "A short flared pouring spout flanked by two arched loop handles"
          },
          {
            "label": "Front",
            "value": "Raised diamond scales and ring patterns stamped across the rounded belly"
          }
        ],
        "mysteryPrompt": "Unlike shiny glazed bowls on palace tables, this drum-shaped travel bottle has zero waterproof glaze on the outside and two sturdy clay loops beside its spout. Why did caravan riders actually want porous, unglazed clay in scorching desert heat?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A clay canteen cooling water through tiny pores",
            "isMatch": true,
            "note": "Spot on — unglazed clay slowly “sweated” tiny drops of water onto the outside; as dry desert wind dried the surface, it chilled the water inside."
          },
          {
            "id": "b",
            "text": "A heavy stone anchor tied behind Indian Ocean dhow ships",
            "isMatch": false,
            "note": "Look at the hollow flared pouring neck and delicate stamped diamond patterns—hollow baked clay floats or shatters on rocks, whereas this held fresh drinking water."
          },
          {
            "id": "c",
            "text": "A silver-plated coin box locked inside a Baghdad bazaar vault",
            "isMatch": false,
            "note": "Notice the rough buff clay and narrow drinking spout—its two arched handles held leather straps so a traveller could sling it onto a camel saddle."
          }
        ],
        "placard": "Molded from unglazed buff earthenware (18 cm tall), this wide drum-shaped canteen—often called a pilgrim flask or zimzimiyya—was built for long desert journeys between caravanserais. Caravan traders threaded rope or leather straps through the twin arched handles to hang it on a camel’s side. Because unglazed clay stays slightly porous, tiny beads of moisture evaporated in the dry desert breeze, acting like a natural fridge.",
        "revealHeading": "What Caravan Paintings Miss",
        "revealsWhatChroniclesMiss": "Silk Road maps trace glittering routes of silk and silver, while a humble sandy clay flask reminds us how every merchant first needed cool drinking water to survive the crossing.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A molded clay canteen proves travellers engineered clever desert gear, yet an undated find without inscriptions cannot tell us which road or caravan carried it.",
        "whyItMatters": "Shows the clever everyday engineering that kept Silk Road merchants alive between desert oases."
      },
      {
        "id": "ks2baghdad_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Abbasid Golden Lustre Bowl with Banner & Peacocks",
        "date": "AD 900s (10th century)",
        "lessonLink": "Enquiry 5 · Courtyards, Tilework & Chess in Baghdad",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_early_islamic_baghdad/museum/museum_05_abbasid_lustre_bowl_baghdad_cma_cc0.jpg",
        "archive": "The Cleveland Museum of Art (1959.331)",
        "mysteryClues": [
          {
            "label": "Glaze",
            "value": "Pale pottery shimmering with warm golden-olive metallic paint"
          },
          {
            "label": "Picture",
            "value": "A wide-eyed person holding an upright banner beside two huge spotted peacocks"
          },
          {
            "label": "Origin",
            "value": "Crafted in Iraq—most likely Baghdad itself—during the AD 900s"
          }
        ],
        "mysteryPrompt": "Islamic potters in Iraq did not have shiny Chinese porcelain clay or silver dishes for every home—yet this ordinary clay bowl from Baghdad glows like hammered gold. How did AD 900 potters create that metallic shimmer, and what scene fills the centre?",
        "hypotheses": [
          {
            "id": "a",
            "text": "An Anglo-Saxon wooden trencher carved from British oak timber",
            "isMatch": false,
            "note": "Check the creamy glazed ceramic surface and peacocks—Anglo-Saxon tables mostly used plain turned wood, whereas Iraqi kilns invented glowing golden lustreware."
          },
          {
            "id": "b",
            "text": "A royal solid-gold plate hammered out of melted coins",
            "isMatch": false,
            "note": "Look closely at the faint repair cracks along the white clay rim—potters fired copper and silver paints over clay twice to mimic solid gold cheaply."
          },
          {
            "id": "c",
            "text": "A Baghdad clay bowl fired with metallic golden lustre glaze",
            "isMatch": true,
            "note": "Wonderful eye — Abbasid potters in Iraq invented golden lustreware by baking silver and copper glaze over clay, here showing a banner-holder and courtyard peacocks."
          }
        ],
        "placard": "Crafted in Iraq—most likely in Baghdad itself—during the AD 900s, this 24 cm earthenware bowl showcases one of the Abbasid world’s greatest craft secrets: golden lustreware. Potters painted pale tin-glazed bowls with copper and silver oxides and fired them a second time in a low-oxygen kiln, leaving a dazzling metallic sheen. Inside, a wide-eyed figure holds a tall crescent banner between two proud spotted peacocks.",
        "revealHeading": "What Mosque Tiles Miss",
        "revealsWhatChroniclesMiss": "Mosque tilework shows pure geometry without people or animals, whereas courtyard tableware like this Baghdad bowl bursts with lively human faces, banners, and garden peacocks.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A fine golden lustre bowl shows what wealthier Baghdadi families admired at dinner, though archaeologists cannot name the exact craftsman or household that bought it.",
        "whyItMatters": "Celebrates an authentic AD 900s Baghdad invention—golden lustreware pottery later copied across Spain and Europe."
      },
      {
        "id": "ks2baghdad_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "Silver-Inlaid Brass Celestial Globe (AD 1285–86)",
        "date": "AD 1285–86 (684 AH)",
        "lessonLink": "Enquiry 6 · The 1258 Siege of Baghdad & Surviving Ideas",
        "accreditationCue": "Complete Enquiry 6 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_early_islamic_baghdad/museum/museum_06_celestial_globe_khalili.jpg",
        "archive": "The Khalili Collection of Islamic Art (SCI 21)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Hollow golden-brass sphere (13th century) dotted with gleaming silver specks"
          },
          {
            "label": "Pictures",
            "value": "Fine engraved animals, figures, and star-grid lines wrapping the globe"
          },
          {
            "label": "Writing",
            "value": "Arabic inscription dated AD 1285–86—twenty-seven years after Baghdad fell"
          }
        ],
        "mysteryPrompt": "In AD 1258, Hulagu Khan’s Mongol army sacked Baghdad and ruined its great libraries—yet twenty-seven years later, astronomer Muhammad ibn Mahmud al-Asturlabi crafted this star-dotted brass globe. Why does it prove Golden Age knowledge did not end in 1258?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A solid brass cannonball fired from a Mongol siege trebuchet",
            "isMatch": false,
            "note": "Look at the delicate silver star dots, constellation horses, and crisp Arabic text—a cannonball would smash flat, whereas astronomers spun this hollow globe to map the night sky."
          },
          {
            "id": "b",
            "text": "A silver-dotted star globe proving Baghdad’s science lived on",
            "isMatch": true,
            "note": "Spot on — crafted in AD 1285–86, its Arabic inscription directly cites Baghdad scholar al-Sufi’s Book of Fixed Stars, proving astronomy survived 1258 and kept shining."
          },
          {
            "id": "c",
            "text": "A metal football kicked by children in medieval Toledo plazas",
            "isMatch": false,
            "note": "Notice the thin engraved degree lines and tiny hole at the pole where an axis rod held the globe inside a sighting ring—it was a precision science tool."
          }
        ],
        "placard": "Signed by astronomer-metalworker Muhammad ibn Mahmud al-Asturlabi and dated 684 AH (AD 1285–86), this two-part brass celestial globe maps the entire night sky in three dimensions. Over a thousand stars gleam as tiny inlaid silver dots amid engraved constellations and Arabic labels. Remarkably, the inscription near the pole names al-Sufi’s Book of Fixed Stars—proving that even after Baghdad fell in 1258, scholars saved, corrected, and carried Golden Age science forward.",
        "revealHeading": "What Siege Stories Miss",
        "revealsWhatChroniclesMiss": "Accounts of 1258 focus on burning books and blackened Tigris water, while this 1285 star globe proves Golden Age astronomy kept growing and travelled west to inspire Europe.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A surviving 1285 celestial globe proves scholars preserved al-Sufi’s star charts after 1258, though it cannot measure how many rare Baghdad books were lost forever in the siege.",
        "whyItMatters": "Ties together Baghdad’s libraries, astronomy, metalwork, and surviving legacy long after 1258."
      }
    ]
  },
  ks2_maya_civilisation: {
    "unitId": "ks2_maya_civilisation",
    "title": "The Ancient Maya",
    "era": "c. 2000 BC–Present",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: What Made Maya Civilisation Last Over 3,000 Years?",
      "prompt": "Using these six unseen museum objects instead of tall stone pyramids alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "tall stone pyramids",
      "claimA": {
        "label": "Claim A · Royal Courts, Sacred Myths & Sky-Watchers",
        "text": "Maya cities lasted because royal queens and kings, scribes, and priests united people with carved calendars, palace rituals, and rain prayers."
      },
      "claimB": {
        "label": "Claim B · Skilled Hands, Everyday Play & Coastal Trade",
        "text": "Skilled stone carvers, woodworkers, Pok-ta-Pok ballplayers, and coastal potters kept Maya communities thriving across centuries—even after AD 900."
      },
      "synthesis": "The wooden royal mirror-bearer, the La Corona calendar panel recording queens in AD 731, and the painted plate of rain god Chahk prove how deeply Maya kings, queens, glyphs, and beliefs shaped city life. Yet these six finds tell a much wider human story too: early stoneworkers carved spouted jars without metal tools, athletes competed with stone feline hachas, and coastal potters traded glossy frog vessels long after AD 900—linking ancient ingenuity to the seven million Maya people living proudly today."
    },
    "exhibits": [
      {
        "id": "ks2maya_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Carved Limestone Bridge-Spouted Jar",
        "date": "c. 50 BC–AD 100",
        "lessonLink": "Enquiry 1 · Stone Cities in the Rainforest",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_maya_civilisation/museum/museum_01_limestone_spouted_jar_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (1999.484.3)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Hard grey-brown limestone (13.7 cm tall) hollowed smoothly inside without a potter’s wheel"
          },
          {
            "label": "Spout",
            "value": "Tall upright pouring tube joined to the wide rim by a sturdy stone bridge"
          },
          {
            "label": "Carving",
            "value": "Swirling scrolls across the belly, T-shaped patterns on the neck, and glyph-like blocks down the spout"
          }
        ],
        "mysteryPrompt": "Maya makers had no iron chisels, bronze saws, or spinning potter’s wheels. Yet around 50 BC–AD 100—centuries before the great Classic cities—someone shaped this solid block of hard limestone with a hollow bridge-spout. How on earth did early Maya craftspeople pull that off?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A bronze teapot poured by Spanish sailors arriving after AD 1500",
            "isMatch": false,
            "note": "Check the date and material: this jar is carved from solid Mesoamerican limestone around 50 BC–AD 100, over 1,400 years before any Spanish ships sailed across the Atlantic."
          },
          {
            "id": "b",
            "text": "A royal limestone crown worn atop the ruler’s head in Tikal",
            "isMatch": false,
            "note": "Look at the wide open bowl rim and vertical hollow tube linked by a stone bridge—this is a precious pouring jar, not headgear!"
          },
          {
            "id": "c",
            "text": "Patiently carved from hard stone using stone tools and sand",
            "isMatch": true,
            "note": "Brilliant detective work — working patiently with flint, obsidian, and abrasive sand, Preclassic Maya carvers hollowed hard limestone into thin-walled ritual pouring jars without a single metal chisel."
          }
        ],
        "placard": "Carved between 50 BC and AD 100 in Guatemala or southern Mexico, this 13.7 cm-tall jar was hollowed out of dense, hard limestone—long before the height of Tikal or Palenque. Early Maya makers worked entirely without metal tools or wheels, grinding stone against stone with wet sand and flint blades to leave swirling relief scrolls around the bowl, T-step frets below the rim, and carved blocks along the bridged pouring spout.",
        "revealHeading": "What Stone Pyramids Miss",
        "revealsWhatChroniclesMiss": "Giant step-pyramids show Maya builders stacked huge limestone blocks, while this palm-sized spouted jar proves they could also carve tough limestone as delicately as fine pottery.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Even with its carved swirls and spout, this jar cannot tell us whether it held sacred ceremonial drinks inside a palace or travelled as a precious gift between early Maya towns.",
        "whyItMatters": "Proves how early Maya craftspeople mastered hard limestone engineering without metal tools or wheels."
      },
      {
        "id": "ks2maya_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Carved Wooden Royal Mirror-Bearer",
        "date": "AD 410–650",
        "lessonLink": "Enquiry 2 · Step Pyramids, Pakal & Maya Rulers",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_maya_civilisation/museum/museum_02_wooden_mirror_bearer_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (1979.206.1063)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Carved dark rainforest hardwood (35.9 cm tall) brushed with deep red hematite paint"
          },
          {
            "label": "Dress",
            "value": "Kneeling figure wearing a round earflare, carved neck pendant, and knotted waist belt"
          },
          {
            "label": "Pose",
            "value": "Both forearms raised level across the chest—originally cradling a round shiny frame"
          }
        ],
        "mysteryPrompt": "In damp tropical rainforests, wooden furniture usually rots completely away within a few decades. Yet this 1,500-year-old red-painted wooden figure survived inside a dry cave! Why did a Maya carver sculpt this kneeling courtier with his arms lifted flat in front of him?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A kneeling palace attendant carved to hold up a royal mirror",
            "isMatch": true,
            "note": "Spot on — Maya kings and queens used shiny polished iron-pyrite mirrors during palace ceremonies, and this rare wooden courtier acted as a living-style stand to hold one upright."
          },
          {
            "id": "b",
            "text": "A wooden garden scarecrow placed beside Three Sisters maize mounds",
            "isMatch": false,
            "note": "Look closely at the noble circular earflare, carved chest pendant, and smooth red hematite paint—this finely carved statue belonged in a royal court, not a cornfield."
          },
          {
            "id": "c",
            "text": "A toy soldier carved out of soft pine wood in Anglo-Saxon Britain",
            "isMatch": false,
            "note": "Notice the Mesoamerican earflare, knotted loincloth, and tropical hardwood dated AD 410–650—this is a priceless survival from a Maya royal court."
          }
        ],
        "placard": "Carved between AD 410 and 650 from dark tropical cordia wood and coated in rich red hematite pigment, this 35.9 cm kneeling figure is one of the rarest surviving Maya wooden sculptures in the world. Protected for centuries inside a dry cave, he wears an earflare, pectoral pendant, and knotted sash, raising both arms across his chest to support a now-missing polished pyrite mirror for a Maya ruler.",
        "revealHeading": "What Stone Stelae Miss",
        "revealsWhatChroniclesMiss": "Rainforest humidity destroyed almost every wooden throne, beam, and carving in Maya cities, so this lucky dry-cave survivor restores the warm red-painted wood that once filled royal palaces.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because the round mirror itself is missing and no ruler’s name is carved on the wood, we cannot tell which specific Ajaw or queen gazed into it.",
        "whyItMatters": "Reveals the vanished wooden treasures inside Maya palaces beyond stone pyramids and jade masks."
      },
      {
        "id": "ks2maya_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Carved Limestone Calendar & Queens Panel (La Corona Panel 6)",
        "date": "18 August AD 731",
        "lessonLink": "Enquiry 3 · Maya Glyphs, Bark Books & Inventing Zero",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_maya_civilisation/museum/museum_03_la_corona_glyph_panel_pd.jpg",
        "archive": "Dallas Museum of Art, Texas (1988.15.McD)",
        "mysteryClues": [
          {
            "label": "Grid",
            "value": "Neat vertical columns and neat square blocks of Maya hieroglyphs framing two scenes"
          },
          {
            "label": "People",
            "value": "Two royal figures in feathered headdresses facing inwards inside stepped temple doorways"
          },
          {
            "label": "Exact Date",
            "value": "Carved glyphs pin down the day it was dedicated: 18 August AD 731"
          }
        ],
        "mysteryPrompt": "In the 1500s, Spanish friars burned nearly all Maya fig-bark books, leaving just four folding codices. Yet modern scholars can still read this stone slab from AD 731 down to the exact day! Who are the two figures carved inside the stone doorways—and what did scribes record beside them?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A shopping receipt listing market cacao bean prices from Tikal",
            "isMatch": false,
            "note": "Check the grand feathered headdresses, stepped temple doorways, and formal calendar blocks—this 73 cm carved monument commemorates royal history, not market shopping."
          },
          {
            "id": "b",
            "text": "Royal Maya queens framed by carved glyphs and Long Count dates",
            "isMatch": true,
            "note": "Amazing work — carved at La Corona in Guatemala, this limestone panel records two queens from powerful dynasties and locks the ceremony to the exact Maya Long Count date of 18 August AD 731."
          },
          {
            "id": "c",
            "text": "A stone map showing sea routes across the Atlantic Ocean",
            "isMatch": false,
            "note": "Look closely at the square glyph blocks and feathered royal figures—there are no oceans or coastlines here, only Maya hieroglyphic writing and calendar dates."
          }
        ],
        "placard": "Dedicated on 18 August AD 731 at La Corona in northern Guatemala, this 73.5 cm limestone panel pairs portrait carving with crisp columns of Maya hieroglyphs. The glyphs reveal how two royal women from a mighty ruling dynasty married into La Corona—one arriving in AD 520 and another celebrating the major calendar milestone of AD 731—proving how Maya writing and Long Count maths preserved women’s political history.",
        "revealHeading": "What Burned Books Miss",
        "revealsWhatChroniclesMiss": "Even after Spanish friars burned precious bark codices, carved limestone panels like this preserved exact dates, royal alliances, and the vital leadership of Maya queens.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Official court stone panels celebrated royal ceremonies and alliances, so they stay silent about how ordinary villagers living around La Corona felt about their queens.",
        "whyItMatters": "Shows Maya hieroglyphic writing and exact Long Count calendar dates surviving in stone—honouring Maya queens too."
      },
      {
        "id": "ks2maya_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "Carved Stone Feline-Head Ballgame Hacha",
        "date": "AD 800–1100",
        "lessonLink": "Enquiry 4 · Maize Tortillas, Frothy Cacao & Pok-ta-Pok",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_maya_civilisation/museum/museum_04_feline_ballgame_hacha_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (1979.206.1061)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "Flat, thin-edged stone profile (24 cm tall) shaped like a roaring jaguar or wild cat head"
          },
          {
            "label": "Details",
            "value": "Curved fangs framing an open mouth hole, deep round eye socket, and neat drilled tie-hole"
          },
          {
            "label": "Bottom Notch",
            "value": "Cut-out square notch underneath where it fitted snugly onto a player’s belt or court stand"
          }
        ],
        "mysteryPrompt": "Called a hacha—meaning “axe” because of its thin flat blade—this carved stone cat head from Guatemala or El Salvador never chopped down a single rainforest tree. Look at the square notch underneath and small tie-hole at the back: how was it used around a roaring Maya ballcourt?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A heavy farmer’s stone axe head used for clearing rainforest trees",
            "isMatch": false,
            "note": "Its porous stone teeth and cutout notch would shatter against hard timber! Its flat axe-like silhouette gave it the nickname hacha, yet its real role was ceremonial sport."
          },
          {
            "id": "b",
            "text": "A stone Pok-ta-Pok ballgame trophy mounted on a yoke or court",
            "isMatch": true,
            "note": "Spot on — Maya Pok-ta-Pok players wore stone yokes or light belt replicas fitted with carved stone hachas like this roaring feline as proud team badges and court markers."
          },
          {
            "id": "c",
            "text": "A stone grinding block for crushing soaked maize into tortilla dough",
            "isMatch": false,
            "note": "Maize cooks needed wide, sloped metate troughs with heavy rollers—look at this thin upright feline profile with its open mouth cutout and tie-hole!"
          }
        ],
        "placard": "Carved in Guatemala or El Salvador between AD 800 and 1100, this 24 cm stone feline head is a Maya ballgame hacha. Sculpted with bared fangs, a sunken eye once inlaid with shell or stone, a tie-hole near the back, and a mounting notch underneath, hachas slotted into ceremonial hip yokes or lined the edges of Pok-ta-Pok ballcourts as sacred team emblems and prizes.",
        "revealHeading": "What Empty Courts Miss",
        "revealsWhatChroniclesMiss": "Quiet stone ballcourts today look bare, whereas trophies like this feline hacha capture the roaring excitement, proud team symbols, and belt gear of live Pok-ta-Pok matches.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A carved stone court emblem reveals how fiercely teams decorated their ballgame gear, though it cannot tell us the final score or rules of a local match.",
        "whyItMatters": "Connects everyday Maya craftsmanship directly to the sacred drama and sport of Pok-ta-Pok."
      },
      {
        "id": "ks2maya_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Painted Ceramic Plate with the Rain God Chahk",
        "date": "AD 600–800",
        "lessonLink": "Enquiry 5 · Maize Gods, Rain Caves & Chichén Itzá",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_maya_civilisation/museum/museum_05_chahk_rain_plate_met_cc0.jpg",
        "archive": "The Metropolitan Museum of Art, New York (2021.320)",
        "mysteryClues": [
          {
            "label": "Centre",
            "value": "A fine black-ink painting on cream clay showing a figure amid swirling water serpents"
          },
          {
            "label": "Writing",
            "value": "Columns of delicate hieroglyphs and bar-and-dot numbers painted beside the scene"
          },
          {
            "label": "Rim",
            "value": "Wide 41.9 cm feast dish bordered by a bold deep-red band and water creatures"
          }
        ],
        "mysteryPrompt": "In hot limestone lands where dry months could ruin every maize crop, Maya families relied deeply on one sky-and-storm deity. Look closely inside this giant 42 cm painted feast plate: who is painted gliding through the swirling water scrolls—and why put his story on a serving dish?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A dinner plate decorated with ordinary sea fish from modern Belize",
            "isMatch": false,
            "note": "Look at the horned serpent curls, formal hieroglyph columns, and crowned figure in the middle—this AD 600–800 vessel depicts sacred Maya mythology, not everyday fish."
          },
          {
            "id": "b",
            "text": "A shield carried by Spanish soldiers in the 1500s across Yucatán",
            "isMatch": false,
            "note": "This delicate cream-slipped clay dish (41.9 cm wide) was fired in a Maya workshop between AD 600 and 800, centuries before European contact."
          },
          {
            "id": "c",
            "text": "A feast dish painting the Maya rain god Chahk and sacred glyphs",
            "isMatch": true,
            "note": "Wonderful detective work — Maya artists painted fine calligraphy showing Chahk, the rain and lightning god, amidst water scrolls to honour life-giving storms at royal feasts."
          }
        ],
        "placard": "Spanning nearly 42 centimetres wide, this Classic Maya serving plate (AD 600–800) was painted by a master scribe-artist in fine black line over creamy slip, framed by a deep red rim. In the centre, the rain god Chahk emerges among swirling water-serpent scrolls while columns of painted hieroglyphs and bar-and-dot numerals record the mythic date and sacred feast.",
        "revealHeading": "What Temple Ruins Miss",
        "revealsWhatChroniclesMiss": "Steep stone pyramids like El Castillo feel distant and silent, whereas this painted feast dish brings Maya beliefs about Chahk’s life-giving rain right onto the banquet table.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A grand painted dish shows how wealthy nobles pictured Chahk at royal banquets, though it cannot reveal the simpler clay bowls ordinary farmers set at home rain altars.",
        "whyItMatters": "Shows how Maya scribes united fine art, calendar glyphs, and rain-god beliefs on shared feastware."
      },
      {
        "id": "ks2maya_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "Maya Plumbate Ceramic Frog Trade Vessel",
        "date": "AD 900–1200",
        "lessonLink": "Enquiry 6 · The AD 900 Mystery & Seven Million Living Maya",
        "accreditationCue": "Complete Enquiry 6 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_maya_civilisation/museum/museum_06_plumbate_frog_vessel_lacma_pd.jpg",
        "archive": "Los Angeles County Museum of Art (AC1993.217.17)",
        "mysteryClues": [
          {
            "label": "Surface",
            "value": "Shiny dark bronze-grey metallic glaze—the only true glazed pottery of ancient Mesoamerica"
          },
          {
            "label": "Creature",
            "value": "Sculpted crouching frog with folded back legs, webbed toes, and head lifting upward"
          },
          {
            "label": "Date",
            "value": "Fired along Guatemala’s coast between AD 900 and AD 1200—after Tikal’s decline"
          }
        ],
        "mysteryPrompt": "Old textbooks once claimed the Maya “vanished” mysteriously right around AD 900. Yet this gleaming frog jar was made in Guatemala between AD 900 and 1200—and similar jars have been dug up hundreds of miles away! How does this shiny Postclassic frog shatter the “vanished Maya” myth?",
        "hypotheses": [
          {
            "id": "a",
            "text": "Postclassic Maya workshops thrived and traded shiny pottery after AD 900",
            "isMatch": true,
            "note": "Case cracked! Crafted along Guatemala’s coastal piedmont after AD 900, shiny Plumbate frog jars travelled across busy sea and overland networks for centuries—proving Maya communities adapted and thrived right down to today’s seven million Maya people."
          },
          {
            "id": "b",
            "text": "An iron kettle forged inside a desert pyramid during the reign of Pakal",
            "isMatch": false,
            "note": "It looks almost like dark bronze metal, yet it is actually fired ceramic clay with natural iron-rich plumbate glaze, made centuries after King Pakal’s AD 683 burial."
          },
          {
            "id": "c",
            "text": "A European teacup brought by Victorian explorers hunting jungle ruins",
            "isMatch": false,
            "note": "Notice the crouching Maya rain-herald frog sculpted in relief—this jar was fired by Mesoamerican potters between AD 900 and 1200, long before Victorian explorers."
          }
        ],
        "placard": "Fired in the coastal piedmont of Guatemala between AD 900 and 1200, this 12.7 cm-tall effigy jar belongs to the famous Plumbate tradition—ancient America’s only naturally glazed, metallic-sheen pottery. Shaped like a crouching frog (a messenger of welcome rains), prized Plumbate vessels travelled hundreds of miles along Postclassic Maya canoe and trade routes, proving Maya skill and trade endured long after AD 900—and live on among over seven million Maya people today.",
        "revealHeading": "What “Lost City” Myths Miss",
        "revealsWhatChroniclesMiss": "Dramatic stories about abandoned southern jungles make it sound as if everyone disappeared at AD 900, whereas Postclassic Plumbate jars prove thriving towns, coastal trade, and Maya artistry kept going strong.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A coastal trade jar proves Maya workshops flourished after AD 900, though it cannot by itself explain the mix of droughts, forest clearing, and wars that emptied older southern plazas like Tikal.",
        "whyItMatters": "Shatters the myth that the Maya vanished at AD 900—bridging ancient resilience to seven million living Maya people today."
      }
    ]
  },
  ks2_kingdom_of_benin: {
    "unitId": "ks2_kingdom_of_benin",
    "title": "The Kingdom of Benin",
    "era": "c. AD 900–Present",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: What Made the Kingdom of Benin Last for Centuries?",
      "prompt": "Using these six unseen museum objects instead of foreign visitors’ sketches alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "foreign visitors’ sketches",
      "claimA": {
        "label": "Claim A · Royal Power, Guild Skill & Trade Wealth",
        "text": "Benin grew strong through clever craft guilds, grand palace buildings, and overseas trade that brought copper, brass, and cowrie shells to the Oba’s court."
      },
      "claimB": {
        "label": "Claim B · Shared Beliefs, Family Memory & Living Tradition",
        "text": "Edo communities stayed united through deep rainforest roots, sacred rituals honouring royal mothers and ancestors, and crafts still passed down today."
      },
      "synthesis": "Royal brass-casters and palace builders left behind extraordinary treasures—from the towering shingled palace turret to hollow-cast leopard water vessels and European-linked trade bracelets. Yet these surviving objects prove Benin’s strength rested just as deeply on shared rainforest symbols, respect for Queen Mothers and ancestors, and living Edo carving traditions that carried on even after 1897."
    },
    "exhibits": [
      {
        "id": "ks2benin_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Cast Brass Elephant-Head Hip Pendant",
        "date": "17th–18th Century",
        "lessonLink": "Enquiry 1 · Rainforest Kingdom & Early Symbols",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_kingdom_of_benin/museum/museum_01_elephant_hip_pendant_markk.jpg",
        "archive": "Museum am Rothenbaum (MARKK), Hamburg / Restituted to Nigeria, 2022 (C 3826)",
        "mysteryClues": [
          {
            "label": "Animal",
            "value": "Two curved tusks arching over almond-shaped eyes on a broad brass brow"
          },
          {
            "label": "Trunk",
            "value": "Long ribbed trunk curving down and ending in a tiny gripping hand and ring"
          },
          {
            "label": "Backing",
            "value": "Flat-backed brass ornament made to hang at a chief’s waist sash"
          }
        ],
        "mysteryPrompt": "Look closely at the very tip of this elephant’s long curling trunk—it turns into a small human hand holding a ring! Why did an Edo rainforest chief wear a heavy brass elephant face at his waist?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A bronze bell hung outside village gates to warn of jungle storms",
            "isMatch": false,
            "note": "Look at the flat curved plaque shape and small suspension loop—this piece was worn on a chief’s belt rather than hung on a wooden wall."
          },
          {
            "id": "b",
            "text": "A royal belt badge linking rainforest strength with clever skill",
            "isMatch": true,
            "note": "Spot on — in Edo symbolism the forest elephant stood for unstoppable strength, while the hand at the tip of its trunk stood for human skill and smart leadership."
          },
          {
            "id": "c",
            "text": "A carved wooden farming tool used for digging red-clay earthworks",
            "isMatch": false,
            "note": "Check the material and shape: this is cast brass decorated with raised tusks and eyes, far too precious for digging earthworks."
          }
        ],
        "placard": "The rainforest gave early Edo communities towering trees, yams, and mighty elephants. Edo chiefs wore cast brass hip pendants like this one fastened to their knotted wrapper cloths during court ceremonies. Look closely at the elephant’s trunk: the sculptor shaped its tip like a tiny human hand, blending the giant power of the rainforest with the clever skill of Edo hands. Looted in 1897, this pendant was returned by Hamburg to Nigeria in 2022.",
        "revealHeading": "What Maps Miss",
        "revealsWhatChroniclesMiss": "Maps show where the Nigerian rainforest grew, while this waist ornament reveals how Edo leaders turned rainforest animals into badges of strength and wisdom.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This brass casting comes from the 1600s–1700s, so while elephant symbols went back centuries, we cannot use it alone to date the earliest Ogiso towns.",
        "whyItMatters": "Connects the natural wealth of the southern Nigerian rainforest directly to Edo royal symbolism."
      },
      {
        "id": "ks2benin_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Brass Plaque of the Royal Palace Entrance",
        "date": "16th–17th Century",
        "lessonLink": "Enquiry 2 · Golden Benin City & The Oba’s Palace",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_kingdom_of_benin/museum/museum_02_palace_entrance_plaque_bm.jpg",
        "archive": "The British Museum, London (Af1898,0115.46)",
        "mysteryClues": [
          {
            "label": "Roof",
            "value": "Rows of neatly layered wooden roof shingles rising into a tall stepped turret"
          },
          {
            "label": "Emblem",
            "value": "A sculpted brass python slithering head-downward straight down the turret"
          },
          {
            "label": "Doorway",
            "value": "Two warriors with patterned shields guarding the carved royal archway"
          }
        ],
        "mysteryPrompt": "Benin City’s vast wooden-and-clay royal palace was damaged and burned in 1897, leaving almost no original roofs standing. What secret details about how the Oba’s palace looked can we still discover on this single brass plaque?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A simple village market stall built with woven palm-leaf mats",
            "isMatch": false,
            "note": "Look at the grand rows of heavy wooden shingles, tall spire, and uniformed palace shield-guards—this depicts the Oba’s royal courtyard entrance."
          },
          {
            "id": "b",
            "text": "An ancient stone fortress copied from visitors’ castles in Lisbon",
            "isMatch": false,
            "note": "Notice the steep shingled roof and the sacred Edo brass python winding down the turret—this was unmistakably Edo architecture."
          },
          {
            "id": "c",
            "text": "The Oba’s shingled palace roof topped with a sacred brass python",
            "isMatch": true,
            "note": "Exactly right — Igun Street artists literally cast a miniature picture of the palace entrance, proving brass pythons really slithered down its wooden turrets."
          }
        ],
        "placard": "Under Oba Ewuare the Great and his successors, Benin City’s royal palace grew into a maze of grand courtyards, carved pillars, and towering roofs. Because the old timber roofs were lost in 1897, this plaque acts like a bronze snapshot from the 1500s. It shows rows of split-wood shingles, a steep central turret guarded by a giant brass python, and two armoured warriors standing watch beside young royal pages.",
        "revealHeading": "What Foreign Sketches Miss",
        "revealsWhatChroniclesMiss": "European drawings from the 1600s often guessed what buildings looked like from far away, while an Edo artist made this exact portrait from inside the courtyard.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A flat brass plaque shows one grand gateway in gleaming metal, not the bright painted red-clay walls or everyday rooms behind it.",
        "whyItMatters": "Gives Year 5 and Year 6 detectives direct eyewitness proof of Benin City’s lost palace architecture."
      },
      {
        "id": "ks2benin_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Hollow-Cast Brass Leopard Aquamanile",
        "date": "17th Century",
        "lessonLink": "Enquiry 3 · Igun Street Lost-Wax Brass-Casters",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_kingdom_of_benin/museum/museum_03_leopard_aquamanile_berlin.jpg",
        "archive": "Ethnological Museum, Berlin",
        "mysteryClues": [
          {
            "label": "Spots",
            "value": "Hundreds of crisp round ring-spots punched across the brass fur"
          },
          {
            "label": "Head Lid",
            "value": "A tiny hinged metal flap nestled neatly between the two upright ears"
          },
          {
            "label": "Casting",
            "value": "Hollow-cast inside so liquid could fill the body and pour cleanly"
          }
        ],
        "mysteryPrompt": "Look carefully between this brass leopard’s upright ears—there is a tiny hinged trapdoor on top of its head! Why did Igun Street master smiths go to the trouble of casting this fierce leopard hollow inside?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A hollow royal jug used to pour clean water over the Oba’s hands",
            "isMatch": true,
            "note": "Spot on — attendants poured water through the hinged lid on its head, and it streamed smoothly out through the leopard’s pierced nostrils during royal ceremonies."
          },
          {
            "id": "b",
            "text": "A heavy solid statue used to weigh sacks of pepper at Gwato port",
            "isMatch": false,
            "note": "Check the hinged opening on top of the head—a solid market weight would never need a hollow core or tiny pouring flap."
          },
          {
            "id": "c",
            "text": "A hollow bronze money box holding strings of white cowrie shells",
            "isMatch": false,
            "note": "Cowrie shells were threaded on long strings in market baskets; this delicate lost-wax vessel held water for sacred palace hand-washing."
          }
        ],
        "placard": "This crouching brass leopard is one of the finest tests of lost-wax skill from Igun Street. Unlike a solid block of metal, a water vessel (called an aquamanile) had to be completely hollow inside with zero cracks or leaks. Smiths sculpted a clay core, wrapped it in beeswax carved with hundreds of tiny circle-spots, and poured molten brass into the mould. During palace rituals, clean water poured in through the hinged crown and flowed out of the leopard’s nostrils over the Oba’s hands.",
        "revealHeading": "What Written Lists Miss",
        "revealsWhatChroniclesMiss": "Written lists call Benin’s sculptures simple idols, while a watertight hinged leopard jug proves Igun Street brass-casters were master engineers.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Looking at the finished brass leopard shows the end result, not the hot charcoal furnaces or months of clay-and-wax preparation in the workshop.",
        "whyItMatters": "Brings the clever three-step lost-wax casting technique vividly to life."
      },
      {
        "id": "ks2benin_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "Queen Mother (Iyoba) Sacred Altar Tableau",
        "date": "18th Century",
        "lessonLink": "Enquiry 4 · Queen Mother Idia & Royal Court Rituals",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_kingdom_of_benin/museum/museum_04_iyoba_altar_tableau_met.jpg",
        "archive": "The Metropolitan Museum of Art, New York (1991.17.111)",
        "mysteryClues": [
          {
            "label": "Crown",
            "value": "Tall central woman wearing a pointed coral-bead headdress and stacked collar"
          },
          {
            "label": "Circle",
            "value": "Six female attendants linking arms and holding ceremonial fans beside her"
          },
          {
            "label": "Plinth",
            "value": "Square platform carved with woven basketwork patterns and a ram’s head"
          }
        ],
        "mysteryPrompt": "Many Benin brasses show warriors or the Oba, yet here the central figure wears the tall pointed coral headdress of the Iyoba (Queen Mother) surrounded by women holding fans. What does this altar group tell us about royal women in Benin?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A toy model made for royal children inside the outer town walls",
            "isMatch": false,
            "note": "Look at the tall ceremonial coral crown, ram’s-head altar base, and sacred hand fans—this stood on an honoured ancestral shrine."
          },
          {
            "id": "b",
            "text": "A group of European traders waiting to buy ivory at the palace gate",
            "isMatch": false,
            "note": "Notice the pointed coral crown, beaded tunics, and round Edo court fans—every figure here belongs to the Queen Mother’s own palace at Uselu."
          },
          {
            "id": "c",
            "text": "A sacred shrine honouring the Queen Mother’s high rank and power",
            "isMatch": true,
            "note": "Spot on — ever since Queen Mother Idia helped Oba Esigie in the 1500s, the Iyoba ruled her own palace and received dedicated ancestral altar bronzes."
          }
        ],
        "placard": "Ever since wise Queen Mother Idia guided her son Oba Esigie around 1504, the Iyoba held one of the highest ranks in the entire Kingdom of Benin. She lived in her own walled palace at Uselu with her own court, chiefs, and attendants. On this 18th-century brass altar tableau, the Queen Mother stands tallest in the centre wearing her tall curved coral headdress, linked arm-in-arm with six royal attendants carrying woven fans and emblems of peace.",
        "revealHeading": "What Foreign Sketches Miss",
        "revealsWhatChroniclesMiss": "Visiting European sailors rarely met royal women inside the inner courts, whereas Edo artists cast the Queen Mother’s court in enduring brass.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This royal shrine bronze shows court life in the Queen Mother’s palace, not the daily farm work of ordinary Edo women growing yams and weaving cloth.",
        "whyItMatters": "Shows pupils the real political and spiritual respect given to women leaders like Queen Mother Idia."
      },
      {
        "id": "ks2benin_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Cast Brass Bracelet With Portuguese Heads and Mudfish",
        "date": "18th–19th Century",
        "lessonLink": "Enquiry 5 · Global Trade & Sea-God Olokun",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_kingdom_of_benin/museum/museum_05_portuguese_mudfish_bracelet_met.jpg",
        "archive": "The Metropolitan Museum of Art, New York (1991.17.78)",
        "mysteryClues": [
          {
            "label": "Visitors",
            "value": "Bearded European faces in flat hats with long straight hair in copper inlay"
          },
          {
            "label": "Creatures",
            "value": "Curled mudfish neatly placed right between every bearded European head"
          },
          {
            "label": "Metal",
            "value": "Gleaming yellow brass wristband inlaid with warm reddish copper details"
          }
        ],
        "mysteryPrompt": "Look at the two alternating pictures circling this royal brass wristband: bearded Portuguese visitors sit right next to sacred Edo mudfish! Why did an Edo artist pair foreign sea-traders with river mudfish on the same bracelet?",
        "hypotheses": [
          {
            "id": "a",
            "text": "Edo linked European ocean ships and trade brass to sea-god Olokun",
            "isMatch": true,
            "note": "Spot on — Portuguese ships arrived across the deep ocean carrying brass manillas and coral beads, so Edo artists linked their trade wealth to Olokun, god of the sea."
          },
          {
            "id": "b",
            "text": "Portuguese sailors sold ready-made brass bracelets from Lisbon factories",
            "isMatch": false,
            "note": "Look at the Edo mudfish, stippled dots, and river-leaf scrolls—this cuff was designed and cast right inside Benin by Edo royal smiths."
          },
          {
            "id": "c",
            "text": "Benin fishermen used the cuff to measure river mudfish before market",
            "isMatch": false,
            "note": "Notice the gleaming copper inlay and fine twisted rope borders—this was ceremonial court jewellery worn on the wrist, not a market tool."
          }
        ],
        "placard": "When Portuguese ships first reached Benin’s coast in 1485, Edo people saw these pale, bearded sailors emerging from the horizon of the deep ocean—the realm of sea-god Olokun! Because European ships brought treasured red coral beads and thousands of brass manillas to melt down, Edo artists paired bearded Portuguese portraits directly alongside Olokun’s sacred mudfish. Worn on a chief’s arm, this copper-inlaid bracelet turned global trade into royal Benin art.",
        "revealHeading": "What Trade Ledgers Miss",
        "revealsWhatChroniclesMiss": "European shipping lists count bags of pepper and metal rings, while this bracelet shows how Benin welcomed foreign goods into its own sacred beliefs.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Artistic portraits of Portuguese traders on royal jewellery do not show the hard bargaining or later disputes that happened down at coastal ports.",
        "whyItMatters": "Reveals how Benin stayed in charge of its trade and blended new global contacts into Edo culture."
      },
      {
        "id": "ks2benin_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "Carved Wooden Ancestral Rattle Staff (Ukhurhe)",
        "date": "1900s (20th Century)",
        "lessonLink": "Enquiry 6 · Beyond 1897 & Living Edo Heritage Today",
        "accreditationCue": "Settle the History Detectives’ Debate below or finish Enquiry 6",
        "image": "images/ks2_kingdom_of_benin/museum/museum_06_wooden_rattle_staff_ukhure_cma.jpg",
        "archive": "The Cleveland Museum of Art, Ohio (1998.85)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Tall carved hardwood rod rubbed with white chalk and tied with cowrie shells"
          },
          {
            "label": "Chamber",
            "value": "Hollow carved section near the top holding a loose wooden rattle inside"
          },
          {
            "label": "Date",
            "value": "Carved in the 1900s—after the 1897 invasion—for an Edo family shrine"
          }
        ],
        "mysteryPrompt": "In February 1897, British forces carried away around four thousand royal bronzes and ivories from Benin City. Yet this wooden ancestral rattle staff—tied with cowrie shells and rubbed with white chalk—was carved AFTER 1897 in the 1900s. What does it prove?",
        "hypotheses": [
          {
            "id": "a",
            "text": "Edo craftsmen stopped carving ancestral shrine pieces after 1897",
            "isMatch": false,
            "note": "Check the date: this rattle staff was carved in the 1900s! Edo woodcarvers and brass-casters kept their guilds and traditions alive."
          },
          {
            "id": "b",
            "text": "Edo guilds and family traditions stayed alive even after 1897",
            "isMatch": true,
            "note": "Brilliant — when struck on the floor, its hidden wooden rattle still called ancestors to hear family prayers, proving Benin’s living culture never died in 1897."
          },
          {
            "id": "c",
            "text": "A European walking stick copied from a London museum display case",
            "isMatch": false,
            "note": "Look at the Edo coral crowns, cowrie-shell ring, and chalk rubbing—this ukhurhe staff was carved for genuine Edo ancestral prayers."
          }
        ],
        "placard": "Shaped like a jointed bamboo stalk, an ukhurhe rattle staff stood on Edo ancestral altars and was tapped on the ground so the wooden block rattling inside would call past generations to listen to family prayers. Even though the 1897 British expedition looted thousands of older palace treasures, Edo carvers and brass-casters rebuilt their workshops—and Benin’s monarchy was restored in 1914. Carved in the 1900s, this staff reminds us that Edo heritage is a living story, alongside modern efforts to return looted bronzes home to Benin City.",
        "revealHeading": "What 1897 Auction Lists Miss",
        "revealsWhatChroniclesMiss": "Old 1897 sale catalogues make Benin sound like a vanished past, while a 20th-century ukhurhe staff proves Edo craft, prayer, and identity endured.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A staff preserved in an overseas museum shows ongoing Edo craftsmanship, though it cannot tell us the exact names of every family member it honoured.",
        "whyItMatters": "Completes the unit with dignity—showing both why restitution matters today and how living Edo traditions thrive."
      }
    ]
  },
  ks2_crime_and_punishment: {
    "unitId": "ks2_crime_and_punishment",
    "title": "Crime & Punishment Through Time",
    "era": "AD 43–Present",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: Did Law & Order Depend Most on Fear of Punishment — Or Community Trust & Smart Clues?",
      "prompt": "Using these six unseen museum objects instead of law books and court rolls alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "law books and court rolls",
      "claimA": {
        "label": "Claim A · Badges of Power, Courts & Royal Authority",
        "text": "Keeping the peace from Roman towns to Victorian cities depended mainly on rulers’ symbols of authority, official seals, constables’ crowns, and strict detective records."
      },
      "claimB": {
        "label": "Claim B · Everyday Self-Protection, Oaths & Neighbourhood Beliefs",
        "text": "Ordinary people shaped justice just as strongly through personal keys, sworn oaths, local folklore, and clever everyday ways to protect their homes."
      },
      "synthesis": "King Æthelwulf’s royal gold ring, William’s medieval court seal, Georgian tipstaves, and Bertillon’s 1894 measurement card show how rulers and officers built official systems to prove identity and authority. Yet the bronze Roman ring-key and the hidden Bellarmine bottle prove that for centuries ordinary households relied on their own locks, local customs, and neighbourhood vigilance long before modern police and forensics arrived."
    },
    "exhibits": [
      {
        "id": "ks2cp_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Romano-British Bronze Finger-Ring Key",
        "date": "c. AD 50–250 (Roman Britain)",
        "lessonLink": "Enquiry 1 · Roman Law, Twelve Tables & Bath Curse Tablets",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_crime_and_punishment/museum/museum_01_roman_ring_key.jpg",
        "archive": "Portable Antiquities Scheme / Somerset County Council (FindID 572681)",
        "mysteryClues": [
          {
            "label": "Top View",
            "value": "Circular green-patinated bronze hoop sized to slip onto an adult finger"
          },
          {
            "label": "Side View",
            "value": "Flat bell-shaped metal plate sticking straight out from the ring band"
          },
          {
            "label": "Cutout",
            "value": "Crisp T-shaped slot pierced through the plate like teeth on an old door key"
          }
        ],
        "mysteryPrompt": "In Roman towns across Britain, wealthy citizens had no modern banks or police patrols—yet Bath curse tablets show how much people worried about thieves! Why would a Roman townsfolk wear this heavy bronze finger ring with a slotted metal plate sticking out of the side?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A bronze wax stamp used by Roman governors to seal bathhouse roofs",
            "isMatch": false,
            "note": "Look closely at the deep T-shaped cutout in the projecting plate—a flat signet ring held a shallow picture, whereas this slotted ward turned inside a lock."
          },
          {
            "id": "b",
            "text": "A miniature sundial ring worn by Roman soldiers on Hadrian’s Wall",
            "isMatch": false,
            "note": "Roman pocket sundials used tiny pinhole sights and hour markings; this thick pierced plate was built to slide into a wooden box lock."
          },
          {
            "id": "c",
            "text": "A strongbox key worn on the finger to beat pickpockets",
            "isMatch": true,
            "note": "Spot on — before trousers had zipped pockets, Romans wore their valuables-chest key right on their finger so nobody could snatch the key while they shopped or bathed."
          }
        ],
        "placard": "Found in Somerset and recorded by the Portable Antiquities Scheme, this copper-alloy ring combines jewellery with everyday home security. In Roman Britain, citizens trusted the law courts and the Twelve Tables—or scratched curse tablets in Bath when goods vanished—but their first defence was a locked wooden chest. Wearing the T-slotted key on your finger kept money and papers safe from pickpockets.",
        "revealHeading": "What Law Codes Miss",
        "revealsWhatChroniclesMiss": "Roman law tablets describe grand courtroom rules, while a single bronze ring-key reveals how ordinary townsfolk guarded their own belongings every single day.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because this ring was found lost in Somerset soil without its wooden chest, we cannot tell what treasures—coins, spices, or letters—it once locked away.",
        "whyItMatters": "Shows how Roman Britons protected their property personally before organised police forces existed."
      },
      {
        "id": "ks2cp_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "King Æthelwulf’s Gold Oath & Royal Ring",
        "date": "c. AD 839–858 (Wessex)",
        "lessonLink": "Enquiry 2 · Anglo-Saxon Tithings, Wergild & Trial by Ordeal",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_crime_and_punishment/museum/museum_02_aethelwulf_gold_ring.jpg",
        "archive": "The British Museum, London (1829,1114.1 · Found at Laverstock, Wiltshire)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Heavy hammered gold inlaid with dark black niello metal"
          },
          {
            "label": "Upper Scene",
            "value": "Two long-tailed peacocks facing a round Christian cross-tree symbol"
          },
          {
            "label": "Letters",
            "value": "Bold gold capitals around the bottom band spelling “...ELWV...” (ÆTHELVVLF R)"
          }
        ],
        "mysteryPrompt": "Found in a cart rut in Wiltshire, this gleaming gold ring belonged to King Æthelwulf of Wessex—Alfred the Great’s father! In an Anglo-Saxon kingdom without professional lawyers or modern paperwork, why did royal rings like this play such an important part in keeping law and loyalty?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A royal gift sealing sworn oaths of loyalty and high rank under Saxon law",
            "isMatch": true,
            "note": "Spot on — Anglo-Saxon law ran on sworn oaths and rank (wergild); kings gave inscribed gold rings to trusted noblemen and lawgivers to seal loyalty and prove royal backing."
          },
          {
            "id": "b",
            "text": "A gold coin melted down to pay a village ceorl’s fine at the hundred court",
            "isMatch": false,
            "note": "Look at the delicate peacocks and King Æthelwulf’s engraved royal title—ordinary wergild fines were paid in silver pennies or cattle, not a named king’s ring."
          },
          {
            "id": "c",
            "text": "A silver-plated badge worn by medieval sheriffs inside Norman forests",
            "isMatch": false,
            "note": "Notice the pure gold work and Old English royal name Æthelwulf—this ring dates to the 840s AD, more than two hundred years before the Norman Conquest."
          }
        ],
        "placard": "Discovered in Wiltshire in 1780, this priceless gold and black-niello ring carries the royal title ÆTHELVVLF R—King Æthelwulf of Wessex (AD 839–858), father of Alfred the Great. In Anglo-Saxon England, justice relied on community tithings, sworn oaths, and wergild—the compensation value set by your rank. A king’s ring honoured loyal thanes who upheld the king’s peace and swore truthful oaths in court.",
        "revealHeading": "What Law Books Miss",
        "revealsWhatChroniclesMiss": "Written Anglo-Saxon laws list dry fines and shillings, while this glowing gold ring shows how kings used precious gifts, faith, and honour to bind lawgivers together.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Although it bears King Æthelwulf’s name, we do not know whether the king wore it himself or presented it to a trusted Wessex lord who dropped it near Laverstock.",
        "whyItMatters": "Brings to life how oath-keeping, Christianity, and rank worked together in Anglo-Saxon justice."
      },
      {
        "id": "ks2cp_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Medieval Lead Seal Matrix (“William son of James”)",
        "date": "13th century (c. AD 1200–1300)",
        "lessonLink": "Enquiry 3 · Norman Forest Laws, Sanctuary & Royal Courts",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_crime_and_punishment/museum/museum_03_medieval_lead_seal_matrix.jpg",
        "archive": "Portable Antiquities Scheme / Norfolk County Council (FindID 102434)",
        "mysteryClues": [
          {
            "label": "Shape",
            "value": "Flat grey circular lead disc (34 mm wide) with a broken hanging loop at the top"
          },
          {
            "label": "Centre",
            "value": "Carved three-petalled lily symbol (fleur-de-lis) across a hairline crack"
          },
          {
            "label": "Writing",
            "value": "Latin letters reading backwards around the rim: “+ SIGILL’ WILELMI · FI . IACO”"
          }
        ],
        "mysteryPrompt": "Look closely at the Latin writing around the edge of this little medieval lead disc from Norfolk: every single letter has been carved backwards like a mirror! Why did an Englishman named William son of James carry a backwards-carved disc hung from his belt?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A coded charm buried by medieval poachers inside the New Forest",
            "isMatch": false,
            "note": "Look at the Latin words SIGILL’ WILELMI (‘Seal of William’) and the top suspension loop—this was an everyday legal tool, not a secret woodland charm."
          },
          {
            "id": "b",
            "text": "A wax-seal stamp carved backwards to press legal papers",
            "isMatch": true,
            "note": "Exactly right — when William pressed this lead stamp into soft warm beeswax on a court paper or land promise, the mirror-writing flipped forwards as his official signature."
          },
          {
            "id": "c",
            "text": "A counterfeit silver penny struck by thieves to spend in London markets",
            "isMatch": false,
            "note": "Silver pennies were tiny, thin, and carried the king’s head—this thick 34 mm lead disc had a hanging loop and William’s own name for stamping wax seals."
          }
        ],
        "placard": "In medieval England, most people could not sign their name with a quill pen—so they proved honesty in royal and manor courts using a personal seal. By carving ‘Seal of William son of James’ backwards into lead, the metalworker made sure that pressing the disc into melted wax produced crisp, forward-reading letters and a fleur-de-lis crest. A wax seal showed judges and neighbours that a promise or court record had not been tampered with.",
        "revealHeading": "What Royal Charters Miss",
        "revealsWhatChroniclesMiss": "Grand documents like Magna Carta carry famous royal seals, while this humble lead disc shows how ordinary medieval townsfolk and bailiffs proved who they were on local court records.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "We know the owner’s name from his Latin seal, yet soil in Norfolk cannot tell us whether William sealed tax receipts, court bonds, or family land sales.",
        "whyItMatters": "Reveals how medieval courts and communities checked identity and prevented forgery before modern signatures."
      },
      {
        "id": "ks2cp_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "17th-Century Stoneware “Bellarmine” Witch-Bottle",
        "date": "17th century (c. 1600–1700)",
        "lessonLink": "Enquiry 4 · Tudor Vagrants, High Treason & Witchcraft Trials",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_crime_and_punishment/museum/museum_04_bellarmine_witch_bottle.jpg",
        "archive": "Guildhall Museum / City of London Collection",
        "mysteryClues": [
          {
            "label": "Pottery",
            "value": "Tough brown salt-glazed stoneware jug with speckled “tiger-skin” glaze"
          },
          {
            "label": "Neck",
            "value": "Fierce bearded man’s face pressed in raised clay beneath the narrow rim"
          },
          {
            "label": "Discovery",
            "value": "Often dug up buried upside down under old house fireplaces or doorsteps"
          }
        ],
        "mysteryPrompt": "During the 1500s and 1600s, laws against witchcraft sent fear rippling through towns and villages. Yet archaeologists often find tough stoneware jugs like this one buried upside down beneath old doorsteps and fireplaces—packed with bent pins or tiny felt hearts! Why did families hide them under their floors?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A secret Tudor spice jar used by apothecaries to store costly cinnamon",
            "isMatch": false,
            "note": "Shopkeepers kept spices high on dry shelves where they could scoop them out—not buried upside down beneath stone hearthstones filled with bent pins."
          },
          {
            "id": "b",
            "text": "A hollow stoneware wine flask left behind by medieval highwaymen",
            "isMatch": false,
            "note": "These bearded German-style jugs originally held wine, but burying them upside down under doorsteps with pins inside turned them into folk protection charms."
          },
          {
            "id": "c",
            "text": "A household “witch-bottle” buried to trap bad luck and ward off curses",
            "isMatch": true,
            "note": "Spot on — terrified of invisible harm before modern medicine, ordinary families buried sealed Bellarmine jugs under the threshold believing the bottle would bounce any curse away."
          }
        ],
        "placard": "Made in the Rhineland and imported to Tudor and Stuart London as sturdy wine jugs, these bearded stoneware flasks became known as ‘Bellarmines’. Because their fierce moulded faces looked protective, nervous householders reused them as ‘witch-bottles’. When crops failed or someone fell ill, families packed a jug with pins, sealed the cork, and buried it upside down beneath the hearth—showing how deeply fear of witchcraft shaped daily life.",
        "revealHeading": "What Trial Records Miss",
        "revealsWhatChroniclesMiss": "Court papers record dramatic trials led by witch-hunters like Matthew Hopkins, while buried Bellarmine bottles reveal the quiet superstitions inside ordinary family homes.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A museum bottle on display cannot tell us which frightened household buried it or what sickness or bad harvest drove them to hide it under their floorboards.",
        "whyItMatters": "Helps pupils understand why Tudor and Stuart communities truly believed in magic, fear, and invisible threats."
      },
      {
        "id": "ks2cp_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Georgian Constables’ Crowned Tipstaves",
        "date": "c. 1760–1837 (Georgian Britain)",
        "lessonLink": "Enquiry 5 · Smugglers, Highwaymen & The Bloody Code",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_crime_and_punishment/museum/museum_05_georgian_tipstaves_bedford.jpg",
        "archive": "The Higgins Bedford (Bedford Museum, Bedfordshire)",
        "mysteryClues": [
          {
            "label": "Size",
            "value": "Four short batons small enough to tuck inside a coat pocket"
          },
          {
            "label": "Paintwork",
            "value": "Items 1 and 2 show dark blue wood with red bands and gilded royal initials"
          },
          {
            "label": "Tops",
            "value": "Items 3 and 4 end in hollow brass tubes crowned with sculpted royal crowns"
          }
        ],
        "mysteryPrompt": "During the 1700s and early 1800s—when smugglers and highwaymen roamed dark roads—there were still no modern police uniforms or ID cards. Look at the royal crowns carved or painted onto these four pocket-sized wooden and brass staffs. Why did Georgian constables and Bow Street officers carry them?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A silver-plated telescope used by smugglers watching beaches at night",
            "isMatch": false,
            "note": "Look closely at the sculpted brass crowns and painted royal initials on the shafts—smugglers avoided royal symbols, whereas law officers flashed them as authority."
          },
          {
            "id": "b",
            "text": "A crowned warrant staff proving an officer’s royal power",
            "isMatch": true,
            "note": "Spot on — without uniforms, parish constables and Bow Street Runners pulled out a brass-crowned tipstaff (some even unscrewed to hold paper arrest warrants!) to prove their legal power."
          },
          {
            "id": "c",
            "text": "A heavy wooden gavel knocked by judges at Newgate Prison auctions",
            "isMatch": false,
            "note": "Judges sat behind courtroom benches in wigs and robes; constables carried slim pocket tipstaves outdoors to make arrests on streets and country lanes."
          }
        ],
        "placard": "Before Sir Robert Peel’s uniformed police arrived in 1829, catching highwaymen and smugglers fell to part-time parish constables and London’s Bow Street Runners. Because officers wore ordinary coats, they carried a short ‘tipstaff’ tipped with a painted or brass royal crown. Pulling it from a pocket proved the officer held the King’s lawful authority—and hollow brass tips like numbers 3 and 4 even unscrewed to keep folded arrest warrants dry inside.",
        "revealHeading": "What Highwayman Ballads Miss",
        "revealsWhatChroniclesMiss": "Popular tales glorify dashing robbers on horseback, while these four tipstaves show the modest, pocket-sized authority constables relied on before professional policing began.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Surviving museum tipstaves show an officer’s badge of office, not how often local villagers refused to help a lone constable chasing armed smugglers.",
        "whyItMatters": "Shows the missing bridge between old amateur parish constables and modern uniformed police."
      },
      {
        "id": "ks2cp_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "Alphonse Bertillon’s 1894 Police Measurement & Mugshot Card",
        "date": "11 July 1894",
        "lessonLink": "Enquiry 6 · Peel’s 1829 Bobbies, Victorian Prisons & Forensics",
        "accreditationCue": "Settle the History Detectives’ Debate below or finish a unit quiz",
        "image": "images/ks2_crime_and_punishment/museum/museum_06_bertillon_measurement_card_1894.jpg",
        "archive": "Criminocorpus Museum / Paris Prefecture of Police Archives (Public Domain)",
        "mysteryClues": [
          {
            "label": "Twin Photos",
            "value": "Side-by-side sepia portraits of the inventor himself—side profile and straight ahead"
          },
          {
            "label": "Date Stamp",
            "value": "Handwritten camera notes at the top and white numbers “11.7.94” at the corner"
          },
          {
            "label": "Printed Grid",
            "value": "Boxes along the bottom for forehead, nose, right ear, beard, and hair details"
          }
        ],
        "mysteryPrompt": "Look at these twin photographs from 1894—one from the side and one straight ahead—sitting above tiny printed boxes for measuring a person’s forehead, nose, and right ear! Seven years before Scotland Yard opened its Fingerprint Bureau in 1901, why did detectives invent this two-photo measurement card?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A scientific police card measuring ears and faces to spot repeat offenders",
            "isMatch": true,
            "note": "Brilliant — before fingerprints replaced it in 1901, French pioneer Alphonse Bertillon invented this double mugshot and body-measurement card so detectives could stop suspects using fake names."
          },
          {
            "id": "b",
            "text": "A railway season-ticket photograph issued to Victorian prison guards",
            "isMatch": false,
            "note": "Look at the printed measurement boxes for nose shape and right-ear folds along the bottom—those exact dimensions helped detectives file thousands of suspect records."
          },
          {
            "id": "c",
            "text": "A Victorian family studio portrait framed for Queen Victoria’s Jubilee",
            "isMatch": false,
            "note": "Studio family portraits posed people pleasantly in soft lighting; Bertillon invented strict front-and-side mugshots and measurement tables to catch repeat offenders."
          }
        ],
        "placard": "In growing 19th-century cities, repeat offenders could give a false name and disappear into the crowd. In the 1880s and 1890s, Paris police clerk Alphonse Bertillon solved the problem by inventing ‘Bertillonage’—combining standardised front-and-side mugshots (still used today!) with exact measurements of each person’s head, nose, and right ear. Though Scotland Yard soon switched to faster, even more accurate fingerprints in 1901 and DNA in 1984, Bertillon’s card marks the birth of scientific detective work.",
        "revealHeading": "What Early Crime Stories Miss",
        "revealsWhatChroniclesMiss": "Peel’s 1829 bobbies patrolled streets by sight alone, while this 1894 card shows the exact turning point when policing began using cameras, rulers, and careful science.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This sample card shows Bertillon himself testing the camera setup, not the mistakes clerks made when different officers measured the same ear slightly differently.",
        "whyItMatters": "Connects the whole journey from Roman curse tablets and wax seals to modern forensic science."
      }
    ]
  },
  ks2_victorian_britain: {
    "unitId": "ks2_victorian_britain",
    "title": "Victorian Britain",
    "era": "1837–1901",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: Did Steam Machines Or Ordinary People’s Effort Change Victorian Britain Most?",
      "prompt": "Using these six unseen museum objects instead of official reports and palace catalogues alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "official reports and palace catalogues",
      "claimA": {
        "label": "Claim A · New Inventions, Railways & Shared Rules",
        "text": "Victorian Britain changed fastest through steam railways, shared clock time, power-loom mills, 3D stereoscopes, and nationwide school rules."
      },
      "claimB": {
        "label": "Claim B · Everyday Work, Craft & Family Grit",
        "text": "Ordinary workers, young girls stitching samplers, families coping with harsh relief rules, and servants heating flat irons held daily Victorian life together."
      },
      "synthesis": "Silver railway pocket watches, flying shuttles, and twin-lens stereoscopes prove how dramatically Victorian machines and new timetables reshaped Britain. Yet these six objects show change depended just as deeply on ordinary hands—a ten-year-old girl carefully stitching every letter in 1838, mill workers dodging fast shuttles, and tired families wrapping cloth around iron handles beside coal grates."
    },
    "exhibits": [
      {
        "id": "ks2vic_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Silver Open-Faced Pocket Watch, Chain & Winding Key",
        "date": "Hallmarked Birmingham, 1872",
        "lessonLink": "Enquiry 1 · Young Victoria, Steam Railways & Railway Time",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_victorian_britain/museum/museum_01_silver_pocket_watch_chain.jpg",
        "archive": "Auckland War Memorial Museum Tāmaki Paenga Hira (1967.64, H189)",
        "mysteryClues": [
          {
            "label": "Clock Face",
            "value": "White enamel dial with Roman numerals plus a tiny 60-second sub-dial at the bottom"
          },
          {
            "label": "Silver Chain",
            "value": "Long link chain with a sturdy T-bar made to slip safely through a waistcoat buttonhole"
          },
          {
            "label": "Tiny Brass Key",
            "value": "Small flat-handled metal key clipped to the chain for winding the watch spring"
          }
        ],
        "mysteryPrompt": "Before fast Victorian steam trains, towns like Bristol and London set their clocks ten minutes apart by the sun! Why did railway guards and travellers suddenly depend on key-wound pocket watches with tiny second dials like this?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A pocket watch keeping shared Greenwich Railway Time to stop crashes",
            "isMatch": true,
            "note": "Spot on — fast steam locomotives needed every station and guard on the exact same Greenwich minute so expresses would not collide or miss connections."
          },
          {
            "id": "b",
            "text": "A brass magnetic compass carried by canal barge captains in thick fog",
            "isMatch": false,
            "note": "Look closely at the white enamel face: Roman numerals I to XII and a 60-second sub-dial show this measured exact minutes and seconds, not compass directions."
          },
          {
            "id": "c",
            "text": "A heavy gold medallion awarded to navvies who dug Box Tunnel fastest",
            "isMatch": false,
            "note": "Notice the glass-covered dial, hands, and tiny brass winding key dangling on the chain—this was a working timepiece made in Birmingham, not a prize medal."
          }
        ],
        "placard": "Hallmarked in Birmingham in 1872, this silver open-faced pocket watch hung safely from a waistcoat buttonhole by its T-bar chain, with its brass winding key always close at hand. Before the 1840s Railway Mania, towns set local clocks by midday sun—meaning Bristol ran ten minutes behind London. Once trains thundered across Britain, railway companies enforced standard Greenwich \"Railway Time\" so drivers, guards, and passengers all ran to the exact same second.",
        "revealHeading": "What Royal Posters Miss",
        "revealsWhatChroniclesMiss": "Grand railway paintings show steaming locomotives and arched stations, while a pocket watch with a tiny second dial reveals how steam travel changed people’s sense of every single minute.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This watch was hallmarked in Birmingham in 1872 and later travelled to New Zealand, so we cannot prove which specific British railway line or passenger first carried it.",
        "whyItMatters": "Shows how Victorian steam railways stitched Britain onto one shared national clock."
      },
      {
        "id": "ks2vic_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Lancashire Wooden Flying Shuttle & Spun Cotton Weft",
        "date": "Late 19th century (Victorian Lancashire mill design)",
        "lessonLink": "Enquiry 2 · Chimneys, Cotton Mills & Children Underground",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_victorian_britain/museum/museum_02_lancashire_flying_shuttle.jpg",
        "archive": "Queen Street Mill Textile Museum, Burnley, Lancashire",
        "mysteryClues": [
          {
            "label": "Boat Shape",
            "value": "Smooth polished hardwood block tapered to sharp metal nose cones at both ends"
          },
          {
            "label": "Hidden Spool",
            "value": "Hollow centre slot holding a wooden spool wrapped tightly in spun cotton yarn"
          },
          {
            "label": "Side Eye",
            "value": "Fine white thread feeding out through a tiny side hole across striped woven cloth"
          }
        ],
        "mysteryPrompt": "Imagine standing inside a deafening Lancashire cotton shed where hundreds of steam-driven looms clattered at once. What did this heavy steel-tipped wooden boat do dozens of times every minute?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A smooth wooden wedge hammered into coal seams by Durham pit miners",
            "isMatch": false,
            "note": "Pit wedges split rock underground, whereas this polished boat sits right atop striped cotton cloth with white yarn threading out through its side eye."
          },
          {
            "id": "b",
            "text": "A sharp metal-tipped chisel used by navvies carving railway tunnels",
            "isMatch": false,
            "note": "Look at the hollow middle slot and trailing cotton thread—this belonged in a noisy textile mill, not on a muddy railway cutting."
          },
          {
            "id": "c",
            "text": "A flying shuttle slammed across looms to weave cotton cloth",
            "isMatch": true,
            "note": "Exactly right — steam hammers smacked this steel-tipped wooden shuttle back and forth at dizzying speed, weaving weft yarn across warp threads while child piecers watched for snaps."
          }
        ],
        "placard": "Preserved at Queen Street Mill in Burnley—Lancashire’s historic steam-driven weaving shed—this wooden flying shuttle rests right on freshly woven blue-and-white striped cotton. Inside its hollowed belly sat a wooden pirn wound with cotton thread, which trailed out of the tiny side eye as mechanical hammers whacked the shuttle across the loom dozens of times a minute. If a loose shuttle flew off track, its steel point could badly injure mill workers.",
        "revealHeading": "What Factory Bills Miss",
        "revealsWhatChroniclesMiss": "Parliamentary papers count bales of cotton and hours worked, while holding a heavy metal-tipped shuttle helps us feel why noisy Lancashire mills were so dangerous for tired children.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Queen Street Mill opened in 1894 near the end of Victoria’s reign, though identical wooden flying shuttles pounded inside Lancashire mills throughout the 1840s and 1850s.",
        "whyItMatters": "Brings the speed, noise, and everyday danger of Lancashire’s steam cotton mills vividly to life."
      },
      {
        "id": "ks2vic_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Birmingham Workhouse Three-Pence Copper Token",
        "date": "AD 1813 (Pre-1834 Poor Law Era)",
        "lessonLink": "Enquiry 3 · Workhouses, Ragged Schools & Reformers",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_victorian_britain/museum/museum_03_birmingham_workhouse_token.jpg",
        "archive": "Portable Antiquities Scheme / Cambridgeshire County Council (FindID 853233)",
        "mysteryClues": [
          {
            "label": "Front Scene",
            "value": "Brick building with a tall central clock tower stamped BIRMINGHAM and 1813"
          },
          {
            "label": "Value Stamp",
            "value": "Heavy 72-gram copper coin stamped THREE PENCE below the workhouse gates"
          },
          {
            "label": "Back Promise",
            "value": "Coat of arms reading ONE POUND NOTE / PAYABLE AT THE WORKHOUSE FOR 80 TOKENS"
          }
        ],
        "mysteryPrompt": "Look closely at the building and the words stamped onto this chunky copper coin—it is bigger than a modern two-pound coin! Why did Birmingham’s workhouse overseers mint heavy tokens like this before 1834?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A railway guard’s metal pass opening first-class doors on Midland trains",
            "isMatch": false,
            "note": "Read the bottom and back inscriptions carefully—the coin shows a clock-towered workhouse and promises a one-pound note at the workhouse, twenty-four years before Victoria’s reign."
          },
          {
            "id": "b",
            "text": "An emergency poor-relief token handed out before the 1834 workhouse ban",
            "isMatch": true,
            "note": "Spot on — before the strict 1834 Poor Law abolished cash handouts and forced families indoors, Birmingham’s workhouse gave out chunky 3d copper tokens when small coins were scarce."
          },
          {
            "id": "c",
            "text": "A shiny silver prize awarded to pupils at Lord Shaftesbury’s Ragged Schools",
            "isMatch": false,
            "note": "Ragged Schools started decades later in the 1840s; this weathered 1813 copper token was heavy change worth three pence for poor families to spend on bread."
          }
        ],
        "placard": "Weighing nearly 72 grams and measuring 45 millimetres across, this chunky copper token was minted in 1813 by the Overseers of the Birmingham Workhouse—the very building shown on its front. During a national shortage of small copper coins, local officials paid out workhouse tokens so poor families could still buy bread outside. In 1834, Parliament’s harsh New Poor Law banned outdoor cash handouts like this, forcing desperate families through the bleak brick workhouse gates instead.",
        "revealHeading": "What Gruel Rules Miss",
        "revealsWhatChroniclesMiss": "Workhouse ledgers show how grim life became after 1834, whereas this earlier 1813 token proves poor relief was not always locked behind brick walls—Parliament deliberately chose to toughen the system.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because this coin was later lost in Cambridgeshire soil, we cannot tell which Birmingham family spent it at a baker’s shop or how long it stayed in someone’s pocket.",
        "whyItMatters": "Reveals the dramatic shift from pre-1834 parish cash help to the strict Victorian workhouse."
      },
      {
        "id": "ks2vic_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "Ten-Year-Old Girl’s Hand-Stitched Sampler (1838)",
        "date": "1838",
        "lessonLink": "Enquiry 4 · Inside a Victorian Classroom & 1870 School Act",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_victorian_britain/museum/museum_04_eliza_griffiths_sampler_1838.jpg",
        "archive": "Auckland War Memorial Museum Tāmaki Paenga Hira (1965.78, 809)",
        "mysteryClues": [
          {
            "label": "Top Rows",
            "value": "Neat cross-stitched capital letters A–Z, lowercase letters, and numbers 1 to 25"
          },
          {
            "label": "Stitched Poem",
            "value": "Eight-line verse beginning “Behold the labour of my tender age…”"
          },
          {
            "label": "Signature",
            "value": "Signed at the bottom “Eliza Ann Griffiths Aged 10 years 1838” beside a small deer"
          }
        ],
        "mysteryPrompt": "One year after Queen Victoria became queen, a ten-year-old girl named Eliza Ann Griffiths spent weeks stitching every letter, number, and rhyme onto linen. Why did Victorian teachers make girls stitch a “sampler” like this?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A railway station poster hung outside Euston to teach navvies the alphabet",
            "isMatch": false,
            "note": "Look at the tiny signature at the bottom: a ten-year-old girl stitched this careful linen frame in 1838 to please her parents and teachers, not for a train platform."
          },
          {
            "id": "b",
            "text": "A schoolgirl’s sewn practice cloth for letters, numbers, and tidy stitches",
            "isMatch": true,
            "note": "Brilliant — samplers taught girls their ABCs, numbers 1–25, neat needlework for mending clothes, and strict Victorian rules about obeying parents and elders."
          },
          {
            "id": "c",
            "text": "A rich cotton mill owner’s tablecloth bought at the 1851 Great Exhibition",
            "isMatch": false,
            "note": "Notice the date 1838 and the rows of A–Z letters and numbers 1–25—this was a child’s patient learning piece framed like a school certificate, not a luxury tablecloth."
          }
        ],
        "placard": "Stitched in 1838—when Queen Victoria had reigned for barely a year—this framed linen sampler is signed \"Eliza Ann Griffiths Aged 10 years\". Decades before the 1870 Education Act made school available for every child, girls in fee-paying or charity classrooms spent long afternoons stitching capital and lowercase alphabets, numbers 1 to 25, floral borders, and solemn verses asking parents to forgive \"my little faults\". Even after 1870, sewing stayed compulsory for Victorian girls!",
        "revealHeading": "What Attendance Registers Miss",
        "revealsWhatChroniclesMiss": "School logbooks list cane punishments and chant drills, whereas Eliza’s neat deer motif and faded red letters let us see the patience and quiet pride of a real ten-year-old Victorian pupil.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Because fine linen thread cost money, Eliza’s sampler shows what girls with schooling time learned—not the millions of poor 1838 children still working in fields or mills instead of classrooms.",
        "whyItMatters": "Connects ten-year-old pupils today directly to a real ten-year-old Victorian child’s schoolwork."
      },
      {
        "id": "ks2vic_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Victorian Stereoscope Viewers & Twin-Photo Cards",
        "date": "Mid-to-late 19th century (Popularised 1851)",
        "lessonLink": "Enquiry 5 · Crystal Palace & Dazzling Inventions",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_victorian_britain/museum/museum_05_victorian_stereoscope_cards.jpg",
        "archive": "Schulhistorische Sammlung (School Historical Museum), Bremerhaven",
        "mysteryClues": [
          {
            "label": "Eye Hood",
            "value": "Curved silver-patterned shade shielding two glass lenses on a wooden handle"
          },
          {
            "label": "Wooden Box",
            "value": "Mahogany box viewer beside it with a hinged wooden flap to let daylight onto cards"
          },
          {
            "label": "Double Cards",
            "value": "Fanned cardboard cards each showing TWO nearly identical side-by-side photos"
          }
        ],
        "mysteryPrompt": "After Queen Victoria tried one at the 1851 Crystal Palace Exhibition, hundreds of thousands of families bought wooden viewers like these for their parlours! Why does every card carry TWO almost identical photos side by side?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A 3D picture viewer blending two side-by-side photos into depth",
            "isMatch": true,
            "note": "Spot on — a twin-lens camera took two photos slightly apart just like your left and right eyes; looking through the stereoscope made castles and camels pop into 3D!"
          },
          {
            "id": "b",
            "text": "A school lantern slide projector beaming giant films onto brick walls",
            "isMatch": false,
            "note": "Look at the curved face hood shaped to fit tightly around one person’s eyes and nose—you peered inside this handheld viewer quietly rather than projecting onto a wall."
          },
          {
            "id": "c",
            "text": "A wooden telegraph code reader printing dots and dashes from London",
            "isMatch": false,
            "note": "Notice the fanned cardboard cards showing street towers and travellers—these carried pairs of real photographs, not electric Morse code tapes."
          }
        ],
        "placard": "Visitors at the 1851 Great Exhibition queued in amazement to peer into Sir David Brewster’s lenticular stereoscope—and Queen Victoria loved it so much she ordered viewers for Windsor Castle! Special cameras with two lenses snapped two slightly different angles of the same castle, street, or camel caravan. When you held the cardboard card in the wooden frame and looked through twin magnifying lenses, your brain fused both pictures into a breathtaking three-dimensional scene.",
        "revealHeading": "What Invention Lists Miss",
        "revealsWhatChroniclesMiss": "Textbook timelines celebrate telegraphs and factory engines, while a parlour stereoscope shows how Victorian science also turned photography into magical home entertainment for families.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "These surviving museum viewers come from a German school collection, though identical Brewster box viewers and handheld Holmes stereoscopes flooded Victorian British homes from 1851 onwards.",
        "whyItMatters": "Shows how the 1851 Great Exhibition sparked Britain’s first 3D visual craze."
      },
      {
        "id": "ks2vic_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "Victorian Cast-Iron Box Flat Iron with Cloth Handle",
        "date": "Mid-to-late 19th century",
        "lessonLink": "Enquiry 6 · Rich & Poor Homes, Holidays & Victoria’s Legacy",
        "accreditationCue": "Settle the History Detectives’ Debate below or finish a unit quiz",
        "image": "images/ks2_victorian_britain/museum/museum_06_victorian_box_flat_iron.jpg",
        "archive": "Auckland War Memorial Museum Tāmaki Paenga Hira (650828)",
        "mysteryClues": [
          {
            "label": "Heavy Body",
            "value": "Thick triangular cast-iron base with a hollow space inside instead of an electric cord"
          },
          {
            "label": "Back Trapdoor",
            "value": "Small metal catch swung aside to reveal a thick rectangular metal block inside"
          },
          {
            "label": "Padded Grip",
            "value": "Dark rough woollen cloth stitched tightly around the curved metal handle"
          }
        ],
        "mysteryPrompt": "Whether inside a grand Victorian villa’s basement laundry or a cramped back-to-back cottage, Tuesday ironing was hot, heavy work without electricity. What sat inside that tiny rear trapdoor, and why was dark cloth sewn around the handle?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A railway lamp burning oil behind thick iron doors along dark lines",
            "isMatch": false,
            "note": "Notice the flat triangular pressing base underneath and zero glass lens—this heavy iron slid smoothly across damp cotton shirts, not railway tracks."
          },
          {
            "id": "b",
            "text": "A seaside sand-castle mould carried in wooden buckets to Blackpool pier",
            "isMatch": false,
            "note": "Look at the soot-darkened heavy cast iron and thick stitched cloth wrapping—this tool handled fierce coal-fire heat inside Victorian kitchens, not beach sand."
          },
          {
            "id": "c",
            "text": "A box iron holding a fire-heated metal block with cloth guarding hands",
            "isMatch": true,
            "note": "Exactly right — workers heated two metal bricks on a coal range, slid a glowing-hot brick inside the rear flap, and wrapped thick wool around the handle to stop painful burns."
          }
        ],
        "placard": "Long before electric plugs reached homes, Victorian laundry depended on heavy cast-iron \"box irons\" like this one. Inside its hollow body sat a removable iron brick—often heated directly in the glowing coals of a kitchen range and lifted in with tongs through the hinged rear flap so the iron’s sole stayed clean of soot. Because heat crept right up into the handle, scullery maids in rich villas and mothers in back-to-back courts stitched thick woollen scraps around the grip to save their palms from blisters.",
        "revealHeading": "What Jubilee Parades Miss",
        "revealsWhatChroniclesMiss": "Diamond Jubilee photos show flags and grand carriages in 1897, whereas a soot-worn box iron reminds us that daily housework in both rich and poor Victorian homes still ran on heavy coal-range labour.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This iron bears simple workshop stamps (\"F J\" and \"S\") without a house address, so we cannot tell whether a paid villa maid or a working-class mother stitched the cloth pad onto its handle.",
        "whyItMatters": "Draws rich and poor Victorian homes together through the shared grind of coal-heated daily life."
      }
    ]
  },
  ks2_local_history_detective: {
    "unitId": "ks2_local_history_detective",
    "title": "Local History Detective",
    "era": "Roman Towns to Living Memory",
    "keyStage": "KS2",
    "curatorDebate": {
      "title": "Settle the History Detectives’ Debate: Does Local History Live Mostly in Old Records — Or in Everyday Objects on Our Doorstep?",
      "prompt": "Using these six unseen museum objects instead of old maps and parish books alone, pick one object that supports each claim below—then write your own Museum Label.",
      "writtenRecordsTerm": "old maps and parish books",
      "claimA": {
        "label": "Claim A · Big National Surveys, Companies & Official Decisions",
        "text": "Local streets were shaped from the top down by map-makers, insurance firms, factory masters, and national war graves rules."
      },
      "claimB": {
        "label": "Claim B · Ordinary Local Families, Daily Hazards & Living Memory",
        "text": "Every town’s real story shines through the everyday dangers, wages, faith, and family snapshots left behind by local people."
      },
      "synthesis": "Ramsden’s brass theodolite, the Sun Fire plaque, and a returned wooden battlefield cross prove how big national surveys, fire firms, and war memorials reshaped British towns. Yet a ribbed green chemist bottle, a forge-worker’s copper halfpenny token, and a family’s Box Brownie camera show how local detectives uncover real people’s daily lives right on their own street."
    },
    "exhibits": [
      {
        "id": "ks2lhd_01",
        "tier": 1,
        "lessonIndex": 0,
        "name": "Jesse Ramsden’s Three-Foot Great Theodolite",
        "date": "1791",
        "lessonLink": "Enquiry 1 · Place-Names & Old Ordnance Survey Maps",
        "accreditationCue": "Complete Enquiry 1 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_local_history_detective/museum/museum_01_ramsden_great_theodolite.jpg",
        "archive": "Science Museum, London (Object No. 1876-1203)",
        "mysteryClues": [
          {
            "label": "Wheel",
            "value": "Wide spoked brass circle marked with tiny degree lines and four viewing microscopes"
          },
          {
            "label": "Top",
            "value": "Long brass telescope balanced on sturdy twin supports above a dark wooden base"
          },
          {
            "label": "Weight",
            "value": "Massive 90-kilogram instrument built in London to stand steady on windy hilltops"
          }
        ],
        "mysteryPrompt": "In 1791, British map-makers hauled this heavy brass-and-mahogany machine up church towers and windswept hills across the countryside. What was a team of surveyors doing with its huge brass circle and telescope?",
        "hypotheses": [
          {
            "id": "a",
            "text": "Tracking comets and distant planets for London astronomers",
            "isMatch": false,
            "note": "Good guess because of the brass telescope, yet its giant flat spoked circle was built to sight hilltops horizontally across Britain—not stars overhead."
          },
          {
            "id": "b",
            "text": "Measuring exact angles between hilltops to map Britain",
            "isMatch": true,
            "note": "Spot on — Jesse Ramsden built this Great Theodolite in 1791 for the Board of Ordnance to measure huge triangles across Britain and launch the Ordnance Survey."
          },
          {
            "id": "c",
            "text": "Weighing heavy sacks of grain at a bustling country market",
            "isMatch": false,
            "note": "Look at the brass telescope and four tiny microscopes: this precision instrument read tiny angles in degrees, not pounds of flour or grain."
          }
        ],
        "placard": "Crafted in London by master instrument-maker Jesse Ramsden in 1791, this giant brass three-foot theodolite launched Britain’s Ordnance Survey. Soldiers and surveyors hauled all 90 kilograms of it onto cliff tops, church roofs, and distant hills—including places later marked by stone trig pillars. By measuring exact angles between flares and hilltop beacons miles apart, they drew the first truly accurate maps of our local landscapes.",
        "revealHeading": "What Old Maps Miss",
        "revealsWhatChroniclesMiss": "Printed Ordnance Survey sheets look flat and effortless on paper, while Ramsden’s mighty brass circle reveals the freezing hilltop climbs and careful science behind every street line.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Studying the theodolite in a glass museum case shows how angles were measured, though it cannot reveal the medieval Saxon or Viking origins hidden inside local town names.",
        "whyItMatters": "Shows the real engineering behind the historic Ordnance Survey maps pupils read in Lesson 1."
      },
      {
        "id": "ks2lhd_02",
        "tier": 2,
        "lessonIndex": 1,
        "name": "Cast-Lead Sun Fire Office Insurance Mark",
        "date": "18th century",
        "lessonLink": "Enquiry 2 · Reading Buildings on the High Street",
        "accreditationCue": "Complete Enquiry 2 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_local_history_detective/museum/museum_02_sun_fire_office_mark.jpg",
        "archive": "8 Gilesgate, Hexham, Northumberland (Geograph 7853586)",
        "mysteryClues": [
          {
            "label": "Symbol",
            "value": "Round plaque showing a human face inside sixteen pointed sunbeams"
          },
          {
            "label": "Numbers",
            "value": "Raised digits “184544” cast into a rectangular bar underneath the sun"
          },
          {
            "label": "Setting",
            "value": "Bolted high onto the weathered red-brick front wall of an old British street"
          }
        ],
        "mysteryPrompt": "Look up above the ground-floor windows of old Georgian brick houses and you might spot this sun-faced plaque with the number 184544 bolted to the wall. Why did homeowners screw it onto their brickwork?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A town clock-maker’s sign marking where to buy sundials",
            "isMatch": false,
            "note": "Sundials needed a flat shadow-casting pointer, whereas this cast-lead plaque carried a six-digit customer number high up out of reach."
          },
          {
            "id": "b",
            "text": "A royal badge showing King George III once visited the house",
            "isMatch": false,
            "note": "Notice there is no crown or royal cypher like G.R. or V.R.—the glowing sun emblem and stamped number belonged to a private fire-protection company."
          },
          {
            "id": "c",
            "text": "A fire-insurance mark telling crews to save the house",
            "isMatch": true,
            "note": "Exactly right — before towns had public fire brigades, private Sun Fire Office crews only fought fires on houses displaying their numbered plaque!"
          }
        ],
        "placard": "Before British towns ran public fire brigades in the Victorian era, private insurance companies hired their own firefighters in bright uniforms. Founded in 1710, the Sun Fire Office nailed heavy cast-lead plaques like this one—still clinging to the brick wall at 8 Gilesgate, Hexham—above insured doors. If flames broke out, firefighters checked the sun emblem and policy number 184544 straight away to know this building was covered.",
        "revealHeading": "What Street Names Miss",
        "revealsWhatChroniclesMiss": "Date stones tell you when a high-street building went up, while a weathered Sun Fire plaque exposes the terrifying risk of fire in old timber-and-brick towns.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A single plaque outside one Georgian house proves that owner paid for fire cover, though it cannot tell us what happened inside or whether poorer neighbours next door could afford it.",
        "whyItMatters": "Trains pupils to look above modern shopfronts for hidden Georgian and Victorian clues on real brick walls."
      },
      {
        "id": "ks2lhd_03",
        "tier": 3,
        "lessonIndex": 2,
        "name": "Victorian Ribbed Green-Glass Poison Bottle",
        "date": "19th century",
        "lessonLink": "Enquiry 3 · Voices From Number 12",
        "accreditationCue": "Complete Enquiry 3 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_local_history_detective/museum/museum_03_victorian_green_poison_bottle.jpg",
        "archive": "Wellcome Collection, London (Museum No. A660188/2)",
        "mysteryClues": [
          {
            "label": "Colour",
            "value": "Tall rectangular emerald-green glass bottle with raised vertical letters"
          },
          {
            "label": "Sides",
            "value": "Sharp parallel ridges moulded down the glass from shoulder to base"
          },
          {
            "label": "Label",
            "value": "Faded blue-bordered chemist paper label with neat black fountain-pen ink"
          }
        ],
        "mysteryPrompt": "Victorian town chemists listed in the 1881 census sold cough syrups and dangerous poisons in glass bottles on dark pantry shelves. Why did glassmakers mould sharp vertical ridges down every side of this green bottle?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A ribbed poison bottle felt by touch in the dark",
            "isMatch": true,
            "note": "Spot on — in candlelit Victorian homes, sharp glass ridges warned anyone reaching in the dark that this bottle held dangerous poison, not cough medicine!"
          },
          {
            "id": "b",
            "text": "A decorative green glass vase sold at a country fair",
            "isMatch": false,
            "note": "Look at the narrow cork neck and handwritten chemist’s paper label—local apothecaries and chemists poured measured liquid doses from tall bottles like this."
          },
          {
            "id": "c",
            "text": "A classroom ink bottle refilled daily by local teachers",
            "isMatch": false,
            "note": "Classroom ink bottles were short and wide so they would not tip over on wooden desks; tall ridged green glass was an urgent safety warning."
          }
        ],
        "placard": "Walk down a Victorian terraced street on census night and you would find high-street chemists and apothecaries living just round the corner from Number 12. Before electric light switches, families fetched medicine in dimly lit bedrooms by candlelight—sometimes grabbing the wrong bottle by mistake. From the 1850s onwards, British chemists sold dangerous liquids in brightly coloured green or blue glass with sharp vertical ribs so fingers felt the warning instantly.",
        "revealHeading": "What Census Lists Miss",
        "revealsWhatChroniclesMiss": "A census sheet writes down one word—“Chemist”—next to a street address, while this ridged green bottle brings the real sights, handwriting, and everyday risks of Victorian home life into focus.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This surviving bottle reveals clever Victorian safety design, though without the chemist’s shop ledger we cannot tell which local household actually bought it.",
        "whyItMatters": "Connects vanished Victorian high-street trades in the census to a dramatic, touch-based object pupils can understand immediately."
      },
      {
        "id": "ks2lhd_04",
        "tier": 4,
        "lessonIndex": 3,
        "name": "John Wilkinson Ironmaster Copper Halfpenny Token",
        "date": "1790",
        "lessonLink": "Enquiry 4 · How Our Town Earned Its Living",
        "accreditationCue": "Complete Enquiry 4 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_local_history_detective/museum/museum_04_john_wilkinson_conder_token.jpg",
        "archive": "Wikimedia Commons Open Numismatic Collection (Warwickshire 1790 Halfpenny)",
        "mysteryClues": [
          {
            "label": "Front",
            "value": "Side portrait of a wigged man stamped “IOHN WILKINSON IRON MASTER”"
          },
          {
            "label": "Back",
            "value": "Workshop worker guiding glowing iron under a giant beam tilt-hammer"
          },
          {
            "label": "Date",
            "value": "Heavy copper disc stamped “1790” below the brick furnace arch"
          }
        ],
        "mysteryPrompt": "Normally only the King or Queen’s head appears on British coins! Yet in 1790 a Midlands ironworks boss stamped his own face and a booming factory hammer onto this copper halfpenny—why?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A factory copper token struck to pay local workers",
            "isMatch": true,
            "note": "Exactly right — when the Royal Mint stopped making enough small copper coins, local ironworks, mines, and canal firms minted “Conder tokens” as wages!"
          },
          {
            "id": "b",
            "text": "A gold medal awarded by King George III for railway tracks",
            "isMatch": false,
            "note": "Look at the date 1790 and the metal: this is heavy everyday copper struck decades before steam passenger railways, showing an ironmaster instead of the King."
          },
          {
            "id": "c",
            "text": "A brass weight balanced on scales at a busy butter market",
            "isMatch": false,
            "note": "Market weights carried ounce stamps without a workshop scene; this coin-sized copper halfpenny passed from hand to hand in local bakeries and pubs."
          }
        ],
        "placard": "During the 1790s, Britain’s booming factories, ironworks, and canal towns faced a huge problem: the Royal Mint had stopped striking enough low-value copper pennies and halfpennies to pay weekly wages. Clever industrial bosses—like Midlands ironmaster John Wilkinson—minted their own sturdy copper tokens instead! Workers spent these “Conder tokens” at local shops, proudly advertising the iron forge, watermill, or canal that powered their town.",
        "revealHeading": "What Market Charters Miss",
        "revealsWhatChroniclesMiss": "Old market charters record royal permission to trade, while a factory-made halfpenny proves local industry became so powerful that bosses even minted their town’s pocket money.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "Wilkinson’s crisp 1790 token shows how ironworks paid wages and advertised their giant tilt-hammers, though it cannot show how hard or dangerous an ordinary forge worker’s 12-hour shift felt.",
        "whyItMatters": "Brings industrial towns, wages, and local working pride to life right alongside watermills and canals."
      },
      {
        "id": "ks2lhd_05",
        "tier": 5,
        "lessonIndex": 4,
        "name": "Returned Wooden Battlefield Cross (Durham Light Infantry)",
        "date": "1916–1920s",
        "lessonLink": "Enquiry 5 · Names Carved in Stone",
        "accreditationCue": "Complete Enquiry 5 Quick Recall (60%+) or Quiz",
        "image": "images/ks2_local_history_detective/museum/museum_05_durham_battlefield_wooden_cross.jpg",
        "archive": "Durham Cathedral, County Durham (Wikimedia Commons CC0)",
        "mysteryClues": [
          {
            "label": "Material",
            "value": "Tall weathered grey oak cross bearing carved lettering from November 1916"
          },
          {
            "label": "Inscription",
            "value": "Honours soldiers of “THE DURHAM LIGHT INFANTRY” at the Butte de Warlencourt"
          },
          {
            "label": "Setting",
            "value": "Stands inside an English cathedral surrounded by bright red poppy wreaths"
          }
        ],
        "mysteryPrompt": "Unlike stone war memorials carved in British village greens, this weathered wooden cross originally stood in the mud of France in 1916. How did it end up standing inside an English cathedral?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A wooden cross carved locally in 1968 for a heritage trail",
            "isMatch": false,
            "note": "Look at the deeply weathered oak planks and early First World War carving naming November 1916—this cross stood outdoors on the Somme battlefield first."
          },
          {
            "id": "b",
            "text": "A railway sleeper reused by Victorian stone-masons in Durham",
            "isMatch": false,
            "note": "Read the carved regimental badge at the top and the 1916 battle date—this was a soldier’s memorial marker, never a piece of Victorian railway track."
          },
          {
            "id": "c",
            "text": "A battlefield cross brought home when stone headstones arrived",
            "isMatch": true,
            "note": "Spot on — when Sir Fabian Ware’s commission replaced temporary wooden markers with equal Portland stone headstones, many wooden crosses came home to UK churches."
          }
        ],
        "placard": "During the First World War, fellow soldiers erected simple wooden crosses like this one on the battlefields of France and Belgium to mark where local friends had fallen. After the war, Sir Fabian Ware’s Commonwealth War Graves Commission replaced rotting wooden markers with permanent, equal white Portland stone headstones. Rather than burn the old wooden crosses, many were shipped back to British parish churches and cathedrals—like this Durham Light Infantry cross from 1916—so local families could remember them at home.",
        "revealHeading": "What Stone Lists Miss",
        "revealsWhatChroniclesMiss": "Town stone memorials show neat alphabetical lists carved after peace returned, while a weathered battlefield cross carries the raw link between overseas trenches and one home county.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "This regimental cross commemorates three whole Durham battalions together, so a local detective still needs the parish roll of honour or CWGC database to trace one individual soldier’s home street.",
        "whyItMatters": "Links Sir Fabian Ware’s equal white headstones directly to real wooden battlefield markers preserved inside British churches."
      },
      {
        "id": "ks2lhd_06",
        "tier": 6,
        "lessonIndex": 5,
        "isSynthesisExhibit": true,
        "name": "Early Kodak Box Brownie Snapshot Camera",
        "date": "c. 1920s–1930s",
        "lessonLink": "Enquiry 6 · Living Memory & Saving Local Heritage",
        "accreditationCue": "Complete Enquiry 6 Quick Recall (60%+) or finish a unit quiz",
        "image": "images/ks2_local_history_detective/museum/museum_06_kodak_box_brownie_camera.jpg",
        "archive": "Wikimedia Commons Material Culture Archive (CC0 Public Domain)",
        "mysteryClues": [
          {
            "label": "Body",
            "value": "Sturdy black pebbled-leatherette box with a top carry strap and simple round lens"
          },
          {
            "label": "Windows",
            "value": "Two tiny glass peep-squares on the front corner and a silver side winding key"
          },
          {
            "label": "Design",
            "value": "Zero screens, batteries, or buttons—built to be cheap enough for ordinary families"
          }
        ],
        "mysteryPrompt": "Long before smartphones fitted inside pockets, ordinary British families carried this simple black leatherette box to street parties, parks, and high-street parades. Why is this small box a hero of living-memory local history?",
        "hypotheses": [
          {
            "id": "a",
            "text": "A portable voice recorder built for oral history interviews",
            "isMatch": false,
            "note": "Look at the central glass lens and corner viewfinders—this box captured light onto roll film, whereas cassette and digital recorders captured voices."
          },
          {
            "id": "b",
            "text": "A simple family box camera that captured street-level memory",
            "isMatch": true,
            "note": "Exactly right — affordable Box Brownies let everyday neighbours snap corner shops, Coronation parties, and changing high streets that official photographers ignored!"
          },
          {
            "id": "c",
            "text": "A surveyor’s magic lantern box for projecting OS maps at school",
            "isMatch": false,
            "note": "Magic lanterns needed hot lamps and glass slides; this palm-sized box took outdoor family snapshots with a single click of its shutter lever."
          }
        ],
        "placard": "Before the Kodak Box Brownie appeared in 1900 and swept British homes through the 1920s to the 1950s, photography belonged mostly to rich studio professionals. Costing just a few shillings, this simple cardboard-and-leatherette box let grandparents, shopkeepers, and even schoolchildren snap ordinary street scenes—vanished grocers’ windows, milk floats, VE Day bunting, and playground games. Together with oral history recordings and Blue Plaques, family Brownie snapshots turn living memory into permanent local heritage.",
        "revealHeading": "What Official Books Miss",
        "revealsWhatChroniclesMiss": "Town council minutes rarely mention corner-shop posters, childhood bikes, or street-party bunting—a Box Brownie snapshot saves everyday living memory before streets change forever.",
        "limitHeading": "What This Object Can’t Prove",
        "evidenceLimit": "A camera explains how ordinary citizens took local photographs, yet without someone’s spoken memory or a pencilled date on the back, a detective still has to ask who is in the picture.",
        "whyItMatters": "Ties the whole detective toolkit together: from 1791 surveyors to 20th-century families saving the story of their own doorstep."
      }
    ]
  }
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
