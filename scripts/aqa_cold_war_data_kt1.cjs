/**
 * Part 1 (KT1) Lesson Data (Lessons 1–4)
 * AQA GCSE (9–1) History Paper 1 Section B (8145/1B/C):
 * Conflict and tension between East and West, 1945–1972
 */

const KT1_LESSONS = [
  // ==========================================================================
  // LESSON 1 (KT 1.1): Ideological Rivalry, Yalta & Potsdam (1945) & Atom Bomb
  // ==========================================================================
  {
    id: 'lesson_1_1',
    num: '01',
    ktNum: 1,
    prefix: 'KT 1.1',
    thematic_strand: 'Superpower Diplomacy & Ideology',
    title: 'KT 1.1: Ideological Rivalry, Yalta & Potsdam (1945), Occupation Zones & the Atom Bomb',
    enquiry: 'Why did the wartime Grand Alliance crack apart between February and August 1945?',
    datesBadge: 'Feb–Aug 1945',
    topicLabel: 'Part 1 (KT1): The origins of the Cold War, 1945–1949',
    specification_anchor:
      '1.1 The end of the Second World War, Yalta, Potsdam and the atom bomb: Ideological differences between capitalism and communism and the end of the Grand Alliance; The Yalta Conference (February 1945) and Potsdam Conference (July 1945): occupation zones in Germany and Poland; Impact of the atomic bombs on Hiroshima and Nagasaki (August 1945) on superpower trust.',
    learning_objective:
      'Explain how deep ideological differences, disputes over Germany and Poland at Yalta and Potsdam, and the August 1945 atomic bombs shattered the Grand Alliance.',
    banner_image: '/images/aqa_cold_war/l01_banner_yalta_conference_1945.jpg',
    banner_caption:
      'Winston Churchill, Franklin D. Roosevelt, and Joseph Stalin seated around the Livadia Palace table at the Yalta Conference, February 1945 (NARA / Public Domain).',
    bridges: ['Ideological Clash', 'Yalta (Feb 1945)', 'New Leaders at Potsdam', 'Germany & Poland', 'Atom Bomb Shock'],
    stages: [
      {
        stage: 1,
        date: '1941–1945',
        title: 'Ideological Differences & the Grand Alliance',
        tag: '⚖️ TWO RIVAL SYSTEMS',
        actor: 'USA, Britain & Soviet Union',
        trigger: 'Shared hatred of Nazi Germany temporarily hid deep ideological mistrust.',
        desc: 'Ideological differences • capitalism • communism • Grand Alliance',
        connective: 'Held Britain, America, and the USSR together only until Hitler faced defeat.',
        question: 'Why was the wartime Grand Alliance built on fragile foundations?',
        level_4:
          'Deep ideological differences separated capitalist, democratic America and Britain from Stalin’s one-party communist dictatorship, so once Nazi Germany collapsed in May 1945, the Grand Alliance quickly dissolved.',
        image: '/images/aqa_cold_war/l01_b1_elbe_day_torgau_1945.jpg',
        image_alt: 'American and Soviet soldiers shaking hands at Torgau on the River Elbe in April 1945',
        caption:
          'American and Soviet troops meeting on the River Elbe in April 1945—a brief moment of warmth before Nazi defeat exposed bitter rivalry (US Army / Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1941–1945 • Capitalism vs Communism',
        vss_html:
          'Deep <strong>ideological differences</strong> between <strong>capitalism</strong> and <strong>communism</strong> doomed the <strong>Grand Alliance</strong> once Germany fell.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> In April 1945, American and Soviet soldiers clasped hands across a ruined bridge on Germany’s River Elbe. Since 1941, Britain, the United States, and the Soviet Union had fought Nazi Germany together as the <strong>Grand Alliance</strong>. Yet their partnership was a marriage of convenience forced solely by Adolf Hitler’s aggression.',
          '<span class="para-ref">[1.2]</span> Beneath the handshakes lay fierce <strong>ideological differences</strong>. America and Britain defended <strong>capitalism</strong>, private property, and multi-party elections. By contrast, Soviet dictator Joseph Stalin ruled through <strong>communism</strong>, state-owned industry, secret police, and one-party control. Stalin also remembered Western armies backing his enemies in 1918, leaving mutual distrust ready to erupt.',
        ],
      },
      {
        stage: 2,
        date: 'Feb 1945',
        title: 'The Yalta Conference & Allied Agreements',
        tag: '🤝 YALTA PROMISES',
        actor: 'Roosevelt, Churchill & Stalin',
        trigger: 'Yalta Conference (February 1945), sketching Europe’s post-war borders.',
        desc: 'Yalta Conference • February 1945 • occupation zones • Poland • United Nations',
        connective: 'Agreed to divide Germany and hold free elections, yet masked sharp tension over Poland.',
        question: 'What did the Big Three agree and dispute at Yalta in February 1945?',
        level_4:
          'At the February 1945 Yalta Conference, Roosevelt, Churchill, and Stalin agreed to split Germany into four occupation zones, launch the United Nations, and hold free elections in Eastern Europe, though Poland’s borders sparked friction.',
        image: '/images/aqa_cold_war/l01_b2_yalta_big_three_1945.jpg',
        image_alt: 'Winston Churchill, Franklin D. Roosevelt, and Joseph Stalin seated outdoors at Yalta in February 1945',
        caption:
          'Churchill, a visibly frail Roosevelt, and Stalin in the courtyard of Livadia Palace during the February 1945 Yalta Conference (Crown Copyright Expired / Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'YALTA CONFERENCE AGREEMENTS (FEB 1945)',
          steps: [
            { label: 'Germany', sub1: '4 occupation zones', sub2: 'Nazi trials' },
            { label: 'World Peace', sub1: 'United Nations', sub2: 'USSR vs Japan' },
            { label: 'Eastern Europe', sub1: 'Free elections', sub2: 'Poland split' },
          ],
        },
        vss_stat: 'Feb 1945 • 4 German Zones & UN Agreed',
        vss_html:
          'At the <strong>Yalta Conference</strong> (<strong>February 1945</strong>), the Big Three agreed four <strong>occupation zones</strong> and free elections, yet clashed over <strong>Poland</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> In <strong>February 1945</strong>, as Allied armies closed in on Berlin, the Big Three met at the <strong>Yalta Conference</strong> in Soviet Crimea. Franklin D. Roosevelt, Winston Churchill, and Stalin needed unity to finish the war. Stalin pledged to join the war against Japan three months after Germany surrendered.',
          '<span class="para-ref">[2.2]</span> Together, the leaders agreed to found a new peacekeeping United Nations and split defeated Germany into four <strong>occupation zones</strong>. They also signed a pledge promising free democratic elections across liberated Europe. However, bitter tension simmered beneath the smiles over <strong>Poland</strong>: Stalin demanded friendly communist neighbours to shield Russia from future invasion.',
        ],
      },
      {
        stage: 3,
        date: 'Apr–Jul 1945',
        title: 'From Yalta to Potsdam: Changing Faces',
        tag: '🔄 NEW LEADERS AT POTSDAM',
        actor: 'Harry S. Truman, Clement Attlee & Stalin',
        trigger: 'Roosevelt died in April 1945, replaced by blunt anti-communist Harry Truman.',
        desc: 'Potsdam Conference • July 1945 • Truman • Attlee • Red Army in Eastern Europe',
        connective: 'Replaced Roosevelt’s warmth with Truman’s suspicion just as Soviet troops held Eastern Europe.',
        question: 'Why had superpower relations soured before the Potsdam Conference opened?',
        level_4:
          'Between February and July 1945, Germany surrendered, Roosevelt died and was replaced by tough anti-communist President Harry Truman, while Stalin broke his Yalta promise by imposing a communist government on Poland.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Five Months That Changed History',
          title: 'What Changed Between Yalta (Feb 1945) and Potsdam (Jul 1945)?',
          default_index: 0,
          caption: 'Step through the three huge shifts that turned wary allies into cold rivals by July 1945.',
          steps: [
            {
              tab_label: '1. Hitler Defeated',
              date: 'May 1945',
              badge: 'Common Enemy Gone',
              color: '#b91c1c',
              title: 'Germany Surrendered on 8 May 1945',
              prose: 'Without a shared Nazi enemy to force cooperation, old suspicions between West and East surfaced immediately.',
              so_what: 'Once survival was guaranteed, wartime compromises lost their urgency.',
            },
            {
              tab_label: '2. New US & UK Leaders',
              date: 'Apr–Jul 1945',
              badge: 'Truman & Attlee',
              color: '#1d4ed8',
              title: 'Truman Replaced Roosevelt; Attlee Replaced Churchill',
              prose: 'Roosevelt died in April 1945, leaving inexperienced President Harry Truman determined to stand firm against Stalin. Mid-conference, Clement Attlee defeated Churchill in Britain’s election.',
              so_what: 'Personal trust vanished overnight as Truman took a blunt, uncompromising tone.',
            },
            {
              tab_label: '3. Red Army Control',
              date: 'Spring 1945',
              badge: 'Poland Broken',
              color: '#b45309',
              title: 'Soviet Troops Occupied Eastern Europe',
              prose: 'Stalin arrested non-communist Polish leaders and installed a pro-Soviet government in Warsaw, ignoring his Yalta pledge for free elections.',
              so_what: 'Truman viewed Stalin as an aggressive dictator breaking written wartime promises.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'clash',
          kicker: 'FIVE MONTHS OF RISING DISTRUST',
          top: { num: '5 MOS', sub: 'Yalta to Potsdam' },
          left: { icon: '🇺🇸', title: 'Truman Takes Over', sub: 'Roosevelt dies; tough stance' },
          right: { icon: '🚩', title: 'Red Army Stays Put', sub: 'Poland turns communist' },
        },
        vss_stat: 'Apr–Jul 1945 • Truman Replaces Roosevelt',
        vss_html:
          'Germany’s surrender, Roosevelt’s death, Truman’s bluntness, and Soviet control of <strong>Poland</strong> poisoned the <strong>Potsdam Conference</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Five dramatic months separated Yalta from the <strong>Potsdam Conference</strong> in <strong>July 1945</strong>. Germany surrendered on 8 May 1945, removing the shared Nazi enemy that had kept the allies together. Meanwhile, the Soviet Red Army remained stationed across Poland, Hungary, and eastern Germany, giving Stalin enormous leverage on the ground.',
          '<span class="para-ref">[3.2]</span> Leadership also transformed. Franklin Roosevelt died in April 1945, replaced by Vice-President Harry S. Truman, a blunt Missourian who deeply distrusted communism. Halfway through Potsdam, Clement Attlee replaced Churchill after a British election. Without Roosevelt’s charm, Truman and Stalin clashed bitterly over Soviet arrests of Polish democrats.',
        ],
      },
      {
        stage: 4,
        date: 'Jul 1945',
        title: 'Potsdam Disputes Over Germany & Poland',
        tag: '🗺️ OCCUPATION & REPARATIONS',
        actor: 'Truman, Stalin & Attlee at Cecilienhof',
        trigger: 'Disagreements over German reparations and Poland’s western Oder-Neisse border.',
        desc: 'Potsdam Conference • occupation zones in Germany • Poland • reparations clash',
        connective: 'Locked in Germany’s four-zone division while failing to agree on a united future.',
        question: 'Why did Germany and Poland cause fierce arguments at Potsdam?',
        level_4:
          'At the July 1945 Potsdam Conference, Stalin demanded crippling German reparations and expanded Poland’s border, whereas Truman refused to wreck Germany’s economy or accept rigged communist rule in Warsaw.',
        image: '/images/aqa_cold_war/l01_b3_potsdam_terrace_1945.jpg',
        image_alt: 'Winston Churchill, Harry S. Truman, and Joseph Stalin seated on the terrace at Cecilienhof Palace, Potsdam, July 1945',
        caption:
          'Churchill, Truman, and Stalin at Cecilienhof Palace in Potsdam, July 1945, where arguments over Germany and Poland hardened Cold War lines (Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Jul 1945 • Germany Split Into 4 Zones',
        vss_html:
          'At the <strong>Potsdam Conference</strong>, allies confirmed four <strong>occupation zones in Germany</strong> and Berlin, yet argued bitterly over reparations and <strong>Poland</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Meeting inside Cecilienhof Palace in shattered Berlin, the leaders finalised four <strong>occupation zones in Germany</strong>—run by Britain, France, the USA, and the USSR. Berlin itself, lying deep inside the Soviet zone, was also split into four sectors. Yet Truman and Stalin argued angrily over Germany’s economic future.',
          '<span class="para-ref">[4.2]</span> Having lost twenty-seven million Soviet citizens, Stalin demanded huge industrial reparations to rebuild Russia and keep Germany weak. Truman resisted, remembering how harsh reparations after 1919 had bred Hitler’s rise. They compromised by letting each power take reparations from its own zone, while angrily failing to settle democratic elections in <strong>Poland</strong>.',
        ],
      },
      {
        stage: 5,
        date: 'Aug 1945',
        title: 'Hiroshima, Nagasaki & Atomic Mistrust',
        tag: '☢️ ATOMIC DIPLOMACY',
        actor: 'Truman, Stalin & Japanese Civilians',
        trigger: 'Atomic bombs on Hiroshima and Nagasaki (August 1945) shocked Stalin.',
        desc: 'atomic bombs • Hiroshima • Nagasaki • August 1945 • superpower trust',
        connective: 'Ended the Second World War while triggering a secret nuclear arms race.',
        question: 'How did the atomic bombs of August 1945 damage superpower trust?',
        level_4:
          'Dropping atomic bombs on Hiroshima and Nagasaki in August 1945 proved America possessed terrifying nuclear supremacy, shattering superpower trust and convincing Stalin he must race to build a Soviet bomb.',
        image: '/images/aqa_cold_war/l01_b5_hiroshima_cloud_1945.jpg',
        image_alt: 'Official US Army Air Forces aerial photograph of the mushroom cloud rising over Hiroshima on 6 August 1945',
        caption:
          'The atomic mushroom cloud towering above Hiroshima on 6 August 1945—a terrifying weapon that transformed post-war diplomacy (USAAF / Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'gauge',
          percent: 90,
          statText: 'AUG 1945',
          gaugeLabel: 'ATOMIC SHOCK',
          ringColor: '#b91c1c',
          fromTitle: 'HIROSHIMA & NAGASAKI',
          fromSub: 'US monopoly kept secret',
          toTitle: 'SOVIET PARANOIA',
          toSub: 'Stalin orders crash bomb project',
        },
        vss_stat: '6 & 9 Aug 1945 • Superpower Trust Broken',
        vss_html:
          'The <strong>atomic bombs</strong> on <strong>Hiroshima</strong> and <strong>Nagasaki</strong> (<strong>August 1945</strong>) ended WWII yet shattered <strong>superpower trust</strong>.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> During the Potsdam talks, Truman casually told Stalin that America had tested a "new weapon of unusual destructive force". Stalin calmly wished him luck, though Soviet spies had already alerted Moscow. On 6 and 9 <strong>August 1945</strong>, American bombers dropped <strong>atomic bombs</strong> on <strong>Hiroshima</strong> and <strong>Nagasaki</strong>, killing over 200,000 Japanese civilians and forcing Japan’s surrender.',
          '<span class="para-ref">[5.2]</span> Those blasts shattered what remained of <strong>superpower trust</strong>. Truman hoped America’s nuclear monopoly would scare Stalin into backing down in Eastern Europe. Instead, Stalin felt betrayed by his ally’s secrecy and feared nuclear blackmail—ordering Soviet scientists to build their own bomb at breakneck speed.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Top Secret Yalta Far East Agreement (11 February 1945)',
        type: 'image',
        image: '/images/aqa_cold_war/l01_s1_yalta_document_1945.jpg',
        image_alt: 'Photographic scan of the typed Top Secret Yalta Far East Agreement signed by Stalin, Roosevelt, and Churchill',
        caption: 'Top Secret Yalta agreement signed by Stalin, Roosevelt, and Churchill on 11 February 1945 (NARA / Public Domain).',
        provenance: 'Official typed treaty signed by Joseph Stalin, Franklin D. Roosevelt, and Winston Churchill at Yalta, 11 February 1945.',
        question_badge: 'AQA Visual & Document Detail',
        question: 'Source A shows cooperation between the Big Three in February 1945. How do you know?',
        model_answer:
          'Source A carries the personal signatures of Stalin, Roosevelt, and Churchill beneath clear terms agreeing Soviet entry against Japan, proving they could still strike formal strategic bargains while Germany remained undefeated.',
        context:
          'At Yalta, Roosevelt prioritised bringing the Red Army into the Pacific War to save American lives, leading him to tolerate vague language over Eastern Europe.',
        discussion_prompt:
          'Why did urgent wartime survival force Roosevelt and Churchill to accept promises from Stalin they could not easily enforce?',
      },
      {
        letter: 'B',
        title: 'Winston Churchill’s Private Warning to Truman on Poland (May 1945)',
        type: 'text',
        quote:
          'An iron curtain is drawn down upon their front. We do not know what is going on behind. There seems little doubt that the whole of the regions east of the line Lübeck–Trieste will soon be completely in their hands.',
        provenance: 'Adapted from a private telegram sent by Prime Minister Winston Churchill to President Harry Truman, 12 May 1945.',
        question_badge: 'Early Suspicion',
        question: 'What does Source B reveal about British fears inside the Grand Alliance even in May 1945?',
        model_answer:
          'Source B reveals that just four days after Victory in Europe, Churchill privately warned Truman that Soviet forces were sealing off eastern Europe from Western eyes.',
        context:
          'Ten months before his famous public speech in Fulton, Churchill was already begging Truman not to pull American troops back from central Europe too quickly.',
        discussion_prompt:
          'How does Source B challenge the view that Cold War suspicion began only after Hiroshima?',
      },
      {
        letter: 'C',
        title: 'Truman, Stalin and Molotov at the Potsdam Table (July 1945)',
        type: 'image',
        image: '/images/aqa_cold_war/l01_s2_potsdam_truman_stalin_1945.jpg',
        image_alt: 'Harry Truman, James Byrnes, Joseph Stalin, and Vyacheslav Molotov seated across the Potsdam conference table in July 1945',
        caption: 'Truman, Secretary of State Byrnes, Stalin, and Foreign Minister Molotov facing each other at Cecilienhof Palace, July 1945 (NARA / Public Domain).',
        provenance: 'Official US Army Signal Corps photograph taken inside Cecilienhof Palace, Potsdam, July 1945.',
        question_badge: 'Provenance & Setting',
        question: 'How useful is Source C to a historian studying changes between Yalta and Potsdam?',
        model_answer:
          'Source C visibly shows Truman and Byrnes replacing Roosevelt’s team opposite Stalin and Molotov, helping a historian confirm the sharp personnel shift that removed earlier wartime warmth, though formal official photos hide the fierce arguments over reparations.',
        context:
          'Truman later wrote in his diary that dealing with Stalin was like bargaining with a tough machine politician who respected only strength.',
        discussion_prompt:
          'What can an official conference photograph reveal—and what must a historian check in diaries to uncover?',
      },
      {
        letter: 'D',
        title: 'Ruined Reichstag & Brandenburg Gate in Divided Berlin (July 1945)',
        type: 'image',
        image: '/images/aqa_cold_war/l01_s4_berlin_ruins_1945.jpg',
        image_alt: 'Bombed-out Brandenburg Gate and shattered buildings in central Berlin, July 1945',
        caption: 'Shattered central Berlin in July 1945, shortly before Allied troops partitioned the ruined capital into four occupation zones (Public Domain).',
        provenance: 'Archival press photograph of central Berlin following the May 1945 German surrender.',
        question_badge: 'Context of Occupation',
        question: 'What does Source D suggest about the practical problem facing the four occupying powers in Berlin?',
        model_answer:
          'Source D shows total physical devastation across Berlin’s streets and landmarks, explaining why Stalin demanded massive German reparations while Truman feared starving Germans would collapse into chaos or communism.',
        context:
          'Britain, France, and the USA had to ship food and fuel across Soviet-held eastern Germany just to keep their Berlin sectors alive.',
        discussion_prompt:
          'Why did placing a four-power capital deep inside the Soviet zone create a built-in crisis point?',
      },
      {
        letter: 'E',
        title: 'Atomic Cloud Rising Over Nagasaki (9 August 1945)',
        type: 'image',
        image: '/images/aqa_cold_war/l01_s5_nagasaki_cloud_1945.jpg',
        image_alt: 'Enormous atomic mushroom cloud rising above Nagasaki, Japan on 9 August 1945',
        caption: 'The atomic cloud rising above Nagasaki on 9 August 1945, three days after Hiroshima (USAAF / Public Domain).',
        provenance: 'Official US Army Air Forces photograph taken from a B-29 observation aircraft over Nagasaki, 9 August 1945.',
        question_badge: 'Impact & Consequences',
        question: 'How does Source E help explain why superpower trust collapsed after August 1945?',
        model_answer:
          'Source E captures the unprecedented destructive power of America’s second atomic strike in four days, explaining why Stalin saw Hiroshima and Nagasaki as a warning aimed at Moscow as much as Tokyo.',
        context:
          'Soviet marshals immediately accelerated espionage and uranium mining so the USSR would not remain vulnerable to US nuclear intimidation.',
        discussion_prompt:
          'Did Hiroshima and Nagasaki make peace safer in 1945, or did they guarantee a nuclear arms race?',
      },
    ],
    vocab: [
      { term: 'Capitalism', definition: 'An economic and political system based on private business ownership, free markets, and multi-party democracy.' },
      { term: 'Communism', definition: 'A system where the state owns all land and industry and a single Communist Party rules without political opposition.' },
      { term: 'Grand Alliance', definition: 'The wartime partnership between Britain, the USA, and the USSR from 1941 to 1945 formed to defeat Nazi Germany.' },
      { term: 'Yalta Conference', definition: 'The February 1945 summit in Crimea where Roosevelt, Churchill, and Stalin planned Germany’s division and the United Nations.' },
      { term: 'Potsdam Conference', definition: 'The July–August 1945 summit near Berlin where Truman, Attlee, and Stalin clashed over German reparations and Poland.' },
      { term: 'Occupation zones', definition: 'The four separate territories into which defeated Germany and Berlin were divided and governed by the USSR, USA, Britain, and France.' },
      { term: 'Reparations', definition: 'Machinery, goods, and money demanded from defeated Germany to pay for wartime destruction, especially in the USSR.' },
      { term: 'Atomic bomb', definition: 'A devastating nuclear weapon first used by the USA on Hiroshima and Nagasaki in August 1945, ending WWII and sparking mistrust.' },
    ],
    vocab_cloze_text:
      'Although Britain, the USA, and the USSR formed the [Grand Alliance] to crush Hitler, deep conflict divided Western [Capitalism] from Soviet [Communism]. At the [Yalta Conference] in February 1945, leaders sketched four German [Occupation zones], yet arguments over Polish borders and [Reparations] darkened the [Potsdam Conference] in July. When America dropped the [Atomic bomb] on Hiroshima and Nagasaki in August 1945, superpower trust collapsed.',
    do_now: [
      { stage: 1, question: 'Which country did Germany invade on 1 September 1939, starting the Second World War in Europe?', answer: 'Poland', explanation: 'Germany invaded Poland from the west while the USSR invaded from the east under the 1939 Nazi-Soviet Pact.' },
      { stage: 1, question: 'In which year did the Bolshevik Revolution bring a Communist government to power in Russia?', answer: '1917', explanation: 'Lenin’s Bolsheviks seized power in October 1917, creating deep Western hostility toward Soviet communism.' },
      { stage: 2, question: 'Which pact did Stalin and Hitler sign in August 1939 before dividing Eastern Europe?', answer: 'The Nazi-Soviet Pact', explanation: 'Stalin signed the non-aggression pact with Hitler because he distrusted Britain and France.' },
      { stage: 2, question: 'In which month and year did Nazi Germany invade the Soviet Union, forcing Stalin to ally with Britain?', answer: 'June 1941', explanation: 'Hitler’s Operation Barbarossa broke the 1939 pact and pushed the USSR into the Allied camp.' },
      { stage: 3, question: 'Which event in December 1941 brought the United States directly into the Second World War?', answer: 'The attack on Pearl Harbor', explanation: 'Japan bombed the US Pacific fleet at Pearl Harbor on 7 December 1941.' },
      { stage: 3, question: 'Who led the Soviet Union throughout the Second World War?', answer: 'Joseph Stalin', explanation: 'Stalin ruled the USSR as totalitarian dictator from the late 1920s until 1953.' },
      { stage: 4, question: 'Who was the Prime Minister who led Britain through most of the Second World War until July 1945?', answer: 'Winston Churchill', explanation: 'Churchill formed the wartime coalition in May 1940 before losing the July 1945 election to Clement Attlee.' },
      { stage: 4, question: 'Which country suffered roughly 27 million dead fighting Nazi Germany between 1941 and 1945?', answer: 'The Soviet Union', explanation: 'Vast Soviet war deaths explain Stalin’s post-war obsession with secure border states.' },
      { stage: 5, question: 'In which city did Hitler’s Nazi regime collapse in May 1945?', answer: 'Berlin', explanation: 'The Soviet Red Army captured Berlin in May 1945, forcing unconditional German surrender.' },
      { stage: 5, question: 'Which British-US-French amphibious invasion opened the Western Front in France in June 1944?', answer: 'D-Day', explanation: 'Delays in launching D-Day until 1944 had frustrated Stalin while the USSR bore the brunt of German armies.' },
    ],
    quiz: [
      { stage: 1, q: 'Why did Britain, the USA, and the USSR form the Grand Alliance in 1941?', options: ['To defeat their shared enemy, Nazi Germany', 'Because they shared identical economic beliefs', 'To conquer China together', 'Because Stalin joined NATO'], a: 'To defeat their shared enemy, Nazi Germany', explanation: 'Only the common threat of Nazi Germany united capitalist democracies and communist Russia.' },
      { stage: 1, q: 'Which core principle defines Western capitalism compared with Soviet communism?', options: ['Private property and multi-party elections', 'One-party state ownership of all factories', 'Banning independent newspapers', 'Abolishing all private businesses'], a: 'Private property and multi-party elections', explanation: 'Capitalist democracies protected private business, free trade, and multi-party voting.' },
      { stage: 1, q: 'Why did Stalin harbour deep historical suspicion of Britain and the USA before 1945?', options: ['Western armies backed his anti-communist rivals in 1918', 'Britain invaded Moscow in 1941', 'The USA attacked Leningrad in 1939', 'Churchill signed the 1939 pact with Hitler'], a: 'Western armies backed his anti-communist rivals in 1918', explanation: 'Western intervention in the Russian Civil War left lasting Soviet mistrust.' },
      { stage: 1, q: 'What happened on the River Elbe in April 1945?', options: ['American and Soviet troops met as Germany neared defeat', 'Churchill delivered his Iron Curtain speech', 'The Berlin Airlift began', 'Stalin tested an atomic bomb'], a: 'American and Soviet troops met as Germany neared defeat', explanation: 'US and Soviet troops met at Torgau in April 1945 shortly before Germany surrendered.' },
      { stage: 2, q: 'Where and when did Roosevelt, Churchill, and Stalin meet for the Yalta Conference?', options: ['Crimea in February 1945', 'Berlin in July 1945', 'Fulton in March 1946', 'Geneva in July 1954'], a: 'Crimea in February 1945', explanation: 'The Yalta Conference met at Livadia Palace in Crimea in February 1945.' },
      { stage: 2, q: 'What did the Big Three agree at Yalta about defeated Germany?', options: ['To divide Germany into four occupation zones', 'To unite Germany with Poland', 'To hand all of Germany to France', 'To abolish Berlin immediately'], a: 'To divide Germany into four occupation zones', explanation: 'Britain, France, the USA, and the USSR each took an occupation zone in Germany.' },
      { stage: 2, q: 'What did Stalin promise at Yalta regarding the war in the Pacific?', options: ['To join the war against Japan after Germany fell', 'To hand Korea to Britain', 'To disarm the Red Army in 1945', 'To let US troops occupy Moscow'], a: 'To join the war against Japan after Germany fell', explanation: 'Stalin pledged to fight Japan three months after Germany surrendered.' },
      { stage: 2, q: 'Which Eastern European country caused the sharpest argument at Yalta?', options: ['Poland', 'Spain', 'Norway', 'Switzerland'], a: 'Poland', explanation: 'Stalin insisted on a pro-Soviet government in Poland, clashing with Western calls for free elections.' },
      { stage: 3, q: 'Who replaced Franklin D. Roosevelt as US President before the Potsdam Conference?', options: ['Harry S. Truman', 'Dwight D. Eisenhower', 'John F. Kennedy', 'Richard Nixon'], a: 'Harry S. Truman', explanation: 'Roosevelt died in April 1945, making Vice-President Harry S. Truman president.' },
      { stage: 3, q: 'Who replaced Winston Churchill midway through the Potsdam Conference in July 1945?', options: ['Clement Attlee', 'Neville Chamberlain', 'Anthony Eden', 'Harold Macmillan'], a: 'Clement Attlee', explanation: 'Labour leader Clement Attlee won the July 1945 British general election.' },
      { stage: 3, q: 'Why was Harry Truman far tougher toward Stalin than Roosevelt had been?', options: ['He deeply distrusted communism and felt Stalin broke Yalta pledges', 'He wanted Stalin to conquer Western Europe', 'He admired the Soviet one-party system', 'He needed Soviet troops to invade Britain'], a: 'He deeply distrusted communism and felt Stalin broke Yalta pledges', explanation: 'Truman took a blunt anti-communist line after Stalin imposed communist rule in Poland.' },
      { stage: 3, q: 'Why did the surrender of Germany in May 1945 weaken Allied unity?', options: ['The shared Nazi threat holding them together was gone', 'Germany joined the Soviet Union immediately', 'America withdrew from the United Nations', 'France declared war on Britain'], a: 'The shared Nazi threat holding them together was gone', explanation: 'Once Hitler fell, there was no common enemy forcing West and East to compromise.' },
      { stage: 4, q: 'Which capital city inside the Soviet zone was also split into four Allied sectors at Potsdam?', options: ['Berlin', 'Warsaw', 'Prague', 'Vienna'], a: 'Berlin', explanation: 'Berlin lay deep inside the Soviet zone but was split into US, British, French, and Soviet sectors.' },
      { stage: 4, q: 'Why did Truman oppose Stalin’s demand for massive German reparations at Potsdam?', options: ['He feared ruining Germany’s economy would breed extremism or communism', 'He wanted Germany to pay Japan instead', 'He believed the USSR had suffered no war damage', 'He wanted to abolish all German factories'], a: 'He feared ruining Germany’s economy would breed extremism or communism', explanation: 'Truman remembered how post-1919 economic collapse had helped Hitler rise.' },
      { stage: 4, q: 'How did the allies settle the reparations row at Potsdam in July 1945?', options: ['Each occupying power took reparations from its own zone', 'Britain paid all Soviet war debts', 'Germany paid zero reparations anywhere', 'Poland received every German factory'], a: 'Each occupying power took reparations from its own zone', explanation: 'Each power collected reparations from its own zone, deepening Germany’s economic split.' },
      { stage: 4, q: 'Why did Stalin insist on controlling Poland’s borders and government?', options: ['To create a friendly buffer zone against future German invasion', 'To gain warm-water ports in France', 'To adopt Western capitalism in Warsaw', 'To hand Eastern Poland to Britain'], a: 'To create a friendly buffer zone against future German invasion', explanation: 'After two German invasions via Poland, Stalin demanded loyal communist regimes along Soviet borders.' },
      { stage: 5, q: 'Which two Japanese cities were struck by American atomic bombs in August 1945?', options: ['Hiroshima and Nagasaki', 'Tokyo and Kyoto', 'Osaka and Yokohama', 'Sapporo and Okinawa'], a: 'Hiroshima and Nagasaki', explanation: 'The USA bombed Hiroshima on 6 August and Nagasaki on 9 August 1945.' },
      { stage: 5, q: 'How did Stalin already know about America’s atomic weapon before Truman mentioned it at Potsdam?', options: ['Soviet spies inside the Manhattan Project had alerted Moscow', 'Truman mailed him blueprints in 1943', 'Churchill broadcast details on BBC radio', 'Japan informed Stalin in 1944'], a: 'Soviet spies inside the Manhattan Project had alerted Moscow', explanation: 'Soviet intelligence agents had infiltrated the top-secret American nuclear programme.' },
      { stage: 5, q: 'What effect did the August 1945 atomic bombings have on superpower trust?', options: ['Stalin felt threatened by nuclear blackmail and rushed a Soviet bomb', 'Stalin disbanded the Red Army immediately', 'Truman shared nuclear weapons freely with Moscow', 'Both powers abolished all military forces'], a: 'Stalin felt threatened by nuclear blackmail and rushed a Soviet bomb', explanation: 'America’s nuclear secrecy convinced Stalin to race urgently for a Soviet atomic bomb.' },
      { stage: 5, q: 'Approximately how many civilians died in Hiroshima and Nagasaki in August 1945?', options: ['Over 200,000 people', 'Around 5,000 people', 'Roughly 20,000 people', 'Over 10 million people'], a: 'Over 200,000 people', explanation: 'The bombings killed over 200,000 people and forced Japan’s surrender in August 1945.' },
    ],
    exam_practice: {
      q1: {
        sourceRef: 'A',
        question: 'Source A shows cooperation between the Big Three in February 1945. How do you know? Explain your answer using Source A and your contextual knowledge. [4 marks]',
        tier_l1: 'Source A is a signed paper from Yalta. It has the names of Stalin, Roosevelt, and Churchill at the bottom showing they agreed things together.',
        tier_l2: 'Source A shows cooperation because it carries the signatures of Stalin, Roosevelt, and Churchill beneath clear terms agreeing Soviet entry against Japan. From my contextual knowledge, at the February 1945 Yalta Conference the Big Three also agreed to divide Germany into four zones and launch the United Nations.',
        tier_l4:
          '<p>Source A clearly demonstrates wartime cooperation because it preserves the signed, top-secret agreement bearing the authentic signatures of Joseph Stalin, Franklin D. Roosevelt, and Winston Churchill at Yalta on 11 February 1945. The formal clauses bind the Soviet Union to join the war against Japan once Germany surrendered. From contextual knowledge, Roosevelt urgently sought Soviet military help to save American lives in the Pacific, which encouraged the Big Three to compromise at Yalta over four German occupation zones, the founding of the United Nations, and promises of free elections in liberated Europe—even while tensions over Poland simmered underneath.</p>',
      },
      q3: {
        question: 'Write an account of how the Yalta and Potsdam Conferences and the atomic bomb led to a breakdown in superpower trust in 1945. [8 marks]',
        tier_l1: 'At Yalta in February 1945 Roosevelt, Churchill, and Stalin agreed to split Germany and hold elections in Poland. Then Roosevelt died and Truman replaced him at Potsdam, where they argued and the atom bomb made Stalin suspicious.',
        tier_l2: 'Superpower trust broke down across three stages in 1945. At Yalta in February, ideological differences over Poland already caused tension despite agreements on Germany’s four zones. By the Potsdam Conference in July, Hitler was defeated, Truman had replaced Roosevelt, and Stalin refused to allow free elections in Poland, causing bitter rows over German reparations. Finally, dropping atomic bombs on Hiroshima and Nagasaki in August 1945 terrified Stalin and sparked a nuclear arms race.',
        tier_l4:
          '<p>Superpower trust collapsed across three connected turning points between February and August 1945 as wartime necessity gave way to ideological rivalry. First, beneath surface agreements at the February 1945 Yalta Conference—including four occupation zones in Germany and plans for the United Nations—sharp friction emerged over Poland. While Britain and America demanded democratic elections, Stalin insisted on a friendly pro-Soviet regime in Warsaw to shield Russia from future invasion, exposing conflicting goals that only the shared Nazi enemy kept contained.</p><p>Second, by the Potsdam Conference in July 1945, the strategic landscape had shifted dramatically. Germany’s May surrender removed the glue holding the Grand Alliance together, while Franklin Roosevelt’s death brought anti-communist Harry Truman to the table alongside Soviet armies already occupying Eastern Europe. When Stalin arrested non-communist Polish leaders and demanded crippling German industrial reparations, Truman blocked him, fearing another broken German economy like post-1919 would breed extremism. Deadlock forced each power to extract reparations only from its own zone, deepening Germany’s division.</p><p>Finally, America’s secret development and use of atomic bombs on Hiroshima and Nagasaki in August 1945 shattered remaining trust. Truman hoped nuclear supremacy would intimidate Stalin into concessions, yet keeping the weapon secret convinced Stalin he faced Western atomic blackmail, driving him to launch a crash Soviet nuclear programme and harden Moscow’s grip across Eastern Europe.</p>',
      },
      q4: {
        question: '"The main reason superpower trust broke down in 1945 was the dropping of the atomic bomb." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree partly because the atomic bomb on Hiroshima and Nagasaki scared Stalin so he tried to make his own bomb. However, they also argued at Yalta and Potsdam over Poland and Truman did not trust communism.',
        tier_l2: 'The atomic bombs dropped on Hiroshima and Nagasaki in August 1945 damaged superpower trust severely because Truman kept the weapon secret from Stalin at Potsdam, convincing Stalin he needed his own nuclear weapons. However, ideological differences between capitalism and communism already divided the Grand Alliance before 1945. Furthermore, fierce clashes at Yalta and Potsdam over Poland’s government and German reparations broke wartime unity even before Hiroshima. Overall, deep ideological rivalry and Potsdam disagreements mattered more than the atom bomb alone.',
        tier_l4:
          '<p>America’s use of atomic bombs on Hiroshima and Nagasaki in August 1945 undeniably dealt a devastating blow to superpower trust. Although Soviet spies had warned Moscow, Truman’s refusal to share nuclear technology with a wartime ally—coupled with his cryptic hint at Potsdam—convinced Stalin that Washington intended to use nuclear monopoly as diplomatic blackmail in Eastern Europe. Within days of Hiroshima, Stalin ordered Soviet scientists to build a rival bomb at all costs, transforming political friction into an existential military race.</p><p>However, blaming the 1945 breakdown solely on the atomic bomb ignores deeper ideological differences that poisoned relations long before August. American capitalism and multi-party democracy stood fundamentally opposed to Stalin’s one-party communist dictatorship. Stalin never forgot Western military intervention against the Bolsheviks in 1918, while Western leaders remembered Stalin’s 1939 pact with Hitler. The Grand Alliance formed in 1941 purely to survive Nazi conquest; once Germany surrendered in May 1945, that unifying glue dissolved immediately.</p><p>Equally decisive were the concrete territorial and political clashes at Yalta and Potsdam over Poland and Germany. Even at Yalta in February 1945, Stalin and Churchill argued fiercely over whether Poland’s post-war borders and government would answer to Moscow or London. By the July 1945 Potsdam Conference—weeks before Hiroshima—relations had already soured sharply. Roosevelt’s death handed American leadership to blunt, suspicious Harry Truman, while Stalin broke his Yalta promise of free elections by installing communist control in Warsaw. Meanwhile, bitter rows over Soviet demands for crippling German reparations forced the allies to manage their four occupation zones separately.</p><p>Crucially, these factors fed one another in a destructive spiral. Underlying ideological distrust made Truman unwilling to yield on Poland or share nuclear secrets, while Stalin’s paranoia after Hiroshima reinforced his determination to lock down Eastern Europe as a buffer zone.</p><p>Overall, while the atomic bomb dramatically accelerated nuclear suspicion and ended any hope of post-war cooperation, it was not the root cause of the breakdown. Superpower trust cracked primarily because victory in May 1945 removed the Grand Alliance’s common enemy, exposing irreconcilable ideological aims and concrete disputes over Poland and Germany that were already breaking the alliance apart at Potsdam.</p>',
      },
    },
    four_corners: {
      prompt: 'What did most damage to superpower trust between February and August 1945?',
      corners: [
        { label: 'Atomic Bombs', summary: 'Hiroshima and Nagasaki secrecy scared Stalin into a nuclear race.' },
        { label: 'Poland & Red Army', summary: 'Soviet occupation broke Yalta free-election promises.' },
        { label: 'New Leaders (Truman)', summary: 'Roosevelt’s death ended personal warmth at Potsdam.' },
        { label: 'Capitalism vs Communism', summary: 'Once Hitler fell, rival ideologies could not coexist.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 2 (KT 1.2): Iron Curtain, Eastern Europe & Tito's Yugoslavia
  // ==========================================================================
  {
    id: 'lesson_1_2',
    num: '02',
    ktNum: 1,
    prefix: 'KT 1.2',
    thematic_strand: 'Soviet Expansion & Satellite States',
    title: 'KT 1.2: The Iron Curtain, Soviet Expansion in Eastern Europe & Tito’s Yugoslavia (1945–48)',
    enquiry: 'How did Stalin seal Eastern Europe behind an Iron Curtain—and why did Tito break free?',
    datesBadge: '1945–1948',
    topicLabel: 'Part 1 (KT1): The origins of the Cold War, 1945–1949',
    specification_anchor:
      '1.2 The Iron Curtain, Soviet expansion and Yugoslavia: Churchill’s Iron Curtain speech (March 1946) and Soviet expansion in Eastern Europe; Tito’s Yugoslavia (1948): independent communism and split with Stalin.',
    learning_objective:
      'Explain how Churchill’s March 1946 Iron Curtain speech reflected Soviet expansion across Eastern Europe, and why Tito’s Yugoslavia split from Stalin in 1948.',
    banner_image: '/images/aqa_cold_war/l02_banner_churchill_truman_fulton_1946.jpg',
    banner_caption:
      'Winston Churchill and President Harry Truman travelling by train to Fulton, Missouri, where Churchill delivered his Iron Curtain speech on 5 March 1946 (NARA / Public Domain).',
    bridges: ['Iron Curtain Speech', 'Salami Tactics', 'Prague Coup (1948)', 'Satellite Buffer', 'Tito’s Split (1948)'],
    stages: [
      {
        stage: 1,
        date: '5 Mar 1946',
        title: 'Churchill’s Iron Curtain Speech',
        tag: '🎙️ FULTON WARNING',
        actor: 'Winston Churchill & Harry Truman',
        trigger: 'Churchill’s Iron Curtain speech (March 1946), naming Europe’s division.',
        desc: 'Churchill’s Iron Curtain speech • March 1946 • Fulton, Missouri • Stalin reaction',
        connective: 'Publicly sounded the alarm in America while provoking fury in Moscow.',
        question: 'Why did Churchill’s March 1946 Iron Curtain speech mark a turning point?',
        level_4:
          'Delivered with Truman seated beside him in Fulton in March 1946, Churchill’s Iron Curtain speech warned Americans that Soviet tyranny had split Europe from Stettin to Trieste, prompting Stalin to brand Churchill a warmonger.',
        image: '/images/aqa_cold_war/l02_b1_iron_curtain_speech_1946.jpg',
        image_alt: 'Winston Churchill speaking at Westminster College in Fulton, Missouri on 5 March 1946',
        caption:
          'Winston Churchill delivering his "Sinews of Peace" (Iron Curtain) address at Westminster College, Fulton, on 5 March 1946 (US Federal Record / Public Domain).',
        vss_mode: 'photo',
        vss_stat: '5 Mar 1946 • Stettin to Trieste',
        vss_html:
          '<strong>Churchill’s Iron Curtain speech</strong> (<strong>March 1946</strong>) warned that Soviet police states had divided Europe from the Baltic to the Adriatic.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> On 5 <strong>March 1946</strong>, former British Prime Minister Winston Churchill stepped onto a college stage in Fulton, Missouri, with President Truman sitting quietly behind him. Speaking to forty thousand listeners and global radio audiences, <strong>Churchill’s Iron Curtain speech</strong> declared that an "iron curtain" had descended across Europe from Stettin on the Baltic to Trieste on the Adriatic.',
          '<span class="para-ref">[1.2]</span> Churchill accused Moscow of installing police governments across ancient European capitals—Warsaw, Berlin, Prague, and Budapest—and urged an Anglo-American alliance to halt Soviet power. Within days, an enraged Stalin compared Churchill to Hitler and accused him of plotting war, ending polite wartime language forever.',
        ],
      },
      {
        stage: 2,
        date: '1945–1947',
        title: 'Soviet Expansion in Eastern Europe',
        tag: '🍰 SALAMI TACTICS',
        actor: 'Stalin & Local Communist Parties',
        trigger: 'Salami tactics, slicing away non-communist rivals piece by piece.',
        desc: 'Soviet expansion in Eastern Europe • Red Army • rigged elections • secret police',
        connective: 'Turned liberated countries into loyal Soviet satellite states despite Yalta promises.',
        question: 'How did Stalin carry out Soviet expansion in Eastern Europe?',
        level_4:
          'Backed by Red Army garrisons, Stalin achieved Soviet expansion in Eastern Europe through "salami tactics"—using coalition governments, secret police arrests, censorship, and rigged elections to crush rivals in Poland, Romania, Bulgaria, and Hungary.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Hungarian Leader Mátyás Rákosi’s Method',
          title: 'How "Salami Tactics" Built Soviet Satellite States (1945–48)',
          default_index: 0,
          caption: 'Follow the four repeatable steps Stalin used to replace multi-party coalitions with one-party communist control.',
          steps: [
            {
              tab_label: '1. Red Army & Ministries',
              date: '1945',
              badge: 'Control the Police',
              color: '#b91c1c',
              title: 'Join Coalitions While Seizing Interior Ministries',
              prose: 'Local communists joined broad anti-Nazi coalitions but insisted on running the police, army, and radio under Red Army protection.',
              so_what: 'Controlling the police let communists arrest opponents legally.',
            },
            {
              tab_label: '2. Slice Opponents',
              date: '1946–47',
              badge: 'Arrest & Exile',
              color: '#b45309',
              title: 'Brand Non-Communists as "Fascist Traitors"',
              prose: 'Rival peasant and socialist parties were accused of treason, banned, or driven into exile one slice at a time—just like slicing salami.',
              so_what: 'Moderate politicians could not unite before each group fell.',
            },
            {
              tab_label: '3. Rigged Polls',
              date: '1947–48',
              badge: 'One-Party Rule',
              color: '#7c2d12',
              title: 'Stage Rigged Single-List Elections',
              prose: 'By 1947 in Poland and Hungary, intimidated voters faced single communist-dominated lists, sealing total Soviet loyalty.',
              so_what: 'Moscow gained an obedient protective buffer zone across Eastern Europe.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'SOVIET EXPANSION: SALAMI TACTICS',
          steps: [
            { label: 'Step 1: Police', sub1: 'Red Army backs', sub2: 'Interior ministry' },
            { label: 'Step 2: Arrests', sub1: 'Ban rivals as', sub2: '“Fascist traitors”' },
            { label: 'Step 3: Rig Votes', sub1: '1947–48 polls', sub2: 'One-party bloc' },
          ],
        },
        vss_stat: '1945–1948 • Poland, Hungary, Romania, Bulgaria',
        vss_html:
          '<strong>Soviet expansion in Eastern Europe</strong> used Red Army pressure, secret police, and rigged votes to build loyal satellite states.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Churchill’s warning reflected rapid <strong>Soviet expansion in Eastern Europe</strong>. Determined never again to let invaders cross Soviet borders, Stalin used the occupying Red Army to build a buffer zone of obedient satellite states. Rather than seizing power violently overnight, local communists used what Hungarian leader Mátyás Rákosi called "salami tactics"—slicing away rival parties piece by piece.',
          '<span class="para-ref">[2.2]</span> First, communists joined coalition governments while grabbing control of the police, army, and radio. In Romania and Bulgaria, monarchs were ousted and opposition leaders executed. In Poland’s January 1947 election, security forces jailed thousands of Peasant Party campaigners before announcing an eighty per cent communist landslide. By late 1947, Hungary too was under one-party rule.',
        ],
      },
      {
        stage: 3,
        date: 'Feb 1948',
        title: 'The Czechoslovak Coup Completes the Bloc',
        tag: '🇨🇿 PRAGUE FALLS',
        actor: 'Klement Gottwald & Jan Masaryk',
        trigger: 'Czechoslovakia, Eastern Europe’s last democracy, fell to a communist coup in February 1948.',
        desc: 'Czechoslovakia • Prague Coup • Klement Gottwald • Western shock',
        connective: 'Ended democracy across Eastern Europe and convinced the West that Stalin aimed to expand further.',
        question: 'Why did the February 1948 Prague coup shock Western governments so deeply?',
        level_4:
          'Czechoslovakia had been Eastern Europe’s sole surviving democracy, so when Klement Gottwald’s armed militias seized Prague in February 1948 and Foreign Minister Jan Masaryk died mysteriously, Western leaders rushed to build military alliances.',
        image: '/images/aqa_cold_war/l02_b3_gottwald_prague_1948.jpg',
        image_alt: 'Czechoslovak Communist leader Klement Gottwald greeting officials in Prague, 1948',
        caption:
          'Klement Gottwald in Prague, 1948, after communist armed militias toppled Czechoslovakia’s last democratic coalition government (CC0 / Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Feb 1948 • Last Eastern Democracy Falls',
        vss_html:
          'In February 1948, <strong>Klement Gottwald</strong> seized power in Prague, completing <strong>Soviet expansion in Eastern Europe</strong> and shocking the West.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> By early 1948, only one country east of Germany still kept genuine democratic freedom: Czechoslovakia. Unlike its neighbours, Czechoslovakia had held fair 1946 elections and hoped to bridge East and West. Yet when democratic ministers protested against communist packing of the police force in February 1948, Communist Prime Minister Klement Gottwald struck decisively.',
          '<span class="para-ref">[3.2]</span> Armed communist workers’ militias marched through Prague, seizing newspapers and ministries while Red Army units massed near the border. Twelve non-communist ministers resigned, and weeks later popular democratic Foreign Minister Jan Masaryk plunged to his death from a ministry window. Czechoslovakia’s fall convinced London and Washington that democracy anywhere in Europe faced immediate peril.',
        ],
      },
      {
        stage: 4,
        date: '1945–1948',
        title: 'Mapping Europe’s Divided Spheres',
        tag: '🗺️ EAST VS WEST MAP',
        actor: 'Eastern Bloc vs Western Europe',
        trigger: 'By 1948, two armed and ideologically sealed camps faced each other across central Europe.',
        desc: 'satellite states • buffer zone • Stettin to Trieste • Tito exception',
        connective: 'Revealed how completely Europe’s political map had hardened—with one dramatic exception in the Balkans.',
        question: 'How did the map of Europe reflect both Soviet strength and hidden cracks by 1948?',
        level_4:
          'By 1948, Moscow dominated a continuous eastern satellite bloc from Poland to Bulgaria, yet Yugoslavia stood out in yellow as a defiant communist state outside Stalin’s control.',
        image: '/images/aqa_cold_war/atlas/aqa_cold_war_era_1_divided_europe_1945_1949.svg',
        image_alt: 'Reference map of Divided Europe 1945 to 1949 showing the Iron Curtain, Soviet satellite bloc, and Tito’s independent Yugoslavia',
        caption:
          'Reference Map: Divided Europe (1945–1949) showing Churchill’s Iron Curtain line, Soviet satellite states, and Tito’s independent Yugoslavia (Hub GIS Studio).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: 'STALIN’S VIEW',
          rightHeader: 'WESTERN VIEW',
          leftItems: [
            { title: 'Security Buffer', sub: '27m Soviet war dead' },
            { title: 'Loyal Regimes', sub: 'No anti-Soviet attacks' },
          ],
          rightItems: [
            { title: 'Broken Yalta', sub: 'Free polls denied' },
            { title: 'Expansion Threat', sub: 'Prague coup proves greed' },
          ],
        },
        vss_stat: '1948 Map • 1 Satellite Bloc, 1 Balkan Rebel',
        vss_html:
          'By 1948, Moscow ruled a vast buffer zone across Eastern Europe—yet <strong>Yugoslavia</strong> broke Moscow’s monopoly.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Look at the map of Europe in 1948. Seven countries—East Germany, Poland, Czechoslovakia, Hungary, Romania, Bulgaria, and Albania—formed a solid Soviet buffer along Russia’s western border. To Stalin, this belt was defensive insurance against another German invasion; to Western leaders, it looked like ruthless empire-building trampling Yalta’s free-election pledges.',
          '<span class="para-ref">[4.2]</span> Yet Moscow’s eastern empire was never quite as uniform as Western observers feared. Unlike Polish or Hungarian leaders flown home in Soviet planes, one Balkan communist leader had liberated his own country from Nazi occupation—and had zero intention of taking orders from the Kremlin.',
        ],
      },
      {
        stage: 5,
        date: 'Jun 1948',
        title: 'Tito’s Yugoslavia: Split With Stalin',
        tag: '⭐ INDEPENDENT COMMUNISM',
        actor: 'Marshal Josip Broz Tito & Stalin',
        trigger: 'Tito’s Yugoslavia (1948) rejected Soviet interference and split from Stalin.',
        desc: 'Tito’s Yugoslavia • 1948 • independent communism • split with Stalin',
        connective: 'Proved communism was not completely united under Moscow, prompting brutal purges elsewhere.',
        question: 'Why did Tito’s Yugoslavia split with Stalin in June 1948?',
        level_4:
          'Because Marshal Josip Broz Tito’s partisan army had freed Yugoslavia without Red Army help, Tito refused Soviet economic exploitation and espionage, causing his split with Stalin in June 1948 as an example of independent communism.',
        image: '/images/aqa_cold_war/l02_b5_tito_yugoslavia_1948.jpg',
        image_alt: 'Archival portrait of Marshal Josip Broz Tito of Yugoslavia in 1949',
        caption:
          'Marshal Josip Broz Tito (c. 1949), whose defiance of Moscow created an independent communist path outside Stalin’s bloc (Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Jun 1948 • Tito Expelled by Stalin',
        vss_html:
          '<strong>Tito’s Yugoslavia (1948)</strong> pioneered <strong>independent communism</strong> after its historic <strong>split with Stalin</strong> over Soviet bullying.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> That rebel was Marshal Josip Broz Tito of <strong>Tito’s Yugoslavia</strong>. During the Second World War, Tito’s Partisan guerrillas had defeated German occupiers largely themselves, winning huge popular backing without relying on the Red Army. Consequently, Tito refused to let Soviet advisers control Yugoslav trade, foreign policy, or intelligence agencies.',
          '<span class="para-ref">[5.2]</span> Furious at Tito’s defiance, Stalin boasted he would "shake my little finger and there will be no more Tito". In June <strong>1948</strong>, Moscow expelled Yugoslavia from its international alliance, sparking an open <strong>split with Stalin</strong>. Yet Tito survived through <strong>independent communism</strong> and Western trade—while Stalin launched bloody purges across Eastern Europe to stop any "new Titos" emerging.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Leslie Illingworth Cartoon: "...A Peep Under the Iron Curtain" (6 March 1946)',
        type: 'image',
        image: '/images/aqa_cold_war/l02_s1_illingworth_iron_curtain_1946.jpg',
        image_alt: '1946 Daily Mail cartoon showing Winston Churchill crouching on a map of Europe to lift the edge of a huge iron wall labelled No Admittance By Order Joe',
        caption: 'Leslie Illingworth, "...A peep under the Iron Curtain" (Daily Mail, 6 March 1946) (Public Domain).',
        provenance: 'Political cartoon by Leslie Illingworth published in the British Daily Mail newspaper on 6 March 1946, one day after Churchill’s Fulton speech.',
        question_badge: 'AQA Visual Source Analysis',
        question: 'Source A supports Churchill’s warning about Soviet secrecy in Eastern Europe. How do you know?',
        model_answer:
          'Source A depicts Europe cut in two by a massive riveted wall stamped "NO ADMITTANCE BY ORDER JOE" with a Red Flag flying over hidden factories behind it, while Churchill kneels to peer underneath, visually backing Churchill’s claim that Stalin sealed Eastern Europe from Western sight.',
        context:
          'Published in Britain’s bestselling Daily Mail the morning after Fulton, the cartoon helped turn Churchill’s phrase "Iron Curtain" into everyday Cold War language.',
        discussion_prompt:
          'Why did Illingworth draw tiny armed sentries along the top of the wall and a puzzled European figure with binoculars on the left?',
      },
      {
        letter: 'B',
        title: 'Joseph Stalin’s Interview in Pravda Replying to Churchill (13 March 1946)',
        type: 'text',
        quote:
          'Mr Churchill now stands as a firebrand of war. The Soviet Union’s loss of life was several times greater than that of Britain and the United States put together. Can anyone wonder that the Soviet Union, anxious for its future safety, seeks governments in neighbouring countries loyal to the Soviet Union?',
        provenance: 'Adapted from Joseph Stalin’s published reply to Churchill’s Fulton speech in the Soviet Communist Party newspaper Pravda, 13 March 1946.',
        question_badge: 'AQA Utility & Perspective',
        question: 'How does Source B explain Stalin’s justification for controlling Eastern Europe?',
        model_answer:
          'Stalin reminds readers of the USSR’s colossal wartime casualties compared with Britain and America, arguing that Soviet border security—not aggressive conquest—required loyal neighbours.',
        context:
          'Because Pravda was the official state newspaper, Stalin’s words aimed both to rally Soviet citizens behind military vigilance and warn Western leaders off interfering in Eastern Europe.',
        discussion_prompt:
          'Why is Source B useful for understanding Soviet motives even though it ignores the rigged elections and arrests taking place in Poland and Romania?',
      },
      {
        letter: 'C',
        title: 'Official Soviet Election Poster (February 1946)',
        type: 'image',
        image: '/images/aqa_cold_war/l02_s2_soviet_election_poster_1946.jpg',
        image_alt: '1946 Soviet propaganda poster showing smiling citizens voting beneath a red banner for the Communist and Non-Party Bloc',
        caption: 'Official Soviet state election poster (February 1946) presenting single-list Soviet voting as united popular democracy (Public Domain).',
        provenance: 'State propaganda poster issued in the USSR for Supreme Soviet elections, February 1946.',
        question_badge: 'Propaganda & Ideology',
        question: 'What does Source C reveal about how Moscow defined "democracy" in 1946?',
        model_answer:
          'Source C portrays citizens cheerfully casting ballots for a single state-approved bloc, illustrating how Stalin’s government presented one-party rule without opposition candidates as genuine popular democracy.',
        context:
          'Moscow applied this exact "single-list" model across Eastern Europe between 1946 and 1948, confusing Western statesmen who had expected multi-party Yalta elections.',
        discussion_prompt:
          'Why did "free elections" mean completely opposite things to Truman in Washington and Stalin in Moscow?',
      },
      {
        letter: 'D',
        title: 'US Embassy Telegram Reporting the Prague Coup (26 February 1948)',
        type: 'text',
        quote:
          'Communist action committees and armed workers’ militia now control every ministry, radio station, and newspaper in Prague. Democratic resistance has been paralysed without a single Soviet tank crossing the frontier, though the Red Army shadow hangs over every cabinet meeting.',
        provenance: 'Adapted from a confidential US State Department cable from Prague to Washington, February 1948.',
        question_badge: 'Provenance & Evidence',
        question: 'What does Source D tell a historian about how Czechoslovakia became communist in 1948?',
        model_answer:
          'Source D shows that armed Czech communist militias seized ministries and media from inside without needing a direct Soviet invasion, though fear of nearby Red Army forces crushed democratic resistance.',
        context:
          'The Prague coup alarmed the US Congress, directly persuading hesitant lawmakers to approve billions of dollars for the Marshall Plan weeks later.',
        discussion_prompt:
          'Why might a confidential US embassy telegram be especially reliable on the mechanics of the Prague takeover?',
      },
      {
        letter: 'E',
        title: 'Marshal Tito Rejects Soviet Demands (May 1948)',
        type: 'text',
        quote:
          'No matter how much each of us loves the land of socialism, the USSR, he can in no case love his own country less. We study and take as an example the Soviet system, but we are developing socialism in our country in somewhat different forms.',
        provenance: 'Adapted from Josip Broz Tito’s official reply from Belgrade to Stalin and Molotov, spring 1948.',
        question_badge: 'Independent Communism',
        question: 'How does Source E explain why Tito refused to submit to Stalin in 1948?',
        model_answer:
          'Tito insists that Yugoslav communists owe primary loyalty to their own nation and must adapt socialism to local conditions rather than blindly obeying Soviet commands.',
        context:
          'Tito’s defiance proved that not all communist states were Soviet puppets, encouraging the USA to quietly send economic aid to Yugoslavia after 1948.',
        discussion_prompt:
          'Why was Tito able to defy Stalin in 1948 when Czechoslovakia’s democrats could not?',
      },
    ],
    vocab: [
      { term: 'Iron Curtain', definition: 'Winston Churchill’s March 1946 phrase describing the ideological, military, and police barrier dividing Soviet Eastern Europe from the West.' },
      { term: 'Satellite states', definition: 'Countries in Eastern Europe that remained formally independent but were tightly controlled politically and economically by Moscow.' },
      { term: 'Salami tactics', definition: 'The step-by-step method used by Soviet-backed communists to eliminate rival political parties one slice at a time.' },
      { term: 'Buffer zone', definition: 'A protective belt of Moscow-controlled states along the USSR’s western border designed to shield Russia from future invasion.' },
      { term: 'Prague coup', definition: 'The February 1948 takeover in which armed Czechoslovak communists seized control of the government, ending Eastern Europe’s last democracy.' },
      { term: 'Titoism', definition: 'Marshal Tito’s policy of independent national communism in Yugoslavia, rejecting Moscow’s interference and surviving Stalin’s boycott.' },
      { term: 'Coalition', definition: 'A temporary government shared between several rival political parties, used by communists in 1945–47 before seizing total control.' },
      { term: 'Purges', definition: 'Arrests, show trials, and executions carried out by Stalin across Eastern Europe after 1948 to crush potential "Titos".' },
    ],
    vocab_cloze_text:
      'In March 1946, Winston Churchill warned that an [Iron Curtain] had split Europe as Moscow built a protective [Buffer zone] of loyal [Satellite states]. Local communists entered each post-war [Coalition], then used [Salami tactics] to destroy rival parties, culminating in the February 1948 [Prague coup]. Only Josip Broz Tito’s Yugoslavia broke free with [Titoism], prompting Stalin to launch brutal [Purges] across the eastern bloc.',
    do_now: [
      { stage: 1, question: 'What two rival political and economic systems divided the West and the USSR in 1945?', answer: 'Capitalism and communism', explanation: 'Capitalist democracies backed private business and elections while Soviet communism imposed one-party state ownership.' },
      { stage: 1, question: 'At which February 1945 conference did Stalin promise free elections in Eastern Europe?', answer: 'The Yalta Conference', explanation: 'Roosevelt, Churchill, and Stalin signed the Declaration on Liberated Europe at Yalta.' },
      { stage: 2, question: 'Who replaced Franklin D. Roosevelt as US President before the July 1945 Potsdam Conference?', answer: 'Harry S. Truman', explanation: 'Truman took a much tougher, anti-communist line against Stalin at Potsdam.' },
      { stage: 2, question: 'Into how many occupation zones were defeated Germany and Berlin divided in 1945?', answer: 'Four zones', explanation: 'Britain, France, the USA, and the USSR each governed one zone of Germany and one sector of Berlin.' },
      { stage: 3, question: 'Which country’s borders and government caused the fiercest rows at both Yalta and Potsdam?', answer: 'Poland', explanation: 'Stalin refused to allow anti-Soviet parties to win power in Poland.' },
      { stage: 3, question: 'How did the August 1945 atomic bombings of Hiroshima and Nagasaki affect Stalin?', answer: 'They convinced him the USA could threaten the USSR with nuclear blackmail', explanation: 'Stalin accelerated the secret Soviet nuclear programme immediately after Hiroshima.' },
      { stage: 4, question: 'Which British politician replaced Winston Churchill midway through the Potsdam Conference?', answer: 'Clement Attlee', explanation: 'Attlee won the July 1945 British general election.' },
      { stage: 4, question: 'Why did the defeat of Germany in May 1945 weaken the Grand Alliance?', answer: 'It removed the common Nazi enemy holding the allies together', explanation: 'Without Hitler, ideological and territorial disputes erupted immediately.' },
      { stage: 5, question: 'How did the allies compromise over German reparations at Potsdam?', answer: 'Each power took reparations from its own occupation zone', explanation: 'This compromise prevented unified German economic recovery.' },
      { stage: 5, question: 'What was the name of the new global peacekeeping body agreed at Yalta in 1945?', answer: 'The United Nations', explanation: 'The United Nations replaced the failed League of Nations.' },
    ],
    quiz: [
      { stage: 1, q: 'Where did Winston Churchill deliver his famous Iron Curtain speech on 5 March 1946?', options: ['Fulton, Missouri in the USA', 'London in Britain', 'Yalta in Crimea', 'Geneva in Switzerland'], a: 'Fulton, Missouri in the USA', explanation: 'Churchill spoke at Westminster College in Fulton, Missouri, with Truman seated beside him.' },
      { stage: 1, q: 'Between which two cities did Churchill say the Iron Curtain stretched across Europe?', options: ['Stettin to Trieste', 'Paris to Madrid', 'Oslo to Athens', 'London to Rome'], a: 'Stettin to Trieste', explanation: 'Churchill described a line from Stettin on the Baltic to Trieste on the Adriatic.' },
      { stage: 1, q: 'How did Joseph Stalin react in Pravda to Churchill’s March 1946 speech?', options: ['He called Churchill a warmonger and compared him to Hitler', 'He thanked Churchill and pulled troops out of Poland', 'He invited Churchill to join the Soviet government', 'He promised immediate multi-party elections in Moscow'], a: 'He called Churchill a warmonger and compared him to Hitler', explanation: 'Stalin angrily accused Churchill of trying to start a war against the Soviet Union.' },
      { stage: 1, q: 'Why did Churchill’s presence alongside President Truman make his Fulton speech so significant?', options: ['It signalled that Washington backed Churchill’s tough warning', 'It proved Britain had joined the Soviet bloc', 'It ended the US occupation of Germany', 'It replaced the United Nations'], a: 'It signalled that Washington backed Churchill’s tough warning', explanation: 'Truman’s presence gave Churchill’s anti-Soviet message implicit American approval.' },
      { stage: 2, q: 'What did Hungarian communist leader Mátyás Rákosi mean by "salami tactics"?', options: ['Removing rival non-communist parties slice by slice', 'Sending free food to Western Europe', 'Splitting Germany into twelve provinces', 'Reforming Soviet collective farms'], a: 'Removing rival non-communist parties slice by slice', explanation: 'Communists gradually arrested, banned, and dismantled opposition parties one by one.' },
      { stage: 2, q: 'Which vital government ministry did communists always insist on controlling inside 1945–47 coalitions?', options: ['The Interior Ministry controlling the police and security', 'The Ministry of Sport', 'The Royal Mint', 'The Ministry of Tourism'], a: 'The Interior Ministry controlling the police and security', explanation: 'Controlling the police let communists arrest democratic opponents before rigged elections.' },
      { stage: 2, q: 'How did Polish communists ensure an 80 per cent election victory in January 1947?', options: ['Security forces arrested Peasant Party campaigners and rigged the vote', 'The United Nations ran every polling station', 'Western observers declared the poll fully free', 'Only British troops supervised the count'], a: 'Security forces arrested Peasant Party campaigners and rigged the vote', explanation: 'Intimidation, arrests, and ballot rigging crushed Poland’s democratic opposition.' },
      { stage: 2, q: 'Why did Stalin believe Soviet control over Eastern Europe was vital after 1945?', options: ['To build a defensive buffer zone against future German invasion', 'To adopt Western free-market capitalism', 'To hand Poland back to Germany', 'To abolish the Red Army'], a: 'To build a defensive buffer zone against future German invasion', explanation: 'After suffering 27 million dead, Stalin wanted obedient regimes along Soviet borders.' },
      { stage: 3, q: 'Why was Czechoslovakia unique in Eastern Europe before February 1948?', options: ['It remained a functioning democracy with free coalition government', 'It was ruled by British troops', 'It bordered Spain and Portugal', 'It had already banned all communist MPs in 1945'], a: 'It remained a functioning democracy with free coalition government', explanation: 'Czechoslovakia held fair elections in 1946 before the February 1948 coup.' },
      { stage: 3, q: 'Who led the Czechoslovak Communist Party during the February 1948 Prague coup?', options: ['Klement Gottwald', 'Josip Broz Tito', 'Imre Nagy', 'Alexander Dubček'], a: 'Klement Gottwald', explanation: 'Prime Minister Klement Gottwald used armed workers’ militias to seize control.' },
      { stage: 3, q: 'Which popular non-communist Czechoslovak Foreign Minister died mysteriously after the 1948 coup?', options: ['Jan Masaryk', 'Władysław Gomułka', 'Lech Wałęsa', 'George Marshall'], a: 'Jan Masaryk', explanation: 'Masaryk’s death in March 1948 shocked democratic politicians across Western Europe.' },
      { stage: 3, q: 'How did the 1948 Prague coup immediately affect Western governments?', options: ['It persuaded the US Congress to pass Marshall Plan aid and speed up alliances', 'It convinced Truman to withdraw all troops from Berlin', 'It caused Britain to leave NATO', 'It led France to join the Warsaw Pact'], a: 'It persuaded the US Congress to pass Marshall Plan aid and speed up alliances', explanation: 'Fear of further communist coups pushed Western politicians into rapid economic and military action.' },
      { stage: 4, q: 'What term describes Eastern European countries formally independent yet controlled by Moscow?', options: ['Satellite states', 'Neutral dominions', 'Federal republics', 'Marshall colonies'], a: 'Satellite states', explanation: 'Satellite states orbited Moscow’s political, military, and economic control.' },
      { stage: 4, q: 'How many Eastern European countries lay inside Stalin’s satellite belt by spring 1948 (before Tito’s split)?', options: ['Eight countries including Yugoslavia', 'Only two countries', 'All Western European states', 'Just East Germany alone'], a: 'Eight countries including Yugoslavia', explanation: 'East Germany, Poland, Czechoslovakia, Hungary, Romania, Bulgaria, Albania, and Yugoslavia initially held communist regimes.' },
      { stage: 4, q: 'How did Soviet propaganda posters in 1946 portray single-list elections?', options: ['As cheerful, united "people’s democracy"', 'As temporary military rule', 'As open multi-party capitalism', 'As American-backed voting'], a: 'As cheerful, united "people’s democracy"', explanation: 'Moscow portrayed state-approved lists without rival parties as true working-class democracy.' },
      { stage: 4, q: 'Why did Western observers view the 1945–48 Eastern European takeovers differently from Stalin?', options: ['The West saw broken Yalta election pledges, while Stalin saw border security', 'The West thought Stalin wanted less territory', 'Stalin supported multi-party capitalism in Poland', 'Neither side noticed any difference'], a: 'The West saw broken Yalta election pledges, while Stalin saw border security', explanation: 'What Moscow called defensive security looked to London and Washington like ruthless expansion.' },
      { stage: 5, q: 'Why did Marshal Tito have far greater independence from Moscow than other Eastern leaders?', options: ['His Yugoslav Partisans had liberated their country largely without the Red Army', 'Yugoslavia bordered the United States', 'Tito was a British army general', 'Stalin never knew Yugoslavia existed'], a: 'His Yugoslav Partisans had liberated their country largely without the Red Army', explanation: 'Because Tito won liberation himself, he enjoyed genuine domestic loyalty and resisted Kremlin control.' },
      { stage: 5, q: 'In which month and year did Stalin expel Tito’s Yugoslavia from the Soviet bloc?', options: ['June 1948', 'February 1945', 'March 1946', 'October 1956'], a: 'June 1948', explanation: 'In June 1948, Moscow publicly expelled Yugoslavia, triggering an open split.' },
      { stage: 5, q: 'What kind of political system did Yugoslavia follow after its 1948 split with Stalin?', options: ['Independent communism outside Soviet control', 'Western royal monarchy', 'American statehood', 'Fascist dictatorship'], a: 'Independent communism outside Soviet control', explanation: 'Tito kept communist rule at home while refusing orders from Moscow and trading with the West.' },
      { stage: 5, q: 'How did Stalin respond across the rest of Eastern Europe after failing to topple Tito in 1948?', options: ['He launched brutal purges and show trials to eliminate any suspected "Titos"', 'He gave every Eastern satellite free elections', 'He invited Tito to rule Russia', 'He dissolved the Soviet secret police'], a: 'He launched brutal purges and show trials to eliminate any suspected "Titos"', explanation: 'Fearing copycat rebellions, Stalin purged Eastern European communist parties ruthlessly from 1948 to 1952.' },
    ],
    exam_practice: {
      q1: {
        sourceRef: 'A',
        question: 'Source A supports Winston Churchill’s view of Soviet control in Eastern Europe. How do you know? Explain your answer using Source A and your contextual knowledge. [4 marks]',
        tier_l1: 'Source A shows Churchill looking under an iron wall with "NO ADMITTANCE BY ORDER JOE" written on it. This shows Russia was hiding things in Europe.',
        tier_l2: 'Source A supports Churchill’s view because the cartoon draws a giant wall stamped "NO ADMITTANCE BY ORDER JOE" across Europe while Churchill peeks underneath. From contextual knowledge, Churchill made his March 1946 Fulton speech warning that Stalin was sealing Eastern Europe behind communist police states.',
        tier_l4:
          '<p>Source A strongly backs Churchill’s warning by turning his famous metaphor into a stark visual barrier. Cartoonist Leslie Illingworth depicts a towering steel wall stamped "NO ADMITTANCE BY ORDER JOE" slicing straight across Europe, with a Soviet hammer-and-sickle flag and hidden smoking factories behind it while Churchill crouches to peer underneath. Published in the <em>Daily Mail</em> on 6 March 1946—one day after Churchill’s Fulton speech—the cartoon reflects British alarm that Soviet armies were rigging elections and silencing non-communist rivals across Poland, Romania, and Bulgaria, sealing Eastern Europe off from Western democracies just as Churchill warned.</p>',
      },
      q2: {
        sourceRefs: ['B', 'C'],
        question: 'How useful are Sources B and C to a historian studying Soviet expansion in Eastern Europe between 1945 and 1948? Explain your answer using Sources B and C and your contextual knowledge. [12 marks]',
        tier_l1: 'Source B is useful because Stalin explains he needed friendly neighbours after the war. Source C is a Soviet poster showing people voting, which is propaganda so it is biased and not very useful.',
        tier_l2: 'Source B is useful because it shows Stalin’s defensive argument in March 1946 that Soviet war losses required friendly border countries, though it hides Soviet rigging of Polish elections. Source C is a February 1946 Soviet poster showing smiling voters supporting one party list; while it hides secret police intimidation, it is useful for revealing how Moscow justified one-party "people’s democracy" to its citizens.',
        tier_l4:
          '<p>Sources B and C are both highly valuable to a historian studying Soviet expansion in Eastern Europe—not as neutral records of events, but as revealing evidence of how Joseph Stalin publicly justified Moscow’s expanding grip.</p><p>Source B is particularly useful for capturing the Kremlin’s defensive security argument right at the moment Cold War lines hardened in March 1946. Speaking to <em>Pravda</em> just eight days after Churchill’s Fulton speech, Stalin stresses that the USSR lost far more lives than Britain and America combined—some 27 million citizens—and therefore naturally demanded "loyal" neighbours rather than anti-Soviet regimes. A historian knows this reflects genuine Soviet trauma after German invasions through Poland in 1914 and 1941. However, because Stalin was answering Churchill publicly for both domestic morale and foreign diplomacy, Source B deliberately omits the "salami tactics" already under way: arresting Polish democrats, seizing interior ministries, and dismantling free coalitions agreed at Yalta.</p><p>Source C adds vital visual context from February 1946, illustrating how Soviet state propaganda sold one-party rule as popular "democracy". The poster depicts cheerful citizens proudly casting ballots for a unified Communist-led list. Rather than dismissing Source C as mere "biased propaganda", a historian values it because this exact single-list model was exported across Eastern Europe in rigged polls such as Poland’s January 1947 election—even though it conceals the secret police terror, censorship, and 1948 Prague coup needed to enforce obedience, as well as Tito’s 1948 split in Yugoslavia.</p><p>Overall, while neither source records the violence of Soviet expansion or the 1948 Prague coup, together Sources B and C are exceptionally useful because they expose the powerful blend of security fear and ideological certainty driving Soviet policy between 1945 and 1948.</p>',
      },
      q4: {
        question: '"Stalin expanded Soviet control in Eastern Europe between 1945 and 1948 mainly to protect the USSR from future invasion." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree because the USSR lost millions of people in WWII and wanted a buffer zone. However, Stalin also wanted to spread communism and show off Soviet power after the Prague coup and Tito split.',
        tier_l2: 'Protecting the USSR was a major motive because 27 million Soviet citizens had died in WWII and Stalin wanted a buffer zone of friendly states. However, communist ideology also drove Stalin to crush democracies through salami tactics and the 1948 Prague coup. In addition, US atomic weapons and anti-Soviet hostility made Stalin tighten his grip, which is why Tito’s independent Yugoslavia enraged him in 1948. Overall, security fear was the biggest factor, though ideology and rivalry reinforced it.',
        tier_l4:
          '<p>There is a strong case that protecting the Soviet Union from future attack was Stalin’s primary motive for dominating Eastern Europe between 1945 and 1948. Twice within thirty years—in 1914 and 1941—German armies had smashed across Poland into Russia, killing roughly 27 million Soviet citizens in the Second World War alone. As Stalin bluntly explained in March 1946, creating a friendly buffer zone of loyal border states across Poland, Hungary, Romania, and Bulgaria offered physical security that paper promises from capitalist powers could never match.</p><p>Nevertheless, pure defence cannot explain the ruthless ideological uniformity Stalin forced onto the region. Had Stalin wanted merely friendly, neutral neighbours, non-communist coalition governments willing to cooperate with Moscow—such as Czechoslovakia between 1945 and 1947—could have survived. Instead, local communists backed by the Red Army deployed "salami tactics" to seize interior ministries, jail Polish Peasant Party leaders, and stage the violent February 1948 Prague coup. Spreading single-party communism and crushing political pluralism clearly mattered deeply to Soviet leaders.</p><p>Furthermore, escalating Cold War rivalry with the United States pushed Stalin from cautious control toward total dictatorship. America’s atomic monopoly after Hiroshima in August 1945, followed by Churchill’s March 1946 Iron Curtain speech and American aid offers in 1947, convinced Moscow that any independent Eastern European state might drift into the Western camp. Stalin’s June 1948 split with Marshal Tito’s Yugoslavia proved that even a loyal communist hero who liberated his own country could not be tolerated if he refused Kremlin discipline—sparking bloody purges across every other satellite state.</p><p>Crucially, defensive security and communist ideology reinforced one another in Stalin’s mind: in his worldview, capitalist democracies were inherently hostile, so only fellow communist regimes obeying Moscow could ever be trusted as safe neighbours.</p><p>Overall, defensive fear after 1941’s catastrophic invasion was the original driving force behind Stalin’s Eastern European policy. Yet because Stalin equated security exclusively with total one-party communist obedience, his defensive buffer rapidly hardened into an oppressive empire that destroyed Eastern European democracy and sparked Western containment.</p>',
      },
    },
    four_corners: {
      prompt: 'What best explains Soviet expansion across Eastern Europe between 1945 and 1948?',
      corners: [
        { label: 'Defensive Buffer', summary: 'After 27m war dead, Stalin demanded loyal western borders.' },
        { label: 'Communist Ideology', summary: 'Moscow sought one-party Marxist control everywhere.' },
        { label: 'Fear of US Power', summary: 'Atomic bombs and Fulton speech hardened Kremlin paranoia.' },
        { label: 'Weak Opposition', summary: 'Red Army presence left local democrats unable to resist.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 3 (KT 1.3): Truman Doctrine, Marshall Plan, Cominform & Comecon
  // ==========================================================================
  {
    id: 'lesson_1_3',
    num: '03',
    ktNum: 1,
    prefix: 'KT 1.3',
    thematic_strand: 'Containment & Economic Blocs',
    title: 'KT 1.3: US Containment & Soviet Retaliation: Truman Doctrine, Marshall Plan, Cominform & Comecon (1947–49)',
    enquiry: 'How did American dollars and Soviet counter-blocs lock Europe into two rival camps?',
    datesBadge: '1947–1949',
    topicLabel: 'Part 1 (KT1): The origins of the Cold War, 1945–1949',
    specification_anchor:
      '1.3 US containment and Soviet retaliation, 1947–1949: The Truman Doctrine (1947) and US containment of communism; The Marshall Plan (1947) and Soviet retaliation through Cominform (1947) and Comecon (1949).',
    learning_objective:
      'Explain how the 1947 Truman Doctrine and Marshall Plan launched US containment, and how Stalin retaliated through Cominform (1947) and Comecon (1949).',
    banner_image: '/images/aqa_cold_war/l03_banner_truman_congress_1947.jpg',
    banner_caption:
      'President Harry S. Truman addressing a Joint Session of the US Congress on 12 March 1947 to proclaim the Truman Doctrine (NARA / Public Domain).',
    bridges: ['Kennan’s Warning', 'Truman Doctrine (1947)', 'Marshall Plan ($13bn)', 'Cominform (1947)', 'Comecon (1949)'],
    stages: [
      {
        stage: 1,
        date: 'Feb 1946–Feb 1947',
        title: 'Kennan’s Long Telegram & Britain’s Crisis',
        tag: '📨 LONG TELEGRAM & GREECE',
        actor: 'George Kennan & British Government',
        trigger: 'Britain ran out of money to stop communist rebels in Greece in February 1947.',
        desc: 'George Kennan • Long Telegram • US containment • Greek Civil War',
        connective: 'Convinced Washington that America had to replace exhausted Britain to block communism.',
        question: 'What triggered America’s dramatic shift toward US containment in early 1947?',
        level_4:
          'Prepared by diplomat George Kennan’s 1946 Long Telegram warning that the USSR respected only strength, Washington adopted US containment when bankrupt Britain warned in February 1947 it could no longer defend Greece and Turkey.',
        image: '/images/aqa_cold_war/ki_george_kennan.jpg',
        image_alt: 'Archival portrait of US diplomat George F. Kennan, author of the 1946 Long Telegram',
        caption:
          'US Moscow diplomat George F. Kennan (1947), whose Long Telegram laid the intellectual foundation for US containment (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1946–1947 • Kennan & Greek Crisis',
        vss_html:
          'Diplomat <strong>George Kennan</strong> urged firm <strong>US containment</strong>, activated when bankrupt Britain withdrew aid from Greece and Turkey in 1947.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Before 1947, many Americans hoped to avoid permanent foreign commitments. That mood changed when US diplomat George Kennan sent his famous 8,000-word "Long Telegram" from Moscow in February 1946. Kennan warned that Stalin’s regime sought endless expansion yet would back down whenever met with patient, firm Western resistance—the birth of <strong>US containment</strong>.',
          '<span class="para-ref">[1.2]</span> Crisis struck in February 1947. Exhausted by war debts and freezing winter blizzards, Britain told Washington it could no longer pay for troops fighting communist guerrillas in Greece or shielding Turkey from Soviet pressure. If Washington stayed silent, two strategic Mediterranean countries risked falling under communist rule.',
        ],
      },
      {
        stage: 2,
        date: '12 Mar 1947',
        title: 'The Truman Doctrine & Global Containment',
        tag: '🇺🇸 TRUMAN DOCTRINE',
        actor: 'President Harry S. Truman & US Congress',
        trigger: 'The Truman Doctrine (1947) pledged US support for free peoples everywhere.',
        desc: 'Truman Doctrine • 1947 • US containment of communism • $400 million aid',
        connective: 'Replaced American isolationism with open global commitment to halt communist spread.',
        question: 'What did the 1947 Truman Doctrine commit the United States to do?',
        level_4:
          'In the March 1947 Truman Doctrine, President Truman won $400 million for Greece and Turkey while declaring that America would support free peoples anywhere resisting armed minorities or outside communist pressure.',
        image: '/images/aqa_cold_war/l03_s2_truman_doctrine_doc_1947.jpg',
        image_alt: 'First printed page of House Document No. 171 recording President Truman’s 12 March 1947 Truman Doctrine address to Congress',
        caption:
          'Printed record of President Truman’s 12 March 1947 address to Congress launching the Truman Doctrine of global containment (NARA / Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'clash',
          kicker: 'TRUMAN DOCTRINE (12 MARCH 1947)',
          top: { num: '$400M', sub: 'Aid to Greece & Turkey' },
          left: { icon: '🕊️', title: 'Free Peoples', sub: 'Majority rule & liberty' },
          right: { icon: '🛡️', title: 'Totalitarian Regimes', sub: 'Force & terror resisted' },
        },
        vss_stat: '12 Mar 1947 • $400m Aid & Containment',
        vss_html:
          '<strong>The Truman Doctrine (1947)</strong> pledged $400 million to Greece and Turkey and launched global <strong>US containment of communism</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> On 12 March <strong>1947</strong>, President Truman addressed Congress to unveil <strong>the Truman Doctrine</strong>. Framing the world as a stark choice between "free peoples" and "totalitarian regimes", Truman declared it must be American policy to support free nations resisting subjugation by armed minorities or outside pressures.',
          '<span class="para-ref">[2.2]</span> Congress voted $400 million in emergency military and economic aid to Greece and Turkey, helping Greek royalists defeat communist rebels by 1949. More profoundly, Truman abandoned America’s traditional peacetime isolationism forever. Washington now stood committed to global <strong>US containment of communism</strong>—stopping Soviet expansion wherever it threatened.',
        ],
      },
      {
        stage: 3,
        date: 'Jun 1947–1951',
        title: 'The Marshall Plan Rebuilds Western Europe',
        tag: '💵 MARSHALL AID ($13BN)',
        actor: 'George Marshall & Sixteen Western Nations',
        trigger: 'The Marshall Plan (1947) poured $13 billion into rebuilding war-torn Europe.',
        desc: 'Marshall Plan • 1947 • $13 billion • recovery • defeating communism via prosperity',
        connective: 'Revived Western factories and shops so desperate voters rejected communist parties.',
        question: 'Why did the United States launch the Marshall Plan in June 1947?',
        level_4:
          'Launched in June 1947 by Secretary of State George Marshall, the Marshall Plan invested over $13 billion in Western European food, machinery, and fuel to end post-war poverty—which Truman saw as communism’s main breeding ground—and secure US trading partners.',
        image: '/images/aqa_cold_war/l03_b3_marshall_plan_aid_1948.jpg',
        image_alt: '1948 photograph of reconstruction work and supplies funded by the Marshall Plan in West Germany',
        caption:
          'Marshall Plan economic recovery supplies arriving in western Germany in 1948—turning Western poverty into prosperity (US Federal Work / Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Jun 1947 • $13.3 Billion Recovery Aid',
        vss_html:
          '<strong>The Marshall Plan (1947)</strong> pumped $13 billion into Western Europe to defeat poverty, revive trade, and block communist votes.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Truman knew soldiers alone could not defeat communism when Western Europe lay hungry and broke. In 1947, rationing, coal shortages, and bombed railways left millions unemployed in France and Italy, where powerful local communist parties topped opinion polls. US Secretary of State George Marshall warned that "starvation and chaos" invited Soviet takeover.',
          '<span class="para-ref">[3.2]</span> In June <strong>1947</strong>, Washington announced <strong>the Marshall Plan</strong>—providing $13.3 billion in grants, machinery, tractors, and food to sixteen Western European states over four years. Britain, France, Italy, and West Germany boomed rapidly, slashing communist electoral appeal while giving American factories wealthy European customers.',
        ],
      },
      {
        stage: 4,
        date: '1947–1949',
        title: 'Soviet Retaliation: Cominform & Comecon',
        tag: '🚩 COMINFORM & COMECON',
        actor: 'Joseph Stalin & Andrei Zhdanov',
        trigger: 'Stalin banned satellites from Marshall Aid and created Cominform (1947) and Comecon (1949).',
        desc: 'Soviet retaliation • Cominform (1947) • Comecon (1949) • dollar imperialism',
        connective: 'Locked Eastern Europe into Moscow’s political and economic grip in reply to US aid.',
        question: 'How did Stalin retaliate against the Truman Doctrine and Marshall Plan?',
        level_4:
          'Denouncing the Marshall Plan as "dollar imperialism", Stalin forbade Eastern European states from accepting US dollars and launched Cominform (1947) to police communist loyalty plus Comecon (1949) to bind Eastern economies to Moscow.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Two Rival Blocs Take Shape',
          title: 'Comparing US Containment vs Soviet Retaliation (1947–1949)',
          default_index: 0,
          caption: 'Step through how American dollars and Soviet counter-organisations split Europe into rival economic and political systems.',
          steps: [
            {
              tab_label: '1. US Offer & Soviet Refusal',
              date: 'Jul 1947',
              badge: 'Dollar Imperialism',
              color: '#b45309',
              title: 'Why Stalin Rejected Marshall Aid for Eastern Europe',
              prose: 'Marshall Aid was officially offered to all European states, but required opening financial books to US inspection. Stalin walked out of Paris talks and ordered Poland and Czechoslovakia to refuse dollars.',
              so_what: 'Acceptance would have weakened Moscow’s political grip over its buffer zone.',
            },
            {
              tab_label: '2. Cominform (Sep 1947)',
              date: 'Sep 1947',
              badge: 'Political Control',
              color: '#b91c1c',
              title: 'Communist Information Bureau Policed Obedience',
              prose: 'Created in September 1947, Cominform united European communist parties under Kremlin orders, demanding strikes against Marshall Aid in France and Italy and strict loyalty in Eastern Europe.',
              so_what: 'Left-wing parties in Europe split permanently along Cold War lines.',
            },
            {
              tab_label: '3. Comecon (Jan 1949)',
              date: 'Jan 1949',
              badge: 'Economic Bloc',
              color: '#7c2d12',
              title: 'Council for Mutual Economic Assistance',
              prose: 'Founded in January 1949, Comecon tied Eastern European trade, banks, and five-year plans to Soviet raw materials and Moscow’s priorities.',
              so_what: 'Europe now had two separate economic worlds facing across the Iron Curtain.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: 'US CONTAINMENT (1947)',
          rightHeader: 'SOVIET RETALIATION (1947–49)',
          leftItems: [
            { title: 'Truman Doctrine', sub: '$400m aid Greece/Turkey' },
            { title: 'Marshall Plan', sub: '$13bn Western recovery' },
          ],
          rightItems: [
            { title: 'Cominform (1947)', sub: 'Police party loyalty' },
            { title: 'Comecon (1949)', sub: 'Tie Eastern trade to USSR' },
          ],
        },
        vss_stat: '1947–1949 • Cominform & Comecon Formed',
        vss_html:
          '<strong>Soviet retaliation</strong> banned Marshall Aid and built <strong>Cominform (1947)</strong> and <strong>Comecon (1949)</strong> to bind the East.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Although Washington technically offered Marshall Aid to the USSR and Eastern Europe, Stalin saw a deadly trap: American inspectors would examine Soviet budgets and lure satellites toward Western trade. Denouncing the Marshall Plan as American "dollar imperialism", Stalin forced Czechoslovakia and Poland to withdraw their applications immediately.',
          '<span class="para-ref">[4.2]</span> Next came rapid <strong>Soviet retaliation</strong>. In September 1947, Moscow created <strong>Cominform (1947)</strong> to coordinate European communist parties, crush dissent, and encourage French and Italian workers to strike against US aid. Then in January 1949, Stalin launched <strong>Comecon (1949)</strong>—a rival economic bloc forcing satellite countries to trade mainly with the USSR.',
        ],
      },
      {
        stage: 5,
        date: '1948–1949',
        title: 'Impact on Berlin & Divided Europe',
        tag: '🏗️ WEST GERMAN RECOVERY',
        actor: 'Western Germans & Allied Planners',
        trigger: 'Marshall Aid poured into West Berlin and western zones, deepening Germany’s split.',
        desc: 'West German recovery • divided Europe • dollar diplomacy • Berlin flashpoint',
        connective: 'Set the stage for Stalin’s desperate attempt to choke West Berlin in June 1948.',
        question: 'How did the Marshall Plan deepen the Cold War inside Germany by 1948?',
        level_4:
          'By pouring Marshall Aid into western Germany while Stalin stripped machinery from his eastern zone, Western recovery contrasted starkly with Soviet austerity—pushing Stalin toward the June 1948 Berlin Blockade.',
        image: '/images/aqa_cold_war/l03_s3_marshall_plan_berlin_poster_1949.jpg',
        image_alt: 'West Berlin reconstruction worker clearing rubble beneath a large poster reading Berliner Not-Programm mit Marshall-Plan-Hilfe',
        caption:
          'A West Berlin worker clearing wartime rubble beside a billboard reading "Berlin Emergency Programme with Marshall Plan Aid" (NARA / Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1948–1949 • Recovery Deepens Division',
        vss_html:
          '<strong>Marshall Plan</strong> investment transformed western Germany, alarming Moscow and setting up the 1948 Berlin showdown.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Nowhere did the clash between Marshall Aid and Soviet control cut sharper than inside divided Germany. Britain, France, and the USA merged their western zones economically and poured Marshall dollars into rebuilding West German factories, homes, and West Berlin’s devastated streets.',
          '<span class="para-ref">[5.2]</span> By spring 1948, shop windows in western Germany were beginning to refill while Soviet-occupied eastern Germany still endured rationing and dismantled railways. Alarmed by a booming capitalist magnet growing inside his zone, Stalin searched for a lever to halt Western unification—fixing his gaze directly on vulnerable West Berlin.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Clifford Berryman Cartoon on Aid to Greece & Turkey (April 1947)',
        type: 'image',
        image: '/images/aqa_cold_war/l03_s1_berryman_greek_aid_cartoon_1947.jpg',
        image_alt: '1947 cartoon showing Senator Vandenberg and President Truman holding a bag marked $400 Million for Greece and Turkey O.K. U.S. Senate while Henry Wallace begs for money for Russia',
        caption: 'Clifford Berryman political cartoon celebrating Senate approval of $400 million Truman Doctrine aid (NARA / Public Domain).',
        provenance: 'Political cartoon by Clifford Berryman published in the Washington Evening Star, 24 April 1947, following Senate passage of Greek-Turkish aid.',
        question_badge: 'AQA Visual Source Analysis',
        question: 'Source A opposes critics who wanted America to keep funding the Soviet Union in 1947. How do you know?',
        model_answer:
          'Source A portrays President Truman and Senator Vandenberg firmly holding a money bag labelled "$400 MILLION FOR GREECE AND TURKEY / O.K. U.S. SENATE", while mocking critic Henry Wallace begging "$17,000,000,000 FOR MY RUSSIAN FRIENDS", showing bipartisan US support for containing communism rather than appeasing Moscow.',
        context:
          'Former Vice-President Henry Wallace campaigned against the Truman Doctrine as overly aggressive, yet Congress backed containment overwhelmingly.',
        discussion_prompt:
          'Why did Berryman draw Republican Senator Vandenberg standing side-by-side with Democratic President Truman?',
      },
      {
        letter: 'B',
        title: 'Harry S. Truman’s Address to Congress (12 March 1947)',
        type: 'text',
        quote:
          'At the present moment in world history nearly every nation must choose between alternative ways of life. One way of life is based upon the will of the majority, free elections, and freedom from political oppression. The second way of life relies upon terror and oppression, fixed elections, and the suppression of personal freedoms. I believe it must be the policy of the United States to support free peoples.',
        provenance: 'Adapted from President Harry S. Truman’s Special Message to the US Congress, 12 March 1947.',
        question_badge: 'AQA Source Utility',
        question: 'How useful is Source B to a historian studying the aims of US containment in 1947?',
        model_answer:
          'Source B is very useful because it captures Truman’s public language dividing the world into free democracies versus totalitarian terror to persuade a reluctant US Congress to vote $400 million for Greece and Turkey, though it frames American self-interest in sweeping moral terms.',
        context:
          'Truman’s advisors told him to "scare the hell out of the country" so tax-cutting lawmakers would approve foreign aid.',
        discussion_prompt:
          'Why did Truman avoid naming Stalin directly in Source B while still pointing clearly at the USSR?',
      },
      {
        letter: 'C',
        title: 'George Marshall’s Speech at Harvard University (5 June 1947)',
        type: 'text',
        quote:
          'Our policy is directed not against any country or doctrine but against hunger, poverty, desperation, and chaos. Its purpose should be the revival of a working economy in the world so as to permit the emergence of political and social conditions in which free institutions can exist.',
        provenance: 'Adapted from US Secretary of State George C. Marshall’s commencement address at Harvard University, 5 June 1947.',
        question_badge: 'Economic Containment',
        question: 'What does Source C suggest about how the Marshall Plan fought communism without firing a shot?',
        model_answer:
          'Source C explains that by curing hunger, poverty, and economic chaos, US financial aid would remove the desperation that made European voters turn to communist parties.',
        context:
          'Notice how Marshall’s speech was pitched carefully to sound open to all European nations—including the USSR—even though Washington expected Stalin to refuse American oversight.',
        discussion_prompt:
          'Did George Marshall truly want the Soviet Union to join the Marshall Plan in June 1947?',
      },
      {
        letter: 'D',
        title: 'Andrei Zhdanov’s "Two Camps" Speech Launching Cominform (September 1947)',
        type: 'text',
        quote:
          'The Marshall Plan is nothing more than a plan for the economic enslavement of European countries by American monopoly capital. The world is now divided into two irreconcilable camps: the imperialist, anti-democratic camp led by the United States, and the anti-imperialist, democratic camp led by the Soviet Union.',
        provenance: 'Adapted from senior Soviet official Andrei Zhdanov’s keynote speech at the founding conference of Cominform in Poland, September 1947.',
        question_badge: 'Soviet Counter-View',
        question: 'How does Source D mirror—and invert—President Truman’s language in Source B?',
        model_answer:
          'Like Truman, Zhdanov divides the globe into two incompatible camps, yet flips the labels by branding America "imperialist" while claiming the USSR leads the "democratic" peace camp.',
        context:
          'Zhdanov’s speech laid down strict discipline for all European communists, triggering violent strikes across France and Italy in late 1947.',
        discussion_prompt:
          'Why did Zhdanov call US Marshall Aid "economic enslavement" while banning Eastern satellites from touching it?',
      },
      {
        letter: 'E',
        title: 'Founding Communiqué of Comecon (January 1949)',
        type: 'text',
        quote:
          'Since the governments of the United States and Britain have boycotted trade with the people’s democracies because those nations refuse to submit to the dictates of the Marshall Plan, the USSR, Poland, Czechoslovakia, Hungary, Romania, and Bulgaria have formed a Council for Mutual Economic Assistance.',
        provenance: 'Adapted from the official founding announcement published in Moscow upon the launch of Comecon, 25 January 1949.',
        question_badge: 'Bloc Consolidation',
        question: 'What does Source E reveal about Soviet motives for launching Comecon in January 1949?',
        model_answer:
          'Source E blames Western trade boycotts and Marshall Plan pressure, revealing that Moscow used Comecon to create a closed Eastern economic system loyal to Soviet planning.',
        context:
          'In practice, Comecon forced Eastern European states to buy Soviet machinery and sell coal, grain, and uranium to Moscow at fixed prices.',
        discussion_prompt:
          'How did Comecon turn Eastern Europe’s political division into a long-term economic wall?',
      },
    ],
    vocab: [
      { term: 'Containment', definition: 'The US Cold War strategy of stopping communism from spreading into new countries rather than attacking existing Soviet territory.' },
      { term: 'Truman Doctrine', definition: 'President Truman’s March 1947 pledge to give financial and military aid to free peoples resisting armed minorities or communist pressure.' },
      { term: 'Marshall Plan', definition: 'America’s June 1947 programme providing over $13 billion in aid to rebuild Western Europe’s economies and block communist support.' },
      { term: 'Isolationism', definition: 'America’s traditional pre-WWII policy of staying out of European alliances and peacetime conflicts, ended by the Truman Doctrine.' },
      { term: 'Dollar imperialism', definition: 'Stalin’s hostile phrase accusing the USA of using Marshall Plan money to buy control over European economies.' },
      { term: 'Cominform', definition: 'The Communist Information Bureau founded in September 1947 to tighten Moscow’s political grip over European communist parties.' },
      { term: 'Comecon', definition: 'The Council for Mutual Economic Assistance created in January 1949 to bind Eastern European trade and economies to the USSR.' },
      { term: 'Long Telegram', definition: 'US diplomat George Kennan’s February 1946 Moscow dispatch arguing the USSR must be firmly contained.' },
    ],
    vocab_cloze_text:
      'Guided by George Kennan’s [Long Telegram], Washington abandoned [Isolationism] in 1947 in favour of [Containment]. First, the [Truman Doctrine] sent $400 million to defend Greece and Turkey, followed by the $13 billion [Marshall Plan] to rebuild Western Europe. Stalin denounced US aid as [Dollar imperialism] and retaliated by creating [Cominform] in 1947 to enforce party discipline and [Comecon] in 1949 to lock Eastern trade to Moscow.',
    do_now: [
      { stage: 1, question: 'In which city did Winston Churchill deliver his March 1946 Iron Curtain speech?', answer: 'Fulton, Missouri', explanation: 'Churchill spoke in Fulton with President Truman sitting beside him.' },
      { stage: 1, question: 'What phrase did Hungarian communist leader Rákosi use for removing rival parties piece by piece?', answer: 'Salami tactics', explanation: 'Communists sliced away opposition parties gradually between 1945 and 1948.' },
      { stage: 2, question: 'Which country was the last surviving democracy in Eastern Europe before February 1948?', answer: 'Czechoslovakia', explanation: 'Czechoslovakia fell to Klement Gottwald’s communist coup in February 1948.' },
      { stage: 2, question: 'Which Yugoslav leader split with Stalin in June 1948 to follow independent communism?', answer: 'Marshal Josip Broz Tito', explanation: 'Tito’s Partisans freed Yugoslavia themselves, giving him strength to defy Moscow.' },
      { stage: 3, question: 'What did Stalin demand at Potsdam in 1945 to rebuild the devastated USSR?', answer: 'Heavy German reparations', explanation: 'The allies compromised by taking reparations from their own German zones.' },
      { stage: 3, question: 'Which two Japanese cities suffered US atomic bombings in August 1945?', answer: 'Hiroshima and Nagasaki', explanation: 'The August 1945 bombings broke superpower trust and sparked Soviet nuclear urgency.' },
      { stage: 4, question: 'What was the name of the wartime alliance between Britain, the USA, and the USSR?', answer: 'The Grand Alliance', explanation: 'The Grand Alliance dissolved after Nazi Germany surrendered in May 1945.' },
      { stage: 4, question: 'Why did Stalin insist on installing friendly governments across Eastern Europe?', answer: 'To create a defensive buffer zone against future invasion', explanation: 'The USSR had suffered 27 million dead during the Second World War.' },
      { stage: 5, question: 'Which Czechoslovak Foreign Minister died mysteriously after the February 1948 Prague coup?', answer: 'Jan Masaryk', explanation: 'His death shocked Western capitals and boosted support for US aid.' },
      { stage: 5, question: 'Which conference in July 1945 confirmed the four occupation zones of Germany and Berlin?', answer: 'The Potsdam Conference', explanation: 'Truman, Attlee, and Stalin met at Cecilienhof Palace in Potsdam.' },
    ],
    quiz: [
      { stage: 1, q: 'Who wrote the 8,000-word "Long Telegram" from Moscow in February 1946 urging firm containment?', options: ['George F. Kennan', 'George C. Marshall', 'Harry S. Truman', 'Dean Acheson'], a: 'George F. Kennan', explanation: 'US diplomat George Kennan argued that Moscow respected firmness rather than concessions.' },
      { stage: 1, q: 'Which country’s financial exhaustion in February 1947 forced the USA to step into Greece and Turkey?', options: ['Britain', 'France', 'Italy', 'West Germany'], a: 'Britain', explanation: 'Bankrupt Britain warned Washington it could no longer afford troops defending Greece and Turkey.' },
      { stage: 1, q: 'Who were British and US-backed Greek royalist forces fighting in 1947?', options: ['Communist guerrilla rebels', 'Nazi German armies', 'Yugoslav tourists', 'French paratroopers'], a: 'Communist guerrilla rebels', explanation: 'Civil war raged in Greece between royalists and communist insurgents.' },
      { stage: 1, q: 'What did George Kennan mean by "containment"?', options: ['Blocking communism from spreading into new regions', 'Invading Moscow immediately with nuclear weapons', 'Withdrawing all US forces back to America', 'Handing West Berlin to Stalin'], a: 'Blocking communism from spreading into new regions', explanation: 'Containment aimed to stop communist expansion rather than roll back existing Soviet borders.' },
      { stage: 2, q: 'When did Harry Truman unveil the Truman Doctrine before the US Congress?', options: ['12 March 1947', '5 March 1946', '24 June 1948', '4 April 1949'], a: '12 March 1947', explanation: 'Truman spoke to Congress on 12 March 1947, pledging support for free peoples.' },
      { stage: 2, q: 'How much emergency aid did Congress vote for Greece and Turkey under the Truman Doctrine?', options: ['$400 million', '$13 billion', '$50 million', '$100 billion'], a: '$400 million', explanation: 'Truman won $400 million in military and economic assistance for Greece and Turkey.' },
      { stage: 2, q: 'Which long-standing US foreign policy did the 1947 Truman Doctrine permanently end?', options: ['Peacetime isolationism', 'Membership of the United Nations', 'Nuclear research', 'Trading with Britain'], a: 'Peacetime isolationism', explanation: 'America committed permanently to global involvement against communism.' },
      { stage: 2, q: 'How did Truman frame the global struggle in his March 1947 speech?', options: ['A choice between "free peoples" and "totalitarian regimes"', 'A minor trade dispute over coal', 'A dispute solely about Polish rivers', 'A joint friendship treaty with Stalin'], a: 'A choice between "free peoples" and "totalitarian regimes"', explanation: 'Truman presented containment as a moral defence of freedom against oppression.' },
      { stage: 3, q: 'Roughly how much economic recovery aid did the Marshall Plan provide to Western Europe?', options: ['Over $13 billion', '$400 million', '$1 million', '$500 billion'], a: 'Over $13 billion', explanation: 'Around $13.3 billion flowed into sixteen Western European countries between 1948 and 1951.' },
      { stage: 3, q: 'Why did George Marshall worry about poverty and unemployment in France and Italy in 1947?', options: ['Hunger and chaos boosted support for local communist parties', 'Western factories produced too much food', 'France wanted to invade Russia', 'Italy had already joined Comecon'], a: 'Hunger and chaos boosted support for local communist parties', explanation: 'Truman and Marshall believed economic prosperity was the best shield against communism.' },
      { stage: 3, q: 'What economic benefit did the Marshall Plan bring to the United States itself?', options: ['Revived European countries bought US goods and exports', 'America seized French coalmines', 'US factories shut down', 'Russia paid reparations to Texas'], a: 'Revived European countries bought US goods and exports', explanation: 'Wealthier European economies provided huge trading markets for American industry.' },
      { stage: 3, q: 'Why did the February 1948 Prague coup help pass the Marshall Plan through the US Congress?', options: ['It alarmed Congress into approving billions in aid quickly', 'It caused Truman to cancel all European aid', 'Czechoslovakia joined NATO', 'Stalin praised the Marshall Plan'], a: 'It alarmed Congress into approving billions in aid quickly', explanation: 'Shock over Czechoslovakia’s fall swept away remaining Congressional resistance.' },
      { stage: 4, q: 'What insulting label did Stalin attach to the American Marshall Plan?', options: ['Dollar imperialism', 'Iron Curtain aid', 'Salami diplomacy', 'Peaceful coexistence'], a: 'Dollar imperialism', explanation: 'Moscow accused Washington of using dollars to dominate European states.' },
      { stage: 4, q: 'Why did Stalin ban Poland and Czechoslovakia from accepting Marshall Aid?', options: ['He feared US financial checks and Western influence would loosen Soviet grip', 'Eastern Europe had zero war damage', 'America offered zero money to Poland', 'Tito ordered Stalin to ban it'], a: 'He feared US financial checks and Western influence would loosen Soviet grip', explanation: 'Marshall Aid required open budgets and threatened Moscow’s satellite control.' },
      { stage: 4, q: 'What was the purpose of Cominform when Stalin created it in September 1947?', options: ['To coordinate European communist parties and enforce Soviet obedience', 'To deliver free tractors to West Berlin', 'To unite Germany into one democracy', 'To replace the United Nations'], a: 'To coordinate European communist parties and enforce Soviet obedience', explanation: 'Cominform disciplined satellite parties and directed anti-Marshall strikes in the West.' },
      { stage: 4, q: 'Which economic organisation did Moscow launch in January 1949 to rival the Marshall Plan?', options: ['Comecon', 'NATO', 'The European Union', 'The World Bank'], a: 'Comecon', explanation: 'Comecon (Council for Mutual Economic Assistance) linked Eastern bloc economies to Moscow.' },
      { stage: 5, q: 'What happened inside western Germany when Marshall Aid arrived in 1948?', options: ['Living standards and production began reviving rapidly', 'Factories were dismantled and shipped to Moscow', 'All cities voted to join the USSR', 'West Berlin shut down its power stations'], a: 'Living standards and production began reviving rapidly', explanation: 'Western recovery contrasted sharply with austerity in the Soviet zone.' },
      { stage: 5, q: 'What action did Stalin take in French and Italian cities through Cominform in late 1947?', options: ['He encouraged local communists to launch strikes against Marshall Aid', 'He sent Soviet food parcels to Paris', 'He endorsed President Truman for re-election', 'He disbanded the French Communist Party'], a: 'He encouraged local communists to launch strikes against Marshall Aid', explanation: 'Western communist parties staged fierce strikes to disrupt recovery.' },
      { stage: 5, q: 'Which side benefited economically from the 1947–49 split into two trade blocs?', options: ['Western Europe grew rapidly under Marshall Aid while Comecon tied East Europe to Moscow', 'Eastern Europe grew richer than the USA', 'Both sides abolished trade entirely', 'Only Yugoslavia received Marshall Aid'], a: 'Western Europe grew rapidly under Marshall Aid while Comecon tied East Europe to Moscow', explanation: 'Marshall Aid sparked a Western economic boom while Comecon served Soviet priorities.' },
      { stage: 5, q: 'Why did growing prosperity in western Germany alarm Stalin in spring 1948?', options: ['He feared a strong, capitalist West Germany would pull East Germans away', 'He wanted West Berlin to join NATO immediately', 'He hoped France would invade Poland', 'He was short of nuclear weapons in Moscow'], a: 'He feared a strong, capitalist West Germany would pull East Germans away', explanation: 'A thriving West German showcase threatened Soviet control over its zone and Berlin.' },
    ],
    exam_practice: {
      q1: {
        sourceRef: 'A',
        question: 'Source A opposes critics who wanted America to give money to the Soviet Union in 1947. How do you know? Explain your answer using Source A and your contextual knowledge. [4 marks]',
        tier_l1: 'Source A shows Truman holding a bag for Greece and Turkey while another man asks for billions for Russia. This shows Truman did not want to help Russia.',
        tier_l2: 'Source A opposes critics because it shows Truman and Senator Vandenberg tightly guarding "$400 MILLION FOR GREECE AND TURKEY / O.K. U.S. SENATE" while mocking Henry Wallace begging for "$17,000,000,000 FOR MY RUSSIAN FRIENDS". From contextual knowledge, the March 1947 Truman Doctrine ended isolationism and launched US containment against communism.',
        tier_l4:
          '<p>Source A mocks American critics of containment by contrasting steady bipartisan leadership with reckless appeasement of Moscow. Cartoonist Clifford Berryman depicts President Truman and Republican Senator Vandenberg gripping a money sack marked "$400 MILLION FOR GREECE AND TURKEY / O.K. U.S. SENATE", while portraying former Vice-President Henry Wallace pleading absurdly for "$17,000,000,000 FOR MY RUSSIAN FRIENDS". Published in April 1947 just after Congress approved the Truman Doctrine, the cartoon reflects Washington’s decisive pivot—following Britain’s financial withdrawal from Greece and George Kennan’s Long Telegram—toward funding anti-communist containment rather than cooperating with Stalin’s expanding bloc.</p>',
      },
      q3: {
        question: 'Write an account of how the Truman Doctrine and Marshall Plan led to Soviet retaliation between 1947 and 1949. [8 marks]',
        tier_l1: 'In 1947 Truman gave $400 million to Greece and Turkey and the Marshall Plan gave $13 billion to Europe. Stalin hated this and set up Cominform and Comecon.',
        tier_l2: 'First, when Britain could no longer fund Greece in 1947, Truman declared the Truman Doctrine to contain communism with $400 million. Next, in June 1947, the Marshall Plan poured $13 billion into Western Europe to cure poverty, threatening Soviet influence. In retaliation, Stalin branded Marshall Aid "dollar imperialism", banned Eastern satellites from taking it, and created Cominform (1947) and Comecon (1949) to tighten Soviet control.',
        tier_l4:
          '<p>American containment in 1947 triggered swift Soviet retaliation across three linked phases, locking Europe into rival political and economic blocs by 1949. First, when bankrupt Britain warned in February 1947 that it could no longer defend Greece and Turkey, President Truman launched the Truman Doctrine on 12 March 1947. Armed with $400 million in aid and inspired by George Kennan’s containment strategy, Truman pledged support for free nations resisting communist minorities—ending US isolationism and directly challenging Moscow’s sphere.</p><p>Second, Washington backed military aid with massive economic firepower through the June 1947 Marshall Plan. By offering $13.3 billion to defeat hunger and unemployment in Western Europe, the USA stripped local communist parties in France and Italy of desperate voters while inviting Eastern states to apply—provided they opened budgets to American inspection.</p><p>Finally, Stalin viewed this economic lure as dangerous "dollar imperialism" designed to prise away his buffer zone, sparking decisive Soviet retaliation. Stalin ordered Czechoslovakia and Poland to reject Marshall dollars, then founded Cominform in September 1947 to enforce strict Kremlin loyalty and spark strikes in the West. To seal Eastern Europe economically, Moscow launched Comecon in January 1949, binding satellite trade directly to the USSR and completing Europe’s cold division.</p>',
      },
      q4: {
        question: '"The Marshall Plan did more than the Truman Doctrine to divide Europe between 1947 and 1949." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree partly because the Marshall Plan gave $13 billion to Western Europe and made Stalin set up Comecon. However, the Truman Doctrine started containment first and Soviet Cominform also divided Europe.',
        tier_l2: 'The Marshall Plan deeply divided Europe because its $13 billion in aid rebuilt Western capitalism while Stalin banned Eastern countries from joining and created Comecon in 1949. However, the Truman Doctrine in March 1947 had already declared the world split into two ways of life and committed America to containment. Meanwhile, Stalin’s own salami tactics, the 1948 Prague coup, and Cominform in 1947 widened the divide from the East. Overall, the Truman Doctrine drew the political battle lines, while the Marshall Plan made the economic division permanent.',
        tier_l4:
          '<p>The Marshall Plan played an immense role in cementing Europe’s economic division between 1947 and 1949. By injecting over $13 billion into sixteen Western European countries, George Marshall’s recovery programme transformed shattered cities like West Berlin into prosperous capitalist markets while slashing communist support in France and Italy. Crucially, because Marshall Aid demanded open budgets and Western economic integration, Stalin condemned it as "dollar imperialism", forced Poland and Czechoslovakia to refuse US funds, and launched Comecon in January 1949—splitting Europe into two incompatible trading systems.</p><p>However, arguing that the Marshall Plan divided Europe on its own overlooks the prior political rupture announced by the March 1947 Truman Doctrine. Responding to Britain’s withdrawal from Greece and Turkey—and shaped by George Kennan’s Long Telegram—Truman explicitly framed the globe as a permanent ideological clash between "free peoples" and "totalitarian regimes". By voting $400 million in military and economic aid and ending US isolationism, the Truman Doctrine established containment as an open political challenge to Moscow three months before Marshall ever spoke at Harvard.</p><p>Moreover, Soviet retaliation and prior expansion were equally vital in turning containment into a rigid continental split. Stalin had already built a communist buffer zone through salami tactics before 1947, and he replied to US initiatives not passively, but aggressively: creating Cominform in September 1947 to police satellite obedience and orchestrate Western strikes, then seizing Europe’s last eastern democracy in the February 1948 Prague coup.</p><p>Crucially, these policies acted as two halves of one strategy and one escalation cycle: the Truman Doctrine drew the ideological line, the Marshall Plan put $13 billion behind it, and Cominform and Comecon locked the eastern half shut in direct response.</p><p>Overall, while the Truman Doctrine fired the opening shot of US containment, the Marshall Plan did marginally more to make Europe’s division concrete and irreversible by 1949, turning competing ideas into two separate economic worlds—Western prosperity versus Soviet Comecon control.</p>',
      },
    },
    four_corners: {
      prompt: 'Which 1947–49 development did most to lock Europe into two rival camps?',
      corners: [
        { label: 'Truman Doctrine', summary: 'Declared open global containment and ended US isolationism.' },
        { label: 'Marshall Plan ($13bn)', summary: 'Built booming Western capitalism that Moscow feared.' },
        { label: 'Cominform (1947)', summary: 'Policed Eastern party loyalty and ordered Western strikes.' },
        { label: 'Comecon (1949)', summary: 'Closed Eastern Europe into a Moscow-run economic bloc.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 4 (KT 1.4): Berlin Blockade & Airlift (1948–49), Divided Germany & NATO
  // ==========================================================================
  {
    id: 'lesson_1_4',
    num: '04',
    ktNum: 1,
    prefix: 'KT 1.4',
    thematic_strand: 'Crises & Military Alliances',
    title: 'KT 1.4: The Berlin Blockade & Airlift (1948–49): Division of Germany & Formation of NATO',
    enquiry: 'How did the Berlin Airlift defeat Stalin’s blockade—and turn Cold War tension into permanent division?',
    datesBadge: '1948–1949',
    topicLabel: 'Part 1 (KT1): The origins of the Cold War, 1945–1949',
    specification_anchor:
      '1.4 The Berlin Blockade and Airlift, 1948–1949: Stalin’s Berlin Blockade (June 1948) and the Allied Berlin Airlift (1948–1949); Division of Germany into East and West (FRG and GDR) and formation of NATO (April 1949).',
    learning_objective:
      'Explain why Stalin launched the June 1948 Berlin Blockade, how the Allied Berlin Airlift defeated it without war, and how it led to the division of Germany (FRG and GDR) and NATO.',
    banner_image: '/images/aqa_cold_war/l04_banner_berlin_airlift_tempelhof_1948.jpg',
    banner_caption:
      'West Berlin children watching a US Air Force C-54 Skymaster roar overhead toward Tempelhof Airport during the 1948–1949 Berlin Airlift (USAF / Public Domain).',
    bridges: ['Bizonia & Deutschmark', 'Stalin’s Blockade', 'Allied Airlift', 'Two Germanys', 'NATO (Apr 1949)'],
    stages: [
      {
        stage: 1,
        date: 'Jan–Jun 1948',
        title: 'Bizonia, the Deutschmark & Stalin’s Blockade',
        tag: '🚧 RAILWAYS & ROADS CUT',
        actor: 'Western Allies & Joseph Stalin',
        trigger: 'Stalin’s Berlin Blockade (June 1948) cut off road, rail, and canal routes into West Berlin.',
        desc: 'Bizonia • Deutschmark • Stalin’s Berlin Blockade • June 1948',
        connective: 'Gambled on starving two million West Berliners into surrender without firing a shot.',
        question: 'Why did Stalin launch the Berlin Blockade in June 1948?',
        level_4:
          'When Britain, France, and the USA merged their German zones and launched the new Deutschmark in June 1948, Stalin feared a strong capitalist Germany and launched Stalin’s Berlin Blockade on 24 June 1948 to force Western troops out.',
        image: '/images/aqa_cold_war/l04_b1_deutschmark_essen_1948.jpg',
        image_alt: 'West German citizens queuing outside a Sparkasse bank in Essen for the June 1948 Deutschmark currency reform',
        caption:
          'German citizens queuing in Essen during the June 1948 Deutschmark currency reform—the immediate trigger for Stalin’s Berlin Blockade (CC BY-SA 3.0 DE).',
        vss_mode: 'photo',
        vss_stat: '24 Jun 1948 • Roads, Rail & Canals Cut',
        vss_html:
          'Western currency reform triggered <strong>Stalin’s Berlin Blockade (June 1948)</strong>, severing land and canal supply routes to West Berlin.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> By early 1948, Allied plans to govern Germany together had completely collapsed. Britain, France, and the United States united their western zones—first as Bizonia, then Trizonia—to revive German industry under the Marshall Plan. On 20 June 1948, they introduced a strong new currency, the <strong>Deutschmark</strong>, without consulting Moscow.',
          '<span class="para-ref">[1.2]</span> Stalin reacted furiously. Four days later, on 24 <strong>June 1948</strong>, he launched <strong>Stalin’s Berlin Blockade</strong>. Soviet soldiers blocked every road, railway, and canal crossing into the Western sectors of Berlin and cut electrical power. Trapping over two million West Berliners inside the Soviet zone, Stalin hoped starvation would force the Allies to abandon the city.',
        ],
      },
      {
        stage: 2,
        date: 'Jun 1948–May 1949',
        title: 'The Allied Berlin Airlift Defies the Siege',
        tag: '✈️ OPERATION VITTLES',
        actor: 'US & RAF Pilots and West Berliners',
        trigger: 'The Allied Berlin Airlift (1948–1949) flew food and coal across three air corridors.',
        desc: 'Allied Berlin Airlift • 1948–1949 • 277,000 flights • Tempelhof • coal & food',
        connective: 'Kept West Berlin alive through freezing winter and forced Stalin to blink first.',
        question: 'How did the Allied Berlin Airlift defeat Stalin’s blockade without starting a war?',
        level_4:
          'Instead of sending armed convoys that might trigger war, the Allied Berlin Airlift (1948–1949) flew over 277,000 sorties delivering 2.3 million tons of food and coal, daring Stalin to shoot down unarmed supply planes.',
        image: '/images/aqa_cold_war/l04_b2_c54_skymaster_unloading_1948.jpg',
        image_alt: 'USAF Douglas C-54 Skymaster unloading supply sacks onto a cargo truck at Berlin Tempelhof Airport during the 1948–49 Airlift',
        caption:
          'A US Air Force C-54 Skymaster unloading vital supplies in Berlin during the 1948–1949 Allied Airlift (USAF / Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1948–1949 • 277,000+ Allied Flights',
        vss_html:
          'The <strong>Allied Berlin Airlift (1948–1949)</strong> flew 2.3 million tons of food and coal into Berlin, forcing Stalin to lift the blockade.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> President Truman faced an agonising dilemma: breaking the blockade with armoured tanks risked sparking a Third World War, yet abandoning Berlin would wreck Western credibility. Truman turned to a bold third option—supplying the entire city exclusively from the sky along three agreed Allied air corridors.',
          '<span class="para-ref">[2.2]</span> During the <strong>Allied Berlin Airlift (1948–1949)</strong>, American and British Royal Air Force crews flew over 277,000 round-the-clock flights, delivering 2.3 million tons of coal, flour, and medicine. At peak speed, an aircraft landed at Tempelhof or Gatow every forty-five seconds. Humiliated and unwilling to fire the first shot, Stalin lifted the blockade in May 1949.',
        ],
      },
      {
        stage: 3,
        date: '1948–1949',
        title: 'Why Stalin Could Not Break the Airlift',
        tag: '⚖️ CONTAINMENT WITHOUT WAR',
        actor: 'Truman, Lucius Clay & Stalin',
        trigger: 'Air supply shifted the burden of starting World War Three onto Stalin.',
        desc: 'air corridors • B-29 bombers • West Berlin morale • nuclear deterrence',
        connective: 'Turned West Berlin into a world symbol of Western courage and Soviet failure.',
        question: 'Why did the Berlin Airlift prove a propaganda disaster for Stalin?',
        level_4:
          'Because legal air corridors protected Allied flights and Truman stationed nuclear-capable B-29 bombers in Britain, Stalin dared not shoot planes down—leaving the world cheering Allied pilots rescuing West Berliners.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Crisis Calculation (1948–49)',
          title: 'Why the Berlin Airlift Beat the Blockade Without Sparking War',
          default_index: 0,
          caption: 'Step through how Truman turned a Soviet trap into a devastating Western propaganda triumph.',
          steps: [
            {
              tab_label: '1. Legal Air Corridors',
              date: '1945 Rules',
              badge: 'Legal Shield',
              color: '#1d4ed8',
              title: 'Allies Held Written Air Access Rights',
              prose: 'Written 1945 treaties guaranteed three 20-mile-wide air corridors to Berlin, so flying food and coal kept the West strictly inside international law.',
              so_what: 'Stalin could not close the sky without committing open military aggression.',
            },
            {
              tab_label: '2. B-29 Deterrence',
              date: 'Jul 1948',
              badge: 'Nuclear Shadow',
              color: '#b91c1c',
              title: 'Truman Deployed B-29 Bombers to Britain',
              prose: 'In July 1948, Truman quietly moved sixty nuclear-capable B-29 bombers to British airfields—signalling America would not retreat.',
              so_what: 'Because the USSR did not yet have an atom bomb until August 1949, Stalin avoided shooting.',
            },
            {
              tab_label: '3. Propaganda Triumph',
              date: 'Winter 1948–49',
              badge: 'Candy Bombers',
              color: '#0f766e',
              title: 'West Berliners Refused Soviet Food Offers',
              prose: 'Despite freezing four-hour electricity rations, West Berliners endured bravely and loved pilots like Gail Halvorsen dropping miniature candy parachutes.',
              so_what: 'Stalin looked cruel trying to starve civilians while the West looked heroic.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'clash',
          kicker: 'BERLIN STANDOFF (1948–1949)',
          top: { num: '324 DAYS', sub: 'City fed from the sky' },
          left: { icon: '🚧', title: 'Soviet Siege', sub: 'Roads & power cut' },
          right: { icon: '✈️', title: 'Allied Airlift', sub: '2.3m tons flown in' },
        },
        vss_stat: '324 Days • Stalin Backed Down',
        vss_html:
          'Truman’s airlift and B-29 deterrence shifted the risk of war onto Moscow, turning Stalin’s siege into a Western triumph.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Why did Stalin back down after 324 days? Written 1945 agreements guaranteed three twenty-mile air corridors into Berlin. Shooting down unarmed cargo aircraft carrying flour and children’s medicine would have made the USSR look like the aggressor starting a nuclear war—especially after Truman moved nuclear-capable B-29 bombers to Britain in July 1948.',
          '<span class="para-ref">[3.2]</span> Meanwhile, ordinary West Berliners endured bitter winter cold and four-hour electricity rations rather than surrender to Soviet ration cards. Allied pilots like Lieutenant Gail Halvorsen, who dropped tiny handkerchief parachutes loaded with chocolate to cheering children, won global admiration—while Stalin’s image suffered a humiliating blow.',
        ],
      },
      {
        stage: 4,
        date: 'May–Oct 1949',
        title: 'Division of Germany Into East & West',
        tag: '🇩🇪 FRG AND GDR',
        actor: 'Konrad Adenauer & Walter Ulbricht',
        trigger: 'Germany formally split into the democratic FRG and communist GDR in 1949.',
        desc: 'Division of Germany • East and West • FRG • GDR',
        connective: 'Ended any real hope of a single reunited Germany for over forty years.',
        question: 'How did the Berlin crisis cement the division of Germany in 1949?',
        level_4:
          'Weeks after the blockade failed, the Western allies approved the democratic Federal Republic of Germany (FRG, West Germany) in May 1949, and Stalin replied in October 1949 by creating the communist German Democratic Republic (GDR, East Germany).',
        image: '/images/aqa_cold_war/l04_b4_gdr_founding_1949.jpg',
        image_alt: 'East German leaders Walter Ulbricht, Wilhelm Pieck, and Otto Grotewohl celebrating the founding of the GDR in October 1949',
        caption:
          'East German communist leaders Walter Ulbricht, Wilhelm Pieck, and Otto Grotewohl at the founding of the GDR on 7 October 1949 (CC BY-SA 3.0 DE).',
        vss_mode: 'photo',
        vss_stat: 'May & Oct 1949 • FRG & GDR Created',
        vss_html:
          'In 1949, the <strong>Division of Germany</strong> became permanent as the West formed the <strong>FRG</strong> and Moscow founded the <strong>GDR</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> The Berlin Blockade destroyed the last fragile dream of reuniting Germany peacefully. Convinced Stalin could never be trusted with control of the whole country, the Western Allies pressed ahead immediately with founding a new democratic German state. On 23 May 1949, their three zones became the Federal Republic of Germany (<strong>FRG</strong>), or West Germany, led by Chancellor Konrad Adenauer from Bonn.',
          '<span class="para-ref">[4.2]</span> Moscow responded on 7 October 1949 by turning its eastern zone into the communist German Democratic Republic (<strong>GDR</strong>), or East Germany, led by loyal Stalinists Walter Ulbricht and Otto Grotewohl. Thus the temporary 1945 occupation lines hardened into the <strong>Division of Germany</strong> into <strong>East and West</strong>.',
        ],
      },
      {
        stage: 5,
        date: '4 Apr 1949',
        title: 'Formation of NATO & Armed Containment',
        tag: '🛡️ NATO FORMED',
        actor: 'USA, Britain, France & Nine Allies',
        trigger: 'Fear of Soviet aggression led twelve nations to form NATO in April 1949.',
        desc: 'formation of NATO • April 1949 • collective defence • Article 5',
        connective: 'Turned political and economic containment into a permanent Western military alliance.',
        question: 'Why was the formation of NATO in April 1949 a major escalation?',
        level_4:
          'Shocked by the Berlin Blockade and 1948 Prague coup, twelve Western states signed the North Atlantic Treaty in April 1949, creating NATO’s peacetime military alliance pledging that an attack on one member meant an attack on all.',
        image: '/images/aqa_cold_war/l04_b5_truman_signing_nato_1949.jpg',
        image_alt: 'President Harry S. Truman signing the North Atlantic Treaty ratifying the formation of NATO in Washington, 1949',
        caption:
          'President Harry S. Truman signing the North Atlantic Treaty ratification in Washington in 1949, locking America into Western Europe’s military defence (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'COLD WAR MILITARISATION (1949)',
          steps: [
            { label: 'Prague & Berlin', sub1: '1948 shocks', sub2: 'Western fear' },
            { label: 'NATO (Apr 49)', sub1: '12 Allies sign', sub2: 'Article 5 shield' },
            { label: 'Soviet Response', sub1: 'Atom test Aug 49', sub2: 'Warsaw Pact 1955' },
          ],
        },
        vss_stat: 'Apr 1949 • 12-Nation Military Shield',
        vss_html:
          'The <strong>formation of NATO (April 1949)</strong> turned US containment into a permanent peacetime military alliance against Moscow.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Even while cargo planes still roared over Berlin, Western leaders forged a permanent shield against Soviet power. On 4 <strong>April 1949</strong>, twelve nations—including the United States, Canada, Britain, and France—signed the North Atlantic Treaty in Washington. The <strong>formation of NATO</strong> pledged collective military defence: an armed attack on any member would be treated as an attack on all.',
          '<span class="para-ref">[5.2]</span> NATO shattered America’s historic rule against peacetime European military pacts. Months later, in August 1949, the USSR detonated its first atomic bomb—ending America’s nuclear monopoly. With Germany split into <strong>FRG and GDR</strong> and nuclear rivals facing off across Europe, the Cold War moved rapidly from Berlin onto a global stage.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Soviet Military Announcement Beginning the Berlin Blockade (24 June 1948)',
        type: 'text',
        quote:
          'Owing to technical difficulties on the railway line between Berlin and the western zones, all passenger and freight traffic from the west into Berlin must cease from midnight tonight. Coal and barge traffic along the waterways is also suspended until essential repairs are finished.',
        provenance: 'Adapted from the official Soviet Military Administration bulletin issued in Berlin, 24 June 1948.',
        question_badge: 'Provenance & Excuses',
        question: 'Why did Soviet officials blame "technical difficulties" rather than politics in Source A?',
        model_answer:
          'Source A used "technical difficulties" as a legal excuse so Moscow could starve West Berlin after the Western Deutschmark reform without openly admitting it was breaking 1945 Four-Power access agreements.',
        context:
          'Because rail tracks and bridges were suddenly closed on the exact night West Berlin received new currency, nobody in Washington or London believed the repair story.',
        discussion_prompt:
          'How did Stalin’s cautious excuse in Source A betray his fear of triggering open war with the USA?',
      },
      {
        letter: 'B',
        title: 'Lieutenant Gail Halvorsen, "The Candy Bomber" (1948)',
        type: 'image',
        image: '/images/aqa_cold_war/l04_s2_candy_bomber_1948.jpg',
        image_alt: 'US Air Force pilot Lieutenant Gail Halvorsen tying tiny handkerchief parachutes to sweets during Operation Little Vittles in 1948',
        caption: 'Lieutenant Gail Halvorsen tying miniature handkerchief parachutes to sweets for West Berlin children during the 1948–49 Airlift (USAF / Public Domain).',
        provenance: 'Official US Air Force publicity photograph taken during Operation Little Vittles, 1948.',
        question_badge: 'Hearts & Minds Propaganda',
        question: 'How useful is Source B for understanding how the Berlin Airlift changed Western-German relations?',
        model_answer:
          'Source B captures how US pilots like Halvorsen turned an emergency military supply mission into an unforgettable humanitarian gesture, helping transform former wartime enemies in West Berlin into loyal democratic allies—though as an official US Air Force photo it highlights warmth rather than freezing winter shortages.',
        context:
          'West Berlin children nicknamed Halvorsen "Uncle Wiggly Wings" because he rocked his plane’s wings before dropping chocolate.',
        discussion_prompt:
          'Why did winning German hearts and minds matter just as much to Truman as delivering coal?',
      },
      {
        letter: 'C',
        title: 'Mayor Ernst Reuter’s Speech to 300,000 West Berliners (9 September 1948)',
        type: 'text',
        quote:
          'Peoples of the world, look upon this city! Recognise that you cannot and must not abandon this city and these people. Only one power threatens Berlin today, and we stand firm for freedom against tyranny.',
        provenance: 'Adapted from West Berlin Mayor Ernst Reuter’s speech outside the ruined Reichstag before 300,000 Berliners, 9 September 1948.',
        question_badge: 'Local Agency & Morale',
        question: 'What does Source C show about the role of ordinary West Berliners during the Blockade?',
        model_answer:
          'Source C proves West Berliners were not passive victims: 300,000 citizens rallied publicly behind democratic freedom and rejected Soviet offers of East Berlin ration cards.',
        context:
          'Only around two per cent of West Berliners crossed over to take Soviet food supplies during the entire eleven-month siege.',
        discussion_prompt:
          'Could the Allied Berlin Airlift have succeeded if West Berliners themselves had lost heart?',
      },
      {
        letter: 'D',
        title: 'Signing Ceremony of the North Atlantic Treaty (4 April 1949)',
        type: 'image',
        image: '/images/aqa_cold_war/l04_s4_nato_signing_1949.jpg',
        image_alt: 'Twelve Western foreign ministers and leaders gathered in Washington to sign the North Atlantic Treaty creating NATO on 4 April 1949',
        caption: 'Foreign ministers signing the North Atlantic Treaty in Washington on 4 April 1949, watched by President Truman (NARA / Public Domain).',
        provenance: 'Official US Department of State photograph taken in the Departmental Auditorium, Washington, D.C., 4 April 1949.',
        question_badge: 'AQA Visual & Context',
        question: 'Source D shows a major turning point in US foreign policy in April 1949. How do you know?',
        model_answer:
          'Source D records twelve Western governments—with Truman looking on—formally signing NATO’s founding treaty in Washington, breaking America’s long tradition of avoiding peacetime military alliances in Europe.',
        context:
          'Fear sparked by both the February 1948 Prague coup and the ongoing Berlin Blockade persuaded Canada, the USA, Britain, France, and eight European partners to sign.',
        discussion_prompt:
          'Why did Stalin later claim NATO proved the West—not the USSR—was preparing aggressive war?',
      },
      {
        letter: 'E',
        title: 'Article 5 of the North Atlantic Treaty (4 April 1949)',
        type: 'text',
        quote:
          'The Parties agree that an armed attack against one or more of them in Europe or North America shall be considered an attack against them all; and consequently each will assist the Party so attacked by taking such action as it deems necessary, including the use of armed force.',
        provenance: 'Adapted from Article 5 of the North Atlantic Treaty signed in Washington, D.C., 4 April 1949.',
        question_badge: 'Collective Defence',
        question: 'Why did the wording of Article 5 in Source E alarm Soviet planners in Moscow?',
        model_answer:
          'Article 5 meant any Soviet military move against a smaller Western European member like West Berlin’s allies or Norway would automatically trigger combined American nuclear and military retaliation.',
        context:
          'When West Germany later joined NATO in May 1955, Moscow answered immediately by founding the rival Warsaw Pact.',
        discussion_prompt:
          'How did NATO change the Cold War from an economic contest into a permanent military standoff?',
      },
    ],
    vocab: [
      { term: 'Deutschmark', definition: 'The strong new currency introduced by the Western Allies in June 1948 to revive western Germany’s economy, triggering Stalin’s Berlin Blockade.' },
      { term: 'Berlin Blockade', definition: 'Stalin’s closure of all road, rail, and canal routes into West Berlin from June 1948 to May 1949 to force Western troops out.' },
      { term: 'Berlin Airlift', definition: 'The 1948–1949 US and British air operation that flew 2.3 million tons of supplies into West Berlin, defeating Stalin’s blockade.' },
      { term: 'Air corridors', definition: 'Three twenty-mile-wide sky lanes guaranteed by 1945 Allied agreements allowing Western planes into Berlin.' },
      { term: 'FRG', definition: 'The Federal Republic of Germany (West Germany), founded as a democratic state in May 1949 from the British, French, and US zones.' },
      { term: 'GDR', definition: 'The German Democratic Republic (East Germany), founded as a Soviet-backed communist state in October 1949.' },
      { term: 'NATO', definition: 'The North Atlantic Treaty Organisation, a collective Western military alliance formed in April 1949 under US leadership.' },
      { term: 'Article 5', definition: 'The core NATO pledge declaring that an armed attack on one member state is an attack against all members.' },
    ],
    vocab_cloze_text:
      'When the Western Allies introduced the [Deutschmark] in June 1948, Stalin retaliated with the [Berlin Blockade] to starve West Berlin. Rather than fight on land, Western pilots flew along agreed [Air corridors] during the eleven-month [Berlin Airlift], forcing Stalin to retreat. Soon after, Germany split permanently into the democratic [FRG] and communist [GDR], while twelve Western nations formed [NATO] in April 1949 built around [Article 5] collective defence.',
    do_now: [
      { stage: 1, question: 'What $13 billion US programme poured recovery aid into Western Europe from 1947?', answer: 'The Marshall Plan', explanation: 'Launched by George Marshall, it revived Western economies and cut communist electoral support.' },
      { stage: 1, question: 'Which March 1947 policy pledged US support for free nations resisting communism?', answer: 'The Truman Doctrine', explanation: 'Truman began with $400 million for Greece and Turkey, ending US isolationism.' },
      { stage: 2, question: 'What organisation did Stalin create in September 1947 to control European communist parties?', answer: 'Cominform', explanation: 'Cominform enforced Kremlin obedience and directed strikes against Marshall Aid.' },
      { stage: 2, question: 'Which 1949 Soviet economic body bound Eastern Europe’s trade to Moscow?', answer: 'Comecon', explanation: 'Comecon was Stalin’s economic reply to the Marshall Plan.' },
      { stage: 3, question: 'Who sent the 1946 Long Telegram from Moscow advocating firm US containment?', answer: 'George F. Kennan', explanation: 'Kennan’s Long Telegram shaped Truman’s containment strategy.' },
      { stage: 3, question: 'Which Eastern European country fell to a communist coup in February 1948?', answer: 'Czechoslovakia', explanation: 'Klement Gottwald’s coup shocked the US Congress into backing Marshall Aid.' },
      { stage: 4, question: 'Which Yugoslav communist leader split publicly with Stalin in June 1948?', answer: 'Marshal Josip Broz Tito', explanation: 'Tito pursued independent communism after refusing Soviet interference.' },
      { stage: 4, question: 'Where did Churchill warn in March 1946 that an Iron Curtain had split Europe?', answer: 'Fulton, Missouri', explanation: 'Churchill’s Fulton address highlighted Soviet expansion from Stettin to Trieste.' },
      { stage: 5, question: 'Why was Berlin particularly vulnerable inside post-1945 Germany?', answer: 'It lay deep inside the Soviet occupation zone', explanation: 'West Berlin relied on supply routes crossing Soviet-controlled East Germany.' },
      { stage: 5, question: 'What weapon did America hold a monopoly over until August 1949?', answer: 'The atomic bomb', explanation: 'American nuclear monopoly influenced early Cold War standoffs until Stalin tested a Soviet bomb.' },
    ],
    quiz: [
      { stage: 1, q: 'What economic move by the Western Allies on 20 June 1948 triggered Stalin’s Berlin Blockade?', options: ['Introducing the new Deutschmark currency', 'Bombing East Berlin factories', 'Signing the Warsaw Pact', 'Pulling US troops out of France'], a: 'Introducing the new Deutschmark currency', explanation: 'Stalin feared a separate, prosperous West German economy anchored by the Deutschmark.' },
      { stage: 1, q: 'When did Stalin launch the Berlin Blockade?', options: ['24 June 1948', '12 March 1947', '4 April 1949', '13 August 1961'], a: '24 June 1948', explanation: 'Soviet troops severed road, rail, and canal access four days after the Deutschmark launched.' },
      { stage: 1, q: 'What did Soviet forces shut down alongside roads and railways into West Berlin?', options: ['Canal barges and electrical power supplies', 'Allied aircraft engines', 'French ports on the Atlantic', 'Yugoslavia’s coastline'], a: 'Canal barges and electrical power supplies', explanation: 'Stalin tried to freeze and starve over two million West Berliners into surrender.' },
      { stage: 1, q: 'What were the merged British and American zones initially called in 1947 before France joined?', options: ['Bizonia', 'Comecon', 'Cominform', 'Rhineland'], a: 'Bizonia', explanation: 'Britain and the USA merged their zones into Bizonia before France joined to form Trizonia.' },
      { stage: 2, q: 'Why did President Truman reject sending an armed tank convoy down the roads into Berlin?', options: ['It risked sparking a full-scale Third World War', 'America had zero tanks in Germany', 'France asked Truman to hand Berlin to Stalin', 'West Berlin already belonged to Poland'], a: 'It risked sparking a full-scale Third World War', explanation: 'Firing on Soviet roadblocks could have ignited immediate war.' },
      { stage: 2, q: 'Roughly how many supply flights did American and British aircrews fly during the Berlin Airlift?', options: ['Over 277,000 flights', 'Around 1,500 flights', 'About 12,000 flights', 'Two million flights'], a: 'Over 277,000 flights', explanation: 'Allied aircraft flew 277,000+ sorties delivering 2.3 million tons of supplies.' },
      { stage: 2, q: 'Which airport in West Berlin handled a landing roughly every 45 seconds at the Airlift’s peak?', options: ['Tempelhof', 'Heathrow', 'Orly', 'Warsaw'], a: 'Tempelhof', explanation: 'Tempelhof and Gatow kept West Berlin fed and heated throughout the winter of 1948–49.' },
      { stage: 2, q: 'When did Stalin accept defeat and reopen land routes into Berlin?', options: ['May 1949', 'August 1948', 'October 1950', 'June 1946'], a: 'May 1949', explanation: 'After 324 days of failure, Stalin lifted the blockade in May 1949.' },
      { stage: 3, q: 'Why did international law protect the Western supply flights over Soviet-controlled East Germany?', options: ['1945 Allied agreements guaranteed three twenty-mile air corridors', 'The United Nations banned Soviet radar', 'Stalin had sold the sky to Britain', 'East Germany had no airfields'], a: '1945 Allied agreements guaranteed three twenty-mile air corridors', explanation: 'Written air corridor rights forced Stalin either to accept the flights or fire first.' },
      { stage: 3, q: 'Which aircraft did President Truman deploy to British airfields in July 1948 to deter Soviet attack?', options: ['Nuclear-capable B-29 bombers', 'U-2 spy planes', 'Soviet MiG fighters', 'Apollo rockets'], a: 'Nuclear-capable B-29 bombers', explanation: 'Moving B-29 bombers to Britain reminded Moscow of America’s nuclear monopoly.' },
      { stage: 3, q: 'Who became famous as the "Candy Bomber" dropping chocolate parachutes to Berlin children?', options: ['Lieutenant Gail Halvorsen', 'General Douglas MacArthur', 'George Kennan', 'Francis Gary Powers'], a: 'Lieutenant Gail Halvorsen', explanation: 'Halvorsen’s Operation Little Vittles turned Allied pilots into heroes in West Berlin.' },
      { stage: 3, q: 'How did the Berlin Airlift affect international opinion of the two superpowers?', options: ['It made the West look heroic and Stalin look cruel and defeated', 'It persuaded West Berliners to vote communist', 'It ended all Marshall Aid to Germany', 'It forced Britain out of Germany'], a: 'It made the West look heroic and Stalin look cruel and defeated', explanation: 'Feeding two million besieged citizens from the sky won huge global prestige for the West.' },
      { stage: 4, q: 'What was the official name of West Germany founded in May 1949?', options: ['Federal Republic of Germany (FRG)', 'German Democratic Republic (GDR)', 'Weimar Republic', 'People’s Republic of Berlin'], a: 'Federal Republic of Germany (FRG)', explanation: 'The three Western zones united as the Federal Republic of Germany (FRG) in May 1949.' },
      { stage: 4, q: 'Who became the first Chancellor of democratic West Germany (FRG) in 1949?', options: ['Konrad Adenauer', 'Walter Ulbricht', 'Klement Gottwald', 'Josip Broz Tito'], a: 'Konrad Adenauer', explanation: 'Konrad Adenauer led the new West German democracy from Bonn.' },
      { stage: 4, q: 'What was the official name of communist East Germany founded in October 1949?', options: ['German Democratic Republic (GDR)', 'Federal Republic of Germany (FRG)', 'Bizonia', 'Prussian Republic'], a: 'German Democratic Republic (GDR)', explanation: 'Stalin responded in October 1949 by establishing the communist GDR.' },
      { stage: 4, q: 'Which East German communist leaders headed the new GDR in October 1949?', options: ['Walter Ulbricht and Otto Grotewohl', 'Harry Truman and George Marshall', 'Imre Nagy and Alexander Dubček', 'Willy Brandt and Helmut Schmidt'], a: 'Walter Ulbricht and Otto Grotewohl', explanation: 'Ulbricht and Grotewohl ran the GDR under close Soviet supervision.' },
      { stage: 5, q: 'When did twelve Western nations sign the treaty creating NATO?', options: ['4 April 1949', '12 March 1947', '24 June 1948', '14 May 1955'], a: '4 April 1949', explanation: 'NATO was founded in Washington on 4 April 1949 while the Berlin Airlift was still under way.' },
      { stage: 5, q: 'What did Article 5 of the NATO treaty promise member nations?', options: ['An attack on one member is treated as an attack on all', 'Free Marshall Plan loans forever', 'Guaranteed reunification of Berlin', 'Joint space flights to the Moon'], a: 'An attack on one member is treated as an attack on all', explanation: 'Collective defence meant Soviet aggression in Europe would meet combined US military power.' },
      { stage: 5, q: 'Which event in August 1949 ended America’s nuclear monopoly just months after NATO formed?', options: ['The USSR tested its first atomic bomb', 'China tested a hydrogen bomb', 'Britain withdrew from NATO', 'Truman dismantled all US bombers'], a: 'The USSR tested its first atomic bomb', explanation: 'The August 1949 Soviet atomic test shattered US nuclear security.' },
      { stage: 5, q: 'How did the Berlin Blockade change the nature of the Cold War by late 1949?', options: ['It cemented permanent German division and rival military alliances', 'It ended Cold War tension across Europe', 'It united East and West Germany under the UN', 'It removed all Soviet troops from Eastern Europe'], a: 'It cemented permanent German division and rival military alliances', explanation: 'Germany split into FRG and GDR, and NATO turned containment into armed confrontation.' },
    ],
    exam_practice: {
      q2: {
        sourceRefs: ['B', 'D'],
        question: 'How useful are Sources B and D to a historian studying the impact of the Berlin Blockade on West-East relations in 1948–1949? Explain your answer using Sources B and D and your contextual knowledge. [12 marks]',
        tier_l1: 'Source B shows a pilot giving sweets to German children, which made people like America. Source D shows leaders signing NATO in 1949, which shows countries teamed up against Russia.',
        tier_l2: 'Source B is useful because it shows how US Air Force Operation Little Vittles won German goodwill during the 1948–49 Berlin Airlift, though as an official publicity photo it leaves out winter cold and fuel rationing. Source D is useful because it captures twelve nations signing NATO in April 1949, proving how the Berlin crisis and Prague coup pushed the West into a permanent military alliance. Together they show both German hearts-and-minds gains and armed bloc division.',
        tier_l4:
          '<p>Sources B and D together provide exceptional insight into both the human triumph and the permanent military consequences of the 1948–1949 Berlin crisis.</p><p>Source B—an official 1948 US Air Force photograph of Lieutenant Gail Halvorsen tying sweets to handkerchief parachutes—is highly useful for demonstrating how the Allied Berlin Airlift transformed West German attitudes. Only three years after defeating Nazi Germany, American and British crews flew over 277,000 sorties to keep two million West Berliners alive after Stalin cut road, rail, and power links in June 1948. Halvorsen’s "Operation Little Vittles" won global sympathy and cemented West German loyalty to Western democracy. However, a historian must recognise Source B’s purpose: taken for US Air Force publicity, it focuses on uplifting goodwill rather than the brutal hardship of four-hour daily electricity rations or the strategic threat posed by Truman moving nuclear B-29 bombers to Britain.</p><p>Source D complements Source B brilliantly by revealing the hard diplomatic consequence unfolding in Washington on 4 April 1949—even before Stalin lifted the blockade in May. Recording twelve Western foreign ministers signing the North Atlantic Treaty beneath Truman’s gaze, Source D proves how fears triggered by the Prague coup and Berlin Blockade convinced America to abandon peacetime isolationism permanently through Article 5 collective defence. While an official State Department ceremony cannot show Moscow’s angry fear of encirclement or the later creation of the FRG, GDR, and Warsaw Pact, it accurately dates NATO’s birth.</p><p>Taken together, Sources B and D reveal the double impact of the Berlin crisis: winning ordinary German loyalty in the West while locking Europe into rival military alliances.</p>',
      },
      q3: {
        question: 'Write an account of how the introduction of the Deutschmark in June 1948 led to an international crisis in Berlin and the permanent division of Germany. [8 marks]',
        tier_l1: 'The Western allies brought in the Deutschmark in June 1948. Stalin hated this and blocked roads into Berlin. Then the Allies flew in supplies in the Berlin Airlift, and Germany split into East and West.',
        tier_l2: 'The crisis escalated in three steps from 1948 to 1949. First, when the Western Allies unified their zones and launched the Deutschmark in June 1948, Stalin launched the Berlin Blockade to cut off West Berlin and starve the West out. Next, Truman launched the Allied Berlin Airlift, flying 2.3 million tons of supplies along legal air corridors while deploying B-29 bombers, forcing Stalin to back down in May 1949. Finally, the standoff made cooperation impossible, splitting Germany into the FRG and GDR and pushing twelve nations to form NATO.',
        tier_l4:
          '<p>The 1948 Berlin crisis turned economic disagreement into Europe’s first armed superpower confrontation across three linked phases. First, after merging their zones into Bizonia and pouring in Marshall Aid, Britain, France, and the USA introduced the new Deutschmark on 20 June 1948 without Moscow’s consent. Alarmed that a booming capitalist showcase inside Germany would destabilise his impoverished zone, Stalin severed all road, rail, canal, and power links to West Berlin on 24 June—gambling that two million trapped civilians would force Western troops to withdraw.</p><p>Second, President Truman refused either to retreat or to risk war with land tanks. Instead, the Allied Berlin Airlift flew over 277,000 sorties carrying 2.3 million tons of coal and food along legally protected air corridors, while sixty nuclear-capable B-29 bombers arrived in Britain. Unable to shoot unarmed planes down without starting a nuclear war, Stalin suffered a humiliating defeat and reopened routes in May 1949.</p><p>Finally, the siege destroyed any prospect of German reunification and militarised the Cold War. In April 1949, fear of Soviet bullying led twelve nations to form NATO with Article 5 collective defence. Weeks later, the Western zones became the democratic Federal Republic of Germany (FRG), followed in October 1949 by the Soviet-backed German Democratic Republic (GDR)—locking Germany and Europe into two armed halves.</p>',
      },
      q4: {
        question: '"The Berlin Blockade and Airlift was the most important turning point in the origins of the Cold War between 1945 and 1949." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree because the Berlin Blockade nearly caused war in 1948, led to the Berlin Airlift, split Germany into East and West, and created NATO in 1949. However, Potsdam, the atom bomb, the Iron Curtain, and the Truman Doctrine were also very important.',
        tier_l2: 'The Berlin Blockade and Airlift (1948–49) was a massive turning point because it brought superpowers to the edge of direct clash, directly caused the permanent split of Germany into the FRG and GDR, and prompted the formation of NATO in April 1949. However, earlier events in 1945–46—such as ideological mistrust, Potsdam rows over Poland, and the Hiroshima atomic bomb—had already shattered the Grand Alliance. Furthermore, the 1947 Truman Doctrine and Marshall Plan launched active US containment and triggered Cominform before Berlin. Overall, Berlin was the decisive climax that froze Europe into armed blocs, building on 1945–47 foundations.',
        tier_l4:
          '<p>There is a compelling argument that the 1948–1949 Berlin Blockade and Airlift was the decisive turning point that locked Europe into the Cold War. Before June 1948, Germany technically remained four temporary occupation zones awaiting a final peace treaty. Stalin’s blockade of West Berlin—triggered by Western Marshall Aid and the Deutschmark—produced the first direct armed standoff between the superpowers. The eleven-month Allied Berlin Airlift proved Truman would neither retreat nor trigger nuclear war, forcing Stalin to back down in May 1949. Crucially, the siege destroyed the last hope of a united Germany, producing the democratic FRG and communist GDR, while terrifying twelve Western nations into creating NATO’s peacetime military alliance in April 1949.</p><p>However, treating Berlin as the sole turning point ignores how profoundly superpower trust had already broken in 1945. Deep ideological differences between capitalism and communism meant the Grand Alliance survived only while Nazi Germany fought. At Yalta and Potsdam in 1945, rows over Polish elections and German reparations had already stalled Allied cooperation, while America’s secret use of atomic bombs on Hiroshima and Nagasaki in August 1945 convinced Stalin he faced nuclear blackmail—prompting his rapid Soviet bomb project and tight grip on Eastern Europe.</p><p>Equally pivotal was 1947, when political and economic containment replaced wartime diplomacy altogether. Churchill’s March 1946 Iron Curtain speech sounded the warning, yet it was the March 1947 Truman Doctrine—ending US isolationism with $400 million for Greece and Turkey—and the $13 billion Marshall Plan that actively drew the battle lines. Those twin American moves provoked Stalin’s immediate retaliation through Cominform (1947), the February 1948 Prague coup, and Comecon (1949)—proving Europe was already splitting before Stalin closed Berlin’s roads.</p><p>Crucially, these events formed an escalating causal chain: 1945 broke trust, 1947 created rival economic and political doctrines, and 1948–49’s Berlin crisis tested Western resolve and turned economic rivalry into two separate German states and armed military pacts.</p><p>Overall, while 1945 and 1947 launched the ideological and economic Cold War, the Berlin Blockade and Airlift was the most decisive turning point by 1949 because it resolved the central German question through permanent partition and created NATO’s military confrontation across the Iron Curtain.</p>',
      },
    },
    four_corners: {
      prompt: 'What was the single greatest consequence of the 1948–49 Berlin Blockade and Airlift?',
      corners: [
        { label: 'Divided Germany', summary: 'Split permanently into democratic FRG and communist GDR.' },
        { label: 'Formation of NATO', summary: 'Turned US containment into a permanent military alliance.' },
        { label: 'Containment Without War', summary: 'Proved the West could resist Stalin without firing first.' },
        { label: 'West German Loyalty', summary: 'Airlift heroism turned former enemies into trusted allies.' },
      ],
    },
  },
];

module.exports = { KT1_LESSONS };
