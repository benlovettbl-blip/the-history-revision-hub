/**
 * Museum V2 — Curated Pilot Wing Sidecar (Wave 0: 10 Verified Objects)
 * HistoryStep (historystep.co.uk)
 *
 * Wrapper-safe layer over `unit_relics.js`:
 *  - Leaves existing V1 collections completely untouched.
 *  - Provides bespoke two-speed gallery prose, human-scale tags, verified provenance-only
 *    journeys, real maritime waypoints, multi-KS lesson bridges, and KS2 safeguarding.
 */

import {
  ALL_PILOT_UNIT_IDS,
  UNIT_RELIC_COLLECTIONS,
  getUnitRelicCollection,
  isMuseumExcludedUnit,
} from '../unit_relics.js';
import {
  resolveMuseumInstitution,
  getInstitutionVisitUrl,
  isFreeEntryInstitution,
  isUkInstitution,
  isVisitableUkInstitution,
} from '../museum_institutions.js';

function buildInstitutionMeta(inst) {
  return {
    institutionId: inst?.id || '',
    institutionName: inst?.name || '',
    institutionLocation: inst?.location || '',
    visitUrl: getInstitutionVisitUrl(inst),
    isUkMuseum: isUkInstitution(inst),
    isUkFreeMuseum: Boolean(isUkInstitution(inst) && isFreeEntryInstitution(inst)),
    isVisitableUkMuseum: isVisitableUkInstitution(inst),
  };
}
import { isKs1UnitId } from '../../utils/ks1_mode.js';
import { isKs2UnitId } from '../../utils/ks2_mode.js';
import { ALL_UNIT_CURATED } from './units/index.js';
import { KS1_MUSEUM_CURATED, KS1_MUSEUM_UNIT_IDS, getKs1MuseumUnitMeta } from './units/ks1_museum.js';
import { THE_SHOAH_COLLECTION_META, THE_SHOAH_CURATED } from './units/the_shoah.js';
import { MUSEUM_V2_AUDIO_CLOSE_LOOK_IDS } from './audio_close_look_ids.js';

let audioCloseLooksCache = null;
let audioCloseLooksPromise = null;

export function getMuseumV2AudioCloseLookSync(exhibitId) {
  if (!audioCloseLooksCache || !exhibitId) return null;
  return audioCloseLooksCache[String(exhibitId).trim()] || null;
}

export async function loadMuseumV2AudioCloseLook(exhibitId) {
  const cleanId = String(exhibitId || '').trim();
  if (!cleanId) return null;
  if (!MUSEUM_V2_AUDIO_CLOSE_LOOK_IDS.has(cleanId)) return null;
  if (audioCloseLooksCache) return audioCloseLooksCache[cleanId] || null;
  if (!audioCloseLooksPromise) {
    audioCloseLooksPromise = import('./audio_close_looks.js')
      .then((m) => {
        audioCloseLooksCache = m.MUSEUM_V2_AUDIO_CLOSE_LOOKS || {};
        return audioCloseLooksCache;
      })
      .catch((err) => {
        audioCloseLooksPromise = null;
        console.warn('[MuseumV2] Failed to load audio close-looks:', err);
        return {};
      });
  }
  const map = await audioCloseLooksPromise;
  return map[cleanId] || null;
}
import {
  getBridgedLessonsForExhibit,
  getCrossBoardMuseumBridge,
} from './cross_board_bridges.js';

export const MUSEUM_V2_WINGS = [
  'Trade & Money',
  'Empire & Craft',
  'Science & Health',
  'Everyday Life',
  'Power & Protest',
];

export const MUSEUM_V2_ERAS = [
  { key: 'medieval', label: 'Ancient & Medieval', range: 'Before 1500' },
  { key: 'early_modern', label: 'Early Modern', range: '1500 – 1800' },
  { key: 'modern', label: 'Modern World', range: '1800 – Present' },
];

