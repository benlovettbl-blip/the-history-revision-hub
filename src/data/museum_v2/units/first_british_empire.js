/**
 * Museum V2 — Curated Unit Sidecar: `first_british_empire` (Remaining 5 Exhibits)
 * Paired with `fbe_01` (Indian Palampore) in `pilot_curated.js` for 6/6 unit completion.
 */

export const FIRST_BRITISH_EMPIRE_CURATED = {
  fbe_02: {
    id: 'fbe_02',
    wing: 'Trade & Money',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1686,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '25 mm wide, 8.35 g · slightly larger than a UK £1 coin',
    alt: 'Both faces of a 1686 gold guinea coin of King James II showing a miniature elephant-and-castle stamp beneath the king’s bust on the left and four crowned royal shields dated 1686 on the right.',
    hook: 'Look under the king’s chin: a tiny elephant and castle stamped in West African gold.',
    journeySummary: '2 stops · Gold Coast to Tower Mint',
    location: { place: 'Cape Coast / Gold Coast, Ghana', coords: [-1.2414, 5.1036] },
    hideLabelPrompt:
      'Zoom closely beneath King James II’s chin on the left face of this 1686 gold coin. You will spot a tiny African elephant carrying a castle tower on its back. Why would a Stuart monarch stamp a West African animal onto English royal gold?',
    wallLabel:
      'Beneath James II’s portrait (“IACOBVS II DEI GRATIA”) sits a miniature elephant-and-castle stamp facing four crowned 1686 shields. Struck at the Tower of London from West African gold shipped by the Royal African Company, this emblem linked the monarchy and English money directly to the monopoly company trafficking gold and captive Africans—giving the “guinea” coin its name.',
    chapters: [
      {
        heading: 'Why an African Elephant Sits Beneath a Stuart King',
        body:
          'Founded under royal charter in 1660 and led by James, Duke of York (later King James II), the Royal African Company stamped its elephant-and-castle badge beneath the king’s portrait whenever its ships delivered West African bullion to the Royal Mint inside the Tower of London.',
      },
      {
        heading: 'Crown Profit and the Royal African Company',
        body:
          'British slavery was never a distant private enterprise: royal princes, London investors, and everyday currency relied on chartered forts like Cape Coast Castle. Tens of thousands of enslaved Africans were branded with company letters before being forced onto Atlantic ships.',
      },
    ],
    journey: {
      title: 'West African Gold to the Tower of London',
      subtitle:
        'Royal African Company gold shipped by Atlantic sea lanes to the Tower Mint in 1686 (post-1686 private circulation unrecorded).',
      mainCallout: {
        text: 'Atlantic sea lane: RAC gold → Tower Mint',
        coords: [-26.0, 24.5],
      },
      mainWaypoints: [
        [
          [-1.2414, 5.1036],
          [-8.5, 3.2],
          [-15.8, 7.5],
          [-19.4, 14.8],
          [-18.5, 24.0],
          [-14.2, 34.0],
          [-10.8, 43.5],
          [-5.5, 49.5],
          [-0.0759, 51.5081],
        ],
      ],
      stops: [
        {
          label: '1. Royal African Company Forts',
          place: 'Cape Coast / Gold Coast, Ghana',
          coords: [-1.2414, 5.1036],
          date: '1680s',
          note: 'Royal African Company forts collected West African gold alongside captive people before shipping bullion to London.',
        },
        {
          label: '2. Royal Mint, Tower of London',
          place: 'London, England',
          coords: [-0.0759, 51.5081],
          date: '1686',
          note: 'Struck into 20-shilling gold guineas carrying the Royal African Company’s elephant-and-castle stamp.',
        },
      ],
      branches: [],
    },
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'first_british_empire',
        lessonIndex: 1,
        title: 'First British Empire · Transatlantic Slave Trade, Middle Passage & Zong Trial',
      },
    ],
    connected: [
      { id: 'fbe_03', reason: 'How British parlour silver profited from West Indian plantation slavery' },
      { id: 'fbe_06', reason: 'Contrast royal slave-trade coinage with 1820s household boycott protest' },
    ],
  },

  fbe_03: {
    id: 'fbe_03',
    wing: 'Empire & Craft',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1755,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '12.5 cm long · fits neatly beside a porcelain teacup',
    alt: 'Slender Georgian sterling silver scissor-action sugar tongs with twin circular finger rings, a central riveted pivot, and fluted shell-shaped jaws.',
    hook: 'Polite silver tea-table manners bound to Jamaican cane fields and Maroon resistance.',
    journeySummary: 'Georgian England · LACMA, Los Angeles',
    location: { place: 'England (Georgian Silversmiths)', coords: [-0.1276, 51.5072] },
    hideLabelPrompt:
      'Look carefully at this delicate sterling silver tool: twin finger rings, a riveted scissor pivot, and fluted shell-shaped jaws with no sharp cutting blades. What valuable imported luxury did Georgian families delicately pluck beside their teacups using tongs like these?',
    wallLabel:
      'With twin finger rings, a central rivet, and fluted shell jaws, Georgian families used sterling silver scissor tongs to pick chunks from brittle cone loaves of refined sugar. As British sugar eating surged fivefold during the 1700s, polite afternoon tea in England depended directly on brutal forced labour in Jamaica—and faced fierce defiance from Queen Nanny’s Maroons.',
    chapters: [
      {
        heading: 'How Sugar Turned From Elite Spice to Everyday Habit',
        body:
          'In Stuart England sugar had been locked in spice chests like medicine. By the 1750s, slave-worked Caribbean cane plantations flooded Bristol and London docks with cheap white sugar loaves—turning sweetened hot tea into an everyday routine across British kitchens and drawing-rooms.',
      },
      {
        heading: 'Parlour Silver and Jamaican Maroon Resistance',
        body:
          'Georgian parlour elegance hid the violence of cane fields and boiling houses across Jamaica. In the Blue Mountains, formerly enslaved Maroons led by Queen Nanny built independent towns, raided estates, and fought British redcoats to a military treaty in 1739.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'first_british_empire',
        lessonIndex: 2,
        title: 'First British Empire · Plantation Reality, Queen Nanny & Maroon Resistance',
      },
    ],
    connected: [
      { id: 'fbe_02', reason: 'Royal bullion and West Indian plantation profits fed the same imperial economy' },
      { id: 'fbe_06', reason: 'Fifty years later, abolitionists used boycott sugar bowls to fight that same trade' },
    ],
  },

  fbe_04: {
    id: 'fbe_04',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1766,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '14 cm tall · standard Georgian parlour teapot',
    alt: 'Pale English creamware globular teapot with a twig-moulded spout and hand-painted crimson floral wreath enclosing the slogan Stamp Act Repeal’d.',
    hook: 'English potters cheering colonial boycotts—ten years before American independence.',
    journeySummary: '2 stops · English Potteries to Salem',
    location: { place: 'Staffordshire / Derbyshire, England', coords: [-2.1794, 53.0027] },
    hideLabelPrompt:
      'Read the bold red painted lettering inside this floral wreath: “Stamp Act Repeal’d”. This teapot was fired inside a British pottery factory in 1766, right after North American colonists boycotted British goods over tax. Why would English factory owners celebrate a colonial victory against a British tax?',
    wallLabel:
      'Hand-painted in bright red inside a delicate leaf wreath, this pale creamware teapot celebrates “Stamp Act Repeal’d”. Potted in England around 1766 specifically for North American tea tables, it exposes a crucial truth: colonial boycotts over “no taxation without representation” starved British workshops of orders and forced Parliament into an early retreat.',
    chapters: [
      {
        heading: 'Why English Potters Cheered a Colonial Tax Revolt',
        body:
          'When colonials refused to buy British paper, cloth, and ceramics until the 1765 Stamp Act fell, warehouse shelves piled high in London, Liverpool, and Staffordshire. Merchants and potters lobbied Parliament frantically to scrap the tax—then rushed festive creamware teapots across the Atlantic to win back customers.',
      },
      {
        heading: 'From Celebratory Teapots to Boston Harbour',
        body:
          'The 1766 celebration did not settle the underlying argument over sovereignty. Parliament immediately attached the Declaratory Act insisting Britain held power in “all cases whatsoever”—setting the stage for the Townshend duties, Boston’s tea protest, and open war nine years later.',
      },
    ],
    journey: {
      title: 'Transatlantic Protest Pottery',
      subtitle:
        'Potted in England for North American export celebrating Parliament’s 1766 repeal of the Stamp Act.',
      mainCallout: {
        text: 'North Atlantic trade: English pottery → Colonial America',
        coords: [-36.0, 50.8],
      },
      mainWaypoints: [
        [
          [-2.1794, 53.0027],
          [-6.5, 51.2],
          [-28.0, 49.0],
          [-52.0, 45.5],
          [-70.8967, 42.5195],
        ],
      ],
      stops: [
        {
          label: '1. English Creamware Potteries',
          place: 'Staffordshire / Derbyshire, England',
          coords: [-2.1794, 53.0027],
          date: 'c. 1766',
          note: 'Hand-painted creamware produced in the English Midlands expressly for export to North America.',
        },
        {
          label: '2. Peabody Essex Museum (Today)',
          place: 'Salem, Massachusetts, USA',
          coords: [-70.8967, 42.5195],
          date: '1766–Present',
          note: 'Preserved in New England, where colonial shoppers bought and displayed protest ceramics.',
        },
      ],
      branches: [],
    },
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'first_british_empire',
        lessonIndex: 3,
        title: 'First British Empire · Thirteen Colonies, Proclamation of 1763 & Boston Tea Party',
      },
    ],
    connected: [
      { id: 'fbe_05', reason: 'Ten years later, tax boycotts escalated into armed independence and rebel currency' },
      { id: 'fbe_06', reason: 'Another ceramic or glass household item turned into everyday political protest' },
    ],
  },

  fbe_05: {
    id: 'fbe_05',
    wing: 'Trade & Money',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1776,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '9.5 cm × 7.5 cm · stiff rag-paper slip smaller than a modern banknote',
    alt: 'Aged 1776 Philadelphia Continental Currency half-dollar note printed by Hall & Sellers, showing thirteen interlocking colony chain links around an AMERICAN CONGRESS WE ARE ONE sunburst.',
    hook: 'Thirteen inked chain links trying to hold a cash-strapped revolution together in 1776.',
    journeySummary: 'Philadelphia · Missouri History Museum',
    location: { place: 'Philadelphia, Pennsylvania, USA', coords: [-75.1652, 39.9526] },
    hideLabelPrompt:
      'Count the interlocking oval chain links forming a ring around this tiny 1776 paper bill: “GEORGIA”, “MASSACHS.”, “VIRGINIA”, surrounding a centre circle reading “WE ARE ONE”. Why did American rebels print unity slogans onto half-dollar paper slips the same year as the Declaration of Independence?',
    wallLabel:
      'Printed by Hall & Sellers in Philadelphia in 1776 for “HALF A DOLLAR”, thirteen interlocking colony links surround an “AMERICAN CONGRESS · WE ARE ONE” sunburst. Cut off from British gold coins and royal credit, Patriot leaders funded George Washington’s army with printed paper—gambling survival on unity until inflation shrank its worth and France entered the war.',
    chapters: [
      {
        heading: '“Not Worth a Continental”: Paying for Rebellion',
        body:
          'Without enough silver or gold bullion to mint coins, Congress printed waves of paper “Continentals” to buy gunpowder, boots, and salt beef. As British troops seized ports and counterfeiters flooded notes, prices soared until “not worth a Continental” became slang for worthless cash.',
      },
      {
        heading: '“We Are One” — And Who Was Left Out',
        body:
          'Every chain link named a white-ruled colony proclaiming “We Are One”, yet tens of thousands inside those same borders saw freedom differently. Enslaved people like Boston King escaped toward British lines as Black Loyalists seeking promised liberty, while Indigenous nations fought to hold western lands against colonial expansion.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'first_british_empire',
        lessonIndex: 4,
        title: 'First British Empire · American Revolution, 1776 Declaration & Black Loyalists',
      },
    ],
    connected: [
      { id: 'fbe_04', reason: 'Traces the escalation from 1766 consumer protest to 1776 wartime survival' },
      { id: 'mwc_02', reason: 'Compare fragile wartime paper promises with high-purity Samanid silver coinage' },
    ],
  },

  fbe_06: {
    id: 'fbe_06',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1825,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '10.6 cm tall · deep cobalt-blue pedestal table sugar bowl',
    alt: 'Deep cobalt-blue footed glass sugar bowl gilded in gold leaf with three lines of lettering: EAST INDIA SUGAR / not made by / SLAVES.',
    hook: 'A Bristol-blown glass bowl turning British tea tables against Caribbean slavery.',
    journeySummary: 'Bristol · The British Museum, London',
    location: { place: 'Bristol, England', coords: [-2.5879, 51.4545] },
    hideLabelPrompt:
      'Read the gleaming gold lettering painted across this deep blue pedestal glass bowl: “EAST INDIA SUGAR / not made by / SLAVES”. Why would an ordinary British household place a political slogan right in the middle of its Sunday tea table in the 1820s?',
    wallLabel:
      'Gilded in gleaming gold leaf onto deep cobalt-blue glass—likely blown in Bristol during the 1820s—this bowl declares “EAST INDIA SUGAR not made by SLAVES”. Over 300,000 British households refused slave-grown Caribbean cane while enslaved rebels led by Sam Sharpe in Jamaica forced Westminster toward the 1833 Abolition Act.',
    chapters: [
      {
        heading: 'Kitchen-Table Politics Before Women Could Vote',
        body:
          'Unable to vote or stand for Parliament, women such as Elizabeth Heyrick organised mass sugar boycotts across Britain. Buying Bengal or Java cane instead of Jamaican sugar—even if East India Company estates brought harsh exploitation of their own—turned grocery lists into sustained anti-slavery pressure.',
      },
      {
        heading: 'From Caribbean Uprisings to the £20 Million Price Tag',
        body:
          'Boycotts alone never broke slavery: Sam Sharpe’s massive 1831 Baptist War strike in Jamaica convinced fearful MPs that planters could no longer hold the island by force. Parliament abolished slavery in 1833—yet forced taxpayers to borrow £20 million in compensation for former slave owners, not the enslaved.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'first_british_empire',
        lessonIndex: 6,
        title: 'First British Empire · Resistance, 1833 Emancipation & £20m Price Tag',
      },
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'first_british_empire',
        lessonIndex: 5,
        title: 'First British Empire · Haitian Revolution & 1807 Abolition Act',
      },
    ],
    connected: [
      { id: 'fbe_03', reason: 'Direct contrast to Georgian silver tongs used to serve slave-harvested Caribbean sugar' },
      { id: 'uscr_06', reason: '130 years later, Bristolians again used everyday boycotts to break racial injustice' },
    ],
  },
};
