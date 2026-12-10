/**
 * Courtyard of Two Keys — Director's Cut Narrative, Portrait, Debate & Deduction Data
 *
 * Powers:
 *  1. 1-to-1 Voice-Role to Ageing Character Portrait Resolution (Zero Speaker/Face Mismatches)
 *  2. Non-Spoiler Human-Stakes Objectives + 2-Stage Progressive Companion Hints Across 7 Puzzle Mechanics
 *  3. Multi-Turn Character Debates (Ch. 2 Eli, Ch. 5 Tariq, Ch. 8 Tariq) + Golden Idol Deduction Clozes
 */

export function resolvePortraitAvatar(voiceRole, speaker = '', year = 1948, visualMode = 'illustrated') {
  if (visualMode === 'archival') return null;
  switch (voiceRole) {
    case 'salma':
      return '/images/arcade/cme/portraits/salma_1947.webp';
    case 'eli':
      return '/images/arcade/cme/portraits/eli_1947.webp';
    case 'ibrahim':
      if (year <= 1940) return '/images/arcade/cme/portraits/ibrahim_1922.webp';
      if (year <= 1947) return '/images/arcade/cme/portraits/ibrahim_1947.webp';
      if (year <= 1955) return '/images/arcade/cme/portraits/ibrahim_1949.webp';
      return '/images/arcade/cme/portraits/ibrahim_1970.webp';
    case 'karim_teen':
      return '/images/arcade/cme/portraits/karim_1956.webp';
    case 'karim':
      if (year <= 1960) return '/images/arcade/cme/portraits/karim_1956.webp';
      if (year <= 1972) return '/images/arcade/cme/portraits/karim_1967.webp';
      return '/images/arcade/cme/portraits/karim_1978.webp';
    case 'layla':
      return '/images/arcade/cme/portraits/layla_1988.webp';
    case 'tariq':
      return '/images/arcade/cme/portraits/tariq_1970.webp';
    case 'dov':
      if (year <= 1948) return '/images/arcade/cme/portraits/dov_1936.webp';
      return '/images/arcade/cme/portraits/dov_1956.webp';
    case 'miriam':
      if (year >= 1985) return '/images/arcade/cme/portraits/miriam_1995.webp';
      return '/images/arcade/cme/portraits/miriam_1948.webp';
    case 'noa':
      return '/images/arcade/cme/portraits/noa_1967.webp';
    case 'avi':
      return '/images/arcade/cme/portraits/avi_1964.webp';
    case 'yonatan':
      return '/images/arcade/cme/portraits/yonatan_1995.webp';
    default: {
      const s = String(speaker).toLowerCase();
      if (s.startsWith('salma')) return '/images/arcade/cme/portraits/salma_1947.webp';
      if (s.includes('cousin eli')) return '/images/arcade/cme/portraits/eli_1947.webp';
      return null;
    }
  }
}

