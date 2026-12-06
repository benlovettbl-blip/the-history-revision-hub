/**
 * scripts/generate_aqa_cold_war_mastery_pack.cjs
 *
 * Compiles 3 Complete Unseen 44-Mark (40 + 4 SPaG) AQA GCSE (9–1) History Paper 1 Section B Option BC (8145/1B/C)
 * Summative Mock Papers, 3 Paired Teacher Mark Schemes & Level 4 Grade 9 WAGOLLs,
 * and the unified Complete Course Mastery Exam Pack (`public/pdfs/aqa_cold_war_mastery_pack_FULL.pdf`).
 *
 * Strictly calibrated to AQA Paper 1 Section B (8145/1B/C) Tariffs (40 + 4 SPaG = 44 Marks • 60 Mins):
 *  - Q01: Source A supports/opposes/criticises... How do you know? (4m — AO3)
 *  - Q02: How useful are Sources B and C to a historian studying...? (12m — AO3 Content + Provenance + Own Knowledge)
 *  - Q03: Write an account of how [event] became an international crisis. (8m — AO1/AO2 2–3 linked causal phases)
 *  - Q04: "[Statement]." How far do you agree with this statement? (16m + 4 SPaG = 20m — AO1/AO2)
 *
 * Outputs:
 *  - public/pdfs/mocks/aqa_cold_war/aqa_cold_war_mock_{1..3}_paper.pdf (exact 12p each via pdf-parse)
 *  - public/pdfs/mocks/aqa_cold_war/aqa_cold_war_mock_{1..3}_markscheme.pdf
 *  - public/pdfs/aqa_cold_war_mastery_pack_FULL.pdf
 *  - HTML mirrors in public/units/aqa_cold_war/ & units/aqa_cold_war/
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'aqa_cold_war');
const ROOT_UNIT_DIR = path.join(ROOT, 'units', 'aqa_cold_war');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'aqa_cold_war');
const PUB_PDF_DIR = path.join(ROOT, 'public', 'pdfs');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\f038aac3-9ced-4d2d-95b4-11da47873889\\scratch\\print_previews';

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getBase64Image(relPath) {
  if (!relPath) return '';
  const clean = String(relPath).replace(/^\//, '');
  const full = path.join(ROOT, 'public', clean);
  if (!fs.existsSync(full)) throw new Error('Missing mock image asset: ' + full);
  const ext = path.extname(full).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
}

const BARCODE_SVG = `
  <div style="display: flex; flex-direction: column; align-items: center; gap: 2px;">
    <svg width="220" height="26" viewBox="0 0 220 26" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="220" height="26" fill="#ffffff"/>
      <rect x="6" y="0" width="3" height="26" fill="#000000"/>
      <rect x="12" y="0" width="2" height="26" fill="#000000"/>
      <rect x="19" y="0" width="4" height="21" fill="#000000"/>
      <rect x="27" y="0" width="2" height="21" fill="#000000"/>
      <rect x="33" y="0" width="5" height="21" fill="#000000"/>
      <rect x="42" y="0" width="2" height="21" fill="#000000"/>
      <rect x="49" y="0" width="4" height="21" fill="#000000"/>
      <rect x="57" y="0" width="2" height="21" fill="#000000"/>
      <rect x="64" y="0" width="5" height="21" fill="#000000"/>
      <rect x="74" y="0" width="3" height="21" fill="#000000"/>
      <rect x="82" y="0" width="2" height="21" fill="#000000"/>
      <rect x="89" y="0" width="4" height="21" fill="#000000"/>
      <rect x="98" y="0" width="5" height="21" fill="#000000"/>
      <rect x="108" y="0" width="2" height="21" fill="#000000"/>
      <rect x="115" y="0" width="4" height="21" fill="#000000"/>
      <rect x="124" y="0" width="3" height="21" fill="#000000"/>
      <rect x="132" y="0" width="5" height="21" fill="#000000"/>
      <rect x="142" y="0" width="2" height="21" fill="#000000"/>
      <rect x="149" y="0" width="4" height="21" fill="#000000"/>
      <rect x="158" y="0" width="3" height="21" fill="#000000"/>
      <rect x="166" y="0" width="5" height="21" fill="#000000"/>
      <rect x="176" y="0" width="2" height="21" fill="#000000"/>
      <rect x="183" y="0" width="4" height="21" fill="#000000"/>
      <rect x="192" y="0" width="3" height="21" fill="#000000"/>
      <rect x="200" y="0" width="2" height="26" fill="#000000"/>
      <rect x="206" y="0" width="4" height="26" fill="#000000"/>
    </svg>
    <div style="font-family: 'Courier New', monospace; font-size: 7.5pt; font-weight: bold; letter-spacing: 0.9px;">
      INDEPENDENT PRACTICE PAPER &bull; NOT ENDORSED BY AQA
    </div>
  </div>`;

const MOCK_PAPERS = [
  {
    num: 1,
    paperId: 'aqa_cold_war_mock_1_paper',
    msId: 'aqa_cold_war_mock_1_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 1',
    subtitle: 'Part 1 Origins Focus: Iron Curtain (1946), Containment & Cominform (1947), Berlin Blockade & Grand Alliance Breakdown',
    sourceA: {
      label: 'Source A',
      title: 'Divided Village on the Inner-German Border, Mödlareuth (July 1949)',
      provenance: 'Documentary photograph taken by Otto Donath in the village of Mödlareuth on the Soviet–US zonal boundary, July 1949 (Bundesarchiv Bild 183-N0415-363 / CC BY-SA 3.0 DE).',
      image: '/images/aqa_cold_war/l02_s1_moedlareuth_border_1949.jpg',
      caption: 'A bold wooden signpost reading “BORDER US ZONE / GRENZE AMERIKANISCHE ZONE” stands beside a narrow village stream separating barefoot children and a uniformed border policeman from a neighbour on the opposite bank.',
    },
    sourceB: {
      label: 'Source B',
      title: 'Clifford Berryman Cartoon on US Containment Aid (24 April 1947)',
      provenance: 'An American political cartoon by Clifford K. Berryman published in the Washington Evening Star on 24 April 1947, following US Senate approval of aid for Greece and Turkey (U.S. National Archives / Public Domain).',
      image: '/images/aqa_cold_war/l03_s1_berryman_greek_aid_cartoon_1947.jpg',
      caption: 'Senator Arthur Vandenberg and President Harry S. Truman hold a sack labelled “$400 MILLION FOR GREECE AND TURKEY / O.K. U.S. SENATE” while critic Henry Wallace asks for $17 billion “for my Russian friends”.',
    },
    sourceC: {
      label: 'Source C',
      title: 'Andrei Zhdanov Addresses the Founding Conference of Cominform (September 1947)',
      provenance: 'Adapted from a speech delivered in Poland in September 1947 by Soviet Politburo member Andrei Zhdanov to Communist delegates from nine European countries at the creation of Cominform.',
      quote:
        'The end of the Second World War has divided political forces into two opposite camps. The United States has abandoned cooperation and seeks world domination through what Washington calls the Truman Doctrine and the Marshall Plan. American dollars are not charitable relief; they are instruments of economic enslavement meant to buy European sovereignty and forge a hostile bloc against the Soviet Union and the new People’s Democracies.',
    },
    q1: {
      stem: 'Study Source A. Source A shows that Cold War rivalry divided ordinary European communities by 1949. How do you know? Explain your answer using Source A and your contextual knowledge.',
      model:
        '<p>Source A proves Cold War rivalry split everyday life by capturing a bold wooden sign reading “BORDER US ZONE / GRENZE AMERIKANISCHE ZONE” planted beside a narrow village brook in Mödlareuth (“Little Berlin”). Barefoot children and a uniformed East German border policeman stand staring across two metres of water at a lone resident on the American-zone bank. From contextual knowledge, Churchill had warned on 5 March 1946 at Fulton, Missouri that an Iron Curtain had fallen from Stettin to Trieste as Stalin used Red Army presence and rigged elections to impose Communist governments across Poland, Bulgaria, and Romania, culminating in the 1949 split of Germany into FRG and GDR.</p>',
    },
    q2: {
      stem: 'Study Sources B and C. How useful are Sources B and C to a historian studying American containment and the Soviet response in 1947? Explain your answer using Sources B and C and your contextual knowledge.',
      model:
        '<p>Source B is highly useful for illustrating how American policymakers and mainstream commentators defended the shift to active containment in spring 1947. In content, Clifford Berryman shows President Truman and Republican Senator Arthur Vandenberg gripping a sack marked “$400 MILLION FOR GREECE AND TURKEY / O.K. U.S. SENATE”, while mocking former Vice-President Henry Wallace for begging for “$17,000,000,000 for my Russian friends”. This reflects contextual knowledge that after Britain announced it could no longer fund anti-communist forces in Greece and Turkey, Truman persuaded a hesitant Congress on 12 March 1947 to back free peoples resisting subjugation. Published on 24 April 1947 in the Washington Evening Star just after Senate passage, its provenance captures strong bipartisan US backing at home, though as a patriotic cartoon it ridicules domestic doves rather than explaining Soviet security anxieties.</p><p>Source C provides an essential counterpoint by revealing how Moscow interpreted both the Truman Doctrine and the June 1947 Marshall Plan ($13.3 billion in European recovery aid). In content, Andrei Zhdanov denounces American aid as “two opposite camps” dollar imperialism designed to buy European sovereignty—accurately matching contextual knowledge that Stalin forbade Poland and Czechoslovakia from accepting Marshall funds and launched Cominform in September 1947 to coordinate foreign Communist strikes. Spoken directly at Cominform’s founding meeting in Poland, its provenance is naturally ideological propaganda designed to rally European communists behind Kremlin leadership and omits Moscow’s own tightening grip over Eastern Europe; yet that hostility shows precisely why mutual distrust deepened.</p><p>Together, Sources B and C are extremely useful: Berryman illuminates domestic consensus behind US aid, while Zhdanov exposes Moscow’s fierce defensive and ideological counter-reaction.</p>',
    },
    q3: {
      tag: 'Part 1.4: The Berlin Blockade & Airlift (1948–1949)',
      stem: 'Write an account of how Stalin’s blockade of West Berlin (1948–1949) became an international Cold War crisis.',
      model:
        '<p>The crisis began after Britain, France, and the USA united their German occupation zones into Trizonia and introduced a strong new currency, the Deutschmark, in June 1948 without consulting Moscow. Alarmed by a thriving capitalist recovery inside his eastern zone, Joseph Stalin imposed the Berlin Blockade on 24 June 1948, cutting every road, rail, and canal link into West Berlin and shutting off its electricity to starve two million civilians into surrendering.</p><p>Tension escalated into a dangerous international confrontation because President Harry Truman refused either to abandon West Berlin or force a tank column down blocked autobahns, which risked triggering a third world war. Instead, US and British RAF transport aircraft launched the Berlin Airlift along three legal air corridors. Every day, C-54 Skymasters and York planes landed at Tempelhof and Gatow every ninety seconds, delivering 2.3 million tons of coal, food, and medicine across more than 277,000 flights—while Truman stationed nuclear-capable B-29 bombers in Britain as an unmistakable atomic deterrent.</p><p>Consequently, Stalin lifted the blockade in defeat on 12 May 1949 without firing a shot, yet the standoff reshaped European geopolitics permanently. Western democracies formed NATO in April 1949 and created the Federal Republic of Germany (FRG) in May, prompting Moscow to establish East Germany (GDR) in October 1949.</p>',
    },
    q4: {
      tag: 'Part 1: Breakdown of the Grand Alliance (1945–1948)',
      stem: '“The main reason the wartime Grand Alliance broke down between 1945 and 1948 was ideological disagreement between capitalism and communism.” How far do you agree with this statement? Explain your answer.',
      model:
        '<p>Deep ideological antagonism between American democratic capitalism and Soviet one-party communism was a fundamental root cause of the Grand Alliance’s collapse between 1945 and 1948. During the war against Nazi Germany, shared survival temporarily masked deep pre-existing distrust between Western democracy and Soviet communism. Once Hitler died in April 1945, core values collided directly: the USA demanded free multi-party elections, free trade, and open markets, whereas Stalin believed capitalist powers remained hostile and that security demanded state-controlled Communist rule. George Kennan’s February 1946 Long Telegram and the Novikov Telegram confirmed that both Washington and Moscow saw each other’s political systems as irreconcilable threats.</p><p>However, military distrust triggered by Hiroshima and security clashes at Yalta and Potsdam turned abstract ideology into open confrontation during 1945. At Yalta (February 1945), Roosevelt and Churchill pressed Stalin for free Polish elections while Stalin demanded a compliant Polish buffer zone against future invasion. By Potsdam (July 1945), the change of leaders—with anti-communist Harry Truman and Clement Attlee replacing Roosevelt and Churchill—coincided with Truman’s test of the secret atomic bomb. Using atom bombs on Hiroshima and Nagasaki in August 1945 shocked Stalin, convincing him America was practising atomic blackmail and forcing Moscow into a crash nuclear programme.</p><p>Rapid Soviet expansion across Eastern Europe and American containment then locked division into place between 1946 and 1948. Through “salami tactics”, Red Army occupation, rigged polls, and the February 1948 Communist Prague coup under Klement Gottwald, Stalin turned Eastern Europe into satellite states behind Churchill’s Iron Curtain—yet Yugoslavia’s Josip Broz Tito proved nationalism could still defy Moscow. In response, the 1947 Truman Doctrine and $13.3 billion Marshall Plan threatened Soviet influence with capitalist dollars, pushing Stalin to form Cominform (1947) and blockade Berlin (1948).</p><p>Overall, ideology supplied the permanent combustible fuel of East–West suspicion, making postwar harmony unlikely. Yet concrete security shocks—above all Hiroshima’s atomic secret, Red Army control of Poland and Czechoslovakia, and rival Marshall Aid and Cominform blocs—were equally decisive in turning suspicion into active Cold War by 1948.</p>',
    },
  },
  {
    num: 2,
    paperId: 'aqa_cold_war_mock_2_paper',
    msId: 'aqa_cold_war_mock_2_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 2',
    subtitle: 'Part 2 Development Focus: Propaganda & Arms Race, Hungarian Uprising (1956), Korean War (1950–53) & U-2 Crisis (1960)',
    sourceA: {
      label: 'Source A',
      title: 'Operation Upshot-Knothole, Shot Badger Nuclear Test (18 April 1953)',
      provenance: 'An official U.S. Federal Government photograph taken by the Atomic Energy Commission / National Nuclear Security Administration at the Nevada Proving Ground, 18 April 1953 (Public Domain, 17 U.S.C. § 105).',
      image: '/images/aqa_cold_war/l07_s1_upshot_knothole_1953.jpg',
      caption: 'A blinding 23-kiloton crimson and white atomic fireball erupts at dawn behind a 300-foot steel shot tower and silhouetted desert Joshua trees.',
    },
    sourceB: {
      label: 'Source B',
      title: 'Hungarian National Flags with Communist Emblem Cut Out, Budapest (October 1956)',
      provenance: 'Contemporary street photograph taken in Budapest during the October 1956 Hungarian Uprising, showing citizens beneath Hungarian tricolour flags with the Soviet-style Rákosi coat of arms cut from the centre (Fortepan ID 23577 / CC BY-SA 3.0).',
      image: '/images/aqa_cold_war/l08_s2_hungarian_holed_flag_1956.jpg',
      caption: 'Rebels sliced the Stalinist crest out of red-white-green Hungarian flags hanging above cobblestone streets in Budapest.',
    },
    sourceC: {
      label: 'Source C',
      title: 'Prime Minister Imre Nagy’s Final Radio Broadcast from Budapest (4 November 1956)',
      provenance: 'Adapted from the final radio appeal broadcast at 5:20 a.m. on 4 November 1956 by Hungarian reformist Prime Minister Imre Nagy as Soviet armoured divisions entered Budapest.',
      quote:
        'This is Imre Nagy speaking, Chairman of the Council of Ministers of the Hungarian People’s Republic. Today at dawn Soviet troops started an attack against our capital city with the obvious intention of overthrowing the lawful democratic Hungarian government. Our troops are in combat! The government is at its post. This is my notification to the Hungarian people and the entire world.',
    },
    q1: {
      stem: 'Study Source A. Source A reveals the terrifying scale of the 1950s nuclear arms race. How do you know? Explain your answer using Source A and your contextual knowledge.',
      model:
        '<p>Source A captures the sheer destructive scale of Cold War weaponry by photographing a blinding 23-kiloton atomic fireball turning the dawn sky blood red, dwarfing a 300-foot steel blast tower and surrounding desert Joshua trees. Released publicly by the US Atomic Energy Commission on 18 April 1953, the dramatic colour image also demonstrated military strength to rivals. From contextual knowledge, after the USSR ended America’s nuclear monopoly in August 1949, both superpowers escalated sharply—testing thermonuclear hydrogen bombs in November 1952 (USA) and August 1953 (USSR) and racing to build intercontinental ballistic missiles.</p>',
    },
    q2: {
      stem: 'Study Sources B and C. How useful are Sources B and C to a historian studying the Hungarian Uprising of 1956? Explain your answer using Sources B and C and your contextual knowledge.',
      model:
        '<p>Source B is exceptionally useful for capturing grassroots popular defiance inside Budapest during the brief victory of October 1956. Visually, the street photograph reveals ordinary Hungarians gathered beneath national tricolour flags whose central Stalinist Rákosi emblem has been deliberately sliced out—turning a physical artefact into a vivid symbol of rejecting Soviet rule while keeping Hungarian identity. Taken in Budapest in late October 1956, before Moscow’s second military intervention, its provenance is authentic eyewitness evidence of civilian enthusiasm, though it does not show the intense street violence against AVH secret police or Khrushchev’s Kremlin deliberations.</p><p>Source C adds vital top-level political urgency by documenting the exact moment the uprising was crushed at dawn on 4 November 1956. In content, Prime Minister Imre Nagy announces that Soviet troops have attacked Budapest to overthrow Hungary’s lawful government and calls on “the entire world” for help—reflecting contextual knowledge that when Nagy promised free elections and announced Hungary’s withdrawal from the Warsaw Pact on 1 November, Nikita Khrushchev sent 4,000 tanks and 150,000 Red Army soldiers to restore control. Broadcast live at 5:20 a.m. as shells fell on Budapest, Nagy’s provenance was an urgent diplomatic SOS meant to win Western and United Nations intervention—an appeal that failed because Britain and France were distracted by the Suez Crisis and America would not risk nuclear war inside Moscow’s sphere.</p><p>Combined, Sources B and C provide unmatched balance: Source B shows brave Hungarian civic rebellion on the streets, while Source C records the brutal end of Khrushchev’s apparent Thaw.</p>',
    },
    q3: {
      tag: 'Part 2.1: The Korean War (1950–1953)',
      stem: 'Write an account of how fighting in Korea (1950–1953) became an international Cold War crisis.',
      model:
        '<p>The crisis began in Asia after Mao Zedong’s October 1949 Communist victory in China and the February 1950 Sino-Soviet Treaty emboldened North Korean leader Kim Il-sung. On 25 June 1950, 90,000 Soviet-equipped North Korean troops crossed the 38th Parallel into US-backed South Korea, swiftly trapping defenders around Pusan. Because the USSR was temporarily boycotting the UN Security Council over China’s seat, President Truman won UN backing for a US-led multinational force, and General Douglas MacArthur reversed the tide with daring amphibious landings at Inchon in September 1950.</p><p>Tension escalated into a perilous international crisis when UN troops crossed north of the 38th Parallel toward China’s Yalu River frontier. Fearing an American invasion of Manchuria, Mao ordered over 300,000 Chinese People’s Volunteers into Korea in October 1950, driving UN armies south in bitter winter combat. MacArthur publicly urged bombing China and using atomic weapons, prompting Truman to dismiss him in April 1951 to stop the conflict from sparking a global nuclear war.</p><p>Following years of grinding trench stalemate and over three million deaths, Joseph Stalin’s death in March 1953 and Eisenhower’s nuclear hints led to the July 1953 Panmunjom armistice. Korea remained divided along the 38th Parallel, while the USA signed Asian alliances and tripled military spending under NSC-68.</p>',
    },
    q4: {
      tag: 'Part 2: Superpower Tension Between 1955 and 1960',
      stem: '“The main reason East–West relations remained tense between 1955 and 1960 was the U-2 spy plane crisis.” How far do you agree with this statement? Explain your answer.',
      model:
        '<p>The shooting down of Francis Gary Powers’ American U-2 spy plane on 1 May 1960—and the collapse of the Paris Peace Summit two weeks later—was an explosive immediate setback that wrecked hopes of a superpower thaw. President Dwight D. Eisenhower initially covered up the flight as a missing weather plane, only for Khrushchev to produce captured pilot Gary Powers and intact reconnaissance cameras in Moscow. Furious when Eisenhower refused to apologise or ban future flights on 16 May 1960, Khrushchev stormed out of Paris, cancelled Eisenhower’s Moscow visit, and sent East–West relations plummeting into renewed hostility.</p><p>However, deep structural tensions caused by military alliances, the Nuclear Arms Race, and the Space Race kept relations dangerously strained long before May 1960. When West Germany joined NATO in May 1955, Moscow immediately countered by creating the Warsaw Pact, permanently dividing Europe into opposing armed camps. Meanwhile, both sides tested massive hydrogen bombs (such as Castle Bravo in 1954), deployed nuclear submarines like Polaris, and built intercontinental ballistic missiles (ICBMs). When the USSR launched Sputnik 1 in October 1957 using an R-7 ICBM rocket, panic gripped Washington over a supposed missile gap, prompting bomb drills and intense superpower competition across orbit.</p><p>Crises in Eastern Europe and Southeast Asia further exposed the fragile limits of Khrushchev’s post-1956 “Thaw”. Although Khrushchev’s Secret Speech and “peaceful coexistence” raised hopes in 1956, his decision to send 4,000 Soviet tanks to crush Imre Nagy’s Hungarian Uprising in November 1956—killing thousands and hanging Nagy in 1958—proved Moscow would never allow Warsaw Pact allies to break away. Simultaneously, after France’s 1954 defeat at Dien Bien Phu and the Geneva Accords, Eisenhower embraced the Domino Theory and bankrolled Ngo Dinh Diem in South Vietnam, widening Cold War confrontation in Asia.</p><p>Overall, while the May 1960 U-2 Crisis delivered the dramatic visible breakdown of summit diplomacy, I disagree that it was the main cause of tension. Underlying hostility was driven more powerfully between 1955 and 1960 by the Warsaw Pact, ICBMs, Sputnik, and Soviet suppression of Hungary.</p>',
    },
  },
  {
    num: 3,
    paperId: 'aqa_cold_war_mock_3_paper',
    msId: 'aqa_cold_war_mock_3_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 3',
    subtitle: 'Part 3 Transformation Focus: Cuba (1962), Prague Spring & Brezhnev Doctrine (1968), Berlin Wall (1961) & Détente / SALT I (1972)',
    sourceA: {
      label: 'Source A',
      title: 'US Navy Verification Photo: USS Barry & Soviet Freighter Metallurg Anosov (10 November 1962)',
      provenance: 'An official U.S. Navy photograph taken by Patrol Squadron VP-44 on 10 November 1962 as Soviet missiles departed Cuba (Naval History and Heritage Command / Public Domain, 17 U.S.C. § 105).',
      image: '/images/aqa_cold_war/l10_s4_cuba_uss_barry_anosov_1962.jpg',
      caption: 'A U.S. Navy P-3A Orion aircraft flies above the Soviet cargo ship Metallurg Anosov—carrying canvas-covered missiles on deck—monitored closely by the destroyer USS Barry (DD-933).',
    },
    sourceB: {
      label: 'Source B',
      title: 'Czechoslovak Citizens Confronting Invading Tanks in Prague (August 1968)',
      provenance: 'Contemporary street photograph captured during the Warsaw Pact invasion of Prague in August 1968, showing young civilians carrying the Czechoslovak national flag past a burning armoured vehicle (NARA / CIA Archival Release / Public Domain).',
      image: '/images/aqa_cold_war/l11_s3_prague_street_protest_1968.jpg',
      caption: 'Unarmed Prague protesters stride across tramlines holding a Czechoslovak flag beside a blazing Warsaw Pact tank in August 1968.',
    },
    sourceC: {
      label: 'Source C',
      title: 'Leonid Brezhnev Announces the Brezhnev Doctrine (November 1968)',
      provenance: 'Adapted from Soviet leader Leonid Brezhnev’s speech to the Fifth Congress of the Polish United Workers’ Party in Warsaw on 13 November 1968, justifying the August invasion of Czechoslovakia.',
      quote:
        'When internal and external forces hostile to socialism seek to reverse the development of any socialist state and push it back toward the restoration of capitalism, this is no longer merely a problem for that single country. It becomes a common concern and shared duty of all socialist states. Our community cannot remain indifferent if a vital link in the socialist alliance is threatened with being torn away.',
    },
    q1: {
      stem: 'Study Source A. Source A shows that the Cuban Missile Crisis ended through closely verified superpower restraint. How do you know? Explain your answer using Source A and your contextual knowledge.',
      model:
        '<p>Source A shows careful peaceful verification at sea: a U.S. Navy P-3A Orion patrol aircraft flies right above the Soviet freighter <em>Metallurg Anosov</em> while the destroyer USS <em>Barry</em> (DD-933) steams close alongside with silent guns, observing long canvas-covered missiles strapped visibly on deck heading back to the USSR. From contextual knowledge, after Castro barred UN inspectors from Cuba, open-sea inspection proved Khrushchev honoured his 28 October 1962 withdrawal pledge following Black Saturday—sparing the world nuclear war in exchange for America’s non-invasion promise and secret removal of US Jupiter missiles from Turkey.</p>',
    },
    q2: {
      stem: 'Study Sources B and C. How useful are Sources B and C to a historian studying the Prague Spring crisis of 1968? Explain your answer using Sources B and C and your contextual knowledge.',
      model:
        '<p>Source B is deeply useful for revealing courageous Czechoslovak civil resistance against overwhelming Warsaw Pact military force in August 1968. Visually, the photograph captures unarmed Prague citizens marching down cobblestone tramlines waving their national flag past a blazing tank—matching contextual knowledge that Alexander Dubček ordered Czech soldiers to stay in barracks so civilians opposed the 500,000 invading troops through street protests, radio broadcasts, and altered road signs. Taken on the ground in August 1968 as smoke filled Prague’s streets, its provenance provides gripping contemporary street evidence, though it focuses on urban defiance rather than Moscow’s political fears.</p><p>Source C is equally useful because it exposes the Kremlin’s official ideological justification for crushing Dubček’s “socialism with a human face”. In content, Brezhnev insists Moscow had a “shared duty” to intervene militarily whenever any Eastern Bloc country seemed close to capitalism—reflecting contextual knowledge that Soviet, East German, and Polish hardliners panicked when Dubček ended press censorship in April 1968, fearing demands for freedom would spread across the Warsaw Pact. Delivered in Warsaw in November 1968 to Polish Communists to retroactively legitimise the invasion, its provenance is carefully crafted Kremlin rhetoric that disguises Dubček’s pledge to stay inside the Warsaw Pact; yet that excuse explains the rigid Brezhnev Doctrine that defined Soviet control.</p><p>Viewed together, Sources B and C are extraordinarily useful: Source B witnesses popular Prague resistance, while Source C articulates the authoritarian doctrine Moscow imposed to maintain bloc obedience.</p>',
    },
    q3: {
      tag: 'Part 3.1: The Berlin Wall (1961)',
      stem: 'Write an account of how East German refugee losses led to an international crisis and the building of the Berlin Wall in 1961.',
      model:
        '<p>Between 1949 and 1961, East Germany suffered a crippling economic and human crisis as roughly 2.7 million citizens escaped into Marshall-Aided West Berlin through the city’s open sector boundary. Because young doctors, engineers, teachers, and skilled factory workers dominated this brain drain, East German leader Walter Ulbricht warned Moscow that his Communist state was bleeding to death economically.</p><p>The dispute escalated into a major superpower confrontation at the June 1961 Vienna Summit, where Nikita Khrushchev bullied new President John F. Kennedy with a renewed six-month ultimatum demanding Western armies leave West Berlin. Kennedy refused to abandon two million West Berliners, increasing US defence budgets and calling up 150,000 reservists. Panicked by war talk and rumours of a border closure, over 30,000 East Germans fled west during July 1961 alone.</p><p>Rather than risk nuclear war through another blockade, Khrushchev authorised East German troops to string barbed wire across Berlin before dawn on 13 August 1961 and replace it with a ninety-six-mile concrete wall. Although US and Soviet tanks later aimed live shells at Checkpoint Charlie in October 1961, backchannel talks eased military danger while handing Washington a huge propaganda victory captured in Kennedy’s 1963 Berlin speech.</p>',
    },
    q4: {
      tag: 'Part 3: The Road to Détente and SALT I (1962–1972)',
      stem: '“The Cuban Missile Crisis of 1962 was the main turning point that pushed the superpowers toward Détente by 1972.” How far do you agree with this statement? Explain your answer.',
      model:
        '<p>The October 1962 Cuban Missile Crisis delivered an unforgettable shock that planted the first practical mechanisms of superpower Détente. Staring across the nuclear abyss for thirteen days convinced John F. Kennedy and Nikita Khrushchev that slow telegrams and brinkmanship could trigger accidental annihilation. Within months of Moscow withdrawing missiles from Cuba in exchange for a US non-invasion pledge and secret Turkish missile removal, both capitals installed the Moscow–Washington Hotline in June 1963 and signed the Limited Test Ban Treaty banning atmospheric nuclear tests—establishing communication rules that later underpinned SALT I.</p><p>Nevertheless, deep economic and military pressures inside both superpowers between 1968 and 1972 proved equally vital in turning crisis caution into lasting agreements. By 1969, America’s costly involvement in the Vietnam War had caused steep inflation, domestic protests, and military exhaustion, convincing President Richard Nixon and adviser Henry Kissinger to seek limits on ruinous strategic weapons. Simultaneously, the Soviet economy stagnated under excessive defence spending, forcing Leonid Brezhnev to seek US grain imports and Western technology while avoiding a crippling new Anti-Ballistic Missile (ABM) race once the USSR achieved rough nuclear parity around 1969.</p><p>Crucial diplomatic breakthroughs in Europe and Asia between 1969 and May 1972 unlocked the final SALT I deal. West German Chancellor Willy Brandt’s Ostpolitik settled eastern borders and produced the September 1971 Four-Power Berlin Agreement, defusing tension over Germany despite ongoing KGB repression of Soviet dissidents like Andrei Sakharov and Alexander Solzhenitsyn. Above all, following violent 1969 Ussuri River border clashes between Soviet and Chinese armies, Nixon visited Mao Zedong in Beijing in February 1972. Terrified of a Sino-American alliance, Brezhnev eagerly welcomed Nixon to Moscow three months later to sign SALT I’s five-year ICBM freeze and ABM Treaty on 26 May 1972.</p><p>Overall, while Cuba (1962) created the essential psychological warning and Hotline tools, I agree only partially: economic exhaustion, Vietnam costs, nuclear parity, Ostpolitik, and Nixon’s China diplomacy in 1969–72 were the decisive drivers that actually produced Détente and SALT I.</p>',
    },
  },
];

function renderRuledLines(count) {
  return Array(count)
    .fill('<div class="ruled-line"></div>')
    .join('\n');
}

function buildMockQuestionBookletHtml(mock) {
  const srcAB64 = getBase64Image(mock.sourceA.image);
  const srcBB64 = getBase64Image(mock.sourceB.image);

  const renderInteriorPage = (pageNum, innerHtml, turnOver = true) => `
    <div class="page" id="page-${pageNum}">
      <div class="corner-reg-mark"></div>
      <div class="scanner-margin-zone">
        <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
        <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
        <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
      </div>
      <div class="exam-frame">${innerHtml}</div>
      <footer class="exam-page-footer">
        <div class="exam-page-num">${pageNum}</div>
        <div class="exam-barcode-block">${BARCODE_SVG}</div>
        <div class="exam-footer-right">
          ${turnOver ? '<span class="exam-turn-over">Turn over &#9654;</span>' : '<span class="reg-squares">&#9632; &#9632; &#9632;</span>'}
        </div>
      </footer>
    </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)}: Conflict and Tension between East and West, 1945–1972 (AQA 8145/1B/C) | The History Revision Hub</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; background: #f1f5f9; color: #000000; font-family: Arial, Helvetica, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .page {
      width: 210mm; height: 296.8mm; max-height: 296.8mm;
      background: #ffffff; margin: 0 auto; position: relative; overflow: hidden;
      page-break-after: always; break-after: page;
    }
    .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    .corner-reg-mark { position: absolute; top: 8mm; left: 8mm; width: 5mm; height: 5mm; border-top: 2px solid #000; border-left: 2px solid #000; }
    .scanner-margin-zone {
      position: absolute; top: 22mm; bottom: 22mm; left: 3mm; width: 11mm;
      display: flex; flex-direction: column; justify-content: space-around; align-items: center;
    }
    .scanner-text { writing-mode: vertical-rl; transform: rotate(180deg); font-size: 6.5pt; font-weight: 700; color: #555; letter-spacing: 1px; }
    .exam-frame { position: absolute; top: 14mm; left: 17mm; right: 14mm; bottom: 20mm; display: flex; flex-direction: column; }
    .exam-page-footer {
      position: absolute; bottom: 6mm; left: 17mm; right: 14mm; height: 12mm;
      display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #000; padding-top: 2px;
    }
    .exam-page-num { font-size: 10pt; font-weight: 700; }
    .exam-turn-over { font-size: 9pt; font-weight: 700; }
    .reg-squares { font-size: 9pt; letter-spacing: 3px; }
    .q-banner { background: #000000; color: #ffffff; padding: 4px 10px; font-size: 9.5pt; font-weight: 700; margin-bottom: 6px; display: flex; justify-content: space-between; }
    .q-stem { font-size: 10.5pt; line-height: 1.38; margin-bottom: 6px; }
    .q-marks { text-align: right; font-weight: 700; font-size: 10pt; margin: 2px 0 6px 0; }
    .ruled-wrap { flex: 1; display: flex; flex-direction: column; justify-content: flex-start; }
    .ruled-line { height: 8.5mm; border-bottom: 1px dotted #000000; width: 100%; }
    .src-box { border: 1.5px solid #000000; padding: 7px 10px; margin-bottom: 8px; background: #fafafa; }
    .src-head { font-size: 9.0pt; font-weight: 700; border-bottom: 1px solid #000; padding-bottom: 3px; margin-bottom: 4px; text-transform: uppercase; }
    .src-prov { font-size: 8.0pt; font-style: italic; margin-bottom: 5px; color: #111; line-height: 1.25; }
    .src-img-wrap { height: 54mm; background: #ffffff; border: 1px solid #000; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 3px; }
    .src-img-wrap img { max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%) contrast(1.12); }
    .src-cap { font-size: 7.8pt; color: #222; margin-top: 3px; line-height: 1.22; }
    .src-body { font-family: Georgia, serif; font-size: 9.4pt; line-height: 1.42; }
    .total-box { border: 1.5px solid #000; padding: 3px 10px; font-weight: 700; font-size: 9.5pt; align-self: flex-end; margin-top: 6px; }
    @page { size: A4 portrait; margin: 0; }
    @media print { body { background: #fff; } }
  </style>
</head>
<body>
  <div class="page" id="page-1">
    <div style="padding: 14mm 16mm; height: 100%; display: flex; flex-direction: column; justify-content: space-between;">
      <div>
        <div data-department-name="The History Department" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #000; padding-bottom: 6px; margin-bottom: 12px;">
          <div style="font-size: 10.5pt; font-weight: 700;"><span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB</div>
          <div style="font-size: 10pt; font-weight: 700; border: 1.5px solid #000; padding: 2px 8px;">8145/1B/C</div>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 9.5pt;">
          <tr>
            <td style="border: 1.2px solid #000; padding: 6px 8px; width: 50%;"><strong>Surname:</strong></td>
            <td style="border: 1.2px solid #000; padding: 6px 8px; width: 50%;"><strong>Other names:</strong></td>
          </tr>
          <tr>
            <td style="border: 1.2px solid #000; padding: 6px 8px;"><strong>Centre / Class:</strong></td>
            <td style="border: 1.2px solid #000; padding: 6px 8px;"><strong>Date:</strong></td>
          </tr>
        </table>

        <div style="border: 2px solid #000; padding: 12px 16px; margin-bottom: 14px;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
            <span style="font-size: 9.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">GCSE (9–1) History Practice Examination &bull; ${esc(mock.seriesLabel)}</span>
            <span style="font-size: 7.8pt; font-weight: 700; text-transform: uppercase; border: 1.2px solid #000; padding: 1.5px 6px; letter-spacing: 0.4px;">Independent Practice Paper &bull; Not Endorsed by AQA</span>
          </div>
          <h1 style="font-size: 19pt; margin: 6px 0 4px 0;">Paper 1 Section B: Wider World Depth Study</h1>
          <div style="font-size: 12.2pt; font-weight: 700; margin-bottom: 6px;">Option BC: Conflict and tension between East and West, 1945–1972</div>
          <div style="font-size: 9.0pt; color: #222;">Focus: ${esc(mock.subtitle)}</div>
          <div style="margin-top: 12px; display: flex; justify-content: space-between; border-top: 1.5px solid #000; padding-top: 8px; font-size: 10.5pt; font-weight: 700;">
            <span>Time allowed: 1 hour (60 minutes)</span>
            <span>Total marks: 40 + 4 SPaG = 44 marks</span>
          </div>
        </div>

        <div style="border: 1.2px solid #000; padding: 10px 14px; margin-bottom: 12px; font-size: 9.5pt; line-height: 1.48;">
          <div style="font-weight: 700; margin-bottom: 4px; text-transform: uppercase;">Instructions</div>
          <ul style="margin: 0; padding-left: 18px;">
            <li>Use black ink or black ball-point pen.</li>
            <li>Answer <strong>ALL FOUR questions</strong> (Questions 01 to 04).</li>
            <li>Study <strong>Sources A, B and C</strong> printed on Page 2 carefully before answering Questions 01 and 02.</li>
            <li>Write your answers in the spaces provided in this booklet.</li>
          </ul>
        </div>

        <div style="border: 1.2px solid #000; padding: 10px 14px; font-size: 9.5pt; line-height: 1.48;">
          <div style="font-weight: 700; margin-bottom: 4px; text-transform: uppercase;">Information &amp; Mark Allocation</div>
          <table style="width: 100%; border-collapse: collapse; font-size: 9pt; margin-top: 4px;">
            <tr style="background: #f1f5f9;">
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: left;">Question</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: left;">AQA Paper 1B Skill Focus</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: center;">Marks</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: center;">Score</th>
            </tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>01</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">Source A analysis &amp; contextual knowledge (AO3)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">4</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>02</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">How useful are Sources B and C? (Content + Provenance + Own Knowledge)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">12</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>03</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">Write an account of how an event became an international crisis (AO1/AO2)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">8</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>04</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">Extended statement evaluation essay + Spelling, Punctuation &amp; Grammar (SPaG)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">16 + 4</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr style="background: #f1f5f9; font-weight: 700;"><td colspan="2" style="border: 1px solid #000; padding: 4px 6px;">TOTAL FOR PAPER 1 SECTION B (8145/1B/C)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">44</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
          </table>
        </div>
      </div>

      <div style="border-top: 1.5px solid #000; padding-top: 8px; display: flex; flex-direction: column; align-items: center; gap: 6px;">
        ${BARCODE_SVG}
        <div style="font-size: 7.5pt; color: #333; text-align: center; line-height: 1.35;">
          <strong>Independent Practice Paper &bull; Not endorsed by AQA.</strong> AQA is a registered trademark of AQA Education. The History Revision Hub (historyrevisionhub.co.uk) is an independent educational publisher and is not affiliated with or approved by AQA Education.
        </div>
      </div>
    </div>
  </div>

  ${renderInteriorPage(
    2,
    `
    <div class="q-banner"><span>SOURCES INSERT &bull; OPTION BC (8145/1B/C)</span><span>STUDY SOURCES A, B AND C</span></div>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px;">
      <div class="src-box" style="margin-bottom: 0;">
        <div class="src-head">${esc(mock.sourceA.label)} &bull; ${esc(mock.sourceA.title)}</div>
        <div class="src-prov">${esc(mock.sourceA.provenance)}</div>
        <div class="src-img-wrap"><img src="${srcAB64}" alt="${esc(mock.sourceA.title)}"></div>
        <div class="src-cap">${esc(mock.sourceA.caption)}</div>
      </div>
      <div class="src-box" style="margin-bottom: 0;">
        <div class="src-head">${esc(mock.sourceB.label)} &bull; ${esc(mock.sourceB.title)}</div>
        <div class="src-prov">${esc(mock.sourceB.provenance)}</div>
        <div class="src-img-wrap"><img src="${srcBB64}" alt="${esc(mock.sourceB.title)}"></div>
        <div class="src-cap">${esc(mock.sourceB.caption)}</div>
      </div>
    </div>
    <div class="src-box" style="flex: 1; display: flex; flex-direction: column; justify-content: flex-start;">
      <div class="src-head">${esc(mock.sourceC.label)} &bull; ${esc(mock.sourceC.title)}</div>
      <div class="src-prov">${esc(mock.sourceC.provenance)}</div>
      <div class="src-body">&ldquo;${esc(mock.sourceC.quote)}&rdquo;</div>
    </div>
    <div style="font-size: 8.5pt; font-weight: 700; text-align: center; margin-top: 2px;">
      END OF SOURCES INSERT &bull; TURN TO PAGE 3 FOR QUESTION 01
    </div>`,
    true,
  )}

  ${renderInteriorPage(
    3,
    `
    <div class="q-banner"><span>QUESTION 01 &bull; SOURCE A ANALYSIS</span><span>4 MARKS &bull; 5 MINUTES</span></div>
    <div class="q-stem"><strong>01</strong> &nbsp;${esc(mock.q1.stem)}</div>
    <div class="q-marks">[4 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(20)}</div>
    <div class="total-box">Mark for Question 01: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</div>`,
    true,
  )}

  ${renderInteriorPage(
    4,
    `
    <div class="q-banner"><span>QUESTION 02 &bull; UTILITY OF SOURCES B AND C</span><span>12 MARKS &bull; 15 MINUTES</span></div>
    <div class="q-stem"><strong>02</strong> &nbsp;${esc(mock.q2.stem)}</div>
    <div class="q-marks">[12 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(21)}</div>`,
    true,
  )}

  ${renderInteriorPage(
    5,
    `
    <div class="q-banner"><span>QUESTION 02 (CONTINUED)</span><span>12 MARKS</span></div>
    <div class="ruled-wrap">${renderRuledLines(25)}</div>`,
    true,
  )}

  ${renderInteriorPage(
    6,
    `
    <div class="q-banner"><span>QUESTION 02 (CONTINUED)</span><span>12 MARKS</span></div>
    <div class="ruled-wrap">${renderRuledLines(22)}</div>
    <div class="total-box">Mark for Question 02: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</div>`,
    true,
  )}

  ${renderInteriorPage(
    7,
    `
    <div class="q-banner"><span>QUESTION 03 &bull; WRITE AN ACCOUNT</span><span>8 MARKS &bull; 10 MINUTES</span></div>
    <div class="q-stem"><strong>03</strong> &nbsp;${esc(mock.q3.stem)}</div>
    <div class="q-marks">[8 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(21)}</div>`,
    true,
  )}

  ${renderInteriorPage(
    8,
    `
    <div class="q-banner"><span>QUESTION 03 (CONTINUED)</span><span>8 MARKS</span></div>
    <div class="ruled-wrap">${renderRuledLines(22)}</div>
    <div class="total-box">Mark for Question 03: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</div>`,
    true,
  )}

  ${renderInteriorPage(
    9,
    `
    <div class="q-banner"><span>QUESTION 04 &bull; EXTENDED STATEMENT ESSAY</span><span>16 MARKS + 4 SPaG &bull; 25 MINUTES</span></div>
    <div class="q-stem"><strong>04</strong> &nbsp;${esc(mock.q4.stem)}</div>
    <div class="q-marks">[16 marks] [SPaG: 4 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(20)}</div>`,
    true,
  )}

  ${renderInteriorPage(
    10,
    `
    <div class="q-banner"><span>QUESTION 04 (CONTINUED)</span><span>16 MARKS + 4 SPaG</span></div>
    <div class="ruled-wrap">${renderRuledLines(25)}</div>`,
    true,
  )}

  ${renderInteriorPage(
    11,
    `
    <div class="q-banner"><span>QUESTION 04 (CONTINUED)</span><span>16 MARKS + 4 SPaG</span></div>
    <div class="ruled-wrap">${renderRuledLines(22)}</div>
    <div class="total-box">Mark for Question 04: &nbsp;&nbsp;&nbsp;&nbsp; / 16 &nbsp;+&nbsp; &nbsp;&nbsp;&nbsp; / 4 SPaG</div>`,
    true,
  )}

  ${renderInteriorPage(
    12,
    `
    <div class="q-banner"><span>EXTRA SPACE &amp; END OF QUESTIONS</span><span>TOTAL FOR SECTION B = 40 + 4 SPaG = 44 MARKS</span></div>
    <div class="ruled-wrap" style="flex: 0 0 auto; margin-bottom: 12px;">${renderRuledLines(14)}</div>
    <div style="border: 1.5px solid #000; padding: 11px 14px; font-size: 9.2pt; line-height: 1.5; margin-top: auto;">
      <div style="font-weight: 700; text-transform: uppercase; margin-bottom: 5px;">Final 5-Minute AQA Paper 1B Proofreading &amp; SPaG Checklist</div>
      <div>&#9633; <strong>Q01 (4m):</strong> Did I decode specific visual/textual details in Source A AND connect them to my own contextual knowledge?</div>
      <div>&#9633; <strong>Q02 (12m):</strong> Did I evaluate Content + Provenance + Own Knowledge for BOTH Source B and Source C without criticising them for later events?</div>
      <div>&#9633; <strong>Q03 (8m):</strong> Did I trace 2–3 logically sequenced causal phases showing how the event escalated into a wider international crisis?</div>
      <div>&#9633; <strong>Q04 (16m + 4 SPaG):</strong> Did I evaluate the named factor alongside alternative factor(s) in depth, explain how they interacted, sustain a clear judgement, and spell specialist terms (<em>Yalta, Potsdam, Containment, Cominform, Khrushchev, Brezhnev, Détente</em>) accurately?</div>
    </div>`,
    false,
  )}
</body>
</html>`;
}

function buildMockMarkSchemeHtml(mock) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)} Mark Scheme &amp; Level 4 WAGOLLs — AQA 8145/1B/C</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', Arial, sans-serif; }
    body { margin: 0 auto; padding: 20px; background: #f8fafc; color: #0f172a; max-width: 900px; }
    .banner { background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); color: #fff; padding: 18px 22px; border-radius: 8px; margin-bottom: 16px; }
    .card { background: #fff; border: 1.5px solid #cbd5e1; border-radius: 7px; padding: 14px 18px; margin-bottom: 14px; break-inside: avoid; }
    .q-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #1e3a5f; padding-bottom: 5px; margin-bottom: 8px; }
    .q-title { font-weight: 800; font-size: 0.95rem; color: #1e3a5f; text-transform: uppercase; }
    .marks { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; padding: 2px 8px; border-radius: 4px; font-size: 0.78rem; font-weight: 800; }
    .stem { font-weight: 700; font-size: 0.92rem; margin-bottom: 8px; }
    .ladder { background: #f0f9ff; border-left: 4px solid #0284c7; padding: 7px 10px; font-size: 0.8rem; line-height: 1.45; margin-bottom: 8px; }
    .wagoll { background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 13px; border-radius: 5px; font-size: 0.86rem; line-height: 1.56; }
    .wagoll p { margin: 0 0 8px 0; }
    .wagoll p:last-child { margin-bottom: 0; }
    .w-label { font-size: 0.74rem; font-weight: 800; text-transform: uppercase; color: #1e3a5f; margin-bottom: 4px; }
    @page { size: A4 portrait; margin: 12mm; }
    @media print { body { padding: 0; background: #fff; max-width: none; } }
  </style>
</head>
<body>
  <div class="banner" data-department-name="The History Department">
    <div style="font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: #fcd34d; letter-spacing: 0.06em;">
      <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub &bull; Independent Practice Paper &bull; Not endorsed by AQA
    </div>
    <h1 style="margin: 4px 0; font-size: 1.35rem;">${esc(mock.seriesLabel)} &mdash; AQA Paper 1B (8145/1B/C)</h1>
    <div style="font-size: 0.86rem; color: #e2e8f0;">Conflict and Tension between East and West, 1945–1972 &bull; 40 + 4 SPaG = 44 Marks Total &bull; ${esc(mock.subtitle)}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 01 &bull; Source A Analysis (${esc(mock.sourceA.title)})</span><span class="marks">4 Marks (AO3)</span></div>
    <div class="stem">${esc(mock.q1.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Simple analysis identifying a basic source detail or general inference. <strong>Level 2 (3–4m):</strong> Developed analysis linking specific visual/textual details from Source A directly to accurate contextual knowledge or provenance.</div>
    <div class="wagoll"><div class="w-label">Level 2 Top Model Answer (4 / 4 Marks):</div>${mock.q1.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 02 &bull; How Useful Are Sources B and C?</span><span class="marks">12 Marks (AO3)</span></div>
    <div class="stem">${esc(mock.q2.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–3m):</strong> Basic comment or paraphrase on one or both sources. <strong>Level 2 (4–6m):</strong> Simple analysis of content/provenance of one or both sources. <strong>Level 3 (7–9m):</strong> Developed evaluation of content, provenance, and own knowledge on BOTH sources. <strong>Level 4 (10–12m):</strong> Complex evaluation of BOTH Sources B and C (Content + Provenance + Own Knowledge) reaching a sustained comparative utility judgement—never penalising a source anachronistically for events after its date.</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (12 / 12 Marks):</div>${mock.q2.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 03 &bull; Write an Account (${esc(mock.q3.tag)})</span><span class="marks">8 Marks (AO1/AO2)</span></div>
    <div class="stem">${esc(mock.q3.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Basic isolated facts. <strong>Level 2 (3–4m):</strong> Simple sequenced narrative of the event. <strong>Level 3 (5–6m):</strong> Developed causal explanation linking events to rising tension. <strong>Level 4 (7–8m):</strong> Complex, logically sequenced causal analysis across 2–3 phases explicitly showing how and why the event escalated into a wider international crisis.</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>${mock.q3.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 04 &bull; Statement Evaluation Essay (${esc(mock.q4.tag)})</span><span class="marks">16 Marks + 4 SPaG</span></div>
    <div class="stem">${esc(mock.q4.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–4m):</strong> Basic points on the topic with limited focus. <strong>Level 2 (5–8m):</strong> Explains one factor clearly. <strong>Level 3 (9–12m):</strong> Developed explanation of named factor plus at least one other factor. <strong>Level 4 (13–16m):</strong> Complex evaluation of the named factor and alternative factor(s) in depth, explicit interaction links between factors, and a sustained overall judgement.<br><strong>SPaG (0–4 Marks):</strong> Threshold (1m): reasonable accuracy; Intermediate (2–3m): considerable accuracy &amp; good range of terms; <strong>High Performance (4m): consistent spelling, punctuation, grammar, and effective specialist diplomatic terminology throughout.</strong></div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (16 / 16 + 4 / 4 SPaG Marks):</div>${mock.q4.model}</div>
  </div>

  <footer style="text-align: center; font-size: 0.72rem; color: #64748b; border-top: 1px solid #cbd5e1; padding-top: 8px;">
    <strong>Independent Practice Paper &bull; Not endorsed by AQA.</strong> AQA is a registered trademark of AQA Education. The History Revision Hub is an independent educational publisher and is not affiliated with, endorsed by, or approved by AQA Education.
  </footer>
</body>
</html>`;
}

async function main() {
  console.log('======================================================================');
  console.log('📝 COMPILING 3× 44-MARK AQA PAPER 1B MASTERY EXAM PACK (8145/1B/C)');
  console.log('======================================================================\n');

  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(ROOT_UNIT_DIR, { recursive: true });
  fs.mkdirSync(MOCK_PDF_DIR, { recursive: true });
  fs.mkdirSync(PUB_PDF_DIR, { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const mergedPaths = [];

  try {
    for (const mock of MOCK_PAPERS) {
      const paperHtml = buildMockQuestionBookletHtml(mock);
      const msHtml = buildMockMarkSchemeHtml(mock);

      const pHtmlPub = path.join(PUB_UNIT_DIR, `${mock.paperId}.html`);
      const pHtmlRoot = path.join(ROOT_UNIT_DIR, `${mock.paperId}.html`);
      const mHtmlPub = path.join(PUB_UNIT_DIR, `${mock.msId}.html`);
      const mHtmlRoot = path.join(ROOT_UNIT_DIR, `${mock.msId}.html`);

      fs.writeFileSync(pHtmlPub, paperHtml, 'utf8');
      fs.writeFileSync(pHtmlRoot, paperHtml, 'utf8');
      fs.writeFileSync(mHtmlPub, msHtml, 'utf8');
      fs.writeFileSync(mHtmlRoot, msHtml, 'utf8');

      const paperPdfPath = path.join(MOCK_PDF_DIR, `${mock.paperId}.pdf`);
      const msPdfPath = path.join(MOCK_PDF_DIR, `${mock.msId}.pdf`);

      const page1 = await browser.newPage();
      await page1.goto(pathToFileURL(pHtmlPub).href, { waitUntil: 'networkidle0' });
      await page1.pdf({ path: paperPdfPath, format: 'A4', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });

      if (mock.num === 1) {
        await page1.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
        for (const pNum of [1, 2]) {
          const el = await page1.$('#page-' + pNum);
          if (el) {
            await el.screenshot({
              path: path.join(SCRATCH_PREVIEWS, `aqa_cold_war_mock1_p${String(pNum).padStart(2, '0')}.png`),
            });
          }
        }
      }
      await page1.close();

      const parsedPaper = await pdfParse(fs.readFileSync(paperPdfPath));
      if (parsedPaper.numpages !== 12) {
        throw new Error(`❌ Mock ${mock.num} paper expected 12 pages, got ${parsedPaper.numpages}!`);
      }

      const page2 = await browser.newPage();
      await page2.goto(pathToFileURL(mHtmlPub).href, { waitUntil: 'networkidle0' });
      await page2.evaluateHandle('document.fonts.ready');
      await page2.pdf({ path: msPdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true });
      await page2.close();

      const parsedMs = await pdfParse(fs.readFileSync(msPdfPath));
      console.log(`✅ Mock ${mock.num}: Paper (${parsedPaper.numpages}/12p) + Mark Scheme (${parsedMs.numpages}p) compiled.`);
      mergedPaths.push(paperPdfPath, msPdfPath);
    }
  } finally {
    await browser.close();
  }

  const mergedDoc = await PDFDocument.create();
  for (const pdfFile of mergedPaths) {
    const src = await PDFDocument.load(fs.readFileSync(pdfFile));
    const copied = await mergedDoc.copyPages(src, src.getPageIndices());
    copied.forEach((pg) => mergedDoc.addPage(pg));
  }
  const fullPackPath = path.join(PUB_PDF_DIR, 'aqa_cold_war_mastery_pack_FULL.pdf');
  fs.writeFileSync(fullPackPath, await mergedDoc.save());

  const parsedFull = await pdfParse(fs.readFileSync(fullPackPath));
  const mb = (fs.statSync(fullPackPath).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Merged Complete Mastery Exam Pack: ${parsedFull.numpages}p (${mb} MB) -> ${fullPackPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
