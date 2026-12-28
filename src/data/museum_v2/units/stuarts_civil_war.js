/**
 * Museum V2 — Curated Unit Sidecar: `stuarts_civil_war` (6 Exhibits)
 * HistoryStep (historystep.co.uk)
 */

export const STUARTS_CIVIL_WAR_CURATED = {
  scw_01: {
    id: 'scw_01',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'English Civil Wars, c. 1640s',
    sortYear: 1644,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'c. 1.4 m wooden matchlock musket with curved horn powder flask',
    alt: 'Vertical display of a 17th-century dark wood matchlock musket with braided slow-match cord clamped in its serpentine, scratched initials MH on the butt, beside a dark curved powder flask.',
    hook: 'Why did an ordinary seventeenth-century foot soldier scratch the letters “MH” into his clumsy matchlock stock?',
    journeySummary: 'Civil War Infantry Kit · c. 1640s',
    location: { place: 'Edgehill, Warwickshire', coords: [-1.484, 52.142] },
    hideLabelPrompt:
      'Spot the curved iron clamp holding a piece of rope and the faint initials “MH” carved into the wooden butt. What was it like marching into battle with loose black powder and a glowing cord?',
    wallLabel:
      'Standing beside a curved black-powder flask, this heavy 1640s matchlock musket fired when a glowing hemp cord dipped into loose priming powder. Scratched firmly into the wooden butt are two plain initials, “MH”—the personal mark of an ordinary foot soldier keeping track of his issued weapon.',
    chapters: [
      {
        heading: 'From Hidden Cellar to Open Field',
        body: 'In 1605 gunpowder lurked secretly beneath Westminster. By 1642 tens of thousands of conscripted men carried flasks of explosive black powder openly across Britain and Ireland.',
      },
      {
        heading: 'Ordinary Hands in Drill Books',
        body: 'Matchlocks misfired in rain and required over thirty drill steps to reload safely. Surviving on smoke-filled fields demanded tight infantry teamwork rather than solo heroics.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'stuarts_civil_war',
        lessonIndex: 0,
        title: 'A World Turned Upside Down · Enquiry 1: Two Crowns & The Gunpowder Plot',
      },
    ],
    connected: [
      { id: 'scw_02', reason: 'Pair an infantryman’s matchlock with a cavalryman’s mass-produced iron helmet' },
      { id: 'scw_03', reason: 'See the tiny booklet tucked inside Parliamentary coats alongside powder flasks' },
    ],
  },

  scw_02: {
    id: 'scw_02',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'New Model Army, c. 1645–1650',
    sortYear: 1645,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: 'c. 26 cm long · Excavated two-piece iron cavalry helmet',
    alt: 'Corroded excavated iron lobster-tail pot helmet against a white background showing its pointed front brim, central ridge seam, flared neck guard, and a jagged rust hole in the dome.',
    hook: 'How did a cheap, rusty iron pot helmet help Parliament’s ordinary tradesmen outfight royalist gentlemen?',
    journeySummary: 'Excavated in Lincolnshire · c. 1645–1650',
    location: { place: 'Gainsborough, Lincolnshire', coords: [-0.774, 53.401] },
    hideLabelPrompt:
      'Forget gleaming jousting helmets. Look at the central metal seam and the wide rear tail on this corroded iron pot—why did the New Model Army issue thousands just like it?',
    wallLabel:
      'Recovered from Lincolnshire soil, this weathered lobster-tail pot helmet protected a Civil War trooper’s skull and neck without blocking his vision. Forged quickly from two welded iron halves rather than costly noble plate, standardised helmets like this equipped Cromwell’s disciplined cavalry across all Three Kingdoms.',
    chapters: [
      {
        heading: 'Built for Discipline, Not Show',
        body: 'Unlike full visors that muffled commands, open-faced iron pots let disciplined squadrons hear trumpets, rally after charges, and manoeuvre together under fire.',
      },
      {
        heading: 'Promotion by Skill',
        body: 'Parliament funded regular pay and uniform kit across the New Model Army, allowing plain tradesmen to command troops on proven skill rather than noble birth.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'stuarts_civil_war',
        lessonIndex: 1,
        title: 'A World Turned Upside Down · Enquiry 2: One King, Three Kingdoms',
      },
    ],
    connected: [
      { id: 'scw_01', reason: 'Compare cavalry iron armour with a foot soldier’s wooden matchlock' },
      { id: 'scw_03', reason: 'Read what troopers carried inside their pockets beneath iron helmets' },
    ],
  },

  scw_03: {
    id: 'scw_03',
    wing: 'Everyday Life',
    era: 'early_modern',
    eraLabel: 'Civil War Print, August 1643',
    sortYear: 1643,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '16-page pocket pamphlet · 14 cm tall · London, 1643',
    alt: 'Printed 1643 title page of The Souldiers Pocket Bible framed in a woodcut border, bearing Imprimatur Edm. Calamy and a handwritten ink date Aug: 3d beside 1643 at the bottom.',
    hook: 'Why did Parliamentary troopers button a sixteen-page booklet of hand-picked Bible verses inside their coats?',
    journeySummary: 'Printed in London · Purchased 3 August 1643',
    location: { place: 'London, England', coords: [-0.101, 51.514] },
    hideLabelPrompt:
      'Read the handwritten ink date “Aug: 3d” beside 1643 at the bottom edge. Why did publishers strip the entire Bible down to sixteen slim pages for soldiers on the march?',
    wallLabel:
      'Published in London in August 1643, this slim sixteen-page pamphlet condensed scripture into short rules for soldiers fighting “the Lords Battels.” Small enough to button inside a woollen coat, booklets like this convinced Parliamentary troops they fought for God’s cause—and deserved a political voice after victory.',
    chapters: [
      {
        heading: 'A Citizen Army That Argued Back',
        body: 'Cheap wartime printing exploded after royal censorship collapsed in 1641. Around campfires, ordinary soldiers debated faith, voting rights, and Leveller agreements for a fairer realm.',
      },
      {
        heading: 'Dated to the Exact Day',
        body: 'London bookseller George Thomason inked “Aug: 3d” along the bottom margin on the day he bought this pamphlet, preserving the exact pace of Civil War print culture.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'stuarts_civil_war',
        lessonIndex: 2,
        title: 'A World Turned Upside Down · Enquiry 3: Civil War, Levellers & Regicide',
      },
    ],
    connected: [
      { id: 'scw_04', reason: 'Compare a pious pocket pamphlet with sensational wartime propaganda woodcuts' },
      { id: 'scw_05', reason: 'Follow radical army conviction all the way to the king’s 1649 trial' },
    ],
  },

  scw_04: {
    id: 'scw_04',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'Civil War Propaganda, 1643',
    sortYear: 1643,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Cheap black-and-white pamphlet woodcut · London, April 1643',
    alt: '1643 woodcut showing royalist commander Prince Rupert on a rearing horse firing a pistol toward burning Brimidgham while Daventry stands intact behind and his poodle Boye trots beneath the hooves.',
    hook: 'Why did a 1643 news pamphlet draw Prince Rupert’s pet poodle trotting straight into a burning English town?',
    journeySummary: 'London News Pamphlet · Birmingham Raid, April 1643',
    location: { place: 'Birmingham, England', coords: [-1.89, 52.486] },
    hideLabelPrompt:
      'Spot the little fluffy dog trotting beneath the rearing horse and the roaring flames over “Brimidgham.” How did cheap pamphlets turn enemy commanders—and even pets—into figures of terror?',
    wallLabel:
      'Printed after royalist cavalry raided Birmingham in April 1643, this blunt woodcut shows Prince Rupert firing straight into a burning town while his white poodle, Boye, trots below. Parliamentarian writers mocked Boye as a witch’s “familiar”—feeding the exact wartime fear that soon fuelled East Anglia’s witchcraft panic.',
    chapters: [
      {
        heading: 'Fake News in 1643',
        body: 'Cheap penny newsbooks reached villages faster than armies. Crude, dramatic woodcuts turned rival soldiers into monsters before frightened neighbours even laid eyes on them.',
      },
      {
        heading: 'Propaganda Fuels Witchcraft Fear',
        body: 'Accusing Rupert’s pet dog of demonic magic trained ordinary readers to suspect evil animal familiars everywhere—setting the stage for Matthew Hopkins’s 1645 East Anglian panic.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'stuarts_civil_war',
        lessonIndex: 3,
        title: 'A World Turned Upside Down · Enquiry 4: Fear in the Villages — Witchcraft Trials',
      },
    ],
    connected: [
      { id: 'scw_03', reason: 'Place hostile newsbook woodcuts beside soldiers’ pocket scripture from the same year' },
      { id: 'scw_05', reason: 'See how propaganda hardened attitudes toward King Charles I himself' },
    ],
  },

  scw_05: {
    id: 'scw_05',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'Regicide, January 1649',
    sortYear: 1649,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Oil on canvas portrait · Painted from life sketches, January 1649',
    alt: 'Edward Bower’s dark oil portrait of King Charles I seated in a red velvet chair at his 1649 trial, wearing a tall wide-brimmed black hat, black cloak, blue Garter sash, and gripping folded white papers.',
    hook: 'Why did King Charles I refuse to take off his tall black hat throughout his entire trial in Westminster Hall?',
    journeySummary: 'Westminster Hall, London · January 1649',
    location: { place: 'Westminster Hall, London', coords: [-0.125, 51.5] },
    hideLabelPrompt:
      'Look at the tall black hat firmly on the king’s head and the folded paper in his right hand. Why did refusing a simple polite gesture become Charles’s fiercest courtroom weapon?',
    wallLabel:
      'Sketched inside Westminster Hall in January 1649, Edward Bower’s portrait shows Charles I dressed in sombre black, clutching his defence notes while refusing to remove his wide-brimmed hat. By keeping his hat on, the king denied that any earthly court had legal authority to try an anointed monarch.',
    chapters: [
      {
        heading: 'A Hat as Legal Protest',
        body: 'In Stuart England, removing your hat acknowledged a superior’s authority. Charles sat covered before his accusers to declare Parliament’s High Court of Justice unlawful.',
      },
      {
        heading: 'A World Turned Upside Down',
        body: 'When the executioner’s axe fell outside Banqueting House on 30 January 1649, Britain abolished monarchy and lived as a turbulent republic for eleven years.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'stuarts_civil_war',
        lessonIndex: 4,
        title: 'A World Turned Upside Down · Enquiry 5: Cromwell, Ireland & The Republic',
      },
    ],
    connected: [
      { id: 'scw_06', reason: 'Jump forty years ahead to a crown formally limited by Parliament in 1689' },
      { id: 'scw_03', reason: 'Connect the army’s political awakening to the king’s 1649 trial' },
    ],
  },

  scw_06: {
    id: 'scw_06',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'The 1689 Settlement',
    sortYear: 1689,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Multi-panel Dutch copperplate engraving · April 1689',
    alt: 'Romeyn de Hooghe’s 1689 Dutch broadsheet engraving featuring twin crowned portraits of William III and Mary II at top, their Westminster Abbey coronation and oath in the centre, and a long numbered procession below.',
    hook: 'Why did England crown two monarchs side by side in 1689—and make them swear a brand-new oath?',
    journeySummary: 'Westminster Abbey · Engraved in Amsterdam, April 1689',
    location: { place: 'Westminster Abbey, London', coords: [-0.127, 51.499] },
    hideLabelPrompt:
      'Look at the two equal crowned portraits at the top and the kneeling oath scene on the middle left. How had the rules of English kingship changed since James I arrived in 1603?',
    wallLabel:
      'Commissioned in Amsterdam for the 1689 coronation, Romeyn de Hooghe’s copperplate celebrates joint monarchs William III and Mary II replacing James II. Where earlier Stuarts claimed Divine Right, England’s new Bill of Rights forced monarchs to accept constitutional limits and regular elections.',
    chapters: [
      {
        heading: 'Equal Crowns, Written Limits',
        body: 'Parliament offered the throne jointly to William and Mary alongside the 1689 Bill of Rights, barring monarchs from suspending statutes or raising taxes without elected consent.',
      },
      {
        heading: 'Completing the 1603–1689 Arc',
        body: 'Across eighty-six years of plot, civil war, republic, and revolution, the balance of British government shifted permanently away from absolute kingship toward Parliament.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'stuarts_civil_war',
        lessonIndex: 5,
        title: 'A World Turned Upside Down · Enquiry 6: Plague, Fire & the 1689 Settlement',
      },
    ],
    connected: [
      { id: 'scw_05', reason: 'Contrast Charles I’s defiance in 1649 with William and Mary’s parliamentary oath' },
      { id: 'kmb_04', reason: 'Compare James II’s 1686 gold coinage with the 1689 revolution that replaced him' },
    ],
  },
};
