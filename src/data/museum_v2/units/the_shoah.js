/**
 * Museum V2 — Wave 9 Dedicated Solemn Archival Wing: `the_shoah` (6 Exhibits)
 *
 * Every exhibit here carries the invisible `tone: 'solemn'` flag:
 *  - No visible "Solemn" pill/badge anywhere in UI copy
 *  - `hideLabelPrompt: ''` (disables Hide Label slow-looking game prompt)
 *  - `connected: []` (omits Connected Objects Across History; zero cross-linking)
 *  - Excluded automatically when `ks2Only` (Ages 7–11 safeguarding fence) is active
 */

export const THE_SHOAH_COLLECTION_META = {
  unitId: 'the_shoah',
  title: 'The Shoah (1933–1948)',
  keyStage: 'KS3',
  era: '1926–1948',
};

export const THE_SHOAH_CURATED = {
  shoah_01: {
    id: 'shoah_01',
    unitId: 'the_shoah',
    unitTitle: THE_SHOAH_COLLECTION_META.title,
    title: 'Vilna Yiddish Children’s Monthly “Grininke beymelekh” (October 1926)',
    date: 'October 1926',
    image: '/images/the_shoah/shoah_gr0_vilna_yiddish_youth_journal_1926.jpg',
    archiveName: 'YIVO Institute / National Library of Israel (Public Domain)',
    archiveUrl: 'https://www.yivo.org/',
    institutionType: 'museum',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1926,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    tone: 'solemn',
    scale: '24 cm × 17 cm · illustrated monthly children’s magazine',
    alt: 'Cream newsprint cover of Grininke beymelekh No. 1 (October 1926, Wilno) showing three boys playing beneath birch trees beside Yiddish poetry and a table of contents.',
    hook: 'Three children under birch trees on a 1926 Vilna Yiddish magazine cover—before persecution began.',
    journeySummary: 'Vilna (Vilnius), 1926',
    location: { place: 'Vilnius (Interwar Wilno)', coords: [25.2797, 54.6872] },
    hideLabelPrompt: '',
    wallLabel:
      'A crisp woodcut of three Jewish boys beneath slender birch trees anchors Issue 1 of Grininke beymelekh (“Little Green Trees”), printed in October 1926 at “Wilno, Stefańska 24” for 50 groszy. Published by the New Yiddish Folk School, this illustrated children’s magazine grounds the Shoah in vibrant pre-war European Jewish culture, poetry, and schools before Nazi destruction.',
    chapters: [
      {
        heading: 'Beginning With Life, Not Only Destruction',
        body:
          'Studying the Shoah solely through German perpetrator photographs shrinks millions of European Jews into anonymous victims. Children’s magazines like Grininke beymelekh reveal young readers singing folk songs, attending modern secular Yiddish classrooms, and arguing over science stories across interwar Poland and Lithuania.',
      },
      {
        heading: 'Why Vilna Was Called the “Jerusalem of Lithuania”',
        body:
          'In 1926, Jewish publishers, actors, poets, and scholars made Vilna (modern Vilnius) a vibrant capital of Yiddish learning anchored by the YIVO research institute. Out of more than 60,000 Jews living in Vilna on the eve of the Second World War, over ninety percent were murdered between 1941 and 1944.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'the_shoah',
        lessonIndex: 0,
        title: 'The Shoah · Pre-War Diversity & Antisemitism',
      },
    ],
    connected: [],
  },

  shoah_02: {
    id: 'shoah_02',
    unitId: 'the_shoah',
    unitTitle: THE_SHOAH_COLLECTION_META.title,
    title: 'Official Nuremberg Laws Racial Classification Chart (“Die Nürnberger Gesetze”)',
    date: 'September 1935',
    image: '/images/nuremberg_laws_chart_1935.jpg',
    archiveName: 'US National Archives (NARA RG 242, Public Domain)',
    archiveUrl: 'https://www.archives.gov/',
    institutionType: 'museum',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1935,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    tone: 'solemn',
    scale: '70 cm × 50 cm · state wall poster printed for offices and schools',
    alt: 'Folded buff German state wall chart titled Die Nürnberger Gesetze in red Gothic lettering with five columns of black-and-white circle diagrams classifying ancestry and forbidding marriage.',
    hook: 'Black-and-white circles reducing human identity and citizenship to state pseudoscience.',
    journeySummary: 'Nuremberg / Berlin, 1935',
    location: { place: 'Nuremberg, Germany', coords: [11.0767, 49.4521] },
    hideLabelPrompt: '',
    wallLabel:
      'Red Gothic lettering—“Die Nürnberger Gesetze”—looms above five columns of shaded circles counting grandparents (Großeltern) and stamping “Ehe verboten” (marriage forbidden) across family trees. Citing the 15 September 1935 Reich Citizenship and Blood Protection decrees, state wall posters like this turned racial antisemitism into everyday legal paperwork long before deportations began.',
    chapters: [
      {
        heading: 'When Law Became a Weapon of Exclusion',
        body:
          'Notice how calmly clinical the bottom-right notice looks: official statute dates from the Reichsgesetzblatt lend courtroom authority to pseudoscientific definitions of blood purity. Notice too that Nazi lawyers classified victims by grandparents’ synagogue membership rather than personal belief.',
      },
      {
        heading: 'How Bureaucratised Diagrams Paved the Road to Persecution',
        body:
          'Once the 1935 charts sorted German citizens into Deutschblütiger, Mischling, and Jude, local officials could systematically bar families from professions, seize passports, and target households on Kristallnacht in November 1938.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'the_shoah',
        lessonIndex: 1,
        title: 'The Shoah · Stripping Rights & Kristallnacht (1933–1939)',
      },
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

  shoah_03: {
    id: 'shoah_03',
    unitId: 'the_shoah',
    unitTitle: THE_SHOAH_COLLECTION_META.title,
    title: 'Star of David Armband Mandated in Occupied Poland',
    date: 'November 1939',
    image: '/images/yellow_badge_armband_poland_1939.jpg',
    archiveName: 'Jewish Historical Institute (ŻIH) / POLIN Museum, Warsaw (Public Domain)',
    archiveUrl: 'https://www.polin.pl/en',
    institutionType: 'museum',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1939,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    tone: 'solemn',
    scale: '10 cm wide cotton band · worn visibly over the right coat sleeve',
    alt: 'White woven cotton armband stamped in faded blue ink with a hand-stencilled six-pointed Star of David, displayed in a dark museum case.',
    hook: 'Stencilled blue ink on white cotton—forcing visible isolation across everyday Polish streets.',
    journeySummary: 'Warsaw, Occupied Poland',
    location: { place: 'Warsaw, Poland', coords: [21.0122, 52.2297] },
    hideLabelPrompt: '',
    wallLabel:
      'Stencilled in uneven blue ink onto a 10-centimetre strip of white cotton fabric, this surviving Star of David armband still shows tiny age spots across its weave. Issued under Nazi Governor-General Hans Frank’s 23 November 1939 decree, armbands forced every Jew aged ten and over in occupied Poland into instant street-level isolation.',
    chapters: [
      {
        heading: 'Marking Neighbours in Plain Sight',
        body:
          'Unlike paper decrees locked in offices, mandatory armbands operated on every tram, bakery queue, and pavement. Refusing to wear the badge carried immediate beating, heavy fines, or imprisonment, turning ordinary winter coats into targets for street humiliation and forced-labour roundups.',
      },
      {
        heading: 'From Public Identification to Sealed Ghettos',
        body:
          'Wearing the armband isolated Jewish families from former neighbours months before brick walls sealed the Warsaw Ghetto in autumn 1940—cutting off wages, rations, and safe movement across the city.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'the_shoah',
        lessonIndex: 2,
        title: 'The Shoah · WWII Outbreak & Ghettoisation (1939–1941)',
      },
    ],
    connected: [],
  },

  shoah_04: {
    id: 'shoah_04',
    unitId: 'the_shoah',
    unitTitle: THE_SHOAH_COLLECTION_META.title,
    title: 'Aluminium Milk Cans & Tin Boxes of the Oneg Shabbat Archive (Warsaw Ghetto)',
    date: '1942–1943',
    image: '/images/oneg_shabbat_milk_can_1942.jpg',
    archiveName: 'Emanuel Ringelblum Jewish Historical Institute (ŻIH), Warsaw / UNESCO Memory of the World',
    archiveUrl: 'https://www.jhi.pl/en',
    institutionType: 'museum',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1942,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    tone: 'solemn',
    scale: '50 cm tall corroded dairy milk cans & metal archive boxes',
    alt: 'Two earth-encrusted corroded aluminium milk cans beside three stacked battered tin boxes unearthed from beneath the ruined Warsaw Ghetto.',
    hook: 'Buried in Warsaw’s ruins so history would not be written only by perpetrators.',
    journeySummary: '68 Nowolipki St, Warsaw',
    location: { place: 'Warsaw Ghetto (68 Nowolipki Street), Poland', coords: [20.9922, 52.2442] },
    hideLabelPrompt: '',
    wallLabel:
      'Pitted with soil rust and cellar damp, these battered tin boxes and two tall aluminium dairy milk cans were excavated beneath the rubble of 68 Nowolipki Street. In 1942–1943, historian Emanuel Ringelblum’s clandestine Oneg Shabbat team sealed diaries, tram tickets, children’s essays, and deportation reports inside so murdered Warsaw Jews could testify in their own words.',
    chapters: [
      {
        heading: 'Archival Resistance Under Siege',
        body:
          'Even while starving and facing deportation trains to Treblinka, dozens of writers, rabbis, teachers, and youth leaders gathered everyday ghetto evidence—poems, soup-kitchen menus, secret underground newspapers, and survivor warnings from Chełmno—determined that evidence would outlive them.',
      },
      {
        heading: 'How Survivors Guided Diggers Back to 68 Nowolipki Street',
        body:
          'Only three core members of Oneg Shabbat survived the war: Hersz Wasser, Bluma Wasser, and Rachel Auerbach. In September 1946, Wasser led diggers through acres of flattened Warsaw brick to unearth ten tin boxes; four years later, builders uncovered these two milk cans in December 1950.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'the_shoah',
        lessonIndex: 2,
        title: 'The Shoah · WWII Outbreak & Ghettoisation (1939–1941)',
      },
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'the_shoah',
        lessonIndex: 4,
        title: 'The Shoah · The "Final Solution" & Armed Resistance (1942–1944)',
      },
    ],
    connected: [],
  },

  shoah_05: {
    id: 'shoah_05',
    unitId: 'the_shoah',
    unitTitle: THE_SHOAH_COLLECTION_META.title,
    title: 'The Höfle Telegram Decrypted British Radio Intercept (11 January 1943)',
    date: '11 January 1943',
    image: '/images/hofle_telegram_intercept_1943.jpg',
    archiveName: 'The National Archives (UK), Kew / Bletchley Park Trust (OGL v3.0)',
    archiveUrl: 'https://www.nationalarchives.gov.uk/',
    institutionType: 'museum',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1943,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    tone: 'solemn',
    scale: 'A5 typewritten Bletchley Park intercept sheet (GPDD 355a)',
    alt: 'Typewritten British Bletchley Park decryption sheet marked GPDD 355a showing SS Major Hermann Höfle’s coded Operation Reinhard report summing 1,274,166 murdered victims by 31 December 1942.',
    hook: 'A cold coded SS radio tally—decrypted at Bletchley Park in January 1943.',
    journeySummary: '2 verified stops · Lublin to Bletchley Park',
    location: { place: 'Lublin, Occupied Poland', coords: [22.5684, 51.2465] },
    hideLabelPrompt: '',
    wallLabel:
      'Typed onto plain British intercept paper marked GPDD 355a, this decrypted SS radio signal sent by Major Hermann Höfle from Lublin lists four camp initials—L (Lublin/Majdanek), B (Bełżec), S (Sobibór), and T (Treblinka)—followed by an exact running total: “zusammen 1274166”. Decoded at Bletchley Park in January 1943, it remains unshakeable statistical proof of Operation Reinhard.',
    chapters: [
      {
        heading: 'Reading the Cold Arithmetic of Operation Reinhard',
        body:
          'Unlike propaganda speeches, SS Major Höfle’s internal radio report to Adolf Eichmann in Berlin and SS headquarters in Kraków used terse two-week transport totals: 1,274,166 Jewish men, women, and children murdered across those four camps by 31 December 1942 alone (exact British intercept notation missed the B-line comma/digits on one transport).',
      },
      {
        heading: 'Decoded in 1943, Declassified in 2000',
        body:
          'British codebreakers cracked the German police radio traffic in January 1943 without knowing the four single-letter camp codes fully, filing the sheet in wartime archives until historians uncovered it among newly declassified Kew intelligence records in 2000.',
      },
    ],
    journey: {
      title: 'Intercepted SS Radio Transmission',
      subtitle:
        'Broadcast from SS headquarters in Lublin and intercepted/decoded by British intelligence at Bletchley Park.',
      stops: [
        {
          label: '1. SS Police HQ, Lublin',
          place: 'Lublin, Occupied Poland',
          coords: [22.5684, 51.2465],
          date: '11 Jan 1943',
          note: 'Encoded radio signal transmitted by Hermann Höfle reporting 1942 Operation Reinhard deportation totals.',
        },
        {
          label: '2. Bletchley Park & UK National Archives',
          place: 'Milton Keynes / Kew, England',
          coords: [-0.7429, 51.9977],
          date: 'Jan 1943–Present',
          note: 'Decrypted at Bletchley Park and preserved today at The National Archives, Kew.',
        },
      ],
      branches: [],
    },
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'the_shoah',
        lessonIndex: 4,
        title: 'The Shoah · The "Final Solution" & Armed Resistance (1942–1944)',
      },
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'the_shoah',
        lessonIndex: 6,
        title: 'The Shoah · Liberation, Aftermath & Legacy of Memory (1944–1948)',
      },
    ],
    connected: [],
  },

  shoah_06: {
    id: 'shoah_06',
    unitId: 'the_shoah',
    unitTitle: THE_SHOAH_COLLECTION_META.title,
    title: 'Japanese Transit Visa Issued by Chiune Sugihara (Kaunas, 1940)',
    date: '22 August 1940',
    image: '/images/sugihara_visas_for_life_1940.jpg',
    archiveName: 'Diplomatic Archives of the Ministry of Foreign Affairs of Japan, Tokyo (Public Domain)',
    archiveUrl: 'https://www.mofa.go.jp/',
    institutionType: 'museum',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1940,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    tone: 'solemn',
    scale: '15 cm × 21 cm open spread · stitched passport pages 12–13',
    alt: 'Open passport pages showing Consul Chiune Sugihara’s purple Kaunas rubber stamp and handwritten Japanese transit visa dated 22 August 1940 beside Soviet Vladivostok exit and Japanese arrival stamps.',
    hook: 'Handwritten ink defying orders—tracing one refugee’s escape from Kaunas across Siberia to Kobe.',
    journeySummary: '3 stamped stops · Kaunas to Kobe',
    location: { place: 'Kaunas, Lithuania', coords: [23.9036, 54.8985] },
    hideLabelPrompt: '',
    wallLabel:
      'Stitched passport pages 12 and 13 carry Vice-Consul Chiune Sugihara’s purple Kaunas seal and handwritten transit permit dated “1940 VIII. 22”, a red Soviet Vladivostok exit stamp, and purple Japanese arrival seals dated April 1941. Defying Tokyo’s strict refusals alongside Dutch consul Jan Zwartendijk, Sugihara signed roughly two thousand visas that saved close to six thousand refugees.',
    chapters: [
      {
        heading: 'When One Official Chose Conscience Over Orders',
        body:
          'When Soviet authorities ordered foreign consulates in Lithuania to close in summer 1940, trapped Polish Jewish refugees queued outside Japan’s small Kaunas consulate. Tokyo telegraphed Sugihara three times to refuse applicants lacking full onward visas or funds—yet he wrote permits by hand for days until his train departed.',
      },
      {
        heading: 'Reading Four Stamped Borders Across 9,000 Kilometres',
        body:
          'Look closely at the ink dates across pages 12–13: Zwartendijk’s handwritten Dutch “Curaçao and other Netherlands colonies” destination line gave Sugihara legal cover to write Japanese transit visas, enabling families to board Trans-Siberian trains to Vladivostok and ships to Tsuruga and Kobe.',
      },
    ],
    journey: {
      title: 'Stamped Escape Across Eurasia (1940–1941)',
      subtitle:
        'Every stop below is stamped directly onto stitched passport pages 12–13.',
      stops: [
        {
          label: '1. Japanese Consulate, Kaunas',
          place: 'Kaunas, Lithuania',
          coords: [23.9036, 54.8985],
          date: '22 Aug 1940',
          note: 'Consul Chiune Sugihara stamped and hand-wrote this Japanese transit visa for Emil Jakubovič on 22 August 1940 (purple Kaunas seal, page 12).',
        },
        {
          label: '2. Vladivostok Trans-Siberian Exit',
          place: 'Vladivostok, USSR',
          coords: [131.8869, 43.1155],
          date: 'Feb–Mar 1941',
          note: 'Red Soviet exit visa stamp (page 13) clearing rail passage across Siberia to the Pacific port.',
        },
        {
          label: '3. Tsuruga & Kobe Harbour',
          place: 'Kobe, Hyogo Prefecture, Japan',
          coords: [135.1955, 34.6901],
          date: 'Apr–Jun 1941',
          note: 'Blue Fukui Prefecture landing permit (2 April 1941) and purple Hyogo stay seal confirming arrival in safety.',
        },
      ],
      branches: [],
    },
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'the_shoah',
        lessonIndex: 5,
        title: 'The Shoah · Responsibility, Complicity & Rescue across Europe',
      },
    ],
    connected: [],
  },
};
