/**
 * Part 2 (KT2) Lesson Data (Lessons 5–8)
 * AQA GCSE (9–1) History Paper 1 Section B (8145/1B/C):
 * Conflict and tension between East and West, 1945–1972
 */

const KT2_LESSONS = [
  // ==========================================================================
  // LESSON 5 (KT 2.1): China 1949, Sino-Soviet Treaty & Korean War (1950–53)
  // ==========================================================================
  {
    id: 'lesson_2_1',
    num: '05',
    ktNum: 2,
    prefix: 'KT 2.1',
    thematic_strand: 'The Cold War Globalises in Asia',
    title: 'KT 2.1: Cold War in Asia (I): Mao’s 1949 Communist Victory in China, Sino-Soviet Relations & the Korean War (1950–53)',
    enquiry: 'How did Mao Zedong’s 1949 victory and the Korean War turn East Asia into a hot Cold War battlefield?',
    datesBadge: '1949–1953',
    topicLabel: 'Part 2 (KT2): The development of the Cold War, 1949–1960',
    specification_anchor:
      '2.1 The significance of events in Asia: China and the Korean War: Mao Zedong’s 1949 Communist Revolution in China and the Sino-Soviet Treaty (1950); The Korean War (1950–1953): North Korean invasion, UN intervention, Chinese entry, and armistice.',
    learning_objective:
      'Explain how Mao Zedong’s 1949 Communist Revolution in China and the 1950 Sino-Soviet Treaty reshaped Cold War Asia, and trace the Korean War from North Korean invasion and UN intervention to Chinese entry and the 1953 armistice.',
    banner_image: '/images/aqa_cold_war/l05_banner_mao_prc_1949.jpg',
    banner_caption:
      'Chairman Mao Zedong proclaiming the founding of the People’s Republic of China at Tiananmen Gate in Beijing on 1 October 1949 (Public Domain).',
    bridges: ['China 1949 & 1950 Treaty', 'Asia Cold War Map', 'North Korean Invasion & Inchon', 'Chinese Entry & Stalemate', '1953 Armistice'],
    stages: [
      {
        stage: 1,
        date: '1949–Feb 1950',
        title: 'Mao’s 1949 Revolution & Sino-Soviet Treaty',
        tag: '🇨🇳 CHINA TURNS COMMUNIST',
        actor: 'Mao Zedong & Joseph Stalin',
        trigger: 'Mao Zedong’s 1949 Communist Revolution in China stunned Washington.',
        desc: 'Mao Zedong • 1949 Communist Revolution • China • Sino-Soviet Treaty (1950)',
        connective: 'United the world’s largest country with Moscow and panicked American containment planners.',
        question: 'Why did Mao’s 1949 revolution and the 1950 Sino-Soviet Treaty alarm the West?',
        level_4:
          'Mao Zedong’s October 1949 Communist Revolution brought 500 million Chinese people under communist rule, and when Mao and Stalin signed the February 1950 Sino-Soviet Treaty of alliance, Washington feared a unified communist takeover of Asia.',
        image: '/images/aqa_cold_war/l05_b2_sino_soviet_mao_stalin.jpg',
        image_alt: 'Mao Zedong standing beside Joseph Stalin and Soviet officials in Moscow during Sino-Soviet talks',
        caption:
          'Mao Zedong and Joseph Stalin applauding in Moscow ahead of the February 1950 Sino-Soviet Treaty of Friendship and Alliance (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1949–1950 • 500m Join Communist Camp',
        vss_html:
          '<strong>Mao Zedong’s 1949 Communist Revolution</strong> in <strong>China</strong> and the <strong>Sino-Soviet Treaty (1950)</strong> alarmed Washington deeply.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> On 1 October 1949, communist leader <strong>Mao Zedong</strong> stood above Tiananmen Gate in Beijing and proclaimed the People’s Republic of <strong>China</strong>. After years of bitter civil war, Mao’s peasant armies had driven US-backed Nationalist leader Chiang Kai-shek onto the island of Taiwan. Overnight, a quarter of the world’s population entered the communist camp.',
          '<span class="para-ref">[1.2]</span> Months later, in February 1950, Mao and Stalin signed the <strong>Sino-Soviet Treaty (1950)</strong>, promising mutual defence and Soviet industrial loans—despite private tension between both leaders. Coming just after the 1949 Soviet atomic bomb test, Mao’s <strong>1949 Communist Revolution</strong> shocked Washington. Critics accused President Truman of "losing China", pushing America toward aggressive global containment.',
        ],
      },
      {
        stage: 2,
        date: '1945–1950',
        title: 'Divided Korea & the 38th Parallel Flashpoint',
        tag: '🗺️ COLD WAR IN ASIA',
        actor: 'Kim Il-sung, Syngman Rhee & Superpowers',
        trigger: 'Post-war Korea was split at the 38th Parallel between rival Soviet and US zones.',
        desc: '38th Parallel • Kim Il-sung • Syngman Rhee • Asian Cold War map',
        connective: 'Created two armed Korean states determined to reunite the peninsula by force.',
        question: 'Why did the division of Korea at the 38th Parallel create an explosive flashpoint by 1950?',
        level_4:
          'Temporary 1945 occupation lines left Kim Il-sung’s Soviet-backed communist North facing Syngman Rhee’s US-backed South across the 38th Parallel; when US Secretary Acheson omitted Korea from America’s defensive perimeter, Kim persuaded Stalin to back invasion.',
        image: '/images/aqa_cold_war/atlas/aqa_cold_war_era_2_asia_korea_vietnam_1949_1960.svg',
        image_alt: 'Reference map of Cold War in Asia showing China 1949, Korea’s 38th Parallel and Inchon landings, and French Indochina',
        caption:
          'Reference Map: Cold War in Asia (1949–1960), tracing Mao’s China, the Korean War’s 38th Parallel, and Dien Bien Phu (Hub GIS Studio).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'clash',
          kicker: 'DIVIDED KOREA AT THE 38TH PARALLEL',
          top: { num: '1950', sub: 'Two Rival Koreas' },
          left: { icon: '🚩', title: 'North Korea', sub: 'Kim Il-sung • Soviet tanks' },
          right: { icon: '🛡️', title: 'South Korea', sub: 'Syngman Rhee • US backed' },
        },
        vss_stat: '38th Parallel • North vs South Korea',
        vss_html:
          'Divided at the 38th Parallel, communist North Korea and US-backed South Korea stood primed for war by June 1950.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Like Germany, Korea had been split temporarily along the 38th Parallel after Japan’s 1945 defeat. In the North, Moscow backed hardline communist ruler Kim Il-sung; in the South, Washington backed authoritarian anti-communist Syngman Rhee. Both leaders openly vowed to reunite Korea under their own rule.',
          '<span class="para-ref">[2.2]</span> By early 1950, Kim Il-sung begged Stalin for permission to attack. Confident America would stay out after Secretary of State Dean Acheson left Korea off Washington’s Pacific defence map—and boosted by Mao’s victory in China—Stalin reluctantly supplied North Korean tanks and aircraft, warning Kim not to expect Soviet troops if trouble struck.',
        ],
      },
      {
        stage: 3,
        date: 'Jun–Sep 1950',
        title: 'North Korean Invasion & UN Intervention',
        tag: '🇺🇳 INCHON COUNTER-STRIKE',
        actor: 'UN Forces, Truman & General MacArthur',
        trigger: 'North Korea invaded the South in June 1950, triggering swift UN intervention.',
        desc: 'Korean War • 1950–1953 • North Korean invasion • UN intervention • Inchon',
        connective: 'Reversed North Korea’s initial sweep within three months and pushed UN troops north.',
        question: 'How was the United Nations able to intervene after North Korea invaded in June 1950?',
        level_4:
          'When the June 1950 North Korean invasion nearly overran South Korea, the USSR was boycotting the UN Security Council over China’s seat—allowing Truman to win UN intervention and launch General MacArthur’s daring Inchon landings.',
        image: '/images/aqa_cold_war/l05_b3_korean_war_inchon_1950.jpg',
        image_alt: 'US Marines scaling concrete sea walls at Inchon with assault ladders on 15 September 1950',
        caption:
          'US Marines scaling the seawall at Inchon on 15 September 1950 during General MacArthur’s counter-offensive (US DoD / Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Jun–Sep 1950 • UN Boycott & Inchon',
        vss_html:
          'After the <strong>North Korean invasion</strong> (June 1950), a Soviet UN boycott enabled <strong>UN intervention</strong> and MacArthur’s Inchon landing.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> On 25 June 1950, 100,000 Soviet-armed troops launched a massive <strong>North Korean invasion</strong> across the 38th Parallel. Within weeks, South Korean and small American units were pinned into a tiny coastal pocket around Pusan. Truman immediately asked the United Nations to condemn the attack.',
          '<span class="para-ref">[3.2]</span> Normally, a Soviet veto would have blocked UN action. Crucially, Stalin was boycotting the UN Security Council in protest at Taiwan—not Mao’s Beijing—holding China’s seat. With Moscow absent, the Council approved military <strong>UN intervention</strong> under US General Douglas MacArthur. On 15 September 1950, daring amphibious landings at Inchon cut behind enemy lines, liberating Seoul and driving North Koreans back.',
        ],
      },
      {
        stage: 4,
        date: 'Oct 1950–1951',
        title: 'Chinese Entry & War of Attrition',
        tag: '⚔️ CHINESE ENTRY & STALEMATE',
        actor: 'Chinese Volunteers, MacArthur & Korean Civilians',
        trigger: 'MacArthur’s push toward the Yalu River provoked massive Chinese entry into the war.',
        desc: 'Chinese entry • Yalu River • Truman fires MacArthur • civilian devastation',
        connective: 'Shattered hopes of quick victory and froze the conflict along the 38th Parallel.',
        question: 'Why did China enter the Korean War in October 1950—and with what impact?',
        level_4:
          'When UN forces crossed the 38th Parallel toward China’s Yalu River border, Mao feared an American invasion and ordered massive Chinese entry in October 1950, driving UN forces south and turning the conflict into a bloody stalemate.',
        image: '/images/aqa_cold_war/l05_b4_korean_war_refugees_1951.jpg',
        image_alt: 'Long column of Korean civilian refugees trudging through deep snow carrying belongings in January 1951',
        caption:
          'Korean civilian refugees fleeing south through bitter winter snow in January 1951 as armies fought back and forth across the peninsula (US Army / Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'KOREAN WAR ESCALATION (1950–1951)',
          steps: [
            { label: 'Jun–Sep 1950', sub1: 'North invades', sub2: 'UN retakes Seoul' },
            { label: 'Oct 1950', sub1: 'MacArthur nears', sub2: 'China Yalu border' },
            { label: 'Nov 1950–51', sub1: '300k Chinese troops', sub2: 'Stalemate at 38°' },
          ],
        },
        vss_stat: 'Oct 1950 • 300,000 Chinese Troops Enter',
        vss_html:
          'Fearing invasion near the Yalu River, <strong>Chinese entry</strong> threw UN troops back into brutal trench warfare near the 38th Parallel.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Victory tempted Truman and MacArthur into changing goals from containment to rolling back communism entirely. Ignoring blunt Chinese warnings, UN armies crossed the 38th Parallel in October 1950 and marched north toward the Yalu River—China’s border. Convinced American bombers would strike Manchuria next, Mao ordered massive <strong>Chinese entry</strong> into the conflict.',
          '<span class="para-ref">[4.2]</span> Surging across frozen mountains in October–November 1950, over 300,000 Chinese soldiers drove stunned UN troops back south in freezing blizzards. When MacArthur publicly demanded bombing China and even using atomic weapons, Truman sacked him in April 1951 to prevent a Third World War. Millions of Korean civilians fled ruined towns as trenches locked along the 38th Parallel.',
        ],
      },
      {
        stage: 5,
        date: 'Jul 1953',
        title: 'The 1953 Armistice & Global Impact',
        tag: '🕊️ PANMUNJOM ARMISTICE',
        actor: 'Eisenhower, Post-Stalin Moscow & Both Koreas',
        trigger: 'Stalemate, Stalin’s death, and Eisenhower’s pressure produced the July 1953 armistice.',
        desc: 'Korean War • 1950–1953 • armistice • containment costs • NSC-68',
        connective: 'Saved South Korea at colossal human cost while militarising US Cold War budgets worldwide.',
        question: 'What did the Korean War (1950–1953) achieve and cost by the July 1953 armistice?',
        level_4:
          'Signed at Panmunjom in July 1953 after Stalin’s death and Eisenhower’s presidency, the armistice left Korea divided near the 38th Parallel after over three million deaths—proving UN containment worked, yet tripling US defence spending.',
        image: '/images/aqa_cold_war/l05_b5_panmunjom_armistice_1953.jpg',
        image_alt: 'Page of the 27 July 1953 Korean Armistice Agreement signed by Kim Il-sung, Peng Dehuai, and General Mark W. Clark',
        caption:
          'Final signature page of the 27 July 1953 Korean Armistice Agreement signed at Panmunjom by North Korean, Chinese, and UN commanders (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '27 Jul 1953 • 3m+ Dead & Korea Still Split',
        vss_html:
          'The July 1953 <strong>armistice</strong> ended the <strong>Korean War (1950–1953)</strong> along the 38th Parallel after massive human loss and global US rearmament.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> For two gruelling years, peace talks dragged on at Panmunjom while artillery duels killed tens of thousands over barren hills. Only after Stalin died in March 1953 and new US President Dwight D. Eisenhower hinted at nuclear escalation did Beijing and Moscow press Pyongyang to compromise. On 27 July 1953, commanders signed a formal <strong>armistice</strong>.',
          '<span class="para-ref">[5.2]</span> The <strong>Korean War (1950–1953)</strong> changed the Cold War permanently. Over three million Koreans, Chinese, and UN soldiers (mostly Korean civilians) died, yet the border stayed almost exactly at the 38th Parallel. Washington proved it would fight communism with armies in Asia—tripling military budgets under directive NSC-68 and forging new Pacific alliances.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Mao Zedong Proclaiming the People’s Republic of China (1 October 1949)',
        type: 'text',
        quote:
          'Our nation will never again be an insulted nation. We have stood up! The Chinese people, comprising one quarter of humanity, have overturned imperialism and feudalism and established our independent democratic state.',
        provenance: 'Adapted from Chairman Mao Zedong’s proclamation address in Beijing, autumn 1949.',
        question_badge: 'Revolutionary Shift',
        question: 'Why did Mao’s words in Source A transform Cold War anxieties in Washington?',
        model_answer:
          'Source A captures Mao declaring that a quarter of humanity had thrown off Western influence, convincing Washington that communism was no longer confined to Europe and now threatened all of Asia.',
        context:
          'Many American politicians fiercely attacked Truman for "losing China", creating intense pressure on Washington not to lose South Korea eight months later.',
        discussion_prompt:
          'Why did Mao frame China’s revolution as throwing off foreign "insult" just as much as winning a class war?',
      },
      {
        letter: 'B',
        title: 'Article 1 of the Sino-Soviet Treaty of Friendship (14 February 1950)',
        type: 'text',
        quote:
          'In the event of either the Soviet Union or the People’s Republic of China being attacked by Japan or any state allied with Japan, and thus being involved in a state of war, the other Contracting Party shall immediately render military and other assistance by all means at its disposal.',
        provenance: 'Adapted from the Sino-Soviet Treaty of Friendship, Alliance and Mutual Assistance signed in Moscow, 14 February 1950.',
        question_badge: 'Alliance & Deterrence',
        question: 'What does Source B reveal about why Washington viewed China and the USSR as a united threat in 1950?',
        model_answer:
          'Source B binds Moscow and Beijing to immediate mutual military support against any US-backed enemy in Asia, making Western planners fear a single Moscow-directed communist empire stretching from Berlin to Shanghai.',
        context:
          'In reality, Stalin negotiated coldly with Mao in Moscow, keeping Soviet interests firmly ahead of Chinese pride—planting seeds of future Sino-Soviet rivalry.',
        discussion_prompt:
          'Why was "any state allied with Japan" a clear diplomatic reference to the United States in 1950?',
      },
      {
        letter: 'C',
        title: 'General Douglas MacArthur Observing the Inchon Landings (September 1950)',
        type: 'image',
        image: '/images/aqa_cold_war/l05_s1_macarthur_inchon_1950.jpg',
        image_alt: 'General Douglas MacArthur seated on a warship bridge scanning the Korean coast through binoculars with staff officers in September 1950',
        caption: 'General Douglas MacArthur (seated, with binoculars) commanding the September 1950 Inchon operation aboard USS Mount McKinley (US Navy / Public Domain).',
        provenance: 'Official US Navy photograph taken aboard USS Mount McKinley off Inchon, South Korea, September 1950.',
        question_badge: 'AQA Visual & Leadership',
        question: 'How useful is Source C to a historian studying leadership and strategy during the Korean War?',
        model_answer:
          'Source C highlights General MacArthur personally directing the bold amphibious Inchon strike that reversed North Korea’s June 1950 advance, though an official US Navy publicity shot hides the bitter clash with Truman that led to MacArthur’s dismissal after Chinese entry.',
        context:
          'MacArthur’s gamble at Inchon succeeded brilliantly, yet his overconfidence marching toward China’s border triggered disastrous winter defeat.',
        discussion_prompt:
          'Why did Truman sack MacArthur in April 1951 despite his fame as the hero of Inchon?',
      },
      {
        letter: 'D',
        title: 'Front Page of National Security Council Directive NSC-68 (April 1950)',
        type: 'image',
        image: '/images/aqa_cold_war/l05_s2_nsc_68_frontpage_1950.jpg',
        image_alt: 'Declassified title page of Top Secret United States National Security Council report NSC-68 dated 14 April 1950',
        caption: 'Declassified cover of NSC-68 (14 April 1950), the secret US strategy paper calling for massive global military expansion (NARA / Public Domain).',
        provenance: 'Declassified US Executive Record: NSC-68 report presented to President Truman, 14 April 1950.',
        question_badge: 'Global Militarisation',
        question: 'How did the Korean War change the impact of the document shown in Source D?',
        model_answer:
          'Written two months before the Korean War, NSC-68 argued for tripling US defence budgets to contain communism globally; North Korea’s June 1950 attack gave Truman the urgent crisis needed to put NSC-68 into full action.',
        context:
          'Before Korea, US lawmakers resisted expensive peacetime armies; by 1951, American military spending had jumped from $13 billion to over $50 billion a year.',
        discussion_prompt:
          'Would US containment have become heavily militarised worldwide without the Korean War?',
      },
      {
        letter: 'E',
        title: 'Korean Civilian Survivor Account of the Winter Retreat (January 1951)',
        type: 'text',
        quote:
          'We walked south on frozen roads with our children strapped to our backs while artillery shells flashed behind the hills. Every town between Seoul and the river had been bombed twice—once going north, once coming back south.',
        provenance: 'Adapted from a South Korean civilian refugee testimony recorded by UN relief workers, winter 1951.',
        question_badge: 'Human Cost & Impact',
        question: 'What does Source E reveal about the reality of the Korean War omitted from official superpower treaties?',
        model_answer:
          'Source E exposes the catastrophic human suffering of ordinary Korean families caught between advancing and retreating superpower-backed armies, reminding historians that "proxy" wars destroyed civilian lives.',
        context:
          'Roughly two million Korean civilians died or were wounded between 1950 and 1953, with Seoul changing hands four times in twelve months.',
        discussion_prompt:
          'Why is it vital for historians studying Cold War "containment" in Asia to read ordinary civilian testimonies alongside diplomat treaties?',
      },
    ],
    vocab: [
      { term: 'People’s Republic of China', definition: 'The communist state proclaimed by Mao Zedong in Beijing on 1 October 1949 after winning the Chinese Civil War.' },
      { term: 'Sino-Soviet Treaty', definition: 'The February 1950 alliance between Mao Zedong and Stalin promising mutual military defence and Soviet loans.' },
      { term: '38th Parallel', definition: 'The line of latitude dividing Soviet-backed North Korea and US-backed South Korea from 1945 and again in 1953.' },
      { term: 'UN intervention', definition: 'The United Nations military coalition—led by the USA—sent in 1950 to repel North Korea’s invasion while the USSR boycotted the Council.' },
      { term: 'Inchon landings', definition: 'General MacArthur’s daring September 1950 amphibious counter-attack behind North Korean lines that recaptured Seoul.' },
      { term: 'Yalu River', definition: 'The frontier river dividing North Korea and China, whose crossing threat triggered massive Chinese entry in October 1950.' },
      { term: 'Armistice', definition: 'The formal ceasefire signed at Panmunjom on 27 July 1953 ending fighting in the Korean War without a final peace treaty.' },
      { term: 'NSC-68', definition: 'The April 1950 US policy blueprint advocating massive rearmament to contain communism worldwide, implemented during Korea.' },
    ],
    vocab_cloze_text:
      'In October 1949, Mao Zedong proclaimed the [People’s Republic of China], then signed the 1950 [Sino-Soviet Treaty] with Stalin. Months later, North Korean troops crossed the [38th Parallel], prompting [UN intervention] led by US forces. After MacArthur’s [Inchon landings] pushed toward China’s [Yalu River] border, Chinese armies forced a bloody stalemate until the July 1953 [Armistice], while [NSC-68] tripled US global military spending.',
    do_now: [
      { stage: 1, question: 'What Western currency reform in June 1948 sparked Stalin’s Berlin Blockade?', answer: 'The Deutschmark', explanation: 'Britain, France, and the USA introduced the Deutschmark in their merged zones.' },
      { stage: 1, question: 'How did the Western Allies keep West Berlin supplied for 324 days without fighting Soviet troops?', answer: 'The Allied Berlin Airlift', explanation: 'US and RAF planes flew 2.3 million tons of coal and food along legal air corridors.' },
      { stage: 2, question: 'What were the official names of West Germany and East Germany created in 1949?', answer: 'The FRG and the GDR', explanation: 'The democratic FRG formed in May 1949 and the communist GDR in October 1949.' },
      { stage: 2, question: 'Which collective Western military alliance was founded in April 1949?', answer: 'NATO', explanation: 'Twelve Western states pledged in Article 5 that an attack on one meant an attack on all.' },
      { stage: 3, question: 'Which US policy pledged $400 million to Greece and Turkey in March 1947 to contain communism?', answer: 'The Truman Doctrine', explanation: 'Truman committed America to backing free peoples resisting communist pressure.' },
      { stage: 3, question: 'What 1947 US economic programme spent over $13 billion rebuilding Western Europe?', answer: 'The Marshall Plan', explanation: 'Marshall Aid cut poverty and reduced communist voting strength in Western Europe.' },
      { stage: 4, question: 'Which two Soviet bodies were created in 1947 and 1949 to tighten political and economic control?', answer: 'Cominform and Comecon', explanation: 'Cominform policed loyalty in 1947; Comecon bound Eastern trade to Moscow in 1949.' },
      { stage: 4, question: 'Which event in August 1949 ended America’s nuclear monopoly?', answer: 'The USSR tested its first atomic bomb', explanation: 'Soviet nuclear capability transformed global superpower strategy.' },
      { stage: 5, question: 'Which Balkan communist leader split with Stalin in June 1948?', answer: 'Marshal Josip Broz Tito', explanation: 'Tito pursued independent communism in Yugoslavia outside Soviet control.' },
      { stage: 5, question: 'Which country suffered Eastern Europe’s last communist takeover in February 1948?', answer: 'Czechoslovakia', explanation: 'The Prague coup convinced US lawmakers to pass Marshall Aid rapidly.' },
    ],
    quiz: [
      { stage: 1, q: 'When did Mao Zedong proclaim the communist People’s Republic of China?', options: ['1 October 1949', '25 June 1950', '27 July 1953', '7 May 1954'], a: '1 October 1949', explanation: 'Mao declared the PRC in Beijing after winning the Chinese Civil War.' },
      { stage: 1, q: 'Where did Mao’s defeated Nationalist rivals under Chiang Kai-shek flee in 1949?', options: ['Taiwan', 'Japan', 'North Korea', 'Vietnam'], a: 'Taiwan', explanation: 'The US-backed Nationalists retreated to the island of Taiwan.' },
      { stage: 1, q: 'What did the February 1950 Sino-Soviet Treaty agree between Mao and Stalin?', options: ['Mutual military defence and Soviet industrial loans', 'Handing Manchuria to Japan', 'Ending communism in Asia', 'Joining NATO together'], a: 'Mutual military defence and Soviet industrial loans', explanation: 'Mao and Stalin promised mutual military assistance despite private suspicions.' },
      { stage: 1, q: 'Why did Mao’s 1949 victory hit President Truman politically inside America?', options: ['Critics accused Truman of "losing China" to communism', 'America had funded Mao’s army', 'Truman wanted China to rule California', 'Congress abolished the US Army'], a: 'Critics accused Truman of "losing China" to communism', explanation: 'Political pressure mounted on Truman to stop any further communist gains in Asia.' },
      { stage: 2, q: 'Along which line of latitude was Korea divided in 1945?', options: ['The 38th Parallel', 'The 17th Parallel', 'The Equator', 'The Iron Curtain'], a: 'The 38th Parallel', explanation: 'Soviet troops occupied north of the 38th Parallel and US troops occupied the south.' },
      { stage: 2, q: 'Who led communist North Korea when it invaded the South in 1950?', options: ['Kim Il-sung', 'Syngman Rhee', 'Ho Chi Minh', 'Mao Zedong'], a: 'Kim Il-sung', explanation: 'Kim Il-sung ruled the Soviet-backed Democratic People’s Republic of Korea.' },
      { stage: 2, q: 'Who led US-backed South Korea in 1950?', options: ['Syngman Rhee', 'Kim Il-sung', 'Douglas MacArthur', 'Chiang Kai-shek'], a: 'Syngman Rhee', explanation: 'Anti-communist ruler Syngman Rhee governed South Korea from Seoul.' },
      { stage: 2, q: 'Why did Kim Il-sung believe America would not defend South Korea in June 1950?', options: ['US Secretary Acheson omitted Korea from America’s Pacific defence perimeter', 'Truman signed a treaty with Pyongyang', 'America had no ships in the Pacific', 'Britain owned South Korea'], a: 'US Secretary Acheson omitted Korea from America’s Pacific defence perimeter', explanation: 'Acheson’s January 1950 speech led Kim and Stalin to gamble America would not intervene.' },
      { stage: 3, q: 'Why could the Soviet Union not veto UN military intervention in June 1950?', options: ['Moscow was boycotting the UN Security Council over China’s seat', 'The USSR was not a member of the UN', 'Stalin supported UN troops attacking North Korea', 'The veto did not exist in 1950'], a: 'Moscow was boycotting the UN Security Council over China’s seat', explanation: 'Because the USSR walked out in protest over Taiwan holding China’s UN seat, it missed the vote.' },
      { stage: 3, q: 'Who commanded the UN coalition forces during the Korean War until April 1951?', options: ['General Douglas MacArthur', 'General Dwight Eisenhower', 'Admiral Vasili Arkhipov', 'General George Marshall'], a: 'General Douglas MacArthur', explanation: 'MacArthur led the September 1950 Inchon landings before clashing with Truman.' },
      { stage: 3, q: 'How did the September 1950 Inchon landings change the Korean War?', options: ['UN forces cut behind North Korean lines and recaptured Seoul', 'North Korea captured Tokyo', 'China immediately surrendered to Taiwan', 'Soviet submarines sank the US Pacific fleet'], a: 'UN forces cut behind North Korean lines and recaptured Seoul', explanation: 'MacArthur’s surprise amphibious landing turned near-defeat into a swift UN advance.' },
      { stage: 3, q: 'Which superpower supplied the vast majority of UN troops, aircraft, and money in Korea?', options: ['The United States', 'France', 'Poland', 'Yugoslavia'], a: 'The United States', explanation: 'Sixteen nations sent troops, though American forces made up the bulk of UN combat power.' },
      { stage: 4, q: 'Why did China enter the Korean War in October 1950?', options: ['UN forces neared China’s Yalu River border, threatening invasion', 'Truman invited Mao to occupy Seoul', 'North Korea attacked Beijing', 'Japan invaded Hong Kong'], a: 'UN forces neared China’s Yalu River border, threatening invasion', explanation: 'Mao feared US-backed forces on China’s border would threaten Manchuria and China’s revolution.' },
      { stage: 4, q: 'Roughly how many Chinese "Volunteers" surged across the Yalu River in autumn 1950?', options: ['Over 300,000 troops', 'Around 5,000 troops', 'Twenty million sailors', 'Just 2,000 advisers'], a: 'Over 300,000 troops', explanation: 'Massive Chinese attacks drove UN armies back south across the 38th Parallel.' },
      { stage: 4, q: 'Why did President Truman sack General MacArthur in April 1951?', options: ['MacArthur publicly demanded bombing China and risking nuclear World War III', 'MacArthur lost the Inchon landing', 'MacArthur secretly supported Mao', 'MacArthur retired peacefully'], a: 'MacArthur publicly demanded bombing China and risking nuclear World War III', explanation: 'Truman insisted on limited containment rather than an all-out nuclear war with China and the USSR.' },
      { stage: 4, q: 'What kind of fighting characterised Korea from mid-1951 to July 1953?', options: ['Bloody trench stalemate near the 38th Parallel', 'Swift nuclear conquest of Beijing', 'Peaceful open borders', 'Naval battles in the Atlantic'], a: 'Bloody trench stalemate near the 38th Parallel', explanation: 'Armies dug into freezing hills around the 38th Parallel for two years of attrition.' },
      { stage: 5, q: 'Where and when was the Korean War armistice signed?', options: ['Panmunjom on 27 July 1953', 'Geneva on 21 July 1954', 'Yalta on 11 February 1945', 'Moscow on 26 May 1972'], a: 'Panmunjom on 27 July 1953', explanation: 'The July 1953 Panmunjom armistice halted fighting without signing a permanent peace treaty.' },
      { stage: 5, q: 'Which two 1953 leadership changes helped break the Panmunjom peace deadlock?', options: ['Stalin’s death and Dwight Eisenhower becoming US President', 'Churchill’s resignation and Kennedy’s election', 'Tito’s split and Dubček’s reforms', 'Nixon’s visit to Beijing'], a: 'Stalin’s death and Dwight Eisenhower becoming US President', explanation: 'Post-Stalin Soviet leaders wanted tension eased while Eisenhower warned of nuclear escalation.' },
      { stage: 5, q: 'Roughly how many people died across Korea during the 1950–1953 war?', options: ['Over 3 million people (mostly Korean civilians)', 'Around 50,000 people', 'Fewer than 10,000 soldiers', 'Over 50 million people'], a: 'Over 3 million people (mostly Korean civilians)', explanation: 'Devastating bombing and crossfire killed millions of Korean civilians alongside soldiers.' },
      { stage: 5, q: 'How did the Korean War transform wider US Cold War strategy?', options: ['It triggered massive global rearmament under NSC-68 and Asian alliances', 'It ended US involvement in Asia forever', 'It dissolved NATO', 'It caused America to cut its military budget'], a: 'It triggered massive global rearmament under NSC-68 and Asian alliances', explanation: 'Korea proved containment now meant fighting limited hot wars and tripling defence budgets.' },
    ],
    exam_practice: {
      q3: {
        question: 'Write an account of how events in Korea between 1950 and 1953 became a major international Cold War crisis. [8 marks]',
        tier_l1: 'North Korea invaded South Korea in 1950. America and the UN sent soldiers and pushed them back at Inchon. Then China joined in to help North Korea until they signed an armistice in 1953.',
        tier_l2: 'The Korean conflict escalated through three main stages. First, after North Korea invaded across the 38th Parallel in June 1950, the Soviet UN boycott let Truman win UN intervention and launch the September 1950 Inchon landings. Second, when General MacArthur pushed toward China’s Yalu River border, Mao ordered massive Chinese entry in October 1950, turning a local conflict into direct US-Chinese warfare. Finally, MacArthur’s calls to bomb China risked World War Three before Truman fired him and a 1953 armistice froze Korea divided.',
        tier_l4:
          '<p>Events in Korea between 1950 and 1953 escalated from a divided peninsula into a global Cold War crisis through three linked turning points. First, following Mao Zedong’s 1949 Communist Revolution in China and the February 1950 Sino-Soviet Treaty, Stalin armed North Korean leader Kim Il-sung to invade South Korea on 25 June 1950. Because the USSR was boycotting the UN Security Council over China’s seat, President Truman won UN intervention. General MacArthur’s daring September 1950 Inchon landings shattered North Korean lines and recaptured Seoul, proving the USA would fight communism in Asia.</p><p>Second, the crisis widened dangerously when UN forces crossed the 38th Parallel to unify Korea by force. As UN troops approached China’s Yalu River frontier in October 1950, Mao feared an American-backed invasion and ordered over 300,000 Chinese soldiers into combat. Chinese entry drove UN forces back south in bitter winter fighting and brought American and Chinese troops into direct bloody warfare.</p><p>Finally, nuclear danger peaked when MacArthur publicly demanded bombing China—prompting Truman to sack him in April 1951 to contain the war below a global conflict with the USSR. Only after Stalin died in 1953 and Eisenhower warned of escalation did the July 1953 Panmunjom armistice restore the 38th Parallel border after three million deaths, tripling US military budgets under NSC-68.</p>',
      },
      q4: {
        question: '"Mao Zedong’s 1949 Communist Revolution in China was the main reason Cold War tension spread into Asia between 1949 and 1953." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree because when Mao won in China in 1949 and signed a treaty with Stalin in 1950, America panicked. However, Kim Il-sung invading South Korea and Truman sending UN troops also made tension spread in Asia.',
        tier_l2: 'Mao’s 1949 Communist Revolution was a huge cause because 500 million people became communist and the 1950 Sino-Soviet Treaty united China and Russia, making America determined to contain Asia. Furthermore, Chinese entry into Korea in October 1950 escalated the war massively. However, North Korea’s June 1950 invasion under Kim Il-sung—backed by Stalin—actually started the Korean War, and US containment policies like NSC-68 ensured American troops intervened. Overall, Mao’s victory transformed the regional balance, though Korean ambitions and US intervention turned fear into war.',
        tier_l4:
          '<p>Mao Zedong’s October 1949 Communist Revolution in China was undeniably a seismic driver of Cold War tension across Asia. By driving Chiang Kai-shek’s US-backed Nationalists to Taiwan, Mao brought a quarter of humanity into the communist camp just weeks after the USSR tested its first atomic bomb. When Mao and Stalin signed the February 1950 Sino-Soviet Treaty of mutual defence, Washington felt confronted by a monolithic communist bloc stretching from central Europe to the Pacific. Fiercely criticised at home for "losing China", Truman became far less willing to tolerate any further communist expansion in Asia—and when UN troops threatened China’s Yalu River frontier in October 1950, Mao’s decision to launch Chinese entry turned Korea into a ferocious superpower-backed war.</p><p>Nevertheless, Mao’s revolution did not automatically cause war on its own; superpower and Korean decisions in 1950 pulled the trigger. North Korean leader Kim Il-sung desperately pressed Stalin for weapons and permission to reunite Korea by force, exploiting Secretary Acheson’s omission of South Korea from America’s Pacific defence perimeter. Stalin’s reluctant approval of Soviet tanks and advisers made the June 1950 North Korean invasion possible, while Moscow’s UN Security Council boycott handed Truman the legal path for UN intervention.</p><p>Equally decisive was America’s rapid shift toward global military containment. Even before June 1950, Truman’s advisers drafted NSC-68 calling for massive rearmament to resist communism everywhere. By turning North Korea’s attack into a test of UN credibility and approving General MacArthur’s advance past the 38th Parallel after Inchon, Washington expanded a civil war into an international crisis that only ended with the July 1953 Panmunjom armistice.</p><p>Crucially, these forces interacted: Mao’s 1949 victory gave Kim Il-sung and Stalin confidence to gamble in Korea while simultaneously persuading Truman that America could not afford a second Asian defeat.</p><p>Overall, while Korean ambitions and US containment ignited the actual fighting in June 1950, Mao’s 1949 revolution and the 1950 Sino-Soviet Treaty were the deeper structural turning points that globalised the Cold War beyond Europe and forced America to commit permanently to defending East Asia.</p>',
      },
    },
    four_corners: {
      prompt: 'What was the biggest turning point in the Asian Cold War between 1949 and 1953?',
      corners: [
        { label: 'Mao’s 1949 Victory', summary: 'Turned a quarter of humanity communist and rattled Washington.' },
        { label: 'UN Inchon Strike', summary: 'Proved UN and US troops would fight to contain Asia.' },
        { label: 'Chinese Entry (Oct 50)', summary: 'Prevented UN victory and forced three years of deadlock.' },
        { label: 'NSC-68 Rearmament', summary: 'Tripled US defence spending worldwide after 1950.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 6 (KT 2.2): French Indochina, Dien Bien Phu, Vietcong & US Involvement
  // ==========================================================================
  {
    id: 'lesson_2_2',
    num: '06',
    ktNum: 2,
    prefix: 'KT 2.2',
    thematic_strand: 'The Cold War Globalises in Asia',
    title: 'KT 2.2: Cold War in Asia (II): French Defeat in Indochina, the Vietcong & Growing US Involvement in Vietnam',
    enquiry: 'Why did France’s 1954 defeat at Dien Bien Phu draw the United States deeper into Vietnam?',
    datesBadge: '1945–1963',
    topicLabel: 'Part 2 (KT2): The development of the Cold War, 1949–1960',
    specification_anchor:
      '2.2 The Cold War in Asia: French Indochina and early Vietnam: French defeat at Dien Bien Phu (1954) and the Geneva Accords dividing Vietnam; Rise of the Vietcong and growing US involvement in Vietnam under Eisenhower and Kennedy.',
    learning_objective:
      'Explain how French defeat at Dien Bien Phu (1954) and the Geneva Accords divided Vietnam, and why the rise of the Vietcong led to growing US involvement under Eisenhower and Kennedy.',
    banner_image: '/images/aqa_cold_war/l06_banner_dien_bien_phu_1954.jpg',
    banner_caption:
      'French Union prisoners marching out of Dien Bien Phu under Viet Minh guard after France’s decisive May 1954 defeat in Indochina (Public Domain).',
    bridges: ['Domino Theory & France', 'Dien Bien Phu & Geneva', 'Diem & Rise of Vietcong', 'Eisenhower to Kennedy', 'Escalation Trap'],
    stages: [
      {
        stage: 1,
        date: '1945–1954',
        title: 'French Indochina & Domino Theory',
        tag: '🁢 DOMINO THEORY',
        actor: 'Ho Chi Minh, France & Eisenhower',
        trigger: 'America funded France’s colonial war in Indochina out of Domino Theory fear.',
        desc: 'French Indochina • Ho Chi Minh • Viet Minh • Domino Theory',
        connective: 'Turned a colonial independence struggle into a frontline Cold War battle.',
        question: 'Why did the United States fund France’s war in Indochina by 1954?',
        level_4:
          'Although Ho Chi Minh’s Viet Minh fought French colonial rule for Vietnamese independence, Mao’s 1949 victory and the Korean War convinced Washington of the Domino Theory—leading Eisenhower to pay nearly 80 per cent of France’s war costs by 1954.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Why Washington Cared About Vietnam',
          title: 'How Anticolonial Revolt Became a Cold War Domino Test',
          default_index: 0,
          caption: 'Step through how Ho Chi Minh’s independence struggle got tangled into US Cold War containment.',
          steps: [
            {
              tab_label: '1. French Empire & Ho Chi Minh',
              date: '1945–46',
              badge: 'Colonial War',
              color: '#b45309',
              title: 'Ho Chi Minh Declared Independence in 1945',
              prose: 'After Japan’s 1945 defeat, nationalist and communist leader Ho Chi Minh declared Vietnam independent, yet France tried to reconquer its Indochina colony.',
              so_what: 'Ho’s Viet Minh guerrillas fought an eight-year war against French occupation.',
            },
            {
              tab_label: '2. China 1949 & Korea 1950',
              date: '1949–50',
              badge: 'Mao Aids Viet Minh',
              color: '#b91c1c',
              title: 'Communist China Supplied the Viet Minh',
              prose: 'Once Mao won China in 1949, Chinese artillery and rifles crossed the border to arm Ho Chi Minh, turning France’s colonial fight into a Cold War front.',
              so_what: 'Washington stopped seeing Ho as a nationalist and saw only communist expansion.',
            },
            {
              tab_label: '3. Eisenhower’s Dominoes',
              date: '1953–54',
              badge: '80% US Funding',
              color: '#1d4ed8',
              title: 'The "Falling Domino" Principle',
              prose: 'President Dwight Eisenhower warned in 1954 that if Vietnam fell to communism, Laos, Cambodia, Thailand, and Malaya would topple like a row of dominoes.',
              so_what: 'America paid almost 80% of France’s war bills before Dien Bien Phu fell.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'THE DOMINO THEORY LOGIC',
          steps: [
            { label: 'China 1949', sub1: 'Mao backs', sub2: 'Ho’s Viet Minh' },
            { label: 'Domino Fear', sub1: 'If Vietnam falls', sub2: 'SE Asia topples' },
            { label: 'US Funding', sub1: '80% of France’s', sub2: 'Indochina war bill' },
          ],
        },
        vss_stat: '1954 • US Paid 80% of French War Costs',
        vss_html:
          'Fearing the <strong>Domino Theory</strong> after China fell, President <strong>Eisenhower</strong> funded 80% of France’s war against Ho Chi Minh.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Before 1945, France ruled Vietnam, Laos, and Cambodia as French Indochina. When Japan surrendered in 1945, charismatic communist and nationalist leader Ho Chi Minh declared Vietnam’s independence. Refusing to surrender empire, France sent troops back, sparking an exhausting guerrilla war against Ho’s Viet Minh movement.',
          '<span class="para-ref">[1.2]</span> Initially reluctant to back colonialism, Washington reversed course after Mao’s 1949 revolution and Korea. Because Communist China now armed the Viet Minh, President Dwight D. <strong>Eisenhower</strong> warned of the "Domino Theory"—arguing that if Vietnam fell, neighbouring nations would topple like dominoes. By 1954, America was paying nearly eighty per cent of France’s war bill.',
        ],
      },
      {
        stage: 2,
        date: 'May–Jul 1954',
        title: 'Dien Bien Phu & the 1954 Geneva Accords',
        tag: '📜 DIEN BIEN PHU & GENEVA',
        actor: 'General Võ Nguyên Giáp & Geneva Powers',
        trigger: 'French defeat at Dien Bien Phu (1954) forced the Geneva Accords dividing Vietnam.',
        desc: 'French defeat • Dien Bien Phu (1954) • Geneva Accords • dividing Vietnam',
        connective: 'Ended French rule while leaving Vietnam split temporarily at the 17th Parallel.',
        question: 'How did France’s defeat at Dien Bien Phu lead to the 1954 Geneva Accords?',
        level_4:
          'After Viet Minh General Võ Nguyên Giáp hauled heavy artillery onto jungle ridges to crush France at Dien Bien Phu in May 1954, the July 1954 Geneva Accords ended French Indochina by temporarily dividing Vietnam at the 17th Parallel.',
        image: '/images/aqa_cold_war/l06_b2_geneva_conference_1954.jpg',
        image_alt: 'Diplomats seated around the square table at the 1954 Geneva Conference on Indochina and Korea',
        caption:
          'International delegates at the 1954 Geneva Conference, where France’s surrender at Dien Bien Phu forced the partition of Vietnam (Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'May–Jul 1954 • Split at 17th Parallel',
        vss_html:
          '<strong>French defeat at Dien Bien Phu (1954)</strong> produced the <strong>Geneva Accords dividing Vietnam</strong> temporarily at the 17th Parallel.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> In spring <strong>1954</strong>, France’s military gamble collapsed inside a remote jungle valley called <strong>Dien Bien Phu</strong>. Disassembling cannons and hauling them up sheer cliffs by bicycle and rope, Viet Minh General Võ Nguyên Giáp pounded the trapped French garrison for fifty-six days. On 7 May 1954, ten thousand French troops surrendered in a humiliating <strong>French defeat</strong>.',
          '<span class="para-ref">[2.2]</span> Peace talks opened immediately in Switzerland. In July 1954, the <strong>Geneva Accords</strong> ended French rule across Indochina—granting independence to Laos and Cambodia while <strong>dividing Vietnam</strong> temporarily along the 17th Parallel. Ho Chi Minh’s communists governed the North, anti-communists held the South, and nationwide reunification elections were promised for July 1956.',
        ],
      },
      {
        stage: 3,
        date: '1955–1960',
        title: 'Diem’s Dictatorship & Rise of the Vietcong',
        tag: '🌿 RISE OF THE VIETCONG',
        actor: 'Ngo Dinh Diem & National Liberation Front',
        trigger: 'South Vietnamese leader Diem cancelled 1956 elections, sparking the Vietcong.',
        desc: 'Ngo Dinh Diem • cancelled elections • Vietcong • Ho Chi Minh Trail',
        connective: 'Backed an unpopular Southern ruler while driving ordinary villagers toward communist guerrillas.',
        question: 'Why did the Vietcong insurgency grow inside South Vietnam after 1955?',
        level_4:
          'Backed by Eisenhower, South Vietnam’s corrupt Catholic ruler Ngo Dinh Diem cancelled the 1956 reunification elections and persecuted Buddhist peasants—driving southern opponents and northern fighters to form the Vietcong guerrilla army.',
        image: '/images/aqa_cold_war/l06_b3_us_advisers_vietnam_1962.jpg',
        image_alt: 'President John F. Kennedy meeting US Ambassador Henry Cabot Lodge and Vietnam advisers in the White House',
        caption:
          'President John F. Kennedy conferring with Ambassador Henry Cabot Lodge on escalating crises inside South Vietnam (White House / Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1956–1960 • Diem & NLF Vietcong',
        vss_html:
          'As Washington backed corrupt ruler Diem and blocked 1956 polls, southern rebels formed the <strong>Vietcong</strong> backed by North Vietnam.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Those promised 1956 elections never took place. Knowing popular war hero Ho Chi Minh would win overwhelmingly, President <strong>Eisenhower</strong> backed South Vietnam’s fiercely anti-communist ruler, Ngo Dinh Diem, in cancelling the vote. Yet Diem soon became Washington’s nightmare: a corrupt authoritarian from a wealthy Catholic minority ruling a mainly Buddhist peasant country.',
          '<span class="para-ref">[3.2]</span> Diem jailed political critics, reversed land reforms, and forced peasants into fortified "Strategic Hamlets". In December 1960, southern communists and nationalists united as the National Liberation Front—mocked by Diem as the <strong>Vietcong</strong>. Supplied from the North along the jungle Ho Chi Minh Trail, Vietcong guerrillas assassinated village officials and won growing rural sympathy.',
        ],
      },
      {
        stage: 4,
        date: '1955–1963',
        title: 'Growing US Involvement Under Eisenhower & Kennedy',
        tag: '🚁 ADVISERS ESCALATE',
        actor: 'Eisenhower, Kennedy & US Military Advisers',
        trigger: 'US advisers jumped from ~900 under Eisenhower to over 16,000 under Kennedy.',
        desc: 'growing US involvement in Vietnam • Eisenhower • Kennedy • 16,000 advisers',
        connective: 'Locked America’s global prestige into rescuing a crumbling South Vietnamese regime.',
        question: 'How did US involvement in Vietnam grow under Eisenhower and Kennedy?',
        level_4:
          'Growing US involvement in Vietnam rose from Eisenhower sending billions in aid and ~900 military advisers to Kennedy expanding Green Berets, helicopters, and 16,300 advisers by 1963 before backing Diem’s overthrow.',
        image: '/images/aqa_cold_war/l06_b4_vietnam_huey_landing.jpg',
        image_alt: 'US infantrymen sprinting from a hovering UH-1D Huey helicopter into tall grass during Vietnam combat operations',
        caption:
          'US troops deploying by helicopter into Vietnam’s countryside as American military involvement deepened in the 1960s (US Army / Public Domain).',
        vss_mode: 'photo',
        vss_stat: '900 → 16,300 US Advisers (1960–63)',
        vss_html:
          '<strong>Growing US involvement in Vietnam</strong> escalated from <strong>Eisenhower</strong>’s 900 advisers to over 16,000 under <strong>Kennedy</strong> by 1963.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Step by step, Washington stepped into France’s vacated shoes. <strong>Growing US involvement in Vietnam</strong> began quietly under <strong>Eisenhower</strong>, who poured billions into Saigon’s army and sent roughly nine hundred US military advisers by 1960. Determined to look tough after losing Cuba and Berlin’s Wall crisis, President John F. <strong>Kennedy</strong> raised the stakes dramatically.',
          '<span class="para-ref">[4.2]</span> Between 1961 and 1963, Kennedy sent helicopters, defoliant sprays, Green Beret commandos, and over 16,300 US military "advisers" who soon flew combat missions. When Buddhist monks burned themselves alive protesting Diem’s repression in 1963, Kennedy secretly approved South Vietnamese generals overthrowing Diem—leaving Washington even deeper in charge of Saigon’s survival.',
        ],
      },
      {
        stage: 5,
        date: '1961–1968',
        title: 'Why Guerrilla War Trapped US Power',
        tag: '🕳️ ASYMMETRIC TRAP',
        actor: 'Vietcong Guerrillas & US Forces',
        trigger: 'Vietcong guerrilla tunnels and local support neutralised high-tech American firepower.',
        desc: 'Vietcong guerrilla warfare • tunnels • nationalism • limits of containment',
        connective: 'Exposed how Asian nationalism frustrated superior American wealth and weapons.',
        question: 'Why did growing US military power struggle to defeat the Vietcong?',
        level_4:
          'Fighting a guerrilla war from underground tunnels and blending into villages, the Vietcong treated US troops like France’s earlier colonial occupiers, trapping subsequent presidents in escalating war by 1965–68.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Why Technology Failed Against Guerrillas',
          title: 'How the Vietcong Outlasted Growing US Involvement',
          default_index: 0,
          caption: 'Step through the three contrasts that made Vietnam so hard for Washington to win.',
          steps: [
            {
              tab_label: '1. Guerrilla Tunnels',
              date: 'Tactics',
              badge: 'Hit & Vanish',
              color: '#0f766e',
              title: 'Ambushes, Booby Traps & Underground Networks',
              prose: 'Rather than fighting open set-piece battles like Korea, Vietcong fighters struck patrols unexpectedly and vanished into vast underground tunnel complexes.',
              so_what: 'Superior American helicopters and artillery rarely found fixed targets.',
            },
            {
              tab_label: '2. Hearts & Minds',
              date: 'Politics',
              badge: 'Nationalism',
              color: '#b45309',
              title: 'Foreign Troops Looked Like New Colonialists',
              prose: 'Many Vietnamese peasants saw US-backed rulers in Saigon as corrupt successors to French rule, while Vietcong cadres promised land redistribution.',
              so_what: 'Forced village relocations and bombing often created new Vietcong recruits.',
            },
            {
              tab_label: '3. Escalation Cycle',
              date: '1963–65+',
              badge: 'No Easy Exit',
              color: '#b91c1c',
              title: 'Each Setback Pulled More US Troops In',
              prose: 'After Kennedy’s assassination in 1963, President Johnson faced South Vietnam’s collapse and deployed hundreds of thousands of US combat troops from 1965.',
              so_what: 'America’s Asian containment trap drained domestic unity and Cold War focus.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: 'US ADVANTAGES',
          rightHeader: 'VIETCONG STRENGTHS',
          leftItems: [
            { title: '16,300+ Advisers', sub: 'Helicopters & funds' },
            { title: 'Modern Firepower', sub: 'Total air dominance' },
          ],
          rightItems: [
            { title: 'Guerrilla Tunnels', sub: 'Ambushes & traps' },
            { title: 'Peasant Support', sub: 'Seen fighting invaders' },
          ],
        },
        vss_stat: '1954–1963+ • Guerrillas Trap Containment',
        vss_html:
          'Guerrilla tunnels and rural hostility toward US-backed Saigon locked America into an escalating war against the <strong>Vietcong</strong>.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> By late 1963, Washington had discovered a bitter lesson first learned by France at Dien Bien Phu: wealth and modern weapons could not easily crush determined guerrilla fighters on their home soil. Unlike Korea’s open battlefronts, the <strong>Vietcong</strong> avoided large battles, striking ambushes, laying bamboo punji traps, and vanishing into deep underground tunnel complexes.',
          '<span class="para-ref">[5.2]</span> Worse still, heavy-handed raids and Saigon’s corruption convinced many peasants that Americans were simply replacing French colonialists. What began as Eisenhower’s small advisory mission escalated after Kennedy’s 1963 death into full-scale American combat deployment by 1965—showing how Domino Theory fears pulled the USA into a quagmire.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Ho Chi Minh’s Vietnamese Declaration of Independence (2 September 1945)',
        type: 'text',
        quote:
          'All men are created equal; they are endowed by their Creator with certain inalienable rights: life, liberty, and the pursuit of happiness. Vietnam has the right to be a free and independent country—and in fact it is so already.',
        provenance: 'Adapted from Ho Chi Minh’s independence speech in Hanoi, deliberately quoting the 1776 US Declaration of Independence, 2 September 1945.',
        question_badge: 'Audience & Purpose',
        question: 'Why did communist leader Ho Chi Minh quote the US Declaration of Independence in Source A?',
        model_answer:
          'Ho Chi Minh echoed America’s own founding anti-colonial ideals to persuade Washington in 1945 to support Vietnamese freedom against returning French colonial rule rather than treating him purely as a Soviet agent.',
        context:
          'Despite Ho’s appeal, Cold War fears after Mao’s 1949 victory led Washington to fund France’s colonial army instead.',
        discussion_prompt:
          'How might Cold War history in Asia have differed if Washington had viewed Ho Chi Minh as a Vietnamese Tito in 1945?',
      },
      {
        letter: 'B',
        title: 'President Eisenhower Explains the "Domino Theory" (7 April 1954)',
        type: 'text',
        quote:
          'You have a row of dominoes set up, you knock over the first one, and what will happen to the last one is the certainty that it will go over very quickly. So you could have a beginning of a disintegration across Asia that would have the most profound influences.',
        provenance: 'Adapted from President Dwight D. Eisenhower’s press conference remarks in Washington as Dien Bien Phu faced siege, 7 April 1954.',
        question_badge: 'AQA Source Utility',
        question: 'How useful is Source B to a historian studying why the USA became involved in Vietnam?',
        model_answer:
          'Source B is extremely useful because Eisenhower’s vivid "dominoes" metaphor—spoken while French troops faced defeat at Dien Bien Phu in April 1954—explains why US leaders treated even distant Indochina as vital to blocking communism across Japan and India, though it overlooks Vietnamese hatred of colonial rule.',
        context:
          'Eisenhower refused direct US airstrikes to save Dien Bien Phu without British support, yet his Domino Theory locked America into defending South Vietnam afterwards.',
        discussion_prompt:
          'Why did the Domino Theory persuade Americans after 1949 China and 1950 Korea even though Vietnam had little strategic industry?',
      },
      {
        letter: 'C',
        title: 'Final Declaration of the Geneva Conference on Indochina (21 July 1954)',
        type: 'text',
        quote:
          'The Conference recognises that the military demarcation line along the 17th Parallel is provisional and should not in any way be interpreted as constituting a political or territorial boundary. General free elections by secret ballot shall be held in July 1956.',
        provenance: 'Adapted from Clause 6 and Clause 7 of the Final Declaration of the Geneva Accords, 21 July 1954.',
        question_badge: 'Treaty vs Reality',
        question: 'Why did the terms written in Source C fail to bring lasting peace to Vietnam?',
        model_answer:
          'Although Source C states the 17th Parallel was temporary until July 1956 elections, South Vietnamese ruler Diem—backed by Washington—refused to hold the vote out of fear Ho Chi Minh would win, turning a temporary truce into civil war.',
        context:
          'Neither the United States nor Diem’s South Vietnamese government actually signed the Final Declaration at Geneva.',
        discussion_prompt:
          'Who bore greater responsibility for breaking the 1954 Geneva Accords—North Vietnam or Washington and Diem?',
      },
      {
        letter: 'D',
        title: 'US Army Combat Engineer Entering a Vietcong Tunnel Complex',
        type: 'image',
        image: '/images/aqa_cold_war/l06_s4_vietcong_tunnel.jpg',
        image_alt: 'US soldier crouching to enter a narrow hidden earthen Vietcong tunnel entrance in South Vietnam',
        caption: 'A US combat engineer descending into a hidden Vietcong tunnel network in South Vietnam (US Army / Public Domain).',
        provenance: 'Official US Army photograph documenting Vietcong underground fortifications in South Vietnam.',
        question_badge: 'Guerrilla Warfare Evidence',
        question: 'What does Source D reveal about the challenge facing growing US forces in Vietnam?',
        model_answer:
          'Source D shows a cramped, hidden earthen entrance into Vietcong tunnel networks, proving how guerrilla fighters survived superior US helicopters and bombing by fighting underground and vanishing into the landscape.',
        context:
          'Some Vietcong tunnel complexes stretched for dozens of miles beneath farmland, housing kitchens, hospitals, and ammunition workshops.',
        discussion_prompt:
          'Why did conventional superpower weapons trained for European tank battles struggle against the tactics shown in Source D?',
      },
      {
        letter: 'E',
        title: 'US Combat Medic Treating a Wounded Soldier in Vietnam',
        type: 'image',
        image: '/images/aqa_cold_war/l06_s3_vietnam_medic.jpg',
        image_alt: 'A US combat medic tending to a wounded American infantryman in dense Vietnamese jungle',
        caption: 'An American combat medic treating a wounded soldier during jungle operations in South Vietnam (US Army / Public Domain).',
        provenance: 'Official US Army Signal Corps photograph from jungle operations in South Vietnam.',
        question_badge: 'Human Cost & Limits',
        question: 'What does Source E show about how US involvement in Vietnam had changed by the mid-1960s?',
        model_answer:
          'Source E captures American soldiers bleeding in dense jungle combat rather than merely advising Saigon from offices, showing how Kennedy’s advisory build-up escalated into costly American ground fighting.',
        context:
          'Escalating American casualties and television coverage later eroded support inside the United States, encouraging President Nixon to seek détente.',
        discussion_prompt:
          'How did rising American casualties in Vietnam affect US willingness to negotiate with Moscow and Beijing by 1972?',
      },
    ],
    vocab: [
      { term: 'French Indochina', definition: 'France’s Southeast Asian colonial empire comprising Vietnam, Laos, and Cambodia until France’s defeat in 1954.' },
      { term: 'Viet Minh', definition: 'The Vietnamese nationalist and communist independence movement led by Ho Chi Minh that defeated France.' },
      { term: 'Domino Theory', definition: 'President Eisenhower’s belief that if one country fell to communism, neighbouring nations would rapidly topple next.' },
      { term: 'Dien Bien Phu', definition: 'The remote valley where Viet Minh forces crushed the French army in May 1954, ending French rule in Indochina.' },
      { term: 'Geneva Accords', definition: 'The July 1954 peace agreement dividing Vietnam temporarily at the 17th Parallel pending 1956 reunification elections.' },
      { term: '17th Parallel', definition: 'The temporary Cold War border separating communist North Vietnam from US-backed South Vietnam from 1954.' },
      { term: 'Vietcong', definition: 'The communist-led South Vietnamese guerrilla movement (National Liberation Front) fighting Diem and US involvement.' },
      { term: 'Military advisers', definition: 'US officers, pilots, and special forces sent under Eisenhower and Kennedy—rising to 16,300 by 1963—to train Saigon’s army.' },
    ],
    vocab_cloze_text:
      'Driven by [Domino Theory] fears, America funded France’s war in [French Indochina] against Ho Chi Minh’s [Viet Minh]. After France’s humiliating defeat at [Dien Bien Phu] in May 1954, the [Geneva Accords] split Vietnam along the [17th Parallel]. When Southern ruler Diem cancelled reunification elections, rebels formed the [Vietcong] guerrilla movement—drawing thousands of American [Military advisers] into escalating conflict under Eisenhower and Kennedy.',
    do_now: [
      { stage: 1, question: 'Who proclaimed the communist People’s Republic of China on 1 October 1949?', answer: 'Mao Zedong', explanation: 'Mao’s victory brought 500 million Chinese citizens into the communist camp.' },
      { stage: 1, question: 'What did the February 1950 Sino-Soviet Treaty agree between Beijing and Moscow?', answer: 'Mutual military defence and Soviet loans', explanation: 'Mao and Stalin forged a formal communist alliance in Moscow.' },
      { stage: 2, question: 'Why was the USSR unable to veto UN intervention in Korea in June 1950?', answer: 'The USSR was boycotting the UN Security Council', explanation: 'Moscow walked out to protest Taiwan holding China’s seat.' },
      { stage: 2, question: 'Along which line of latitude did the 1953 Korean armistice leave the peninsula divided?', answer: 'The 38th Parallel', explanation: 'After three million deaths, the border stayed near the 38th Parallel.' },
      { stage: 3, question: 'Which September 1950 amphibious attack turned the tide for UN forces in Korea?', answer: 'The Inchon landings', explanation: 'General MacArthur’s landing cut behind North Korean lines and liberated Seoul.' },
      { stage: 3, question: 'Why did China enter the Korean War in October 1950?', answer: 'UN troops approached China’s Yalu River border', explanation: 'Mao feared an American-backed invasion of Manchuria.' },
      { stage: 4, question: 'Which April 1950 US policy paper urged tripling military budgets to contain communism globally?', answer: 'NSC-68', explanation: 'The Korean War pushed Congress to fund NSC-68’s massive rearmament.' },
      { stage: 4, question: 'Which military alliance did twelve Western states create in April 1949?', answer: 'NATO', explanation: 'NATO pledged collective Article 5 defence against Soviet aggression.' },
      { stage: 5, question: 'How did the 1948–49 Berlin Airlift defeat Stalin without starting war?', answer: 'Western aircraft flew 2.3m tons of supplies along legal air corridors', explanation: 'Stalin dared not shoot unarmed cargo planes down.' },
      { stage: 5, question: 'What did the Truman Doctrine commit the USA to in March 1947?', answer: 'Supporting free nations resisting communist pressure', explanation: 'It began with $400m aid to Greece and Turkey, ending US isolationism.' },
    ],
    quiz: [
      { stage: 1, q: 'Which European country tried to re-establish colonial control over Vietnam after 1945?', options: ['France', 'Britain', 'Germany', 'Spain'], a: 'France', explanation: 'France fought an eight-year war to hold French Indochina.' },
      { stage: 1, q: 'Who led the Vietnamese nationalist and communist Viet Minh movement against France?', options: ['Ho Chi Minh', 'Kim Il-sung', 'Mao Zedong', 'Syngman Rhee'], a: 'Ho Chi Minh', explanation: 'Ho Chi Minh declared independence in 1945 and led the Viet Minh.' },
      { stage: 1, q: 'Roughly what share of France’s Indochina war costs was America paying by 1954?', options: ['Nearly 80 per cent', 'Under 5 per cent', 'Zero dollars', 'Exactly 10 per cent'], a: 'Nearly 80 per cent', explanation: 'Fear of communism led Washington to bankroll nearly 80% of France’s war.' },
      { stage: 1, q: 'What did President Eisenhower warn would happen under his April 1954 "Domino Theory"?', options: ['If Vietnam fell to communism, neighbouring Asian nations would fall next', 'France would invade China', 'The USSR would collapse immediately', 'Korea would unite peacefully'], a: 'If Vietnam fell to communism, neighbouring Asian nations would fall next', explanation: 'Eisenhower feared communism cascading through Laos, Cambodia, Thailand, and beyond.' },
      { stage: 2, q: 'Which decisive battle in May 1954 ended French colonial rule in Indochina?', options: ['Dien Bien Phu', 'Inchon', 'Panmunjom', 'Saigon'], a: 'Dien Bien Phu', explanation: 'General Giáp’s Viet Minh artillery crushed the trapped French garrison at Dien Bien Phu.' },
      { stage: 2, q: 'Which Vietnamese military commander engineered the victory at Dien Bien Phu?', options: ['General Võ Nguyên Giáp', 'Ngo Dinh Diem', 'Chiang Kai-shek', 'Marshal Tito'], a: 'General Võ Nguyên Giáp', explanation: 'Giáp hauled heavy artillery up steep jungle hills to pound French bunkers.' },
      { stage: 2, q: 'What did the July 1954 Geneva Accords agree about Vietnam’s territory?', options: ['Temporary division at the 17th Parallel pending 1956 elections', 'Permanent annexation by China', 'Division at the 38th Parallel', 'Immediate US statehood'], a: 'Temporary division at the 17th Parallel pending 1956 elections', explanation: 'Vietnam split temporarily at the 17th Parallel with reunification polls scheduled for 1956.' },
      { stage: 2, q: 'Which two other former Indochina countries gained independence under the 1954 Geneva Accords?', options: ['Laos and Cambodia', 'Thailand and Burma', 'Korea and Japan', 'Malaysia and Indonesia'], a: 'Laos and Cambodia', explanation: 'Laos and Cambodia became independent alongside divided Vietnam.' },
      { stage: 3, q: 'Who ruled US-backed South Vietnam after 1954 and cancelled the 1956 elections?', options: ['Ngo Dinh Diem', 'Ho Chi Minh', 'Võ Nguyên Giáp', 'Syngman Rhee'], a: 'Ngo Dinh Diem', explanation: 'Catholic dictator Ngo Dinh Diem cancelled the 1956 poll fearing Ho Chi Minh would win.' },
      { stage: 3, q: 'Why did South Vietnamese leader Ngo Dinh Diem lose support among Buddhist peasants?', options: ['He jailed critics, reversed land reform, and repressed Buddhists', 'He gave free land to Vietcong commanders', 'He united peacefully with Ho Chi Minh', 'He banned American aid money'], a: 'He jailed critics, reversed land reform, and repressed Buddhists', explanation: 'Diem’s corrupt, repressive regime alienated the majority peasant population.' },
      { stage: 3, q: 'What guerrilla movement formed in December 1960 to overthrow Diem and unite Vietnam?', options: ['The Vietcong (National Liberation Front)', 'The Red Guards', 'The Strategic Hamlets', 'The Marshall Plan'], a: 'The Vietcong (National Liberation Front)', explanation: 'Southern insurgents formed the NLF, known as the Vietcong, supplied by the North.' },
      { stage: 3, q: 'What was the name of the jungle supply network carrying weapons from North to South Vietnam?', options: ['The Ho Chi Minh Trail', 'The Berlin Air Corridor', 'The Trans-Siberian Railway', 'The 38th Parallel'], a: 'The Ho Chi Minh Trail', explanation: 'Supplies moved covertly through Laos and Cambodia along the Ho Chi Minh Trail.' },
      { stage: 4, q: 'Roughly how many US military advisers were in South Vietnam when Eisenhower left office in 1960?', options: ['Around 900 advisers', 'Over 500,000 advisers', 'Zero personnel', 'About 100,000 advisers'], a: 'Around 900 advisers', explanation: 'Eisenhower sent money, weapons, and roughly 900 advisers without regular combat units.' },
      { stage: 4, q: 'How many US military advisers had President Kennedy deployed to Vietnam by 1963?', options: ['Over 16,300 advisers', 'Roughly 200 advisers', 'Zero advisers', 'Two million soldiers'], a: 'Over 16,300 advisers', explanation: 'Kennedy sharply expanded US involvement with helicopters, Green Berets, and 16,300 advisers.' },
      { stage: 4, q: 'What dramatic protest shook world opinion against Diem’s South Vietnamese regime in 1963?', options: ['Buddhist monks set themselves alight in Saigon streets', 'Soviet tanks entered Hanoi', 'France invaded Saigon again', 'Diem held free democratic elections'], a: 'Buddhist monks set themselves alight in Saigon streets', explanation: 'Public self-immolations exposed Diem’s brutality, leading Kennedy to back a coup against Diem.' },
      { stage: 4, q: 'Why was President Kennedy determined not to lose South Vietnam in 1961–63?', options: ['He feared looking weak on containment after Berlin and the Bay of Pigs', 'Vietnam supplied most of America’s oil', 'Diem was a popular democrat', 'Mao asked Kennedy to stay in Saigon'], a: 'He feared looking weak on containment after Berlin and the Bay of Pigs', explanation: 'Kennedy viewed South Vietnam as a vital test of American Cold War credibility.' },
      { stage: 5, q: 'What tactical advantage helped the Vietcong survive superior American firepower?', options: ['Hidden guerrilla tunnels, ambushes, and local rural support', 'Giant aircraft carriers in Hanoi', 'Larger nuclear bombs than the USA', 'Fighting open tank battles like Europe'], a: 'Hidden guerrilla tunnels, ambushes, and local rural support', explanation: 'Guerrilla stealth and underground tunnels frustrated high-tech US forces.' },
      { stage: 5, q: 'Why did many Vietnamese peasants resent growing US involvement in the South?', options: ['Foreign troops looked like new colonialists propping up corrupt Saigon rulers', 'US soldiers spoke fluent Vietnamese', 'Americans handed all land to peasants', 'The Vietcong charged high taxes to build US bases'], a: 'Foreign troops looked like new colonialists propping up corrupt Saigon rulers', explanation: 'Nationalist pride made foreign intervention deeply unpopular in rural villages.' },
      { stage: 5, q: 'What flawed policy forced South Vietnamese peasants out of ancestral villages into guarded camps?', options: ['Strategic Hamlets', 'The Marshall Plan', 'Comecon', 'The Brezhnev Doctrine'], a: 'Strategic Hamlets', explanation: 'Diem’s Strategic Hamlets angered villagers and pushed recruits toward the Vietcong.' },
      { stage: 5, q: 'How did US involvement under Eisenhower and Kennedy set the stage for wider war after 1963?', options: ['Washington tied its prestige to Saigon’s survival, trapping later leaders in deeper escalation', 'America withdrew cleanly from Asia in 1963', 'Vietnam reunited peacefully under UN troops', 'France returned to rule Saigon in 1964'], a: 'Washington tied its prestige to Saigon’s survival, trapping later leaders in deeper escalation', explanation: 'Each US commitment raised the political cost of retreat, leading to mass troop escalation from 1965.' },
    ],
    exam_practice: {
      q3: {
        question: 'Write an account of how French defeat at Dien Bien Phu in 1954 led to growing US involvement in Vietnam by 1963. [8 marks]',
        tier_l1: 'France lost at Dien Bien Phu in 1954 and Vietnam was split in two at Geneva. Diem cancelled elections, the Vietcong started fighting, and Eisenhower and Kennedy sent thousands of US advisers.',
        tier_l2: 'First, France’s 1954 defeat at Dien Bien Phu ended colonial rule and led to the Geneva Accords dividing Vietnam at the 17th Parallel. Next, fearing Eisenhower’s Domino Theory, Washington backed South Vietnam’s Ngo Dinh Diem when he cancelled 1956 reunification elections, sparking the Vietcong guerrilla uprising. Finally, as Saigon weakened, US involvement escalated from 900 advisers under Eisenhower to 16,300 advisers under Kennedy by 1963.',
        tier_l4:
          '<p>France’s collapse at Dien Bien Phu in 1954 drew the United States steadily from financial backing into direct military entanglement across three escalating phases. First, when Viet Minh General Giáp’s artillery crushed French forces at Dien Bien Phu in May 1954, the July 1954 Geneva Accords ended French Indochina by temporarily dividing Vietnam at the 17th Parallel pending 1956 reunification elections. Guided by President Eisenhower’s Domino Theory—fearing communism would sweep Southeast Asia after China and Korea—Washington stepped into France’s shoes to prevent an electoral victory by Ho Chi Minh.</p><p>Second, American backing deepened political crisis inside South Vietnam. With US support, corrupt ruler Ngo Dinh Diem cancelled the 1956 elections and brutally repressed Buddhist peasants. Alienated villagers formed the communist-led Vietcong in 1960, supplied via the Ho Chi Minh Trail, launching guerrilla warfare that Diem’s unpopular regime could not defeat alone.</p><p>Finally, Saigon’s weakness locked Washington into escalating intervention. Eisenhower sent billions in aid and ~900 US military advisers, while President Kennedy—determined to prove US resolve after Berlin and Cuba—raised deployments to 16,300 advisers, helicopters, and Green Berets by 1963 and backed Diem’s overthrow, tying American credibility irreversibly to Vietnam’s war.</p>',
      },
      q4: {
        question: '"The main reason the United States became increasingly involved in Vietnam between 1954 and 1963 was fear of the Domino Theory." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree because Eisenhower talked about the Domino Theory in 1954 and did not want communism to spread across Asia. However, France lost at Dien Bien Phu, Diem was corrupt, and the Vietcong grew stronger so Kennedy sent more advisers.',
        tier_l2: 'Fear of the Domino Theory was a major reason for US involvement because after Mao’s 1949 China victory and the Korean War, Eisenhower and Kennedy believed losing Vietnam would cause Laos, Cambodia, and Thailand to fall to communism. However, the 1954 French defeat at Dien Bien Phu and Geneva Accords forced America to step in after France left. Furthermore, Ngo Dinh Diem’s corruption and cancellation of 1956 elections fuelled the Vietcong, forcing Kennedy to raise advisers to 16,300 by 1963 to protect US credibility. Overall, Domino Theory shaped US aims, while Saigon’s failure caused military escalation.',
        tier_l4:
          '<p>Fear of the Domino Theory was undoubtedly the intellectual foundation driving American involvement in Vietnam between 1954 and 1963. Having recently absorbed the shocks of Mao Zedong’s 1949 Communist Revolution in China and three years of bloody stalemate in Korea, US leaders refused to view Vietnam as a local anti-colonial struggle. As President Eisenhower warned in April 1954, if Indochina fell first, neighbouring Laos, Cambodia, Thailand, and vital Western ally Japan would topple next like a row of dominoes. That core belief explains why Washington first paid eighty per cent of France’s war bill and then backed Ngo Dinh Diem in blocking the 1956 Geneva elections.</p><p>However, Domino Theory alone does not explain why American intervention escalated from dollars into 16,300 US military advisers by 1963. Equally decisive was the vacuum left by France’s crushing May 1954 defeat at Dien Bien Phu and the Geneva Accords dividing Vietnam at the 17th Parallel. Once French troops withdrew, no European power remained to contain Ho Chi Minh’s Soviet- and Chinese-backed movement, compelling Washington to shoulder direct responsibility for South Vietnam’s survival.</p><p>Moreover, events inside South Vietnam constantly pulled America deeper than Eisenhower or Kennedy originally intended. Ngo Dinh Diem’s ruthless persecution of peasants, failed Strategic Hamlets, and refusal to reform created fertile ground for the Vietcong guerrilla insurgency from 1960. Because Diem’s army kept losing to Vietcong tunnels and Ho Chi Minh Trail supplies, Kennedy expanded Green Berets and helicopter support—and backed Diem’s 1963 overthrow—largely to protect American Cold War credibility after humiliating setbacks at the Bay of Pigs and Berlin.</p><p>Crucially, these pressures locked together: Domino Theory justified intervention in principle, while French collapse and Diem’s failure dictated the scale of escalation on the ground.</p><p>Overall, while Dien Bien Phu created the opening and Diem’s incompetence forced repeated military bailouts, fear of the Domino Theory was the primary underlying reason Washington refused to walk away—turning a regional post-colonial conflict into an escalating American Cold War commitment.</p>',
      },
    },
    four_corners: {
      prompt: 'What pulled the United States deepest into Vietnam between 1954 and 1963?',
      corners: [
        { label: 'Domino Theory Fear', summary: 'Belief after China 1949 that all Asia would fall next.' },
        { label: 'Dien Bien Phu Vacuum', summary: 'France’s 1954 surrender left no other Western defender.' },
        { label: 'Diem’s Weak Regime', summary: 'Corruption and cancelled polls created the Vietcong.' },
        { label: 'Kennedy’s Credibility', summary: 'Refusal to look weak after Cuba and Berlin crises.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 7 (KT 2.3): Arms Race, Warsaw Pact (1955) & Space Race
  // ==========================================================================
  {
    id: 'lesson_2_3',
    num: '07',
    ktNum: 2,
    prefix: 'KT 2.3',
    thematic_strand: 'Military & Technological Rivalry',
    title: 'KT 2.3: Military & Technological Rivalry: Arms Race, Warsaw Pact (1955) & the Space Race (Sputnik to Apollo)',
    enquiry: 'How did rival military alliances, ICBMs, and the Space Race transform Cold War fear between 1949 and 1969?',
    datesBadge: '1949–1969',
    topicLabel: 'Part 2 (KT2): The development of the Cold War, 1949–1960',
    specification_anchor:
      '2.3 Military rivalries: the Arms Race, Warsaw Pact and Space Race: Formation of the Warsaw Pact (1955) and escalation of the nuclear Arms Race (ICBMs and Polaris); The Space Race: Sputnik (1957), Yuri Gagarin (1961), and the Apollo programme.',
    learning_objective:
      'Explain why Moscow formed the Warsaw Pact (1955), how H-bombs, ICBMs, and Polaris escalated the nuclear Arms Race, and how the Space Race evolved from Sputnik and Yuri Gagarin to Apollo.',
    banner_image: '/images/aqa_cold_war/l07_banner_apollo_11_launch_1969.jpg',
    banner_caption:
      'NASA’s giant Saturn V rocket lifting off on Apollo 11 (16 July 1969)—the dramatic climax of superpower technological rivalry begun with Sputnik (NASA / Public Domain).',
    bridges: ['H-Bombs & Arms Race', 'Warsaw Pact (1955)', 'ICBMs & Polaris (MAD)', 'Sputnik & Gagarin', 'Apollo Moon Landing'],
    stages: [
      {
        stage: 1,
        date: '1949–1954',
        title: 'Escalation of the Nuclear Arms Race',
        tag: '☢️ H-BOMBS & DETERRENCE',
        actor: 'US & Soviet Nuclear Scientists',
        trigger: 'Both superpowers raced from atomic bombs to thermonuclear H-bombs by 1953–54.',
        desc: 'nuclear Arms Race • atomic bomb • hydrogen bomb • Castle Bravo',
        connective: 'Created weapons thousands of times deadlier than Hiroshima within nine years.',
        question: 'How did the nuclear Arms Race escalate dramatically between 1949 and 1954?',
        level_4:
          'After the USSR broke America’s monopoly with an atomic bomb in August 1949, both superpowers raced to build thermonuclear hydrogen bombs—America testing one in 1952 and the USSR following in 1953, culminating in 1954’s 15-megaton Castle Bravo blast.',
        image: '/images/aqa_cold_war/l07_b1_castle_bravo_1954.jpg',
        image_alt: 'Enormous glowing fireball of the 15-megaton US Castle Bravo hydrogen bomb test at Bikini Atoll on 1 March 1954',
        caption:
          'The 15-megaton Castle Bravo thermonuclear hydrogen bomb test at Bikini Atoll on 1 March 1954—a blast 1,000 times stronger than Hiroshima (US DoE / Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1949–1954 • 1,000× Stronger Than Hiroshima',
        vss_html:
          'The <strong>nuclear Arms Race</strong> escalated from the 1949 Soviet atomic bomb to devastating hydrogen bombs by 1953–54.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> For four years after Hiroshima, America relied on its nuclear monopoly to deter Soviet armies in Europe. That shield vanished in August 1949 when the USSR exploded its first atomic bomb years ahead of Western predictions. Fear gripped Washington, triggering an unstoppable <strong>nuclear Arms Race</strong> where neither superpower dared fall behind.',
          '<span class="para-ref">[1.2]</span> Soon both nations raced to build thermonuclear hydrogen bombs ("H-bombs"), unleashing explosive yields hundreds of times stronger than Hiroshima. America tested its first H-bomb in November 1952; Soviet scientists exploded theirs nine months later in August 1953. In March 1954, America’s Castle Bravo test shattered expectations at fifteen megatons, poisoning Pacific islanders with radioactive fallout.',
        ],
      },
      {
        stage: 2,
        date: '14 May 1955',
        title: 'Formation of the Warsaw Pact (1955)',
        tag: '🛡️ WARSAW PACT (1955)',
        actor: 'USSR & Seven Satellite States',
        trigger: 'When West Germany joined NATO in May 1955, Moscow created the Warsaw Pact.',
        desc: 'Formation of the Warsaw Pact • 1955 • West Germany joins NATO • armed blocs',
        connective: 'Locked Europe into two rival military alliances commanded from Washington and Moscow.',
        question: 'Why did Moscow announce the formation of the Warsaw Pact in May 1955?',
        level_4:
          'Just nine days after West Germany (FRG) was admitted to NATO and allowed to rearm in May 1955, Moscow announced the formation of the Warsaw Pact—binding eight communist states under Soviet military command.',
        image: '/images/aqa_cold_war/l07_b2_warsaw_pact_1955.jpg',
        image_alt: 'Delegations seated around the grand hall in Warsaw signing the Warsaw Pact Treaty on 14 May 1955',
        caption:
          'Soviet and Eastern European delegates signing the Warsaw Pact in Poland on 14 May 1955, days after West Germany entered NATO (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '14 May 1955 • 8 Communist Armies United',
        vss_html:
          'The <strong>Formation of the Warsaw Pact (1955)</strong> answered West Germany’s NATO entry by uniting eight communist armies under Soviet command.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> By 1955, nuclear rivalry had hardened Europe’s military alliances too. Fearing Soviet conventional tank superiority, Western leaders invited democratic West Germany (FRG) to rearm and join NATO on 5 May 1955. To Russians who had lost 27 million people fighting Germany only ten years earlier, a rearmed West Germany inside NATO looked terrifying.',
          '<span class="para-ref">[2.2]</span> Nine days later, on 14 May 1955, Moscow answered with the <strong>Formation of the Warsaw Pact (1955)</strong>. Signed in Poland by the USSR, East Germany, Poland, Czechoslovakia, Hungary, Romania, Bulgaria, and Albania, the pact placed Eastern armies under a single Soviet commander—guaranteeing Soviet troops stayed legal inside satellite borders.',
        ],
      },
      {
        stage: 3,
        date: '1957–1960s',
        title: 'ICBMs, Polaris & Mutually Assured Destruction',
        tag: '🚀 ICBMS & POLARIS (MAD)',
        actor: 'US & Soviet Missile Commanders',
        trigger: 'ICBMs and Polaris nuclear submarines cut warning times from hours to minutes.',
        desc: 'ICBMs • Polaris • nuclear Arms Race • Mutually Assured Destruction',
        connective: 'Made any nuclear first strike suicidal under Mutually Assured Destruction (MAD).',
        question: 'How did ICBMs and Polaris submarines change the nuclear Arms Race?',
        level_4:
          'Intercontinental ballistic missiles (ICBMs) could strike across continents in thirty minutes, while US Polaris submarines hid nuclear missiles under Arctic ice—creating Mutually Assured Destruction (MAD), where neither side could survive launching first.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'From Bombers to Unstoppable Missiles',
          title: 'How ICBMs and Polaris Submarines Created Nuclear Balance (MAD)',
          default_index: 0,
          caption: 'Step through how missile technology changed warning times and deterrence by the 1960s.',
          steps: [
            {
              tab_label: '1. Soviet ICBMs (1957)',
              date: 'Aug 1957',
              badge: '30-Min Flight',
              color: '#b91c1c',
              title: 'Intercontinental Ballistic Missiles Shrank Geography',
              prose: 'In August 1957, the USSR tested the R-7—the world’s first ICBM—able to carry nuclear warheads 5,000 miles from Soviet soil to US cities in under thirty minutes.',
              so_what: 'Slow bomber planes no longer gave hours of radar warning.',
            },
            {
              tab_label: '2. US Polaris Submarines (1960)',
              date: '1960',
              badge: 'Hidden At Sea',
              color: '#1d4ed8',
              title: 'Polaris Missiles Guaranteed Second-Strike Revenge',
              prose: 'America deployed nuclear-powered submarines armed with Polaris ballistic missiles able to hide underwater for months and launch unseen.',
              so_what: 'Even a surprise Soviet attack could never destroy America’s ability to strike back.',
            },
            {
              tab_label: '3. MAD Deterrence',
              date: '1960s',
              badge: 'Balance of Terror',
              color: '#0f766e',
              title: 'Mutually Assured Destruction (MAD)',
              prose: 'With thousands of ICBMs and submarine missiles on hair-trigger alert, both superpowers knew nuclear war meant guaranteed suicide.',
              so_what: 'MAD prevented direct superpower war—yet made crises like Cuba terrifying.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'clash',
          kicker: 'NUCLEAR DETERRENCE (ICBMs & POLARIS)',
          top: { num: 'MAD', sub: 'Both Sides Destroyed' },
          left: { icon: '🚀', title: 'ICBMs (1957+)', sub: 'Strike in 30 minutes' },
          right: { icon: '🌊', title: 'Polaris Subs (1960)', sub: 'Hidden second strike' },
        },
        vss_stat: '1957–1960s • 30-Minute Missile Warning',
        vss_html:
          'Long-range <strong>ICBMs</strong> and submarine-launched <strong>Polaris</strong> missiles created Mutually Assured Destruction across both armed camps.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Until the mid-1950s, nuclear weapons depended on slow propeller or jet bombers that took hours to cross oceans and could be shot down. Everything changed in August 1957 when Soviet engineers tested the world’s first Intercontinental Ballistic Missile—<strong>ICBMs</strong> capable of crossing the globe in thirty minutes.',
          '<span class="para-ref">[3.2]</span> Washington scrambled to close the feared "missile gap", fielding Minuteman land rockets alongside <strong>Polaris</strong> missiles fired from submerged nuclear submarines from 1960. Because <strong>Polaris</strong> submarines hid silently beneath oceans, neither superpower could wipe out the other’s weapons first—producing Mutually Assured Destruction (MAD), a tense balance of terror.',
        ],
      },
      {
        stage: 4,
        date: '1957–1963',
        title: 'The Space Race: Sputnik & Yuri Gagarin',
        tag: '🛰️ SPUTNIK & GAGARIN',
        actor: 'Sergei Korolev, Yuri Gagarin & Valentina Tereshkova',
        trigger: 'Sputnik (1957) and Yuri Gagarin (1961) handed Moscow stunning early Space Race wins.',
        desc: 'Space Race • Sputnik (1957) • Yuri Gagarin (1961) • Valentina Tereshkova',
        connective: 'Proved Soviet rocket power in orbit and terrified Americans about missile superiority.',
        question: 'Why did Sputnik (1957) and Yuri Gagarin (1961) shock the Western world?',
        level_4:
          'Launching Sputnik (1957) atop an ICBM rocket proved the USSR could reach American skies, while Yuri Gagarin (1961)—followed by Valentina Tereshkova in 1963—celebrated communist science worldwide and humiliated Washington.',
        image: '/images/aqa_cold_war/l07_b4_sputnik_1_1957.jpg',
        image_alt: 'Polished metal sphere and four long trailing whip antennas of the Soviet Sputnik 1 satellite launched in October 1957',
        caption:
          'Replica of Sputnik 1 (launched 4 October 1957)—the basketball-sized satellite whose radio beeps stunned the Western world (NASA / Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1957 & 1961 • Soviet Space Supremacy',
        vss_html:
          'The <strong>Space Race</strong> saw Soviet triumphs with <strong>Sputnik (1957)</strong> and cosmonaut <strong>Yuri Gagarin (1961)</strong> orbiting Earth first.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Rocket science turned the skies into the Cold War’s brightest propaganda arena: the <strong>Space Race</strong>. On 4 October <strong>1957</strong>, Soviet chief designer Sergei Korolev launched <strong>Sputnik</strong>, a gleaming basketball-sized metal sphere broadcasting eerie radio beeps as it orbited Earth every ninety-six minutes. Americans gazed up in panic—knowing the exact R-7 rocket lifting Sputnik could carry hydrogen warheads to New York.',
          '<span class="para-ref">[4.2]</span> Moscow pressed its lead relentlessly. On 12 April <strong>1961</strong>, Soviet pilot <strong>Yuri Gagarin</strong> became the first human in space aboard Vostok 1, followed in 1963 by Valentina Tereshkova becoming the first woman in orbit. Khrushchev boasted openly that space triumphs proved communism’s superior science and future victory.',
        ],
      },
      {
        stage: 5,
        date: '1961–1969',
        title: 'Kennedy’s Challenge & the Apollo Programme',
        tag: '🌕 APOLLO MOON LANDING',
        actor: 'JFK, Katherine Johnson & Apollo 11 Crew',
        trigger: 'To beat Moscow, Kennedy launched the Apollo programme culminating in 1969.',
        desc: 'Apollo programme • 1969 Moon landing • Katherine Johnson • technological prestige',
        connective: 'Reclaimed American technological prestige while costing both sides staggering sums.',
        question: 'How did the Apollo programme reverse Soviet space prestige by July 1969?',
        level_4:
          'Stung by Gagarin, Kennedy committed NASA’s Apollo programme to landing Americans on the Moon before 1970; aided by mathematicians like Katherine Johnson, Apollo 11 landed Neil Armstrong and Buzz Aldrin in July 1969.',
        image: '/images/aqa_cold_war/l07_b5_apollo_11_moon_1969.jpg',
        image_alt: 'Apollo 11 astronaut Buzz Aldrin standing on the dusty Moon surface beside the Lunar Module in July 1969',
        caption:
          'Apollo 11 astronaut Buzz Aldrin on the Moon on 20 July 1969—a triumph of NASA’s Apollo programme seen by 600 million TV viewers (NASA / Public Domain).',
        vss_mode: 'photo',
        vss_stat: '20 Jul 1969 • Apollo 11 Lands on Moon',
        vss_html:
          'Launched to surpass Gagarin, America’s <strong>Apollo programme</strong> landed astronauts on the Moon in July 1969, reclaiming Western prestige.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Humiliated by Gagarin’s flight just weeks after the Bay of Pigs disaster, President John F. Kennedy announced a bold Cold War race in May 1961: landing a human safely on the Moon before the decade ended. Congress poured twenty-five billion dollars into NASA’s <strong>Apollo programme</strong>, mobilising 400,000 engineers and brilliant trajectory mathematicians such as Katherine Johnson.',
          '<span class="para-ref">[5.2]</span> After tragic setbacks on both sides—including the 1966 death of Soviet genius Korolev—Apollo 11 landed Neil Armstrong and Buzz Aldrin on the Moon on 20 July 1969 before 600 million television viewers worldwide. Both the Arms and Space Races proved superpowers could achieve breathtaking science, yet drained fortunes urgently needed at home.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Herblock Cold War Political Cartoon: "White Is Black. Black Is White." (1951)',
        type: 'image',
        image: '/images/aqa_cold_war/l07_s1_cartoon_herblock_1951.jpg',
        image_alt: '1951 Herblock cartoon showing the Moscow Kremlin crowned with giant loudspeakers blasting propaganda across the globe',
        caption: 'Herblock political cartoon depicting Soviet global propaganda (U.S. Department of State Publication 4107, 1951) (Public Domain).',
        provenance: 'Political cartoon by Herbert Block ("Herblock") reproduced in U.S. Department of State Publication 4107, 1951.',
        question_badge: 'AQA Visual & Purpose',
        question: 'Source A criticises Soviet propaganda during the early Cold War. How do you know?',
        model_answer:
          'Source A depicts the Kremlin walls atop the globe bristling with giant loudspeakers blasting noise under the mocking caption "White Is Black. Black Is White. Night Is Day—", implying Moscow flooded the world with blatant falsehoods.',
        context:
          'Reproduced inside a 1951 US State Department booklet during the Korean War and early nuclear race, both superpowers fought fierce propaganda battles to win international opinion.',
        discussion_prompt:
          'Why does knowing Source A was republished by the US State Department in 1951 sharpen our view of its purpose?',
      },
      {
        letter: 'B',
        title: 'Preamble & Article 4 of the Warsaw Pact Treaty (14 May 1955)',
        type: 'text',
        quote:
          'Taking into account the situation created in Europe by the ratification of the Paris Agreements, which provide for a new military grouping with the participation of a remilitarised Western Germany, the Contracting Parties shall immediately assist any member attacked in Europe.',
        provenance: 'Adapted from the Treaty of Friendship, Cooperation and Mutual Assistance signed in Warsaw, 14 May 1955.',
        question_badge: 'Soviet Motivation',
        question: 'How does Source B explain Moscow’s stated reason for forming the Warsaw Pact in 1955?',
        model_answer:
          'Source B explicitly blames the West’s decision to let a "remilitarised Western Germany" join NATO, presenting the Warsaw Pact as a defensive reaction to German rearmament.',
        context:
          'While West Germany’s entry into NATO alarmed Moscow genuinely, the Warsaw Pact also gave Soviet generals permanent legal cover to keep Red Army troops inside Hungary and Czechoslovakia.',
        discussion_prompt:
          'Was the 1955 Warsaw Pact mainly about defending against West Germany or policing Eastern Europe?',
      },
      {
        letter: 'C',
        title: 'US Titan II ICBM Inside Underground Launch Silo (1960s)',
        type: 'image',
        image: '/images/aqa_cold_war/l07_s4_titan_icbm_silo.jpg',
        image_alt: 'Looking straight down a reinforced concrete underground silo holding a massive US Titan II Intercontinental Ballistic Missile',
        caption: 'A US Titan II Intercontinental Ballistic Missile inside its hardened concrete launch silo (US Air Force / CC0).',
        provenance: 'Official US Air Force photograph of a Titan II ICBM silo, 1960s.',
        question_badge: 'Arms Race Technology',
        question: 'What does Source C show about how superpowers protected nuclear weapons during the ICBM era?',
        model_answer:
          'Source C shows a towering liquid-fuelled ICBM buried inside deep reinforced concrete, illustrating how both superpowers hardened underground silos so enough missiles could survive a surprise nuclear strike to retaliate.',
        context:
          'Hardened Titan and Minuteman silos—paired with submerged Polaris submarines—made Mutually Assured Destruction inescapable by the mid-1960s.',
        discussion_prompt:
          'Why did burying missiles in concrete silos make nuclear deterrence feel both safer and more terrifying?',
      },
      {
        letter: 'D',
        title: 'Cosmonaut Yuri Gagarin in Spacesuit Before Vostok 1 (12 April 1961)',
        type: 'image',
        image: '/images/aqa_cold_war/l07_s3_yuri_gagarin_vostok_1961.jpg',
        image_alt: 'Smiling Soviet cosmonaut Yuri Gagarin inside his orange spacesuit and white helmet marked CCCP on 12 April 1961',
        caption: 'Major Yuri Gagarin wearing his orange spacesuit and CCCP helmet before becoming the first human in space on 12 April 1961 (Public Domain).',
        provenance: 'Archival Soviet space programme photograph of Major Yuri Gagarin, April 1961.',
        question_badge: 'AQA Utility & Prestige',
        question: 'How useful is Source D to a historian studying why the Space Race mattered so much in 1961?',
        model_answer:
          'Source D captures the proud smile and bold "CCCP" helmet of Yuri Gagarin on 12 April 1961, showing why Moscow turned human spaceflight into an irresistible global advertisement for communism—though an official portrait conceals the lethal rocket risks and Korolev’s hidden struggles.',
        context:
          'Gagarin’s 108-minute orbit sparked immediate alarm in Washington, directly prompting Kennedy’s Apollo Moon pledge the very next month.',
        discussion_prompt:
          'Why did putting a smiling human in orbit win bigger headlines than simply testing military ICBMs?',
      },
      {
        letter: 'E',
        title: 'Subterranean Blast Doors of a Civil Defence Cold War Bunker (1961)',
        type: 'image',
        image: '/images/aqa_cold_war/l07_s2_cold_war_bunker.jpg',
        image_alt: 'Thick steel nuclear blast door and concrete airlock inside the York Cold War monitoring bunker built in 1961',
        caption: 'Heavy steel blast doors at the York Cold War Royal Observer Corps bunker built in 1961 to monitor nuclear fallout (Public Domain).',
        provenance: 'Archival architectural record of the 1961 York Royal Observer Corps nuclear monitoring bunker.',
        question_badge: 'Home Front Anxiety',
        question: 'What does Source E suggest about the civilian impact of the H-bomb and ICBM Arms Race?',
        model_answer:
          'Source E shows heavy steel blast doors built underground in 1961 to survive nuclear fallout, proving that 30-minute ICBM warning times forced ordinary citizens and governments across Europe to prepare for sudden atomic destruction.',
        context:
          'From "Duck and Cover" school drills in America to underground observer bunkers in Britain, nuclear anxiety shaped daily life throughout the 1950s and 1960s.',
        discussion_prompt:
          'How did civil defence bunkers and fallout drills shape ordinary teenagers’ view of the Cold War?',
      },
    ],
    vocab: [
      { term: 'Arms Race', definition: 'The fierce Cold War competition between the USA and USSR to build larger, faster, and deadlier nuclear arsenals.' },
      { term: 'Hydrogen bomb', definition: 'A thermonuclear weapon (H-bomb) first tested in 1952–53 capable of blasts hundreds of times stronger than Hiroshima.' },
      { term: 'Warsaw Pact', definition: 'The May 1955 Soviet-led military alliance of eight communist countries created in response to West Germany joining NATO.' },
      { term: 'ICBM', definition: 'Intercontinental Ballistic Missile—a long-range rocket first tested in 1957 able to cross continents in under thirty minutes.' },
      { term: 'Polaris', definition: 'Submarine-launched US nuclear missiles deployed from 1960 that could hide beneath oceans for guaranteed second-strike revenge.' },
      { term: 'MAD', definition: 'Mutually Assured Destruction—the chilling balance where neither superpower could launch nuclear war without guaranteeing its own destruction.' },
      { term: 'Sputnik', definition: 'The world’s first artificial satellite, launched by the USSR in October 1957, sparking the Space Race and US missile panic.' },
      { term: 'Apollo programme', definition: 'NASA’s $25 billion Moon-landing effort launched by Kennedy in 1961, triumphing with Apollo 11 in July 1969.' },
    ],
    vocab_cloze_text:
      'After the USSR ended America’s nuclear monopoly in 1949, the [Arms Race] accelerated with terrifying [Hydrogen bomb] tests. When West Germany joined NATO in 1955, Moscow formed the [Warsaw Pact]. Soon, 30-minute [ICBM] rockets and submerged [Polaris] submarines created [MAD], where nuclear war meant mutual suicide. Meanwhile, the Space Race jumped from Soviet [Sputnik] in 1957 and Yuri Gagarin to America’s triumphant 1969 [Apollo programme].',
    do_now: [
      { stage: 1, question: 'Which 1954 battle forced France out of Indochina and led to the Geneva Accords?', answer: 'Dien Bien Phu', explanation: 'General Giáp’s Viet Minh artillery crushed the French garrison in May 1954.' },
      { stage: 1, question: 'Along which line of latitude did the July 1954 Geneva Accords divide Vietnam?', answer: 'The 17th Parallel', explanation: 'North and South Vietnam were temporarily split pending cancelled 1956 elections.' },
      { stage: 2, question: 'What Cold War idea did President Eisenhower use to argue losing Vietnam would topple neighbouring states?', answer: 'The Domino Theory', explanation: 'Eisenhower warned communism would spread across Southeast Asia if unchecked.' },
      { stage: 2, question: 'How many US military advisers were in South Vietnam by 1963 under President Kennedy?', answer: 'Over 16,300 advisers', explanation: 'Kennedy sharply expanded Eisenhower’s ~900 advisers.' },
      { stage: 3, question: 'Who formed the guerrilla movement fighting Diem and US involvement in South Vietnam?', answer: 'The Vietcong (National Liberation Front)', explanation: 'Supported along the Ho Chi Minh Trail, Vietcong guerrillas fought from tunnels and villages.' },
      { stage: 3, question: 'Which February 1950 agreement united Mao Zedong’s China and Stalin’s USSR?', answer: 'The Sino-Soviet Treaty', explanation: 'Mao’s 1949 revolution and 1950 pact stunned Washington.' },
      { stage: 4, question: 'Which September 1950 landing turned the tide of the Korean War for UN forces?', answer: 'The Inchon landings', explanation: 'General MacArthur’s amphibious strike liberated Seoul before Chinese entry.' },
      { stage: 4, question: 'In which month and year did twelve Western nations form NATO?', answer: 'April 1949', explanation: 'NATO pledged collective defence under Article 5.' },
      { stage: 5, question: 'Which country split from Stalin in June 1948 under Marshal Tito?', answer: 'Yugoslavia', explanation: 'Tito’s Partisans had freed Yugoslavia without relying on the Red Army.' },
      { stage: 5, question: 'Why did the Berlin Airlift force Stalin to lift his blockade in May 1949?', answer: 'Allied planes supplied West Berlin along legal air corridors without firing first', explanation: '277,000+ flights defeated the siege peacefully.' },
    ],
    quiz: [
      { stage: 1, q: 'When did the Soviet Union break America’s nuclear monopoly by testing its first atomic bomb?', options: ['August 1949', 'August 1945', 'October 1957', 'April 1961'], a: 'August 1949', explanation: 'The USSR exploded its first atomic weapon in August 1949.' },
      { stage: 1, q: 'In which years did the USA and USSR test their first thermonuclear hydrogen bombs?', options: ['USA in 1952, USSR in 1953', 'USA in 1945, USSR in 1946', 'USA in 1962, USSR in 1968', 'USA in 1972, USSR in 1972'], a: 'USA in 1952, USSR in 1953', explanation: 'Both sides rapidly developed H-bombs within nine months of each other.' },
      { stage: 1, q: 'How powerful was America’s March 1954 Castle Bravo hydrogen bomb test compared with Hiroshima?', options: ['Roughly 1,000 times stronger', 'Half as powerful', 'Identical in size', 'Ten times weaker'], a: 'Roughly 1,000 times stronger', explanation: 'Castle Bravo detonated at 15 megatons, far exceeding planners’ estimates.' },
      { stage: 1, q: 'What dangerous consequence did 1950s open-air hydrogen bomb tests cause before the 1963 Test Ban?', options: ['Widespread radioactive fallout harming civilians and islands', 'Instant end to all Cold War alliances', 'Immediate disarmament by Moscow', 'Free electricity across Europe'], a: 'Widespread radioactive fallout harming civilians and islands', explanation: 'Nuclear fallout drifted across Pacific islands and global atmosphere.' },
      { stage: 2, q: 'What Western decision triggered the formation of the Warsaw Pact on 14 May 1955?', options: ['West Germany joining NATO and rearming', 'China entering the Korean War', 'France invading Dien Bien Phu', 'America landing on the Moon'], a: 'West Germany joining NATO and rearming', explanation: 'Nine days after West Germany entered NATO, Moscow created the Warsaw Pact.' },
      { stage: 2, q: 'How many communist countries originally signed the May 1955 Warsaw Pact?', options: ['Eight countries', 'Two countries', 'Twenty countries', 'Four countries'], a: 'Eight countries', explanation: 'The USSR, East Germany, Poland, Czechoslovakia, Hungary, Romania, Bulgaria, and Albania joined.' },
      { stage: 2, q: 'Besides countering NATO, how did the Warsaw Pact help Moscow inside Eastern Europe?', options: ['It gave Soviet forces legal authority to remain stationed in satellite states', 'It encouraged Yugoslavia to join NATO', 'It banned Soviet tanks from Prague', 'It brought Marshall Aid to Poland'], a: 'It gave Soviet forces legal authority to remain stationed in satellite states', explanation: 'The pact justified Red Army garrisons and later invasions like Hungary and Prague.' },
      { stage: 2, q: 'Which major Eastern European communist state stayed outside the 1955 Warsaw Pact?', options: ['Tito’s Yugoslavia', 'Poland', 'East Germany', 'Czechoslovakia'], a: 'Tito’s Yugoslavia', explanation: 'Independent Yugoslavia never joined the Soviet-commanded Warsaw Pact.' },
      { stage: 3, q: 'What does ICBM stand for?', options: ['Intercontinental Ballistic Missile', 'International Cold Border Monitor', 'Independent Communist Bloc Treaty', 'Internal Control Bomber Mission'], a: 'Intercontinental Ballistic Missile', explanation: 'ICBMs could deliver nuclear warheads between continents in ~30 minutes.' },
      { stage: 3, q: 'Roughly how long did an ICBM take to cross continents compared with bomber planes?', options: ['Under 30 minutes', 'Nearly 12 hours', 'Three days', 'Four weeks'], a: 'Under 30 minutes', explanation: 'Ballistic missiles slashed warning time from hours to minutes.' },
      { stage: 3, q: 'Why were US Polaris submarine missiles deployed from 1960 so decisive strategically?', options: ['Submarines hid underwater, guaranteeing second-strike nuclear retaliation', 'They carried no warheads', 'They flew only across Western Europe', 'They could only launch from Berlin'], a: 'Submarines hid underwater, guaranteeing second-strike nuclear retaliation', explanation: 'Polaris submarines survived any surprise attack on land silos.' },
      { stage: 3, q: 'What did "MAD" (Mutually Assured Destruction) mean during the nuclear Arms Race?', options: ['Any nuclear strike guaranteed total destruction of both superpowers', 'Only America possessed missiles', 'Nuclear weapons were banned in 1955', 'Warheads could not reach cities'], a: 'Any nuclear strike guaranteed total destruction of both superpowers', explanation: 'MAD deterred direct war because striking first guaranteed national suicide.' },
      { stage: 4, q: 'What was the name of the world’s first artificial satellite launched by the USSR on 4 October 1957?', options: ['Sputnik 1', 'Apollo 11', 'Vostok 1', 'Polaris'], a: 'Sputnik 1', explanation: 'Sputnik’s orbital radio beeps stunned Americans and launched the Space Race.' },
      { stage: 4, q: 'Why did Sputnik panic American politicians and citizens in October 1957?', options: ['The rocket lifting Sputnik could also launch nuclear ICBMs at US cities', 'Sputnik dropped leaflets on Washington', 'Sputnik landed troops in Alaska', 'America had banned all space rockets'], a: 'The rocket lifting Sputnik could also launch nuclear ICBMs at US cities', explanation: 'Sputnik proved Soviet R-7 rockets had intercontinental nuclear reach.' },
      { stage: 4, q: 'Who became the first human to orbit Earth aboard Vostok 1 on 12 April 1961?', options: ['Yuri Gagarin', 'Neil Armstrong', 'Buzz Aldrin', 'Valentina Tereshkova'], a: 'Yuri Gagarin', explanation: 'Soviet cosmonaut Major Yuri Gagarin completed a 108-minute orbit in April 1961.' },
      { stage: 4, q: 'Who became the first woman in space aboard Vostok 6 in June 1963?', options: ['Valentina Tereshkova', 'Katherine Johnson', 'Eleanor Roosevelt', 'Natalya Gorbanevskaya'], a: 'Valentina Tereshkova', explanation: 'Soviet cosmonaut Valentina Tereshkova extended Moscow’s early space propaganda lead.' },
      { stage: 5, q: 'Which US president launched the Apollo Moon programme in May 1961?', options: ['John F. Kennedy', 'Harry S. Truman', 'Dwight D. Eisenhower', 'Richard Nixon'], a: 'John F. Kennedy', explanation: 'Stung by Gagarin’s flight, Kennedy pledged to land Americans on the Moon by 1970.' },
      { stage: 5, q: 'Which NASA mathematician helped calculate critical orbital trajectories for Project Mercury and Apollo?', options: ['Katherine Johnson', 'Valentina Tereshkova', 'Rosa Parks', 'Margaret Thatcher'], a: 'Katherine Johnson', explanation: 'Katherine Johnson’s orbital maths helped ensure safe American spaceflights.' },
      { stage: 5, q: 'When did NASA’s Apollo 11 mission land Neil Armstrong and Buzz Aldrin on the Moon?', options: ['20 July 1969', '4 October 1957', '12 April 1961', '26 May 1972'], a: '20 July 1969', explanation: 'Apollo 11 landed on 20 July 1969 before a global television audience of 600 million.' },
      { stage: 5, q: 'What broader economic impact did both the Arms Race and Space Race have by the late 1960s?', options: ['Both cost tens of billions of dollars, straining superpower budgets', 'Both made the USSR richer than the USA', 'Both abolished military spending', 'Both ended Soviet nuclear stockpiles by 1965'], a: 'Both cost tens of billions of dollars, straining superpower budgets', explanation: 'Staggering missile and space costs later gave both Washington and Moscow reasons to seek SALT I.' },
    ],
    exam_practice: {
      q2: {
        sourceRefs: ['C', 'D'],
        question: 'How useful are Sources C and D to a historian studying military and technological rivalry between East and West from 1955 to the 1960s? Explain your answer using Sources C and D and your contextual knowledge. [12 marks]',
        tier_l1: 'Source C shows a giant US missile in a concrete hole. Source D shows Yuri Gagarin smiling in his spacesuit, which shows Russia won the first part of the Space Race.',
        tier_l2: 'Source C is useful because it shows an American Titan II ICBM inside a hardened underground silo, demonstrating how 30-minute ICBM strikes forced superpowers to protect second-strike weapons under MAD. Source D is useful because it captures Yuri Gagarin before his April 1961 Vostok 1 orbit, proving Moscow turned space triumph into global prestige—though as a publicity portrait it omits secret rocket accidents and America’s 1969 Apollo reply. Together they show the close link between nuclear missiles and space propaganda.',
        tier_l4:
          '<p>Sources C and D are exceptionally useful to a historian because together they expose the two inseparable sides of Cold War technological rivalry: terrifying nuclear deterrence underground and dazzling propaganda prestige in orbit.</p><p>Source C—an official US Air Force photograph of a Titan II ICBM inside its hardened concrete silo—reveals how completely long-range rockets reshaped military strategy after 1957. Once Soviet R-7 ICBMs cut nuclear warning time from hours to under thirty minutes, America raced to bury land-based ICBMs in reinforced silos alongside submerged Polaris submarines from 1960. Source C visibly proves the physical scale of Mutually Assured Destruction (MAD): even if attacked first, protected silos ensured devastating retaliation. Because it is a technical US military record, however, Source C reveals nothing about Soviet missile numbers or diplomatic negotiations like SALT I.</p><p>Source D offers vital complementary evidence from the Space Race. Photographing smiling Major Yuri Gagarin in his bright orange spacesuit and "CCCP" helmet just before Vostok 1 launched on 12 April 1961, Source D illustrates why Moscow achieved a massive propaganda triumph following Sputnik (1957). To audiences worldwide, Gagarin’s orbit suggested communist science led the modern age. Yet a historian must weigh its official Soviet purpose: curated to project effortless confidence, Source D hides fierce internal secrecy, chief designer Korolev’s struggles, and the dramatic counter-reaction it provoked—directly pushing Kennedy to launch the $25 billion Apollo programme in May 1961.</p><p>Viewed side-by-side, Sources C and D demonstrate that Space Race rockets and nuclear ICBMs shared the exact same technology, turning engineering into both a shield of terror and a battle for global hearts and minds.</p>',
      },
      q4: {
        question: '"The main consequence of the nuclear Arms Race and Space Race between 1949 and 1969 was an increase in Cold War tension." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree because H-bombs, Sputnik, ICBMs, and the Warsaw Pact scared everyone and made bunkers necessary. However, MAD also stopped them fighting a real nuclear war, and the Space Race pushed Apollo to the Moon.',
        tier_l2: 'The Arms and Space Races sharply increased Cold War tension because 1952–54 hydrogen bombs, West Germany’s NATO entry, the 1955 Warsaw Pact, and 1957 Sputnik and ICBMs put cities under 30-minute nuclear threat. Furthermore, Space Race propaganda humiliated America under Gagarin in 1961. However, ICBMs and Polaris submarines also created Mutually Assured Destruction (MAD), which actually prevented direct superpower war and later encouraged talks after the 1962 Cuba crisis. Overall, these rivalries heightened fear and spending, yet paradoxically stabilised direct peace through deterrence.',
        tier_l4:
          '<p>There is strong evidence that the nuclear Arms Race and Space Race sharply intensified Cold War tension between 1949 and 1969. Once the USSR tested its first atomic bomb in August 1949, both superpowers poured fortunes into ever deadlier weapons: thermonuclear hydrogen bombs in 1952–53, the 15-megaton Castle Bravo blast in 1954, and the rival 1955 Warsaw Pact facing a rearmed West Germany inside NATO. When Moscow launched Sputnik in October 1957 atop an R-7 ICBM, American cities suddenly faced 30-minute missile strikes rather than hours of bomber warning. Yuri Gagarin’s April 1961 spaceflight compounded Washington’s panic, driving Kennedy’s $25 billion Apollo pledge and forcing civilians across Europe and America into fallout drills and blast bunkers.</p><p>However, claiming the Arms Race only increased tension overlooks the stabilising paradox of nuclear deterrence. Once Soviet ICBMs and American submerged Polaris submarines (1960) guaranteed unstoppable second-strike survival, both Washington and Moscow became trapped in Mutually Assured Destruction (MAD). Knowing nuclear war meant guaranteed national suicide deterred Soviet and American armies from ever firing directly on one another in Europe—even during acute standoffs over Hungary in 1956, Berlin in 1961, and Czechoslovakia in 1968.</p><p>Moreover, the staggering financial and scientific costs of the Arms and Space Races eventually created shared incentives for cooperation. By the time NASA’s Apollo 11 landed Neil Armstrong and Buzz Aldrin on the Moon in July 1969, twenty-five billion dollars in Apollo spending and thousands of nuclear warheads were straining both economies—especially Soviet consumer living standards—directly paving the way for the 1963 Limited Test Ban Treaty and 1972 SALT I arms limits.</p><p>Crucially, technological breakthroughs acted as a double-edged sword: every leap like Sputnik or Polaris initially spiked fear of a "missile gap", yet ultimately convinced leaders that survival required rules.</p><p>Overall, while the Arms and Space Races unquestionably spiked public terror, propaganda clashes, and military alliances throughout the 1950s and early 1960s, their deeper long-term consequence was creating a "balance of terror" (MAD) that kept the Cold War cold and forced cautious arms control by 1972.</p>',
      },
    },
    four_corners: {
      prompt: 'Which technological or military milestone between 1949 and 1969 changed the Cold War most?',
      corners: [
        { label: 'Hydrogen Bombs (1952–54)', summary: 'Multiplied destructive power a thousandfold beyond Hiroshima.' },
        { label: 'Warsaw Pact (1955)', summary: 'Locked Europe into two opposing armed military blocs.' },
        { label: 'Sputnik & ICBMs (1957)', summary: 'Cut nuclear warning times to 30 minutes and sparked space panic.' },
        { label: 'Polaris & MAD (1960s)', summary: 'Made nuclear war suicidal and stabilised superpower deterrence.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 8 (KT 2.4): Khrushchev's 'Thaw', Hungary (1956) & U-2 Crisis (1960)
  // ==========================================================================
  {
    id: 'lesson_2_4',
    num: '08',
    ktNum: 2,
    prefix: 'KT 2.4',
    thematic_strand: 'Thaw, Rebellion & Diplomacy Collapse',
    title: 'KT 2.4: Khrushchev’s ‘Thaw’, the Hungarian Uprising (1956) & the U-2 Crisis / Paris Summit Collapse (1960)',
    enquiry: 'Why did Khrushchev’s ‘Thaw’ end in Budapest bloodshed in 1956 and wreckage in Moscow in 1960?',
    datesBadge: '1953–1960',
    topicLabel: 'Part 2 (KT2): The development of the Cold War, 1949–1960',
    specification_anchor:
      '2.4 The ‘Thaw’, Hungary (1956) and the U-2 Crisis (1960): Khrushchev’s ‘Thaw’ and peaceful coexistence, tested by the Hungarian Uprising (1956); The U-2 Crisis (May 1960), Gary Powers, and collapse of the Paris Peace Summit.',
    learning_objective:
      'Explain Khrushchev’s ‘Thaw’ and peaceful coexistence, why the 1956 Hungarian Uprising was crushed by Soviet tanks, and how the May 1960 U-2 Crisis and Gary Powers caused the collapse of the Paris Peace Summit.',
    banner_image: '/images/aqa_cold_war/l08_banner_budapest_kossuth_1956.jpg',
    banner_caption:
      'Hungarian protesters waving national flags in Budapest’s Kossuth Square during the October 1956 Hungarian Uprising before Soviet tanks struck (CC BY-SA 3.0).',
    bridges: ['Khrushchev’s ‘Thaw’', 'Budapest Uprising', 'Soviet Tanks (Nov 1956)', 'U-2 Spy Flight (May 1960)', 'Paris Summit Collapse'],
    stages: [
      {
        stage: 1,
        date: '1953–Feb 1956',
        title: 'Khrushchev’s ‘Thaw’ & Peaceful Coexistence',
        tag: '🌱 PEACEFUL COEXISTENCE',
        actor: 'Nikita Khrushchev & Eisenhower',
        trigger: 'After Stalin died in 1953, Khrushchev launched de-Stalinisation and peaceful coexistence.',
        desc: 'Khrushchev’s ‘Thaw’ • peaceful coexistence • Secret Speech • 1956',
        connective: 'Raised hopes across East and West that Cold War tension might finally ease.',
        question: 'What did Khrushchev mean by his ‘Thaw’ and peaceful coexistence in 1956?',
        level_4:
          'After Stalin died in 1953, Nikita Khrushchev attacked Stalin’s terror in his February 1956 Secret Speech, eased censorship in Khrushchev’s ‘Thaw’, signed the 1955 Austrian State Treaty, and preached "peaceful coexistence" with the West to avoid nuclear war.',
        image: '/images/aqa_cold_war/l08_b1_khrushchev_portrait_1959.jpg',
        image_alt: 'Soviet Premier Nikita Khrushchev gesturing animatedly during a public address',
        caption:
          'Soviet Premier Nikita Khrushchev, whose 1956 Secret Speech and "peaceful coexistence" launched Khrushchev’s ‘Thaw’—while sparking unrest in Eastern Europe (CC BY-SA 3.0 NL).',
        vss_mode: 'photo',
        vss_stat: '1955–1956 • De-Stalinisation & Thaw',
        vss_html:
          '<strong>Khrushchev’s ‘Thaw’</strong> promised <strong>peaceful coexistence</strong> with the West and criticised Stalin’s crimes—raising dangerous hopes in Eastern Europe.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Stalin’s death in March 1953 opened a brief breath of spring across the Cold War. Emerging as Soviet leader, Nikita Khrushchev launched <strong>Khrushchev’s ‘Thaw’</strong>: pulling Soviet troops out of neutral Austria in 1955, meeting Eisenhower at Geneva, and championing <strong>peaceful coexistence</strong>—arguing capitalism and communism could compete economically without destroying Earth in nuclear war.',
          '<span class="para-ref">[1.2]</span> Then in February 1956, Khrushchev stunned Soviet delegates with a "Secret Speech" denouncing Stalin’s purges, torture, and cult of personality. News leaked immediately across Eastern Europe. Reformers in Poland and Hungary cheered—believing Moscow would now let them govern themselves peacefully. Yet Khrushchev soon proved his Thaw had strict steel limits.',
        ],
      },
      {
        stage: 2,
        date: 'Oct 1956',
        title: 'The Hungarian Uprising Breaks Out',
        tag: '🇭🇺 BUDAPEST REVOLT (1956)',
        actor: 'Hungarian Students, Workers & Imre Nagy',
        trigger: 'Hungarians toppled Stalin’s statue in October 1956 and backed reformer Imre Nagy.',
        desc: 'Hungarian Uprising • 1956 • Imre Nagy • Stalin’s statue toppled',
        connective: 'Turned calls for reform into demands to leave the Warsaw Pact completely.',
        question: 'Why did the Hungarian Uprising erupt in Budapest in October 1956?',
        level_4:
          'Encouraged by Khrushchev’s Secret Speech and Polish protests, Hungarian students and workers rose up in October 1956 against hated secret police (AVH), low wages, and Soviet domination—toppling Stalin’s bronze statue and restoring reformist Imre Nagy.',
        image: '/images/aqa_cold_war/l08_b2_stalin_boots_budapest_1956.jpg',
        image_alt: 'Hungarians gathered in October 1956 around the granite plinth in Budapest where only Stalin’s bronze boots remained after protesters cut down the statue',
        caption:
          'Budapest citizens gathered beneath the shattered pedestal of Joseph Stalin’s toppled bronze monument ("Stalin’s Boots") in October 1956 (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '23 Oct 1956 • Stalin’s Statue Toppled',
        vss_html:
          'Encouraged by Khrushchev’s Thaw, the <strong>Hungarian Uprising (1956)</strong> saw crowds topple Stalin’s statue and rally behind Imre Nagy.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Nowhere did the Thaw explode faster than Hungary, where hardline Stalinist Mátyás Rákosi had crushed wages, religious freedom, and critics through the brutal AVH secret police. On 23 October 1956, students and workers marched through Budapest demanding free elections and Soviet troop withdrawal, sawing down Stalin’s massive twenty-five-foot bronze statue until only his boots remained.',
          '<span class="para-ref">[2.2]</span> Fighting erupted as AVH police fired on crowds. Hoping to calm Budapest, Moscow allowed moderate communist Imre Nagy to become Prime Minister. Initially, Khrushchev hesitated—until Nagy announced multi-party free elections and, on 1 November 1956, declared Hungary would withdraw from the <strong>Warsaw Pact</strong> and become neutral.',
        ],
      },
      {
        stage: 3,
        date: '4 Nov 1956',
        title: 'Soviet Tanks Crush Hungary & Western Silence',
        tag: '⚠️ SOVIET TANKS IN BUDAPEST',
        actor: 'Khrushchev, János Kádár & Western Powers',
        trigger: 'Leaving the Warsaw Pact crossed Khrushchev’s red line, prompting 200,000 Soviet troops.',
        desc: 'Hungarian Uprising • 1956 • Soviet invasion • Western inaction • Suez distraction',
        connective: 'Proved Moscow would crush satellite defection while the West avoided military risk.',
        question: 'Why did Khrushchev crush Hungary in November 1956 while the West watched?',
        level_4:
          'Refusing to let Hungary quit the Warsaw Pact, Khrushchev sent 200,000 troops and 4,000 tanks into Budapest on 4 November 1956, killing thousands and executing Nagy, while Britain and France were distracted by the Suez Crisis and Eisenhower feared nuclear war.',
        image: '/images/aqa_cold_war/l08_b3_soviet_tank_budapest_1956.jpg',
        image_alt: 'Soviet tank deployed along a debris-strewn Budapest street during the suppression of the 1956 Hungarian Uprising',
        caption:
          'A Soviet tank patrolling shattered Budapest streets during the November 1956 crackdown that crushed the Hungarian Uprising (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'clash',
          kicker: 'HUNGARY CRUSHED (4 NOV 1956)',
          top: { num: '4,000 TANKS', sub: '2,500+ Hungarians Killed' },
          left: { icon: '🚩', title: 'Soviet Red Line', sub: 'Warsaw Pact exit banned' },
          right: { icon: '🇺🇸', title: 'Western Silence', sub: 'Suez Crisis + MAD fear' },
        },
        vss_stat: '4 Nov 1956 • 200,000 Soviet Troops',
        vss_html:
          'When Nagy quit the Warsaw Pact, Soviet tanks crushed the <strong>Hungarian Uprising (1956)</strong> while Suez and nuclear fears paralysed the West.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Quitting the Warsaw Pact crossed Moscow’s absolute red line. Fearing other satellites would follow and weaken the Soviet buffer, Khrushchev ordered 200,000 troops and 4,000 tanks to storm Budapest at dawn on 4 November 1956. Heroic street fighters armed with petrol bombs fought fiercely for days, yet over 2,500 Hungarians died, 200,000 fled abroad, and Nagy was later executed under pro-Soviet ruler János Kádár.',
          '<span class="para-ref">[3.2]</span> Desperate Hungarian radio pleas begged for American rescue—yet none came. Britain and France were busy invading Egypt during the Suez Crisis, while President Eisenhower refused to risk nuclear war inside Moscow’s accepted sphere. Peaceful coexistence survived on paper, yet Eastern Europeans learned the West would not rescue them.',
        ],
      },
      {
        stage: 4,
        date: '1 May 1960',
        title: 'The U-2 Crisis & Capture of Gary Powers',
        tag: '✈️ U-2 SHOT DOWN',
        actor: 'Francis Gary Powers & Eisenhower',
        trigger: 'A Soviet missile shot down Gary Powers’ CIA U-2 spy plane on 1 May 1960.',
        desc: 'U-2 Crisis • May 1960 • Gary Powers • CIA espionage',
        connective: 'Caught President Eisenhower lying publicly just two weeks before crucial summit talks.',
        question: 'How did the shooting down of Gary Powers’ U-2 spy plane humiliate President Eisenhower?',
        level_4:
          'When a Soviet missile downed CIA pilot Gary Powers’ U-2 spy plane over Sverdlovsk on 1 May 1960, Washington claimed it was a lost weather aircraft—only for Khrushchev to produce captured Powers and intact spy film.',
        image: '/images/aqa_cold_war/l08_b4_lockheed_u2_aircraft.jpg',
        image_alt: 'Long-winged black Lockheed U-2 high-altitude reconnaissance spy plane in flight',
        caption:
          'A CIA/USAF Lockheed U-2 high-altitude spy plane—thought unreachable at 70,000 feet until Soviet missiles struck Gary Powers in May 1960 (USAF / Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1 May 1960 • Captured Alive at 70,000 ft',
        vss_html:
          'During the <strong>U-2 Crisis (May 1960)</strong>, Soviet missiles downed CIA pilot <strong>Gary Powers</strong>, exposing US espionage days before Paris.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Despite Hungary’s tragedy, summit diplomacy revived by 1959 when Khrushchev visited America and arranged a major four-power conference in Paris for May 1960 to discuss Berlin and nuclear tests. Yet hidden tension lingered: since 1956, high-flying American Lockheed U-2 spy planes had secretly photographed Soviet missile bases from 70,000 feet, beyond Soviet fighter reach.',
          '<span class="para-ref">[4.2]</span> Everything exploded on 1 <strong>May 1960</strong>—just two weeks before Paris. A new Soviet surface-to-air missile hit a U-2 flown by CIA pilot Francis <strong>Gary Powers</strong> deep inside Russia. Believing Powers dead, Washington lied that a NASA weather plane had drifted off course. Days later, Khrushchev sprung his trap: Powers was alive in Moscow with intact spy cameras—exposing Eisenhower as a liar during the <strong>U-2 Crisis</strong>.',
        ],
      },
      {
        stage: 5,
        date: 'May 1960',
        title: 'Collapse of the Paris Peace Summit',
        tag: '💥 PARIS SUMMIT COLLAPSE',
        actor: 'Khrushchev & Eisenhower in Paris',
        trigger: 'Khrushchev stormed out of the May 1960 Paris Peace Summit when Eisenhower refused to apologise.',
        desc: 'collapse of the Paris Peace Summit • May 1960 • Khrushchev walkout • Berlin fallout',
        connective: 'Ended the 1950s Thaw and set up dangerous Berlin and Cuba showdowns for John F. Kennedy.',
        question: 'Why did the Paris Peace Summit collapse in May 1960—and what followed?',
        level_4:
          'Enraged by Eisenhower’s refusal to apologise for the U-2 spy flight—and facing Chinese and Kremlin hardliners—Khrushchev walked out of the Paris Peace Summit in May 1960, killing détente hopes until after the 1962 Cuba crisis.',
        image: '/images/aqa_cold_war/l08_b5_gary_powers_trial_1960.jpg',
        image_alt: 'Captured CIA U-2 pilot Francis Gary Powers seated in the dock during his August 1960 Moscow show trial',
        caption:
          'CIA pilot Francis Gary Powers on trial in Moscow in August 1960 after the U-2 Crisis wrecked the May 1960 Paris Peace Summit (Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'May 1960 • Summit Wrecked in One Day',
        vss_html:
          'Eisenhower’s refusal to apologise for <strong>Gary Powers</strong> triggered Khrushchev’s walkout and the <strong>collapse of the Paris Peace Summit</strong>.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> When leaders assembled in Paris on 16 May 1960, the mood was electric with anger. Eisenhower agreed to suspend further U-2 flights, yet refused Khrushchev’s public demand for a full presidential apology and punishment of American officials. Furious—and under fierce pressure from Soviet generals and Mao Zedong to look tough—Khrushchev denounced America and stormed out after a single session.',
          '<span class="para-ref">[5.2]</span> The <strong>collapse of the Paris Peace Summit</strong> killed Khrushchev’s 1950s ‘Thaw’ overnight. Eisenhower cancelled his planned trip to Moscow, Gary Powers received ten years in a Soviet prison (later swapped for a Soviet spy in 1962), and unresolved quarrels over Berlin and nuclear weapons passed straight into the hands of incoming US President John F. Kennedy.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Nikita Khrushchev’s "Secret Speech" to the 20th Party Congress (February 1956)',
        type: 'text',
        quote:
          'Stalin acted not through persuasion, explanation, and patient cooperation with people, but by imposing his concepts and demanding absolute submission to his opinion. Whoever opposed this was doomed to removal from the leading collective and subsequent moral and physical annihilation.',
        provenance: 'Adapted from First Secretary Nikita Khrushchev’s closed address to Soviet Party delegates in Moscow, 25 February 1956.',
        question_badge: 'Thaw & Unintended Spark',
        question: 'How does Source A explain why Khrushchev’s speech accidentally triggered unrest in Hungary?',
        model_answer:
          'By openly condemning Stalin’s brutal intolerance and purges, Khrushchev’s Secret Speech encouraged reformers in Hungary to believe Moscow would allow gentler, independent national policies—prompting protests that quickly spiralled beyond his control.',
        context:
          'Although delivered behind closed doors, copies leaked rapidly to Western newspapers and Eastern European capitals within weeks.',
        discussion_prompt:
          'Did Khrushchev intend for Eastern Europeans to rise up when he attacked Stalin in February 1956?',
      },
      {
        letter: 'B',
        title: 'Hungarian Flag With Communist Emblem Cut Out, Budapest (October 1956)',
        type: 'image',
        image: '/images/aqa_cold_war/l08_s2_hungarian_holed_flag_1956.jpg',
        image_alt: 'Hungarian red-white-and-green national flags hanging over a Budapest street in October 1956 with circular holes where the Soviet-style emblem was cut out',
        caption: 'Hungarian national flags flying above Budapest in October 1956 with the communist coat-of-arms cut from their centres (CC BY-SA 3.0).',
        provenance: 'Fortepan archival street photograph taken in Budapest during the October 1956 Hungarian Uprising.',
        question_badge: 'AQA Visual Symbolism',
        question: 'Source B shows that the 1956 Hungarian Uprising rejected Soviet domination. How do you know?',
        model_answer:
          'Source B shows protesters hanging Hungarian tricolour flags with circular holes sliced squarely through the middle where the Stalinist Soviet-style coat of arms used to sit, visually erasing Moscow’s imposed communist emblem.',
        context:
          'The "flag with a hole" became the iconic badge of the 1956 revolution across Budapest streets and barricades.',
        discussion_prompt:
          'Why did cutting out the emblem rather than burning the Hungarian flag send such a clear nationalist message?',
      },
      {
        letter: 'C',
        title: 'Prime Minister Imre Nagy’s Final Radio Broadcast (4 November 1956)',
        type: 'text',
        quote:
          'This is Imre Nagy speaking, Chairman of the Council of Ministers of the Hungarian People’s Republic. Today at daybreak Soviet troops attacked our capital with the obvious intent of overthrowing the legal Hungarian democratic government. Our troops are in combat; the government is at its post. I notify the people of our country and the entire world of this fact.',
        provenance: 'Adapted from Prime Minister Imre Nagy’s emergency radio broadcast at 5:20 a.m. in Budapest as Soviet tanks attacked, 4 November 1956.',
        question_badge: 'Eyewitness Urgency',
        question: 'What does Source C reveal about Imre Nagy’s desperate position and intended audience on 4 November 1956?',
        model_answer:
          'Addressing "the entire world" at 5:20 a.m. as Soviet tanks stormed Budapest, Nagy stresses his government’s legality in a last desperate bid to win Western or UN intervention before silence fell.',
        context:
          'Hours later Nagy fled to the Yugoslav embassy; promised safe passage by János Kádár, he was seized, secretly tried, and executed in 1958.',
        discussion_prompt:
          'Why did the USA and United Nations do nothing to answer Imre Nagy’s broadcast in Source C?',
      },
      {
        letter: 'D',
        title: 'Eisenhower and Khrushchev During the 1959 Camp David Thaw',
        type: 'image',
        image: '/images/aqa_cold_war/l08_s3_paris_summit_1960.jpg',
        image_alt: 'Nikita Khrushchev and Dwight Eisenhower smiling warmly alongside their wives during Khrushchev’s September 1959 visit to the USA',
        caption: 'Nikita Khrushchev and Dwight D. Eisenhower smiling during Khrushchev’s historic September 1959 US visit—shortly before the 1960 U-2 Crisis ruined talks (Public Domain).',
        provenance: 'Official White House / US Government photograph taken during Nikita Khrushchev’s visit to Washington, September 1959.',
        question_badge: 'AQA Utility & Date Anchor',
        question: 'How useful is Source D to a historian studying East-West relations between 1959 and 1960?',
        model_answer:
          'Taken in September 1959, Source D is very useful for showing the genuine peak of Khrushchev’s ‘Thaw’ and "Spirit of Camp David" when both leaders smiled warmly and scheduled the May 1960 Paris Summit—though a historian must check its exact 1959 date and note it cannot yet reflect the May 1960 U-2 Crisis that shattered this cordiality eight months later.',
        context:
          'Notice the exact AQA date rule: Source D reveals late-1959 optimism truthfully rather than "hiding" 1960 events that had not happened yet.',
        discussion_prompt:
          'Why did Khrushchev’s friendly smile in September 1959 turn into fury in Paris eight months later?',
      },
      {
        letter: 'E',
        title: 'Gary Powers’ Captured Escape Survival Kit Exhibited in Moscow (1960)',
        type: 'image',
        image: '/images/aqa_cold_war/l08_s4_u2_wreckage_moscow_1960.jpg',
        image_alt: 'Captured canvas pouch, British-made wire pacsaw, pliers, and Soviet museum label from CIA pilot Francis Gary Powers exhibited in Moscow',
        caption: 'Captured escape survival equipment (wire pacsaw and pliers) recovered from CIA pilot Francis Gary Powers and exhibited by Soviet authorities in Moscow, 1960 (CC BY-SA 3.0).',
        provenance: 'RIA Novosti archival photograph of Gary Powers’ captured CIA survival equipment displayed in Moscow, 1960.',
        question_badge: 'Material Evidence & Propaganda',
        question: 'How did displaying physical objects like Source E help Khrushchev wreck the Paris Peace Summit?',
        model_answer:
          'Exhibiting Gary Powers’ literal survival tools and spy film in Moscow gave Khrushchev undeniable physical proof contradicting America’s "lost weather plane" lie, humiliating Eisenhower publicly before Paris talks began.',
        context:
          'Soviet exhibitions displayed every piece of Powers’ kit—from silent pistols to foreign gold coins—to prove Washington had sent deliberate spies during peace talks.',
        discussion_prompt:
          'Why was physical evidence like Source E far more damaging to Eisenhower’s credibility than angry Soviet speeches alone?',
      },
    ],
    vocab: [
      { term: 'Khrushchev’s ‘Thaw’', definition: 'The brief mid-1950s easing of Soviet censorship, terror, and Cold War hostility following Stalin’s death in 1953.' },
      { term: 'Peaceful coexistence', definition: 'Khrushchev’s 1956 doctrine arguing capitalist and communist powers should compete peacefully rather than fight nuclear war.' },
      { term: 'Secret Speech', definition: 'Khrushchev’s February 1956 speech condemning Stalin’s purges and terror, accidentally sparking reform hopes in Hungary.' },
      { term: 'Hungarian Uprising', definition: 'The October–November 1956 anti-Soviet revolution in Budapest led by students, workers, and Imre Nagy, crushed by Soviet tanks.' },
      { term: 'Imre Nagy', definition: 'The reformist Hungarian Prime Minister who promised free elections and quit the Warsaw Pact in November 1956 before being executed.' },
      { term: 'Suez Crisis', definition: 'The October–November 1956 Anglo-French-Israeli invasion of Egypt that distracted Western powers during Hungary’s crackdown.' },
      { term: 'U-2 Crisis', definition: 'The May 1960 diplomatic explosion after Soviet missiles downed CIA pilot Gary Powers’ spy plane, exposing US lies.' },
      { term: 'Paris Peace Summit', definition: 'The May 1960 four-power summit cancelled when Khrushchev walked out after Eisenhower refused to apologise for U-2 spying.' },
    ],
    vocab_cloze_text:
      'After Stalin’s death, [Khrushchev’s ‘Thaw’] introduced [Peaceful coexistence], while his 1956 [Secret Speech] denounced Stalin’s purges. Hopes for freedom ignited the [Hungarian Uprising] under [Imre Nagy]; yet when Nagy quit the Warsaw Pact—while the West was distracted by the [Suez Crisis]—Soviet tanks crushed Budapest. Later, the May 1960 [U-2 Crisis] over captured pilot Gary Powers caused the collapse of the [Paris Peace Summit].',
    do_now: [
      { stage: 1, question: 'Which military alliance did Moscow form in May 1955 after West Germany joined NATO?', answer: 'The Warsaw Pact', explanation: 'Eight communist states joined under Soviet military command.' },
      { stage: 1, question: 'What did the USSR launch in October 1957 to start the Space Race?', answer: 'Sputnik 1', explanation: 'Sputnik proved Soviet R-7 ICBMs could reach US territory.' },
      { stage: 2, question: 'Who became the first human in space aboard Vostok 1 in April 1961?', answer: 'Yuri Gagarin', explanation: 'Gagarin’s flight pushed Kennedy to launch the Apollo Moon programme.' },
      { stage: 2, question: 'What did "MAD" (Mutually Assured Destruction) mean in the 1960s nuclear Arms Race?', answer: 'Neither superpower could survive launching a first nuclear strike', explanation: 'Hardened ICBMs and hidden Polaris submarines guaranteed total retaliation.' },
      { stage: 3, question: 'Which May 1954 battle forced France out of Indochina?', answer: 'Dien Bien Phu', explanation: 'General Giáp’s Viet Minh defeated France, leading to the 1954 Geneva Accords.' },
      { stage: 3, question: 'Which southern guerrilla group fought Ngo Dinh Diem and US advisers in Vietnam?', answer: 'The Vietcong', explanation: 'Formed in 1960, the Vietcong fought from tunnels supplied along the Ho Chi Minh Trail.' },
      { stage: 4, question: 'What happened in Korea in October 1950 when UN troops neared the Yalu River?', answer: 'Over 300,000 Chinese troops entered the war', explanation: 'Chinese entry drove UN forces south and led to a 1953 stalemate at the 38th Parallel.' },
      { stage: 4, question: 'Which two leaders signed the February 1950 Sino-Soviet Treaty?', answer: 'Mao Zedong and Joseph Stalin', explanation: 'Mao’s 1949 Chinese Communist Revolution brought 500m people into alliance with Moscow.' },
      { stage: 5, question: 'Why did Eisenhower warn of the "Domino Theory" in 1954?', answer: 'He feared losing Vietnam would cause neighbouring Asian countries to fall to communism', explanation: 'Domino Theory drove growing US involvement in Vietnam.' },
      { stage: 5, question: 'When was the Korean War armistice signed at Panmunjom?', answer: '27 July 1953', explanation: 'Fighting paused near the 38th Parallel after Stalin’s death and Eisenhower’s presidency.' },
    ],
    quiz: [
      { stage: 1, q: 'When did Soviet dictator Joseph Stalin die, opening the door to Khrushchev’s ‘Thaw’?', options: ['March 1953', 'February 1945', 'October 1956', 'May 1960'], a: 'March 1953', explanation: 'Stalin’s death in March 1953 triggered a Kremlin power struggle won by Nikita Khrushchev.' },
      { stage: 1, q: 'What did Nikita Khrushchev mean by "peaceful coexistence" in 1956?', options: ['Capitalist and communist states should compete without nuclear war', 'The USSR would adopt Western capitalism immediately', 'Moscow would disband the Warsaw Pact', 'All Eastern satellites could join NATO'], a: 'Capitalist and communist states should compete without nuclear war', explanation: 'Khrushchev believed communism would overtake the West peacefully through science and industry.' },
      { stage: 1, q: 'What explosive step did Khrushchev take in his February 1956 "Secret Speech"?', options: ['He denounced Stalin’s purges, terror, and cult of personality', 'He declared war on France', 'He ordered the building of the Berlin Wall', 'He handed East Germany to America'], a: 'He denounced Stalin’s purges, terror, and cult of personality', explanation: 'Attacking Stalin’s crimes raised dramatic expectations for reform in Poland and Hungary.' },
      { stage: 1, q: 'Which neutral country did Soviet troops peacefully withdraw from in 1955 as part of the early Thaw?', options: ['Austria', 'Poland', 'Hungary', 'East Germany'], a: 'Austria', explanation: 'The 1955 Austrian State Treaty ended four-power occupation in exchange for Austrian neutrality.' },
      { stage: 2, q: 'What symbolic act did Budapest protesters carry out on 23 October 1956?', options: ['They sawed down Stalin’s 25-foot bronze statue, leaving only his boots', 'They built a wall across the Danube', 'They voted to join the USSR', 'They bombed Vienna'], a: 'They sawed down Stalin’s 25-foot bronze statue, leaving only his boots', explanation: 'Protesters cut down Stalin’s statue and sliced communist emblems out of Hungarian flags.' },
      { stage: 2, q: 'Who returned as reformist Hungarian Prime Minister during the October 1956 uprising?', options: ['Imre Nagy', 'Klement Gottwald', 'Alexander Dubček', 'Walter Ulbricht'], a: 'Imre Nagy', explanation: 'Imre Nagy initially tried to calm protesters before backing multi-party democracy.' },
      { stage: 2, q: 'Which announcement by Imre Nagy on 1 November 1956 finally forced Khrushchev to invade?', options: ['Hungary would leave the Warsaw Pact and become neutral', 'Hungary would join Comecon forever', 'Hungary would triple coal exports to Moscow', 'Hungary would arrest all students'], a: 'Hungary would leave the Warsaw Pact and become neutral', explanation: 'Quitting the Warsaw Pact threatened to unravel Moscow’s entire Eastern European defence belt.' },
      { stage: 2, q: 'What hated Hungarian secret police force sparked fury by shooting protesters in October 1956?', options: ['The AVH', 'The CIA', 'The Vietcong', 'The Stasi'], a: 'The AVH', explanation: 'The AVH secret police had enforced Rákosi’s brutal Stalinist rule.' },
      { stage: 3, q: 'When did 200,000 Soviet troops and 4,000 tanks storm Budapest to crush the uprising?', options: ['4 November 1956', '1 May 1960', '21 August 1968', '13 August 1961'], a: '4 November 1956', explanation: 'Soviet armour attacked at dawn on 4 November 1956, killing over 2,500 Hungarians.' },
      { stage: 3, q: 'Which simultaneous Middle East conflict distracted Britain, France, and the UN from Hungary in November 1956?', options: ['The Suez Crisis in Egypt', 'The Korean War', 'The Cuban Missile Crisis', 'The Berlin Airlift'], a: 'The Suez Crisis in Egypt', explanation: 'Britain and France’s invasion of Egypt divided Western attention and damaged moral authority.' },
      { stage: 3, q: 'Why did US President Eisenhower refuse to send troops to save Hungary in November 1956?', options: ['He feared triggering a nuclear war inside Moscow’s accepted European sphere', 'America had no army in 1956', 'Hungary bordered Mexico', 'Eisenhower supported János Kádár'], a: 'He feared triggering a nuclear war inside Moscow’s accepted European sphere', explanation: 'MAD and geographical reality kept Washington from intervening militarily behind the Iron Curtain.' },
      { stage: 3, q: 'Who replaced executed Imre Nagy as pro-Soviet leader of Hungary after November 1956?', options: ['János Kádár', 'Josip Broz Tito', 'Lech Wałęsa', 'Leonid Brezhnev'], a: 'János Kádár', explanation: 'Moscow installed János Kádár, who arrested thousands while later easing consumer life slightly.' },
      { stage: 4, q: 'Whose CIA U-2 spy plane was shot down over the Soviet Union on 1 May 1960?', options: ['Francis Gary Powers', 'Yuri Gagarin', 'Gail Halvorsen', 'Adlai Stevenson'], a: 'Francis Gary Powers', explanation: 'A Soviet surface-to-air missile hit Gary Powers’ U-2 at high altitude over Sverdlovsk.' },
      { stage: 4, q: 'What false cover story did Washington release before learning Gary Powers was alive?', options: ['That a NASA weather plane had drifted off course over Turkey', 'That the plane belonged to France', 'That the flight was carrying food parcels', 'That Khrushchev had invited the plane'], a: 'That a NASA weather plane had drifted off course over Turkey', explanation: 'Khrushchev trapped Eisenhower by producing Powers alive alongside intact spy film.' },
      { stage: 4, q: 'At roughly what altitude did Lockheed U-2 spy planes photograph Soviet missile bases?', options: ['70,000 feet', '1,000 feet', '10,000 feet', '200 miles in space'], a: '70,000 feet', explanation: 'US intelligence wrongly assumed 70,000 feet was safe from Soviet anti-aircraft missiles.' },
      { stage: 4, q: 'What crucial timing made the 1 May 1960 U-2 shootdown doubly explosive?', options: ['It happened just two weeks before the May 1960 Paris Peace Summit', 'It happened during the 1945 Potsdam talks', 'It happened one day after SALT I was signed', 'It happened during the 1968 Prague Spring'], a: 'It happened just two weeks before the May 1960 Paris Peace Summit', explanation: 'The spy scandal ruined months of hopeful Camp David preparations right before Paris.' },
      { stage: 5, q: 'Why did Nikita Khrushchev walk out of the May 1960 Paris Peace Summit after one day?', options: ['Eisenhower refused to apologise for the U-2 spy flights', 'Britain invaded Berlin', 'France refused to host the summit', 'Eisenhower resigned as president'], a: 'Eisenhower refused to apologise for the U-2 spy flights', explanation: 'Eisenhower suspended future flights yet refused a public apology demanded by Khrushchev.' },
      { stage: 5, q: 'Which foreign and domestic pressures pushed Khrushchev to take a hard line at Paris in 1960?', options: ['Pressure from Soviet military hardliners and criticism from Mao’s China', 'Fear of losing West Berlin’s Marshall Aid', 'Orders from the United Nations', 'Protests in Yugoslavia'], a: 'Pressure from Soviet military hardliners and criticism from Mao’s China', explanation: 'Khrushchev could not look weak before Kremlin generals or Chinese critics after the U-2 intrusion.' },
      { stage: 5, q: 'What happened to Gary Powers after his August 1960 Moscow trial?', options: ['He received ten years in prison and was swapped for a Soviet spy in 1962', 'He was executed on 16 May 1960', 'He became a Soviet cosmonaut', 'He stayed in Moscow until 1972'], a: 'He received ten years in prison and was swapped for a Soviet spy in 1962', explanation: 'Powers was exchanged for Soviet intelligence officer Rudolf Abel at Berlin’s Glienicke Bridge in 1962.' },
      { stage: 5, q: 'How did the collapse of the Paris Peace Summit affect East-West relations entering 1961?', options: ['It killed the 1950s Thaw and left Berlin and nuclear crises unresolved for JFK', 'It ended the Cold War permanently', 'It united Germany peacefully in 1961', 'It caused the USSR to disband the Warsaw Pact'], a: 'It killed the 1950s Thaw and left Berlin and nuclear crises unresolved for JFK', explanation: 'Superpower dialogue froze just before 1961’s Vienna Summit, Berlin Wall, and 1962 Cuba crises.' },
    ],
    exam_practice: {
      q1: {
        sourceRef: 'B',
        question: 'Source B shows that the 1956 Hungarian Uprising opposed Soviet control. How do you know? Explain your answer using Source B and your contextual knowledge. [4 marks]',
        tier_l1: 'Source B shows Hungarian flags with holes in the middle. People cut out the communist symbol because they hated Russia.',
        tier_l2: 'Source B shows that Hungarians rejected Soviet rule because national tricolour flags hanging over Budapest have circular holes cut straight out of their centres where the communist coat of arms sat. From contextual knowledge, during the October 1956 Hungarian Uprising protesters also toppled Stalin’s bronze statue and pushed Imre Nagy to declare Hungary would leave the Warsaw Pact.',
        tier_l4:
          '<p>Source B clearly demonstrates anti-Soviet defiance by showing Hungary’s traditional red-white-and-green national flags flying above Budapest with gaping circular holes sliced cleanly out of their centres. Protesters deliberately cut out the Moscow-imposed communist hammer-and-wheat emblem to reclaim Hungarian national identity while rejecting Soviet domination. From contextual knowledge, sparked by Khrushchev’s February 1956 Secret Speech, Budapest students and workers also sawed down Stalin’s twenty-five-foot statue and rallied behind Prime Minister Imre Nagy’s pledge to restore multi-party democracy and withdraw from the Warsaw Pact before Soviet tanks crushed the revolt in November 1956.</p>',
      },
      q3: {
        question: 'Write an account of how the U-2 Crisis in May 1960 became an international crisis that wrecked the Paris Peace Summit. [8 marks]',
        tier_l1: 'On 1 May 1960 Russia shot down Gary Powers’ U-2 spy plane. America lied that it was a weather plane, but Khrushchev proved he was alive. Then at Paris Eisenhower would not say sorry so Khrushchev walked out.',
        tier_l2: 'The U-2 Crisis unfolded across three steps in May 1960. First, two weeks before the Paris Peace Summit, a Soviet missile shot down CIA pilot Gary Powers’ high-altitude U-2 spy plane over Sverdlovsk, exposing four years of secret US overflights. Second, Washington lied that a NASA weather plane had drifted off course, allowing Khrushchev to trap and humiliate Eisenhower by revealing Powers alive with intact spy film. Finally, at Paris on 16 May, Eisenhower halted future flights but refused to apologise, prompting Khrushchev to walk out and freeze East-West relations.',
        tier_l4:
          '<p>The May 1960 U-2 Crisis transformed secret Cold War espionage into a public diplomatic explosion across three rapid stages, destroying Khrushchev’s late-1950s ‘Thaw’. First, despite warm Camp David talks in 1959 scheduling a four-power Paris Peace Summit for May 1960, Washington continued high-altitude CIA U-2 spy flights over Soviet missile sites. On 1 May 1960, a new Soviet missile struck pilot Gary Powers’ aircraft 70,000 feet above Sverdlovsk—just fourteen days before summit leaders met in Paris.</p><p>Second, Moscow turned American dishonesty into maximum humiliation. Assuming Powers had died, the US government lied that a NASA weather aircraft had strayed off course. Khrushchev sprang a devastating trap, unveiling Powers alive in Soviet custody alongside captured escape equipment and spy photographs—publicly exposing President Eisenhower as untruthful.</p><p>Finally, the fallout destroyed the Paris Peace Summit within twenty-four hours. Under fierce pressure from Kremlin military hardliners and Mao’s China not to appear weak, Khrushchev demanded an open US apology and punishment of spy chiefs. When Eisenhower halted future flights yet refused to apologise, Khrushchev stormed out on 16 May 1960, cancelling Eisenhower’s Moscow visit and leaving Berlin and nuclear disputes dangerously unresolved for President Kennedy.</p>',
      },
      q4: {
        question: '"Khrushchev’s policy of peaceful coexistence failed mainly because of the 1960 U-2 Crisis." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree partly because the U-2 Crisis and Gary Powers made Khrushchev walk out of the Paris Peace Summit in May 1960. However, the 1956 Hungarian Uprising and the Arms Race and Berlin also made peaceful coexistence fail.',
        tier_l2: 'The May 1960 U-2 Crisis severely damaged peaceful coexistence because the shooting down of Gary Powers’ CIA spy plane exposed US lies and caused Khrushchev to walk out of the Paris Peace Summit, ending the 1950s Thaw. However, Khrushchev’s own brutal crackdown on the November 1956 Hungarian Uprising—sending 4,000 tanks to stop Nagy quitting the Warsaw Pact—had already exposed the narrow limits of Khrushchev’s Thaw. Furthermore, ongoing nuclear Arms Race competition, Sputnik, and Khrushchev’s 1958 Berlin ultimatum kept tension high throughout 1955–60. Overall, the U-2 Crisis ended summit hopes in 1960, yet 1956 Hungary and deep Arms Race mistrust showed peaceful coexistence was already fragile.',
        tier_l4:
          '<p>There is a strong argument that the May 1960 U-2 Crisis dealt the fatal blow to Khrushchev’s policy of peaceful coexistence. Between 1955 and 1959, genuine diplomatic progress had occurred: Soviet troops left Austria, leaders met at Geneva, and Khrushchev smiled warmly alongside Eisenhower at Camp David in September 1959 to arrange the crucial May 1960 Paris Peace Summit. When Soviet missiles downed CIA pilot Gary Powers on 1 May 1960—and Moscow caught Washington lying about a lost weather plane—Khrushchev suffered fierce humiliation before Kremlin generals and Chinese critics. Eisenhower’s refusal to apologise in Paris forced Khrushchev’s walkout, ending the 1950s ‘Thaw’ overnight.</p><p>However, blaming failure solely on the 1960 U-2 incident ignores how brutally Khrushchev’s own actions in the 1956 Hungarian Uprising had already shattered illusions about his Thaw. Although Khrushchev’s February 1956 Secret Speech preached de-Stalinisation and peaceful competition, he sent 200,000 troops and 4,000 Soviet tanks into Budapest on 4 November 1956 the moment Imre Nagy threatened to hold free elections and leave the Warsaw Pact. Executing Nagy and killing over 2,500 Hungarians horrified Western opinion and proved peaceful coexistence meant keeping Eastern Europe’s satellite empire locked tight.</p><p>Moreover, structural military and territorial rivalries never stopped beneath the smiling summits. Throughout the "Thaw", both superpowers accelerated hydrogen bomb testing, built 30-minute ICBMs after Sputnik (1957), and formed the 1955 Warsaw Pact. Even more dangerously, Khrushchev issued a six-month ultimatum in November 1958 demanding Western troops leave West Berlin—showing Moscow still used crisis pressure whenever it suited Kremlin goals.</p><p>Crucially, underlying ideological suspicion meant neither side ever disarmed or trusted the other’s motives: Washington spied with U-2s because it feared secret Soviet missiles, while Moscow crushed Hungary because it feared NATO encirclement.</p><p>Overall, while the May 1960 U-2 Crisis pulled the trigger on the collapse of the Paris Peace Summit, peaceful coexistence had already been hollowed out since 1956 by Soviet tank repression in Hungary, relentless missile rivalry, and unresolved tension over Berlin.</p>',
      },
    },
    four_corners: {
      prompt: 'What revealed the true limits of Khrushchev’s ‘Thaw’ between 1956 and 1960?',
      corners: [
        { label: 'Budapest Tanks (Nov 56)', summary: 'Proved Moscow would never allow satellites to quit Warsaw Pact.' },
        { label: 'Western Suez & Caution', summary: 'Showed the West would not risk nuclear war inside East Europe.' },
        { label: 'U-2 Spying & Lies (1960)', summary: 'Caught Washington spying secretly right before peace talks.' },
        { label: 'Paris Walkout (May 60)', summary: 'Ended summit diplomacy and froze East-West ties for JFK.' },
      ],
    },
  },
];

module.exports = { KT2_LESSONS };