export const MUSEUM_V2_CURATED = {
  mwc_02: {
    id: 'mwc_02',
    wing: 'Trade & Money',
    era: 'medieval',
    eraLabel: 'Ancient & Medieval',
    sortYear: 984,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '28 mm wide · roughly the size of a £2 coin',
    alt: 'Circular hammered silver Samanid dirham coin showing dense rings of angular Kufic Arabic calligraphy and a small rim crack.',
    hook: 'Central Asian silver minted in Bukhara and excavated by archaeologists in Nishapur.',
    journeySummary: '2 verified stops · Bukhara to Nishapur',
    location: { place: 'Bukhara, Uzbekistan', coords: [64.4286, 39.7747] },
    hideLabelPrompt:
      'Look closely: there is no king’s face anywhere on this coin—only concentric rings of sharp angular script. Who issued it, and why did traders across Eurasia trust its silver?',
    wallLabel:
      'Look at the tiny crack near the lower edge and the tight rings of angular Kufic Arabic script. Minted in Bukhara in 983–984 CE, this wafer-thin silver dirham carries no ruler’s face—only prayers and the mint’s name guaranteeing pure silver. Excavated at Nishapur in Iran, coins from this same Samanid mint travelled as far north as Viking Sweden.',
    chapters: [
      {
        heading: 'Why There Is No Ruler’s Face on This Coin',
        body:
          'Unlike Roman or English coins stamped with a monarch’s profile, Islamic Samanid coins relied on dense calligraphy. Naming the caliph, the emir, the mint city of Bukhara, and the exact Hijri year (374 AH) turned plain silver into trusted international currency.',
      },
      {
        heading: 'How Coins Like This Reached Viking Pockets',
        body:
          'While this specific coin was excavated at Nishapur in eastern Iran, caravans carried hundreds of thousands of identical Bukhara dirhams north to Volga Bulgar river markets. Over 400,000 Samanid coins have been found in hoards across Russia, Gotland, and northern England.',
      },
    ],
    journey: {
      title: 'Verified Provenance Journey',
      subtitle:
        'Only stops documented for this exact Met coin—wider Viking trade networks are explored in Go Deeper.',
      stops: [
        {
          label: '1. Bukhara Mint',
          place: 'Bukhara, Uzbekistan',
          coords: [64.4286, 39.7747],
          date: '983–984 CE',
          note: 'Struck at the Samanid royal mint (374 AH) using silver mined in Central Asia.',
        },
        {
          label: '2. Nishapur Excavation',
          place: 'Nishapur, Iran',
          coords: [58.7958, 36.2133],
          date: '1930s Met Expedition',
          note: 'Uncovered by archaeologists during the Metropolitan Museum’s Nishapur excavations; assigned to The Met in New York through the 1939 division of finds.',
        },
      ],
      branches: [],
    },
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'medieval_world_connected',
        lessonIndex: 1,
        title: 'Medieval World Connected · Highways of Silk, Silver & Ideas',
      },
    ],
    connected: [
      { id: 'mwc_01', reason: 'How Cairo market inspectors checked silver and gold alongside Bukhara coins' },
      { id: 'mwc_06', reason: 'Pair Central Asian silver trade coin with Indian Ocean cowrie small change' },
      { id: 'med_eng_01', reason: 'Compare Bukhara silver with England’s cut silver halfpenny' },
      { id: 'fbe_01', reason: 'Compare medieval silver trade with 18th-century Indian textile trade' },
    ],
  },

  med_eng_01: {
    id: 'med_eng_01',
    wing: 'Everyday Life',
    era: 'medieval',
    eraLabel: 'Ancient & Medieval',
    sortYear: 1044,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '18 mm wide · smaller than a 5p coin',
    alt: 'Two sides of a deliberately halved silver Anglo-Saxon penny of Edward the Confessor photographed beside a millimetre scale.',
    hook: 'One silver penny snipped straight down the middle to buy bread or ale.',
    journeySummary: 'Norwich mint · Suffolk PAS find',
    location: { place: 'Norwich & Suffolk, England', coords: [1.12, 52.42] },
    hideLabelPrompt:
      'Look at the millimetre ruler along the bottom—this silver fragment is barely 18 mm wide. Why did someone take metal shears and slice right through King Edward’s face?',
    wallLabel:
      'Beside the millimetre scale, a razor-straight shear cut slices cleanly through King Edward the Confessor’s crowned profile. Before small copper coins existed in England, a whole silver penny bought too much for a loaf of bread or a cup of ale—so everyday traders snipped pennies in half along the reverse cross.',
    chapters: [
      {
        heading: 'Why Someone Took Shears to a King’s Face',
        body:
          'Notice the neat cross arm visible on the right-hand reverse photo. Royal moneyers stamped a long or voided cross on the back of silver pennies partly so shopkeepers could cut them cleanly into halfpennies or farthings without short-changing customers.',
      },
      {
        heading: 'What Survives in Suffolk Ploughsoil',
        body:
          'Struck in Norwich by a moneyer named Godwine twenty years before 1066, this halfpenny lay in a Suffolk field for nearly a millennium. Recorded by metal-detectorists through the Portable Antiquities Scheme, it proves England’s cash economy reached ordinary villages.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'medieval_england',
        lessonIndex: 0,
        title: 'Medieval Realms · 1066 & The Battle of Hastings',
      },
    ],
    connected: [
      { id: 'mwc_02', reason: 'Compare English village change with Central Asian trade silver' },
      { id: 'aor_06', reason: 'Another British coin physically altered by ordinary people' },
    ],
  },

  fbe_01: {
    id: 'fbe_01',
    wing: 'Empire & Craft',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1750,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '3.2 m tall · taller than a classroom doorway',
    alt: 'Full-length painted cotton palampore hanging showing a crimson flowering Tree of Life rising from red stylised rocks with floral borders.',
    hook: 'Three continents painted onto one washable cotton cloth.',
    journeySummary: '2 origins · Global sea route',
    location: { place: 'Coromandel Coast, India', coords: [80.2707, 13.0827] },
    hideLabelPrompt:
      'Look at the central flowering tree, the jagged Chinese-style rocks at its roots, and the four European urns in the corners. Why would a single textile made in South India blend artistic styles from three parts of the world?',
    wallLabel:
      'A crimson Tree of Life bursts from red stylised rocks into pink roses, indigo leaves, and four corner floral urns. Hand-painted and resist-dyed on India’s Coromandel Coast, washable cotton chintzes like this dazzled European buyers—who could not replicate permanent bright dyes on cotton and sailed East India fleets straight to Indian ports.',
    chapters: [
      {
        heading: 'Three Continents Painted Onto One Cloth',
        body:
          'European merchants shipped paper pattern books east to Indian workshops, asking artisans to blend English rose motifs with Persian paradise-tree symmetry and Chinese-style rock mounds. Coromandel painters translated those hybrid designs into glowing cotton hangings.',
      },
      {
        heading: 'The Secret Chemistry of Permanent Red & Indigo',
        body:
          'European dyes washed out of cotton quickly. South Indian masters spent weeks treating cloth with buffalo milk, myrobalan, beeswax resist, and plant mordants—locking madder reds and deep indigo blues permanently into the cotton fibres.',
      },
      {
        heading: 'Why British Wool Merchants Tried to Ban It',
        body:
          'So many British households hung Indian chintz in bedrooms and wore painted calicoes that English wool and silk weavers rioted in London. Parliament passed the Calico Acts (1700 and 1721) banning imports—pushing British inventors to mechanise cotton spinning at home.',
      },
    ],
    journey: {
      title: 'Designs & Finished Cloth Across Three Continents',
      subtitle:
        'Typical 18th-century ocean sea lanes via the Cape of Good Hope (exact ship unrecorded). Dashed lines show typical maritime routes, never overland travel.',
      mainCallout: {
        text: 'Typical sea route: Finished cloth → Europe & NY',
        coords: [-38, 46],
      },
      mainWaypoints: [
        [
          [80.2707, 13.0827],
          [66, -6],
          [48, -26],
          [18.4241, -33.9249],
        ],
        [
          [18.4241, -33.9249],
          [0, -18],
          [-19, 4],
          [-20, 28],
          [-11, 45],
          [1.2, 51.5],
        ],
        [
          [1.2, 51.5],
          [-35, 49],
          [-73.9632, 40.7794],
        ],
      ],
      stops: [
        {
          label: '1. Coromandel Workshops',
          place: 'Coromandel Coast, India',
          coords: [80.2707, 13.0827],
          date: 'c. 1730–1760',
          note: 'Hand-spun cotton woven, wax-resisted, and mordant-dyed in madder red and indigo.',
        },
        {
          label: '2. Cape Sea Lane',
          place: 'Off Cape of Good Hope',
          coords: [18.4241, -33.9249],
          date: 'Typical Ocean Route',
          note: 'Before the 1869 Suez Canal, all East India ships sailed around southern Africa (exact vessel unrecorded).',
        },
        {
          label: '3. European Market (Approx.)',
          place: 'Western Europe (Britain / Netherlands)',
          coords: [1.2, 51.5],
          date: '18th century',
          uncertainty: 'approximate',
          note: 'Sold to wealthy European households (specific first owner unrecorded; shown as an approximate region halo).',
        },
        {
          label: '4. The Met (Today)',
          place: 'New York, USA',
          coords: [-73.9632, 40.7794],
          date: '1917–Present',
          note: 'Acquired by the Metropolitan Museum of Art as a masterpiece of global textile trade.',
        },
      ],
      branches: [
        {
          id: 'origin-b',
          label: 'Designs Sent In · European Pattern Drawings',
          place: 'Amsterdam / London',
          date: 'Sent East by Sea',
          callout: {
            text: 'Designs sent in: European pattern books → India (sea lane)',
            coords: [-22, -8],
          },
          note: 'European buyers shipped botanical pattern engravings south through the Atlantic trade winds to Indian ports so artisans blended English roses with Indian dye mastery.',
          waypoints: [
            [4.9041, 52.3676],
            [-10, 44],
            [-21, 22],
            [-24, -8],
            [-11, -31],
            [18.4241, -33.9249],
            [56, -24],
            [75, -2],
            [80.2707, 13.0827],
          ],
          coords: [
            [4.9041, 52.3676],
            [18.4241, -33.9249],
            [80.2707, 13.0827],
          ],
        },
      ],
    },
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'first_british_empire',
        lessonIndex: 0,
        title: 'First British Empire · East India Company & Mughal Bengal',
      },
    ],
    connected: [
      { id: 'fbe_03', reason: 'Contrast Indian artisanal chintz with West Indian slave-grown sugar wealth' },
      { id: 'mwc_05', reason: 'Another luxury object blending local workshop mastery with European buyer patterns' },
      { id: 'was_06', reason: 'Another global craft & science import reshaped for British homes' },
    ],
  },

  was_06: {
    id: 'was_06',
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1888,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '58 cm tall · knee-high stoneware kitchen jar',
    alt: 'Tall glazed stoneware Pasteur-Chamberland water filter cylinder with white relief plaque reading PASTEUR (CHAMBERLAND) FILTER and 147 HOUNDSDITCH LONDON.',
    hook: 'Pasteur’s French lab science turned into a Victorian kitchen water jar.',
    journeySummary: '2 stops · Paris to London',
    location: { place: 'Paris, France', coords: [2.3522, 48.8566] },
    hideLabelPrompt:
      'Look at the white ceramic nameplate across this tall glazed jar: “PASTEUR (CHAMBERLAND) FILTER · 147 HOUNDSDITCH, LONDON”. Why did Victorian households buy a stone jar stamped with a French scientist’s name?',
    wallLabel:
      'A raised white ceramic plaque reads “PASTEUR (CHAMBERLAND) FILTER” and “147 HOUNDSDITCH LONDON” beneath a royal coat of arms. Inside this tall stoneware cylinder sat an unglazed porcelain candle whose microscopic pores trapped invisible cholera and typhoid bacteria—turning French Germ Theory straight into safe household drinking water.',
    chapters: [
      {
        heading: 'How Porcelain Pores Trapped Invisible Germs',
        body:
          'Older Victorian charcoal or sand filters only caught visible mud and grit, letting deadly bacteria slip straight through. In 1884, Charles Chamberland in Louis Pasteur’s Paris laboratory discovered that unglazed bisque porcelain blocked bacteria completely while letting clean water drip into the lower reservoir.',
      },
      {
        heading: 'From Paris Lab to Victorian Kitchens',
        body:
          'London importer J. Defries & Sons sold Pasteur–Chamberland filters across Britain for homes, hospitals, and army barracks. Within a decade of Pasteur’s Germ Theory breakthroughs, microbiology had moved off laboratory benches and onto kitchen sideboards.',
      },
    ],
    journey: {
      title: 'Journey Through Time',
      subtitle: 'How a French bacteriology breakthrough became a British household appliance.',
      stops: [
        {
          label: '1. Pasteur’s Lab',
          place: 'Paris, France',
          coords: [2.3458, 48.8422],
          date: '1884',
          note: 'Charles Chamberland invents the porcelain candle filter inside Louis Pasteur’s Paris laboratory.',
        },
        {
          label: '2. Houndsditch Showroom',
          place: 'Houndsditch, London',
          coords: [-0.0775, 51.5142],
          date: '1885–1895',
          note: 'Cased in British glazed stoneware, sold nationwide by J. Defries & Sons at 147 Houndsditch, and preserved today at London’s Wellcome Collection.',
        },
      ],
      branches: [],
    },
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'water_and_sanitation',
        lessonIndex: 4,
        title: 'Water & Sanitation · John Snow, Germ Theory & 1875 Act',
      },
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'edexcel_medicine',
        lessonIndex: 10,
        title: 'Medicine in Britain · KT3.1: Pasteur’s Germ Theory',
      },
    ],
    connected: [
      { id: 'was_05', reason: 'Precision brass microscopes first proved the germs trapped inside porcelain water filters' },
      { id: 'was_04', reason: 'Explains why leaking backyard cesspools poisoned shallow drinking water pumps' },
      { id: 'was_03', reason: 'Compare 1665 scented pomanders for miasma with 1880s porcelain water filtration' },
    ],
  },

  aor_06: {
    id: 'aor_06',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1913,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '30 mm wide · larger than a modern 2p coin',
    alt: 'Bronze British Edward VII penny deeply countermarked with steel-punched capital letters reading VOTES FOR WOMEN across the monarch portrait.',
    hook: 'Suffragette steel punches hammered straight across the King’s copper face.',
    journeySummary: 'Single site · London',
    location: { place: 'London, England', coords: [-0.1269, 51.5194] },
    hideLabelPrompt:
      'Look at the letters punched deep into King Edward VII’s ear and neck—notice how “V” and “W” barely squeeze onto the rim. Why did campaigners stamp pennies instead of printing flyers?',
    wallLabel:
      'Bold steel-punched letters reading “OTES / FOR / OMEN” cut straight across King Edward VII’s bronze profile, while “V” and “W” squeeze tightly onto the outer rim. Around 1913, suffragette campaigners hammered protest slogans onto ordinary pocket change—turning everyday bus fares and bread coins into unstoppable moving billboards.',
    chapters: [
      {
        heading: 'Why Defacing Small Change Beat Smashing Windows',
        body:
          'Posters could be torn down and newspapers ignored the campaign, yet nobody threw away a spending penny. Every time a stamped coin passed from a tram conductor to a baker to a factory worker, the message travelled silently across Britain.',
      },
      {
        heading: 'Why the Mint Could Not Pull Them All Back',
        body:
          'Although defacing coins technically broke the Coinage Act, tracing who hammered a penny in circulation was impossible. Banks quietly tolerated them, and only around a dozen genuine surviving examples are known in museum collections today.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'age_of_revolutions',
        lessonIndex: 5,
        title: 'Age of Revolutions · Militancy, Martyrdom & Backlash (1909–1914)',
      },
    ],
    connected: [
      { id: 'uscr_02', reason: 'Compare British suffrage protest with the Montgomery Bus Boycott' },
      { id: 'med_eng_01', reason: 'Compare suffragette coin-stamping with medieval coin-cutting' },
    ],
  },

  iww2_02: {
    id: 'iww2_02',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1941,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: true,
    institutionType: 'museum',
    tone: 'standard',
    scale: '26 cm long · handheld wooden street clacker',
    alt: 'Black-and-white 1941 photograph showing a Civil Defence warden’s shiny gas-proof gauntlet holding a slatted wooden gas-warning rattle upright.',
    hook: 'A gloved warden’s wooden clacker poised for a poison gas raid that never came.',
    journeySummary: 'Single site · Britain',
    location: { place: 'London, Britain', coords: [-0.1086, 51.4958] },
    hideLabelPrompt:
      'Look at the glossy rubber gauntlet holding a slatted wooden clacker upright. Why would civil defence wardens carry a noisy football-style rattle during the Blitz?',
    wallLabel:
      'A heavy gas-proof rubber gauntlet grips a slatted wooden rattle photographed for the Ministry of Information in 1941. Air Raid Precautions wardens were ordered to swing these loud clackers across city streets the instant poison gas bombs fell—warning families to pull on their gas masks before sirens could sound.',
    chapters: [
      {
        heading: 'Why Britain Expected Poison Gas in 1939',
        body:
          'Memories of First World War mustard gas, alongside 1930s newsreels of Italian chemical attacks in Abyssinia and bombing in Spain, convinced British planners that war would begin with gas raids on London. Thirty-eight million civilian gas masks were issued before fighting even started.',
      },
      {
        heading: 'An Object Preserved in a Wartime Photograph',
        body:
          'Notice that this exhibit is a 1941 official publicity photograph rather than a museum shelf shot—showing exactly how the rattle was gripped inside anti-gas gloves. Because poison gas was never dropped on British cities, rattles stayed quiet while high explosives and fire-bombs fell instead.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'interwar_ww2',
        lessonIndex: 2,
        title: 'Interwar & WWII · 1940 Survival, Battle of Britain & The Blitz',
      },
    ],
    connected: [
      { id: 'ks2ww2_03', reason: 'Compare gas-raid fears with real Blitz roof-fire defences' },
      { id: 'aor_06', reason: 'Another compact street-level British object built to reach crowds fast' },
    ],
  },

  ks2ww2_03: {
    id: 'ks2ww2_03',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1941,
    keyStage: 'KS2',
    lightBackdrop: false,
    isDocumentaryPhoto: true,
    institutionType: 'museum',
    tone: 'standard',
    scale: '75 cm tall · stands inside a household water bucket',
    alt: 'Black-and-white 1941 factory photograph of four British women war workers in patterned dresses and leather gloves assembling stirrup pumps and coiled hoses.',
    hook: 'Women war workers coiling 30-foot fire hoses to save Blitz streets.',
    journeySummary: 'Single site · Britain',
    location: { place: 'British War Factory (1941)', coords: [-1.8904, 52.4862] },
    hideLabelPrompt:
      'Look at the four women in thick leather gloves fitting coiled hoses onto tall T-shaped metal handles. How did a simple hand pump inside a household water bucket save whole streets?',
    wallLabel:
      'Four women in print dresses and thick leather gloves coil heavy rubber hoses along a factory workbench in 1941. Each tall metal T-handle stood inside an ordinary bucket of water—letting three neighbours team up to spray blazing Blitz fire-bombs before fire engines could arrive.',
    chapters: [
      {
        heading: 'How Three Neighbours Fought Roof Fires',
        body:
          'Enemy bombers dropped thousands of small fire-bombs designed to set attics alight faster than fire brigades could drive down rubble-blocked streets. Street Fire Watchers worked in threes: one held the pump in a bucket, one pumped up and down, and one crawled forward with the nozzle.',
      },
      {
        heading: 'Why Women Built Them',
        body:
          'With millions of men serving in the armed forces, women stepped onto factory production lines across Britain—building everything from aircraft parts to life-saving stirrup pumps.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_ww2',
        lessonIndex: 7,
        title: 'KS2 World War II · Enquiry 8: Women at War',
      },
    ],
    connected: [
      { id: 'ks2ww2_04', reason: 'Another Home Front story of ordinary families pulling together' },
    ],
  },

  ks2ww2_04: {
    id: 'ks2ww2_04',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1943,
    keyStage: 'KS2',
    lightBackdrop: false,
    isDocumentaryPhoto: true,
    institutionType: 'museum',
    tone: 'standard',
    scale: '32 cm tall · sits easily in a child’s arms',
    alt: 'Black-and-white December 1943 photograph of a handmade stuffed cloth mother elephant wearing a patterned apron dress and holding a tiny baby elephant on a chair.',
    hook: 'Leftover dress cloth stitched into a mother-and-baby elephant for Christmas 1943.',
    journeySummary: 'Single site · London',
    location: { place: 'London, England (Dec 1943)', coords: [-0.1419, 51.5014] },
    hideLabelPrompt:
      'Look at the patterned floral apron skirt on this stuffed elephant perched on a chair. Why were parents stitching toys from scrap cloth in December 1943?',
    wallLabel:
      'A stitched grey cloth mother elephant sits on a chair in a bright floral apron, cradling a tiny baby elephant against her chest. Photographed in London in December 1943, this handmade toy shows how families turned old dress scraps into Christmas presents when shop shelves stood bare.',
    chapters: [
      {
        heading: 'Why Toy Shops Were Almost Empty',
        body:
          'By 1943, metal, wood, and cloth factories had switched to making uniforms, parachutes, and military supplies, while clothes were strictly rationed with coupons. New shop-bought toys were nearly impossible to find.',
      },
      {
        heading: 'Old Curtains Turned Into Christmas Magic',
        body:
          'Under the government’s “Make-Do and Mend” campaign, parents, grandparents, and women’s clubs unpicked worn jumpers, old curtains, and spare buttons—turning household scraps into treasured stockings gifts.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_ww2',
        lessonIndex: 6,
        title: 'KS2 World War II · Enquiry 7: Rationing & Make-Do and Mend',
      },
    ],
    connected: [
      { id: 'ks2ww2_03', reason: 'Compare wartime home recycling with Blitz street teamwork' },
    ],
  },

  iww2_06: {
    id: 'iww2_06',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1945,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'solemn',
    scale: '3.5 cm dial · worn on a civilian’s wrist',
    alt: 'Scorched leather-strapped wristwatch displayed inside a clear museum case with its rusted dial hands stopped permanently at 8:15.',
    hook: 'Tarnished hands frozen at the exact second the atomic bomb detonated.',
    journeySummary: 'Single site · Hiroshima',
    location: { place: 'Hiroshima, Japan', coords: [132.4521, 34.3916] },
    hideLabelPrompt: '',
    wallLabel:
      'Inside its quiet glass showcase, a scorched leather-strapped wristwatch holds its rusted hands permanently at 8:15. Worn on a civilian’s wrist on the morning of 6 August 1945, the mechanism froze at the exact instant the first atomic bomb detonated above Hiroshima.',
    chapters: [
      {
        heading: 'Frozen at the Exact Second of Detonation',
        body:
          'At 8:15 am, tens of thousands of residents were walking to work, boarding streetcars, or clearing firebreaks across Hiroshima. The intense heat and blast wave stopped dozens of watches and clocks across the city simultaneously.',
      },
      {
        heading: 'What Official Diplomatic Files Never Capture',
        body:
          'Military briefings and Potsdam summit telegrams debate strategy and global power in abstract numbers. A single scarred watch brings the human reality of 6 August 1945 down to one ordinary morning interrupted forever.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'interwar_ww2',
        lessonIndex: 5,
        title: 'Interwar & WWII · Pacific War, Hiroshima & 1945 Aftermath',
      },
    ],
    connected: [],
  },

  uscr_02: {
    id: 'uscr_02',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1955,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '9.1 m long · full-size 36-seat city bus',
    alt: 'Restored yellow and green 1948 General Motors city bus No. 2857 bearing a CLEVELAND AVE destination sign inside The Henry Ford Museum.',
    hook: 'A 1948 GM coach, a Cleveland Ave sign—and 381 days of empty seats.',
    journeySummary: '4 stops · 2,900 km',
    location: { place: 'Montgomery, Alabama', coords: [-86.3077, 32.3792] },
    hideLabelPrompt:
      'Look at the bright green-and-yellow paint, the CLEVELAND AVE blind, and the advert reading “WHY FIGHT TRAFFIC? GO BY BUS”. Where was this coach built, and how did it end up rusting in an Alabama field for thirty years?',
    wallLabel:
      'Gleaming yellow and green beneath museum spotlights, coach 2857 still carries its CLEVELAND AVE blind and side slogan: “WHY FIGHT TRAFFIC? GO BY BUS”. On 1 December 1955, Rosa Parks sat calmly in row five of this very aisle—refusing the driver’s order to give up her seat and igniting the 381-day Montgomery Bus Boycott.',
    chapters: [
      {
        heading: 'Row 5, Right Behind the Sign',
        body:
          'A widespread myth claims Rosa Parks sat in the whites-only front rows. In reality, she took the first row of the unreserved middle section—legally open to Black riders until the front filled up. When driver James Blake moved the “Colored” sign back, she refused to stand.',
      },
      {
        heading: '381 Days of Empty Seats',
        body:
          'Within hours of Parks’s arrest, Jo Ann Robinson and the Women’s Political Council printed 52,000 leaflets overnight. Black residents—who made up over 70% of bus passengers—walked in winter rain or rode 300 volunteer church carpool cars until the Supreme Court outlawed segregated buses.',
      },
      {
        heading: 'Thirty Years Rusting in an Alabama Field',
        body:
          'Nobody in 1955 realised coach 2857 would become a national relic. Sold off in the 1970s, it sat in an Alabama field as a storage shed for decades until the Henry Ford Museum bought it at auction in 2001 and verified its chassis serial number.',
      },
    ],
    journey: {
      title: 'Journey Through Time',
      subtitle: 'From a Michigan factory floor to Montgomery’s boycott streets and back north to Dearborn.',
      stops: [
        {
          label: '1. Pontiac Factory',
          place: 'Pontiac, Michigan',
          coords: [-83.291, 42.6389],
          date: '1948',
          note: 'Built at General Motors Truck & Coach Division as model TDH-3610 and shipped south.',
        },
        {
          label: '2. Montgomery Route',
          place: 'Montgomery, Alabama',
          coords: [-86.3077, 32.3792],
          date: '1 Dec 1955',
          note: 'Driven along the Cleveland Avenue line where Rosa Parks’s arrest triggered the 381-day boycott.',
        },
        {
          label: '3. Alabama Tool Shed',
          place: 'Rural Montgomery County, AL',
          coords: [-86.18, 32.22],
          date: '1970s–2001',
          note: 'Retired from service and preserved accidentally as a farm tool shed for nearly thirty years.',
        },
        {
          label: '4. Henry Ford (Today)',
          place: 'Dearborn, Michigan',
          coords: [-83.2337, 42.3036],
          date: '2001–Present',
          note: 'Authenticated by serial number, restored to 1955 livery, and displayed at The Henry Ford.',
        },
      ],
      branches: [],
    },
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'us_civil_rights',
        lessonIndex: 1,
        title: 'US Civil Rights · Enquiry 2: Montgomery & Little Rock Nine',
      },
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'usa',
        lessonIndex: 2,
        title: 'The USA, 1954–75 · KT 1.3: Montgomery Bus Boycott',
      },
    ],
    connected: [
      { id: 'uscr_03', reason: 'From segregated city buses in Montgomery to student sit-ins in Greensboro' },
      { id: 'uscr_06', reason: 'Bristol campaigners directly borrowed the Montgomery Bus Boycott playbook in 1963' },
      { id: 'aor_06', reason: 'Another everyday item turned into a moving protest across a city' },
    ],
  },
  ...ALL_UNIT_CURATED,
};

