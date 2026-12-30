#!/usr/bin/env node
/**
 * scripts/patch_aqa_cold_war_cinema.mjs
 *
 * Updates `data/quick_story_cinema/aqa_cold_war.json` (12 lessons, 120 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels or banned brand/school tokens
 *   - 100% Grade 9 names, dates, stats, and causal detail retained
 *   - Graphic headline stats aligned verbatim with spoken beat text (--strict-numbers)
 *   - Rotating Cast A (Part 1: lesson_1..lesson_4; Part 3: lesson_9..lesson_12)
 *     and Cast B (Part 2: lesson_5..lesson_8)
 *   - Resolves all 10 b7.image --strict-visuals repeat violations & aligns
 *     captions/origins with Eyes-First read_file archival verification
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'aqa_cold_war.json');

const COVER_FIXES = {
  lesson_9: {
    hookSub:
      'Press Play to explore crowds confronting East German border guards at the Brandenburg Gate in August 1961 as two historians trace Kennedy and Khrushchev’s Berlin stand-off.',
    provenance:
      'Crowds gathering before the Brandenburg Gate in Berlin as East German border police and water-cannon vehicles sealed crossings, August 1961 (Bundesarchiv / Public Domain).',
  },
  lesson_12: {
    hookSub:
      'Press Play to witness Nixon and Brezhnev signing SALT I at the Kremlin table in May 1972 as two historians weigh why cautious Détente emerged.',
    provenance:
      'US President Richard Nixon and Soviet General Secretary Leonid Brezhnev signing the SALT I agreements in the Grand Kremlin Palace, Moscow, May 1972 (US Gov / Richard Nixon Library, Public Domain).',
  },
};

const GRAPHIC_FIXES = {
  lesson_9: {
    0: {
      top: {
        kicker: 'OPERATION ROSE',
        title: 'Police Sealed Brandenburg Gate',
        sub: 'Closed **all crossings** on 13 August before building the Wall',
        tone: 'red',
      },
    },
  },
  lesson_12: {
    0: {
      badge: 'Kremlin Signing',
      top: {
        kicker: 'STALEMATE RECOGNITION',
        title: 'Nixon & Brezhnev Signed in Moscow',
        sub: 'First sitting **US President** to visit the Kremlin',
        tone: 'blue',
      },
    },
  },
};

const BEAT_FIXES = {
  lesson_6: {
    4: {
      caption:
        'American soldiers inspecting a narrow, concealed Vietcong tunnel shaft during operations in South Vietnam.',
    },
  },
  lesson_9: {
    0: {
      caption:
        'Crowds gathering before Berlin’s Brandenburg Gate as East German police and water-cannon vehicles sealed crossings, August 1961.',
      sourceTag: 'BRANDENBURG GATE · AUG 1961',
      sourceMeta: 'Border closure at the Brandenburg Gate',
    },
    1: {
      caption:
        'Close view of the East German police cordon and armoured vehicle blocking the central road through the Brandenburg Gate, August 1961.',
      sourceTag: 'CLOSE DETAIL · CLOSED CROSSING',
      sourceMeta: 'Border cordon at Brandenburg Gate',
      originX: 52,
      originY: 56,
    },
    8: {
      caption:
        'Full view of Berliners standing before the closed Brandenburg Gate, August 1961.',
    },
  },
  lesson_10: {
    3: {
      caption:
        'Captured anti-Castro exiles of Brigade 2506 standing under armed Cuban guard after the failed Bay of Pigs landing, April 1961.',
    },
    4: {
      originX: 40,
      originY: 58,
    },
  },
  lesson_12: {
    0: {
      label: '0. Signing Inside the Kremlin',
      caption:
        'US President Richard Nixon and Soviet leader Leonid Brezhnev seated at the Grand Kremlin Palace signing table, May 1972.',
      sourceMeta: 'Nixon & Brezhnev at SALT I table',
    },
    1: {
      caption:
        'Close view of Nixon and Brezhnev signing at the Kremlin table: Détente paused confrontation without ending ideology.',
    },
    5: {
      caption:
        'Richard Nixon shaking hands with Chinese leader Mao Zedong in Beijing during his landmark February 1972 visit.',
    },
    8: {
      caption:
        'Full view of Nixon and Brezhnev signing the SALT I accords at the Kremlin, May 1972.',
    },
  },
};

const B7_IMAGE_FIXES = {
  lesson_2: {
    image: '/images/gcse_cold_war/kt2/cw_l7_b4_josip_broz_tito_archival.jpg',
    caption:
      'Yugoslav leader Josip Broz Tito arriving by car for an official state visit—defying Stalin’s control while remaining Communist.',
    sourceTag: 'COMPARISON · 1946–1948',
    sourceMeta: 'Iron Curtain satellites & Yugoslavia',
    originX: 50,
    originY: 42,
    compareImages: [
      {
        src: '/images/aqa_cold_war/l02_b1_iron_curtain_speech_1946.jpg',
        label: 'FULTON 1946',
        sub: 'Churchill sounds the alarm',
        tone: 'blue',
      },
      {
        src: '/images/aqa_cold_war/l02_b3_gottwald_prague_1948.jpg',
        label: 'PRAGUE 1948',
        sub: 'Armed Communist coup',
        tone: 'red',
      },
      {
        src: '/images/gcse_cold_war/kt2/cw_l7_b4_josip_broz_tito_archival.jpg',
        label: 'YUGOSLAVIA',
        sub: 'Tito splits with Stalin',
        tone: 'green',
      },
    ],
  },
  lesson_3: {
    image: '/images/cold_war/museum/museum_01b_care_package.jpg',
    caption:
      'An original US CARE relief package sent to post-war Europe alongside Truman Doctrine aid, Marshall Plan factories, and Stalin’s blocs.',
    sourceTag: 'COMPARISON · 1947–1949',
    sourceMeta: 'Containment aid & Stalin’s counter-blocs',
    originX: 50,
    originY: 50,
  },
  lesson_4: {
    image: '/images/cold_war/berlin_blockade_air_corridors_map.png',
    caption:
      'Allied air corridors supplying West Berlin across the Soviet zone alongside GDR statehood and NATO’s founding treaty.',
    sourceTag: 'COMPARISON · 1948–1949',
    sourceMeta: 'Air corridors, East Germany & NATO',
    originX: 50,
    originY: 48,
    compareImages: [
      {
        src: '/images/cold_war/berlin_blockade_air_corridors_map.png',
        label: 'AIR CORRIDORS',
        sub: '277,569 flights feed city',
        tone: 'blue',
      },
      {
        src: '/images/aqa_cold_war/l04_b4_gdr_founding_1949.jpg',
        label: 'TWO STATES',
        sub: 'FRG & GDR partition',
        tone: 'gold',
      },
      {
        src: '/images/aqa_cold_war/l04_b5_truman_signing_nato_1949.jpg',
        label: 'NATO PACT',
        sub: 'Article 5 defence shield',
        tone: 'red',
      },
    ],
  },
  lesson_5: {
    image: '/images/aqa_cold_war/l05_s1_macarthur_inchon_1950.jpg',
    caption:
      'General Douglas MacArthur observing the September 1950 Inchon landings alongside Moscow’s pact and the 1953 Panmunjom truce.',
    sourceTag: 'COMPARISON · 1950–1953',
    sourceMeta: 'Sino-Soviet Pact, Inchon & Armistice',
    originX: 46,
    originY: 46,
  },
  lesson_6: {
    image: '/images/aqa_conflict_asia/l05_b5_nlf_vietcong_guerrillas.jpg',
    caption:
      'Vietcong guerrillas in the Vietnamese jungle—showing how armed resistance met cancelled elections and US helicopter escalation.',
    sourceTag: 'COMPARISON · 1954–1963',
    sourceMeta: 'Geneva, Vietcong & US escalation',
    originX: 50,
    originY: 44,
    compareImages: [
      {
        src: '/images/aqa_cold_war/l06_b2_geneva_conference_1954.jpg',
        label: 'GENEVA 1954',
        sub: 'Elections cancelled in 1956',
        tone: 'gold',
      },
      {
        src: '/images/aqa_conflict_asia/l05_b5_nlf_vietcong_guerrillas.jpg',
        label: 'VIETCONG',
        sub: 'Tunnels beat open battle',
        tone: 'red',
      },
      {
        src: '/images/aqa_cold_war/l06_b4_vietnam_huey_landing.jpg',
        label: 'ESCALATION',
        sub: 'Advisers turn to troops',
        tone: 'blue',
      },
    ],
  },
  lesson_7: {
    image: '/images/aqa_cold_war/l07_b5_apollo_11_moon_1969.jpg',
    caption:
      'Astronaut Buzz Aldrin on the lunar surface during Apollo 11 in July 1969—climax of an arms and space race born from H-bombs.',
    sourceTag: 'COMPARISON · 1954–1969',
    sourceMeta: 'Arms race & space race milestones',
    originX: 50,
    originY: 42,
  },
  lesson_8: {
    image: '/images/aqa_cold_war/l08_s4_u2_wreckage_moscow_1960.jpg',
    caption:
      'Captured U-2 pilot Gary Powers’ survival gear displayed in Moscow in 1960, linking the Budapest crackdown to Paris Summit collapse.',
    sourceTag: 'COMPARISON · 1956–1960',
    sourceMeta: 'Budapest uprising & U-2 exhibition',
    originX: 50,
    originY: 50,
  },
  lesson_9: {
    image: '/images/aqa_cold_war/l09_s1_conrad_schumann_1961.jpg',
    caption:
      'Armed East German Kampfgruppen militia and armoured vehicles sealing streets by the Brandenburg Gate in August 1961.',
    sourceTag: 'COMPARISON · JUNE–OCT 1961',
    sourceMeta: 'Vienna, Brandenburg militia & Checkpoint Charlie',
    originX: 52,
    originY: 46,
  },
  lesson_11: {
    image: '/images/gcse_cold_war/soviet_tanks_hradcany_prague_1968.png',
    caption:
      'Clandestine view of Soviet T-55 tanks outside Hradčany Castle in Prague, August 1968—capturing Moscow’s clampdown and global backlash.',
    sourceTag: 'COMPARISON · 1968 CRACKDOWN',
    sourceMeta: 'Prague assembly, tanks & Romania protest',
    originX: 56,
    originY: 56,
  },
  lesson_12: {
    image: '/images/cold_war/soviet_consumer_goods_shortage_shoes.jpg',
    caption:
      'Bare shelves inside a Soviet rural shop—showing the domestic economic strain that pushed Moscow toward Beijing diplomacy and SALT I.',
    sourceTag: 'COMPARISON · FEB–MAY 1972',
    sourceMeta: 'Economic strain, Beijing & SALT I',
    originX: 52,
    originY: 46,
    compareImages: [
      {
        src: '/images/cold_war/soviet_consumer_goods_shortage_shoes.jpg',
        label: 'SOVIET STRAIN',
        sub: 'Economic pressure for trade',
        tone: 'blue',
      },
      {
        src: '/images/aqa_cold_war/l12_b3_nixon_china_1972.jpg',
        label: 'CHINA (FEB)',
        sub: 'Split Moscow & Beijing',
        tone: 'gold',
      },
      {
        src: '/images/aqa_cold_war/l12_b5_salt1_signing_moscow_1972.jpg',
        label: 'SALT I (MAY)',
        sub: 'First superpower missile cap',
        tone: 'green',
      },
    ],
  },
};

const BEATS_BY_LESSON = {
  lesson_1: [
    'Potsdam, July 1945. Three Allied leaders sit in wicker chairs—so why did their wartime alliance crack within months?',
    'Clement Attlee and Harry Truman sat beside Joseph Stalin after defeating Hitler. <short pause> Both Western leaders were brand new to summit talks. Worse, Truman hid news of an American atomic test in New Mexico days earlier.',
    'On 25 April 1945, American and Soviet soldiers embraced at Torgau on the Elbe. <short pause> Yet once Nazi Germany fell, the glue holding them together melted. Capitalist free votes clashed sharply with Stalin’s one-party Communist state.',
    'Earlier, at Yalta in February 1945, Churchill, Roosevelt, and Stalin signed broad pledges. <short pause> They agreed to split Germany into four zones and launch a United Nations. Yet Eastern Europe stayed vague, sparking fierce rows over Poland.',
    'At Potsdam from July to August 1945, Red Army troops already held Warsaw. <short pause> Stalin demanded massive German reparations for twenty-seven million Soviet war dead. Truman refused, determined not to wreck Germany’s economy again.',
    'Berlin itself was carved into four Allied sectors inside the Soviet zone. <short pause> Western garrisons sat one hundred miles deep inside Red Army land. Any future row over access could quickly turn into a siege.',
    'On 6 and 9 August 1945, US atomic bombs destroyed Hiroshima and Nagasaki. <short pause> Truman ended the Pacific war without Soviet help. Stalin saw nuclear secrecy as atomic blackmail and rushed Moscow’s own bomb.',
    'Three forces broke allied trust inside six months. <short pause> Vague Yalta deals collapsed over Poland. Potsdam stalled on German coal and factories, while Hiroshima launched a nuclear arms race.',
    'Three polite smiles at Cecilienhof Palace hid an unbridgeable divide. <short pause> With no shared Nazi enemy left, fear of capitalist encirclement and Soviet control pushed allies into Cold War.',
    'Returning to Moscow in August 1945, Stalin ordered scientists to build a Soviet bomb fast. <short pause> Germany stood split into four zones, setting the stage for Europe’s Iron Curtain.',
  ],
  lesson_2: [
    'Mödlareuth, July 1949. One narrow village stream splits neighbours into two worlds—so how did Stalin lock down Eastern Europe?',
    'A hand-painted sign marked the border of the American zone across the brook. <short pause> After two German invasions in thirty years, Stalin demanded obedient Communist buffer states. Yalta’s promise of free votes meant little to him.',
    'Wherever Red Army troops stayed after 1945, local Communists used salami tactics. <short pause> They joined coalitions, seized police and radio posts, and rigged elections. One by one, Poland, Romania, Bulgaria, and Hungary fell to Moscow.',
    'On 5 March 1946, Winston Churchill spoke in Fulton, Missouri beside President Truman. <short pause> He warned that an Iron Curtain had fallen from Stettin to Trieste. Outraged, Stalin compared Churchill to Hitler and tightened censorship.',
    'Only Czechoslovakia still kept a democratic coalition. Then in February 1948, Klement Gottwald’s armed Communist militias seized Prague. <short pause> Pro-Western minister Jan Masaryk fell to his death, shocking Western capitals.',
    'Across Moscow’s eight satellite states, propaganda posters praised Stalin as father and teacher. <short pause> Secret police silenced rival newspapers, while single-slate ballots guaranteed Communist victories.',
    'Yet one rebel Communist broke free. Josip Broz Tito had liberated Yugoslavia with local partisans, without Red Army help. <short pause> In June 1948, Stalin expelled Tito from Cominform—and Yugoslavia took Western trade.',
    'Compare Moscow’s satellite grip with Yugoslavia’s split. <short pause> Where Soviet tanks stood, salami tactics and the 1948 Prague coup crushed democracy. Only Tito’s independent partisans defied Moscow.',
    'Across that little village brook, barefoot children and an eastern border guard faced one western neighbour. <short pause> Stalin secured his defensive shield, yet frightened Washington into action.',
    'After Prague fell in February 1948, American hesitation vanished. <short pause> Tito’s split proved Communism was not one solid bloc, and Washington chose dollars to hold the line.',
  ],
  lesson_3: [
    'Washington, April 1947. Senators push a huge foreign aid bill—so how did dollars and rival blocs split Europe into two camps?',
    'Clifford Berryman’s 1947 cartoon showed Truman wheeling four hundred million dollars for Greece and Turkey past the Senate. <short pause> When bankrupt Britain stopped fighting Greek Communist rebels in February 1947, both US parties backed Truman’s rescue.',
    'Reading diplomat George Kennan’s Long Telegram, Truman adopted containment to stop Communism spreading. <short pause> On 12 March 1947, his address to Congress promised money, weapons, and advice to free peoples.',
    'Before a joint session of Congress, Truman split the world into two ways of life. <short pause> Free democratic institutions faced totalitarian coercion. The Truman Doctrine ended US isolationism for good.',
    'Yet speeches could not feed freezing post-war cities. <short pause> Across France, Italy, and ruined Germany, hunger fuelled Communist union votes. Secretary of State George Marshall warned poverty would hand Western Europe to Moscow.',
    'After the 1948 Prague coup scared Congress, the Marshall Plan sent 13.3 billion dollars to sixteen nations. <short pause> US tractors, fuel, and machinery revived Western factories while protecting American exports.',
    'Even West Berlin cleared rubble beneath Marshall Aid signs. Stalin condemned dollar imperialism and banned Poland and Czechoslovakia from joining. <short pause> Instead, Moscow formed Cominform in 1947 and Comecon in 1949.',
    'Follow the economic chain reaction across Europe. <short pause> Truman’s Doctrine supplied the promise, Marshall Aid supplied the dollars, and Cominform and Comecon sealed Eastern trade behind Moscow’s wall.',
    'Back in Washington, isolationists like Henry Wallace were pushed aside as America stayed in Europe. <short pause> Marshall Aid stabilised Western democracies and cut Communist support in Paris and Rome.',
    'Yet rebuilding West Germany with American dollars crossed Stalin’s deepest red line. <short pause> Within months of the first shipments, Moscow struck directly at divided Berlin.',
  ],
  lesson_4: [
    'Tempelhof Airfield, 1948. Silver cargo planes skim over Berlin rubble—so how did airlifts defeat Stalin and divide Germany?',
    'Watching families stood on wartime rubble as US transport planes landed every ninety seconds. <short pause> Three years earlier, those Berliners survived Allied bombers. Now Allied crews kept over two million civilians alive.',
    'In June 1948, America, Britain, and France merged their zones into Bizonia and Trizonia. They launched the stable Deutschmark without Moscow’s consent. <short pause> Furious, Stalin cut all roads, rails, canals, and power to West Berlin on 24 June.',
    'Refusing to smash blockades with tanks, Truman deployed B-29 bombers to Britain as deterrence. <short pause> Over three hundred eighteen days, 277,569 flights delivered 2.3 million tons of coal, food, and generators down agreed air corridors.',
    'Stalin dared not shoot unarmed cargo planes and start world war. <short pause> Meanwhile pilot Gail Halvorsen dropped sweets on tiny handkerchief parachutes, turning Berlin into a Western morale triumph.',
    'Defeated, Stalin lifted the blockade on 12 May 1949, yet Germany split in two. <short pause> Western zones formed the democratic Federal Republic under Konrad Adenauer, and Moscow created East Germany in October.',
    'Weeks before the siege ended, twelve nations met in Washington on 4 April 1949 to sign NATO. <short pause> Under Article 5, an armed attack on one ally meant an attack on all.',
    'Three outcomes reshaped Europe by autumn 1949. <short pause> Allied air corridors defeated Stalin’s siege, two rival German states hardened partition, and NATO locked American power into Europe.',
    'By turning legal air routes into a peaceful lifeline, Truman held Berlin without firing a shot. <short pause> Moscow blinked first, leaving Europe divided along the Elbe.',
    'With Europe frozen into NATO and two Germanys, the Cold War could not stay local. <short pause> Months later, China’s Communist victory and Moscow’s atom bomb ignited East Asia.',
  ],
  lesson_5: [
    'Beijing, 1 October 1949. Mao Zedong proclaims the People’s Republic of China—so how did East Asia erupt into Cold War battle?',
    'Speaking from Tiananmen Gate, Mao swept Nationalist forces off to Taiwan. <short pause> Weeks after Moscow tested its first atom bomb, five hundred forty million more people came under Communist rule.',
    'In February 1950, Mao met Stalin in Moscow to sign the Sino-Soviet Treaty. <short pause> Russia pledged three hundred million dollars in loans and mutual defence, deepening Western fears of one united bloc.',
    'In April 1950, top-secret report NSC-68 urged Washington to triple defence spending. <short pause> Weeks later in June, North Korean leader Kim Il Sung sent tanks across the 38th Parallel, turning that plan into action.',
    'Because Moscow boycotted the UN Security Council over Taiwan, Truman won a UN military coalition. <short pause> General MacArthur’s daring September landings at Inchon smashed North Korea’s advance and pushed north toward China.',
    'Alarmed by UN columns nearing the Yalu River, three hundred thousand Chinese troops crossed into Korea. <short pause> Brutal winter fighting pushed Allies south again, killing two to three million Koreans.',
    'When MacArthur demanded nuclear strikes on China, Truman sacked him to keep war limited. <short pause> After Stalin died in 1953, the Panmunjom truce drew a ceasefire line near the 38th Parallel.',
    'Track Asia’s shift from 1950 to 1953. <short pause> Mao’s Moscow pact panicked Washington, MacArthur’s push north drew China into battle, and the stalemate tripled US global defence budgets.',
    'Before October 1949, US containment relied mainly on Marshall dollars inside Europe. <short pause> After China’s revolution and Korea’s bloodshed, containment became a heavily armed struggle across Asia.',
    'Korea ended in a tense armistice, not lasting peace. <short pause> Convinced losing one country would topple neighbours like dominoes, Washington soon poured cash into Vietnam.',
  ],
  lesson_6: [
    'Dien Bien Phu, May 1954. Defeated French troops march into Viet Minh captivity—so why did France’s collapse draw America into Vietnam?',
    'General Võ Nguyên Giáp had hauled artillery up steep jungle ridges to crush France’s fortress. <short pause> America already paid eighty per cent of French war costs, yet Paris pulled out. President Eisenhower warned Indochina could fall like dominoes.',
    'At the July 1954 Geneva Conference, diplomats split Vietnam temporarily at the 17th Parallel. <short pause> Ho Chi Minh held the North while Ngo Dinh Diem led the South. Fearing Ho would win, Diem and Washington cancelled 1956 votes.',
    'Under President Kennedy, US military advisers surged to 16,300 by 1963. <short pause> Yet Diem jailed Buddhists and forced peasants into Strategic Hamlets. That cruelty pushed ordinary farmers straight toward rebellion.',
    'Southern Communist guerrillas—the Vietcong—fought from concealed tunnels fed down the Ho Chi Minh Trail. <short pause> Narrow underground shafts and hidden booby traps let lightly armed fighters bleed modern patrols.',
    'When Saigon generals killed Diem in November 1963, South Vietnam fell into chaos. <short pause> After the 1964 Gulf of Tonkin clash, President Johnson sent ground combat troops and Huey helicopters.',
    'Nightly television scenes of wounded US troops and burning villages shocked American families. <short pause> Heavy bombs failed to crush Vietcong grit while draining billions from Washington.',
    'Three rungs drew America into Vietnam’s trap. <short pause> Cancelled 1956 votes sparked revolt, guerrilla tunnels baffled US firepower, and helicopter escalation brought full war.',
    'What Vietnamese fighters saw as freedom from empire, Washington viewed through Domino Theory. <short pause> Stepping into France’s vacant shoes trapped the superpower in a war it could not win.',
    'While Vietnam drained American confidence, both capitals raced for deadlier weapons. <short pause> Rockets built to carry hydrogen bombs were soon aiming for Earth orbit and the Moon.',
  ],
  lesson_7: [
    'Cape Kennedy, July 1969. A giant Saturn Five rocket blasts Apollo 11 skyward—so how did weapons and space technology reshape Cold War fear?',
    'A rocket able to launch astronauts to the Moon used the same science as nuclear missiles. <short pause> For twenty years, missiles and orbiters turned laboratories into Cold War battlefields.',
    'Moscow broke America’s atomic monopoly in August 1949. Soon both sides built hydrogen bombs. <short pause> America’s 1954 Castle Bravo blast was one thousand times stronger than Hiroshima, spreading fallout across Pacific islands.',
    'Days after West Germany joined NATO in May 1955, Moscow formed the Warsaw Pact. <short pause> Eight Communist states united under Soviet command, locking Europe into two nuclear alliances.',
    'Slow bombers soon gave way to ICBMs hidden inside concrete silos. <short pause> Flying over the Arctic, one missile could wipe out distant cities in thirty minutes.',
    'On 4 October 1957, the USSR stunned the West with Sputnik 1, the first satellite. <short pause> Yuri Gagarin orbited Earth in 1961. Valentina Tereshkova became the first woman in space in 1963.',
    'America hit back with Polaris submarines hiding silently beneath the oceans. <short pause> Neither side could knock out the other’s strike force first. That balance created Mutual Assured Destruction, or MAD.',
    'Follow fifteen years of rapid escalation. <short pause> Hydrogen bombs brought massive blasts, Sputnik triggered NASA’s birth, and Katherine Johnson’s maths guided Apollo 11 safely onto the Moon.',
    'Apollo 11 proved capitalist science could win the Moon race in 1969. <short pause> Yet MAD meant both superpowers knew nuclear war guaranteed mutual suicide.',
    'High in orbit, space races won global prestige. <short pause> Down on Earth, Soviet power in Eastern Europe still rested on tanks—soon tested in Budapest and Paris.',
  ],
  lesson_8: [
    'Budapest, October 1956. Two hundred thousand Hungarians flood Kossuth Square—so why did Khrushchev’s Thaw end in bloodshed and summit collapse?',
    'Crowds rallied outside Parliament hoping Moscow was softening. <short pause> In February 1956, Nikita Khrushchev’s Secret Speech attacked Stalin’s terror. He closed gulags, signed the Austrian treaty, and promised Peaceful Coexistence.',
    'On 23 October 1956, workers tore down Budapest’s giant Stalin statue, leaving only empty bronze boots. <short pause> Reformist Prime Minister Imre Nagy promised free votes, testing how far Khrushchev’s Thaw could go.',
    'Rebels cut the Communist emblem out of their national flag, leaving a famous hole. <short pause> Then on 1 November, Nagy declared Hungary would quit the Warsaw Pact. That crossed Moscow’s absolute red line.',
    'On 4 November 1956, 1,000 Soviet tanks smashed into Budapest. <short pause> Over 2,500 Hungarians died, 200,000 fled west, and Nagy was later hanged. Distracted by Suez and nuclear fear, America sent zero troops.',
    'After Budapest, diplomacy briefly warmed when Khrushchev visited Eisenhower in 1959. <short pause> Both leaders planned a four-power Paris Summit for May 1960, even as secret U-2 planes flew over Russia.',
    'On 1 May 1960, a Soviet missile shot down Gary Powers’ U-2 spy plane over Sverdlovsk. <short pause> Washington claimed a weather jet was lost until Moscow produced Powers alive, wrecking the Paris talks.',
    'Three artefacts link 1956 to 1960. <short pause> Hungary’s holed flag provoked Soviet tanks, while Gary Powers’ captured kit destroyed summit trust before Paris even began.',
    'Khrushchev’s Thaw allowed softer words, never freedom to leave the Warsaw Pact. <short pause> NATO’s inaction exposed how hollow Western promises of rollback truly were.',
    'When Paris collapsed in May 1960, East and West froze once more. <short pause> Khrushchev next turned his pressure toward young President Kennedy over divided Berlin.',
  ],
  lesson_9: [
    'Brandenburg Gate, August 1961. Crowds face East German border cordons—so why did Khrushchev seal Berlin and transform the Cold War?',
    'Armoured water-cannon vehicles and border guards blocked the central crossing in August 1961. <short pause> Soon, barbed wire became a floodlit concrete wall and death strip built to trap citizens inside.',
    'Between 1949 and 1961, 2.7 million East Germans escaped west through open Berlin. Half were under twenty-five. <short pause> Losing doctors and engineers daily, East German leader Walter Ulbricht warned Khrushchev his state would collapse.',
    'At the June 1961 Vienna Summit, Khrushchev judged young President Kennedy weak after the Bay of Pigs. <short pause> He gave the West six months to leave Berlin. Kennedy stood firm and raised defence cash.',
    'After midnight on 13 August 1961, East German troops unrolled barbed wire and severed rail lines. <short pause> Because Moscow left Western routes open, Kennedy quietly decided a wall beat a nuclear war.',
    'Tension peaked on 27 October 1961 at Checkpoint Charlie after guards halted US officials. <short pause> American and Soviet tanks aimed barrels metres apart for sixteen hours before quiet talks eased both back.',
    'On 26 June 1963, four hundred thousand West Berliners cheered Kennedy declaring, “Ich bin ein Berliner”. <short pause> Sealing Berlin saved East Germany’s workforce, yet handed the West an unforgettable propaganda win.',
    'Track five tense months across 1961. <short pause> Vienna’s threat led armed militia to seal streets. Once Checkpoint Charlie’s tanks withdrew, Berlin ceased threatening world war.',
    'For twenty-eight years, that Berlin barrier divided families and cost escapees their lives. <short pause> Yet strangely, it ended Moscow’s push to seize West Berlin and calmed Central Europe.',
    'With Berlin locked behind concrete, Khrushchev turned to Cuba, ninety miles off Florida. <short pause> Within twelve months, secret Soviet missiles brought the world closer to nuclear war than ever before.',
  ],
  lesson_10: [
    'Caribbean Sea, November 1962. A US patrol plane and destroyer shadow a departing Soviet missile ship—so how did peace survive Cuba?',
    'Canvas-covered missiles sat lashed on the freighter’s open deck under strict American watch. <short pause> Days earlier, events on Fidel Castro’s island ninety miles from Florida had pushed the world to the brink.',
    'In January 1959, Fidel Castro toppled Cuba’s US-backed dictator Batista and seized American oil and sugar firms. <short pause> When Washington launched a trade ban, Khrushchev bought Cuba’s sugar and sent weapons.',
    'In April 1961, a CIA raid of 1,400 Cuban exiles collapsed at the Bay of Pigs in three days. <short pause> Humiliated, Washington drove Castro to turn Communist and invite Soviet missiles for protection.',
    'On 14 October 1962, U-2 planes spotted Soviet R-12 launch sites at San Cristóbal, matching US Jupiters in Turkey. <short pause> Overruling air-strike hawks, Kennedy ordered a naval quarantine on television on 22 October.',
    'Kennedy warned Moscow any Cuban missile launch meant full nuclear retaliation. <short pause> Two days later, Soviet ships halted before the US Navy line. Adlai Stevenson then showed UN diplomats aerial proof.',
    'On Black Saturday, 27 October, a U-2 was shot down and Soviet sub B-59 faced depth charges. <short pause> When its captain ordered a nuclear torpedo armed, officer Vasili Arkhipov vetoed it and saved lives.',
    'Diplomacy turned terror into guardrails. <short pause> Accepting Khrushchev’s softer letter and secretly pulling Turkish Jupiter missiles ended the crisis. Both capitals soon set up a Hotline and 1963 Test Ban Treaty.',
    'Because the Turkish swap stayed secret, photos of departing Soviet ships crowned Kennedy the winner. <short pause> Khrushchev looked weak inside the Kremlin and was ousted two years later.',
    'Thirteen days over Cuba taught both superpowers never to gamble so blindly again. <short pause> Yet six years later, when Prague demanded freedom, Brezhnev answered with half a million troops.',
  ],
  lesson_11: [
    'Prague, August 1968. Unarmed citizens swarm a Soviet tank—so why did Brezhnev crush Czechoslovakia even though Dubček stayed loyal?',
    'Angry citizens argued with young tank crews rather than firing back. <short pause> Unlike Hungary’s Imre Nagy in 1956, Alexander Dubček never tried to quit the Warsaw Pact. Yet Leonid Brezhnev hated a free press.',
    'Replacing hardliner Novotný in January 1968, Dubček promised socialism with a human face. <short pause> His Prague Spring ended censorship, eased Western travel, and welcomed open debate exposing Stalinist abuses.',
    'East German ruler Ulbricht and Poland’s Gomułka panicked that Czech freedoms would spread home. <short pause> Alarmed by the Two Thousand Words manifesto, 500,000 Warsaw Pact troops invaded overnight on 20–21 August 1968.',
    'Dubček urged citizens to avoid bloodshed by resisting peacefully and twisting street signs. <short pause> Moscow forced him out and installed hardliner Gustáv Husák, sparking student Jan Palach’s tragic protest.',
    'The invasion fractured world Communism. Romania’s Nicolae Ceaușescu refused to join and condemned Moscow in Bucharest. <short pause> Yugoslavia and China denounced Soviet bullying, deepening Sino-Soviet border clashes in 1969.',
    'In November 1968, the Brezhnev Doctrine declared Moscow could invade any bloc state weakening one-party rule. <short pause> Bogged down in Vietnam, America protested loudly yet took zero military action.',
    'Compare 1968’s spring hopes with its fallout. <short pause> Soviet tanks forced obedience inside Prague, yet shattered Moscow’s standing across Romania, Western Communist parties, and Mao’s China.',
    'Just as in Hungary, both superpowers respected each other’s European spheres without war. <short pause> Yet Moscow now guarded an angry empire while China grew hostile along its eastern border.',
    'Crushing Prague silenced Czech reformers for twenty years. <short pause> Yet fear of China, high arms costs, and brave Soviet dissidents soon pushed both sides toward Détente.',
  ],
  lesson_12: [
    'Moscow, May 1972. Richard Nixon and Leonid Brezhnev sign SALT I in the Kremlin—so why did Cold War rivals choose Détente?',
    'Formal faces inside the Grand Kremlin Palace proved Détente was realism, not friendship. <short pause> Neither superpower dropped its core beliefs. Still, proxy wars, high costs, and nuclear danger demanded safer rules.',
    'Cold War rivalry still raged across Vietnam and Middle East proxy conflicts. <short pause> Inside Russia, dissidents Andrei Sakharov and Alexander Solzhenitsyn risked KGB camps to publish samizdat exposing rights abuses.',
    'By 1969, Soviet silos reached nuclear parity. Both powers could destroy Earth, seen as a blue marble from Apollo 8. <short pause> Heavy arms spending starved Soviet shops, leaving Brezhnev eager for US grain and trade.',
    'Tired of Vietnam protests and rising prices, Nixon and Henry Kissinger sought Soviet help ending the war. <short pause> In Europe, West German Chancellor Willy Brandt’s Ostpolitik recognised eastern borders and calmed tension.',
    'In February 1972, Nixon played the China card, visiting Beijing after twenty-three years of silence. <short pause> Watching Nixon shake hands with Mao Zedong terrified Brezhnev into chasing quick deals with Washington.',
    'On 26 May 1972, Nixon and Brezhnev signed SALT I in Moscow. <short pause> Its ABM Treaty capped missile shields at two sites each and froze ICBMs for five years, though MIRVs escaped restriction.',
    'Three pressures bridged twenty-seven years of mistrust. <short pause> Economic strain pushed both sides to bargain. Nixon’s Beijing trip forced Moscow’s hand, and SALT I set real nuclear limits.',
    'Between Potsdam in 1945 and Moscow in 1972, superpowers survived blockades, Berlin walls, Asian wars, and Cuba. <short pause> At last, both capitals accepted nuclear survival required binding treaties.',
    'Détente in May 1972 never ended Soviet censorship or proxy clashes. <short pause> Yet for the first time since 1945, Washington and Moscow placed legal limits on strategic nuclear weapons.',
  ],
};

function applyAqaColdWarPhonetics(raw) {
  let t = String(raw || '');

  // Pre-expand multi-day ranges & spaced numbers
  t = t
    .replace(/\b20[–-]21\s+August\s+1968\b/gi, 'the twentieth and twenty-first of August 1968')
    .replace(/\b6\s+and\s+9\s+August\s+1945\b/gi, 'the sixth and the ninth of August 1945');

  const pairs = [
    // Abbreviations, acronyms & codes
    [/\bU\.S\.\s*/g, 'U S '],
    [/\bUS\b/g, 'U S'],
    [/\bUSA\b/g, 'U S A'],
    [/\bUSSR\b/g, 'U S S R'],
    [/\bUN\b/g, 'U N'],
    [/\bFRG\b/g, 'F R G'],
    [/\bGDR\b/g, 'G D R'],
    [/\bNATO\b/g, 'NATO'],
    [/\bMAD\b/g, 'Mad'],
    [/\bCIA-backed\b/g, 'C I A backed'],
    [/\bCIA\b/g, 'C I A'],
    [/\bKGB\b/g, 'K G B'],
    [/\bNSC-68\b/g, 'N S C sixty-eight'],
    [/\bICBMs\b/g, 'I C B Ms'],
    [/\bICBM\b/g, 'I C B M'],
    [/\bSLBMs\b/g, 'S L B Ms'],
    [/\bSLBM\b/g, 'S L B M'],
    [/\bABM\b/g, 'A B M'],
    [/\bMIRVs\b/g, 'M I R Vs'],
    [/\bMIRV\b/g, 'M I R V'],
    [/\bU-2\b/g, 'U two'],
    [/\bR-12\b/g, 'R twelve'],
    [/\bB-29\b/g, 'B twenty-nine'],
    [/\bB-59(['’]s)?\b/g, (_, s) => `B fifty-nine${s || ''}`],
    [/\bDEFCON\s+2\b/g, 'Defcon Two'],
    [/\bSALT\s+I\b/g, 'Salt One'],
    [/\bArticle\s+5\b/g, 'Article Five'],
    [/\bApollo\s+8\b/g, 'Apollo Eight'],
    [/\bApollo\s+11\b/g, 'Apollo Eleven'],
    [/\bSputnik\s+1\b/g, 'Spoot-nik One'],
    [/\b17th\s+Parallel\b/g, 'Seventeenth Parallel'],
    [/\b38th\s+Parallel\b/g, 'Thirty-eighth Parallel'],
    [/\b277,569\b/g, 'two hundred and seventy-seven thousand, five hundred and sixty-nine'],
    [/\bthree hundred eighteen\b/gi, 'three hundred and eighteen'],
    [/\bfive hundred forty\b/gi, 'five hundred and forty'],
    [/\b16,300\b/g, 'sixteen thousand, three hundred'],
    [/\b2\.3\s+million\b/gi, 'two point three million'],
    [/\b2\.7\s+million\b/gi, 'two point seven million'],
    [/\b13\.3\s+billion\b/gi, 'thirteen point three billion'],
    [/\b500,000\b/g, 'five hundred thousand'],
    [/\b200,000\b/g, 'two hundred thousand'],
    [/\b2,500\b/g, 'two thousand, five hundred'],
    [/\b1,400\b/g, 'one thousand, four hundred'],
    [/\b1,000\b/g, 'one thousand'],

    // European, Soviet & Asian historical names / terms
    [/\bCecilienhof\b/g, 'Tseh-tsee-lee-en-hoff'],
    [/\bTorgau\b/g, 'Tor-gow'],
    [/\bMödlareuth\b/g, 'Murd-la-royt'],
    [/\bKlement Gottwald(['’]s)?\b/g, (_, s) => `Klement Got-vald${s || ''}`],
    [/\bJan Masaryk\b/g, 'Yahn Mah-sah-rik'],
    [/\bJosip Broz Tito\b/g, 'Yo-sip Broz Tee-to'],
    [/\bTito(['’]s)?\b/g, (_, s) => `Tee-to${s || ''}`],
    [/\bCominform\b/g, 'Kom-in-form'],
    [/\bComecon\b/g, 'Kom-ee-kon'],
    [/\bBizonia\b/g, 'Bye-zone-ya'],
    [/\bTrizonia\b/g, 'Try-zone-ya'],
    [/\bDeutschmark\b/g, 'Doytch-mark'],
    [/\bKonrad Adenauer\b/g, 'Konrad Ah-den-ow-er'],
    [/\bMao Zedong\b/g, 'Mow Dzuh-dong'],
    [/\bMao(['’]s)?\b/g, (_, s) => `Mow${s || ''}`],
    [/\bTiananmen\b/g, 'Tyan-an-men'],
    [/\bKim Il Sung\b/g, 'Kim Il Soong'],
    [/\bInchon\b/g, 'In-chon'],
    [/\bYalu\b/g, 'Yah-loo'],
    [/\bPanmunjom\b/g, 'Pan-moon-jom'],
    [/\bDien Bien Phu\b/g, 'Dyen Byen Foo'],
    [/\bVõ Nguyên Giáp(?![A-Za-z])/g, 'Vo Nwin Zyahp'],
    [/\bHo Chi Minh\b/g, 'Ho Chee Min'],
    [/\bNgo Dinh Diem\b/g, 'Ngo Din Dee-em'],
    [/\bDiem(['’]s)?\b/g, (_, s) => `Dee-em${s || ''}`],
    [/\bViet Minh\b/g, 'Vee-et Min'],
    [/\bVietcong\b/g, 'Vee-et-kong'],
    [/\bHuey\b/g, 'Hyoo-ee'],
    [/\bKhrushchev(['’]s)?\b/g, (_, s) => `Kroosh-choff${s || ''}`],
    [/\bKossuth\b/g, 'Kosh-oot'],
    [/\bImre Nagy\b/g, 'Im-ray Nodge'],
    [/\bNagy(['’]s)?\b/g, (_, s) => `Nodge${s || ''}`],
    [/\bSuez\b/g, 'Soo-ez'],
    [/\bSverdlovsk\b/g, 'Sverd-lovsk'],
    [/\bWalter Ulbricht\b/g, 'Val-ter Ool-brikht'],
    [/\bUlbricht\b/g, 'Ool-brikht'],
    [/“Ich bin ein Berliner”/g, '“Eekh bin ine Ber-lee-ner”'],
    [/\bBatista\b/g, 'Ba-tee-sta'],
    [/\bSan Cristóbal\b/g, 'San Kree-stoh-bal'],
    [/\bAdlai Stevenson\b/g, 'Ad-lay Stevenson'],
    [/\bVasili Arkhipov\b/g, 'Va-see-lee Ar-kee-pov'],
    [/\bAlexander Dubček\b/g, 'Alexander Doob-check'],
    [/\bDubček(['’]s)?\b/g, (_, s) => `Doob-check${s || ''}`],
    [/\bLeonid Brezhnev\b/g, 'Leonid Brezh-nev'],
    [/\bBrezhnev(['’]s)?\b/g, (_, s) => `Brezh-nev${s || ''}`],
    [/\bNovotný(?![A-Za-z])/g, 'No-vot-nee'],
    [/\bGomułka(['’]s)?\b/g, (_, s) => `Go-mool-ka${s || ''}`],
    [/\bGustáv Husák\b/g, 'Goos-tahv Hoo-sahk'],
    [/\bJan Palach(['’]s)?\b/g, (_, s) => `Yahn Pah-lakh${s || ''}`],
    [/\bNicolae Ceaușescu(?![A-Za-z])/g, 'Nee-ko-lye Chow-shes-koo'],
    [/\bAndrei Sakharov\b/g, 'An-dray Sah-kha-rov'],
    [/\bAlexander Solzhenitsyn\b/g, 'Alexander Sol-zhe-neet-sin'],
    [/\bsamizdat\b/gi, 'sah-meez-dat'],
    [/\bWilly Brandt(['’]s)?\b/g, (_, s) => `Villy Brant${s || ''}`],
    [/\bOstpolitik\b/g, 'Ost-pol-i-teek'],
    [/\bDétente\b/g, 'Day-tont'],
  ];

  for (const [re, rep] of pairs) {
    t = t.replace(re, rep);
  }
  return t;
}

function countSyllables(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
    .replace(/^y/, '');
  const m = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function measureReadability(text) {
  const clean = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const sentenceWords = (s) => s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || [];
  const sents = clean
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => sentenceWords(s).length >= 2);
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
    readingAge: Number((fkGrade + 5).toFixed(1)),
  };
}

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  if (!Array.isArray(spec.lessons) || spec.lessons.length !== 12) {
    throw new Error(`Expected 12 lessons in aqa_cold_war.json, found ${spec.lessons?.length}`);
  }

  const badBeats = [];
  const deicticRe =
    /\b(zoom|move\s+in|move\s+close|focus\s+on|look\s+closely|look\s+at|look\s+up|look\s+how|look\s+right|look\s+back|look\s+inside|look\s+across|notice\s+the|notice\s+its|notice\s+how|scan\s+across|pull\s+back|step\s+back|shown\s+here|seen\s+here|captured\s+here|standing\s+here|here\s+at|built\s+here|sat\s+here|this\s+photo|this\s+poster|this\s+cartoon|this\s+document|this\s+printed|this\s+armistice|this\s+field\s+medic|these\s+trudging|these\s+narrow|these\s+unarmed|these\s+crowds|this\s+dusty|this\s+colossal|this\s+hand-painted)\b/i;

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!rewritten || rewritten.length !== lesson.beats.length) {
      throw new Error(`Beat array mismatch for ${lid}: got ${rewritten?.length}, expected ${lesson.beats.length}`);
    }

    if (COVER_FIXES[lid] && lesson.cover) {
      lesson.cover = { ...lesson.cover, ...COVER_FIXES[lid] };
    }
    if (GRAPHIC_FIXES[lid] && Array.isArray(lesson.graphics)) {
      for (const [gIdxStr, gPatch] of Object.entries(GRAPHIC_FIXES[lid])) {
        const gIdx = Number(gIdxStr);
        if (lesson.graphics[gIdx]) {
          lesson.graphics[gIdx] = { ...lesson.graphics[gIdx], ...gPatch };
        }
      }
    }

    // Cast A (rev_female_modern_gb + rev_male_northern_gb) on Part 1 (0..3) & Part 3 (8..11)
    // Cast B (rev_female_scottish_gb + rev_male_modern_gb) on Part 2 (4..7)
    const useCastA = lIdx < 4 || lIdx >= 8;
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = expandBritishDatesForSpeech(applyAqaColdWarPhonetics(text));

      if (deicticRe.test(text)) {
        badBeats.push(`${lid}/b${bIdx}: camera deictic -> "${text}"`);
      }
      if (/\bSource\s+[A-F]\b/i.test(text) || /\bSource\s+[A-F]\b/i.test(ttsText)) {
        badBeats.push(`${lid}/b${bIdx}: spoken Source X label`);
      }

      let nextBeat = {
        ...b,
        speaker,
        voiceKey,
        style,
        pauseBeforeSec: bIdx === 0 ? 0.12 : 0.08,
        pauseAfterSec: bIdx === lesson.beats.length - 1 ? 1.5 : 0.16,
        text,
        ttsText,
      };

      if (BEAT_FIXES[lid]?.[bIdx]) {
        nextBeat = { ...nextBeat, ...BEAT_FIXES[lid][bIdx] };
      }

      if (bIdx === 7 && B7_IMAGE_FIXES[lid]) {
        const fx = B7_IMAGE_FIXES[lid];
        nextBeat.image = fx.image;
        nextBeat.caption = fx.caption;
        nextBeat.sourceTag = fx.sourceTag;
        nextBeat.sourceMeta = fx.sourceMeta;
        if (typeof fx.originX === 'number') nextBeat.originX = fx.originX;
        if (typeof fx.originY === 'number') nextBeat.originY = fx.originY;
        if (Array.isArray(fx.compareImages)) nextBeat.compareImages = fx.compareImages;
      }

      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 AQA Cold War 12-Lesson Cinema Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(
      `  ${l.lessonId.padEnd(10)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`,
    );
    if (ls.maxSentWords > 24) {
      badBeats.push(`${l.lessonId}: maxSentWords=${ls.maxSentWords} (>24)`);
    }
  });

  if (badBeats.length) {
    throw new Error(`Sentence length violations:\n  - ${badBeats.join('\n  - ')}`);
  }
  if (stats.avgWps > 14.5 || stats.maxSentWords > 24 || stats.readingAge > 14.5) {
    throw new Error(`Readability gate failed: avgWps=${stats.avgWps}, maxSent=${stats.maxSentWords}, RA=${stats.readingAge}`);
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 120-beat AQA Cold War Cinema JSON (rotating Cast A Part 1/3 & Cast B Part 2).');
}

main();
