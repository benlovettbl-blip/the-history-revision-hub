/**
 * Museum V2 — Curated Unit Sidecar: `australia` (6 Exhibits)
 * Key Stage 3: Australia, Colonisation & First Nations Resistance (1768–Present)
 */

export const AUSTRALIA_CURATED = {
  aus_01: {
    id: 'aus_01',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1890,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Approx. 20 cm long · roughly the span of an adult hand',
    alt: 'Horizontal carved brown hardwood Aboriginal message stick with deep incised diagonal cuts, an angled chevron, a three-pronged fork, short dashes, and white accession number 1985.2.300 near the right tip.',
    hook: 'Notched hardwood carried as a diplomatic passport across First Nations borders long before paper.',
    journeySummary: 'Canberra · National Museum of Australia',
    location: { place: 'National Museum of Australia, Canberra', coords: [149.1211, -35.2931] },
    hideLabelPrompt:
      'Trace the crisp geometric notches, angled bars, and three-pronged fork carved into this polished hardwood strip. Why did Aboriginal envoys carry wooden carvings like this across neighbouring clan borders?',
    wallLabel:
      'Deep incised diagonal cuts, an angled chevron, and a three-pronged fork run along the grain of this smoothed hardwood strip, marked “1985.2.300” at its right tip. Across Aboriginal Australia, envoys carried carved message sticks as recognised passports granting safe travel across neighbouring Country—directly refuting British claims that the continent held no law.',
    chapters: [
      {
        heading: 'How Wood and Spoken Law Worked Together',
        body:
          'Message sticks were never silent letters read on their own. An appointed messenger carried the carved timber across distinct language borders to verify authority, signal peaceful intent, and prompt exact spoken invitations to trade gatherings, ceremonies, funerals, or legal negotiations.',
      },
      {
        heading: 'Challenging the 1770 Myth of Terra Nullius',
        body:
          'When Captain James Cook claimed eastern Australia for Britain in 1770, British officials later justified dispossession by claiming Indigenous nations had no laws or borders. Message sticks—and Dharawal oral accounts of runners warning Kamay of the Endeavour’s arrival—prove organised continental diplomacy already existed.',
      },
      {
        heading: 'What a Museum Accession Number Leaves Silent',
        body:
          'Entered into Canberra’s national collection in 1985, this stick lacks a surviving record of the exact Country where it was carved or the spoken message its envoy delivered. Without the living custodian’s voice, outsiders can see the carving’s geometry but cannot translate its lost words.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'australia',
        lessonIndex: 0,
        title: 'Australia · Enquiry 1: Claiming Australia, Cook, Tupaia & Terra Nullius (1768–1770)',
      },
    ],
    connected: [
      {
        id: 'aus_04',
        reason: 'Both preserve living First Nations craft and sovereignty against British colonial myths',
      },
      {
        id: 'aus_06',
        reason: 'Shows the long continuity from traditional diplomatic law to 1938 print activism',
      },
    ],
  },

  aus_02: {
    id: 'aus_02',
    wing: 'Everyday Life',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1795,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '36 mm across · smoothed copper penny held in the palm',
    alt: 'Flat circular copper coin surrounded by a punched dotted border, scratched with faint horizontal lines and stipple-punched lettering reading WHEN THIS YOU SEE REMEMBER ME WHEN I AM FAR from the.',
    hook: 'Hundreds of tiny punched dots on a scraped copper penny—a convict’s final goodbye.',
    journeySummary: 'Canberra · National Museum of Australia',
    location: { place: 'National Museum of Australia, Canberra', coords: [149.1211, -35.2931] },
    hideLabelPrompt:
      'Read the ruled lines of tiny hand-punched dots across this worn copper disc, framed by scroll flourishes around the word SEE. Why does the final line at the bottom break off mid-phrase after “from the”?',
    wallLabel:
      'Faintly scratched horizontal guide lines cross this smoothed copper penny, framing seven stipple-punched rows bordered by dots: “WHEN THIS YOU SEE REMEMBER ME WHEN I AM FAR from the”. Facing exile across 15,000 miles of ocean on prison hulks or First Fleet transports, convicts made these keepsakes for loved ones left behind.',
    chapters: [
      {
        heading: 'How “Leaden Hearts” Were Made on Hulks',
        body:
          'Between 1787 and 1868, over 160,000 men, women, and children were transported to Australia—many for petty theft driven by poverty. Waiting in crowded Thames prison hulks or rolling transport ships, prisoners filed royal copper coins smooth and tapped farewell rhymes dot by dot with a sharp pin.',
      },
      {
        heading: 'What Trial Ledgers Hide About Exile',
        body:
          'Old Bailey court books reduce transported prisoners to sentences and ship manifests. Smoothed copper tokens reveal literacy, quiet craftsmanship, and deep family grief among Britain’s poorest outcasts—though the unfinished lower line leaves this maker’s name, crime, and fate in New South Wales unrecorded.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'australia',
        lessonIndex: 1,
        title: 'Australia · Enquiry 2: The First Fleet & The Convict Penal Colony (1783–1792)',
      },
    ],
    connected: [
      {
        id: 'aus_03',
        reason: 'Traces how transported convicts shaped colonial life from farewell tokens to minted silver',
      },
      {
        id: 'aus_05',
        reason: 'Gold-rush wealth after 1851 finally helped end convict transportation to eastern Australia',
      },
    ],
  },

  aus_03: {
    id: 'aus_03',
    wing: 'Trade & Money',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1813,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '40 mm silver ring · roughly the width of an old crown coin',
    alt: 'Silver coin ring resting on dark purple velvet, stamped NEW SOUTH WALES and 1813 around a milled central hole punched straight through the 1796 Spanish inscription CAROLUS IIII DEI GRATIA.',
    hook: 'One Spanish silver coin punched into two—minted by a transported forger in Sydney.',
    journeySummary: 'Sydney · National Museum of Australia',
    location: { place: 'Sydney (Gadigal Country), New South Wales', coords: [151.2093, -33.8688] },
    hideLabelPrompt:
      'Look at the two overlapping dates on this silver ring: 1796 on the outer Spanish rim and 1813 around the punched inner hole. Why did Governor Macquarie cut the heart out of Spanish coins?',
    wallLabel:
      'A neat milled ring punched straight through King Charles IV’s portrait slices the outer legend “CAROLUS · IIII · DEI · GRATIA · 1796”, replacing his face with “NEW SOUTH WALES · 1813”. Facing a severe cash shortage in Sydney, Governor Lachlan Macquarie hired convicted forger William Henshall to turn 40,000 Spanish dollars into local currency.',
    chapters: [
      {
        heading: 'Why Sydney Needed a Coin That Could Not Leave',
        body:
          'Early New South Wales bled coins to visiting merchant ships, forcing settlers and soldiers to barter with rum, wheat, and handwritten IOUs. By punching out the middle, Macquarie turned one silver dollar into two local coins: a five-shilling outer Holey Dollar and a fifteen-pence centre “Dump” valid only inside the colony.',
      },
      {
        heading: 'A Convict Forger Turned Colonial Mintmaster',
        body:
          'Ironically, the man Macquarie trusted to strike Australia’s first official currency was Birmingham silversmith William Henshall—transported for coin forgery. While the Holey Dollar stabilised colonial wages and trade on Gadigal land, First Nations peoples dispossessed along the frontier remained excluded from that cash economy.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'australia',
        lessonIndex: 1,
        title: 'Australia · Enquiry 2: The First Fleet & The Convict Penal Colony (1783–1792)',
      },
    ],
    connected: [
      {
        id: 'aus_02',
        reason: 'Connects convict craft in exile with how emancipists built colonial Sydney’s economy',
      },
      {
        id: 'fbe_02',
        reason: 'Contrast Stuart imperial gold guineas with Sydney’s improvised 1813 silver overstrike',
      },
    ],
  },

  aus_04: {
    id: 'aus_04',
    wing: 'Empire & Craft',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1895,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: true,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Cabinet card portrait · roughly postcard-sized on cream mount',
    alt: 'Sepia studio portrait photograph mounted on cream card signed Fanny C. Smith below, showing an elder Palawa woman wearing a floral headpiece, dark Victorian bodice, and four coiled strands of tiny sea-shell necklaces.',
    hook: 'Four gleaming strands of Palawa sea-shells refuting Victorian lies of extinction.',
    journeySummary: 'Hobart & Cygnet · Tasmania',
    location: { place: 'Hobart / Nicholls Rivulet, Tasmania', coords: [147.3272, -42.8821] },
    hideLabelPrompt:
      'Look closely at the four coiled strands of tiny white shells draped across her Victorian dress, and the cursive signature “Fanny C. Smith” at the foot. How does pairing Palawa shellwork with formal studio attire answer colonial claims after 1876?',
    wallLabel:
      'Four shimmering strands of tiny threaded sea-shells cascade over a dark Victorian bodice in this sepia portrait signed “Fanny C. Smith” along its cream card mount. Born at Wybalenna camp in 1834 after Tasmania’s Black War, Fanny Cochrane Smith kept sacred Palawa shell-stringing alive—shattering colonial officials’ false boast that Tasmanian Aboriginal people were extinct.',
    chapters: [
      {
        heading: 'Life After Wybalenna and the Black War',
        body:
          'Following brutal frontier fighting and the 1830 Black Line, surviving Palawa families were exiled to bleak Wybalenna on Flinders Island, where Fanny was born to Tanganutura (Sarah). After moving to Nicholls Rivulet near Hobart, she farmed land, raised eleven children, and became a respected community elder.',
      },
      {
        heading: 'Shell Necklaces and the 1899 Wax Cylinders',
        body:
          'Traditional maireener and rice-shell necklaces require patient gathering, cleaning, and piercing passed through Palawa women across generations. In 1899, Cochrane Smith also recorded Palawa language songs onto wax cylinders—preserving vital cultural voices despite decades of British dispossession, though studio formality hides the racism her descendants still fought.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'australia',
        lessonIndex: 3,
        title: 'Australia · Enquiry 4: Frontier Wars, Pastoral Expansion & The Black War (1803–1840)',
      },
    ],
    connected: [
      {
        id: 'aus_01',
        reason: 'Demonstrates enduring First Nations cultural law and Country across Tasmania and the mainland',
      },
      {
        id: 'aus_06',
        reason: 'Links late-19th-century Palawa survival with organised national Indigenous protest in 1938',
      },
    ],
  },

  aus_05: {
    id: 'aus_05',
    wing: 'Trade & Money',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1854,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Heavy natural specimen · fits tightly inside a digger’s tin pan',
    alt: 'Coarse, deeply pitted lump of gleaming yellow native alluvial gold with reddish-brown ironstone traces in its crevices, resting on grey pebbled museum foam.',
    hook: 'Water-worn creek gold that tripled Australia’s settler population and sparked Ballarat’s revolt.',
    journeySummary: 'Victoria · Wadawurrung & Dja Dja Wurrung Country',
    location: {
      place: 'Ballarat Goldfields (Wadawurrung Country), Victoria',
      coords: [143.8503, -37.5622],
    },
    hideLabelPrompt:
      'Examine the rough, water-worn hollows and specks of reddish-brown earth trapped inside this unmelted gold lump. Why did surface nuggets like this draw half a million hopefuls to Victoria—and trigger violent raids by mounted troopers?',
    wallLabel:
      'Deeply pitted hollows and traces of reddish-brown earth still cling to this gleaming lump of unmelted alluvial gold resting on grey museum foam. Discovered in shallow creeks across Wadawurrung and Dja Dja Wurrung Country from 1851, surface nuggets let ordinary diggers dream of instant fortune—until heavy 30-shilling monthly licence hunts ignited Ballarat’s 1854 Eureka Stockade.',
    chapters: [
      {
        heading: 'From Penal Camp to Democratic Fever',
        body:
          'Unlike deep industrial shafts requiring rich companies, alluvial river gold could be washed with a simple tin pan and wooden cradle. Half a million fortune-seekers sailed from Britain, Ireland, Europe, China, and America—helping end eastern convict transportation while forging demands for secret ballots and male suffrage after Eureka.',
      },
      {
        heading: 'Who Paid the Price of Gold Fever',
        body:
          'A single museum nugget displays the rare prize miners chased, hiding months of flooded clay pits, debt, and exclusion. Diggers violently attacked Chinese miners at Lambing Flat and Buckland River, while goldfields camps tore up First Nations waterways, hunting grounds, and sacred Country across Victoria.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'australia',
        lessonIndex: 4,
        title: 'Australia · Enquiry 5: The Gold Rush, Eureka Stockade & Legacy of Colonisation (1851–Present)',
      },
    ],
    connected: [
      {
        id: 'aus_03',
        reason: 'Traces Australia’s leap from cash-starved 1813 silver to the 1850s gold boom',
      },
      {
        id: 'aor_06',
        reason: 'Compare Ballarat’s demand for votes and secret ballots with British suffrage campaigns',
      },
    ],
  },

  aus_06: {
    id: 'aus_06',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1938,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Tabloid newspaper sheet · priced at three pence (3d) in Sydney',
    alt: 'Front page of Issue No. 1 of The Australian ABO CALL dated April 1938, edited by J. T. Patten, featuring a bold headline To all Aborigines!, OUR TEN POINTS, and a photograph of Aboriginal delegates at the 26 January conference.',
    hook: 'Priced at 3d in April 1938—First Nations campaigners seized print to demand equal rights.',
    journeySummary: 'Sydney · State Library of New South Wales',
    location: { place: 'Sydney (Gadigal Country), New South Wales', coords: [151.2131, -33.8663] },
    hideLabelPrompt:
      'Read the twin boxes flanking the bold masthead: “Representing 80,000 Australian Aborigines” and “We ask for Education, Opportunity, and Full Citizen Rights”. Why did Jack Patten print this first issue just weeks after January 1938’s Day of Mourning?',
    wallLabel:
      'Bold black ink declares “The Australian ABO CALL · THE VOICE OF THE ABORIGINES” above a photograph of delegates at the 26 January 1938 conference and “OUR TEN POINTS”. Edited by Jack Patten in Sydney for three pence, Issue No. 1 rejected white “150th anniversary” celebrations to demand full citizenship, land settlement, and equal education.',
    chapters: [
      {
        heading: 'Turning the 1938 Day of Mourning Into Print',
        body:
          'While settler newspapers cheered 26 January 1938 as 150 years since the First Fleet, Aboriginal leaders William Cooper, Jack Patten, William Ferguson, and Pearl Gibbs staged a Day of Mourning in Sydney. Printed weeks later, Issue No. 1 insisted: “We are NOT an inferior race”, publishing their Ten Points presented to Prime Minister Joseph Lyons.',
      },
      {
        heading: 'From Sydney’s Ten Points to 1992 Mabo',
        body:
          'Calling directly for cash wages instead of rations, housing equality, and an end to Aborigines Protection Board neglect, Patten’s paper forged a national political voice. Yet this brave April 1938 first issue alone shows what urban organisers demanded—decades more struggle lay ahead before the 1967 Referendum and Eddie Mabo’s 1992 ruling overturning terra nullius.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'australia',
        lessonIndex: 4,
        title: 'Australia · Enquiry 5: The Gold Rush, Eureka Stockade & Legacy of Colonisation (1851–Present)',
      },
    ],
    connected: [
      {
        id: 'aus_01',
        reason: 'Closes the arc from pre-colonial Indigenous law to modern First Nations rights campaigns',
      },
      {
        id: 'uscr_04',
        reason: 'Compare the 1938 Ten Points coalition print with the 1963 March on Washington programme',
      },
    ],
  },
};