function inferFallbackWing(unitId, text = '') {
  const hay = `${unitId} ${text}`.toLowerCase();
  if (/medicine|water|sanitation|cholera|pasteur|vaccine|surgery|hospital/.test(hay)) return 'Science & Health';
  if (/empire|india|slave|abolition|trade|australia|colonial/.test(hay)) return 'Empire & Craft';
  if (/coin|banknote|dirham|token|currency|tally|weight/.test(hay)) return 'Trade & Money';
  if (/protest|vote|strike|boycott|ballot|war|rattle|army|king|treaty/.test(hay)) return 'Power & Protest';
  return 'Everyday Life';
}

function inferSortYear(dateStr = '', eraStr = '') {
  const raw = String(dateStr || '');
  const bce = raw.match(/(\d{1,4})\s*(?:BCE|BC)/i);
  if (bce) return -Math.abs(parseInt(bce[1], 10));
  const m = raw.match(/\b(\d{3,4})\b/);
  if (m) return parseInt(m[1], 10);
  const eraM = String(eraStr || '').match(/\b(\d{3,4})\b/);
  return eraM ? parseInt(eraM[1], 10) : 1850;
}

function inferEraKey(sortYear) {
  if (sortYear < 1500) return { era: 'medieval', eraLabel: 'Ancient & Medieval' };
  if (sortYear <= 1800) return { era: 'early_modern', eraLabel: 'Early Modern' };
  return { era: 'modern', eraLabel: 'Modern World' };
}