export const NON_SPOILER_OBJECTIVES = [
  // Ch 1 — Three-Vellum Lightbox + 1939 Quota Stamper
  {
    goal: 'Gather Jaffa’s 1915–17 Wartime Letters and Haifa’s May 1939 White Paper, then overlay all 3 wartime vellums on the Customs Lightbox and dial the 1939 immigration cap.',
    hint: 'Inspect the 1915–17 Wartime Letters on Ibrahim’s Jaffa desk AND the May 1939 White Paper at Haifa Port, then click the Customs Lightbox to mount all 3 vellums and set 15,000/yr × 5 yrs (75,000).',
    intertitleYear: '1914 – 1939',
    intertitleLine: 'Beneath one Jaffa pomegranate tree and across Haifa’s stone pier, an empire makes three promises it cannot keep.',
  },
  // Ch 2 — Face-to-Face Debate vs Cousin Eli
  {
    goal: 'At Haifa harbour, Cousin Eli boasts that every Zionist faction backed bombing the King David Hotel. Investigate Jaffa and Haifa, then confront Eli.',
    hint: 'Inspect UN Resolution 181’s Partition Map on Ibrahim’s Jaffa veranda, pick up the July 1946 Haganah Breakup Telegram in Haifa, and click Cousin Eli to challenge him.',
    intertitleYear: '1945 – NOVEMBER 1947',
    intertitleLine: 'Six million murdered in Europe, barbed wire on Haifa’s docks, and two colours drawn across one homeland.',
  },
  // Ch 3 — Smuggling Brass Tin into Loose Well Stone
  {
    goal: 'Winter rain lashes Jericho’s tents while an Absentee Property clerk inspects Jaffa. Keep young Karim’s childhood portrait safe without turning it in.',
    hint: 'Hear Ibrahim’s key testimony in the Jericho tent, then in the Jaffa Courtyard pick up the Brass Biscuit Tin on the desk, equip it in your Satchel, and click the Loose Well Stone.',
    intertitleYear: '1948 – 1951',
    intertitleLine: 'Salma left her porcelain teacup on the table expecting to return in two weeks. Across the hills, two keys now remember the same door.',
  },
  // Ch 4 — Rotary Bakelite Wireless Signal Intercept
  {
    goal: 'Check the Suez war maps in Karim’s Jericho schoolroom and Dov’s Sinai hut, then turn the round Bakelite rotary knob until the green Magic-Eye tube locks onto London, Jerusalem, and Cairo.',
    hint: 'Inspect both Karim’s Jericho Schoolroom Suez Map AND Dov’s Sinai Paratroop Map, then open either Wireless Receiver and rotate the round Bakelite knob onto 648, 737, and 872 kHz!',
    intertitleYear: 'OCTOBER – NOVEMBER 1956',
    intertitleLine: 'Seven years pass. On shortwave dials from Gaza to Sinai, old empires collide with Pan-Arab nationalism.',
  },
  // Ch 5 — Twin Field-Binocular Horizon Pan & Focus Wheel
  {
    goal: 'Check the Fatah pamphlets on the Jericho veranda, then look through Galilee’s Brass Field Binoculars—pan the horizon and turn the focus wheel to log all 3 northern flashpoints.',
    hint: 'Inspect the Fatah Leaflets on the Jericho veranda table, then switch to Galilee, click the Brass Field Binoculars, and focus sharply at 4 km (Water Carrier), 13 km (Golan Guns), and 22 km (6 Syrian MiGs)!',
    intertitleYear: '1964 – APRIL 1967',
    intertitleLine: 'Pipelines from Galilee, guerrilla pamphlets in Amman, and six burning MiGs over Damascus pull reluctant neighbours toward the edge.',
  },
  // Ch 6 — 6-Day Bunker Sandtable Map (5 Wooden Counters)
  {
    goal: 'Witness the second exodus at the collapsed Jordan bridge, then place all five carved wooden battle counters onto their exact geographic fronts on Noa’s Bunker Sandtable.',
    hint: 'Inspect the Brass Family Deed Tube at the River Jordan crossing, then switch to Noa’s Command Shelter, click the Bunker Sandtable Map, and place all 5 wooden counters from Tiran to the Golan Heights.',
    intertitleYear: '5 – 10 JUNE 1967',
    intertitleLine: 'One hundred and thirty-two hours in June redraw every border between the Suez Canal, Jerusalem, and the Golan Heights.',
  },
  // Ch 7 — Resolution 242 Magnifying Loupe + 19-Year Well-Stone Callback
  {
    goal: 'Slide the Brass Magnifying Loupe over UN Resolution 242 at the Mint-Tea table to spot its famous missing word, then return Karim’s hidden 1948 portrait from the Loose Well Stone!',
    hint: 'Click the Mint-Tea & Resolution 242 document to circle Clause 1(i)’s missing “THE”, then click the Loose Well Stone to retrieve Karim’s photo, equip it in your Satchel, and click Karim!',
    intertitleYear: 'JULY 1967 — NINETEEN WINTERS LATER',
    intertitleLine: 'For the first time since 1948, a young schoolteacher walks up his childhood lane in Jaffa holding his father’s iron key.',
  },
  // Ch 8 — Dying Father's Table Reckoning vs Tariq
  {
    goal: 'Beside their dying father Ibrahim in Amman, Tariq claims airliner hijackings and Munich helped Palestine. Gather global evidence in Jaffa and refute him.',
    hint: 'Speak to dying Father Ibrahim in Amman, pick up the September 1972 Global Backlash Newspaper in Noa & Avi’s living room, and click Brother Tariq at the table.',
    intertitleYear: '1968 – SEPTEMBER 1972',
    intertitleLine: 'As Father Ibrahim breathes his last in exile, two brothers clash over where resistance ends and terror begins.',
  },
  // Ch 9 — Pluggable Braided-Cord Switchboard + $3->$12 Oil Gauge
  {
    goal: 'Explore Jaffa and Amman during the October 1973 war, then plug all three braided crisis cords into the 1973 Switchboard and watch OAPEC quadruple oil to $12 a barrel!',
    hint: 'In Karim’s Amman study, check baby Layla’s cradle AND the OAPEC Oil Embargo lamp/dispatch, then click the Crisis Switchboard Map (in Amman or Jaffa) to plug in all 3 cords.',
    intertitleYear: '6 OCTOBER 1973 – 1974',
    intertitleLine: 'Air-raid sirens pierce Yom Kippur silence, while a newborn granddaughter sleeps beneath a painting of Jaffa’s pomegranate tree.',
  },
  // Ch 10 — Tilting Two-Pan Brass Apothecary Scale (Camp David & 1979 Treaty)
  {
    goal: 'Compare Sadat’s historic Jerusalem breakthrough with Ramallah’s settlement cranes, then balance all six brass treaty weights across the Two-Pan Apothecary Scale!',
    hint: 'Inspect the Knesset TV broadcast in Jerusalem AND the Hilltop Settlement Cranes on Karim & Layla’s Ramallah ridge, then click the Camp David Scale & Folio in Jerusalem.',
    intertitleYear: 'NOVEMBER 1977 – MARCH 1979',
    intertitleLine: 'An Egyptian president steps off a plane in Jerusalem—while cranes rise along the ridges above Ramallah.',
  },
  // Ch 11 — Torn Dec 1988 Geneva Teletype Reconstruction
  {
    goal: 'Witness Tel Aviv’s candlelight protest and Ramallah’s shuttered Intifada street, then snap the three genuine torn Geneva teletype strips together to turn the US State Dept lamp GREEN!',
    hint: 'Inspect the Kahan Commission Binder in Tel Aviv AND the Shuttered Strike Street outside Layla’s Ramallah window, then click Layla’s Torn Geneva Teletype to reconstruct ① 242/338, ② Right to Exist, and ③ Renounce Terror.',
    intertitleYear: '1982 – DECEMBER 1988',
    intertitleLine: 'Four hundred thousand candles in Tel Aviv, welded shop shutters in Ramallah, and a third generation stepping forward.',
  },
  // Ch 12 — Oslo II Cartographer's Map Painter & Unresolved 1995 Contingency
  {
    goal: 'Compare Israeli and Palestinian perspectives on Oslo II and Rabin’s assassination, then map Areas A (3%), B (24%) and C (73%) onto the Oslo II West Bank survey.',
    hint: 'Inspect the 4 Nov 1995 Memorial Vigil (Aloni lens) and the Oslo Final-Status Ledger in Ramallah (Haddad lens), then click the Oslo II Cartographer’s Map to paint Areas A, B & C.',
    intertitleYear: '1991 – 4 NOVEMBER 1995',
    intertitleLine: 'Diplomatic recognition on paper meets fragmented West Bank zones, deferred final status, and extremist violence on both fringes.',
  },
];

