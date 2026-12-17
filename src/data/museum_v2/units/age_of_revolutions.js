/**
 * Museum V2 — Curated Unit Sidecar: `age_of_revolutions` (Exhibits `aor_01`–`aor_05`)
 * Paired with `aor_06` (Votes for Women Defaced Penny) in `pilot_curated.js` for 6/6 unit completion.
 */

export const AGE_OF_REVOLUTIONS_CURATED = {
  aor_01: {
    id: 'aor_01',
    wing: 'Everyday Life',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1789,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~23 cm wide · size of an everyday dinner plate',
    alt: 'Scalloped off-white glazed earthenware plate from Nevers painted with a dark-edged blue and ochre central cockade rosette inside a yellow ring of green leaves and yellow-dotted rim arches.',
    hook: 'Everyday Nevers pottery stamped with revolutionary cockades for French kitchen tables.',
    journeySummary: 'Nevers · Musée Carnavalet, Paris',
    location: { place: 'Nevers, France', coords: [3.1575, 46.9896] },
    hideLabelPrompt:
      'Look at the concentric blue, ochre, and brown rosette framed by green leaves and yellow rim dots. No royal crown or fleur-de-lis appears anywhere. Why did French potters paint political cockades onto cheap dinner plates in 1789?',
    wallLabel:
      'A bold hand-painted rosette sits at the centre of this scalloped Nevers dish, ringed by green leaves instead of royal crests. Between 1789 and 1792, French potters fired thousands of cheap “faïence patriotique” plates while aristocratic silver was melted down to fund wars—letting bakers, artisans, and village households display support for the Revolution at supper.',
    chapters: [
      {
        heading: 'When Royal Silver Went Into the Melting Pot',
        body:
          'In 1789, France faced national bankruptcy, and wealthy nobles were pressured to surrender silver tableware to the National Assembly. Affordable tin-glazed earthenware from Nevers workshops stepped into the gap—turning everyday bowls, jugs, and scalloped plates into cheap emblems of citizenship for ordinary households.',
      },
      {
        heading: 'What a Surviving Plate Cannot Reveal About Loyalty',
        body:
          'Potters stamped cockades, liberty caps, and slogans because they sold fast in uncertain times, not always from personal radicalism. A single survivor at Paris’s Musée Carnavalet shows what workshops produced, while leaving open whether a family ate off it with pride or cautious conformity.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'age_of_revolutions',
        lessonIndex: 0,
        title: 'Age of Revolutions · Enquiry 1: The Fall of the Old Regime (1789)',
      },
    ],
    connected: [
      {
        id: 'aor_02',
        reason: 'Follow France’s financial crisis from melted silver to paper assignat banknotes',
      },
      {
        id: 'fbe_04',
        reason: 'Compare French patriotic plates with American colonial Stamp Act protest teapots',
      },
    ],
  },

  aor_02: {
    id: 'aor_02',
    wing: 'Trade & Money',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1792,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~13 cm wide · roughly the size of a modern banknote',
    alt: 'Cream-coloured 1792 French paper assignat for ten livres printed in black ink on a grey background, carrying the decree of 24 October 1792, Year 1 of the Republic, and a death-penalty warning against counterfeiting.',
    hook: 'Paper money backed by seized Church land—until overprinting sparked Paris bread riots.',
    journeySummary: 'Paris · Rijksmuseum, Amsterdam',
    location: { place: 'Paris, France', coords: [2.3522, 48.8566] },
    hideLabelPrompt:
      'Read the top cartouche—“L’AN 1er DE LA RÉPUBLIQUE”—and the grim line along the bottom threatening forgers with death. There is no monarch’s portrait anywhere. Why did printing millions of notes like this drive up bread prices?',
    wallLabel:
      'Across the top, fine French print announces the decree of 24 October 1792, “Year 1 of the Republic”, while the foot threatens counterfeiters with death. Issued weeks after France abolished the monarchy, this ten-livre assignat replaced royal coins with paper backed by seized Church land—until wartime overprinting sank its value and fuelled calls for price controls and Terror.',
    chapters: [
      {
        heading: 'How Confiscated Abbey Land Became Paper Money',
        body:
          'When France’s revolutionary government could no longer borrow gold, deputies seized Catholic Church estates and printed assignats as IOUs backed by land sales. At first the scheme steadied national debts, yet war against Austria, Prussia, and Britain soon tempted ministers to print billions more livres than land could ever cover.',
      },
      {
        heading: 'Bread Queues, Radical Politics, and Caribbean Crisis',
        body:
          'As paper assignats lost two-thirds of their buying power by 1793, Paris sans-culottes demanded Robespierre’s Law of the Maximum to cap loaf prices. Meanwhile, war across the Atlantic and enslaved fighters in Saint-Domingue pushed the same French Republic to abolish slavery in February 1794.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'age_of_revolutions',
        lessonIndex: 1,
        title: 'Age of Revolutions · Enquiry 2: Liberty, Equality and the Terror (1791–1794)',
      },
    ],
    connected: [
      {
        id: 'fbe_05',
        reason: 'Compare French Republic assignats with collapsing American Revolutionary paper dollars',
      },
      {
        id: 'aor_01',
        reason: 'Trace the French Revolution from 1789 ceramic cockades to 1792 paper money',
      },
    ],
  },

  aor_03: {
    id: 'aor_03',
    wing: 'Everyday Life',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1794,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~5.5 cm wide · fits inside a waistcoat pocket',
    alt: 'Open-faced silver decimal pocket watch on a black background featuring a twin 24-hour Roman outer ring, an inner 1-to-10 Arabic decimal hour ring, and a 30-day calendar dial marked 1. DECADE, 2. DECADE, and 3. DECADE.',
    hook: 'Ten hours a day, ten days a week—how revolutionaries tried to abolish Sunday.',
    journeySummary: 'Single site · Paris',
    location: { place: 'Paris, France', coords: [2.3553, 48.8665] },
    hideLabelPrompt:
      'Look at the three nested dials on this pocket watch: twin Roman I–XII rings on the rim, Arabic numerals 1–10 inside, and red numbers 10, 20, and 30 beside “DECADE”. Why would a watchmaker build two rival ways of telling time onto one face?',
    wallLabel:
      'Three separate rings crowd this pale watch face: twin Roman I–XII tracks around the edge, Arabic hours 1 to 10 beneath them, and a 30-day inner ring marked “1. DECADE”, “2. DECADE”, and “3. DECADE”. French revolutionaries replaced seven-day Christian weeks and twelve-hour clocks with decimal time, yet citizens hated losing Sundays until Napoleon scrapped the calendar.',
    chapters: [
      {
        heading: 'Remaking Time Alongside Metres and Kilograms',
        body:
          'Revolutionary scientists wanted every measurement in daily life built on tens, inventing both the metric system of metres and grams and a rational Republican calendar. Days held 10 decimal hours of 100 decimal minutes, while months were renamed after seasons and split into three ten-day weeks called décades.',
      },
      {
        heading: 'Why Napoleon Kept the Metre but Ditched the Watch',
        body:
          'Cutting Sundays out of the week meant workers got one rest day in ten instead of one in seven, sparking quiet resentment across farms and workshops. When Napoleon Bonaparte took power and struck his 1801 Concordat with the Catholic Church, he kept popular metric weights and clear law codes while restoring traditional seven-day weeks in 1806.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'age_of_revolutions',
        lessonIndex: 2,
        title: 'Age of Revolutions · Enquiry 3: Napoleon Bonaparte (1799–1815)',
      },
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'age_of_revolutions',
        lessonIndex: 1,
        title: 'Age of Revolutions · Enquiry 2: Liberty, Equality and the Terror (1791–1794)',
      },
    ],
    connected: [
      {
        id: 'aor_02',
        reason: 'Both objects show the French Republic reshaping everyday coins, dates, and habits',
      },
      {
        id: 'was_05',
        reason: 'Compare Enlightenment decimal timekeeping with 19th-century scientific precision instruments',
      },
    ],
  },

  aor_04: {
    id: 'aor_04',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1909,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~40 cm game board · designed for a family parlour table',
    alt: 'Museum display of the Pank-A-Squith suffrage board game showing fanned illustrated cards of police, 10 Downing Street, and Holloway Prison beneath six wooden cutout figures including Selina Cooper, Millicent Garrett Fawcett, Emmeline and Christabel Pankhurst, Hannah Mitchell, and Sophia Duleep Singh.',
    hook: 'Suffragettes turned street battles with Prime Minister Asquith into a parlour game.',
    journeySummary: 'Single site · Manchester',
    location: { place: 'Manchester, England', coords: [-2.253, 53.4814] },
    hideLabelPrompt:
      'Spot the six painted figures standing behind these fanned game cards—including northern mill workers Selina Cooper and Hannah Mitchell alongside Princess Sophia Duleep Singh. Down on the cards, look for No. 10 Downing Street and Holloway Prison. Why turn political conflict into a family game?',
    wallLabel:
      'Fanned in an arc below six wooden campaigner figures, bright Edwardian game cards depict police lines, “No 10 Tradesman’s Entrance”, and Holloway Prison. Sold in WSPU shops around 1909, Pank-A-Squith poked fun at Prime Minister Asquith while raising funds—and bringing suffrage arguments, from working-class mill towns to aristocratic drawing rooms, onto family tables.',
    chapters: [
      {
        heading: 'Working-Class Organisers and Global Voices on One Board',
        body:
          'In this People’s History Museum display, modern learning figures place Selina Cooper and Hannah Mitchell—northern working-class campaigners who knew poverty and factory shifts firsthand—alongside Millicent Garrett Fawcett, the Pankhursts, and Princess Sophia Duleep Singh. Winning the vote drew together Chartist-style working-class pressure, constitutional petitioning, and WSPU publicity.',
      },
      {
        heading: 'Why Merchandise Mattered to the Suffrage Campaign',
        body:
          'At two shillings and sixpence, Pank-A-Squith was priced mainly for comfortable middle-class households rather than low-paid cotton workers. Yet WSPU high-street shops selling games, tea sets, scarves, and newspapers paid full-time organisers’ wages and kept Votes for Women visible inside ordinary parlours.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'age_of_revolutions',
        lessonIndex: 4,
        title: 'Age of Revolutions · Enquiry 5: From Petitions to “Deeds, Not Words” (1866–1910)',
      },
    ],
    connected: [
      {
        id: 'aor_05',
        reason: 'See the real silver prison badge behind the Holloway Prison square on this board',
      },
      {
        id: 'aor_06',
        reason: 'Compare parlour board-game propaganda with pocket-change coin stamping',
      },
    ],
  },

  aor_05: {
    id: 'aor_05',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1912,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~2.5 cm wide · roughly the size of a 10p coin',
    alt: 'Silver Holloway Prison brooch shaped like a chained parliamentary portcullis overlaid with a purple, white, and green enamelled convict broad arrow, pinned to a purple, green, and white ribbon.',
    hook: 'Cardiff teacher Margaret Haly’s silver prison badge—worn like a wartime medal.',
    journeySummary: '3 stops · London to Aberystwyth',
    location: { place: 'Cardiff, Wales', coords: [-3.1791, 51.4816] },
    hideLabelPrompt:
      'Look at the tiny metal spikes and chains of Parliament’s portcullis gate, crossed right through the middle by a purple, white, and green arrow. Why would an ex-prisoner pin a convict’s broad-arrow mark onto a silk ribbon and wear it in public?',
    wallLabel:
      'A miniature silver portcullis flanked by fine chains sits on a purple, green, and white ribbon, pierced across the centre by a three-colour convict arrow. Designed by Sylvia Pankhurst and awarded to Cardiff teacher Margaret Haly after her 1912 jail term, the Holloway Brooch flipped prison disgrace into militant pride—honouring women who endured hunger strikes.',
    chapters: [
      {
        heading: 'Flipping the Prison Broad Arrow Into a Badge of Courage',
        body:
          'Victorian and Edwardian convicts wore uniforms stamped with broad arrows to mark social shame. Sylvia Pankhurst deliberately set that convict arrow in purple, white, and green enamel right over the House of Commons portcullis—turning Holloway Prison cells into what Christabel Pankhurst called the women’s “Victoria Cross”.',
      },
      {
        heading: 'Militant Pride Versus Constitutional Suffragists',
        body:
          'Margaret Haly’s brooch captures fierce solidarity among WSPU hunger strikers ahead of the 1913 Cat and Mouse Act. Yet a single medal cannot speak for the tens of thousands of law-abiding NUWSS suffragists across Wales, England, and Scotland who rejected prison militancy and kept campaigning through petitions and MPs.',
      },
    ],
    journey: {
      title: 'From Holloway Prison to Wales',
      subtitle:
        'Awarded to Cardiff schoolteacher Margaret Haly after her 1912 imprisonment and preserved today at the National Library of Wales.',
      stops: [
        {
          label: '1. Holloway Prison, London',
          place: 'London, England',
          coords: [-0.1235, 51.554],
          date: '1912',
          note: 'Margaret Haly was imprisoned in Holloway for suffrage militancy; WSPU awards ceremonies honoured released prisoners.',
        },
        {
          label: '2. Cardiff',
          place: 'Cardiff, Wales',
          coords: [-3.1791, 51.4816],
          date: '1912 Onwards',
          note: 'Kept by Cardiff teacher Margaret Haly as a personal memento of her suffrage activism.',
        },
        {
          label: '3. National Library of Wales (Today)',
          place: 'Aberystwyth, Wales',
          coords: [-4.0692, 52.4143],
          date: 'Archive Collection',
          note: 'Preserved in the National Library of Wales collections in Aberystwyth.',
        },
      ],
      branches: [],
    },
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'age_of_revolutions',
        lessonIndex: 5,
        title: 'Age of Revolutions · Enquiry 6: Militancy, Martyrdom & Backlash (1909–1914)',
      },
    ],
    connected: [
      {
        id: 'aor_06',
        reason: 'Both militant artefacts challenged Parliament during the 1912–1913 escalation',
      },
      {
        id: 'aor_04',
        reason: 'Compare the real Holloway Brooch with the prison square in Pank-A-Squith',
      },
    ],
  },
};
