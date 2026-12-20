/**
 * Museum V2 — Curated Unit Sidecar: `weimar_nazi_germany` (GCSE)
 * Pearson Edexcel Paper 3: Weimar and Nazi Germany, 1918–39 (6 Exhibits)
 */

export const WEIMAR_NAZI_GERMANY_CURATED = {
  wng_01: {
    id: 'wng_01',
    wing: 'Trade & Money',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1921,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '27 mm wide · roughly the size of a 10p coin',
    alt: 'Obverse and reverse of a reddish-brown fired stoneware token on a dark speckled ground: one face reads “HOCHBAHN / 40 / HAMBURG” inside a scalloped rim, while the reverse shows a winged child above Meissen’s tiny crossed swords.',
    hook: 'Germany’s luxury porcelain kilns fired clay tram coins two years before 1923 hyperinflation.',
    journeySummary: '2 stops · Meissen to Hamburg',
    location: { place: 'Hamburg, Germany', coords: [9.9937, 53.5511] },
    hideLabelPrompt:
      'Look closely at the terracotta-brown texture, the bold “HOCHBAHN / 40 / HAMBURG” lettering, and the tiny crossed swords tucked beneath the winged figure on the back. Why did commuters on Hamburg’s elevated railway pay fares in fired clay rather than metal in 1921?',
    wallLabel:
      'Warm terracotta clay replaces silver or bronze in this scalloped 27-millimetre disc, stamped “HOCHBAHN 40 HAMBURG” on one side and Meissen’s crossed swords beneath a winged figure on the other. In 1921, post-war metal shortages and early inflation made copper and nickel coins worth more melted down than spent—forcing Hamburg’s elevated railway to order emergency ceramic “Notgeld” from Meissen’s porcelain kilns.',
    chapters: [
      {
        heading: 'Small Change Vanishing Before the Ruhr Crisis',
        body:
          'Textbooks often illustrate Weimar inflation solely with 1923 wheelbarrows of trillion-mark notes. Yet this 1921 stoneware 40-pfennig token proves public confidence in small change was already cracking two years earlier, as metal hoarding forced municipalities, tramways, and factories across Germany to improvise local emergency money (“Notgeld”) in porcelain, cardboard, and leather.',
      },
      {
        heading: 'Porcelain Kilns Turn to Commuter Fares',
        body:
          'Designed in durable brown Böttger stoneware at the State Porcelain Manufactory in Meissen, this token brought royal ceramic craft into ordinary Hamburg pockets. Even so, a 1921 tram coin reveals early currency strain rather than the deliberate 1923 Ruhr passive-resistance strikes that later drove runaway hyperinflation.',
      },
    ],
    journey: {
      title: 'From Meissen Kilns to Hamburg Commuters',
      subtitle:
        'Fired in 1921 at the State Porcelain Manufactory in Meissen for Hamburg’s Hochbahn elevated railway; surviving specimen recorded in a private numismatic collection.',
      stops: [
        {
          label: '1. Meissen Porcelain Manufactory',
          place: 'Meissen, Saxony, Germany',
          coords: [13.4706, 51.1636],
          date: '1921',
          note: 'Fired in brown Böttger stoneware bearing the Meissen crossed-swords mintmark beneath the winged figure.',
        },
        {
          label: '2. Hamburg Hochbahn Network',
          place: 'Hamburg, Germany',
          coords: [9.9937, 53.5511],
          date: '1921–1923',
          note: 'Issued as 40-pfennig emergency transit currency before 1923 hyperinflation rendered pfennig denominations worthless.',
        },
      ],
      branches: [],
    },
    lessons: [
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'weimar_nazi_germany',
        lessonIndex: 1,
        title: 'Weimar & Nazi Germany · KT 1.2: Early Challenges to the Republic, 1919–1923',
      },
    ],
    connected: [
      {
        id: 'wng_02',
        reason: 'Contrast 1921 emergency clay tokens with the silver Reichsmark minted at Weimar’s 1929 peak',
      },
      {
        id: 'mwc_02',
        reason: 'Compare Weimar’s improvised clay Notgeld with medieval silver coinage stretched across trade routes',
      },
    ],
  },

  wng_02: {
    id: 'wng_02',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1929,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '30 mm wide · slightly larger than a 50p coin',
    alt: 'Circular silver coin on a plain white background showing a bare right hand raised in a two-fingered oath inside an arch, ringed by “TREUE DER VERFASSUNG” and dated “1919·1929 / 11. AUGUST / G” below.',
    hook: 'Two fingers raised in silver—pleading for constitutional loyalty weeks before 1929’s crash.',
    journeySummary: 'Karlsruhe, Germany · State Mint “G”',
    location: { place: 'Karlsruhe, Germany', coords: [8.4037, 49.0069] },
    hideLabelPrompt:
      'Focus on the bare right hand raised with two extended fingers inside the arch, the rim motto “TREUE DER VERFASSUNG”, and the date “11. AUGUST” below. Why did the republic feel compelled to stamp a loyalty oath onto silver in August 1929?',
    wallLabel:
      'A bare right hand rises inside a classical arch, two fingers extended in a sworn “Schwurhand” oath beneath the rim motto “TREUE DER VERFASSUNG” (“Loyalty to the Constitution”). Struck in Karlsruhe on 11 August 1929 for the Weimar Constitution’s tenth anniversary, this 3-Reichsmark silver piece celebrated Stresemann’s recovery—just weeks before his death and October’s Wall Street Crash.',
    chapters: [
      {
        heading: 'Celebration Masking Brittle Consensus',
        body:
          'At first glance, the 1924 Dawes Plan, the 1925 Locarno Pact, and rising factory output suggest Weimar had stabilised by 1929. Yet pressing an explicit plea for constitutional loyalty onto pocket silver betrays how fiercely monarchists, communists, and radical nationalists still rejected the 1919 democratic settlement.',
      },
      {
        heading: 'Weeks Before Stresemann’s Death and Wall Street',
        body:
          'Issued on Constitution Day, 11 August 1929, the Karlsruhe coin caught the final summer of Weimar’s “Golden Twenties” before Gustav Stresemann died on 3 October and American loans were recalled. Preserved today in an unattributed numismatic collection, an official silver tribute reveals state hopes—not how quickly Depression unemployment shattered moderate voters.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'weimar_nazi_germany',
        lessonIndex: 2,
        title: 'Weimar & Nazi Germany · KT 1.3: The Recovery of the Republic, 1924–1929',
      },
    ],
    connected: [
      {
        id: 'wng_01',
        reason: 'Follow German money from 1921 emergency clay pfennigs to 1929 silver Reichsmarks',
      },
      {
        id: 'wng_03',
        reason: 'Watch the 1929 constitutional oath fracture across twenty-two rival lists on a 1932 ballot',
      },
    ],
  },

  wng_03: {
    id: 'wng_03',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1932,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~32 cm tall · taller than an A4 sheet',
    alt: 'Aged cream paper Reichstag election ballot for Württemberg in black Gothic type on a perforated grey museum mount, listing 22 parties down to number 29 with a handwritten “X” marked in circle 2 for the Social Democrats.',
    hook: 'Twenty-two party lists on one ballot—and a voter’s “X” crossed against Hitler in November 1932.',
    journeySummary: 'Stuttgart · HL-senteret, Oslo',
    location: { place: 'Stuttgart (Württemberg), Germany', coords: [9.1829, 48.7758] },
    hideLabelPrompt:
      'Scan down the twenty-two numbered rows from line 1 (“Hitlerbewegung”) to line 29, then pause on circle 2 beside “Sozialdemokratische Partei Deutschlands”. What does that pencilled cross—and the crowd of tiny Depression splinter lists below—reveal about November 1932?',
    wallLabel:
      'Twenty-two party lines crowd this tall cream ballot printed in black Gothic type for Württemberg’s 6 November 1932 Reichstag election. While “Nationalsozialistische Deutsche Arbeiter-Partei (Hitlerbewegung)” tops row 1, this voter marked a clear “X” in circle 2 for the Social Democrats—and lists 9a (“Unemployed Front”) and 27 (“Inflation Victims”) show how Depression grievances splintered parliament.',
    chapters: [
      {
        heading: 'Proportional Paralysis Without a Nazi Majority',
        body:
          'Election bar charts often make Hitler’s rise look unstoppable. Yet this physical ballot captures two realities simultaneously: proportional representation let twenty-two rival factions split the Reichstag, while the NSDAP itself fell from 230 seats in July 1932 to 196 in November—still far short of an outright majority.',
      },
      {
        heading: 'From a Württemberg Booth to Oslo’s Archive',
        body:
          'Cast in the Württemberg-Sigmaringen constituency, this surviving sheet is displayed today at Oslo’s HL-senteret (intervening private hands unrecorded). One voter’s ballot proves anti-Nazi resistance persisted at the polls in November 1932, though paper ballots alone cannot show the secret Villa Schröder intrigue that handed Hitler the chancellorship in January 1933.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'weimar_nazi_germany',
        lessonIndex: 6,
        title: 'Weimar & Nazi Germany · KT 2.3: The Growth of Nazi Support, 1929–1932',
      },
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'weimar_nazi_germany',
        lessonIndex: 7,
        title: 'Weimar & Nazi Germany · KT 2.4: Hitler’s Appointment as Chancellor, 1932–1933',
      },
    ],
    connected: [
      {
        id: 'wng_02',
        reason: 'Compare the 1929 silver constitutional oath with the splintered 1932 party ballot',
      },
      {
        id: 'aor_06',
        reason: 'Pair a marked Weimar ballot with suffragette protest stamped onto Edwardian bronze',
      },
    ],
  },

  wng_04: {
    id: 'wng_04',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1936,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '27 cm tall · 450 g · compact brushed stainless steel',
    alt: 'Brushed silver-grey steel cylinder and circular burner dish mounted inside a dark crimson museum case, engraved around the top rim “ALS DANK DEM TRÄGER * ORGANISATIONS-KOMITEE FÜR DIE XI. OLYMPIADE BERLIN 1936 *”.',
    hook: 'Krupp armaments steel disguised as ancient Greek fire for Hitler’s 1936 Olympic stage.',
    journeySummary: 'Berlin 1936 · Olympic Museum, Lausanne',
    location: { place: 'Berlin, Germany', coords: [13.405, 52.52] },
    hideLabelPrompt:
      'Look down at the gleaming circular burner dish and read the German engraving circling its rim: “ALS DANK DEM TRÄGER * ORGANISATIONS-KOMITEE FÜR DIE XI. OLYMPIADE BERLIN 1936 *”. Why did the Nazi regime invent the modern Olympic torch relay—and hire Krupp steelmakers to build it?',
    wallLabel:
      'Gleaming inside a crimson showcase, this brushed Nirosta stainless-steel burner plate carries the engraved dedication “As thanks to the bearer · Berlin 1936”. Designed by sculptor Walter Lemcke and forged by armaments giant Krupp, 3,840 such torches launched the first modern Olympic torch relay—linking Nazi Germany to classical Greece and industrial precision while anti-Jewish signs were briefly hidden from foreign tourists.',
    chapters: [
      {
        heading: 'Classical Pageantry Over Armaments Steel',
        body:
          'No Olympic Games before 1936 had ever staged a relay from Olympia. Paired with Joseph Goebbels’s propaganda apparatus and Leni Riefenstahl’s cameras, Krupp’s precision steel torches projected peaceful internationalism and German technical mastery to foreign visitors, masking rearmament and police-state terror behind sport.',
      },
      {
        heading: 'What the Shopfront Leaves Unsaid',
        body:
          'Preserved today at The Olympic Museum in Lausanne, this commemorative torch records the regime’s polished global facade and athletes’ compliance—not Jesse Owens’s four track golds or the Gestapo “protective custody” camps operating out of foreign sight.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'weimar_nazi_germany',
        lessonIndex: 10,
        title: 'Weimar & Nazi Germany · KT 3.3: Controlling and Influencing Attitudes, 1933–1939',
      },
    ],
    connected: [
      {
        id: 'wng_05',
        reason: 'Compare Olympic propaganda built for foreign cameras with Winterhilfswerk badges enforced on German streets',
      },
      {
        id: 'wng_03',
        reason: 'Contrast open multi-party competition in 1932 with choreographed single-party spectacle in 1936',
      },
    ],
  },

  wng_05: {
    id: 'wng_05',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1935,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~4 cm tall · roughly the height of a matchbox',
    alt: 'Rectangular silver-framed cream cloth pin badge on dark woven fabric, embroidered with an orange-and-brown smiling jester playing a lute beside cursive red-brown text “Willst Du rechte Freud’ so mildere Anderer Leid!” and dark Gothic “W.H.W. 1935/36”.',
    hook: 'A cheerful embroidered jester pin that turned winter charity into a coat-lapel loyalty test.',
    journeySummary: 'Germany · Auckland Museum',
    location: { place: 'Germany', coords: [10.4515, 51.1657] },
    hideLabelPrompt:
      'Trace the cheerful orange-and-brown jester strumming a lute beside the stitched motto “Willst Du rechte Freud’ so mildere Anderer Leid!” and the date “W.H.W. 1935/36”. Why did a dictatorship boasting of economic recovery watch coats closely for pins like this?',
    wallLabel:
      'Stitched inside a ribbed silver frame on cream fabric, a smiling orange-and-brown jester strums a lute above “W.H.W. 1935/36” and the rhyme “If you wish true joy, soothe another’s suffering”. Sold on winter streets across Nazi Germany by Winterhilfswerk collectors, this cheerful pin masked “Guns before Butter” welfare squeezes—turning charity into a visible test of Nazi Volksgemeinschaft loyalty.',
    chapters: [
      {
        heading: 'Guns Before Butter on Ordinary Coat Lapels',
        body:
          'As rearmament and the 1936 Four-Year Plan claimed rising shares of state spending, Nazi leaders shifted poor relief onto workers through wage deductions and insistent Winterhilfswerk (“Winter Relief”) collections. Walking past Hitler Youth collection tins without wearing that month’s tiny badge invited immediate suspicion from neighbours and Block Wardens.',
      },
      {
        heading: 'What a Pocket Pin Cannot Measure',
        body:
          'Now held at Auckland War Memorial Museum (1996.71.385, transit from Germany unrecorded), this miniature embroidery proves domestic hardship persisted beneath Nazi boom headlines. Yet a surviving lapel badge cannot show how “invisible unemployment” hid dismissed Jews, women, and conscripted men from official job figures.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'weimar_nazi_germany',
        lessonIndex: 14,
        title: 'Weimar & Nazi Germany · KT 4.3: Employment and Living Standards, 1933–1939',
      },
    ],
    connected: [
      {
        id: 'wng_04',
        reason: 'Pair street-level Winterhilfswerk conformity with the regime’s polished 1936 Olympic stage',
      },
      {
        id: 'iww2_02',
        reason: 'Compare coerced Volksgemeinschaft lapel badges with everyday civilian preparedness in 1941 Britain',
      },
    ],
  },

  wng_06: {
    id: 'wng_06',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1939,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'solemn',
    scale: '~15 cm tall · roughly the size of a modern passport',
    alt: 'Open German passport booklet on a dark background: the patterned right page reads “DEUTSCHES REICH” above an eagle-and-swastika seal, Stettin police stamp, a large stamped “J” dated “3.4.39” beside “REISEPASS”, and handwritten “Israel” before “Siegfried Jacobsberg”.',
    hook: 'One Stettin police stamp—a giant “J” and forced name “Israel”—marks state exclusion before exile.',
    journeySummary: 'Stettin · USHMM Collection',
    location: { place: 'Stettin, Germany (now Szczecin, Poland)', coords: [14.5528, 53.4285] },
    hideLabelPrompt: '',
    wallLabel:
      'A bold “J” stamped beside “REISEPASS” carries the inked date “3.4.39”, while faint handwriting slips “Israel” ahead of “Siegfried Jacobsberg” beneath the Stettin Police President’s swastika seal. Issued under Nazi decrees of August 1938 and October 1938—the latter introduced after Swiss officials sought a border marker—this passport carried Jacobsberg to visa-free Shanghai in June 1939.',
    chapters: [
      {
        heading: 'When Paperwork Became a Border Trap',
        body:
          'Following the November 1938 Kristallnacht pogrom and the failed Evian Conference, most Western nations kept strict refugee quotas closed. By forcing German Jews to carry passports stamped with a red “J” (shown here in monochrome archive copy) and the added name “Israel” or “Sara”, Nazi police and foreign frontier controls combined to turn identity papers into barriers.',
      },
      {
        heading: 'Flight to Shanghai and Limits of One Document',
        body:
          'Preserved today at the United States Holocaust Memorial Museum, passport J. 34/37 documents Siegfried Jacobsberg’s narrow pre-war escape to Shanghai in June 1939 (exact transit stages unrecorded). Yet a single pre-war travel booklet reflects bureaucratic persecution before September 1939—not the separate persecution of disabled people, Roma and Sinti, or wartime genocide.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'weimar_nazi_germany',
        lessonIndex: 15,
        title: 'Weimar & Nazi Germany · KT 4.4: The Persecution of Minorities, 1933–1939',
      },
    ],
    connected: [],
  },
};
