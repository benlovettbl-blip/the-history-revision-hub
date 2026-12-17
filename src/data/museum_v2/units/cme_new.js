/**
 * Museum V2 — Curated Unit Sidecar: `cme_new` (GCSE)
 * Paper 2: Conflict in the Middle East, 1945–1995 (6 Exhibits)
 */

export const CME_NEW_CURATED = {
  cme_01: {
    id: 'cme_01',
    wing: 'Trade & Money',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1935,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '~29 mm wide · roughly the size of a £2 coin',
    alt: 'Obverse and reverse of a weathered 1935 Mandate Palestine 100-mil silver coin showing a seven-leaved olive sprig above twin dates 1935 and ١٩٣٥, surrounded by English PALESTINE, Hebrew פלשתינה (א״י), and Arabic فلسطين, with 100 / ١٠٠ and ONE HUNDRED MILS on the back.',
    hook: 'Three scripts on one silver coin stamped London’s clashing promises into everyday pocket change.',
    journeySummary: '2 stops · London to Jerusalem',
    location: { place: 'Jerusalem, British Mandate Palestine', coords: [35.2137, 31.7683] },
    hideLabelPrompt:
      'Trace the three scripts curving around the seven-leaved olive sprig: English “PALESTINE” at the top, Arabic “فلسطين” on the right, and Hebrew “פלשתינה (א״י)” on the left. Why did British officials add the bracketed initials “(א״י)” alongside “Palestine” on 1935 coins?',
    wallLabel:
      'Seven narrow olive leaves rise from wavy lines between twin dates “1935” and “١٩٣٥”, ringed by English, Arabic, and Hebrew lettering. Notice the bracketed Hebrew initials “(א״י)”—Eretz Yisrael (“Land of Israel”)—paired with “PALESTINE” and “فلسطين”. Struck in London for the Jerusalem-based Palestine Currency Board, this everyday 100-mil coin carried Britain’s unresolved wartime pledges to Arab leaders and Zionists into every market.',
    chapters: [
      {
        heading: 'Three Official Languages on One Silver Disc',
        body:
          'When Britain took over Palestine under a League of Nations Mandate after the First World War, officials tried to reconcile rival expectations—the 1915–16 McMahon–Hussein correspondence encouraging Arab independence and the 1917 Balfour Declaration backing a Jewish national home. Placing English, Arabic, and Hebrew with “(א״י)” onto the Palestine pound turned that diplomatic tightrope into physical legal tender.',
      },
      {
        heading: 'Calm Olive Sprig, Rising Land and Revolt Tensions',
        body:
          'Struck at London’s Royal Mint and shipped via Mediterranean ports to Jerusalem, this specimen is recorded as a public-domain Wikimedia photograph with no individual owner’s name attached. Its serene olive branch cannot reveal the deepening bitterness over Jewish immigration, Arab land dispossession, and political representation that erupted into the 1936–39 Arab Revolt.',
      },
    ],
    journey: {
      title: 'Mint-to-Mandate Shipping Route',
      subtitle:
        'Struck at London’s Royal Mint for issue by the Palestine Currency Board in Jerusalem (individual specimen’s private owner unrecorded).',
      mainCallout: {
        text: 'Royal Mint sea lane: London → Mandate Palestine',
        coords: [12.0, 38.0],
      },
      mainWaypoints: [
        [
          [-0.0759, 51.5081],
          [1.4, 51.1],
          [-2.5, 50.2],
          [-6.5, 48.5],
          [-9.8, 43.0],
          [-9.8, 37.0],
          [-5.6, 35.95],
          [-1.5, 36.4],
          [5.0, 37.5],
          [11.5, 37.2],
          [15.5, 35.0],
          [24.0, 34.0],
          [34.7, 32.1],
          [35.2137, 31.7683],
        ],
      ],
      stops: [
        {
          label: '1. The Royal Mint (Tower Hill)',
          place: 'London, England',
          coords: [-0.0759, 51.5081],
          date: '1935',
          note: 'Struck in 720-fine silver under contract for the Palestine Currency Board.',
        },
        {
          label: '2. Palestine Currency Board',
          place: 'Jerusalem, British Mandate Palestine',
          coords: [35.2137, 31.7683],
          date: '1935–1948',
          uncertainty: 'approximate',
          note: 'Issued into circulation across Mandate Palestine; exact town where this surviving coin circulated is unrecorded.',
        },
      ],
      branches: [],
    },
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'cme_new',
        lessonIndex: 0,
        title: 'Conflict in the Middle East · KT 1.0: Imperial Promises & The British Mandate, 1915–1939',
      },
    ],
    connected: [
      {
        id: 'cme_02',
        reason: 'Follow Mandate “mil” currency into Israel’s emergency 1948 Tel Aviv provisional banknotes',
      },
      {
        id: 'aor_06',
        reason: 'Compare competing national claims on Mandate silver with suffragette slogans stamped onto pennies',
      },
    ],
  },

  cme_02: {
    id: 'cme_02',
    wing: 'Trade & Money',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1948,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '~14.5 cm × 7.5 cm · pocket-sized folded paper banknote',
    alt: 'Aged, heavily creased slate-blue and cream 500-mil banknote stamped twice in red B047762, bearing Hebrew heading בנק אנגלו-פלשתינה בע"מ, central guilloche 500 מיל, and English lines reading THE ANGLO-PALESTINE BANK LIMITED, FIVE HUNDRED MILS, and TEL-AVIV.',
    hook: 'Printed before independence, this worn 1948 note still carries Mandate “mils” without naming Israel.',
    journeySummary: 'Tel Aviv · Wartime Issue',
    location: { place: 'Tel Aviv, Israel', coords: [34.7818, 32.0853] },
    hideLabelPrompt:
      'Look along the lower half of this creased banknote: it reads “THE ANGLO-PALESTINE BANK LIMITED” and “FIVE HUNDRED MILS” in Tel Aviv—and notice there is no Arabic anywhere on this face. Why does an August 1948 note omit the words “State of Israel”?',
    wallLabel:
      'Sharp fold creases cut straight across red serial numbers “B047762” and slate-blue lettering reading “FIVE HUNDRED MILS” and “TEL-AVIV”. Ordered secretly by Jewish leaders before Britain’s Mandate ended on 14 May 1948—before the new state’s name or currency was settled—this Anglo-Palestine Bank note entered circulation on 18 August 1948 to keep wages and food markets moving during war.',
    chapters: [
      {
        heading: 'Improvising a Currency Under Siege',
        body:
          'When Britain expelled Mandate Palestine from the Sterling Area in February 1948 and withdrew its administration in May, the incoming Israeli government lacked time to print official state currency. Turning to the Zionist-founded Anglo-Palestine Bank—with banknotes hurried off New York presses by the American Bank Note Company—kept “mil” denominations (and Arabic on the reverse) while bridging the gap until the Israeli pound appeared.',
      },
      {
        heading: 'State-Building Alongside al-Nakba',
        body:
          'A surviving Tel Aviv banknote captures Israeli institutional resilience under attack from neighbouring Arab armies—yet paper money tells only one half of 1948–49. It leaves out the flight and expulsion of over 700,000 Palestinian Arabs during al-Nakba, whose towns and villages were emptied while the West Bank adopted Jordanian dinars and Gaza used Egyptian pounds.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'cme_new',
        lessonIndex: 2,
        title: 'Conflict in the Middle East · KT 1.2: The Creation of Israel & The 1948–49 War',
      },
    ],
    connected: [
      {
        id: 'cme_01',
        reason: 'Trace how 1935 Mandate coinage evolved into Tel Aviv’s hasty August 1948 paper notes',
      },
      {
        id: 'cme_03',
        reason: 'Move from the 1949 armistice lines to the 1956 UN peacekeeping buffer along Gaza and Sinai',
      },
    ],
  },

  cme_03: {
    id: 'cme_03',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1956,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~4.5 cm wide · circular brass-and-enamel tunic badge',
    alt: 'Circular textured brass UN Emergency Force badge propped upright on frosted museum acrylic, bearing incised lettering UN EMERGENCY FORCE around a light-blue enamel UN globe disc flanked by gold olive branches and UNITED NATIONS / NATIONS UNIES.',
    hook: 'Born after Suez in 1956, this blue-and-brass UN badge guarded Sinai peace for ten years.',
    journeySummary: 'Sinai 1956–57 · Air Defence Museum, Quebec',
    location: { place: 'Sinai & Gaza Buffer Zone, Egypt', coords: [33.8, 30.8] },
    hideLabelPrompt:
      'Look at the pebbled brass ring reading “UN EMERGENCY FORCE” framing a light-blue UN globe in bilingual English and French. How did withdrawing soldiers who wore this badge trigger the slide toward the Six-Day War in May 1967?',
    wallLabel:
      'Pebbled brass stamped “UN EMERGENCY FORCE” surrounds a bright sky-blue enamel United Nations globe, displayed upright on frosted acrylic in Bagotville. Created in November 1956 to replace retreating British, French, and Israeli troops after the Suez Crisis, UNEF I patrolled Gaza, Sinai, and Sharm el-Sheikh—until President Nasser ordered it out in May 1967.',
    chapters: [
      {
        heading: 'From the 1956 Suez Crisis to May 1967',
        body:
          'Proposed by Canadian diplomat Lester Pearson after the 1956 Anglo–French–Israeli invasion of Egypt, UNEF I became the world’s first armed UN peacekeeping force, drawing troops from Canada, India, Yugoslavia, and Scandinavia. When false Soviet intelligence warned Cairo of Israeli troop concentrations in May 1967, Nasser demanded UNEF’s withdrawal and closed the Straits of Tiran—removing the physical buffer between armies.',
      },
      {
        heading: 'From Sinai Patrols to a Quebec Air Museum',
        body:
          'Catalogued at the Musée de la Défense aérienne in Bagotville, Quebec, this badge reflects Canada’s major transport and peacekeeping role in Egypt. Yet a single brass insignia cannot show why UN Secretary-General U Thant felt legally bound to pull blue helmets out on Egyptian sovereign soil—or how pre-emptive Israeli air strikes opened the Six-Day War on 5 June 1967.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'cme_new',
        lessonIndex: 3,
        title: 'Conflict in the Middle East · KT 1.3: Nasser and the Suez Crisis, 1955–1957',
      },
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'cme_new',
        lessonIndex: 5,
        title: 'Conflict in the Middle East · KT 2.2: The Six-Day War, May–June 1967',
      },
    ],
    connected: [
      {
        id: 'cme_02',
        reason: 'See the 1949 armistice lines that UN peacekeepers later patrolled after Suez',
      },
      {
        id: 'cme_05',
        reason: 'Compare UNEF’s 1956–67 UN mission with the non-UN Sinai observer force created after Camp David',
      },
    ],
  },

  cme_04: {
    id: 'cme_04',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1974,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: true,
    institutionType: 'museum',
    tone: 'standard',
    scale: '35 mm frame · archival press photograph of uncut coupon sheets',
    alt: 'Black-and-white 1974 press photograph showing two hands holding a magnifying glass over uncut sheets of engraved U.S. rationing coupons, each depicting George Washington beside UNITED STATES ONE UNIT GASOLINE and blank lines for SIGNED and TAG NO.',
    hook: 'George Washington on emergency petrol coupons—how the 1973 oil embargo hit US drivers.',
    journeySummary: 'Washington, D.C. · Library of Congress',
    location: { place: 'Washington, D.C., USA (Bureau of Engraving and Printing)', coords: [-77.0329, 38.8856] },
    hideLabelPrompt:
      'Peer through the magnifying glass at the portrait of George Washington, the bold words “ONE UNIT GASOLINE”, and the blank lines marked “SIGNED” and “TAG NO.”. Why were American printing presses preparing fuel coupons in January 1974?',
    wallLabel:
      'Through a handheld magnifier, rows of George Washington portraits stare out beside “ONE UNIT GASOLINE” and blank “TAG NO.” lines. Photographed by Warren K. Leffler on 31 January 1974 inside Washington’s Bureau of Engraving and Printing, these emergency rationing coupons answered Arab OAPEC oil cuts during the October 1973 Yom Kippur War—turning Middle Eastern diplomacy into a domestic American crisis.',
    chapters: [
      {
        heading: 'The 1973 “Oil Weapon” Beyond the Battlefield',
        body:
          'When Egypt and Syria launched their surprise 6 October 1973 offensive across Suez and the Golan Heights, President Nixon approved Operation Nickel Grass—a massive US military airlift resupplying Israel. Eleven days later, Arab oil-exporting nations in OAPEC slashed production and embargoed shipments to the United States and Israel’s allies, quadrupling world crude prices and triggering mile-long queues at Western petrol pumps.',
      },
      {
        heading: 'Emergency Contingency Versus Diplomatic Reset',
        body:
          'Held in the Library of Congress (LC-DIG-ppmsca-03428), these uncut sheets were never actually distributed at American petrol stations—Washington held them in reserve while Henry Kissinger launched “shuttle diplomacy”. A press photograph of Washington printing plates reveals American economic alarm, yet omits the fierce Israeli–Egyptian tank battles and Egyptian President Sadat’s wider strategy to force superpowers back to the negotiating table.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'cme_new',
        lessonIndex: 8,
        title: 'Conflict in the Middle East · KT 2.5: The War of Attrition & Yom Kippur War, 1969–1973',
      },
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'cme_new',
        lessonIndex: 9,
        title: 'Conflict in the Middle East · KT 3.1: Shuttle Diplomacy to Camp David, 1974–1981',
      },
    ],
    connected: [
      {
        id: 'cme_03',
        reason: 'Trace how the 1967 collapse of Sinai peacekeeping led directly to the 1973 war and oil shock',
      },
      {
        id: 'cme_05',
        reason: 'Follow the diplomatic breakthrough triggered by 1973 from Kissinger’s shuttles to Camp David',
      },
    ],
  },

  cme_05: {
    id: 'cme_05',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1982,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '~35 mm bronze disc · hung from a striped pin-back ribbon',
    alt: 'Front and back of a 1982 Multinational Force and Observers bronze medal hanging from an orange, black, olive-green, and white striped ribbon with a rear safety pin, showing a dove with olive twigs inside MULTINATIONAL FORCE & OBSERVERS and UNITED IN SERVICE FOR PEACE on the back.',
    hook: 'No UN emblem anywhere—why Egypt, Israel, and the USA built their own Sinai peace force.',
    journeySummary: 'Sinai Peninsula · MFO Zone',
    location: { place: 'Sinai Peninsula, Egypt (MFO North Camp, El Gorah)', coords: [34.128, 31.069] },
    hideLabelPrompt:
      'Compare both faces of this 1982 medal: a flying dove inside “MULTINATIONAL FORCE & OBSERVERS” on the front, and “UNITED IN SERVICE FOR PEACE” on the back—with zero United Nations emblems. Why was a separate peace force needed after Camp David?',
    wallLabel:
      'Orange, black, olive, and white ribbon stripes suspend a bronze disc showing a dove carrying olive twigs above “& OBSERVERS”. Instituted on 24 March 1982—one month before Israel returned the last slice of Sinai to Egypt—the Multinational Force & Observers (MFO) operated outside the United Nations after Arab League opposition and Soviet veto threats blocked a UN Sinai mission.',
    chapters: [
      {
        heading: 'How Superpower Politics Bypassed the United Nations',
        body:
          'Under the 1978 Camp David Accords and 1979 Egypt–Israel Peace Treaty, Egypt regained the Sinai Peninsula in exchange for normal diplomatic ties and strict demilitarised zones. However, Arab states suspended Egypt from the Arab League for signing a separate peace, and the USSR threatened to veto any Security Council mission—forcing Egypt, Israel, and the USA to sign a 1981 protocol creating an independent MFO.',
      },
      {
        heading: 'Sinai Peace Versus Unresolved Palestinian Autonomy',
        body:
          'While this public-domain Wikimedia photograph records a real MFO award, its individual recipient and unit are not documented. Moreover, a medal celebrating “UNITED IN SERVICE FOR PEACE” proves only that Egyptian–Israeli border monitoring held firm—not the anger across the Arab world, Anwar Sadat’s October 1981 assassination, or the failure to deliver Palestinian self-rule in the West Bank and Gaza.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'cme_new',
        lessonIndex: 9,
        title: 'Conflict in the Middle East · KT 3.1: Shuttle Diplomacy to Camp David, 1974–1981',
      },
    ],
    connected: [
      {
        id: 'cme_03',
        reason: 'Contrast the 1956–67 UN Sinai buffer with Camp David’s independent MFO monitoring force',
      },
      {
        id: 'cme_06',
        reason: 'See how stalled Palestinian autonomy after Camp David fuelled the 1987 First Intifada',
      },
    ],
  },

  cme_06: {
    id: 'cme_06',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1988,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '~135 cm full-length dress · traditional ankle-length thobe',
    alt: 'Full-length grey long-sleeved Palestinian thobe dress on a hanger, richly hand-embroidered down the chest V-panel, cuffs, and twin skirt strips with black, white, green, and red flag triangles, green outline maps, a gold Dome of the Rock shrine, and red PALESTINE lettering.',
    hook: 'When public flags were outlawed, women cross-stitched national symbols straight onto daily dresses.',
    journeySummary: 'West Bank · Cultural Heritage Collection',
    location: { place: 'Ramallah, West Bank (Occupied Territories)', coords: [35.2034, 31.9038] },
    hideLabelPrompt:
      'Look along the embroidered chest panel and twin skirt strips: spot the golden Dome of the Rock, the green outline maps, the red stitched word “PALESTINE”, and the black, white, green, and red flag triangles. Why did women weave politics into traditional tatreez dresses in the late 1980s?',
    wallLabel:
      'Black, white, green, and red cross-stitch triangles frame a golden Dome of the Rock, Arabic “القدس” (Jerusalem), green outline maps, and red “PALESTINE” lettering down this grey thobe. During the First Intifada (1987–1993), when Israeli military orders banned public displays of the Palestinian flag, women adapted centuries-old tatreez embroidery so cultural dress could carry banned nationalist colours openly.',
    chapters: [
      {
        heading: 'Civilian Mobilisation Inside the First Intifada',
        body:
          'Sparked in Gaza in December 1987 after years of occupation, military curfews, and expanding Israeli settlements, the First Intifada relied on strikes, tax boycotts, and street protests alongside stone-throwing clashes. Wearing flag-motif “Intifada thobes” turned women’s needlework into visible, non-violent solidarity that drew global television sympathy and pushed Arafat’s PLO toward its 1988 UN peace initiative.',
      },
      {
        heading: 'What a Textile Cannot Tell About 1987–1993',
        body:
          'Recorded on Wikimedia Commons without a named maker, village, or museum building, this dress leaves its individual stitcher’s story untold. Nor can peaceful embroidery convey the bitter human cost across both communities—harsh Israeli “Iron Fist” detentions and shootings, Palestinian casualties, internal PLO–Hamas rivalry, and civilian fears over rockets and terror attacks—before the 1993 Oslo handshake.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'cme_new',
        lessonIndex: 11,
        title: 'Conflict in the Middle East · KT 3.3: The Occupied Territories, First Intifada & 1988 UN Speech, 1987–1993',
      },
    ],
    connected: [
      {
        id: 'cme_05',
        reason: 'Connect Camp David’s unresolved Palestinian question to grassroots protest in 1987–93',
      },
      {
        id: 'uscr_03',
        reason: 'Compare everyday civilian defiance in the First Intifada with the 1960 Greensboro sit-ins',
      },
    ],
  },
};