function extractFirstSentence(text = '') {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const abbrevRe = /^(?:Dr|Mr|Mrs|Ms|St|Prof|Gen|Col|Rev|Sgt|Capt|Lt|Jr|Sr|c|ca|v|vs|No|Fig|Inc|Co|Ltd|e\.g|i\.e|U\.S|U\.K|[A-Z])$/i;
  const endRe = /([.!?])(?=\s+(?:["'“‘(]*[A-Z0-9])|$)/g;
  let match;
  while ((match = endRe.exec(clean)) !== null) {
    const idx = match.index;
    if (match[1] === '.') {
      const before = clean.slice(0, idx);
      const tokenMatch = before.match(/([A-Za-z.]+)$/);
      const token = tokenMatch ? tokenMatch[1] : '';
      if (abbrevRe.test(token)) continue;
    }
    return clean.slice(0, idx + 1).trim();
  }
  return clean;
}

function buildFallbackExhibit(ex, col) {
  const sortYear = inferSortYear(ex.date, col.era);
  const { era, eraLabel } = inferEraKey(sortYear);
  const wing = inferFallbackWing(col.unitId, `${ex.name} ${ex.placard}`);
  const inst = resolveMuseumInstitution(ex.archive, ex.museumId);
  const isDb = /portable antiquities|wikimedia|archive/i.test(ex.archive || '') && !inst;
  const chapters = [];
  if (ex.revealsWhatChroniclesMiss) {
    chapters.push({
      heading: ex.revealHeading || 'Closer Historical Context',
      body: ex.revealsWhatChroniclesMiss,
    });
  }
  if (ex.whyItMatters) {
    chapters.push({
      heading: 'Why This Object Survived',
      body: ex.whyItMatters,
    });
  }
  const lessons =
    typeof ex.lessonIndex === 'number' && ex.lessonIndex >= 0
      ? [
          {
            badge: String(col.keyStage || 'KS3').split(' ')[0],
            isGcse: String(col.keyStage || '').toUpperCase().includes('GCSE'),
            unitId: col.unitId,
            lessonIndex: ex.lessonIndex,
            title: `${col.title} · ${ex.lessonLink || `Lesson ${ex.lessonIndex + 1}`}`,
          },
        ]
      : [];

  return {
    id: ex.id,
    isCuratedV2: false,
    unitId: col.unitId,
    unitTitle: col.title,
    keyStage: String(col.keyStage || '').toUpperCase().includes('KS2')
      ? 'KS2'
      : String(col.keyStage || '').toUpperCase().includes('GCSE')
        ? 'GCSE'
        : 'KS3',
    title: ex.name,
    date: ex.date,
    sortYear,
    era,
    eraLabel,
    wing,
    image: ex.image.startsWith('/') ? ex.image : `/${ex.image}`,
    alt: ex.name,
    archiveName: ex.archive,
    archiveUrl: inst?.url || '',
    ...buildInstitutionMeta(inst),
    institutionType: isDb ? 'database' : 'museum',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: '',
    hook: extractFirstSentence(ex.placard || ''),
    wallLabel: ex.placard || '',
    chapters,
    location: null,
    journey: null,
    journeySummary: 'Unit Collection',
    lessons,
    connected: [],
    hideLabelPrompt: ex.mysteryPrompt || '',
  };
}

export function getMuseumV2UnitMeta(unitId) {
  const clean = String(unitId || '').trim();
  if (!clean) return null;
  if (clean === 'the_shoah') {
    return {
      ...THE_SHOAH_COLLECTION_META,
      exhibits: Object.values(THE_SHOAH_CURATED),
    };
  }
  if (isKs1UnitId(clean)) {
    return getKs1MuseumUnitMeta(clean);
  }
  return getUnitRelicCollection(clean) || null;
}

export function getAllMuseumV2UnitIds({ ks1Only = false, ks2Only = false } = {}) {
  if (ks1Only) {
    return KS1_MUSEUM_UNIT_IDS.slice();
  }
  const base = ALL_PILOT_UNIT_IDS.filter((uid) => !isMuseumExcludedUnit(uid) && (!ks2Only || isKs2UnitId(uid)));
  if (!ks2Only && !base.includes('the_shoah')) {
    base.push('the_shoah');
  }
  if (!ks2Only) {
    for (const ks1Id of KS1_MUSEUM_UNIT_IDS) {
      if (!base.includes(ks1Id)) base.push(ks1Id);
    }
  }
  return base;
}

export function getMuseumV2Exhibits({ unitId = 'ALL', ks1Only = false, ks2Only = false } = {}) {
  const cleanUnit = String(unitId || 'ALL').trim() || 'ALL';
  if (ks1Only && cleanUnit !== 'ALL' && !isKs1UnitId(cleanUnit)) {
    return [];
  }
  if (ks2Only && cleanUnit !== 'ALL' && !isKs2UnitId(cleanUnit)) {
    return [];
  }
  if (cleanUnit !== 'ALL' && isMuseumExcludedUnit(cleanUnit) && (cleanUnit !== 'the_shoah' || ks2Only || ks1Only)) {
    return [];
  }

  if (cleanUnit !== 'ALL' && !ks1Only && !ks2Only) {
    const bridge = getCrossBoardMuseumBridge(cleanUnit);
    if (bridge && Array.isArray(bridge.exhibits)) {
      const canonicalById = new Map(
        getMuseumV2Exhibits({ unitId: 'ALL', ks1Only: false, ks2Only: false }).map((ex) => [ex.id, ex]),
      );
      const bridgedOut = [];
      for (const slot of bridge.exhibits) {
        const base = canonicalById.get(slot.exhibitId);
        if (!base) continue;
        const primaryBridgeLesson = {
          badge: bridge.badge,
          isGcse: true,
          unitId: bridge.unitId,
          lessonIndex: slot.lessonIndex,
          title: `${bridge.title.split(':')[0].split(',')[0].trim()} · ${slot.lessonLink}`,
        };
        const dedupedLessons = [
          primaryBridgeLesson,
          ...(base.lessons || []).filter(
            (l) => !(l.unitId === primaryBridgeLesson.unitId && l.lessonIndex === primaryBridgeLesson.lessonIndex),
          ),
        ];
        bridgedOut.push({
          ...base,
          unitId: bridge.unitId,
          unitTitle: bridge.title,
          keyStage: bridge.keyStage,
          lessons: dedupedLessons,
          sourceUnitId: base.unitId,
        });
      }
      return bridgedOut;
    }
  }

  const allIds = getAllMuseumV2UnitIds({ ks1Only, ks2Only });
  const unitIds =
    cleanUnit !== 'ALL' && allIds.includes(cleanUnit)
      ? [cleanUnit]
      : allIds;

  const out = [];
  for (const uid of unitIds) {
    if (ks1Only && !isKs1UnitId(uid)) continue;
    if (!ks1Only && ks2Only && !isKs2UnitId(uid)) continue;
    if (isKs1UnitId(uid)) {
      const ks1Items = Object.values(KS1_MUSEUM_CURATED).filter((x) => x.unitId === uid);
      for (const rawKs1 of ks1Items) {
        const inst = resolveMuseumInstitution(rawKs1.archiveName, rawKs1.museumId);
        const filteredLessons = (rawKs1.lessons || []).filter((l) => isKs1UnitId(l.unitId));
        const filteredConnected = (rawKs1.connected || []).filter((c) => {
          const target = KS1_MUSEUM_CURATED[c.id];
          return Boolean(target && target.keyStage === 'KS1' && target.tone !== 'solemn');
        });
        out.push({
          ...rawKs1,
          archiveUrl: rawKs1.archiveUrl || inst?.url || '',
          ...buildInstitutionMeta(inst),
          isCuratedV2: true,
          lessons: filteredLessons,
          connected: filteredConnected,
          hasStoryTour: MUSEUM_V2_AUDIO_CLOSE_LOOK_IDS.has(rawKs1.id),
          storyTour: getMuseumV2AudioCloseLookSync(rawKs1.id),
        });
      }
      continue;
    }
    if (uid === 'the_shoah') {
      for (const rawShoah of Object.values(THE_SHOAH_CURATED)) {
        const inst = resolveMuseumInstitution(rawShoah.archiveName, rawShoah.museumId);
        out.push({
          ...rawShoah,
          archiveUrl: rawShoah.archiveUrl || inst?.url || '',
          ...buildInstitutionMeta(inst),
          isCuratedV2: true,
          tone: 'solemn',
          hideLabelPrompt: '',
          connected: [],
          hasStoryTour: MUSEUM_V2_AUDIO_CLOSE_LOOK_IDS.has(rawShoah.id),
          storyTour: getMuseumV2AudioCloseLookSync(rawShoah.id),
        });
      }
      continue;
    }
    const col = getUnitRelicCollection(uid);
    if (!col || !Array.isArray(col.exhibits)) continue;

    for (const rawEx of col.exhibits) {
      const curated = MUSEUM_V2_CURATED[rawEx.id];
      if (!curated) {
        out.push(buildFallbackExhibit(rawEx, col));
        continue;
      }

      const inst = resolveMuseumInstitution(rawEx.archive, rawEx.museumId);
      const isSolemn = curated.tone === 'solemn';
      const baseLessons = (curated.lessons || []).filter((l) =>
        ks2Only ? isKs2UnitId(l.unitId) : true,
      );
      const bridgedLessons = ks2Only ? [] : getBridgedLessonsForExhibit(rawEx.id);
      const filteredLessons = [...baseLessons];
      for (const bl of bridgedLessons) {
        if (!filteredLessons.some((l) => l.unitId === bl.unitId && l.lessonIndex === bl.lessonIndex)) {
          filteredLessons.push(bl);
        }
      }
      const filteredConnected = isSolemn
        ? []
        : (curated.connected || []).filter((c) => {
            const target = MUSEUM_V2_CURATED[c.id];
            if (!target || target.tone === 'solemn') return false;
            if (ks2Only && target.keyStage !== 'KS2') return false;
            return true;
          });

      out.push({
        ...curated,
        isCuratedV2: true,
        unitId: col.unitId,
        unitTitle: col.title,
        title: rawEx.name,
        date: rawEx.date,
        image: rawEx.image.startsWith('/') ? rawEx.image : `/${rawEx.image}`,
        archiveName: rawEx.archive,
        archiveUrl: inst?.url || '',
        ...buildInstitutionMeta(inst),
        lessons: filteredLessons,
        connected: filteredConnected,
        hasStoryTour: MUSEUM_V2_AUDIO_CLOSE_LOOK_IDS.has(rawEx.id),
        storyTour: getMuseumV2AudioCloseLookSync(rawEx.id),
      });
    }
  }
  return out;
}

export function getMuseumV2ExhibitById(exhibitId, { ks1Only = false, ks2Only = false, unitId = '' } = {}) {
  const clean = String(exhibitId || '').trim();
  if (!clean) return null;
  const scopedUnit = String(unitId || '').trim();
  if (scopedUnit && scopedUnit !== 'ALL' && !ks1Only && !ks2Only && getCrossBoardMuseumBridge(scopedUnit)) {
    const scoped = getMuseumV2Exhibits({ unitId: scopedUnit, ks1Only: false, ks2Only: false });
    const hit = scoped.find((x) => x.id === clean);
    if (hit) return hit;
  }
  const all = getMuseumV2Exhibits({ unitId: 'ALL', ks1Only, ks2Only });
  return all.find((x) => x.id === clean) || null;
}
