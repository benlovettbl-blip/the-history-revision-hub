/**
 * Courtyard of Two Keys — Edexcel GCSE Paper 2 (Option P5: Conflict in the Middle East, 1945–1995)
 * High-Transfer Disciplinary Mechanics (Q1 Consequence, Q2 Analytical Narrative, Q3 Importance)
 * & Solemn 90–120s 4-Step Historian's Debrief (Marsh et al., 2012; Crookall, 2010)
 *
 * ZERO fictional characters or composite props inside any assessment item or AO1 vocabulary bank!
 */

export const PAPER2_CHAPTER_DEBRIEFS = [
  // =========================================================================
  // CH. 1 (epIdx 0): 1914–1939 — Q1 Consequence Bifurcation
  // =========================================================================
  {
    task: {
      kind: 'consequence_bifurcation',
      aoLabel: 'Edexcel Paper 2 Q1 · Consequence (AO1/AO2)',
      prompt:
        'Select TWO distinct consequences of Britain’s May 1939 White Paper for Mandate Palestine (filtering out the two incorrect claims):',
      options: [
        {
          id: 'c1_a',
          text: 'Capped Jewish immigration at 75,000 over five years, sparking fierce Zionist opposition and underground resistance as Nazi persecution escalated in Europe.',
          isCorrect: true,
          feedback: 'Verified consequence: limiting entry to 15,000/year angered Zionist groups when European Jews urgently sought refuge.',
        },
        {
          id: 'c1_b',
          text: 'Helped calm the 1936–39 Arab Revolt ahead of World War II by promising Arab majority consent after five years and restricting Jewish land purchases.',
          isCorrect: true,
          feedback: 'Verified consequence: Britain pivoted toward Arab support to secure vital Middle Eastern oil and Suez routes before war with Germany.',
        },
        {
          id: 'c1_c',
          text: 'Immediate British military withdrawal from Palestine in 1939 and transfer of Jerusalem to direct United Nations administration.',
          isCorrect: false,
          feedback: 'Anachronistic distractor: Britain retained the Mandate throughout WWII and only referred Palestine to the UN in 1947.',
        },
        {
          id: 'c1_d',
          text: 'Full approval of the 1937 Peel Commission partition borders by both the Arab Higher Committee and the Jewish Agency.',
          isCorrect: false,
          feedback: 'Factual error: the 1937 Peel partition plan was rejected by Palestinian Arab leaders and superseded by the 1939 White Paper.',
        },
      ],
      verifiedSummary:
        'Britain’s May 1939 White Paper sought Arab stability ahead of WWII (capping entry at 75,000), leaving Zionist groups accusing Britain of betrayal during the Nazi Holocaust.',
    },
    debrief: {
      doNotCite: [
        'Ibrahim Haddad’s Jaffa study & courtyard well',
        'Dov Aloni & sister Rivka at Haifa docks',
      ],
      examSafeAO1: [
        '1915 McMahon–Hussein Letters',
        '1916 Sykes–Picot Agreement',
        '1917 Balfour Declaration',
        '1936–39 Arab Revolt',
        'May 1939 White Paper (75,000 cap)',
      ],
      divergence: {
        palestinian:
          'Palestinian Arabs (~88% in 1922) cited McMahon’s 1915 pledge and saw 1930s immigration and land sales as dispossession; leaders debated strikes versus armed revolt during 1936–39.',
        israeli:
          'Zionist immigrants cited the 1917 Balfour Declaration and League Mandate as legal refuge from European pogroms and Nazism, splitting between Haganah restraint and Irgun militancy after 1939.',
      },
      causalChain: [
        '1915–17 conflicting British wartime pledges',
        '1930s Jewish immigration & 1936–39 Arab Revolt',
        'May 1939 White Paper (75,000 cap) & dual accusations of betrayal',
      ],
      writingBridge: {
        qType: 'Paper 2 Q1 · Explain two consequences of… (8 marks)',
        prompt: 'Explain two consequences of the British Mandate’s policies in Palestine between 1917 and 1939.',
        vocabBank: ['Balfour Declaration', 'Arab Revolt (1936–39)', '1939 White Paper'],
        starterStem: 'One major consequence of British Mandate policy was that… This led directly to…',
      },
    },
  },

  // =========================================================================
  // CH. 2 (epIdx 1): 1945–1947 — Q1 Consequence Bifurcation
  // =========================================================================
  {
    task: {
      kind: 'consequence_bifurcation',
      aoLabel: 'Edexcel Paper 2 Q1 · Consequence (AO1/AO2)',
      prompt:
        'Select TWO distinct consequences of Irgun’s July 1946 King David Hotel bombing and the 1947 SS Exodus crisis:',
      options: [
        {
          id: 'c2_a',
          text: 'Killed 91 Britons, Arabs, and Jews, prompting mainstream Haganah to condemn the bombing and end its united resistance pact with Irgun.',
          isCorrect: true,
          feedback: 'Verified consequence: Haganah broke away from Irgun over civilian casualties, showing sharp internal divisions within the Yishuv.',
        },
        {
          id: 'c2_b',
          text: 'Convinced a post-war, financially exhausted British government to hand the Palestine Mandate over to the newly formed United Nations in 1947.',
          isCorrect: true,
          feedback: 'Verified consequence: escalating security costs (100,000 troops) and international criticism over SS Exodus made the Mandate untenable.',
        },
        {
          id: 'c2_c',
          text: 'Persuaded Foreign Secretary Bevin to double the British troop garrison for another twenty years of Mandate rule.',
          isCorrect: false,
          feedback: 'Factual error: Britain could not afford 100,000 troops amid post-WWII debt and withdrew from the Mandate in May 1948.',
        },
        {
          id: 'c2_d',
          text: 'Resulted in both Arab states and the Jewish Agency jointly implementing UN Resolution 181 peacefully in November 1947.',
          isCorrect: false,
          feedback: 'Factual error: Palestinian Arabs and Arab states rejected Partition (~55% Jewish / ~43% Arab) as unjust, and civil war broke out immediately.',
        },
      ],
      verifiedSummary:
        'Paramilitary escalation and the SS Exodus scandal shattered British authority, split Haganah from Irgun, and drove Britain to refer Palestine to UNSCOP and UN Resolution 181.',
    },
    debrief: {
      doNotCite: [
        'Cousin Eli (composite Irgun character)',
        'Haddad veranda & Miriam’s Haifa shelter',
      ],
      examSafeAO1: [
        '22 July 1946 King David Hotel',
        'Haganah vs. Irgun split',
        'July 1947 SS Exodus',
        'UNSCOP',
        'UN Resolution 181 (Nov 1947)',
      ],
      divergence: {
        palestinian:
          'Palestinian Arabs saw UN Resolution 181 (~55% to a Jewish minority of ~33%) as violating majority self-determination; factions disputed diplomacy versus armed resistance.',
        israeli:
          'Zionist leaders welcomed UN statehood for Holocaust survivors, while bitterly debating Haganah’s defensive restraint against Irgun and Lehi attacks on British targets.',
      },
      causalChain: [
        '1945–47 British 100,000-cap refusal & SS Exodus crisis',
        '1946 King David Hotel bombing & post-WWII British exhaustion',
        'Nov 1947 UN Resolution 181 Partition vote & immediate civil strife',
      ],
      writingBridge: {
        qType: 'Paper 2 Q1 · Explain two consequences of… (8 marks)',
        prompt: 'Explain two consequences of the 1946 King David Hotel bombing and Zionist resistance against British rule.',
        vocabBank: ['King David Hotel (1946)', 'UNSCOP', 'UN Resolution 181'],
        starterStem: 'A key consequence of the 1946 King David Hotel bombing was… Consequently, Britain…',
      },
    },
  },

  // =========================================================================
  // CH. 3 (epIdx 2): 1948–1951 — Q2 Analytical Narrative
  // =========================================================================
  {
    task: {
      kind: 'causal_linkage',
      aoLabel: 'Edexcel Paper 2 Q2 · Analytical Narrative (AO1/AO2)',
      prompt:
        'Order the three verified 1948–1949 turning points chronologically (Step 1 → Step 3), then select the accurate analytical hinge explaining the outcome:',
      events: [
        { id: 'e3_1', text: '14–15 May 1948: Israel declares independence; Egypt, Jordan, Syria, and Iraq invade.' },
        { id: 'e3_2', text: 'Summer 1948: UN truces allow the IDF to re-arm using Czech weapons deliveries and gain superiority.' },
        { id: 'e3_3', text: '1949 Rhodes Armistices: Green Line leaves Israel holding 78% of Mandate Palestine; >700,000 Palestinians become refugees.' },
      ],
      correctOrder: ['e3_1', 'e3_2', 'e3_3'],
      hingePrompt: 'Which analytical linkage (AO2 + Own Knowledge) best explains how Step 2 produced Step 3?',
      hingeOptions: [
        {
          text: 'Combined with divided Arab commanders and unified IDF command, Czech arms transformed the military balance, expanding Israeli control beyond UN 181 borders while triggering Al-Nakba.',
          isCorrect: true,
          feedback: 'Strong AO2 + AO1 synthesis: links unified command, Czech arms, and Arab disunity directly to the 78% Green Line outcome.',
        },
        {
          text: 'Soviet Red Army brigades intervened directly on the Negev front in August 1948, signing the Rhodes treaties on Israel’s behalf.',
          isCorrect: false,
          feedback: 'Factual error: the USSR allowed Czech arms sales via diplomacy, but never deployed Soviet troops in 1948.',
        },
        {
          text: 'UN Resolution 194 immediately returned all 700,000 Palestinian refugees to Jaffa and Haifa before the 1949 Rhodes talks began.',
          isCorrect: false,
          feedback: 'Factual error: UN Resolution 194 affirmed return or compensation in principle, but Israel barred mass return and passed the 1950 Absentee Property Law.',
        },
      ],
      verifiedSummary:
        'Unified IDF command and Czech arms during the 1948 truces produced the 1949 Rhodes Green Line (78% Israel), Jordan’s annexation of the West Bank, Egypt’s control of Gaza, and >700,000 Palestinian refugees.',
    },
    debrief: {
      doNotCite: [
        'Ibrahim’s Jericho tent & iron house key',
        'Miriam’s Jaffa brass biscuit tin & loose well stone',
      ],
      examSafeAO1: [
        '14 May 1948 Declaration',
        'Czech Arms Deliveries',
        '1949 Rhodes Armistices (Green Line: 78%)',
        'Al-Nakba (>700,000 refugees)',
        'UNRWA (Dec 1949) & 1950 Law of Return',
      ],
      divergence: {
        palestinian:
          'Palestinians remember 1948 as Al-Nakba (the Catastrophe), with >700,000 displaced and UNRWA camps created; communities debated whether Arab armies had failed them or might still reverse defeat.',
        israeli:
          'Israelis celebrated the War of Independence securing survival and absorbing ~700,000 Jewish immigrants under the 1950 Law of Return, though debates persisted over Arab property and border security.',
      },
      causalChain: [
        '14–15 May 1948 Independence & Arab invasion',
        'UN truces, Czech arms & unified IDF command',
        '1949 Green Line (78%), Al-Nakba (>700,000 refugees) & 1950 Absentee Property Law',
      ],
      writingBridge: {
        qType: 'Paper 2 Q2 · Write an analytical narrative analysing… (8 marks)',
        prompt: 'Write a narrative account analysing the key events of the 1948–49 Arab-Israeli War and its outcomes.',
        vocabBank: ['Czech arms', 'Green Line (78%)', 'Al-Nakba / UNRWA'],
        starterStem: 'Although Arab armies invaded in May 1948, the military balance shifted during the UN truces because…',
      },
    },
  },

  // =========================================================================
  // CH. 4 (epIdx 3): 1956 Suez Crisis — Q1 Consequence Bifurcation
  // =========================================================================
  {
    task: {
      kind: 'consequence_bifurcation',
      aoLabel: 'Edexcel Paper 2 Q1 · Consequence (AO1/AO2)',
      prompt:
        'Select TWO distinct consequences of the October–November 1956 Suez Crisis for Israel, Egypt, and Britain/France:',
      options: [
        {
          id: 'c4_a',
          text: 'Under intense US economic pressure and UN votes, Britain, France, and Israel withdrew—leaving Nasser triumphant across the Arab world as guardian of Suez.',
          isCorrect: true,
          feedback: 'Verified consequence: military defeat turned into political victory for Nasser, accelerating Pan-Arab nationalism.',
        },
        {
          id: 'c4_b',
          text: 'UN Emergency Force (UNEF) peacekeepers deployed in Sinai and Gaza, halting fedayeen raids and reopening the Straits of Tiran to Israeli shipping until 1967.',
          isCorrect: true,
          feedback: 'Verified consequence: although forced to withdraw from Sinai, Israel gained a decade of shipping access through Tiran and reduced border raids.',
        },
        {
          id: 'c4_c',
          text: 'Britain and France re-established permanent joint military ownership of the Suez Canal Company until 1973.',
          isCorrect: false,
          feedback: 'Factual error: Suez marked the decisive collapse of British and French imperial prestige in the Middle East.',
        },
        {
          id: 'c4_d',
          text: 'Israel retained permanent annexation of the Sinai Peninsula under the terms of the Protocol of Sèvres.',
          isCorrect: false,
          feedback: 'Factual error: the secret Sèvres pact collapsed under Eisenhower’s threat of US sanctions, and Israel withdrew by March 1957.',
        },
      ],
      verifiedSummary:
        'The 1956 Suez Crisis ended Anglo-French dominance, elevated Nasser’s prestige, and placed UNEF peacekeepers in Sinai—giving Israel calmer borders and Tiran access for eleven years.',
    },
    debrief: {
      doNotCite: [
        'Karim’s Jericho UNRWA schoolroom',
        'Dov & young Noa at the Sinai radio desk',
      ],
      examSafeAO1: [
        '26 July 1956 Suez Nationalisation',
        'Protocol of Sèvres (Oct 1956)',
        'Eisenhower / US Pressure',
        'UNEF Peacekeepers (Sinai)',
        'Straits of Tiran reopened',
      ],
      divergence: {
        palestinian:
          'Many Palestinians cheered Nasser’s defiance of Britain and France as hope for Pan-Arab liberation, while some voices warned relying on Cairo left Palestinians passive spectators.',
        israeli:
          'Israelis saw Ben-Gurion’s alliance with Britain and France as necessary to break fedayeen raids and Egypt’s blockade, though critics questioned superpower resentment after US pressure forced withdrawal.',
      },
      causalChain: [
        'US/UK Aswan withdrawal -> July 1956 Suez nationalisation',
        'Oct 1956 Sèvres collusion -> Anglo-French-Israeli invasion',
        'US sanctions threat -> withdrawal, UNEF in Sinai & Nasser prestige surge',
      ],
      writingBridge: {
        qType: 'Paper 2 Q1 · Explain two consequences of… (8 marks)',
        prompt: 'Explain two consequences of the 1956 Suez Crisis for international relations in the Middle East.',
        vocabBank: ['Protocol of Sèvres', 'UNEF', 'Pan-Arab nationalism'],
        starterStem: 'One major consequence of the 1956 Suez Crisis was for superpower and regional prestige: because the USA forced…',
      },
    },
  },

  // =========================================================================
  // CH. 5 (epIdx 4): 1964–Apr 1967 — Q2 Analytical Narrative
  // =========================================================================
  {
    task: {
      kind: 'causal_linkage',
      aoLabel: 'Edexcel Paper 2 Q2 · Analytical Narrative (AO1/AO2)',
      prompt:
        'Order the three 1964–April 1967 escalation steps chronologically, then select the accurate causal linkage explaining why tension reached boiling point:',
      events: [
        { id: 'e5_1', text: '1964: Israel opens the National Water Carrier; Arab states form the PLO and try to divert Jordan headwaters.' },
        { id: 'e5_2', text: '1965–66: Fatah launches cross-border raids from Jordan and Syria; radical Ba’athist Syria backs attacks and shells Galilee farms.' },
        { id: 'e5_3', text: '7 April 1967: IDF Mirage jets shoot down six Syrian MiG-21s near Damascus, sharpening Soviet and Egyptian alarm.' },
      ],
      correctOrder: ['e5_1', 'e5_2', 'e5_3'],
      hingePrompt: 'Which analytical linkage (AO2 + Own Knowledge) explains how Step 2 escalated into Step 3?',
      hingeOptions: [
        {
          text: 'Fatah raids (and Israel’s Nov 1966 Samu reprisal in Jordan) combined with Syrian Golan shelling turned water and border friction into direct state-to-state military confrontation.',
          isCorrect: true,
          feedback: 'Strong AO2 + AO1 synthesis: connects non-state Fatah raids, the 1966 Samu raid, and Ba’athist Syria directly to the April 1967 air clash.',
        },
        {
          text: 'Egypt closed the Suez Canal in 1964, forcing Israel to invade Jordan before Fatah was established.',
          isCorrect: false,
          feedback: 'Chronological error: the Straits of Tiran were closed in May 1967, after the April 1967 Syrian air battle.',
        },
        {
          text: 'King Hussein signed a full peace treaty with Israel in 1966, prompting Syria to dissolve the PLO.',
          isCorrect: false,
          feedback: 'Factual error: Israel’s 1966 Samu raid destabilised Jordan, and Jordan did not sign a peace treaty until 1994.',
        },
      ],
      verifiedSummary:
        'Disputes over the 1964 National Water Carrier, Fatah raids, Israel’s 1966 Samu raid, and Syrian Golan clashes culminated in the 7 April 1967 air battle that triggered the May 1967 war crisis.',
    },
    debrief: {
      doNotCite: [
        'Noa & Avi’s Galilee veranda & brass binoculars',
        'Karim & Tariq’s Jericho veranda argument',
      ],
      examSafeAO1: [
        '1964 National Water Carrier',
        '1964 PLO Founding (Shukeiri)',
        '1965 Fatah Raids',
        'Nov 1966 Samu Raid',
        '7 April 1967 (6 Syrian MiGs)',
      ],
      divergence: {
        palestinian:
          'Frustrated by Arab regimes’ inaction, younger militants joined Arafat’s Fatah (1965) for independent armed struggle, while elders worried guerrilla raids invited crushing Israeli reprisals like Samu.',
        israeli:
          'Israelis saw the Water Carrier as vital for Negev survival and feared Syrian Golan shelling and Fatah raids; leaders debated deterrent strikes versus diplomatic restraint.',
      },
      causalChain: [
        '1964 National Water Carrier & PLO founding',
        '1965–66 Fatah raids, Samu reprisal & Syrian Golan clashes',
        '7 April 1967 (6 MiGs downed) -> May 1967 Soviet warning',
      ],
      writingBridge: {
        qType: 'Paper 2 Q2 · Write an analytical narrative analysing… (8 marks)',
        prompt: 'Write a narrative account analysing how border and water disputes led to crisis between 1964 and May 1967.',
        vocabBank: ['National Water Carrier', 'Fatah', '7 April 1967'],
        starterStem: 'Tensions escalated steadily after 1964 as resource competition over Galilee water combined with…',
      },
    },
  },

  // =========================================================================
  // CH. 6 (epIdx 5): 5–10 June 1967 — Q2 Analytical Narrative
  // =========================================================================
  {
    task: {
      kind: 'causal_linkage',
      aoLabel: 'Edexcel Paper 2 Q2 · Analytical Narrative (AO1/AO2)',
      prompt:
        'Order the three verified May–June 1967 events chronologically, then select the accurate analytical linkage explaining the 6-day outcome:',
      events: [
        { id: 'e6_1', text: 'May 1967: Acting on false Soviet intelligence of Israeli troop build-ups, Nasser expels UNEF and closes the Straits of Tiran.' },
        { id: 'e6_2', text: '5 June 1967 (07:45): Israel launches Operation Focus, destroying over 300 Egyptian planes on their runways within hours.' },
        { id: 'e6_3', text: '7–10 June 1967: Israel captures Sinai, Gaza, the West Bank, East Jerusalem, and the Syrian Golan Heights.' },
      ],
      correctOrder: ['e6_1', 'e6_2', 'e6_3'],
      hingePrompt: 'Which analytical linkage (AO2 + Own Knowledge) explains how Step 2 made Step 3 possible?',
      hingeOptions: [
        {
          text: 'Total air supremacy achieved in Operation Focus left Egyptian, Jordanian, and Syrian ground forces exposed in open desert and mountain terrain, enabling rapid IDF breakthroughs on three fronts.',
          isCorrect: true,
          feedback: 'Strong AO2 + AO1 synthesis: directly links air supremacy from Operation Focus to the multi-front territorial outcomes.',
        },
        {
          text: 'UNEF peacekeepers joined Israeli armoured divisions to storm East Jerusalem on 5 June 1967.',
          isCorrect: false,
          feedback: 'Factual error: Nasser had expelled UNEF in May 1967 before fighting began.',
        },
        {
          text: 'Nasser’s closure of the Straits of Tiran was immediately reversed by a joint US–Soviet naval blockade of Haifa.',
          isCorrect: false,
          feedback: 'Factual error: diplomatic attempts to lift the Tiran blockade failed, prompting Israel’s pre-emptive strike.',
        },
      ],
      verifiedSummary:
        'Nasser’s May 1967 blockade of Tiran prompted Israel’s pre-emptive Operation Focus, capturing Sinai, Gaza, the West Bank, East Jerusalem, and the Golan Heights—placing ~1 million Palestinians under military rule.',
    },
    debrief: {
      doNotCite: [
        'Noa’s Tel Aviv reserve bunker',
        'Karim’s brass deed tube on Allenby Bridge',
      ],
      examSafeAO1: [
        'UNEF Expulsion & Straits of Tiran',
        '5 June 1967 Operation Focus',
        'Sinai, Gaza, West Bank & East Jerusalem',
        'Golan Heights (9–10 June)',
        '~300,000 new refugees / ~1m under military rule',
      ],
      divergence: {
        palestinian:
          'June 1967 (Al-Naksa) displaced ~300,000 more Palestinians across the Jordan and placed ~1 million under Israeli occupation, discrediting Arab armies and boosting independent PLO support.',
        israeli:
          'Israelis felt vast relief after pre-war existential fear and gained strategic buffer zones and East Jerusalem, though cabinet ministers immediately divided over trading territory for peace.',
      },
      causalChain: [
        'False Soviet warning -> UNEF expelled & Straits of Tiran closed',
        '5 June 1967 Operation Focus wins total air supremacy',
        'Four-front capture of Sinai, Gaza, West Bank, East Jerusalem & Golan',
      ],
      writingBridge: {
        qType: 'Paper 2 Q2 · Write an analytical narrative analysing… (8 marks)',
        prompt: 'Write a narrative account analysing the causes and course of the Six-Day War (May–June 1967).',
        vocabBank: ['Straits of Tiran', 'Operation Focus', 'Golan Heights'],
        starterStem: 'After Nasser closed the Straits of Tiran in May 1967, Israel judged war unavoidable and opened…',
      },
    },
  },

  // =========================================================================
  // CH. 7 (epIdx 6): July 1967–1970 — Q3 Significance Appraisal
  // =========================================================================
  {
    task: {
      kind: 'significance_appraisal',
      aoLabel: 'Edexcel Paper 2 Q3 · Importance / Significance (AO1/AO2)',
      prompt:
        'Explain the importance of UN Resolution 242 (November 1967) and the Khartoum Summit (September 1967) for peace prospects up to 1970. Select TWO accurate evidence claims:',
      options: [
        {
          id: 'c7_a',
          text: 'Resolution 242’s deliberate omission of “the” before “territories occupied” allowed Israel to argue it only had to withdraw from some territories, while Arab states insisted on full withdrawal.',
          isCorrect: true,
          feedback: 'Verified significance: Lord Caradon’s ambiguous drafting created lasting deadlock over what “Land for Peace” required.',
        },
        {
          id: 'c7_b',
          text: 'Khartoum’s “Three Noes” (no peace, no recognition, no negotiation) combined with 242’s omission of Palestinian statehood left grievances unresolved, fuelling Egypt’s 1969–70 War of Attrition.',
          isCorrect: true,
          feedback: 'Verified significance: hardened diplomatic rejection and omission of Palestinian refugees pushed conflict into guerrilla raids and Suez artillery duels.',
        },
        {
          id: 'c7_c',
          text: 'Resolution 242 created an independent Palestinian state in the West Bank and Gaza by December 1967.',
          isCorrect: false,
          feedback: 'Factual error: Resolution 242 referred to Palestinians only vaguely as “the refugee problem”, angering the PLO.',
        },
        {
          id: 'c7_d',
          text: 'At Khartoum in September 1967, Arab leaders immediately signed full bilateral recognition treaties with Israel.',
          isCorrect: false,
          feedback: 'Factual error: Khartoum issued the famous “Three Noes”, rejecting direct negotiation or recognition in 1967.',
        },
      ],
      verifiedSummary:
        'Ambiguity in UN Resolution 242 (“territories” vs “the territories”), Khartoum’s “Three Noes”, and ignoring Palestinian nationhood blocked diplomacy and led to the 1969–70 War of Attrition.',
    },
    debrief: {
      doNotCite: [
        'Karim & Noa meeting over mint tea in Jaffa',
        'Retrieving toddler Karim’s 1948 portrait from the well stone',
      ],
      examSafeAO1: [
        'Sept 1967 Khartoum “Three Noes”',
        'Nov 1967 UN Resolution 242',
        '“Land for Peace” & missing “THE”',
        'Israeli military occupation (~1m Palestinians)',
        '1969–70 War of Attrition',
      ],
      divergence: {
        palestinian:
          'Palestinians rejected Resolution 242 for reducing them to “a refugee problem”; some leaders stressed patience under occupation while Arafat’s Fatah argued only Palestinian action would compel change.',
        israeli:
          'Israelis backed “Land for Peace” on some fronts while debating settlement beginnings in East Jerusalem and Gush Etzion versus full withdrawal from densely populated territories.',
      },
      causalChain: [
        'Sept 1967 Khartoum “Three Noes”',
        'Nov 1967 UN Res 242 ambiguity + refugee omission',
        'Diplomatic deadlock -> 1969–70 War of Attrition & rising PLO militancy',
      ],
      writingBridge: {
        qType: 'Paper 2 Q3 · Explain the importance of… (8 marks)',
        prompt: 'Explain the importance of UN Resolution 242 (1967) for attempts to resolve the conflict in the Middle East.',
        vocabBank: ['UN Resolution 242', 'Khartoum “Three Noes”', 'War of Attrition'],
        starterStem: 'UN Resolution 242 was highly important because, although it established the principle of “Land for Peace”…',
      },
    },
  },

  // =========================================================================
  // CH. 8 (epIdx 7): 1968–1972 — Q1 Consequence Bifurcation
  // =========================================================================
  {
    task: {
      kind: 'consequence_bifurcation',
      aoLabel: 'Edexcel Paper 2 Q1 · Consequence (AO1/AO2)',
      prompt:
        'Select TWO distinct multi-directional consequences of the PFLP’s 1970 hijackings and Black September’s 1972 Munich Olympics attack:',
      options: [
        {
          id: 'c8_a',
          text: 'Dawson’s Field provoked King Hussein’s 10-day Black September offensive, expelling the PLO from Jordan into southern Lebanon and destabilising Lebanon.',
          isCorrect: true,
          feedback: 'Verified consequence: fearing loss of sovereignty and Israeli reprisals, Hussein crushed PLO bases in Jordan in Sept 1970.',
        },
        {
          id: 'c8_b',
          text: 'Munich forced global television attention onto the Palestinian cause yet caused widespread international condemnation of the PLO, Israeli strikes in Lebanon, and Operation Wrath of God.',
          isCorrect: true,
          feedback: 'Verified consequence: covers both the diplomatic backlash against the PLO and Israel’s covert assassinations (which also cost Israel some international sympathy).',
        },
        {
          id: 'c8_c',
          text: 'The Munich Olympics attack persuaded the United States to immediately recognise the PLO as a sovereign government in 1972.',
          isCorrect: false,
          feedback: 'Factual error: Munich hardened US and Israeli refusal to negotiate with the PLO for over fifteen years.',
        },
        {
          id: 'c8_d',
          text: 'King Hussein invited the PFLP to form Jordan’s coalition cabinet after the September 1970 hijackings.',
          isCorrect: false,
          feedback: 'Factual error: King Hussein ordered the Jordanian Army to shell and expel PLO fighters from Amman and Jordan.',
        },
      ],
      verifiedSummary:
        '1970–72 terrorism forced global headlines onto Palestinian statelessness while causing the PLO’s expulsion to Lebanon (Black September), severe diplomatic backlash, Israeli raids in Lebanon, and Operation Wrath of God.',
    },
    debrief: {
      doNotCite: [
        'Amman family table & Tariq (composite militant foil)',
        'Noa & Avi’s Jaffa living-room television',
      ],
      examSafeAO1: [
        '1968 Battle of Karameh',
        'Sept 1970 PFLP Dawson’s Field',
        'Black September (expulsion to Lebanon)',
        'Sept 1972 Munich Olympics (11 killed)',
        'Operation Wrath of God',
      ],
      divergence: {
        palestinian:
          'After 1968 Karameh boosted Fatah prestige, Palestinians split sharply: splinter groups claimed hijackings broke global silence, while Arafat and critics argued Munich damaged international legitimacy and provoked Black September.',
        israeli:
          'Horrified by Munich’s murder of 11 athletes, Israelis backed Prime Minister Golda Meir’s covert Operation Wrath of God, though some observers noted European collateral errors strained international goodwill.',
      },
      causalChain: [
        '1970 Dawson’s Field hijackings -> Black September (PLO expelled to Lebanon)',
        '1972 Munich Olympics attack (11 Israelis killed)',
        'Global PLO condemnation + Israeli raids in Lebanon & Operation Wrath of God',
      ],
      writingBridge: {
        qType: 'Paper 2 Q1 · Explain two consequences of… (8 marks)',
        prompt: 'Explain two consequences of the PLO’s use of international terrorism between 1970 and 1972.',
        vocabBank: ['Black September (1970)', 'Munich Olympics (1972)', 'Operation Wrath of God'],
        starterStem: 'One major consequence of the 1970 Dawson’s Field hijackings was for Jordan and Lebanon: fearing…',
      },
    },
  },

  // =========================================================================
  // CH. 9 (epIdx 8): 1973–1974 — Q3 Significance Appraisal
  // =========================================================================
  {
    task: {
      kind: 'significance_appraisal',
      aoLabel: 'Edexcel Paper 2 Q3 · Importance / Significance (AO1/AO2)',
      prompt:
        'Explain the importance of the October 1973 Yom Kippur War and OAPEC oil crisis for diplomatic negotiations. Select TWO verified evidence claims:',
      options: [
        {
          id: 'c9_a',
          text: 'Egypt’s initial Suez crossing shattered Israeli military complacency and restored Egyptian bargaining pride, convincing both sides that security required diplomacy.',
          isCorrect: true,
          feedback: 'Verified significance: even after Israel crossed west of Suez, the shock ended the assumption that military dominance alone guaranteed safety.',
        },
        {
          id: 'c9_b',
          text: 'OAPEC’s oil embargo and fourfold price hike ($3 to $12/bbl) triggered Western recession fears, compelling US Secretary of State Henry Kissinger’s shuttle diplomacy and disengagement deals.',
          isCorrect: true,
          feedback: 'Verified significance: economic shock and superpower DEFCON 3 nuclear alert forced urgent US mediation via UN Resolution 338.',
        },
        {
          id: 'c9_c',
          text: 'The 1974 Rabat Arab Summit stripped the PLO of recognition and handed West Bank representation back to King Hussein.',
          isCorrect: false,
          feedback: 'Factual error: the October 1974 Rabat Summit did the exact opposite—declaring the PLO the “sole legitimate representative” of the Palestinian people.',
        },
        {
          id: 'c9_d',
          text: 'Israel’s surprise victory in October 1973 allowed Golda Meir to capture Cairo and Damascus within six days.',
          isCorrect: false,
          feedback: 'Factual error: Israel suffered heavy initial losses (2,600+ dead) and halted short of Cairo and Damascus under UN Resolution 338.',
        },
      ],
      verifiedSummary:
        'Though Israel recovered militarily, 1973 shattered Israeli invulnerability, triggered DEFCON 3 and a $3→$12 OAPEC oil shock, launched Kissinger’s shuttle diplomacy, and saw Rabat (1974) back the PLO.',
    },
    debrief: {
      doNotCite: [
        'Avi & Noa on their Jaffa balcony',
        'Baby Layla’s cradle & courtyard painting in Amman',
      ],
      examSafeAO1: [
        '6 Oct 1973 Yom Kippur War',
        'Operation Nickel Grass & DEFCON 3',
        'OAPEC Oil Embargo ($3 → $12/bbl)',
        'UN Res 338 & Kissinger Shuttle Diplomacy',
        '1974 Rabat Summit (PLO sole representative)',
      ],
      divergence: {
        palestinian:
          'Egypt’s early Suez success and the 1974 Rabat Summit boosted Palestinian diplomatic standing (Arafat’s 1974 UN speech), though factions argued over pursuing a West Bank/Gaza mini-state versus total liberation.',
        israeli:
          'Despite military recovery, heavy casualties sparked public protests (the Agranat Commission) that toppled Golda Meir’s Labour leadership and opened debate on trading Sinai land for peace.',
      },
      causalChain: [
        '6 Oct 1973 surprise Egyptian/Syrian assault -> US airlift & DEFCON 3',
        'OAPEC oil embargo ($3 -> $12/bbl) shakes Western economies',
        'UN Res 338, Kissinger shuttles (1974–75) & Rabat PLO recognition',
      ],
      writingBridge: {
        qType: 'Paper 2 Q3 · Explain the importance of… (8 marks)',
        prompt: 'Explain the importance of the 1973–74 oil crisis for US involvement in Middle East diplomacy.',
        vocabBank: ['OAPEC oil embargo', 'Kissinger shuttle diplomacy', 'UN Resolution 338'],
        starterStem: 'The 1973–74 OAPEC oil crisis transformed US diplomacy because quadrupling crude prices to $12 a barrel…',
      },
    },
  },

  // =========================================================================
  // CH. 10 (epIdx 9): 1977–1981 — Q3 Significance Appraisal
  // =========================================================================
  {
    task: {
      kind: 'significance_appraisal',
      aoLabel: 'Edexcel Paper 2 Q3 · Importance / Significance (AO1/AO2)',
      prompt:
        'Explain the importance of the 1978 Camp David Accords and 1979 Treaty of Washington. Select TWO verified evidence claims:',
      options: [
        {
          id: 'c10_a',
          text: 'Achieved the first peace treaty between Israel and an Arab state—returning 100% of Sinai to Egypt in exchange for full diplomatic recognition and Suez shipping access.',
          isCorrect: true,
          feedback: 'Verified significance: removed Egypt, Israel’s largest military adversary, from future Arab-Israeli wars.',
        },
        {
          id: 'c10_b',
          text: 'Excluded the PLO and left Palestinian “autonomy” vague while West Bank settlements expanded, leading the Arab League to boycott Egypt and Islamist militants to assassinate Sadat in 1981.',
          isCorrect: true,
          feedback: 'Verified significance: shows both the bilateral breakthrough and the severe regional/Palestinian limits of Camp David.',
        },
        {
          id: 'c10_c',
          text: 'Established an independent Palestinian state across the West Bank and East Jerusalem by March 1979.',
          isCorrect: false,
          feedback: 'Factual error: Menachem Begin refused Palestinian statehood and continued West Bank settlement expansion.',
        },
        {
          id: 'c10_d',
          text: 'Resulted in Syria and Jordan immediately signing identical peace treaties with Israel in 1979.',
          isCorrect: false,
          feedback: 'Factual error: the Arab League condemned the separate peace, moved its HQ from Cairo to Tunis, and expelled Egypt.',
        },
      ],
      verifiedSummary:
        'Camp David (1978) and the 1979 Treaty of Washington secured lasting peace between Egypt and Israel (full Sinai return) while leaving Palestinian autonomy stalled and Egypt isolated until Sadat’s 1981 murder.',
    },
    debrief: {
      doNotCite: [
        'Elderly Dov Aloni watching TV in Jerusalem',
        'Karim & 5-year-old Layla on the Ramallah ridge',
      ],
      examSafeAO1: [
        'Nov 1977 Sadat Knesset Visit',
        'Sept 1978 Camp David Accords (Carter)',
        'March 1979 Treaty of Washington (Sinai)',
        'West Bank Settlements / Failed Autonomy',
        'Arab League Boycott & Oct 1981 Sadat Murder',
      ],
      divergence: {
        palestinian:
          'Palestinians largely viewed Camp David as a betrayal that traded Sinai while leaving the PLO excluded and West Bank settlements accelerating, though leaders debated how to respond without Egypt’s backing.',
        israeli:
          'Most Israelis welcomed removing Egypt from the military front and gained US aid, while Likud settlers protested dismantling Yamit in Sinai and opposition groups criticised West Bank settlement expansion.',
      },
      causalChain: [
        'Nov 1977 Sadat in Jerusalem -> Sept 1978 Camp David (Carter)',
        'March 1979 Treaty returns 100% Sinai for recognition',
        'PLO excluded & settlements grow -> Arab boycott & 1981 Sadat murder',
      ],
      writingBridge: {
        qType: 'Paper 2 Q3 · Explain the importance of… (8 marks)',
        prompt: 'Explain the importance of the Camp David Accords (1978) for peace in the Middle East.',
        vocabBank: ['Camp David Accords (1978)', 'Treaty of Washington (1979)', 'Arab League boycott'],
        starterStem: 'Camp David was a historic turning point because it produced the first Arab–Israeli peace treaty, yet its importance was limited by…',
      },
    },
  },

  // =========================================================================
  // CH. 11 (epIdx 10): 1982–1988 — Q2 Analytical Narrative
  // =========================================================================
  {
    task: {
      kind: 'causal_linkage',
      aoLabel: 'Edexcel Paper 2 Q2 · Analytical Narrative (AO1/AO2)',
      prompt:
        'Order the three 1982–1988 developments chronologically, then select the accurate analytical linkage explaining Arafat’s December 1988 diplomatic shift:',
      events: [
        { id: 'e11_1', text: '1982–83: Israel invades Lebanon to expel the PLO to Tunis; Kahan Commission investigates Sabra and Shatila.' },
        { id: 'e11_2', text: 'Dec 1987: First Intifada erupts in Gaza and the West Bank; Hamas is founded in Gaza rejecting compromise.' },
        { id: 'e11_3', text: 'Nov–Dec 1988: At Algiers and Geneva, Arafat accepts UN Res 242/338, recognises Israel’s right to exist, and renounces terror.' },
      ],
      correctOrder: ['e11_1', 'e11_2', 'e11_3'],
      hingePrompt: 'Which analytical linkage (AO2 + Own Knowledge) explains how Steps 1–2 led to Step 3?',
      hingeOptions: [
        {
          text: 'Exiled in Tunis after 1982 and facing grassroots Intifada leaders plus rival Hamas in Gaza, Arafat met US conditions in Geneva to unlock direct US–PLO talks and keep the PLO relevant.',
          isCorrect: true,
          feedback: 'Strong AO2 + AO1 synthesis: connects Tunis exile, local Intifada/Hamas pressure, and Kissinger’s 3 US conditions.',
        },
        {
          text: 'The 1983 Kahan Commission handed control of Beirut back to the PLO in exchange for recognising Resolution 242.',
          isCorrect: false,
          feedback: 'Factual error: the Kahan Commission was an Israeli inquiry into Sabra and Shatila that forced Ariel Sharon to resign as Defence Minister.',
        },
        {
          text: 'Hamas merged into Fatah in December 1988 and ordered Arafat to sign a peace treaty with Lebanon.',
          isCorrect: false,
          feedback: 'Factual error: Hamas rejected Arafat’s 1988 recognition of Resolution 242 and remained a rival Islamist movement.',
        },
      ],
      verifiedSummary:
        'Israel’s 1982 Lebanon invasion drove the PLO to Tunis, while the 1987 First Intifada and rise of Hamas pushed Arafat in 1988 to accept 242/338, recognise Israel, and open direct US dialogue.',
    },
    debrief: {
      doNotCite: [
        'Noa, Avi & Yonatan at Tel Aviv’s plaza rally',
        'Layla Haddad & carved pomegranate charm in Ramallah',
      ],
      examSafeAO1: [
        '1982 Lebanon Invasion (PLO to Tunis)',
        '1983 Kahan Commission (Sabra & Shatila)',
        'Dec 1987 First Intifada',
        'Hamas Founded (Dec 1987)',
        '1988 Algiers & Geneva (242/338 & US Talks)',
      ],
      divergence: {
        palestinian:
          'Local Intifada committees built grassroots strikes and boycotts while Arafat’s exiled PLO leadership feared marginalisation; Hamas rejected territorial compromise, splitting Palestinians between two-state diplomacy and Islamist rejectionism.',
        israeli:
          '400,000 Israelis protested in Tel Aviv after Sabra and Shatila (prompting the Kahan Commission), while the First Intifada’s "Iron Fist" policing deepened sharp Israeli debate over retaining the territories.',
      },
      causalChain: [
        '1982 Lebanon War expels PLO to Tunis + 1983 Kahan Inquiry',
        'Dec 1987 First Intifada & founding of rival Hamas',
        'Dec 1988 Geneva: Arafat meets US terms (242/338) -> US–PLO dialogue',
      ],
      writingBridge: {
        qType: 'Paper 2 Q2 · Write an analytical narrative analysing… (8 marks)',
        prompt: 'Write a narrative account analysing how the 1982 Lebanon War and the First Intifada changed PLO strategy by 1988.',
        vocabBank: ['Tunis exile', 'First Intifada (1987)', '1988 Geneva speech'],
        starterStem: 'After the 1982 invasion of Lebanon exiled the PLO to Tunis, grassroots pressure during the 1987 First Intifada…',
      },
    },
  },

  // =========================================================================
  // CH. 12 (epIdx 11): 1991–1995 — Q3 Significance Appraisal (Asymmetric Contingency)
  // =========================================================================
  {
    task: {
      kind: 'significance_appraisal',
      aoLabel: 'Edexcel Paper 2 Q3 · Importance / Significance (AO1/AO2)',
      prompt:
        'Explain the importance of the Oslo Accords (1993–95) and the events of late 1995 for peace prospects. Select TWO verified evidence claims:',
      options: [
        {
          id: 'c12_a',
          text: 'Achieved historic mutual Israel–PLO recognition, created the Palestinian National Authority (PNA), and enabled the 1994 Israel–Jordan Peace Treaty.',
          isCorrect: true,
          feedback: 'Verified significance: Oslo I broke decades of mutual non-recognition and unlocked permanent peace with Jordan.',
        },
        {
          id: 'c12_b',
          text: 'Oslo II left 73% of the West Bank as Area C while deferring Jerusalem, refugees, and settlements—undermined by Hamas bombings and Yigal Amir’s November 1995 murder of PM Rabin.',
          isCorrect: true,
          feedback: 'Verified significance: explains both structural territorial limits (Area A 3% / B 24% / C 73%) and violent spoilers on both fringes.',
        },
        {
          id: 'c12_c',
          text: 'Oslo II permanently dismantled all West Bank Israeli settlements and resolved Jerusalem’s final status in September 1995.',
          isCorrect: false,
          feedback: 'Factual error: Jerusalem, refugees, borders, and settlements were deferred to final-status talks and remained unresolved.',
        },
        {
          id: 'c12_d',
          text: 'Yasser Arafat and Yitzhak Rabin dissolved the PNA in November 1995 to rejoin the Madrid framework under Soviet leadership.',
          isCorrect: false,
          feedback: 'Factual error: the USSR collapsed in 1991, and PM Rabin was assassinated on 4 November 1995.',
        },
      ],
      verifiedSummary:
        'Oslo I (1993) and Oslo II (1995) achieved mutual recognition, created the PNA, and enabled peace with Jordan—yet left fragmented Zones A/B/C and unresolved final status amid Hamas bombings and Rabin’s murder.',
    },
    debrief: {
      doNotCite: [
        'Miriam, Yonatan & Layla (composite generational households)',
        'Ibrahim’s 1948 iron key & courtyard candle vignette',
      ],
      examSafeAO1: [
        '1991 Gulf War & Soviet Collapse',
        '1993 Oslo I (White House Handshake)',
        '1994 Israel–Jordan Peace Treaty',
        'Sept 1995 Oslo II (Area A 3% / B 24% / C 73%)',
        '4 Nov 1995 Assassination of PM Rabin',
      ],
      divergence: {
        palestinian:
          'Many Palestinians hoped Oslo I would build towards statehood via the PNA, while critics argued Oslo II’s 3%/24%/73% split entrenched checkpoints and settlements, and Hamas opposed recognition through bombings.',
        israeli:
          'Labour supporters backed Rabin’s "land for peace" compromise and the 1994 Jordan treaty, while nationalist and settler opponents denounced Oslo II—culminating in Jewish extremist Yigal Amir’s murder of Rabin.',
      },
      causalChain: [
        '1991 Soviet collapse & PLO Gulf bankruptcy -> 1993 Oslo I & 1994 Jordan treaty',
        'Sept 1995 Oslo II creates PNA + fragmented Areas A (3%), B (24%), C (73%)',
        'Deferred final status, Hamas bombings & 4 Nov 1995 Rabin murder stall peace',
      ],
      writingBridge: {
        qType: 'Paper 2 Q3 · Explain the importance of… (8 marks)',
        prompt: 'Explain the importance of the Oslo Accords (1993–95) for attempts to achieve peace in the Middle East.',
        vocabBank: ['Oslo I & II', 'Palestinian National Authority (PNA)', 'Yitzhak Rabin (Nov 1995)'],
        starterStem: 'The Oslo Accords were hugely significant because they achieved mutual recognition, yet peace stalled by late 1995 when…',
      },
    },
  },
];
