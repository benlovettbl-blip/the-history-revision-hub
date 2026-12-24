/**
 * Museum V2 — Curated Unit Sidecar: `american_west` (All 6 Exhibits)
 * HistoryStep (historystep.co.uk)
 */

export const AMERICAN_WEST_CURATED = {
  aw_01: {
    id: 'aw_01',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1868,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'archive',
    tone: 'standard',
    scale: '27 cm × 21 cm · printed land-office certificate',
    alt: 'Black-and-white printed Homestead Certificate No. 1 from the Land Office at Brownville, Nebraska, dated January 20, 1868, naming Daniel Freeman as owner of 160 acres under the May 20, 1862 Act.',
    hook: 'America’s very first 160-acre Homestead patent—turning Plains grassland into titled farms.',
    journeySummary: 'Brownville, Nebraska · U.S. National Archives',
    location: { place: 'Brownville, Nebraska', coords: [-95.656, 40.397] },
    hideLabelPrompt:
      'Find the bold figure “160 acres” and the two dates printed six years apart: May 1862 and January 1868. What had to happen between those two dates before Washington handed over this deed?',
    wallLabel:
      'Issued at Brownville, Nebraska on 20 January 1868, Certificate No. 1 completed Daniel Freeman’s claim filed under the Homestead Act of 1862. For a small filing fee and five years of farming, settlers gained legal title to 160 acres—yet Washington’s “public domain” paper erased the Indigenous nations who had stewarded those grasslands for generations.',
    chapters: [
      {
        heading: 'Paper That Drew New Borders',
        body:
          'Notice the exact grid language—“Section 26, Township 4 North, Range 5 East.” Federal surveyors carved curved river valleys into straight rectangular boxes, turning shared hunting grounds into private deeds that railroads and speculators could also buy and sell.',
      },
      {
        heading: 'Why Five Years Proved So Hard',
        body:
          'Freeman waited six years—not five—to receive his deed after serving in the Union Army. Many Plains homesteaders lasted far less time, beaten by prairie fires, grasshoppers, wood shortages, and crushing dry summers before 160 acres could sustain a family.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'american_west',
        lessonIndex: 4,
        title: 'American West · KT 2.1: Railroads, Homestead Act & Farming Solutions',
      },
    ],
    connected: [
      {
        id: 'aw_04',
        reason: 'Pair the 160-acre deed with the 1874 barbed wire patent that fenced it in',
      },
      {
        id: 'aw_02',
        reason: 'Contrast fenced farm grids with open-range cattle branding irons',
      },
    ],
  },

  aw_02: {
    id: 'aw_02',
    wing: 'Trade & Money',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1872,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'c. 90 cm long · hand-forged wrought-iron rods',
    alt: 'Close-up photograph of three rusted wrought-iron cattle branding irons shaped like decorative letters K, C, and K mounted on long steel handles.',
    hook: 'Red-hot iron initials that turned wandering Texas longhorns into registered wealth.',
    journeySummary: 'Texas Plains · Smithsonian NMAH',
    location: { place: 'Abilene, Kansas', coords: [-97.214, 38.917] },
    hideLabelPrompt:
      'Study the thick curved iron letters forged onto the end of these long rods. Before fences crossed the Plains, how did rival ranchers prove which calf belonged to which outfit?',
    wallLabel:
      'Heated over open prairie campfires until glowing cherry-red, hand-forged irons like these scorched permanent ownership marks onto cattle hides. On the unfenced open range spanning Texas to Kansas cow towns, recorded brands prevented disputes at spring roundups—yet couldn’t stop powerful cattle barons from accusing smaller homesteaders of rustling.',
    chapters: [
      {
        heading: 'Vaquero Roots of the Cattle Kingdom',
        body:
          'Long before Hollywood cowboys arrived, Mexican vaqueros perfected branding, lariats, and roundups across Texas. Anglo-American and Black cowboys adopted those exact tools to drive millions of longhorns north to Abilene’s railroad stockyards.',
      },
      {
        heading: 'When Irons Sparked Range Wars',
        body:
          'As ranches multiplied, unbranded stray calves (“mavericks”) became flashpoints. Big outfits banded together to claim them automatically, fueling violent clashes between rich barons and smaller ranchers in places like Wyoming’s Johnson County.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'american_west',
        lessonIndex: 6,
        title: 'American West · KT 2.3: Cow Towns, Railroad Trade & Law',
      },
    ],
    connected: [
      {
        id: 'aw_04',
        reason: 'See how Joseph Glidden’s barbed wire ended open-range branding drives',
      },
    ],
  },

  aw_03: {
    id: 'aw_03',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1875,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '20 cm × 30 cm · ink and pencil on ruled account-book paper',
    alt: 'Cheyenne ledger drawing by Howling Wolf on ruled paper showing mounted warriors in green, red, and yellow riding under rifle fire from soldiers on the left, labelled Howling Wolf with a wolf glyph and Sand Creek caption.',
    hook: 'A Cheyenne survivor’s eyewitness account drawn on lined US Army ledger paper.',
    journeySummary: 'Sand Creek, Colorado · Oberlin College',
    location: { place: 'Sand Creek, Colorado', coords: [-102.517, 38.563] },
    hideLabelPrompt:
      'Notice the faint blue horizontal lines running behind the horses and the tiny wolf sketch beside the artist’s name. Why does this painting appear on ruled office paper instead of buffalo hide?',
    wallLabel:
      'Drawn in 1874–75 by Southern Cheyenne warrior and survivor Howling Wolf, this ledger sheet records the 29 November 1864 Sand Creek Massacre. Cut off from buffalo hides during imprisonment at Fort Marion, Indigenous artists repurposed US soldiers’ lined account books—turning colonisers’ stationery into lasting testimony that contradicted official military reports.',
    chapters: [
      {
        heading: 'Two Voices in One Picture',
        body:
          'Howling Wolf drew his personal name-glyph—a howling wolf linked to his head—above Cheyenne fighters charging past red-streaked militia volleys. Unlike newspapers praising Colonel Chivington, ledger art preserves Indigenous bravery, terror, and memory directly.',
      },
      {
        heading: 'How Ledger Art Became Resistance',
        body:
          'Across the 1870s, Plains prisoners and diplomats used ink pencils on ruled pages to keep clan histories alive. What army clerks threw away as scrap paper survived in museums as vital primary evidence.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'american_west',
        lessonIndex: 7,
        title: 'American West · KT 2.4: Plains Wars & Changing Indigenous Lives',
      },
    ],
    connected: [
      {
        id: 'aw_06',
        reason: 'Compare Howling Wolf’s Cheyenne ledger sheet with Red Horse’s Lakota account of Little Bighorn',
      },
    ],
  },

  aw_04: {
    id: 'aw_04',
    wing: 'Trade & Money',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1874,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'archive',
    tone: 'standard',
    scale: '48 cm × 32 cm · official US Patent Office lithograph',
    alt: 'Yellowed patent drawing sheet for J. F. Glidden Wire-Fences No. 157,124, patented November 24, 1874, showing two fence posts strung with twisted double-strand barbed wire and enlarged knot diagrams signed by witnesses.',
    hook: 'The simple twisted-wire patent that sliced the open Plains into private pastures.',
    journeySummary: 'DeKalb, Illinois · U.S. National Archives',
    location: { place: 'DeKalb, Illinois', coords: [-88.75, 41.929] },
    hideLabelPrompt:
      'Zoom toward the enlarged sketch on the right showing one sharp wire loop locked between two twisted strands. Why did that tiny twist solve the biggest problem facing treeless Plains farms?',
    wallLabel:
      'Patented on 24 November 1874 by Illinois farmer Joseph Glidden, Patent No. 157,124 solved the Plains timber shortage cheaply and permanently. Twisting a second iron strand tightly around each sharp barb locked the spikes in place so cattle couldn’t push through—protecting homesteaders’ wheat while ending open-range drives and blocking Indigenous migration routes.',
    chapters: [
      {
        heading: 'No Trees? Build With Steel',
        body:
          'Split-rail wooden fences cost fortunes on the treeless Great Plains. Mass-produced Glidden wire travelled west by boxcar in heavy coils, letting a single farmer fence 160 acres in days instead of years.',
      },
      {
        heading: 'The Wire That Ended Two Ways of Life',
        body:
          'Cowboys hated “the Devil’s Rope” because fences tore hides and cut cattle off from winter water. For Lakota and Cheyenne communities, barbed wire physically sealed reservation lines drawn earlier on Washington treaties.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'american_west',
        lessonIndex: 8,
        title: 'American West · KT 3.1: Farming Technology, 1886–87 Winter & Exodusters',
      },
    ],
    connected: [
      {
        id: 'aw_01',
        reason: 'Connect Glidden’s wire directly to the 160-acre Homestead deeds it protected',
      },
      {
        id: 'aw_02',
        reason: 'See why cheap barbed wire made open-range branding drives obsolete',
      },
    ],
  },

  aw_05: {
    id: 'aw_05',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1880,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '5 cm × 8 cm · palm-sized sheet-iron ferrotype',
    alt: 'Scratched and dented black-and-white ferrotype tintype photograph of a young man, Billy the Kid, in a tilted hat, bandana, cardigan vest, and cartridge belt holding a lever-action rifle.',
    hook: 'The lone surviving photograph of Billy the Kid—reversed by a cheap frontier camera.',
    journeySummary: 'Fort Sumner, New Mexico · Denver Public Library',
    location: { place: 'Fort Sumner, New Mexico', coords: [-104.245, 34.471] },
    hideLabelPrompt:
      'Spot the brass rifle receiver held in his right hand and the cartridge belt buckled around his waist. Why did newspapers mistakenly call Billy the Kid a left-handed killer after seeing this tiny metal plate?',
    wallLabel:
      'Captured outside a saloon in New Mexico around 1880, this battered iron portrait is the only authenticated image of Henry McCarty—widely remembered as the outlaw Billy the Kid. Early metal-plate photography flipped left and right automatically, mistakenly making his weapon and gunbelt appear reversed and fuelling decades of exaggerated folklore.',
    chapters: [
      {
        heading: 'How a 25-Cent Photo Created a Legend',
        body:
          'Travelling photographers developed tintypes on dark lacquered iron in under ten minutes—making them affordable for drifters, miners, and ranch hands. That single mirror-flipped plate turned a poor teenage outlaw from the Lincoln County War into an immortal Wild West celebrity.',
      },
      {
        heading: 'Myth vs Frontier Reality',
        body:
          'Dime novels painted the West as endless lone gunfights. In reality, Billy’s short life erupted out of corrupt local politics, rival cattle merchants, and weak federal sheriffs stretching thin across vast desert territories.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'american_west',
        lessonIndex: 9,
        title: 'American West · KT 3.2: Sheriffs, Billy the Kid & Johnson County War',
      },
    ],
    connected: [
      {
        id: 'aw_02',
        reason: 'Link outlaw folklore to real cattle-baron rivalries across the Southwest',
      },
    ],
  },

  aw_06: {
    id: 'aw_06',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1881,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '62 cm × 44 cm · coloured pencil and ink on manila paper',
    alt: 'Drawing by Miniconjou Lakota artist Red Horse showing dense rows of crescent hoofprints on the left page and three horizontal scenes of mounted Indigenous warriors pursuing uniformed US cavalrymen on the right.',
    hook: 'Red Horse’s sweeping Lakota panorama of the Battle of the Little Bighorn—drawn five years later.',
    journeySummary: 'Cheyenne River Agency · Smithsonian NAA',
    location: { place: 'Greasy Grass / Little Bighorn, Montana', coords: [-107.428, 45.571] },
    hideLabelPrompt:
      'Look across the entire left half of this drawing covered in hundreds of curved C-shapes. Why did Miniconjou artist Red Horse spend half his page charting tracks instead of just drawing soldiers?',
    wallLabel:
      'In 1881, Miniconjou Lakota leader Red Horse drew forty-one numbered sheets recalling the Battle of the Greasy Grass (Little Bighorn, June 1876). Rows of horseshoe prints chart the scale of the US Seventh Cavalry’s approach toward sacred Pahá Sápa / Black Hills country, while mounted warriors ride fast across the right—preserving an eyewitness Indigenous verdict on Custer’s defeat.',
    chapters: [
      {
        heading: 'Reading Tracks Like a Map',
        body:
          'On Plains ledger sheets, horse tracks tell exact troop movement, numbers, and speed. Every crescent mark shows an iron-shod US cavalry mount advancing into a far larger Lakota, Dakota, and Cheyenne camp.',
      },
      {
        heading: 'Victory Followed by Loss',
        body:
          'Although Custer’s detachment was wiped out in 1876, Washington rushed thousands more troops west. Within fifteen years, forced treaties, barbed wire, and buffalo slaughter pushed most Plains nations onto shrinking reservations—showing why one famous battle didn’t reverse the wider conquest.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'american_west',
        lessonIndex: 11,
        title: 'American West · KT 3.4: Buffalo Extermination, Reservations & Dawes Act',
      },
    ],
    connected: [
      {
        id: 'aw_03',
        reason: 'Pair Red Horse’s Little Bighorn account with Howling Wolf’s Sand Creek ledger art',
      },
      {
        id: 'aw_01',
        reason: 'Contrast Indigenous land stewardship with rectangular Homestead land deeds',
      },
    ],
  },
};