// Evidence-Anchored Historical Enquiries on Sensitive Turning Points (Ch 2 & Ch 8 — 4-Part Protocol)
export const CHARACTER_DEBATES = {
  // Ch 2: Cousin Eli (Haifa 1947) -> Correct = index 1
  1: {
    targetId: 'cousin_eli_1947',
    opponentName: 'Cousin Eli (Irgun Underground Viewpoint)',
    opponentPortrait: '/images/arcade/cme/portraits/eli_1947.webp',
    opponentMonogram: 'CE',
    heroName: 'Miriam Aloni (Historical Enquiry)',
    heroPortrait: '/images/arcade/cme/portraits/miriam_1948.webp',
    heroMonogram: 'MA',
    openingClaim:
      '“Every Jewish group in Palestine backed our bombing of the King David Hotel—force was the only way to shift British policy!”',
    turn1Prompt: 'Which evidence-based analysis explains the actual consequences of the July 1946 King David Hotel attack?',
    turn1Options: [
      {
        text: 'Foreign Secretary Bevin had already repealed the 1939 White Paper in 1945 and granted 100,000 entry certificates before the bombing occurred.',
        isCorrect: false,
        rebuttal: 'Archival check: Bevin rejected Truman’s 100,000 request and kept the 1939 quota in force—test the verified 1946 consequences instead.',
      },
      {
        text: 'Ninety-one Britons, Arabs, and Jews were killed; Haganah condemned the bombing and ended its pact with Irgun, while rising British security costs pushed London toward handing Palestine to the UN.',
        isCorrect: true,
      },
      {
        text: 'The hotel Secretariat wing was empty during the blast, and Britain responded by signing a twenty-year defence agreement with Irgun.',
        isCorrect: false,
        rebuttal: 'Archival check: 91 people died in the Secretariat wing, and Britain imposed harsh curfews and arrests while weighing Mandate withdrawal.',
      },
    ],
    turn2Challenge:
      'Now present the documentary evidence in your Satchel proving Haganah broke away from Irgun over the King David Hotel attack:',
    requiredItem: 'haganah_telegram_1946',
  },

  // Ch 8: Brother Tariq (Amman Table 1972) -> Correct = index 0
  7: {
    targetId: 'tariq_table_1970',
    opponentName: 'Brother Tariq (Reflecting Radical Splinter Arguments, 1970–72)',
    opponentPortrait: '/images/arcade/cme/portraits/tariq_1970.webp',
    opponentMonogram: 'TH',
    heroName: 'Karim Haddad (Historical Enquiry)',
    heroPortrait: '/images/arcade/cme/portraits/karim_1967.webp',
    heroMonogram: 'KH',
    openingClaim:
      '“Decades in UNRWA camps brought us nothing—hijacking planes at Dawson’s Field and seizing athletes at Munich forced world leaders to pay attention!”',
    turn1Prompt: 'Which multi-directional consequence analysis accurately traces the effects of 1970 Dawson’s Field and 1972 Munich?',
    turn1Options: [
      {
        text: 'While forcing global headlines onto Palestinian statelessness, Dawson’s Field provoked King Hussein’s Black September expulsion of the PLO to Lebanon, and Munich triggered international condemnation alongside Israeli raids in Lebanon and Operation Wrath of God.',
        isCorrect: true,
      },
      {
        text: 'Dawson’s Field persuaded King Hussein to invite the PFLP into Jordan’s cabinet while keeping every PLO military base open along the River Jordan.',
        isCorrect: false,
        rebuttal: 'Archival check: King Hussein’s army shelled PLO positions for ten days in Black September (Sept 1970), expelling the PLO to Lebanon.',
      },
      {
        text: 'West German television blacked out the 1972 Munich Olympics so completely that European and American audiences never heard about the hostage crisis.',
        isCorrect: false,
        rebuttal: 'Archival check: roughly 900 million viewers saw the Munich crisis live, intensifying global condemnation of PLO-linked terrorism and Israeli covert retaliation.',
      },
    ],
    turn2Challenge:
      'Present the archival press record in your Satchel confirming how Munich provoked both international diplomatic backlash and covert retaliation:',
    requiredItem: 'munich_backlash_1972',
  },
};

