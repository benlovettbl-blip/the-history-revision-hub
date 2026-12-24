/**
 * Museum V2 — Curated Unit Sidecar: `british_america` (All 6 Eyes-First Verified Exhibits)
 * HistoryStep (historystep.co.uk)
 */

export const BRITISH_AMERICA_CURATED = {
  ba_01: {
    id: 'ba_01',
    wing: 'Trade & Money',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1717,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Scale ship model · illustrating an 18th-century armed merchant deck',
    alt: 'Detailed wooden scale model of an eighteenth-century three-masted armed merchant ship showing planked deck, tiny broadside cannons, rope rigging, and cargo grates.',
    hook: 'Armed merchant ships like this carried Atlantic trade goods—and became deadly targets for pirates.',
    journeySummary: 'Atlantic shipping lanes · Maritime gallery context',
    location: { place: 'Cape Cod & Charleston shipping lanes', coords: [-69.9821, 41.9301] },
    hideLabelPrompt:
      'Count the small black cannons lining this wooden deck and notice the tight cargo grates between the masts. Why did eighteenth-century ocean vessels crossing between Britain, West Africa, and America carry heavy guns?',
    wallLabel:
      'This museum scale model recreates an eighteenth-century armed merchant ship from the era of the Whydah—a slave ship captured by Samuel “Black Sam” Bellamy in 1717 before wrecking off Cape Cod. Tightly rigged decks balanced heavy cargo space against rows of broadside cannons, showing how vulnerable colonial tobacco, sugar, and human trafficking routes remained until Britain crushed piracy after 1718.',
    chapters: [
      {
        heading: 'Built for Profit and Survival',
        body:
          'Merchant ships crossing the Atlantic carried prized cargoes including Chesapeake tobacco, Carolina rice, and manufactured British tools. Heavy cannons deterred casual raiders yet made captured vessels like the Whydah tempting pirate flagships.',
      },
      {
        heading: 'Why Piracy Threatened Britain’s Empire',
        body:
          'When Blackbeard blockaded Charleston in May 1718 and crews raided shipping lanes from Jamaica to Cape Cod, insurance rates spiked. Governor Spotswood’s hunt at Ocracoke Inlet and Parliament’s 1718 Piracy Act secured safer commerce by 1722.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'british_america',
        lessonIndex: 1,
        title: 'British America · KT 1.2: Atlantic Trade, Piracy & Governor Spotswood (1713–22)',
      },
    ],
    connected: [
      {
        id: 'ba_03',
        reason: 'Follow how rising Atlantic wealth and shared ports pushed divided colonies to debate unity',
      },
      {
        id: 'ba_04',
        reason: 'Trace how colonial trade became a weapon during boycotts against British taxes in the 1760s',
      },
    ],
  },

  ba_02: {
    id: 'ba_02',
    wing: 'Everyday Life',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1790,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'solemn',
    scale: 'Watercolour on paper · painted in Beaufort County, South Carolina (c.1785–95)',
    alt: 'Late eighteenth-century watercolour painting known as The Old Plantation showing enslaved African men and women gathered outside wooden plantation quarters with a stringed banjo, percussion gourd drum, and patterned scarves.',
    hook: 'A rare surviving glimpse of enslaved African music, dress, and community outside plantation quarters.',
    journeySummary: 'Beaufort County, South Carolina · Abby Aldrich Rockefeller Folk Art Museum',
    location: { place: 'Beaufort County, South Carolina', coords: [-80.6698, 32.4316] },
    hideLabelPrompt: '',
    wallLabel:
      'Attributed to planter John Rose in Beaufort County, South Carolina around 1785–95, The Old Plantation is one of the rarest early paintings showing enslaved Africans together outside working hours. Behind wooden quarters, men and women gather with headwraps, a stringed gourd banjo, and a percussion drum—revealing resilient African cultural survival beneath harsh colonial slave codes that stripped away legal rights.',
    chapters: [
      {
        heading: 'Culture Held Tight Under Brutal Laws',
        body:
          'Even after South Carolina’s Negro Act of 1740 banned drums, horns, and writing lessons to prevent organised rebellion, enslaved families preserved African instruments, head-tying traditions, and community gatherings wherever quiet space remained.',
      },
      {
        heading: 'Reading a Planter’s Painting With Care',
        body:
          'Because this watercolour was painted by a white planter rather than the people pictured, historians treat its calm mood carefully. It records precious cultural detail—yet leaves out the daily toil, family separation, and violence of plantation slavery.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'british_america',
        lessonIndex: 2,
        title: 'British America · KT 1.3: Transatlantic Slavery, Plantations & Colonial Society (1713–41)',
      },
    ],
    connected: [],
  },

  ba_03: {
    id: 'ba_03',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1754,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Newspaper woodcut · printed in the Pennsylvania Gazette (9 May 1754)',
    alt: 'Black-and-white framed newspaper woodcut showing a snake chopped into eight curved segments labelled S.C., N.C., V., M., P., N.J., N.Y., and N.E. above the bold caption JOIN, or DIE.',
    hook: 'America’s first famous political cartoon—urging quarrelling colonies to unite before war.',
    journeySummary: 'Philadelphia · Pennsylvania Gazette (May 1754)',
    location: { place: 'Philadelphia, Pennsylvania', coords: [-75.1652, 39.9526] },
    hideLabelPrompt:
      'Look at the initials floating beside each severed piece of this snake: SC, NC, V, M, P, NJ, NY, and NE. Why did Benjamin Franklin warn readers in May 1754 that these separate pieces faced death unless joined?',
    wallLabel:
      'Printed by Benjamin Franklin in the Pennsylvania Gazette on 9 May 1754, Join, or Die is the earliest widely recognised political cartoon in British America. Franklin sliced a rattlesnake into eight labelled regions from South Carolina to New England to push his Albany Plan for joint defence against France—yet jealous assemblies rejected unity, guarding their own tax power until Britain’s 1760s taxes reunited them.',
    chapters: [
      {
        heading: 'Born for War With France, Not Britain',
        body:
          'Many readers assume Franklin drew this snake against King George III. In truth, it appeared eleven years before the Stamp Act, urging British colonies to back London and defend frontier forts during the opening clash of the French and Indian War.',
      },
      {
        heading: 'Recycled Into a Symbol of Defiance',
        body:
          'When colonial newspapers reprinted the chopped snake during the 1765 Stamp Act crisis and 1774–75 protests, its exact same message flipped target—warning separated colonies they could only resist Parliament together.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'british_america',
        lessonIndex: 6,
        title: 'British America · KT 2.2: The Enlightenment & Benjamin Franklin (1742–64)',
      },
    ],
    connected: [
      {
        id: 'ba_04',
        reason: 'See Franklin’s unity warning echo inside joyous Stamp Act repeal celebrations eleven years later',
      },
      {
        id: 'ba_05',
        reason: 'Compare Franklin’s simple woodcut persuasion with Revere’s furious 1770 propaganda engraving',
      },
    ],
  },

  ba_04: {
    id: 'ba_04',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1766,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~13 cm tall · British creamware teapot made for American buyers',
    alt: 'Round pale creamware teapot with curved handle and spout, hand-painted inside a bold red leafy wreath with the words Stamp Act Repeal’d.',
    hook: 'British potters sold celebration teapots to Americans—proof boycotts squeezed London factories.',
    journeySummary: 'Staffordshire, England → American market · Peabody Essex Museum',
    location: { place: 'Boston & Staffordshire trade network', coords: [-71.0589, 42.3601] },
    hideLabelPrompt:
      'Read the bold red lettering painted inside the wreath on this everyday teapot. Why would a pottery factory in England rush to celebrate Parliament cancelling its own colonial tax?',
    wallLabel:
      'Crafted in English creamware after March 1766, this teapot beams “Stamp Act Repeal’d” inside a bright red wreath. British merchants and potters had begged Parliament to scrap the 1765 Stamp Act because American non-importation boycotts choked factory sales across England. Yet celebrating colonists overlooked the quiet Declaratory Act passed the same week—claiming London still held full power to tax America.',
    chapters: [
      {
        heading: 'How Kitchen Goods Beat Parliament',
        body:
          'When colonial merchants refused British cloth and women spun homespun, Staffordshire potters and Manchester weavers lost orders rapidly. Those worried British employers pressured MPs to repeal the Stamp Act inside one year.',
      },
      {
        heading: 'A Warning Inside the Celebration',
        body:
          'Drinkers pouring tea from this proud celebratory pot could never imagine tea itself would ignite Boston Harbour seven years later—because Parliament’s 1766 Declaratory Act kept the tax argument burning.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'british_america',
        lessonIndex: 11,
        title: 'British America · KT 3.1: Stamp Act, Townshend Duties & Boston Massacre (1765–70)',
      },
    ],
    connected: [
      {
        id: 'ba_05',
        reason: 'Jump four years forward from repeal celebrations to the deadly King Street clash in Boston',
      },
      {
        id: 'ba_06',
        reason: 'Compare early tax protests with the radical human outcomes of full independence by 1783',
      },
    ],
  },

  ba_05: {
    id: 'ba_05',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1770,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '26 × 23 cm copper engraving · hand-coloured Patriot broadsheet (1770)',
    alt: 'Hand-coloured 1770 engraving by Paul Revere showing redcoat British soldiers lined neatly firing volleys across gunsmoke into a falling crowd of Boston civilians beneath a sign reading Butcher’s Hall, with a small dog and verse below.',
    hook: 'Paul Revere bent the truth on King Street—and sold outrage across every colony.',
    journeySummary: 'King Street, Boston · Engraved March 1770',
    location: { place: 'King Street, Boston, Massachusetts', coords: [-71.0571, 42.3588] },
    hideLabelPrompt:
      'Spot the sign hanging above the British soldiers’ heads on the right: Butcher’s Hall. Now compare the neat firing line of redcoats with the unarmed crowd and small dog on the left. What emotion was Paul Revere trying to spark?',
    wallLabel:
      'Engraved by Boston silversmith Paul Revere days after 5 March 1770, The Bloody Massacre turned a chaotic street clash into powerful Patriot propaganda. Revere placed redcoats in a cold firing line beneath a mocking “Butcher’s Hall” sign, erased snowballs and clubs, and printed bitter mourning verse naming five victims including Crispus Attucks—while lawyer John Adams defended Captain Preston in court.',
    chapters: [
      {
        heading: 'What Revere Deliberately Changed',
        body:
          'Eyewitness testimony showed angry labourers throwing ice, snowballs, and shells amid dark confusion on King Street. Revere added bright daylight skies, a loyal little dog, and a neat officer order to make five tragic deaths look like deliberate slaughter.',
      },
      {
        heading: 'Why Printing Beat Parliament',
        body:
          'Sold swiftly across northern and southern colonies alike, Revere’s vivid print ensured Boston’s dead became shared continental martyrs long after most Townshend duties were quietly dropped.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'british_america',
        lessonIndex: 11,
        title: 'British America · KT 3.1: Stamp Act, Townshend Duties & Boston Massacre (1765–70)',
      },
    ],
    connected: [
      {
        id: 'ba_03',
        reason: 'Compare Revere’s emotional copper print with Franklin’s stark Join, or Die woodcut',
      },
      {
        id: 'ba_06',
        reason: 'Move from Boston’s call for liberty in 1770 to who actually walked free in New York in 1783',
      },
    ],
  },

  ba_06: {
    id: 'ba_06',
    wing: 'Empire & Craft',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1783,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Printed-and-signed certificate · dated New York, 21 April 1783',
    alt: 'Aged folded eighteenth-century printed paper certificate dated New-York, 21st April 1783 with handwritten name Cato Ramsay, certifying Sir Guy Carleton’s permission to sail to Nova Scotia by order of Brigadier General Birch.',
    hook: 'One fragile folded pass meant the difference between re-enslavement and freedom in 1783.',
    journeySummary: 'New York City → Nova Scotia · 21 April 1783',
    location: { place: 'New York City evacuation port', coords: [-74.006, 40.7128] },
    hideLabelPrompt:
      'Look closely at the handwritten ink name squeezed onto the blank printed line: Cato Ramsay. Why did Britain print official permission slips like this in New York in April 1783 right after losing the war?',
    wallLabel:
      'Dated New York, 21 April 1783, this rare Birch Certificate protected Cato Ramsay as he boarded ships leaving British lines. Issued alongside the famous Book of Negroes ledger—recording over 3,000 freed Black Loyalists—Commander Sir Guy Carleton’s pass guaranteed safe passage to Nova Scotia under British proclamations, refusing George Washington’s demand to return refugees who had joined Britain before peace.',
    chapters: [
      {
        heading: 'A Passport Worth Everything',
        body:
          'When peace returned New York to Patriot control, formerly enslaved men, women, and children who had fled to British lines risked being seized back onto plantations. A stamped Birch Certificate offered legal proof of freedom on the dockside.',
      },
      {
        heading: 'Freedom Without Full Equality',
        body:
          'Many Black Loyalists like carpenter Boston King sailed free to Birchtown, Nova Scotia—yet endured harsh winters and smaller, rockier land plots than white Loyalists, prompting roughly 1,200 to sail onward to Sierra Leone in 1792.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'british_america',
        lessonIndex: 15,
        title: 'British America · KT 3.5: Aftermath: Slavery, Indigenous Peoples & Loyalists (1775–83+)',
      },
    ],
    connected: [
      {
        id: 'ba_04',
        reason: 'Weigh the meaning of liberty from 1766 Stamp Act protests against real Black Loyalist freedom in 1783',
      },
      {
        id: 'ba_01',
        reason: 'Bookend seventy years of Atlantic sea voyages—from pirate-era trade ships to freedom passages north',
      },
    ],
  },
};
