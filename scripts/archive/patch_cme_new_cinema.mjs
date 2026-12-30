#!/usr/bin/env node
/**
 * scripts/patch_cme_new_cinema.mjs
 *
 * Updates `data/quick_story_cinema/cme_new.json` (13 lessons, 130 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (works 100% phone-in-pocket AND on screen)
 *   - Zero spoken "Source A-F" labels
 *   - 100% Grade 9 Edexcel 1HI0/P5 names, dates, stats, and causal detail retained
 *   - Rotating Cast A (KT1 lIdx 0..3 & KT3 lIdx 9..12) and Cast B (KT2 lIdx 4..8)
 *   - Resolves all 13 b7.image --strict-visuals repeat violations & 3 figure-sync notes
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'cme_new.json');

const B7_IMAGE_FIXES = {
  lesson_0: '/images/cme_middle_east_mandates_1921_map.jpg',
  lesson_1: '/images/cme_gcse_map_1947_partition.svg',
  lesson_2: '/units/cme_new/assets/palestine_1949_map.png',
  lesson_3: '/images/cme_gcse_map_1956_suez_crisis.svg',
  lesson_4: '/images/israel_national_water_carrier_1964_map.png',
  lesson_5: '/images/cme_six_day_war_sinai_armour_1967.jpg',
  lesson_6: '/images/cme_bar_lev_line_fortifications_1970.jpg',
  lesson_7: '/images/cme_jordan_fedayeen_1970_map.png',
  lesson_8: '/images/upgraded/gcse-cw-cme/cme_l8_yom_kippur_suez_pontoon_bridge_1973.jpg',
  lesson_9: '/units/cme_new/assets/carter_congress_camp_david_1978.jpg',
  lesson_10: '/images/cme_gcse_map_1978_operation_litani.svg',
  lesson_11: '/images/cme_new/museum/cme_museum_06_palestinian_intifada_thobe_1980s.jpg',
  lesson_12: '/images/upgraded/gcse-cw-cme/cme_l11_clinton_rabin_arafat_white_house_1993.jpg',
};

const B7_META_FIXES = {
  lesson_0: 'Israel State Archives / UNRWA Archives / National Archives (UK) • 1921',
  lesson_1: 'The History Revision Hub Original Curriculum Cartography • 2026 (Historical Map: 29 November 1947)',
  lesson_2: 'United Nations Truce Supervision Organization, Jerusalem • 1949',
  lesson_3: 'The History Revision Hub Original Curriculum Cartography • 2026 (Historical Map: October–November 1956)',
  lesson_4: 'Israel National Library / Mekorot Archives, Tel Aviv • 1964',
  lesson_5: 'Israel Defense Forces & Defense Establishment Archives (IDFA) / Wikimedia Commons • June 1967',
  lesson_6: 'Israel Defense Forces Archives / Wikimedia Commons • 20 November 1970',
  lesson_7: 'Wikimedia Commons (CC0 1.0 Public Domain Dedication) • 1970',
  lesson_8: 'National Photo Collection of Israel, Government Press Office (GPO) • 25 October 1973',
  lesson_9: 'Library of Congress, Prints & Photographs Division • 18 September 1978',
  lesson_10: 'The History Revision Hub Original Educational Cartography • 2026 (Historical Map: March 1978)',
  lesson_11: 'Wikimedia Commons • Late 1980s Intifada Embroidered Thobe',
  lesson_12: 'William J. Clinton Presidential Library / US National Archives (NARA) • 13 September 1993',
};

const BEATS_BY_LESSON = {
  lesson_0: [
    'Ride across the Hejaz desert in 1916. How did clashing British pledges turn Mandate Palestine into a bitter fight by 1939?',
    'Picture Sharif Hussein’s Arab riders crossing sand beneath their revolt flag. <short pause> In 1915, British official Henry McMahon wrote letters promising Arab independence. Yet vague exceptions left Palestine fiercely disputed.',
    'In May 1916, Britain and France struck the secret Sykes-Picot Agreement. They split Ottoman Arab lands like Iraq, Syria, and Transjordan into colonial zones. <short pause> When Russia leaked the deal in 1917, Arab leaders felt betrayed.',
    'On 2 November 1917, Foreign Secretary Arthur Balfour wrote to Lord Rothschild backing a Jewish home in Palestine. <short pause> Yet Arabs made up over 90 percent of residents. Britain now held clashing vows.',
    'From 1922, Britain ran Mandate Palestine for the League of Nations. <short pause> Absentee land sales pushed Arab tenant farmers off their land, sparking Jaffa and Jerusalem riots. Meanwhile, refugees fleeing Nazi Germany lifted the Jewish share towards 30 percent.',
    'In 1936, Grand Mufti Haj Amin al-Husseini backed a six-month strike and fierce three-year Arab Revolt. <short pause> Rebels blew up the Haifa oil pipeline. Britain sent 20,000 troops, backed the 1937 Peel partition plan, then crushed the rising.',
    'With war near in May 1939, Britain issued the MacDonald White Paper. It capped Jewish entry at 75,000 over five years. <short pause> London sought Arab calm to guard Gulf oil, yet enraged Zionists who turned against British rule.',
    'Set the 1915 Arab Revolt beside Balfour’s 1917 letter and the 1939 White Paper. <short pause> Britain courted Arab fighters, pledged a Jewish homeland, then capped entry on war’s brink. Every tactic bred deep mistrust.',
    'Look back at those desert riders in 1916. Between 1915 and 1917, McMahon, Sykes-Picot, and Balfour clashed over the same small land. By 1939, British rule had lost trust on both sides.',
    'When world war ended in 1945, hundreds of thousands of Holocaust survivors needed refuge. That rigid 1939 quota quickly blew Mandate Palestine apart.',
  ],
  lesson_1: [
    'Step onto Haifa’s dockside in July 1947. Why did Holocaust survival, armed attacks, and world shame force Britain out of Palestine?',
    'Picture Jewish Holocaust survivors behind steel wire aboard the ship SS Exodus. <short pause> After 1945, 250,000 survivors waited in European camps. President Truman urged admitting 100,000, yet Ernest Bevin kept a 1,500 monthly cap to guard Arab oil and Suez.',
    'Zionist groups—Haganah, Irgun, and Lehi—joined forces to blow up bridges, railways, and coastal radar. <short pause> Britain sent 100,000 soldiers to keep order. In June 1946, Operation Agatha jailed Zionist leaders, yet mass raids only deepened anger.',
    'On 22 July 1946, Menachem Begin’s Irgun bombed British headquarters inside Jerusalem’s King David Hotel, killing 91 people. <short pause> Shocked by civilian deaths, David Ben-Gurion ended Haganah’s pact with Irgun. Meanwhile, British staff retreated behind barbed-wire Bevingrads.',
    'Violence turned grim in July 1947. After Britain hanged three rebels, Irgun fighters hanged two kidnapped British sergeants. <short pause> Back home on bread rationing, angry British voters rioted and demanded troops leave Palestine at once.',
    'That same month, Royal Navy ships seized the migrant ship SS Exodus carrying 4,500 Holocaust survivors. <short pause> Bevin ordered those refugees shipped back to occupied Germany. Press cameras at Hamburg wrecked Britain’s moral standing worldwide.',
    'Broke and isolated, Prime Minister Attlee handed Palestine’s deadlock to the United Nations. <short pause> On 29 November 1947, UN Resolution 181 backed splitting Palestine into Arab and Jewish states with shared Jerusalem. Jews accepted; Arabs rejected it, sparking civil war.',
    'Put the ruined King David Hotel beside wanted posters and the 1947 UN partition map. <short pause> Armed sabotage in Jerusalem, British debt at home, and global shame forced London to fix its final exit for 14 May 1948.',
    'Look back at Haifa’s crowded harbour. No army of 100,000 could keep order after 91 died at the King David Hotel. Shipping 4,500 Exodus refugees back shamed Britain worldwide.',
    'By November 1947, UN Resolution 181 had failed to win peace. When Britain lowered the Union Jack in May 1948, Palestine’s civil war widened into a five-army war.',
  ],
  lesson_2: [
    'Step inside a packed Tel Aviv hall on 14 May 1948. How did Israel win statehood, and why did victory bring the Nakba?',
    'Picture David Ben-Gurion standing beneath Theodor Herzl’s portrait to proclaim the State of Israel. <short pause> Both the USA and USSR backed the new state within hours. Next dawn, five Arab League armies attacked without one shared war plan.',
    'UN mediator Count Bernadotte arranged a four-week truce in June 1948. <short pause> Ben-Gurion merged rival militias into one unified IDF and flew in Avia planes from Czechoslovakia. When fighting resumed, Israel held the firepower edge.',
    'For Palestinians, 1948 became the Nakba, or Catastrophe. <short pause> The Deir Yassin Massacre and Plan Dalet raids spread panic across over 400 villages. Around 700,000 Palestinian refugees fled into UNRWA camps, barred from returning home.',
    'At Rhodes in 1949, Ralph Bunche brokered truce deals along the Green Line. <short pause> Israel held 78 percent of Mandate Palestine, up from 55 percent under UN 181. Jordan took the West Bank and East Jerusalem; Egypt held Gaza.',
    'To build the young state, Israel passed the July 1950 Law of Return granting global Jews citizenship. <short pause> Airlifts from Yemen and Iraq, backed by army service and US loans, doubled the population to 1.4 million by 1952.',
    'Jewish newcomers lived in austere tent camps while building towns under strict rationing. <short pause> Yet across sealed Green Line borders, Arab states refused peace treaties, and Egypt shut the Suez Canal to Israeli ships.',
    'Set the 1948 invasion map beside fleeing refugees and the 1949 Rhodes borders. <short pause> Unified command and Czech arms secured Israel’s survival, yet 700,000 displaced Palestinians and missing peace treaties locked future conflict in place.',
    'Look back at Tel Aviv’s proclamation hall. Unity and truce weapons left Israel holding 78 percent of Palestine in 1949, while 700,000 stateless Palestinians faced permanent exile.',
    'Because Arab states signed only truces, hostile borders stayed tense. Soon fedayeen raids from Egyptian-held Gaza lit the fuse for Colonel Nasser and the 1956 Suez Crisis.',
  ],
  lesson_3: [
    'Stand beside Egypt’s Suez Canal in 1956. How did Gamal Abdel Nasser spark Britain and France’s last Middle Eastern war?',
    'Picture huge freighters gliding past desert banks under Egyptian pilots. <short pause> Trouble broke out in February 1955 when Israel’s Gaza Raid killed 38 Egyptian soldiers. Shamed before his own army, President Nasser turned urgently to Moscow for arms.',
    'Preaching Non-Alignment at Bandung, Nasser swapped cotton for 200 Czech MiG-15 jets and backed Communist China. <short pause> Angry, Washington pulled a 56-million-dollar Aswan Dam loan. On 26 July 1956, Nasser seized and nationalised the Suez Canal before cheering crowds.',
    'At secret Sèvres talks in October 1956, British, French, and Israeli ministers hatched a plot. <short pause> Israel struck Sinai on 29 October in Operation Kadesh. Anglo-French troops then landed at Port Said, claiming to guard the canal.',
    'President Eisenhower was furious that allies misled him while Soviet tanks crushed Hungary. <short pause> Threatening to block IMF loans and wreck the British pound, Washington forced Prime Minister Eden into an instant ceasefire on 6 November.',
    'Invading armies pulled out by March 1957 while UNEF blue helmets guarded Sinai’s border. <short pause> Israel gained calm borders and opened the Straits of Tiran to Eilat ships. Meanwhile, Nasser kept control of the Suez Canal.',
    'Defeat in Sinai brought huge political triumph in Cairo by 1957. <short pause> Hailed across Arab capitals, Nasser joined Egypt and Syria into the United Arab Republic in 1958. By contrast, British Middle East power lay broken.',
    'Compare Nasser’s Czech jets with the Sèvres war map and UNEF troops in Sinai. <short pause> Gaza’s raid drove Moscow arms deals, collusion sparked Port Said, and Washington’s dollar veto crowned Nasser across the Arab world.',
    'Look back at the Suez Canal after 1956. American cash pressure ended old European empires in the region, while 200 Soviet-built MiG jets anchored Moscow’s new influence in Cairo.',
    'From 1957 onwards, fragile calm hung solely on UNEF soldiers in Sinai and open ships through Tiran. Water fights and a false Soviet tip would soon snap both.',
  ],
  lesson_4: [
    'Step inside Cairo’s Arab Summit in January 1964. How did river water fights and border raids drag leaders into war by 1967?',
    'Picture Egyptian President Nasser shaking hands with Syrian leader Amin al-Hafiz before press cameras. <short pause> Behind warm smiles, Nasser warned Arab armies could not yet beat Israel. Instead, summits backed Ahmad Shukeiri in founding the Palestine Liberation Organisation.',
    'Later in 1964, Israel pumped Sea of Galilee water south via its National Water Carrier to Negev farms. <short pause> Angry Arab neighbours tried diverting Jordan headwaters. Israeli tanks and jets shelled Syrian sites until digging stopped.',
    'Refusing to wait for Arab armies, Yasser Arafat’s Fatah planted border mines in 1965. <short pause> After Syria’s 1966 coup, radical Damascus leaders armed raiders while Golan guns shelled Israeli farming kibbutzim below.',
    'When a border mine killed three Israeli soldiers, 4,000 troops hit Jordanian-ruled Samu on 13 November 1966. <short pause> Daylight raids killed 15 Jordanian soldiers and wrecked over 100 homes, sparking West Bank riots against pro-Western King Hussein.',
    'On 7 April 1967, Syrian guns fired on an Israeli tractor near the Sea of Galilee. <short pause> Israeli Mirage jets fought back, downing six Syrian MiG-21s and roaring low over Damascus in stinging shame.',
    'Across every border front, cautious leaders lost control of events. <short pause> Jordan and Syria mocked Nasser for hiding behind UN peacekeepers while borders burned. Arab rivals dared Cairo to prove its courage before May 1967.',
    'Set the Water Carrier pipeline beside Samu’s halftracks and Israel’s Mirage jets. <short pause> Water fights sparked gunfire, Samu shook Jordan’s throne, and six downed Syrian MiGs trapped Nasser inside his Cairo-Damascus pact.',
    'Look back at Cairo’s 1964 summit. No leader planned full-scale war that winter. Yet river politics, Fatah raids, and harsh strikes left pride too bruised for anyone to back down.',
    'Just five weeks after April 1967’s air battle over Damascus, a false Soviet warning reached Cairo. It straight away sparked the Six-Day War.',
  ],
  lesson_5: [
    'Stand on a scorching Sinai airstrip in June 1967. How did closing the Straits of Tiran spark Israel’s Six-Day War triumph?',
    'Picture three officers checking a wrecked Egyptian plane on flat desert sand. <short pause> At 7:45 a.m. on 5 June 1967, nearly 200 Israeli jets skimmed the sea below radar. Runway bombs trapped Cairo’s air force, wrecking over 300 planes in three hours.',
    'Crisis began in May 1967 when Moscow gave Cairo a false warning of Israeli troops near Syria. <short pause> Sending 100,000 soldiers into Sinai, Nasser expelled UNEF peacekeepers and shut the Straits of Tiran on 22 May.',
    'Jordan’s King Hussein signed a Cairo defence pact on 30 May as Iraqi troops moved west. <short pause> Washington failed to reopen Tiran by sea. Israel formed a unity cabinet, named Moshe Dayan Defence Chief, and chose pre-emptive war.',
    'With full air supremacy won by noon, Generals Tal and Sharon broke Egyptian Sinai lines in four days. <short pause> Marshal Amer ordered a hasty retreat. Jammed desert passes turned into wrecked columns as Israeli tanks reached Suez.',
    'Misled by false Cairo radio claiming wins, Jordan shelled West Jerusalem despite Israeli pleas to stay out. <short pause> Israeli troops hit back across the West Bank. Paratroopers stormed Lions’ Gate and took the Western Wall on 7 June.',
    'On 9–10 June, Israeli infantry stormed Syria’s steep Golan Heights bunkers just before the ceasefire. <short pause> Losing under 1,000 soldiers, Israel tripled its land area and put over one million Palestinians under military rule.',
    'Compare Israel’s Sinai tank columns with Jerusalem’s Lions’ Gate and the Golan Heights assault. <short pause> Morning air supremacy decided three fronts in six days: Egypt lost Sinai and Gaza, Jordan lost the West Bank, and Syria lost Golan.',
    'Look back at that ruined airfield in June 1967. Victory tripled Israel’s held land. Yet ruling over one million Palestinians in occupied towns brought immense political strain.',
    'Instead of making peace, Arab leaders met at Khartoum and vowed no peace, no recognition, and no talks. New settlements and UN envoys were about to clash.',
  ],
  lesson_6: [
    'Stand before Jerusalem’s Western Wall in June 1967. Why did UN Resolution 242 fail to stop settlements and clashes by 1969?',
    'Picture Israeli paratroopers gazing up at ancient limestone blocks after taking the Old City. <short pause> Days later, Israel’s parliament annexed East Jerusalem despite UN protests. Across the River Jordan, 300,000 to 350,000 Palestinians fled war, many losing homes twice.',
    'Arab leaders met at Khartoum in September 1967 while Syria boycotted talks. <short pause> Gulf oil states lifted boycotts to fund Egyptian and Jordanian armies. Together, leaders proclaimed the Three Noes: no peace, no recognition, and no talks with Israel.',
    'On 22 November 1967, Britain’s Lord Caradon drafted UN Resolution 242 linking Land for Peace. <short pause> Leaving out the word "the" before occupied territories split Israeli and Arab readings. Meanwhile, the PLO rejected 242 for calling Palestinians mere refugees.',
    'While talks stalled, Yigal Allon urged Jordan Valley guard farms across the West Bank. <short pause> Soon religious nationalists in Gush Emunim built hilltop towns too. Menachem Begin’s Likud backed them fully after winning power in 1977.',
    'Along the closed Suez Canal, choked with sunken ships, Israel built the 20-metre sand Bar-Lev Line. <short pause> Refusing to let truce lines freeze for good, Nasser launched daily shellfire in 1969’s War of Attrition.',
    'Across newly held maps, Resolution 242 stayed purely on paper. <short pause> Without shared trust, steep sand walls along Suez and fast-growing West Bank settlements turned temporary rule into hardened daily life.',
    'Set Khartoum’s Arab summit beside Resolution 242’s text and early West Bank farms at Kfar Etzion. <short pause> Khartoum ruled out talks, 242 held rival meanings, and new forts reshaped borders every month.',
    'Look back at Jerusalem’s Western Wall in 1967. UN Resolution 242 shaped every later treaty. Yet ignoring Palestinian statehood after 350,000 fled left the 20-metre Bar-Lev wall facing fresh raids.',
    'Sure beaten Arab armies could never free them, Palestinian fighters inside Jordan launched their own campaign—from Karameh to Black September and Munich.',
  ],
  lesson_7: [
    'Stand beside a wrecked tank at Karameh in March 1968. How did PLO tactics shift from border bases to Black September and Munich?',
    'Picture Jordan’s King Hussein checking captured Israeli armour after fierce street fighting. <short pause> Though Israel destroyed Fatah’s Karameh camp, defenders killed 28 soldiers. Arab TV hailed the stand, lifting Fatah chief Yasser Arafat to PLO Chairman in 1969.',
    'Chasing world cameras, George Habash’s Marxist PFLP hijacked four jets on 6 September 1970. <short pause> After freeing 300 hostages, gunmen blew up three empty airliners on Jordan’s Dawson’s Field strip. Those live TV blasts openly shamed King Hussein.',
    'Armed PLO groups soon ran checkpoints across Amman like a state within Jordan. <short pause> King Hussein struck back on 16 September 1970. Jordan’s Bedouin army crushed the militias, beat back Syrian tanks, and forced the PLO out to Lebanon by 1971.',
    'Seeking revenge on 5 September 1972, covert Black September gunmen broke into Munich’s Olympic Village. <short pause> West German police barred Israeli help at Fürstenfeldbruck airbase. Their bungled ambush ended with all 11 Israeli athletes and coaches murdered.',
    'Watched live by 900 million television viewers, Munich horrified the world. <short pause> Israeli leader Golda Meir bombed camps in Lebanon and launched Mossad’s Operation Wrath of God. Meanwhile, airports worldwide brought in tight bag screening.',
    'Trace the Palestinian shift north from Amman to Beirut. <short pause> Driven out of Jordan by 1971, Arafat’s fighters rebuilt their base inside weak Lebanon, sparking another decade of deadly cross-border raids.',
    'Set King Hussein’s talks beside Amman’s ruined camp and Munich’s Olympic memorial plaque. <short pause> Karameh built guerrilla pride, Dawson’s Field sparked civil war, and Munich forced headlines onto world screens at brutal human cost.',
    'Look back at Karameh’s wreckage. After 1970–71 expulsion and 1972 terror, Western capitals refused PLO talks. Yet 900 million viewers saw Palestinians could no longer be ignored as mere refugees.',
    'Soon Cairo’s new leader, Anwar Sadat, judged that only another major war across the Suez Canal could break Washington and Israel’s diplomatic freeze.',
  ],
  lesson_8: [
    'Stand by a floating Suez Canal bridge in October 1973. How did Anwar Sadat’s attack and OPEC’s oil shock unlock diplomacy?',
    'Picture Egyptian military trucks surging past washed-out sand walls on 6 October 1973. <short pause> Striking on Yom Kippur during Ramadan, 80,000 Egyptians crossed under SAM-6 missiles as 1,400 Syrian tanks hit Golan. High-pressure water pumps washed Israel’s 20-metre sand cliffs flat.',
    'Earlier, Egypt’s 1969 War of Attrition had ended in a 1970 US ceasefire. <short pause> Prime Minister Golda Meir brushed aside Sadat’s 1971 canal peace offer. Frustrated by Moscow’s caution, Sadat expelled 15,000 Soviet advisers in 1972 and planned war.',
    'SAM-6 rockets downed Israeli jets while Soviet planes armed Cairo. <short pause> President Nixon launched Operation Nickel Grass, flying in 22,000 tonnes of US arms. General Ariel Sharon then crossed Suez onto its west bank, trapping Egypt’s Third Army.',
    'On 17 October 1973, Arab OPEC ministers launched oil cuts and a sales ban on Israel’s Western allies. <short pause> Oil prices jumped fourfold overnight. Long petrol queues and rising inflation hit Europe and America, forcing Washington to act.',
    'As superpowers neared nuclear alert, UN Resolution 338 halted fighting on 22 October. <short pause> Officers met at Kilometre 101 outside Cairo. Israeli troops stopped 100 kilometres short, though anger over surprise failures later forced Meir to quit.',
    'Neither side won outright on the 1973 battlefield, and UN Resolution 338 opened space for US talks. <short pause> Sadat won the pride to talk as an equal, while Israel learned sand walls never guaranteed safety.',
    'Compare Egypt’s canal crossing with American petrol queues and the Kilometre 101 tent. <short pause> Breached forts shook Israeli certainty, OPEC’s oil weapon jolted Western economies, and truce talks opened the door to US peacemaking.',
    'Look back at Suez’s pontoon bridge. Over 2,600 Israeli dead broke the myth of safety. Fourfold oil shocks moved Washington, and UN Resolution 338 cracked six years of deadlock.',
    'Shaken by the 1973 oil shock, US Secretary of State Henry Kissinger boarded jets for tireless shuttle flights between Cairo, Damascus, and Jerusalem.',
  ],
  lesson_9: [
    'Step onto the White House lawn in March 1979. How did Henry Kissinger and Jimmy Carter win peace between Israel and Egypt?',
    'Picture Anwar Sadat, Jimmy Carter, and Menachem Begin clasping hands before Egyptian and Israeli flags. <short pause> Those joined hands ended thirty years of war. The turn began when OPEC oil shocks pushed Washington to replace Moscow as lead broker.',
    'Flying steadily between capitals, Kissinger struck two Sinai troop pullback deals in 1974 and 1975. <short pause> Israeli tanks pulled back from the canal, letting Sadat reopen Suez in June 1975. Restored tolls eased debt and tied Cairo to Washington.',
    'Shaken by deadly January 1977 bread riots, Sadat stunned the world by flying straight to Jerusalem that November. <short pause> Speaking to Israel’s Knesset directly, he offered peace for Sinai. Begin visited Ismailia next, yet settlements stalled direct talks.',
    'To rescue talks in September 1978, President Jimmy Carter invited Begin and Sadat to Camp David for thirteen secluded days. <short pause> Carrying drafts between cabins himself, Carter sealed two Accords—though Palestinian statehood stayed stuck behind vague self-rule promises.',
    'Signed on 26 March 1979, the Washington Peace Treaty returned all of Sinai in three stages by April 1982. <short pause> Israel even cleared its Yamit town in return for embassies and open shipping through Tiran and Suez.',
    'Angry at a separate peace leaving Palestinians out, Arab states suspended Egypt and moved League offices to Tunis. <short pause> Israel’s 1980 Jerusalem Law froze self-rule talks. On 6 October 1981, Islamist soldiers shot Sadat dead at a parade.',
    'Set Aspen Lodge talks beside the Camp David signing and Sinai’s pullback zones map. <short pause> Sadat’s Knesset trip broke taboo, Carter bridged deadlock, and staged Sinai pullbacks bought southern peace at the price of Arab boycott.',
    'Look back at the White House handshake. Between 1974 and 1979, three pullback phases built lasting peace that Sadat’s successor Hosni Mubarak kept even after 6 October 1981.',
    'Yet leaving Palestinian statehood unsolved simply shifted violence north. Freed from a two-front war with Egypt, Israel soon aimed its tanks at Lebanon.',
  ],
  lesson_10: [
    'Step onto Lebanon’s coastal road in June 1982. Why did Israel invade Beirut, and how did occupation shift world sympathy?',
    'Picture Israeli officers leaning over coastal maps beside an armoured carrier heading north for Beirut. <short pause> Eight years earlier, in November 1974, Yasser Arafat spoke at the UN and won observer status. Yet the PLO Charter and border raids still blocked peace.',
    'Among 300,000 refugees in Lebanon, PLO camps ran clinics yet armed Fatahland, sparking Lebanon’s 1975 civil war. <short pause> After a deadly 1978 bus raid, 26,000 Israeli troops launched Operation Litani before UNIFIL stepped in.',
    'Katyusha rockets still drove northern Israeli families into concrete shelters. <short pause> After gunmen shot Israel’s London envoy in June 1982, Ariel Sharon acted fast. His tanks crossed UNIFIL lines under Operation Peace for Galilee.',
    'For two summer months, Israeli shells cut power and water across surrounded West Beirut. <short pause> Thousands of Lebanese civilians died under heavy bombing. US envoy Philip Habib then arranged a guarded sea exit sending Arafat and PLO fighters to Tunis.',
    'In September 1982, Israeli troops sealed Sabra and Shatila camps. Lebanese Phalange militias then killed 800 to 3,500 unarmed civilians. <short pause> World outrage and huge Tel Aviv protests pushed Israel’s Kahan Inquiry to force Sharon out in February 1983.',
    'Foreign troops faced deadly bombs and left by 1984 as Lebanon’s peace deal failed. <short pause> Israel pulled back into a southern security zone in January 1985. Yet long occupation bred a tougher Iran-backed Shia foe: Hezbollah.',
    'Compare Arafat’s UN speech with Ariel Sharon overlooking Beirut and the 1983 Kahan Report. <short pause> Fatahland sparked invasion, and Beirut’s siege sent the PLO to Tunis. Yet Sabra and Shatila scarred Israel abroad and forged Hezbollah.',
    'Look back at Lebanon’s coastal road in 1982. Pushing PLO chiefs to Tunis in 1982 and the 1983 Kahan report settled nothing. Tanks could not silence families in Gaza and the West Bank.',
    'Just two years after Israel’s 1985 pullback, anger over twenty years of military rule and settlements burst into the First Intifada.',
  ],
  lesson_11: [
    'Step onto a smoky Gaza street in December 1987. How did the First Intifada push Arafat towards a two-state speech in 1988?',
    'Picture Palestinian youths raising flags across razor wire beside Israeli soldiers. <short pause> Twenty years of army rule since 1967 brought curfews, house searches, arrest without trial, and growing settlements. Young Palestinians grew sure occupation would never end quietly.',
    'When an Israeli army lorry killed four Palestinians in December 1987, riots swept into the First Intifada—meaning shaking off. <short pause> Local leaders formed the underground UNLU. Their shop boycotts, tax strikes, and barricades stunned exiled chiefs in Tunis.',
    'Defence Chief Yitzhak Rabin hit back with an Iron Fist—shutting schools, wrecking homes, and expelling leaders. <short pause> Around 1,200 Palestinians died by 1993. Yet nightly TV footage of armed troops facing youths shifted sympathy across Europe and America.',
    'Inside Gaza, Islamists founded Hamas in late 1987, rejecting any peace deal with Israel. <short pause> Then in July 1988, Jordan’s King Hussein dropped all claims to the West Bank. Facing two rivals, Arafat had to act fast.',
    'Speaking at a UN meeting in Geneva in December 1988, Arafat met Washington’s exact terms. <short pause> He backed a two-state plan, accepted UN Resolution 242, and recognised Israel. Dropping terror unlocked formal US-PLO talks.',
    'Over 80 nations swiftly backed Palestinian statehood, lifting Arafat’s world standing. <short pause> Yet Hamas fought compromise, Israeli settlements grew, and tight checkpoints kept peace out of reach on the ground.',
    'Set Gaza’s burning barricades beside West Bank arrests and Geneva’s UN assembly hall. <short pause> Shop strikes broke calm, TV cameras shifted Western allies, and Arafat’s two-state speech opened the path to 1990s peace talks.',
    'Look back at Gaza’s 1987 protests. Five years of civil defiance proved army rule unwinnable. Geneva won support from over 80 states despite Hamas opposition.',
    'Soon the Soviet Union collapsed and the 1991 Gulf War changed Middle East power. Both shifts drove Israel and the PLO towards secret talks at Oslo.',
  ],
  lesson_12: [
    'Step onto the White House lawn on 13 September 1993. How did Cold War shifts bring Oslo—and why did extremists strike back?',
    'Picture Yitzhak Rabin and Yasser Arafat shaking hands beside President Bill Clinton. <short pause> That tense handshake reversed forty years of mutual denial. Losing Soviet shields and Gulf funds after Iraq’s 1991 defeat pushed the PLO towards US peace talks.',
    'With unmatched clout after the 1991 Gulf War, President Bush called the October 1991 Madrid Conference. <short pause> Israeli, Arab, and Palestinian teams met face to face for the first time, though Prime Minister Shamir refused land deals.',
    'Deadlock broke when Labour’s Yitzhak Rabin won Israel’s 1992 vote. <short pause> Foreign Minister Shimon Peres quietly backed fourteen rounds of secret Norwegian talks at Oslo. Negotiators sealed mutual recognition letters and a five-year self-rule timetable.',
    'Rabin, Peres, and Arafat shared the 1994 Nobel Peace Prize after signing Oslo I. <short pause> Israeli troops left Gaza and Jericho in May 1994, forming the Palestinian National Authority. Talks delayed Jerusalem, settlements, borders, and refugees.',
    'On 26 October 1994, Rabin and King Hussein signed the Israel-Jordan Peace Treaty, settling border and water disputes. <short pause> In September 1995, Oslo II split the West Bank into Areas A, B, and C. Israel kept full rule over 60 percent.',
    'Extremists on both sides struck fiercely to wreck Oslo. <short pause> Settler Baruch Goldstein shot 29 Muslim worshippers in Hebron before Hamas launched deadly bus bombs. On 4 November 1995, Israeli fanatic Yigal Amir shot Rabin dead at a Tel Aviv rally.',
    'Set Madrid’s conference table beside the Oslo II West Bank map and Rabin’s final peace rally. <short pause> Cold War shifts opened talks, and Oslo II rebuilt self-rule. Yet Area C splits and violent extremists broke peace hopes by November 1995.',
    'Look back at that White House handshake. Between 1991 and 1993, peace opened up. Yet leaving 60 percent in Area C and delaying Jerusalem left extremists armed before 4 November 1995.',
    'Fifty years after 1945, peace between Israelis and Palestinians hung in the balance. Whenever core disputes over borders, security, and justice stay unsolved, hard-won treaties remain deeply fragile.',
  ],
};

function applyCmePhonetics(s) {
  return String(s || '')
    .replace(/9–10 June/g, 'the ninth and tenth of June')
    .replace(/1915–39/g, 'nineteen fifteen to nineteen thirty-nine')
    .replace(/1915 and 1917/g, 'nineteen fifteen and nineteen seventeen')
    .replace(/1945–95/g, 'nineteen forty-five to nineteen ninety-five')
    .replace(/1948–49/g, 'nineteen forty-eight to nineteen forty-nine')
    .replace(/1967–69/g, 'nineteen sixty-seven to nineteen sixty-nine')
    .replace(/1970–71/g, 'nineteen seventy to seventy-one')
    .replace(/1974 and 1975/g, 'nineteen seventy-four and nineteen seventy-five')
    .replace(/1974 and 1979/g, 'nineteen seventy-four and nineteen seventy-nine')
    .replace(/1991 and 1993/g, 'nineteen ninety-one and nineteen ninety-three')
    .replace(/1990s/g, 'nineteen nineties')
    .replace(/7:45 a\.m\./g, 'seven forty-five a-m')
    // People, places, and acronyms
    .replace(/Gamal Abdel Nasser/g, 'Ga-mal Ab-del Naas-er')
    .replace(/Nasser’s/g, 'Naas-er’s')
    .replace(/Nasser's/g, 'Naas-er’s')
    .replace(/\bNasser\b/g, 'Naas-er')
    .replace(/Menachem Begin’s/g, 'Me-nah-khem Bay-gin’s')
    .replace(/Menachem Begin/g, 'Me-nah-khem Bay-gin')
    .replace(/\bBegin\b/g, 'Bay-gin')
    .replace(/Ben-Gurion’s/g, 'Ben-Goo-ree-on’s')
    .replace(/Ben-Gurion/g, 'Ben-Goo-ree-on')
    .replace(/Yitzhak Rabin’s/g, 'Yitz-hak Rah-been’s')
    .replace(/Yitzhak Rabin/g, 'Yitz-hak Rah-been')
    .replace(/Rabin’s/g, 'Rah-been’s')
    .replace(/\bRabin\b/g, 'Rah-been')
    .replace(/Sykes-Picot/g, 'Sykes Pee-koh')
    .replace(/Sharif Hussein’s/g, 'Sha-reef Hoo-sayn’s')
    .replace(/Sharif Hussein/g, 'Sha-reef Hoo-sayn')
    .replace(/King Hussein’s/g, 'King Hoo-sayn’s')
    .replace(/King Hussein/g, 'King Hoo-sayn')
    .replace(/Haj Amin al-Husseini/g, 'Haj Ah-meen al-Hoo-say-nee')
    .replace(/Amin al-Hafiz/g, 'Ah-meen al-Hah-fiz')
    .replace(/Ahmad Shukeiri/g, 'Ah-mad Shoo-kay-ree')
    .replace(/Yasser Arafat’s/g, 'Yah-ser A-ra-fat’s')
    .replace(/Yasser Arafat/g, 'Yah-ser A-ra-fat')
    .replace(/Arafat’s/g, 'A-ra-fat’s')
    .replace(/\bArafat\b/g, 'A-ra-fat')
    .replace(/Moshe Dayan/g, 'Mo-sheh Die-ahn')
    .replace(/Levi Eshkol/g, 'Lee-vee Esh-kol')
    .replace(/Yigal Allon/g, 'Yee-gal Ah-lon')
    .replace(/Yigal Amir/g, 'Yee-gal Ah-meer')
    .replace(/Shimon Peres/g, 'Shee-mon Pe-rez')
    .replace(/\bPeres\b/g, 'Pe-rez')
    .replace(/\bShamir\b/g, 'Sha-meer')
    .replace(/\bEilat\b/g, 'Ay-lat')
    .replace(/Baruch Goldstein/g, 'Ba-rookh Gold-stine')
    .replace(/Golda Meir/g, 'Golda May-ear')
    .replace(/Meir/g, 'May-ear')
    .replace(/Anwar Sadat’s/g, 'An-war Sa-dat’s')
    .replace(/Anwar Sadat/g, 'An-war Sa-dat')
    .replace(/Sadat’s/g, 'Sa-dat’s')
    .replace(/\bSadat\b/g, 'Sa-dat')
    .replace(/Hosni Mubarak/g, 'Hos-nee Moo-bah-rak')
    .replace(/George Habash’s/g, 'George Ha-bash’s')
    .replace(/George Habash/g, 'George Ha-bash')
    .replace(/\bSèvres\b/g, 'Sev-ra')
    .replace(/\bTiran\b/g, 'Tee-rahn')
    .replace(/\bHejaz\b/g, 'Heh-jaz')
    .replace(/\bHaganah’s/g, 'Ha-ga-nah’s')
    .replace(/\bHaganah\b/g, 'Ha-ga-nah')
    .replace(/\bIrgun\b/g, 'Eer-goon')
    .replace(/\bLehi\b/g, 'Lay-hee')
    .replace(/\bBevingrads\b/g, 'Bev-in-grads')
    .replace(/\bSS Exodus\b/g, 'S-S Exodus')
    .replace(/\bNakba\b/g, 'Nahk-bah')
    .replace(/Deir Yassin/g, 'Dayr Yah-seen')
    .replace(/Plan Dalet/g, 'Plan Dah-let')
    .replace(/\bfedayeen\b/g, 'fed-ah-yeen')
    .replace(/\bkibbutzim\b/g, 'ki-boot-seem')
    .replace(/\bSamu’s\b/g, 'Sa-moo’s')
    .replace(/\bSamu\b/g, 'Sa-moo')
    .replace(/\bKnesset\b/g, 'Kness-et')
    .replace(/Gush Emunim/g, 'Goosh Em-oo-neem')
    .replace(/\bLikud\b/g, 'Lee-kood')
    .replace(/\bKarameh’s\b/g, 'Ka-rah-meh’s')
    .replace(/\bKarameh\b/g, 'Ka-rah-meh')
    .replace(/Fürstenfeldbruck/g, 'Fyoor-sten-felt-brook')
    .replace(/\bIsmailia\b/g, 'Iss-may-lee-a')
    .replace(/\bYamit\b/g, 'Ya-meet')
    .replace(/\bFatahland\b/g, 'Fa-tah-land')
    .replace(/\bFatah\b/g, 'Fa-tah')
    .replace(/\bKatyusha\b/g, 'Kat-yoo-sha')
    .replace(/\bPhalange\b/g, 'Fa-lanj')
    .replace(/Sabra and Shatila/g, 'Sab-rah and Sha-tee-la')
    .replace(/\bKahan\b/g, 'Ka-han')
    .replace(/\bHezbollah\b/g, 'Hez-bol-lah')
    .replace(/\bIntifada\b/g, 'In-ti-fah-da')
    .replace(/\bHamas\b/g, 'Ha-mass')
    .replace(/\bHebron\b/g, 'Heh-bron')
    .replace(/MiG-15s?/g, (m) => (m.endsWith('s') ? 'Mig fifteens' : 'Mig fifteen'))
    .replace(/MiG-21s?/g, (m) => (m.endsWith('s') ? 'Mig twenty-ones' : 'Mig twenty-one'))
    .replace(/\bMiGs\b/g, 'Migs')
    .replace(/\bMiG\b/g, 'Mig')
    .replace(/SAM-6/g, 'Sam-six')
    .replace(/OPEC’s/g, 'Oh-peck’s')
    .replace(/\bOPEC\b/g, 'Oh-peck')
    .replace(/Oslo I\b/g, 'Oslo One')
    .replace(/Oslo II\b/g, 'Oslo Two')
    .replace(/Resolution 181/g, 'Resolution one eight one')
    .replace(/Resolution 242’s/g, 'Resolution two four two’s')
    .replace(/Resolution 242/g, 'Resolution two four two')
    .replace(/\bUN 181\b/g, 'U-N one eight one')
    .replace(/\b242\b/g, 'two four two')
    .replace(/Resolution 338/g, 'Resolution three three eight')
    .replace(/Kilometre 101/g, 'Kilometre one hundred and one')
    // Abbreviations
    .replace(/\bUSA\b/g, 'U-S-A')
    .replace(/\bUSSR\b/g, 'U-S-S-R')
    .replace(/US-PLO/g, 'U-S P-L-O')
    .replace(/\bUS\b/g, 'U-S')
    .replace(/\bUNRWA\b/g, 'U-N-R-W-A')
    .replace(/\bUNEF\b/g, 'U-N-E-F')
    .replace(/\bUNLU\b/g, 'U-N-L-U')
    .replace(/\bUNIFIL\b/g, 'Yoo-ni-fil')
    .replace(/\bUN\b/g, 'U-N')
    .replace(/\bIDF\b/g, 'I-D-F')
    .replace(/\bIMF\b/g, 'I-M-F')
    .replace(/\bPLO\b/g, 'P-L-O')
    .replace(/\bPFLP\b/g, 'P-F-L-P')
    .replace(/\bPNA\b/g, 'P-N-A')
    // Numbers & measures
    .replace(/56-million-dollar/g, 'fifty-six-million-dollar')
    .replace(/1\.4 million/g, 'one point four million')
    .replace(/900 million/g, 'nine hundred million')
    .replace(/700,000/g, 'seven hundred thousand')
    .replace(/350,000/g, 'three hundred and fifty thousand')
    .replace(/300,000/g, 'three hundred thousand')
    .replace(/250,000/g, 'two hundred and fifty thousand')
    .replace(/100,000/g, 'one hundred thousand')
    .replace(/80,000/g, 'eighty thousand')
    .replace(/75,000/g, 'seventy-five thousand')
    .replace(/26,000/g, 'twenty-six thousand')
    .replace(/22,000/g, 'twenty-two thousand')
    .replace(/20,000/g, 'twenty thousand')
    .replace(/15,000/g, 'fifteen thousand')
    .replace(/4,500/g, 'four thousand five hundred')
    .replace(/4,000/g, 'four thousand')
    .replace(/3,500/g, 'three thousand five hundred')
    .replace(/2,600/g, 'two thousand six hundred')
    .replace(/1,500/g, 'fifteen hundred')
    .replace(/1,400/g, 'one thousand four hundred')
    .replace(/1,200/g, 'one thousand two hundred')
    .replace(/1,000/g, 'one thousand')
    .replace(/\b800\b/g, 'eight hundred')
    .replace(/\b400\b/g, 'four hundred')
    .replace(/\b300\b/g, 'three hundred')
    .replace(/\b200\b/g, 'two hundred')
    .replace(/\b100\b/g, 'one hundred')
    .replace(/\b91\b/g, 'ninety-one')
    .replace(/\b90 percent/g, 'ninety percent')
    .replace(/\b80 nations/g, 'eighty nations')
    .replace(/\b80 states/g, 'eighty states')
    .replace(/\b78 percent/g, 'seventy-eight percent')
    .replace(/\b60 percent/g, 'sixty percent')
    .replace(/\b55 percent/g, 'fifty-five percent')
    .replace(/\b38\b/g, 'thirty-eight')
    .replace(/\b30 percent/g, 'thirty percent')
    .replace(/\b29\b/g, 'twenty-nine')
    .replace(/\b28\b/g, 'twenty-eight')
    .replace(/\b15\b/g, 'fifteen')
    .replace(/\b11\b/g, 'eleven')
    .replace(/20-metre/g, 'twenty-metre');
}

function countSyllables(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const m = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function measureReadability(text) {
  const clean = String(text || '').replace(/<[^>]+>/g, ' ').replace(/[—–]/g, ' ').replace(/\s+/g, ' ').trim();
  const sentenceWords = (s) => (s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []);
  const sents = clean.split(/[.!?]+/).map((s) => s.trim()).filter((s) => sentenceWords(s).length >= 2);
  const words = clean.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  let syls = 0;
  for (const w of words) syls += countSyllables(w);
  const wps = words.length / Math.max(1, sents.length);
  const spw = syls / Math.max(1, words.length);
  const fkGrade = 0.39 * wps + 11.8 * spw - 15.59;
  const maxSentWords = sents.reduce((mx, s) => Math.max(mx, sentenceWords(s).length), 0);
  return {
    words: words.length,
    sents: sents.length,
    avgWps: Number(wps.toFixed(1)),
    maxSentWords,
    fkGrade: Number(fkGrade.toFixed(1)),
    readingAge: Number((fkGrade + 5).toFixed(1)),
  };
}

const SOURCEMETA_CLEANUP = {
  'lesson_7/b2': 'White House Photo Office / U.S. National Archives (NARA 194338) • 8 December 1970',
  'lesson_7/b4': 'High Contrast / Wikimedia Commons (CC BY 3.0 DE) • June 2012',
  'lesson_9/b3': 'White House Photo Office / U.S. National Archives (NARA 181133) • 7 September 1978',
};

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  const deicticRe = /\b(zoom\s+(?:in|onto|down|right)|move\s+close|look\s+closely|standing\s+here|pull\s+back\s+to|step\s+back\s+to|shown\s+here|this\s+poster|this\s+photo)\b/i;

  const badBeats = [];
  spec.lessons.forEach((lesson, lIdx) => {
    const rewritten = BEATS_BY_LESSON[lesson.lessonId];
    if (!Array.isArray(rewritten) || rewritten.length !== lesson.beats.length) {
      throw new Error(`Missing or mismatched rewritten beats for ${lesson.lessonId}`);
    }

    // Cast A on KT1 (lIdx 0..3) & KT3 (lIdx 9..12); Cast B on KT2 (lIdx 4..8)
    const useCastA = lIdx <= 3 || lIdx >= 9;
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = applyCmePhonetics(expandBritishDatesForSpeech(text));

      if (deicticRe.test(text)) {
        badBeats.push(`${lesson.lessonId}/b${bIdx}: camera deictic -> ${text}`);
      }
      if (/\bSource\s+[A-F]\b/i.test(text) || /\bSource\s+[A-F]\b/i.test(ttsText)) {
        badBeats.push(`${lesson.lessonId}/b${bIdx}: spoken Source X label`);
      }

      const nextBeat = {
        ...b,
        speaker,
        voiceKey,
        style,
        pauseBeforeSec: bIdx === 0 ? 0.12 : 0.08,
        pauseAfterSec: bIdx === lesson.beats.length - 1 ? 1.5 : 0.16,
        text,
        ttsText,
      };
      if (bIdx === 7 && B7_IMAGE_FIXES[lesson.lessonId]) {
        nextBeat.image = B7_IMAGE_FIXES[lesson.lessonId];
        if (B7_META_FIXES[lesson.lessonId]) {
          nextBeat.sourceMeta = B7_META_FIXES[lesson.lessonId];
        }
      }
      const cleanMetaKey = `${lesson.lessonId}/b${bIdx}`;
      if (SOURCEMETA_CLEANUP[cleanMetaKey]) {
        nextBeat.sourceMeta = SOURCEMETA_CLEANUP[cleanMetaKey];
      }
      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 CME 13-Step Unit Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(`  ${l.lessonId.padEnd(10)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`);
  });

  if (stats.avgWps > 14.5 || stats.maxSentWords > 24 || stats.readingAge > 14.5) {
    throw new Error(`Readability gate failed: avgWps=${stats.avgWps}, maxSent=${stats.maxSentWords}, RA=${stats.readingAge}`);
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 130-beat CME Cinema JSON (rotating Cast A KT1/KT3 & Cast B KT2).');
}

main();