// Case of the Golden Idol — 3-Slot Historian's Deduction Cloze per Chapter (Scrambled Word Banks!)
export const DEDUCTION_CLOZES = [
  // Ch 1
  {
    template: 'Britain’s 1915–17 contradictions sparked the [0], before looming world war drove London’s [1] capping Jewish entry at [2].',
    answers: ['1936–39 Arab Revolt', '1939 White Paper', '75,000 immigrants'],
    bank: ['75,000 immigrants', 'Suez Nationalisation', '1936–39 Arab Revolt', 'UN Resolution 242', '1939 White Paper'],
  },
  // Ch 2
  {
    template: 'Bankrupt after WW2 and shaken by the [0] and the [1] scandal, Britain handed Palestine to the UN, which voted for [2].',
    answers: ['King David Hotel bombing', 'SS Exodus refugee ship', '55% / 43% Partition (Res 181)'],
    bank: ['Camp David Accords', '55% / 43% Partition (Res 181)', 'King David Hotel bombing', 'Law of Return', 'SS Exodus refugee ship'],
  },
  // Ch 3
  {
    template: 'Backed by US sympathy and [0], Israel held [1] after the 1949 Rhodes talks, while over [2] became stateless refugees (Al-Nakba).',
    answers: ['Czech arms deliveries', '78% (The Green Line)', '700,000 Palestinians'],
    bank: ['700,000 Palestinians', '78% (The Green Line)', 'US Sixth Fleet', 'Czech arms deliveries', 'Areas A, B & C'],
  },
  // Ch 4
  {
    template: 'After Nasser’s [0], Britain, France, and Israel colluded at [1], until [2] forced withdrawal and stationed UNEF in Sinai.',
    answers: ['Suez Canal nationalisation', 'Sèvres (Oct 1956)', 'Eisenhower’s US pressure'],
    bank: ['Khartoum Summit', 'Eisenhower’s US pressure', 'Suez Canal nationalisation', 'Black September', 'Sèvres (Oct 1956)'],
  },
  // Ch 5
  {
    template: 'Tensions over Israel’s [0] and cross-border [1] escalated sharply on 7 April 1967 when Israel downed [2] over Damascus.',
    answers: ['National Water Carrier', 'Fatah guerrilla raids', 'six Syrian MiG-21s'],
    bank: ['six Syrian MiG-21s', 'OAPEC oil tankers', 'National Water Carrier', 'Phalangist militias', 'Fatah guerrilla raids'],
  },
  // Ch 6
  {
    template: 'After Nasser expelled UNEF and closed the [0], Israel’s dawn [1] won air supremacy and captured [2] in six days.',
    answers: ['Straits of Tiran', 'Operation Focus air strike', 'Sinai, Gaza, West Bank & Golan'],
    bank: ['Sinai, Gaza, West Bank & Golan', 'Southern Beirut', 'Straits of Tiran', 'Operation Focus air strike', 'Baghdad railway'],
  },
  // Ch 7
  {
    template: 'Sept 1967 saw Arab leaders issue [0] while the UN passed [1] (“Land for Peace”) ahead of Egypt’s 1969–70 [2].',
    answers: ['Khartoum’s “Three Noes”', 'Resolution 242', 'War of Attrition'],
    bank: ['Oslo II Accord', 'War of Attrition', 'Khartoum’s “Three Noes”', 'Peel Commission', 'Resolution 242'],
  },
  // Ch 8
  {
    template: 'Boosted at [0], the PLO was expelled from Jordan to Lebanon during [1] after Dawson’s Field, before the 1972 [2].',
    answers: ['Battle of Karameh (1968)', 'Black September (1970)', 'Munich Olympics massacre'],
    bank: ['Munich Olympics massacre', 'First Intifada', 'Black September (1970)', 'Battle of Karameh (1968)', 'Madrid Conference'],
  },
  // Ch 9
  {
    template: 'Sadat’s surprise [0] and OAPEC’s [1] triggered superpower nuclear brinkmanship and [2]—while Rabat backed the PLO in 1974.',
    answers: ['Oct 1973 Suez crossing', 'US oil embargo & 4× price shock', 'Kissinger’s shuttle diplomacy'],
    bank: ['Operation Peace for Galilee', 'Kissinger’s shuttle diplomacy', 'Oct 1973 Suez crossing', 'Balfour Declaration', 'US oil embargo & 4× price shock'],
  },
  // Ch 10
  {
    template: 'Sadat’s 1977 Knesset visit led Carter, Begin, and Sadat to sign the [0], returning [1] for peace—yet Egypt faced Arab boycott and [2].',
    answers: ['1979 Treaty of Washington', '100% of Sinai', 'Sadat’s 1981 assassination'],
    bank: ['Sadat’s 1981 assassination', '100% of Sinai', 'PLO Tunis evacuation', '1979 Treaty of Washington', 'Gaza Jericho First'],
  },
  // Ch 11
  {
    template: 'After 1982’s Lebanon war and [0], the grassroots 1987 [1] helped propel Arafat’s [2] recognising 242 and unlocking US talks.',
    answers: ['Sabra & Shatila / Kahan Inquiry', 'First Intifada', '1988 Algiers & Geneva shift'],
    bank: ['Protocol of Sèvres', '1988 Algiers & Geneva shift', 'Sabra & Shatila / Kahan Inquiry', 'Dawson’s Field', 'First Intifada'],
  },
  // Ch 12
  {
    template: 'After Soviet collapse and Gulf War PLO bankruptcy, [0] created the PNA and [1]—before Hamas bombs and [2] stalled peace.',
    answers: ['1993–95 Oslo Accords', 'Areas A (3%), B (24%) & C (73%)', 'Yitzhak Rabin’s assassination'],
    bank: ['Areas A (3%), B (24%) & C (73%)', 'Rhodes Armistices', 'Yitzhak Rabin’s assassination', '1993–95 Oslo Accords', 'Czech Arms Deal'],
  },
];

