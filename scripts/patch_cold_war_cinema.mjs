#!/usr/bin/env node
/**
 * scripts/patch_cold_war_cinema.mjs
 *
 * Updates `data/quick_story_cinema/gcse_cold_war.json` (12 lessons, 120 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (works 100% audio-only AND on screen)
 *   - Zero spoken "Source A-F" labels
 *   - 100% Grade 9 spec facts, dates, stats, and causal detail retained
 *   - Rotating Cast A (KT1 & KT3) and Cast B (KT2)
 *   - Resolves 8 b7.image --strict-visuals repeat violations
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'gcse_cold_war.json');

const B7_IMAGE_FIXES = {
  lesson_3: '/images/gcse_cold_war/kt1/cw_parallel_east_berlin_currency_1948.jpg',
  lesson_4: '/images/gcse_cold_war/kt1/cw_parallel_budapest_corvin_aftermath_1956.jpg',
  lesson_7: '/images/upgraded/gcse-cw-cme/cw_l8_prague_warsaw_pact_invasion_aug_1968.jpg',
  lesson_8: '/images/gcse_cold_war/kt2/cw_l7_b4_josip_broz_tito_archival.jpg',
  lesson_9: '/images/aqa_cold_war/l12_b3_nixon_china_1972.jpg',
  lesson_10: '/images/cold_war/protect_and_survive_1980.jpg',
  lesson_11: '/images/gcse_cold_war/kt3/cw_l11_banner_hofdi_reykjavik_coast.jpg',
  lesson_12: '/images/gcse_cold_war/kt3/cw_parallel_bornholmer_crossing_1989.jpg',
};

const BEATS_BY_LESSON = {
  lesson_1: [
    'Step onto Potsdam’s terrace in August 1945. The wartime allies had won, yet their alliance was already falling apart.',
    'Picture Harry Truman gripping his papers beside Joseph Stalin in his white marshal’s coat. <short pause> Roosevelt was dead, and Clement Attlee had just beaten Churchill in a British vote. With Hitler gone, wartime warmth had vanished.',
    'Allied soldiers smiled at the Elbe in April 1945. Even so, the Grand Alliance was always a marriage of convenience. <short pause> Western democracies and Stalin’s harsh rule had clashed since 1918. Late Allied landings in France angered Moscow deeply.',
    'At Tehran in November 1943, the Big Three still struck deals. <short pause> Britain and America promised a Second Front in France by May 1944. In return, Stalin vowed to fight Japan and won eastern Polish land.',
    'At Yalta from 4–11 February 1945, leaders split Germany and Berlin into four zones and backed the United Nations. <short pause> Yet Poland broke their trust. Stalin backed pro-Soviet Lublin Communists, while Churchill backed London’s democratic exiles.',
    'By Potsdam, Roosevelt’s death put tough anti-communist Harry Truman face to face with Stalin. <short pause> They fixed Poland’s Oder–Neisse border. Yet Truman blasted rigged Polish arrests and blocked heavy Soviet reparations from western German zones.',
    'On 16 July 1945, America tested its atomic bomb, then dropped two bombs on Hiroshima and Nagasaki. <short pause> Nuclear shock did not scare Stalin into backing down. Instead, it drove him to tighten Eastern Europe and build a Soviet bomb.',
    'Put Tehran’s smiles beside Yalta’s fragile deals and the blast over Hiroshima. <short pause> In just twenty-one months, wartime unity cracked into rival German zones, bitter rows over Poland, and deep nuclear fear.',
    'Look back at Potsdam’s terrace. Truman wrote privately that America held the most dreadful bomb in history. Yet nuclear power could not make Stalin obey. Once Nazi Germany fell, rival beliefs tore the alliance apart.',
    'Three forces broke the Grand Alliance between 1941 and 1945. Nazi defeat ended their shared goal, Truman replaced Roosevelt, and the atomic bomb bred deep fear. Europe stood split into zones on the edge of Cold War.',
  ],
  lesson_2: [
    'Step onto Truman’s train in March 1946. East and West were hardening fast into two rival camps.',
    'Picture Winston Churchill flashing his V-sign beside a smiling President Truman. <short pause> Hours later in Fulton, Missouri, Truman sat on stage as Churchill warned an Iron Curtain had split Europe. Moscow read that as a clear threat.',
    'In February 1946, Stalin warned that capitalism caused war. Soon US diplomat George Kennan sent his 8,000-word Long Telegram urging containment. <short pause> In September, Soviet envoy Nikolai Novikov warned Moscow that America sought world rule. Trust died fast.',
    'Churchill’s Fulton warning matched stark facts across Eastern Europe. <short pause> Backed by Red Army troops, local Communists used salami tactics. They joined coalitions, seized police posts, and rigged votes to turn Poland, Romania, Bulgaria, and Hungary into satellites.',
    'Bankrupt Britain could no longer fund anti-communist forces in Greece and Turkey. On 12 March 1947, Truman spoke to Congress. <short pause> He pledged 400 million dollars to help free peoples, making containment official US policy.',
    'After Communists seized Czechoslovakia in February 1948, Congress backed the Marshall Plan. It sent over 13 billion dollars to sixteen Western nations. <short pause> Calling it dollar imperialism, Stalin barred Poland and Czechoslovakia from the Paris talks.',
    'Stalin hit back with Cominform in September 1947 to control foreign Communist parties. It soon expelled Tito’s bold Yugoslavia. <short pause> In January 1949, Moscow added Comecon, tying satellite trade to Soviet plans and blocking Western links.',
    'Set the split village of Mödlareuth beside Marshall Plan signs and the 1948 map of satellite states. <short pause> Together they show how harsh words became rival political and trade blocs across Europe.',
    'Think back to Churchill and Truman on that Missouri train. The Long Telegram and Novikov’s reply killed hopes of compromise. Every move Washington made to block communism pushed Stalin to tighten his grip.',
    'By January 1949, salami tactics, the Truman Doctrine, Marshall Aid, Cominform, and Comecon had split Europe in two. With rival camps set, divided Berlin would soon test whether containment could hold.',
  ],
  lesson_3: [
    'Stand by Tempelhof’s runway in 1948. Allied planes were flying round the clock to beat Stalin’s Berlin Blockade.',
    'Picture a big Skymaster cargo plane swooping over workers laying new tarmac. <short pause> Trapped inside Soviet-held Germany, 2.1 million West Berliners relied on 275,000 flights landing every ninety seconds. Those crews hauled coal, flour, and food without firing a shot.',
    'In June 1948, Britain, France, and America joined their zones into Trizonia and launched the new Deutschmark without Moscow’s consent. <short pause> Angry at a rich capitalist city in his zone, Stalin cut all roads, rails, and canals on 24 June 1948.',
    'Truman would not quit Berlin or smash roadblocks with tanks. Instead, Britain and America launched Operation Vittles on 26 June 1948. <short pause> At its peak, the Berlin Airlift brought 13,000 tons a day until Stalin backed down on 12 May 1949.',
    'Even before the blockade ended, Western Europe wanted lasting American backing. <short pause> On 4 April 1949, twelve nations signed NATO’s Article 5 pledge. An attack on one meant war with all, putting US nuclear power behind Europe.',
    'On 23 May 1949, the western zones became democratic West Germany, the FRG, under Konrad Adenauer. <short pause> Moscow hit back in October by setting up Communist East Germany, the GDR, under Walter Ulbricht. Berlin stayed split inside East Germany.',
    'When the USSR tested its own atomic bomb in 1949, the arms race surged into H-bombs and long-range missiles. <short pause> After West Germany joined NATO, Khrushchev formed the Warsaw Pact on 14 May 1955, binding seven Eastern allies to Moscow.',
    'Compare Berlin’s airlift crowds, Truman signing NATO, and the huge Castle Bravo blast. <short pause> In six short years, a money row over one city had grown into two Germanys, rival armies, and massive nuclear stockpiles.',
    'Look back at Tempelhof’s busy runway. Truman showed containment could win without starting a world war, forcing Stalin to retreat. Yet the blockade taught both sides that Germany’s split was now fixed for good.',
    'By May 1955, NATO and the Warsaw Pact faced off across two German states armed with hydrogen bombs. Yet Moscow’s new alliance would soon roll not against Western troops, but into Budapest.',
  ],
  lesson_4: [
    'Step into Budapest in October 1956. Crowds marching for freedom were about to face Soviet tanks.',
    'Picture Hungarian tricolour flags rising high outside Parliament in Kossuth Square. <short pause> Workers and students marched in peace at first. They hoped Khrushchev’s talk of reform meant free votes and an end to Soviet troops.',
    'Years of cruel ÁVH arrests and falling wages under Mátyás Rákosi had built deep rage. <short pause> After Khrushchev’s February 1956 Secret Speech attacked Stalin’s terror, students marched on 23 October 1956 and sawed down Stalin’s huge bronze statue.',
    'Made Prime Minister on 24 October 1956, reformer Imre Nagy scrapped the ÁVH and vowed to hold free multi-party votes. <short pause> Then on 1 November, Nagy crossed Moscow’s red line. He said Hungary would quit the Warsaw Pact and turn neutral.',
    'Fearing his whole Eastern bloc would crack, Khrushchev launched Operation Whirlwind at dawn on 4 November 1956. <short pause> Over 1,000 Soviet tanks crushed fighters armed with rifles and petrol bombs. Some 2,500 Hungarians died, and 200,000 fled into Austria.',
    'Radio Free Europe had raised false hopes, yet President Eisenhower refused to risk nuclear war inside Moscow’s zone. <short pause> Worse still, Britain and France attacked Egypt in the Suez Crisis, splitting NATO and taking the UN’s eyes off Hungary.',
    'New pro-Soviet ruler János Kádár jailed 35,000 people, while Soviet agents seized Nagy and hanged him in June 1958. <short pause> Many Western Communists quit in shock, yet Moscow held its bloc tight and soon stunned the world with Sputnik.',
    'Put Stalin’s empty plinth beside Soviet tanks in Budapest and burning oil tanks at Suez. <short pause> Together they show why Hungarians dared to rise, and why neither America nor the UN stepped in to save them.',
    'Think back to Kossuth Square’s hopeful crowds. Imre Nagy misread Khrushchev’s Secret Speech. Mild local reform was one thing, yet leaving the Warsaw Pact put Moscow’s buffer at risk. Once Nagy chose neutrality, Khrushchev sent the tanks.',
    'Hungary 1956 proved Western talk of rolling back communism was empty. Both superpowers held back from nuclear war inside rival zones. That harsh lesson left Khrushchev bold enough to test Berlin next.',
  ],
  lesson_5: [
    'Stand by Berlin’s Brandenburg Gate in August 1961. Years of failed talks were turning into barbed wire and concrete.',
    'Picture the wide street leading straight to those tall stone columns. <short pause> Weeks earlier, workers and families crossed freely every day. Then before dawn on 13 August 1961, East German troops slammed the border shut.',
    'From 1949 to 1961, nearly three million East Germans fled Stasi rule and low pay through open West Berlin. Many were skilled doctors and engineers. <short pause> On 27 November 1958, Khrushchev issued his Berlin Ultimatum, giving the West six months to leave.',
    'At Camp David in September 1959, Eisenhower and Khrushchev cooled tensions and paused that deadline. <short pause> Yet on 1 May 1960, a Soviet missile shot down Gary Powers’s U-2 spy plane. Eisenhower refused to say sorry, wrecking the Paris Summit.',
    'Thinking young President John F. Kennedy looked weak after the Bay of Pigs, Khrushchev bullied him at Vienna in June 1961 and renewed his threat. <short pause> Kennedy stood firm, calling up 250,000 troops and adding 3.2 billion dollars to US defence.',
    'After 40,000 East Germans fled in twelve days, Walter Ulbricht and Khrushchev sealed East Berlin on 13 August 1961. <short pause> Wire soon grew into a 3.6-metre concrete wall and Death Strip, where guards shot escapers like teenager Peter Fechter.',
    'On 27 October 1961, US and Soviet tanks aimed straight at each other at Checkpoint Charlie for eighteen tense hours before pulling back. <short pause> On 26 June 1963, Kennedy told 120,000 cheering West Berliners “Ich bin ein Berliner” to condemn the wall.',
    'Set the Vienna clash beside Berlin’s concrete slabs and the tanks at Checkpoint Charlie. <short pause> Together they show why Khrushchev chose not to seize West Berlin, locking East Berliners inside instead.',
    'Look back at the Brandenburg Gate in 1961. Strangely, the Berlin Wall steadied Europe. It stopped the flow of three million refugees, ended Khrushchev’s threats, and kept West Berlin free without war.',
    'Still, the Wall gave the West a huge moral win. It proved East Germany could survive only by trapping its own people behind concrete. With Berlin locked tight, Khrushchev soon gambled ninety miles from Florida.',
  ],
  lesson_6: [
    'Picture the blue Caribbean sea in October 1962. US warships were closing in on Soviet missiles in Cuba.',
    'Grey American destroyers cut across calm waters in a tight 500-mile ring around the island. <short pause> Kennedy called it a quarantine, not a blockade, because a blockade meant war under law. That smart choice bought vital hours before Soviet ships arrived.',
    'Ninety miles off Florida, Fidel Castro toppled US-backed ruler Batista in January 1959 and took over American sugar and oil firms. <short pause> Washington hit back with a 1960 trade ban and cut ties, pushing Castro to trade sugar for Soviet oil and arms.',
    'On 17 April 1961, 1,400 CIA-backed Cuban exiles landed at the Bay of Pigs. Kennedy held back US air cover, and 20,000 Cuban troops crushed them. <short pause> Shaken, Castro declared Cuba Communist and accepted secret Soviet nuclear missiles in May 1962.',
    'On 14 October 1962, U-2 spy planes spotted Soviet R-12 nuclear missiles in Cuba, matching US Jupiter missiles in Turkey. <short pause> Meeting with ExComm, Kennedy rejected instant air strikes. On 22 October, he ordered the quarantine and raised forces to DEFCON 2.',
    'Soviet ships stopped on 24 October, yet the crisis peaked on 27 October. A U-2 was shot down, and Soviet sub B-59 nearly fired a nuclear torpedo. <short pause> After two letters from Khrushchev, Robert Kennedy secretly agreed to pull US missiles from Turkey.',
    'Shaken by thirteen days on the edge of Mutually Assured Destruction, both capitals opened a 1963 hotline. <short pause> They then signed the 1963 Limited Test Ban, the 1967 Outer Space Treaty, and the 1968 Nuclear Non-Proliferation Treaty. Rivals ousted Khrushchev in 1964.',
    'Set San Cristóbal’s spy-plane shot beside the US navy ring and the 1963 Test Ban signing. <short pause> Together they trace how a sudden spy shock became a calm naval standoff, and then the first real nuclear rules.',
    'Look back at that Caribbean patrol line. Both leaders stepped back because neither wanted nuclear ruin. Kennedy vowed never to invade Cuba, while quietly pulling old Jupiter missiles out of Turkey.',
    'Because the Turkish swap stayed secret, Kennedy looked strong while Kremlin rivals forced Khrushchev out in 1964. Hotlines and treaties steadied the nuclear arms race. Yet inside Eastern Europe, calls for freedom were rising in Prague.',
  ],
  lesson_7: [
    'Step onto Mount Říp in May 1968. Bold reforms in Prague were putting Czechoslovakia on a crash course with Moscow.',
    'Picture reformer Alexander Dubček sitting on the hillside as huge open-air crowds cheered around him. <short pause> After twenty years of harsh rule, Czechs and Slovaks spoke freely again. Yet their joy scared nearby dictators who feared losing control.',
    'Since 1957, hardliner Antonín Novotný had used StB police censorship while Comecon tied factories to heavy steel, leaving shops bare. <short pause> After police beat Prague students in October 1967, Soviet leader Leonid Brezhnev let Slovak reformer Dubček take over.',
    'In April 1968, Dubček’s Action Programme launched the Prague Spring, offering “Socialism with a human face”. <short pause> He ended press censorship, curbed StB arrests, allowed travel to the West, and backed Ota Šik’s freer market reforms.',
    'Remembering Hungary in 1956, Dubček swore Czechoslovakia would stay loyal to the Warsaw Pact and Comecon. <short pause> Even so, free speech sparked non-communist KAN clubs. On 27 June, Ludvík Vaculík’s Two Thousand Words manifesto urged pushing hardliners out.',
    'East Germany’s Walter Ulbricht and Poland’s Władysław Gomułka urged Brezhnev to silence Prague’s free press before unrest spread home. <short pause> Czechoslovakia also bordered West Germany, sitting at the Warsaw Pact’s industrial heart.',
    'Moscow held June army drills inside the country. Then five allies sent the 15 July Warsaw Letter condemning Prague’s changes. <short pause> At Čierna nad Tisou and Bratislava, Dubček refused to bring back censorship. On 17 August, Brezhnev decided to invade.',
    'Compare Dubček’s Mount Říp speech with Brezhnev’s hardline allies and Soviet tanks outside Hradčany Castle. <short pause> Even a loyal Communist who stayed in the Warsaw Pact could not keep free speech once Moscow feared unrest spreading.',
    'Think back to Mount Říp’s sunny rally. Unlike Imre Nagy in 1956, Alexander Dubček never tried to quit the Warsaw Pact. Yet ending censorship stirred calls for rival parties that Moscow and East Berlin found just as risky.',
    'In a tense phone call on 13 August, Brezhnev accused Dubček of letting critics attack socialism openly. Four days later, Soviet leaders voted to invade, setting up Europe’s biggest armed move since 1945.',
  ],
  lesson_8: [
    'Step onto Prague’s tram tracks in August 1968. Warsaw Pact tanks had rolled in overnight to crush reform.',
    'Picture two young Czechs marching beside their national flag through thick smoke as 500,000 Warsaw Pact troops flooded the country. <short pause> Unlike Budapest’s street fights, neither held a gun. President Svoboda kept the army in barracks to stop a bloodbath.',
    'Overnight on 20–21 August 1968, Soviet, Polish, Hungarian, and Bulgarian troops poured across the borders while paratroopers seized Prague airport. <short pause> Moscow claimed Czech leaders had asked for brotherly help, even though no top leader had signed any call.',
    'Guided by Dubček’s radio pleas, citizens used clever passive resistance. They argued in Russian with confused tank crews, hid radio sets, and turned road signs toward Moscow. <short pause> Staying non-violent saved thousands of lives, with under 100 people killed.',
    'Prague had not left the Warsaw Pact. So Brezhnev set a new rule in Pravda on 26 September and Warsaw on 12 November 1968. <short pause> His Brezhnev Doctrine forced one-party rule and bloc loyalty on every socialist state until 1989.',
    'Forced to sign the Moscow Protocol, Dubček saw censorship return. In grief, student Jan Palach set himself alight in Wenceslas Square on 16 January 1969. <short pause> By April, Gustáv Husák took over and purged 500,000 members in twenty years of strict control.',
    'Tied down with 500,000 US troops in Vietnam, President Johnson slammed Moscow in words and cancelled a summit, yet took no action. <short pause> The biggest blow hit world communism. Romania’s Ceaușescu, Yugoslavia, China, and French and Italian Communists all condemned Moscow.',
    'Compare Prague’s invading gunner with Gustáv Husák’s purge and Nicolae Ceaușescu’s angry Bucharest rally. <short pause> Brezhnev proved tanks could force Prague to obey, yet Moscow lost deep respect across the Communist world.',
    'Think back to that burning truck in Prague. By using peaceful protest, Czechs spared their cities Budapest’s slaughter. Still, the Brezhnev Doctrine made one truth plain: neither reform nor street protest could break Moscow’s one-party grip.',
    'Once again, Washington respected nuclear spheres while Moscow paid a heavy moral price. With China hostile and Soviet factories stalling, Brezhnev and Richard Nixon soon saw strong reasons to try Détente instead.',
  ],
  lesson_9: [
    'Step inside Helsinki’s Finlandia Hall in 1975. Thirty-five nations had gathered to promise lasting peace across Europe.',
    'Picture rows of Eastern and Western diplomats seated beneath bright white ceiling panels at the main stage. <short pause> American, Soviet, and European leaders celebrated Détente together. Yet the human-rights pledge signed in that hall would soon trouble Moscow.',
    'Fear of Mutually Assured Destruction and Vietnam’s 150-billion-dollar cost pushed Richard Nixon and Henry Kissinger toward talks, alongside Willy Brandt’s Ostpolitik deals. <short pause> Meanwhile, Brezhnev needed Western grain and tech, and feared Nixon’s 1972 trip to China.',
    'In Moscow on 26 May 1972, Nixon and Brezhnev signed SALT 1, the first superpower arms treaty. <short pause> Its ABM Treaty curbed missile defences and froze ICBM launchers. Yet it left multi-warhead MIRVs free, so total warheads still grew.',
    'From 1973 to 1975, both capitals grew trade ties, shipping millions of tons of US grain to ease Soviet food gaps. <short pause> On 17 July 1975, Apollo and Soyuz crews shook hands in orbit as millions watched on TV.',
    'On 1 August 1975, Gerald Ford and Brezhnev signed the Helsinki Accords across three Baskets: borders, trade, and human rights. <short pause> Moscow prized Basket 1’s backing for post-war borders. Yet critics soon used Basket 3’s Helsinki Watch and Charter 77 against Kremlin arrests.',
    'Trust soon cracked over Jimmy Carter’s backing for critic Andrei Sakharov, Soviet moves in Angola and Ethiopia, and new SS-20 missiles. <short pause> Carter and Brezhnev signed SALT 2 on 18 June 1979, yet the Senate stalled—and Afghanistan killed it.',
    'Set Moscow 1972 beside Helsinki 1975 and Vienna 1979. <short pause> In seven years, superpower talks moved from bold arms caps to sharp rights rows, until Soviet tanks in Kabul ended ratification for good.',
    'Look back at Finlandia Hall. Détente was never total peace. Washington and Moscow signed arms deals and traded grain while still competing through MIRVs and proxy wars. Even so, Helsinki’s Basket 3 gave Eastern critics a lasting weapon.',
    'By late 1979, US Senate anger over SS-20 missiles and African proxy wars had already left SALT 2 stuck. When Soviet paratroopers seized Kabul that December, ten years of Détente collapsed into a bitter Second Cold War.',
  ],
  lesson_10: [
    'Picture Soviet troops climbing into a helicopter in Afghanistan in 1979. This invasion dragged the Cold War back to the brink.',
    'Heavily armed soldiers boarded Red Star choppers among bare, rocky mountain peaks. <short pause> Kremlin generals hoped for a quick mission to prop up a friendly regime. Instead, steep valleys and fierce local fighters trapped Moscow in a ten-year war.',
    'Afghanistan’s Communist PDPA had sparked a Muslim Mujahideen revolt, and Hafizullah Amin had killed rival leader Taraki. Moscow feared Islamic unrest and US ties. <short pause> Using the Brezhnev Doctrine on 24–27 December 1979, Soviet troops killed Amin and put Babrak Karmal in power.',
    'On 23 January 1980, Jimmy Carter announced the Carter Doctrine, vowing force to guard Persian Gulf oil. He pulled SALT 2 and banned grain and tech sales. <short pause> Through CIA Operation Cyclone in Pakistan, America began arming the Mujahideen.',
    'When Moscow ignored Carter’s deadline to leave, over sixty nations boycotted the 1980 Moscow Olympics. British athletes still took part under a neutral flag. <short pause> Four years later, the USSR and fourteen allies boycotted the 1984 Los Angeles Games.',
    'In 1981, Ronald Reagan ended Détente and began the Second Cold War. He spent over one trillion dollars on Trident subs, B-1 bombers, and Pershing II missiles. <short pause> On 8 March 1983, he called Moscow an “Evil Empire” and backed anti-communist rebels.',
    'On 23 March 1983, Reagan shocked Moscow with his Strategic Defence Initiative, nicknamed Star Wars, using space lasers to stop Soviet ICBMs. <short pause> Far behind in microchips, ageing leaders Andropov and Chernenko saw that matching SDI could bankrupt the USSR.',
    'Set the Afghan invasion map beside Moscow’s stadium and America’s Star Wars space laser plan. <short pause> Together they show how war costs, Olympic boycotts, and a fierce tech race pushed Moscow toward major change.',
    'Look back at that dusty Afghan airstrip. Brezhnev invaded to guard one southern border, yet he wrecked Détente. Afghan fighters armed with US Stinger missiles united against Moscow, draining billions of dollars every year.',
    'Mixed with Reagan’s trillion-dollar arms spend and Star Wars, Afghanistan pushed Soviet factories to the edge. When Brezhnev, Andropov, and Chernenko all died within three years, younger reformer Mikhail Gorbachev took over a state in crisis.',
  ],
  lesson_11: [
    'Step inside Reykjavik’s Höfði House in 1986. Reagan and Gorbachev came within inches of scrapping all ballistic missiles.',
    'Picture Ronald Reagan stretching out his hand toward Mikhail Gorbachev under a bright chandelier. <short pause> Talks in Iceland broke down over Star Wars. Even so, their warm personal bond proved both superpowers were finally ready to cut whole weapons classes.',
    'Taking power in March 1985, 54-year-old Gorbachev faced failing factories, 25 percent of GDP spent on arms, and an 8-billion-dollar Afghan drain. <short pause> To save communism, his New Thinking joined Perestroika reform with Glasnost openness, tested by Chernobyl and freeing Andrei Sakharov.',
    'Needing to cut army costs, Gorbachev met Reagan by a Geneva fire in November 1985. Both agreed a nuclear war must never be fought. <short pause> At Reykjavik on 11–12 October 1986, huge arms cuts stalled only because Reagan kept Star Wars.',
    'Once Soviet experts saw ways to beat SDI, Gorbachev split missiles from Star Wars. Even Reagan’s June 1987 call to “tear down this wall” did not stop talks. <short pause> On 8 December 1987, the INF Treaty scrapped over 2,600 SS-20, Pershing II, and Cruise missiles with checks.',
    'Reagan walked Red Square in 1988, saying his “Evil Empire” label belonged to another time. On 7 December 1988, Gorbachev spoke at the UN. <short pause> He cut 500,000 troops, dropped the Brezhnev Doctrine, and finished leaving Afghanistan in February 1989.',
    'On 2–3 December 1989, Gorbachev met new US President George H. W. Bush on storm-tossed ships off Malta. <short pause> Gorbachev promised Soviet tanks would stay out of Eastern Europe’s protests. Together at the Malta Summit, they declared the Cold War over.',
    'Compare Geneva’s fireside chairs with the INF signing desk and Malta’s summit table. <short pause> In just four years, a reformer trying to save his budget turned Cold War deadlock into real missile cuts and trust.',
    'Look back at Höfði House in 1986. Gorbachev never meant to destroy socialism; he sought peace abroad so Perestroika could lift living standards. By working with him to scrap over 2,600 missiles in the INF Treaty, Reagan turned Soviet need into real disarmament.',
    'Most of all, Gorbachev’s December 1988 choice to slash troops and drop the Brezhnev Doctrine changed history. Without Soviet tanks to save them, Eastern Europe’s Communist rulers were about to face their own people alone.',
  ],
  lesson_12: [
    'Picture giant cranes lifting chunks of the Berlin Wall in December 1989. Soviet rule across Europe was crumbling fast.',
    'Green-coated East German guards stood quietly beside cheering crowds as concrete slabs swung into the air. <short pause> For twenty-eight years, those guards held orders to shoot escapers. Now Moscow’s choice to drop force had swept the whole wall away.',
    'In October 1989, Moscow called its hands-off rule the Sinatra Doctrine: allies could “do it their way”. <short pause> Poland’s Solidarity won 99 of 100 Senate seats under Lech Wałęsa, while Hungary cut its Austrian fence, opening an escape route west.',
    'As 70,000 marched in Leipzig and Soviet troops stayed in barracks, East Germany swapped Honecker for Egon Krenz. <short pause> On 9 November 1989, spokesman Günter Schabowski fumbled his notes live on TV, calling borders open “immediately, without delay”.',
    'Over 9–10 November 1989, joyful crowds climbed the Berlin Wall. Soon Prague’s Velvet Revolution made Václav Havel president, and Romania toppled Nicolae Ceaușescu. <short pause> Backed by West German loans, Helmut Kohl and Gorbachev agreed German unity on 3 October 1990.',
    'Eastern European states ended the Warsaw Pact on 1 July 1991, while Baltic nations like Lithuania claimed freedom. <short pause> When hardliners seized Gorbachev in an August 1991 coup, Russian leader Boris Yeltsin climbed onto a tank and rallied crowds to defeat them.',
    'After Ukraine voted 90 percent for freedom, Russia, Ukraine, and Belarus signed the 8 December 1991 Belavezha Accords. That replaced the USSR with the Commonwealth of Independent States. <short pause> On 25 December 1991, Gorbachev stepped down and the Soviet flag came down.',
    'Set Poland’s Round Table beside crowds atop the Berlin Wall and the Belavezha Accords. <short pause> In twenty-four stunning months, Moscow’s retreat from Eastern Europe sparked free movements that soon broke up the Soviet Union itself.',
    'Look back at the Brandenburg Gate as the Wall came down. Unlike Hungary in 1956 or Prague in 1968, Soviet troops stayed in barracks. Ordinary people in Warsaw, Leipzig, Berlin, and Prague ended forty years of division without war.',
    'Forty-six years after allies split Berlin at Potsdam, Germany united inside NATO and fifteen free states replaced the USSR. Money troubles, citizen courage, and Gorbachev’s restraint ended the Cold War without a single superpower battle.',
  ],
};

function applyColdWarPhonetics(s) {
  return String(s || '')
    .replace(/4–11 February/g, 'the fourth to the eleventh of February')
    .replace(/24–27 December/g, 'the twenty-fourth to the twenty-seventh of December')
    .replace(/John F\. Kennedy/g, 'John F Kennedy')
    .replace(/George H\. W\. Bush/g, 'George H W Bush')
    .replace(/Oder[–-]Neisse/g, 'Oh-der Nye-suh')
    .replace(/Mödlareuth/g, 'Murd-la-royt')
    .replace(/Cominform/g, 'Kom-in-form')
    .replace(/Comecon/g, 'Kom-ee-kon')
    .replace(/Konrad Adenauer/g, 'Konrad Ah-den-ow-er')
    .replace(/Ulbricht/g, 'Ool-brikht')
    .replace(/Khrushchev/g, 'Kroosh-choff')
    .replace(/Kossuth/g, 'Kosh-oot')
    .replace(/Mátyás Rákosi/g, 'Mah-tyash Rah-ko-shee')
    .replace(/Rákosi/g, 'Rah-ko-shee')
    .replace(/Imre Nagy/g, 'Im-ray Nodge')
    .replace(/\bNagy\b/g, 'Nodge')
    .replace(/János Kádár/g, 'Yah-nosh Kah-dar')
    .replace(/Kádár/g, 'Kah-dar')
    .replace(/Ich bin ein Berliner/g, 'Ish bin ine Ber-lee-ner')
    .replace(/San Cristóbal/g, 'San Kree-stoh-bal')
    .replace(/Mount Říp/g, 'Mount Rzeep')
    .replace(/Říp/g, 'Rzeep')
    .replace(/Dubček/g, 'Doob-check')
    .replace(/Antonín Novotný/g, 'An-to-neen No-vot-nee')
    .replace(/Novotný/g, 'No-vot-nee')
    .replace(/Brezhnev/g, 'Brezh-nev')
    .replace(/Ota Šik/g, 'Oh-tah Sheek')
    .replace(/Ludvík Vaculík/g, 'Lood-veek Vah-tsoo-leek')
    .replace(/Władysław Gomułka/g, 'Vwa-dis-waf Go-mool-ka')
    .replace(/Čierna nad Tisou/g, 'Chyer-nah nad Tee-so')
    .replace(/Hradčany/g, 'Hrad-chah-nee')
    .replace(/Svoboda/g, 'Svo-bo-dah')
    .replace(/Gustáv Husák/g, 'Goos-tahv Hoo-sahk')
    .replace(/Husák/g, 'Hoo-sahk')
    .replace(/Nicolae Ceaușescu/g, 'Nee-ko-lye Chow-shes-koo')
    .replace(/Ceaușescu/g, 'Chow-shes-koo')
    .replace(/Ostpolitik/g, 'Ost-pol-i-teek')
    .replace(/Mujahideen/g, 'Moo-jah-hee-deen')
    .replace(/Hafizullah Amin/g, 'Ha-fee-zool-lah Ah-meen')
    .replace(/Taraki/g, 'Ta-rah-kee')
    .replace(/Babrak Karmal/g, 'Bab-rak Kar-mal')
    .replace(/Gorbachev/g, 'Gor-ba-choff')
    .replace(/Höfði/g, 'Huv-thee')
    .replace(/Perestroika/g, 'Per-eh-stroy-ka')
    .replace(/Glasnost/g, 'Glaz-nost')
    .replace(/Lech Wałęsa/g, 'Lekh Va-wen-sa')
    .replace(/Günter Schabowski/g, 'Goon-ter Sha-bov-skee')
    .replace(/Schabowski/g, 'Sha-bov-skee')
    .replace(/Václav Havel/g, 'Vahts-laf Hah-vel')
    .replace(/Belavezha/g, 'Bel-a-vezh-a')
    .replace(/U-2/g, 'U-Two')
    .replace(/R-12/g, 'R-Twelve')
    .replace(/DEFCON 2/g, 'Defcon Two')
    .replace(/B-59/g, 'B-Fifty-Nine')
    .replace(/SALT 1/g, 'Salt One')
    .replace(/SALT 2/g, 'Salt Two')
    .replace(/SS-20s?/g, (m) => (m.endsWith('s') ? 'S-S-Twenties' : 'S-S-Twenty'))
    .replace(/B-1/g, 'B-One')
    .replace(/Pershing II/g, 'Pershing Two')
    .replace(/\bUSSR\b/g, 'U S S R')
    .replace(/\bFRG\b/g, 'F R G')
    .replace(/\bGDR\b/g, 'G D R')
    .replace(/\bÁVH\b/g, 'A V H')
    .replace(/\bCIA\b/g, 'C I A')
    .replace(/\bStB\b/g, 'S t B')
    .replace(/\bKAN\b/g, 'K A N')
    .replace(/\bABM\b/g, 'A B M')
    .replace(/\bICBMs\b/g, 'I C B Ms')
    .replace(/\bICBM\b/g, 'I C B M')
    .replace(/\bMIRVs\b/g, 'M I R Vs')
    .replace(/\bMIRV\b/g, 'M I R V')
    .replace(/\bPDPA\b/g, 'P D P A')
    .replace(/\bSDI\b/g, 'S D I')
    .replace(/\bINF\b/g, 'I N F')
    .replace(/\bGDP\b/g, 'G D P');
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

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  const deicticRe = /\b(zoom\s+(?:in|onto|down|right)|move\s+close|look\s+closely|standing\s+here|pull\s+back\s+to|step\s+back\s+to|shown\s+here|this\s+poster|this\s+photo)\b/i;

  let badBeats = [];
  spec.lessons.forEach((lesson, lIdx) => {
    const rewritten = BEATS_BY_LESSON[lesson.lessonId];
    if (!Array.isArray(rewritten) || rewritten.length !== lesson.beats.length) {
      throw new Error(`Missing or mismatched rewritten beats for ${lesson.lessonId}`);
    }
    const useCastA = lIdx < 4 || lIdx >= 8;
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = expandBritishDatesForSpeech(applyColdWarPhonetics(text));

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
      }
      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 Cold War 12-Step Unit Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(`  ${l.lessonId.padEnd(10)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`);
  });

  if (stats.avgWps > 14.5 || stats.maxSentWords > 24 || stats.readingAge > 14.5) {
    throw new Error(`Readability gate failed: avgWps=${stats.avgWps}, maxSent=${stats.maxSentWords}, RA=${stats.readingAge}`);
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 120-beat Cold War Cinema JSON (rotating Cast A KT1/KT3 & Cast B KT2).');
}

main();