// Epistemic Boundary Registry (Marsh et al., 2012):
// Symbolic composite household props vs. Verifiable GCSE archival/historical records
export const COMPOSITE_PROP_IDS = new Set([
  'courtyard_well_1922',
  'iron_key_jericho',
  'brass_tin_1948',
  'well_stone_1948',
  'well_stone_1967',
  'pomegranate_tree_1967',
  'open_tin_table_1967',
  'baby_layla_cradle',
  'pomegranate_key_layla',
  'twin_keys_1995',
  'rabin_candle_1995',
  'well_rain_1995',
]);

// Item-Specific Pre-Chapter Epistemic Briefs (Ch. 1–12):
// Explicitly separates Composite Story Lens (Do Not Cite) from Exam-Safe Edexcel 1HI0/P5 anchors
export const EPISTEMIC_BRIEFS = [
  // Ch. 1 (1914–1939)
  {
    compositeLens: [
      'Ibrahim Haddad’s Jaffa citrus study & limestone well',
      'Dov Aloni & sister Rivka arriving at Haifa quayside',
    ],
    verifiedRecord: [
      '1915 McMahon–Hussein letters, 1916 Sykes-Picot, 1917 Balfour Declaration',
      '1922 League of Nations Mandate for Palestine (~88% Palestinian Arab majority)',
      '1936–39 Arab Revolt & May 1939 White Paper (75,000 Jewish immigration cap)',
    ],
  },
  // Ch. 2 (1945–1947)
  {
    compositeLens: [
      'Haddad family veranda overlooking Jaffa & Miriam’s Haifa dockside room',
      'Cousin Eli as a composite Irgun foil character in Haifa',
    ],
    verifiedRecord: [
      '22 July 1946 King David Hotel bombing (91 killed; Haganah broke off pact)',
      'July 1947 SS Exodus refugee ship interception & British Mandate handover to UN',
      '29 Nov 1947 UN Resolution 181 Partition Plan (~55% Jewish / ~43% Arab / international Jerusalem)',
    ],
  },
  // Ch. 3 (1948–1951)
  {
    compositeLens: [
      'Haddad family tent in Jericho & Ibrahim’s iron courtyard key',
      'Miriam & baby Noa in the Jaffa house hiding a symbolic brass biscuit tin',
    ],
    verifiedRecord: [
      '1948–49 Arab-Israeli War, Czech arms deliveries & 1949 Rhodes Armistices (Green Line: Israel 78%)',
      'Al-Nakba: >700,000 Palestinian Arabs displaced; UNRWA founded Dec 1949',
      '1950 Absentee Property Law & 1950 Law of Return (~700,000 Jewish immigrants in early years)',
    ],
  },
  // Ch. 4 (1956)
  {
    compositeLens: [
      'Teenage Karim’s Jericho schoolroom & Dov’s Negev/Sinai radio hut',
      'Young Noa listening beside Dov’s shortwave desk',
    ],
    verifiedRecord: [
      '26 July 1956: Nasser nationalised the Suez Canal after US/UK withdrew Aswan Dam funding',
      'Oct 1956 secret Protocol of Sèvres (Britain, France & Israel)',
      'US/Eisenhower & UN pressure forcing withdrawal; UNEF stationed in Sinai & Tiran reopened',
    ],
  },
  // Ch. 5 (1964–Apr 1967)
  {
    compositeLens: [
      'Noa & Avi on a Galilee veranda; Karim & restless brother Tariq in Jericho',
      'Family conversations around the Galilee horizon & Jericho table',
    ],
    verifiedRecord: [
      '1964 Israeli National Water Carrier vs Syrian Jordan-headwater diversion clashes',
      '1964 PLO founding (Ahmad Shukeiri) & 1965 Fatah raids; Nov 1966 IDF Samu raid',
      '7 April 1967 air battle: 6 Syrian MiG-21s shot down toward Damascus',
    ],
  },
  // Ch. 6 (5–10 June 1967)
  {
    compositeLens: [
      'Noa inside a Tel Aviv reserve bunker; Karim guiding elderly parents across the Jordan',
      'The composite Haddad brass deed tube on the bridge',
    ],
    verifiedRecord: [
      'May 1967: Nasser expelled UNEF and closed the Straits of Tiran',
      '5 June 1967 Operation Focus (~300+ Egyptian aircraft destroyed on the ground)',
      'Six-Day War outcomes: Israel captured Sinai, Gaza, West Bank, East Jerusalem & Golan Heights (~300,000 new refugees)',
    ],
  },
  // Ch. 7 (July 1967–1970)
  {
    compositeLens: [
      'Karim (25) & Noa (19) meeting at the Jaffa courtyard door over mint tea',
      'Retrieving the symbolic 1948 brass biscuit tin from behind the well stone',
    ],
    verifiedRecord: [
      'Sept 1967 Khartoum Arab Summit (“Three Noes”: no peace, no recognition, no negotiation)',
      'Nov 1967 UN Resolution 242 (“Land for Peace”; deliberate omission of “the” before territories)',
      '1969–70 War of Attrition along the Suez Canal & Soviet SAM involvement',
    ],
  },
  // Ch. 8 (1968–1972)
  {
    compositeLens: [
      'Karim & Tariq debating beside dying father Ibrahim in Amman',
      'Noa & Avi watching television news in their Jaffa living room',
    ],
    verifiedRecord: [
      'March 1968 Battle of Karameh & Feb 1969 Arafat becomes PLO Chairman',
      'Sept 1970 PFLP Dawson’s Field hijackings & King Hussein’s Black September expulsion of PLO to Lebanon',
      'Sept 1972 Black September attack at Munich Olympics (11 Israelis killed; Israeli raids & Operation Wrath of God)',
    ],
  },
  // Ch. 9 (1973–1974)
  {
    compositeLens: [
      'Avi mobilised on Yom Kippur in Jaffa; Karim & newborn baby Layla in Amman',
      'Baby Layla’s cradle & courtyard painting in Karim’s study',
    ],
    verifiedRecord: [
      '6 Oct 1973 surprise Egyptian Suez crossing & Syrian Golan offensive (Yom Kippur War)',
      'US Operation Nickel Grass airlift, DEFCON 3 nuclear alert & UN Resolution 338',
      'Oct 1973–Mar 1974 OAPEC oil embargo ($3 to $12/bbl), Kissinger shuttle diplomacy & 1974 Rabat Summit',
    ],
  },
  // Ch. 10 (1977–1981)
  {
    compositeLens: [
      'Elderly Dov Aloni watching Jerusalem broadcasts; Karim & young Layla near Ramallah',
      'Hilltop view overlooking settlement construction outside Ramallah',
    ],
    verifiedRecord: [
      'Nov 1977 Sadat’s Knesset speech & Sept 1978 Camp David Accords (brokered by Jimmy Carter)',
      'March 1979 Egypt–Israel Peace Treaty: full Sinai return + Egyptian recognition',
      'Palestinian “autonomy” talks stalled; West Bank settlements expanded; Sadat assassinated (Oct 1981)',
    ],
  },
  // Ch. 11 (1982–1988)
  {
    compositeLens: [
      'Noa, Avi & young Yonatan at Tel Aviv’s peace march; teenage Layla in Ramallah',
      'Carved pomegranate charm kept by Layla beside her Ramallah desk',
    ],
    verifiedRecord: [
      'June 1982 Israel’s Operation Peace for Galilee (Lebanon) & Sabra/Shatila (Feb 1983 Kahan Commission)',
      'Dec 1987 First Intifada (strikes, boycotts, stone-throwing; Hamas founded in Gaza)',
      'Nov–Dec 1988 Algiers & Geneva: Arafat accepted Res 242/338, Israel’s right to exist, and renounced terrorism',
    ],
  },
  // Ch. 12 (1991–1995)
  {
    compositeLens: [
      'Grandmother Miriam & Yonatan in Tel Aviv/Jaffa; medical student Layla in Ramallah',
      'Composite iron & brass keys kept separately across the Area A/B/C divide',
    ],
    verifiedRecord: [
      '1991 Madrid Conference, 1993 Oslo I (White House handshake) & 1994 Israel–Jordan Peace Treaty',
      'Sept 1995 Oslo II West Bank zones: Area A (3%), Area B (24%), Area C (73%); PNA created',
      'Deferred final status (Jerusalem, refugees, settlements) + Hamas bombs & Nov 1995 murder of PM Rabin',
    ],
  },
];
