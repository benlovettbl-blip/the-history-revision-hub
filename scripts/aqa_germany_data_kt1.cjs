/**
 * Part 1 (KT1) Lesson Data (Lessons 1–4)
 * AQA GCSE (9–1) History Paper 1 Section A (8145/1A/B):
 * Germany, 1890–1945: Democracy and dictatorship
 */

const KT1_LESSONS = [
  // ==========================================================================
  // LESSON 1 (KT 1.1): Kaiser Wilhelm II, Industrialisation, SPD & Navy Laws (1890–1914)
  // ==========================================================================
  {
    id: 'lesson_1_1',
    num: '01',
    ktNum: 1,
    prefix: 'KT 1.1',
    thematic_strand: 'Imperial Power & Growth of Democracy',
    title: 'KT 1.1: Kaiser Wilhelm II, Industrialisation, Socialism & the Navy Laws (1890–1914)',
    enquiry: 'Why was Imperial Germany so difficult for Kaiser Wilhelm II to govern between 1890 and 1914?',
    datesBadge: '1890–1914',
    topicLabel: 'Part 1 (KT1): Germany and the Growth of Democracy, 1890–1929',
    specification_anchor:
      '1.1 Kaiser Wilhelm II and the difficulties of ruling Germany: Kaiser Wilhelm II character, personal rule, imperial constitution (Kaiser, Chancellor, Bundesrat, Reichstag); rapid industrialisation, social reform, parliamentary government and the Social Democratic Party (SPD); Prussian militarism, Weltpolitik, and the Navy Laws (1898–1912).',
    learning_objective:
      'Explain how Kaiser Wilhelm II’s personal rule and the imperial constitution clashed with rapid industrialisation, the rise of the Social Democratic Party (SPD), Prussian militarism, Weltpolitik, and the Navy Laws (1898–1912).',
    banner_image: '/images/aqa_germany/l01_banner_imperial_reichstag_1900.jpg',
    banner_caption:
      '1898 Berlin postcard showing the domed Imperial Reichstag building beside the Brandenburg Gate, symbolising the tension between parliament and crown (Public Domain).',
    bridges: ['Imperial Rule', 'Rapid Industry', 'Rise of SPD', 'Prussian Military', 'Naval Race'],
    stages: [
      {
        stage: 1,
        date: '1888–1890',
        title: 'Kaiser Wilhelm II & the Imperial Constitution',
        tag: '👑 PERSONAL RULE & CONSTITUTION',
        actor: 'Kaiser Wilhelm II, Chancellor, Bundesrat & Reichstag',
        trigger: 'Personal Rule, allowing the Kaiser to appoint chancellors without parliament.',
        desc: 'Kaiser Wilhelm II • personal rule • imperial constitution • Bundesrat • Reichstag',
        connective:
          'Concentrated executive and military authority in the monarch even though adult men voted for the Reichstag.',
        question: 'How did the imperial constitution support Kaiser Wilhelm II’s personal rule?',
        level_4:
          'Under the imperial constitution, Kaiser Wilhelm II exercised personal rule by appointing the Chancellor, commanding the army, and guiding foreign policy, while the conservative Bundesrat could block laws passed by the elected Reichstag.',
        image: '/images/aqa_germany/l01_b1_wilhelm_ii_tangier_1905.jpg',
        image_alt:
          'Archival 1905 photograph of Kaiser Wilhelm II wearing a spiked Prussian helmet riding a white horse through Tangier during a diplomatic tour',
        caption:
          'Kaiser Wilhelm II riding a white horse in Tangier in 1905, projecting his theatrical personal rule and imperial ambition abroad (Public Domain).',
        vss_stat: '1890 Dismissal of Bismarck • Personal Rule',
        vss_html:
          '<strong>Kaiser Wilhelm II</strong>’s impulsive <strong>character</strong> shaped <strong>personal rule</strong> through the <strong>imperial constitution</strong>, controlling the <strong>Chancellor</strong> and <strong>Bundesrat</strong> above the <strong>Reichstag</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> When twenty-nine-year-old <strong>Kaiser Wilhelm II</strong> became German Emperor in 1888, he brought a restless, impulsive <strong>character</strong> to the throne. Born with a withered left arm, he overcompensated by wearing glittering military uniforms and delivering boastful speeches. In 1890, Wilhelm dismissed veteran Chancellor Otto von Bismarck so he could exercise direct <strong>personal rule</strong> over Europe’s fastest-rising empire.',
          '<span class="para-ref">[1.2]</span> The <strong>imperial constitution</strong> handed Wilhelm enormous power. The Kaiser alone appointed and sacked the <strong>Chancellor</strong>, controlled foreign policy, and commanded the armed forces. Although every man over twenty-five elected the <strong>Reichstag</strong> parliament, deputies could not choose ministers. Above parliament sat the <strong>Bundesrat</strong>, a council of twenty-five states led by conservative Prussia that could veto democratic bills.',
        ],
      },
      {
        stage: 2,
        date: '1890–1914',
        title: 'Rapid Industrialisation & Social Tensions',
        tag: '🏭 INDUSTRIAL GIANT',
        actor: 'Factory Workers, Krupp Industrialists & Junkers',
        trigger: 'Ruhr Steel & Coal Boom, overtaking Britain in steel output by 1914.',
        desc: 'rapid industrialisation • steel and chemicals • urban overcrowding • social reform',
        connective:
          'Turned Germany into Europe’s industrial powerhouse while packing millions of poorly paid workers into crowded city tenements.',
        question: 'How did rapid industrialisation transform German society between 1890 and 1914?',
        level_4:
          'Rapid industrialisation made Germany produce more steel and chemicals than Britain by 1914, enriching industrialists while drawing millions into crowded, low-wage cities that demanded stronger social reform.',
        image: '/images/aqa_germany/l01_b2_krupp_steelworks_essen_1900.jpg',
        image_alt:
          'Archival circa 1900 monochrome postcard showing crowds of industrial workers walking outside the towering chimneys and gates of the Krupp steelworks in Essen',
        caption:
          'Crowds of steelworkers arriving at the Krupp cast-steel works in Essen in the Ruhr around 1900, at the heart of Germany’s industrial boom (Public Domain).',
        vss_stat: '2/3 of Europe’s Steel • 65 Million Citizens',
        vss_html:
          '<strong>Rapid industrialisation</strong> made Germany overtake Britain in steel and chemicals by 1914, creating crowded cities and rising pressure for <strong>social reform</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Between 1890 and 1914, Germany underwent <strong>rapid industrialisation</strong> on a breathtaking scale. Huge firms such as Krupp in Essen and Siemens in Berlin led Europe in steel, electrical engineering, and chemicals. By 1914, German blast furnaces produced twice as much steel as Britain, while national population surged past sixty-five million.',
          '<span class="para-ref">[2.2]</span> This boom sharpened bitter class divisions. Wealthy factory owners and traditional Prussian aristocratic landowners, known as Junkers, fiercely guarded their privileges and low taxes. Meanwhile, millions of industrial workers endured long twelve-hour shifts and cramped tenement flats. Even though earlier <strong>social reform</strong> had introduced basic sickness insurance and pensions, workers demanded fairer wages, shorter hours, and a real political voice.',
        ],
      },
      {
        stage: 3,
        date: '1890–1912',
        title: 'Growth of Parliamentary Government & the SPD',
        tag: '🗳️ SOCIALISM & THE REICHSTAG',
        actor: 'August Bebel, Social Democratic Party (SPD) & Trade Unions',
        trigger: '1912 Election Victory, making the SPD the largest party in the Reichstag.',
        desc: 'Social Democratic Party (SPD) • parliamentary government • trade unions • 1912 election',
        connective:
          'Forced the Kaiser and his Chancellors to negotiate with an increasingly assertive parliament rather than rule unchallenged.',
        question: 'Why did the growth of the SPD alarm Kaiser Wilhelm II by 1912?',
        level_4:
          'Backed by over three million trade unionists, the Social Democratic Party (SPD) won 110 seats in 1912 to become the largest Reichstag party, demanding true parliamentary government and fairer wealth distribution.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive Constitutional Map',
          title: 'How the Imperial German Constitution Worked (1890–1914)',
          default_index: 0,
          caption: 'Step through the four power centres of Imperial Germany to see why Kaiser Wilhelm II clashed with the Reichstag.',
          steps: [
            {
              tab_label: '1. The Kaiser',
              date: 'Supreme Ruler',
              badge: 'Personal Rule',
              color: '#b45309',
              title: 'Kaiser Wilhelm II (Hereditary Emperor)',
              prose:
                'Commanded the armed forces, directed foreign policy, appointed or dismissed the Chancellor at will, and could dissolve the Reichstag whenever deputies defied him.',
            },
            {
              tab_label: '2. Chancellor',
              date: 'Chief Minister',
              badge: 'Appointed by Kaiser',
              color: '#dc2626',
              title: 'Imperial Chancellor (e.g. Bülow & Bethmann-Hollweg)',
              prose:
                'Ran daily government and drafted budgets, answering strictly to the Kaiser rather than to elected deputies—yet still needed Reichstag votes to pass taxes.',
            },
            {
              tab_label: '3. Bundesrat',
              date: 'Upper House',
              badge: 'Prussian Veto',
              color: '#7c3aed',
              title: 'The Bundesrat (58 State Delegates)',
              prose:
                'Represented the twenty-five German states; conservative Prussia held seventeen seats—enough to veto any constitutional reform it disliked.',
            },
            {
              tab_label: '4. Reichstag',
              date: 'Elected Parliament',
              badge: 'SPD = 110 Seats (1912)',
              color: '#0284c7',
              title: 'The Reichstag (Universal Male Suffrage)',
              prose:
                'Elected by men aged twenty-five and over; could reject budgets and tax bills, turning the rising SPD into a constant brake on imperial spending.',
            },
          ],
        },
        vss_img: '/images/aqa_germany/ki_august_bebel_spd.jpg',
        vss_stat: '110 SPD Seats (1912) • 3.3m Union Members',
        vss_html:
          'Backed by trade unions, the <strong>Social Democratic Party (SPD)</strong> became the largest Reichstag party in 1912, pushing for genuine <strong>parliamentary government</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Industrial growth swelled the ranks of the <strong>Social Democratic Party</strong>, known as the <strong>SPD</strong>. Led by former woodturner August Bebel, the SPD campaigned for higher wages, shorter working hours, and genuine <strong>parliamentary government</strong> where ministers answered to elected deputies. Trade union membership soared past three million, giving German workers disciplined collective strength.',
          '<span class="para-ref">[3.2]</span> Kaiser Wilhelm II loathed socialists, branding them unpatriotic enemies of the empire. Yet bans and warnings failed to stop their rise. In the 1912 elections, one in three German voters backed the SPD, winning 110 seats and making it the largest party in the Reichstag. Although moderate socialists rejected violent revolution, conservative elites feared Germany was sliding toward democracy.',
        ],
      },
      {
        stage: 4,
        date: '1890–1911',
        title: 'Prussian Militarism & Weltpolitik',
        tag: '⚔️ PRUSSIAN MILITARISM & EMPIRE',
        actor: 'Prussian Army Officers, Kaiser Wilhelm II & Nationalist Leagues',
        trigger: 'Weltpolitik ("World Policy"), demanding a German "place in the sun".',
        desc: 'Prussian militarism • Weltpolitik • colonial empire • nationalist distraction',
        connective:
          'Used patriotic empire-building abroad to rally conservative voters and distract workers away from socialism at home.',
        question: 'Why did Wilhelm II embrace Prussian militarism and Weltpolitik?',
        level_4:
          'Wilhelm II embraced Prussian militarism and Weltpolitik ("world policy") to win overseas colonies, match Britain’s global prestige, and unite Germans patriotically against the rising SPD at home.',
        image: '/images/aqa_germany/l01_b4_sms_nassau_dreadnought.jpg',
        image_alt:
          'Archival photograph of the Imperial German Navy dreadnought battleship SMS Nassau steaming at sea with twin funnels and heavy gun turrets',
        caption:
          'Imperial German Navy dreadnought battleship SMS Nassau steaming at sea, built during Germany’s ambitious push for global naval status (Public Domain).',
        vss_stat: '1897 Weltpolitik • "Place in the Sun"',
        vss_html:
          '<strong>Prussian militarism</strong> glorified army officers, while <strong>Weltpolitik</strong> pursued overseas colonies to build national prestige and undercut the SPD.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> To counter socialist demands, Wilhelm leaned heavily on <strong>Prussian militarism</strong>. Across Germany, army officers outranked civilian politicians at court, schoolchildren paraded in patriotic festivals, and military spending consumed most of the national budget. The Zabern Affair of 1913 showed that officers could insult civilians in Alsace and still rely on the Kaiser’s protection.',
          '<span class="para-ref">[4.2]</span> Abroad, Wilhelm championed <strong>Weltpolitik</strong>, meaning "world policy", declaring that Germany deserved its own "place in the sun". By seizing African and Pacific colonies and challenging France over Morocco in 1905 and 1911, Wilhelm hoped patriotic pride would unite Germans behind the throne. Instead, aggressive diplomacy alarmed Britain, France, and Russia, pulling rival powers into the Triple Entente.',
        ],
      },
      {
        stage: 5,
        date: '1898–1912',
        title: 'Tirpitz & the Navy Laws',
        tag: '⚓ THE NAVY LAWS (1898–1912)',
        actor: 'Admiral Alfred von Tirpitz, Navy League & Reichstag',
        trigger: 'Five Navy Laws (1898–1912), funding a huge High Seas Fleet and debts.',
        desc: 'Navy Laws (1898–1912) • Admiral Tirpitz • High Seas Fleet • tax crisis',
        connective:
          'Sparked an expensive Dreadnought race with Britain and plunged Imperial Germany into deep debt by 1914.',
        question: 'What were the domestic and foreign consequences of the Navy Laws?',
        level_4:
          'Five Navy Laws between 1898 and 1912 built a massive High Seas Fleet that triggered an Anglo-German naval race, pushed national debt to 5 billion marks, and forced taxes onto rich elites.',
        image: '/images/aqa_germany/l01_b5_high_seas_fleet_line.jpg',
        image_alt:
          'Archival photograph showing a long column of Imperial German High Seas Fleet battleships steaming in formation across the North Sea',
        caption:
          'Battleships of the German High Seas Fleet steaming in formation across the North Sea after the expansion funded by Tirpitz’s Navy Laws (Public Domain).',
        vss_stat: '5 Navy Laws (1898–1912) • 5 Billion Marks Debt',
        vss_html:
          'Admiral Tirpitz’s five <strong>Navy Laws (1898–1912)</strong> built the High Seas Fleet, sparking a British naval race and crippling Reichstag tax rows by 1914.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> The centrepiece of Weltpolitik was naval expansion driven by Grand Admiral Alfred von Tirpitz. Between 1898 and 1912, Tirpitz persuaded the Reichstag to pass five <strong>Navy Laws</strong> authorising dozens of battleships, cruisers, and destroyers. Supported by the million-member Navy League, the programme delighted heavy steelmakers like Krupp and thrilled middle-class nationalists.',
          '<span class="para-ref">[5.2]</span> Yet the <strong>Navy Laws</strong> backfired both abroad and at home. Britain answered by launching HMS Dreadnought in 1906 and outbuilding Germany, turning London into a suspicious rival. Meanwhile, warship costs drove German government debt to five billion marks by 1913. Forced to ask the SPD-led Reichstag for new property taxes, Wilhelm governed a divided, heavily armed empire standing on the brink of war.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Kaiser Wilhelm II on His "Place in the Sun" (1901)',
        type: 'text',
        quote:
          'We have fought for our place in the sun and won it. Our future lies upon the water. Every new German warship is a pledge of peace and a shield for German trade across the globe.',
        provenance:
          'Adapted from speeches delivered by Kaiser Wilhelm II to German naval officers and Hamburg merchants (1898–1901).',
        question_badge: 'Causation & Motive',
        question: 'How does Source A reveal the twin aims behind Kaiser Wilhelm II’s Weltpolitik and naval programme?',
        model_answer:
          'Source A shows Wilhelm linking Germany’s global prestige ("place in the sun") directly to overseas trade and a strong navy, while framing warship building as defensive to win domestic middle-class backing.',
        context:
          'Wilhelm II delivered frequent public speeches celebrating Germany’s High Seas Fleet to rally nationalist support in port cities like Hamburg and Kiel.',
        discussion_prompt:
          'Why did British ministers read Wilhelm’s claim that "our future lies upon the water" as a threat rather than a "pledge of peace"?',
      },
      {
        letter: 'B',
        title: 'Krupp Cast-Steel Siege Gun & Heavy Industry',
        type: 'image',
        image: '/images/aqa_germany/l01_src_b_krupp_steel_cannon.jpg',
        image_alt:
          '1870 engraved plate from Scientific American showing a massive Krupp 50-ton breech-loading cast-steel siege cannon and shells',
        caption:
          'Engraving of a massive Krupp breech-loading cast-steel cannon in Scientific American, illustrating the tight bond between Ruhr heavy industry and Prussian militarism (Public Domain).',
        provenance: 'Illustrated technical plate from Scientific American depicting Krupp armaments engineering (1870).',
        question_badge: 'Industrial-Military Link',
        question: 'How does Source B help explain why wealthy German industrialists supported Prussian militarism?',
        model_answer:
          'Source B illustrates the huge engineering scale of Krupp steel weapons; arms and battleship contracts guaranteed massive profits for Ruhr steelmakers, aligning industrialists with the Kaiser’s military spending.',
        context:
          'By 1914, the Krupp works in Essen employed over 80,000 workers producing armour plate, artillery, and naval guns for the Imperial German armed forces.',
        discussion_prompt:
          'How did industrialists’ interests in the Ruhr differ from those of the factory workers who voted SPD?',
      },
      {
        letter: 'C',
        title: 'August Bebel Addresses the Reichstag for the SPD (1911)',
        type: 'text',
        quote:
          'Millions of German workers pay indirect taxes on their bread, coffee, and salt so that battleships can be launched and Prussian generals can parade. Give the people real parliamentary government, not higher food prices.',
        provenance:
          'Adapted from speeches by Social Democratic Party (SPD) leader August Bebel opposing military and naval budgets in the Reichstag (c. 1911).',
        question_badge: 'Working-Class Perspective',
        question: 'What grievances drove ordinary German workers to vote for the SPD in 1912 according to Source C?',
        model_answer:
          'Source C highlights that ordinary workers resented indirect taxes on staple foods like bread and salt used to fund warships, motivating them to vote for the SPD’s demand for genuine parliamentary government.',
        context:
          'Before 1913, the imperial government relied heavily on indirect tariffs and sales taxes that hit working-class household budgets far harder than wealthy landowners.',
        discussion_prompt:
          'Why was the 1912 election result a turning point for Imperial German politics even though the Kaiser still chose the Chancellor?',
      },
      {
        letter: 'D',
        title: 'Satirical Cartoon: "No Limit" Naval Arms Race (1909)',
        type: 'image',
        image: '/images/aqa_germany/l01_src_d_naval_race_cartoon_1909.jpg',
        image_alt:
          '1909 Puck magazine political cartoon titled No Limit showing Germany, Britain, the USA, France, and Japan gambling dreadnought battleships at a poker table',
        caption:
          'Louis M. Glackens, "No Limit" (Puck magazine, 1909), depicting Kaiser Wilhelm II and rival powers staking dreadnought battleships in a reckless high-stakes poker game (Public Domain).',
        provenance: 'Political cartoon published in the American satirical weekly Puck, 1909.',
        question_badge: 'Satirical Interpretation',
        question: 'What message does the cartoonist convey in Source D about the Navy Laws and international tensions?',
        model_answer:
          'Source D portrays the naval race sparked by Germany’s Navy Laws as a dangerous, unlimited poker gamble where rival great powers keep raising their dreadnought stakes at ruinous cost.',
        context:
          'Between 1906 and 1914, Britain launched 29 dreadnoughts and Germany launched 17, driving defence spending upward across Europe.',
        discussion_prompt:
          'What clues in Source D show that international observers blamed more than one country for the naval arms race?',
      },
      {
        letter: 'E',
        title: 'A Berliner Recalls the 1913 Zabern Affair',
        type: 'text',
        quote:
          'When a young Prussian lieutenant insulted townspeople in Alsace and arrested citizens without a warrant, the Reichstag voted overwhelmingly to condemn the Chancellor—yet the Kaiser praised the army and nothing changed.',
        provenance:
          'Adapted from contemporary liberal German newspaper commentary following the Zabern Affair (December 1913).',
        question_badge: 'Constitutional Evidence',
        question: 'What does Source E prove about the real balance of power between the Reichstag and the army in 1913?',
        model_answer:
          'Source E proves that even when the Reichstag passed a huge vote of no confidence over military abuses at Zabern, the Kaiser’s backing kept the army and Chancellor above parliamentary control.',
        context:
          'In December 1913, the Reichstag voted 293 to 54 against Chancellor Bethmann-Hollweg over military misconduct in Zabern, yet the Chancellor stayed in office because he answered only to the Kaiser.',
        discussion_prompt:
          'How does the Zabern Affair demonstrate both the growing confidence AND the constitutional limits of the Reichstag before 1914?',
      },
    ],
    vocab: [
      { term: 'Kaiser', definition: 'The hereditary German Emperor who commanded the army, guided foreign policy, and appointed the Chancellor.' },
      { term: 'Reichstag', definition: 'The lower house of the German parliament, elected by all men aged twenty-five and over, which voted on national budgets.' },
      { term: 'Bundesrat', definition: 'The upper house of regional state representatives dominated by conservative Prussia, holding veto power over new laws.' },
      { term: 'Industrialisation', definition: 'The rapid expansion of coal mining, steelworks, chemical plants, and factories that turned Germany into an economic giant by 1914.' },
      { term: 'Social Democratic Party', definition: 'Germany’s main socialist party (SPD), backed by trade unions, campaigning for workers’ rights and parliamentary democracy.' },
      { term: 'Prussian militarism', definition: 'The cultural and political dominance of aristocratic Prussian army officers who prized obedience, discipline, and military prestige.' },
      { term: 'Weltpolitik', definition: 'Kaiser Wilhelm II’s ambitious "world policy" aiming to win overseas colonies and turn Germany into a leading global power.' },
      { term: 'Navy Laws', definition: 'Five laws passed between 1898 and 1912 that funded a massive German High Seas Fleet to challenge British naval supremacy.' },
    ],
    vocab_cloze_text:
      'Under the imperial constitution, [Kaiser] Wilhelm II appointed the Chancellor while the Prussia-dominated [Bundesrat] checked the elected [Reichstag]. Rapid [Industrialisation] swelled urban factories and boosted the [Social Democratic Party] to become parliament’s largest group by 1912. In response, the emperor relied on [Prussian militarism], pursued [Weltpolitik] abroad, and passed five costly [Navy Laws] between 1898 and 1912.',
    do_now: [
      { stage: 1, question: 'In which year were the independent German states unified into the German Empire under Prussia?', answer: '1871', explanation: 'Following victory over France in 1871, King Wilhelm I of Prussia was proclaimed German Emperor at Versailles.' },
      { stage: 2, question: 'Who was the first Imperial Chancellor who unified Germany through "blood and iron" before 1890?', answer: 'Otto von Bismarck', explanation: 'Bismarck served as Chancellor from 1871 until Kaiser Wilhelm II dismissed him in March 1890.' },
      { stage: 3, question: 'Which wealthy, military-minded kingdom was by far the largest state inside the German Empire?', answer: 'Prussia', explanation: 'Prussia held roughly two-thirds of Imperial Germany’s territory and population.' },
      { stage: 4, question: 'Which neighbouring country had Germany defeated in 1870–71, annexing Alsace-Lorraine?', answer: 'France', explanation: 'French resentment over losing Alsace-Lorraine in 1871 shaped European tensions for decades.' },
      { stage: 5, question: 'Which rival European power controlled the world’s largest overseas empire and Royal Navy in 1890?', answer: 'Britain', explanation: 'Britain’s global empire and Royal Navy inspired Kaiser Wilhelm II’s envy and naval ambitions.' },
    ],
    quiz: [
      { stage: 1, q: 'In which year did Kaiser Wilhelm II dismiss Chancellor Otto von Bismarck to begin his personal rule?', options: ['1871', '1890', '1905', '1914'], a: '1890', explanation: 'Wilhelm II dismissed Bismarck in 1890 to direct German government and foreign policy himself.' },
      { stage: 1, q: 'Who had sole authority to appoint and dismiss the Imperial Chancellor under Germany’s constitution?', options: ['The elected Reichstag', 'The Kaiser', 'The Supreme Court', 'The trade unions'], a: 'The Kaiser', explanation: 'Under the imperial constitution, the Chancellor answered exclusively to the Kaiser, not to parliament.' },
      { stage: 1, q: 'Which body represented the twenty-five German states and could veto laws passed by the Reichstag?', options: ['The Bundesrat', 'The Gestapo', 'The Navy League', 'The Free Corps'], a: 'The Bundesrat', explanation: 'Prussia controlled 17 of the 58 seats in the conservative Bundesrat, enough to block constitutional change.' },
      { stage: 1, q: 'Who could vote in elections for the Imperial Reichstag before 1914?', options: ['Only Prussian aristocrats', 'All German men aged 25 and over', 'All men and women aged 20 and over', 'Only army officers'], a: 'All German men aged 25 and over', explanation: 'Universal male suffrage over age 25 gave the Reichstag a democratic mandate, even though its power was limited.' },
      { stage: 2, q: 'By 1914, how did German steel production compare with Britain’s output?', options: ['Germany produced half as much steel', 'Germany produced twice as much steel as Britain', 'Both countries produced almost no steel', 'Germany imported all its steel from France'], a: 'Germany produced twice as much steel as Britain', explanation: 'Rapid industrialisation in the Ruhr enabled Germany to overtake Britain in steel, chemicals, and electricals.' },
      { stage: 2, q: 'Which famous industrial firm in Essen symbolised Germany’s heavy steel and armaments boom?', options: ['Krupp', 'Bauhaus', 'UFA', 'Rentenbank'], a: 'Krupp', explanation: 'The Krupp cast-steel works in Essen became Europe’s largest industrial armaments manufacturer.' },
      { stage: 2, q: 'Who were the "Junkers" in Imperial German society?', options: ['Radical socialist factory delegates', 'Traditional aristocratic Prussian landowners', 'Naval shipyard apprentices in Kiel', 'Modernist Berlin architects'], a: 'Traditional aristocratic Prussian landowners', explanation: 'Prussian Junkers dominated the army officer corps, senior civil service, and conservative politics.' },
      { stage: 2, q: 'Why did millions of industrial workers remain discontented despite earlier sickness insurance and pensions?', options: ['They still faced long hours, low wages, crowded tenements, and little political power', 'Germany had banned all factories after 1900', 'Workers refused to use railways or electricity', 'Pensions were only paid to British immigrants'], a: 'They still faced long hours, low wages, crowded tenements, and little political power', explanation: 'Basic welfare could not offset cramped urban housing, 12-hour shifts, and indirect food taxes.' },
      { stage: 3, q: 'Which political party became the largest single party in the Reichstag after the 1912 election?', options: ['The Nazi Party', 'The Social Democratic Party (SPD)', 'The German Communist Party (KPD)', 'The Bavarian People’s Party'], a: 'The Social Democratic Party (SPD)', explanation: 'The SPD won 110 seats and a third of the vote in 1912, alarming conservative elites.' },
      { stage: 3, q: 'What core political reform did the Social Democratic Party (SPD) campaign for before 1914?', options: ['Abolishing all trade unions', 'Genuine parliamentary government where ministers answered to the Reichstag', 'Expanding the Kaiser’s personal veto', 'Invading Russia immediately'], a: 'Genuine parliamentary government where ministers answered to the Reichstag', explanation: 'The SPD sought fairer wealth distribution and constitutional ministers accountable to elected deputies.' },
      { stage: 3, q: 'Roughly how many German workers belonged to trade unions by 1914?', options: ['Over three million', 'Around fifty thousand', 'Under ten thousand', 'Trade unions were illegal in 1914'], a: 'Over three million', explanation: 'Over 3.3 million workers joined trade unions, giving the SPD mass organisation and strike power.' },
      { stage: 3, q: 'How did the Reichstag still limit the Kaiser’s government despite being unable to appoint ministers?', options: ['It had to approve national budgets and new tax bills', 'It commanded the Prussian cavalry', 'It appointed the Kaiser’s successor', 'It ran the colonial fleet directly'], a: 'It had to approve national budgets and new tax bills', explanation: 'Because the Reichstag controlled budget approval, Chancellors had to bargain over military and naval taxes.' },
      { stage: 4, q: 'What did Kaiser Wilhelm II’s foreign policy of "Weltpolitik" aim to achieve?', options: ['Complete isolation from overseas trade', 'Overseas colonies and global status—a German "place in the sun"', 'Disbanding the German army in 1898', 'Uniting Germany peacefully with France'], a: 'Overseas colonies and global status—a German "place in the sun"', explanation: 'Weltpolitik pursued overseas colonies and naval prestige to rival Britain and unite voters at home.' },
      { stage: 4, q: 'What did the 1913 Zabern Affair in Alsace expose about Imperial Germany?', options: ['Prussian army officers remained above civilian law and Reichstag control', 'The SPD had overthrown the Kaiser', 'Britain had purchased the High Seas Fleet', 'Industrialisation had ended in the Ruhr'], a: 'Prussian army officers remained above civilian law and Reichstag control', explanation: 'Despite a 293–54 Reichstag vote condemning the Chancellor, the Kaiser backed the army officers.' },
      { stage: 4, q: 'How did Wilhelm II’s aggressive Weltpolitik affect Germany’s position in Europe by 1914?', options: ['It alarmed Britain, France, and Russia into forming the Triple Entente', 'It persuaded Britain to scrap the Royal Navy', 'It ended the French desire to recover Alsace-Lorraine', 'It secured a permanent alliance with the USA'], a: 'It alarmed Britain, France, and Russia into forming the Triple Entente', explanation: 'Colonial clashes in Morocco and naval building pushed Britain closer to France and Russia.' },
      { stage: 4, q: 'Why did conservative German leaders view Weltpolitik as useful in domestic politics?', options: ['They hoped patriotic pride in empire would draw working-class voters away from socialism', 'It lowered food prices overnight', 'It ended military conscription', 'It gave women the vote in 1899'], a: 'They hoped patriotic pride in empire would draw working-class voters away from socialism', explanation: 'Elites hoped nationalism and empire-building would distract workers from SPD demands for reform.' },
      { stage: 5, q: 'Who orchestrated Germany’s five Navy Laws between 1898 and 1912?', options: ['Gustav Stresemann', 'Grand Admiral Alfred von Tirpitz', 'Friedrich Ebert', 'Hjalmar Schacht'], a: 'Grand Admiral Alfred von Tirpitz', explanation: 'Admiral Tirpitz led the Imperial Naval Office and pushed five Navy Laws through the Reichstag.' },
      { stage: 5, q: 'What new class of British battleship launched in 1906 intensified the Anglo-German naval race?', options: ['HMS Dreadnought', 'RMS Lusitania', 'SMS Panther', 'Bismarck'], a: 'HMS Dreadnought', explanation: 'HMS Dreadnought made older battleships obsolete, forcing Germany into a hugely expensive shipbuilding race.' },
      { stage: 5, q: 'What severe financial problem did the Navy Laws create for the German government by 1913?', options: ['National debt surged to around five billion marks, causing bitter tax battles', 'Germany ran out of coal in the Ruhr', 'The Reichstag abolished paper money', 'Shipyards closed for lack of steel'], a: 'National debt surged to around five billion marks, causing bitter tax battles', explanation: 'Paying for dreadnoughts pushed national debt to 5 billion marks and sparked fights over taxing wealthy elites.' },
      { stage: 5, q: 'Why did German heavy industrialists welcome Tirpitz’s Navy Laws?', options: ['Building battleships guaranteed huge state contracts for steel and armaments firms', 'The laws abolished all corporate taxes permanently', 'They reduced working hours to six hours a day', 'They opened free trade with Canada'], a: 'Building battleships guaranteed huge state contracts for steel and armaments firms', explanation: 'Warship construction generated enormous orders for Ruhr steelmakers and shipyards.' },
    ],
    exam_practice: {
      q4: {
        question: 'Describe two problems faced by Kaiser Wilhelm II’s governments in ruling Germany between 1890 and 1914. [4 marks]',
        feature1_model:
          'One problem was the rapid political rise of the Social Democratic Party (SPD) following industrialisation. By 1912, the SPD held 110 Reichstag seats as the largest party and opposed heavy military budgets while demanding genuine parliamentary government.',
        feature2_model:
          'A second problem was the soaring financial debt caused by the five Navy Laws (1898–1912). Warship construction pushed imperial debt to five billion marks by 1913, sparking fierce clashes between the Reichstag and conservative elites over who should pay new taxes.',
      },
      q5: {
        question: 'In what ways were the lives of people in Germany affected by rapid industrialisation between 1890 and 1914? [8 marks]',
        tier_l1:
          'Industrialisation built lots of new factories and made Germany very rich in steel. Many workers moved to cities, worked long hours, and started voting for the SPD.',
        tier_l2:
          'Rapid industrialisation affected Germans in contrasting ways. Wealthy industrialists such as the Krupp family in Essen grew enormously rich as Germany produced twice as much steel as Britain by 1914. By contrast, millions of urban factory workers faced twelve-hour shifts and crowded tenements, pushing over three million workers into trade unions and leading many to vote for the Social Democratic Party (SPD) in 1912.',
        tier_l4:
          '<p>Rapid industrialisation reshaped German society unevenly, creating huge wealth for business elites while transforming everyday working-class life. By 1914, firms such as Krupp in the Ruhr and Siemens in Berlin enabled Germany to produce twice as much steel as Britain and lead Europe in chemicals and electrical engineering. Wealthy industrialists gained immense economic clout and allied with aristocratic Prussian Junkers to lobby for tariffs, armaments contracts, and naval expansion.</p><p>For millions of ordinary workers, however, industrialisation meant uprooting from rural villages into overcrowded industrial cities such as Berlin, Essen, and Hamburg. Despite basic state sickness insurance and pensions, families endured twelve-hour shifts, cramped tenements, and indirect taxes on staple foods like bread. Consequently, over three million workers joined trade unions and backed the Social Democratic Party (SPD), winning 110 Reichstag seats in 1912 and transforming German politics into a sharp battle over parliamentary democracy and social reform.</p>',
      },
      q6: {
        question: 'Which of the following was the more important reason why Kaiser Wilhelm II struggled to govern Germany peacefully between 1890 and 1914: • the growth of socialism and the SPD • the impact of the Navy Laws and Weltpolitik? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['the growth of socialism and the SPD', 'the impact of the Navy Laws and Weltpolitik'],
        tier_l1:
          'The SPD made it hard for the Kaiser because workers wanted better wages and voted against his budgets. The Navy Laws also cost lots of money and annoyed Britain.',
        tier_l2:
          'The growth of socialism and the SPD weakened the Kaiser’s authority because rapid industrialisation created millions of unhappy city workers. By 1912, the SPD had 110 seats in the Reichstag and demanded parliamentary government, making it hard for Chancellors to pass budgets. Meanwhile, the Navy Laws (1898–1912) and Weltpolitik built a huge High Seas Fleet that alarmed Britain into the Triple Entente and pushed national debt to five billion marks by 1913.',
        tier_l4:
          '<p>The growth of socialism and the Social Democratic Party (SPD) directly challenged the conservative foundations of Kaiser Wilhelm II’s personal rule. Rapid industrialisation packed millions of low-paid workers into cities, swelling trade unions past three million members. When the SPD won 110 seats in the 1912 Reichstag election, it became the largest party in parliament, blocking indirect taxes on workers’ food and demanding genuine parliamentary government where ministers answered to elected deputies rather than the Kaiser.</p><p>However, the Navy Laws (1898–1912) and Weltpolitik were equally destabilising because they tied domestic financial crisis to international encirclement. Admiral Tirpitz’s five Navy Laws triggered a ruinous dreadnought race with Britain and drove imperial debt to five billion marks by 1913, while colonial posturing in Morocco cemented the rival Triple Entente. Paying for those warships forced Wilhelm’s Chancellors to ask the SPD-led Reichstag for new property taxes, enraging both Prussian Junkers and socialist workers.</p><p>Overall, while the growth of the SPD created the permanent domestic pressure for democracy, the Navy Laws and Weltpolitik were the more important destabilising factor because they actively worsened internal tax deadlocks AND isolated Germany diplomatically. Without the colossal debt and foreign hostility generated by Wilhelm’s naval and imperial gambles, the empire could have managed gradual social reform without stumbling into European war in 1914.</p>',
      },
    },
    four_corners: {
      prompt: 'What posed the biggest threat to Kaiser Wilhelm II’s personal rule between 1890 and 1914?',
      corners: [
        { label: 'Rise of the SPD', summary: '110 Reichstag seats by 1912 demanding parliamentary democracy.' },
        { label: 'Navy Laws Debt', summary: 'Five billion marks of debt sparking bitter Reichstag tax battles.' },
        { label: 'Wilhelm’s Character', summary: 'Impulsive speeches and clumsy Weltpolitik isolating Germany.' },
        { label: 'Industrial Class Divide', summary: 'Clashing interests of Krupp bosses, Junkers, and urban workers.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 2 (KT 1.2): Impact of WWI, Abdication & Birth of the Weimar Republic (1914–1919)
  // ==========================================================================
  {
    id: 'lesson_1_2',
    num: '02',
    ktNum: 1,
    prefix: 'KT 1.2',
    thematic_strand: 'Imperial Power & Growth of Democracy',
    title: 'KT 1.2: Impact of the First World War, Abdication & Birth of the Weimar Republic (1914–1919)',
    enquiry: 'How did the First World War destroy the Kaiser’s empire and give birth to the Weimar Republic?',
    datesBadge: '1914–1919',
    topicLabel: 'Part 1 (KT1): Germany and the Growth of Democracy, 1890–1929',
    specification_anchor:
      '1.2 Impact of the First World War on Germany: war weariness, economic problems, British naval blockade, and the 1918 Kiel Mutiny and revolution; abdication of Kaiser Wilhelm II, the November 1918 armistice, and the ‘stab in the back’ myth (Dolchstoss); end of the monarchy and creation of the Weimar Republic.',
    learning_objective:
      'Trace how the First World War, British naval blockade, and Kiel Mutiny forced the abdication of Kaiser Wilhelm II, produced the November 1918 armistice and Dolchstoss myth, and launched the Weimar Republic.',
    banner_image: '/images/aqa_germany/l02_banner_berlin_revolution_1918.jpg',
    banner_caption:
      'Crowds gathering along Unter den Linden in Berlin in November 1918 carrying pro-republican banners during the collapse of the German monarchy (Public Domain).',
    bridges: ['War Weariness', 'Kiel Mutiny', 'Kaiser Flees', 'Armistice Myth', 'New Republic'],
    stages: [
      {
        stage: 1,
        date: '1914–1918',
        title: 'War Weariness, Blockade & Economic Collapse',
        tag: '⚓ BRITISH NAVAL BLOCKADE',
        actor: 'German Civilians, Soldiers & Allied Navies',
        trigger: 'Turnip Winter (1916–17), starving civilians under the British naval blockade.',
        desc: 'First World War • war weariness • economic problems • British naval blockade',
        connective:
          'Exhausted German industry, bankrupted state finances, and turned patriotic 1914 enthusiasm into desperate hunger.',
        question: 'How did the First World War and British naval blockade devastate Germany?',
        level_4:
          'The First World War killed two million German soldiers, tripled national debt, and—through the British naval blockade—cut food imports so sharply that over 400,000 civilians died of hunger and flu by 1918.',
        image: '/images/aqa_germany/l02_b1_german_trench_western_front.jpg',
        image_alt:
          'Archival First World War photograph of German infantrymen wearing spiked Pickelhaube helmets resting in a snow-covered Western Front trench',
        caption:
          'German infantrymen enduring winter conditions in a Western Front trench during the First World War, as stalemate drained Germany’s manpower (Public Domain).',
        vss_stat: '2m Soldiers Dead • 400,000+ Blockade Deaths',
        vss_html:
          'The <strong>First World War</strong> brought deep <strong>war weariness</strong> and severe <strong>economic problems</strong> as the <strong>British naval blockade</strong> caused mass hunger.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Patriotic cheers in August 1914 soon faded as the <strong>First World War</strong> bogged down into bloody trench slaughter. Over two million German soldiers were killed and four million wounded. At home, deep <strong>war weariness</strong> spread as factories switched from consumer goods to shells, leaving families short of coal, soap, and clothing.',
          '<span class="para-ref">[1.2]</span> Germany’s <strong>economic problems</strong> were worsened dramatically by the <strong>British naval blockade</strong> of North Sea ports. Cut off from vital overseas food and fertiliser imports, Germans suffered the freezing "Turnip Winter" of 1916–17, surviving on cattle turnips and sawdust-filled bread. National debt tripled to 150 billion marks, while starvation and the 1918 influenza epidemic claimed over four hundred thousand civilian lives.',
        ],
      },
      {
        stage: 2,
        date: 'October–November 1918',
        title: 'The 1918 Kiel Mutiny & German Revolution',
        tag: '🚩 KIEL MUTINY & REVOLUTION',
        actor: 'Kiel Sailors, Workers’ Councils & Soldiers',
        trigger: 'Kiel Mutiny (Oct 1918), refusing a suicidal naval attack on Britain.',
        desc: '1918 Kiel Mutiny • revolution • workers’ and soldiers’ councils • Bavaria',
        connective:
          'Spread mutiny and socialist councils from naval ports to Munich and Berlin within ten days.',
        question: 'How did the October 1918 Kiel Mutiny spark a nationwide revolution?',
        level_4:
          'When admirals ordered a suicidal last-ditch attack on the Royal Navy in late October 1918, sailors mutinied at Wilhelmshaven and Kiel, sparking workers’ and soldiers’ councils that seized cities across Germany.',
        image: '/images/aqa_germany/l02_b2_kiel_mutiny_1918.jpg',
        image_alt:
          'Archival November 1918 photograph of mutinous German sailors marching through the streets of Kiel carrying rifles and banners',
        caption:
          'Armed German sailors marching through Kiel during the November 1918 mutiny that swiftly ignited the nationwide German Revolution (Public Domain).',
        vss_stat: '29 Oct–9 Nov 1918 • Nationwide Revolution',
        vss_html:
          'When German sailors refused suicidal fleet orders, the <strong>1918 Kiel Mutiny</strong> triggered a rapid <strong>revolution</strong> of workers’ and soldiers’ councils.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> By autumn 1918, Allied tanks and fresh American armies were pushing German troops steadily backward on the Western Front. General Erich Ludendorff admitted defeat privately, urging the Kaiser to appoint civilian politicians to seek peace. Yet in late October, naval admirals secretly ordered the High Seas Fleet out for one final, suicidal battle against the British Royal Navy.',
          '<span class="para-ref">[2.2]</span> Furious sailors at Wilhelmshaven put out the ship boilers and refused to sail. Within days, the <strong>1918 Kiel Mutiny</strong> erupted as sailors freed arrested comrades, disarmed officers, and hoisted red flags. The <strong>revolution</strong> raced across Germany like wildfire. Workers’ and soldiers’ councils took control of Hamburg, Cologne, and Munich, where Bavaria declared an independent republic on 7 November.',
        ],
      },
      {
        stage: 3,
        date: '9 November 1918',
        title: 'Abdication of Kaiser Wilhelm II & End of Monarchy',
        tag: '👑 END OF THE MONARCHY',
        actor: 'Kaiser Wilhelm II, Prince Max von Baden & Philipp Scheidemann',
        trigger: 'Abdication Announcement (9 Nov 1918), ending Hohenzollern monarchy.',
        desc: 'abdication of Kaiser Wilhelm II • end of the monarchy • Philipp Scheidemann • Friedrich Ebert',
        connective:
          'Left SPD leader Friedrich Ebert heading an emergency republic before communists could seize Berlin.',
        question: 'Why was Kaiser Wilhelm II forced to abdicate on 9 November 1918?',
        level_4:
          'With strikes paralysing Berlin and generals warning that front-line troops would no longer fight for him, Prince Max announced the abdication of Kaiser Wilhelm II, who fled into Dutch exile.',
        image: '/images/aqa_germany/l02_b3_wilhelm_ii_eijsden_exile_1918.jpg',
        image_alt:
          'Archival November 1918 press photograph showing ex-Kaiser Wilhelm II in long military greatcoat standing on the railway platform at Eijsden in the Netherlands',
        caption:
          'Ex-Kaiser Wilhelm II waiting on the railway platform at Eijsden in neutral Holland on 10 November 1918 after his forced abdication (Public Domain).',
        vss_stat: '9 Nov 1918 • Abdication & Republic Proclaimed',
        vss_html:
          'Strikes and mutiny forced the <strong>abdication of Kaiser Wilhelm II</strong> and the <strong>end of the monarchy</strong>, with Ebert taking power as a republic was proclaimed.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> On 9 November 1918, hundreds of thousands of striking workers poured into central Berlin, joined by mutinous army regiments. At army headquarters in Spa, generals warned Wilhelm bluntly that soldiers would no longer march on Berlin to save his crown. Without waiting for Wilhelm’s formal signature, Chancellor Prince Max von Baden announced the <strong>abdication of Kaiser Wilhelm II</strong>.',
          '<span class="para-ref">[3.2]</span> That night, the former emperor boarded a train into lifelong exile in Holland, marking the sudden <strong>end of the monarchy</strong>. Hours earlier, SPD politician Philipp Scheidemann leaned from a Reichstag window to proclaim a German Republic. He acted just two hours before communist Karl Liebknecht declared a Soviet state. Moderate SPD leader Friedrich Ebert immediately became interim Chancellor.',
        ],
      },
      {
        stage: 4,
        date: '11 November 1918',
        title: 'The Armistice & the "Stab in the Back" Myth',
        tag: '🗡️ DOLCHSTOSS MYTH',
        actor: 'Matthias Erzberger, German Army Generals & Right-Wing Nationalists',
        trigger: 'November 1918 Armistice, twisted by generals into the Dolchstoss myth.',
        desc: 'November 1918 armistice • stab in the back myth • Dolchstoss • November Criminals',
        connective:
          'Poisoned democracy from day one by blaming civilian politicians instead of the defeated generals.',
        question: 'Why did the November 1918 armistice fuel the "stab in the back" myth?',
        level_4:
          'Because German armies still stood on foreign soil when civilians signed the November 1918 armistice, nationalist generals invented the Dolchstoss ("stab in the back") myth blaming "November Criminals" for betraying an undefeated army.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Myth vs Reality Forensics',
          title: 'Exposing the "Stab in the Back" Myth (Dolchstoss, 1918–19)',
          default_index: 0,
          caption: 'Step through the evidence to compare what German generals claimed with what actually happened in autumn 1918.',
          steps: [
            {
              tab_label: '1. Battlefield Truth',
              date: 'Aug–Oct 1918',
              badge: 'Military Defeat',
              color: '#b45309',
              title: 'Germany Lost Militarily on the Western Front',
              prose:
                'After the failed Spring Offensive, Allied troops broke the Hindenburg Line while 250,000 fresh US troops arrived each month; General Ludendorff himself demanded an immediate armistice in late September 1918.',
            },
            {
              tab_label: '2. Civilian Scapegoats',
              date: '11 Nov 1918',
              badge: 'Generals Step Back',
              color: '#dc2626',
              title: 'Civilians Sent to Sign at Compiègne',
              prose:
                'Instead of signing their own surrender, Hindenburg and Ludendorff let Centre Party politician Matthias Erzberger sign the armistice in Marshal Foch’s railway carriage.',
            },
            {
              tab_label: '3. The Dolchstoss Lie',
              date: '1919 Onwards',
              badge: 'Right-Wing Propaganda',
              color: '#7c3aed',
              title: 'Blaming "November Criminals" for Betrayal',
              prose:
                'Because no Allied soldier had crossed onto German soil, nationalists claimed socialists, communists, and Jews at home had stabbed an unbeaten army in the back.',
            },
            {
              tab_label: '4. Democratic Poison',
              date: '1919–1933',
              badge: 'Lasting Damage',
              color: '#0284c7',
              title: 'Why the Myth Weakened Weimar Democracy',
              prose:
                'Millions of angry veterans believed the lie, attacking the new Weimar Republic as a cowardly regime born from treason—a grievance Adolf Hitler later exploited ruthlessly.',
            },
          ],
        },
        vss_img: '/images/aqa_germany/l02_src_e_dolchstoss_postcard_1919.jpg',
        vss_stat: '11 Nov 1918 • "November Criminals" Slur',
        vss_html:
          'Civilians signed the <strong>November 1918 armistice</strong>, allowing defeated generals to spread the <strong>"stab in the back" myth (Dolchstoss)</strong> against democracy.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Two days after the Kaiser fled, civilian politician Matthias Erzberger signed the <strong>November 1918 armistice</strong> in a French railway carriage at Compiègne. Germany had no military choice: its allies Austria-Hungary and Turkey had surrendered, and starving regiments could no longer hold the Western Front. At eleven o’clock on 11 November, the guns fell silent.',
          '<span class="para-ref">[4.2]</span> Yet because Allied armies had not yet invaded German soil, many shocked citizens refused to believe Germany had lost on the battlefield. Dishonest generals like Hindenburg and Ludendorff hid their own military failure by spreading the <strong>"stab in the back" myth</strong>, or <strong>Dolchstoss</strong>. Right-wing nationalists sneered at Ebert’s ministers as "November Criminals", claiming socialists and Jews at home had betrayed an undefeated army.',
        ],
      },
      {
        stage: 5,
        date: 'January–February 1919',
        title: 'Creation of the Weimar Republic',
        tag: '🏛️ BIRTH OF WEIMAR DEMOCRACY',
        actor: 'Friedrich Ebert, National Assembly & German Voters',
        trigger: 'January 1919 Elections, giving democratic parties a 76% majority.',
        desc: 'creation of the Weimar Republic • Ebert-Groener Pact • women’s vote • Weimar National Assembly',
        connective:
          'Launched Europe’s most democratic constitution yet depended from birth on conservative army generals for survival.',
        question: 'How was the Weimar Republic created amidst the chaos of early 1919?',
        level_4:
          'Friedrich Ebert struck the Ebert-Groener Pact for army backing, held democratic January 1919 elections with women voting for the first time, and opened the National Assembly safely in Weimar.',
        image: '/images/aqa_germany/l02_b5_weimar_assembly_1919.jpg',
        image_alt:
          'Archival February 1919 photograph showing elected deputies seated inside the packed National Theatre in Weimar for the opening session of the German National Assembly',
        caption:
          'Elected deputies gathered inside the National Theatre in Weimar in February 1919 to draft Germany’s new democratic constitution (Public Domain).',
        vss_stat: '83% Turnout • Women Vote First Time (Jan 1919)',
        vss_html:
          'After securing army support, Ebert held January 1919 elections—including women—leading to the <strong>creation of the Weimar Republic</strong>.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Faced with street riots and food shortages, interim leader Friedrich Ebert made urgent deals to keep Germany running. In the secret Ebert-Groener Pact, army general Wilhelm Groener promised military support against radical communists in return for Ebert preserving traditional army officers’ authority. Ebert also promised trade unions an eight-hour working day to steady factory workers.',
          '<span class="para-ref">[5.2]</span> In January 1919, Germans voted in free elections with an eighty-three per cent turnout. For the first time, women voted nationally alongside men. Moderate pro-democracy parties won three-quarters of all seats. Because street violence still gripped Berlin, the elected National Assembly met in the quiet town of Weimar in February 1919. That peaceful gathering marked the formal creation of the <strong>Weimar Republic</strong>.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Proclamation of Kaiser Wilhelm II’s Abdication (9 Nov 1918)',
        type: 'image',
        image: '/images/aqa_germany/l02_src_a_abdication_decree_1918.jpg',
        image_alt:
          'Original printed 9 November 1918 Berlin proclamation announcing the abdication of Kaiser Wilhelm II and Crown Prince Wilhelm signed by Chancellor Prince Max von Baden',
        caption:
          'Official Berlin proclamation of 9 November 1918 issued by Chancellor Prince Max von Baden announcing Kaiser Wilhelm II’s abdication (Public Domain).',
        provenance: 'Official Reich Chancellery printed notice posted across Berlin, 9 November 1918.',
        question_badge: 'Constitutional Turning Point',
        question: 'Why did Prince Max von Baden publish Source A before Wilhelm II had formally signed his abdication?',
        model_answer:
          'With hundreds of thousands of striking workers and mutinous soldiers filling Berlin, Prince Max issued Source A urgently to calm the revolution and hand power to moderate SPD leader Ebert rather than radical communists.',
        context:
          'Minutes after Source A was released, Philipp Scheidemann proclaimed the German Republic from a Reichstag balcony.',
        discussion_prompt:
          'Why did moderate socialists fear a Russian-style Bolshevik revolution in Berlin in November 1918?',
      },
      {
        letter: 'B',
        title: 'A Berlin Mother’s Diary During the Turnip Winter (1917)',
        type: 'text',
        quote:
          'We stood three hours in freezing rain for two shrivelled turnips and a handful of grey flour. My children’s ribs show through their coats. Everyone in the queue whispers that the war must end before we all starve.',
        provenance:
          'Adapted from wartime home-front accounts recorded by working-class mothers in Berlin during the 1916–17 Turnip Winter.',
        question_badge: 'Home-Front Testimony',
        question: 'How does Source B explain why domestic morale collapsed before the 1918 Kiel Mutiny?',
        model_answer:
          'Source B shows that severe food shortages caused by the British naval blockade left ordinary families queuing for turnips and watching children starve, turning patriotic loyalty into desperate war weariness.',
        context:
          'By 1918, daily German civilian rations had fallen below 1,000 calories per day, less than half an adult’s basic nutritional need.',
        discussion_prompt:
          'How did the British naval blockade affect both civilian morale at home and soldiers’ willingness to keep fighting?',
      },
      {
        letter: 'C',
        title: 'Signing the Armistice at Compiègne (11 November 1918)',
        type: 'image',
        image: '/images/aqa_germany/l02_src_c_compiegne_armistice_1918.jpg',
        image_alt:
          'Historical illustration of Allied and German delegates seated across a table inside Marshal Foch’s railway carriage at Compiègne signing the 11 November 1918 Armistice',
        caption:
          'Contemporary depiction of German civilian and military delegates signing the Armistice inside Marshal Foch’s railway carriage at Compiègne on 11 November 1918 (Public Domain).',
        provenance: 'Contemporary French illustration of the Compiègne Armistice signing, November 1918.',
        question_badge: 'Contextual Knowledge',
        question: 'Why was it politically damaging for the new Weimar Republic that civilian politician Matthias Erzberger signed the agreement shown in Source C?',
        model_answer:
          'Because military leaders stayed away and left civilian politician Erzberger to sign the surrender, nationalists could falsely blame democratic politicians as "November Criminals" rather than the generals who lost the war.',
        context:
          'Far-right assassins later murdered Matthias Erzberger in August 1921 specifically for signing the 1918 armistice.',
        discussion_prompt:
          'Should German generals Hindenburg and Ludendorff have been forced to sign the armistice themselves?',
      },
      {
        letter: 'D',
        title: 'Marie Juchacz’s Historic Speech to the Weimar National Assembly (Feb 1919)',
        type: 'text',
        quote:
          'Gentlemen and Ladies! This is the first time a woman is allowed to speak to the German people as a free and equal citizen in parliament. Women did not receive the vote as a gift; we earned it through our work and sacrifice.',
        provenance:
          'Adapted from SPD deputy Marie Juchacz’s opening address to the Weimar National Assembly, 19 February 1919.',
        question_badge: 'Female Perspective',
        question: 'What does Source D show about how the creation of the Weimar Republic expanded democracy in 1919?',
        model_answer:
          'Source D marks the milestone moment when German women entered parliament as equal voters and deputies for the first time, reflecting the Republic’s commitment to universal suffrage after women’s wartime labour.',
        context:
          'Thirty-seven women were elected to the 1919 Weimar National Assembly—one of the highest proportions of female legislators anywhere in Europe at the time.',
        discussion_prompt:
          'How does Source D challenge the stereotype that the Weimar Republic began solely in failure and chaos?',
      },
      {
        letter: 'E',
        title: 'Nationalist "Stab in the Back" Postcard (1919)',
        type: 'image',
        image: '/images/aqa_germany/l02_src_e_dolchstoss_postcard_1919.jpg',
        image_alt:
          '1919 Austrian-German nationalist propaganda postcard depicting a stereotyped caricature figure stabbing a heroic German trench soldier in the back with a dagger',
        caption:
          '1919 nationalist propaganda postcard illustrating the false "stab in the back" (Dolchstoss) myth used to blame socialists and Jews for Germany’s 1918 defeat (Public Domain).',
        provenance: 'Right-wing nationalist postcard circulated across Austria and Germany, 1919.',
        question_badge: 'Propaganda Critique',
        question: 'How does Source E distort historical reality to attack the new Weimar Republic?',
        model_answer:
          'Source E falsely portrays a heroic frontline German soldier being stabbed from behind by home-front traitors, concealing the real military defeat of the German army on the Western Front in autumn 1918.',
        context:
          'Antisemitic and right-wing groups distributed postcards like Source E across veteran clubs throughout the 1920s, feeding Nazi propaganda.',
        discussion_prompt:
          'Why do myths like the Dolchstoss often prove more politically powerful than verified facts during a national crisis?',
      },
    ],
    vocab: [
      { term: 'British naval blockade', definition: 'The Royal Navy’s wartime sea barrier that cut off Germany’s food and supply imports, causing severe famine by 1917–18.' },
      { term: 'War weariness', definition: 'Deep physical and emotional exhaustion among German soldiers and civilians after four years of casualties and shortages.' },
      { term: 'Kiel Mutiny', definition: 'The late October 1918 revolt of German sailors who refused suicidal orders to attack Britain, sparking the German Revolution.' },
      { term: 'Abdication', definition: 'The formal surrender of a monarch’s throne, forced upon Kaiser Wilhelm II on 9 November 1918.' },
      { term: 'Armistice', definition: 'The ceasefire agreement signed on 11 November 1918 that halted fighting in the First World War.' },
      { term: 'Dolchstoss', definition: 'The false "stab in the back" myth claiming civilians—not the defeated army—betrayed Germany in November 1918.' },
      { term: 'November Criminals', definition: 'The bitter nationalist insult aimed at Weimar politicians who signed the November 1918 armistice.' },
      { term: 'Weimar Republic', definition: 'Germany’s democratic republic founded in 1919 after the collapse of the Kaiser’s empire, named after the town of Weimar.' },
    ],
    vocab_cloze_text:
      'By 1918, the [British naval blockade] had caused severe hunger and deep [War weariness] across Germany. When sailors refused suicidal orders during the [Kiel Mutiny], revolution forced Kaiser Wilhelm II’s [Abdication]. Civilian leaders signed the November [Armistice], yet nationalist generals spread the [Dolchstoss] myth branding democrats [November Criminals] as the new [Weimar Republic] was born.',
    do_now: [
      { stage: 1, question: 'Under Germany’s imperial constitution before 1918, who alone appointed and dismissed the Chancellor?', answer: 'Kaiser Wilhelm II', explanation: 'The Kaiser held personal rule over ministers, foreign policy, and the armed forces.' },
      { stage: 2, question: 'Which political party won 110 Reichstag seats in 1912 to become the largest party in Germany?', answer: 'The Social Democratic Party (SPD)', explanation: 'Backed by industrial workers and trade unions, the SPD demanded genuine parliamentary government.' },
      { stage: 3, question: 'What name was given to Kaiser Wilhelm II’s ambitious foreign policy seeking overseas colonies?', answer: 'Weltpolitik ("world policy")', explanation: 'Weltpolitik pursued a German "place in the sun" and alarmed Britain, France, and Russia.' },
      { stage: 4, question: 'Who guided five Navy Laws through the Reichstag between 1898 and 1912?', answer: 'Grand Admiral Alfred von Tirpitz', explanation: 'Tirpitz built the High Seas Fleet to challenge British naval supremacy.' },
      { stage: 5, question: 'Roughly how high had Imperial German government debt risen by 1913 due to naval and military spending?', answer: 'Five billion marks', explanation: 'Huge warship debts sparked intense clashes over new property taxes in the Reichstag.' },
    ],
    quiz: [
      { stage: 1, q: 'Approximately how many German soldiers were killed during the First World War (1914–1918)?', options: ['Around 200,000', 'Over two million', 'Around 500,000', 'Ten million'], a: 'Over two million', explanation: 'Over two million German soldiers died and four million were wounded in the war.' },
      { stage: 1, q: 'What caused Germany’s notorious "Turnip Winter" of 1916–17?', options: ['A boycott by German farmers', 'The British naval blockade cutting off food imports alongside a failed potato harvest', 'A sudden volcanic eruption in Bavaria', 'Hyperinflation printing worthless marks'], a: 'The British naval blockade cutting off food imports alongside a failed potato harvest', explanation: 'The British blockade starved Germany of food and fertiliser, forcing civilians to eat cattle turnips.' },
      { stage: 1, q: 'Roughly how many German civilians died from starvation and the 1918 flu linked to wartime shortages?', options: ['Under ten thousand', 'Over four hundred thousand', 'Only soldiers died', 'Five million'], a: 'Over four hundred thousand', explanation: 'Malnutrition caused by the blockade left civilians deeply vulnerable to disease and the 1918 flu.' },
      { stage: 1, q: 'What happened to German national debt between 1914 and 1918?', options: ['It was completely paid off', 'It tripled to around 150 billion marks', 'It fell by half', 'It remained unchanged'], a: 'It tripled to around 150 billion marks', explanation: 'Financing four years of total war bankrupted the imperial treasury, leaving Weimar crippled by debt.' },
      { stage: 2, q: 'Why did German sailors at Wilhelmshaven and Kiel mutiny in late October 1918?', options: ['Admirals ordered them out for a suicidal last battle against the British Royal Navy', 'The Kaiser promised them higher pay if they rebelled', 'France offered to buy their ships', 'They wanted to continue the war into 1920'], a: 'Admirals ordered them out for a suicidal last battle against the British Royal Navy', explanation: 'Knowing the war was already lost, sailors refused to sacrifice their lives for admirals’ honour.' },
      { stage: 2, q: 'Which institutions seized control of German cities like Hamburg, Cologne, and Munich in November 1918?', options: ['Workers’ and soldiers’ councils', 'SS stormtroopers', 'The Bundesrat', 'British occupation governors'], a: 'Workers’ and soldiers’ councils', explanation: 'Inspired partly by events in Russia, local workers’ and soldiers’ councils took over town halls rapidly.' },
      { stage: 2, q: 'Which major German state declared itself an independent republic on 7 November 1918?', options: ['Prussia', 'Bavaria', 'Saxony', 'Hanover'], a: 'Bavaria', explanation: 'Kurt Eisner led a bloodless revolution in Munich proclaiming Bavaria a socialist republic.' },
      { stage: 2, q: 'Who had privately admitted in late September 1918 that Germany could no longer win the war?', options: ['General Erich Ludendorff', 'Rosa Luxemburg', 'Gustav Stresemann', 'Marie Juchacz'], a: 'General Erich Ludendorff', explanation: 'Ludendorff told the Kaiser the war was lost and urged civilian politicians to negotiate peace.' },
      { stage: 3, q: 'What happened to Kaiser Wilhelm II on 9–10 November 1918?', options: ['He won a landslide election', 'His abdication was announced and he fled into exile in the Netherlands', 'He led a cavalry charge in Berlin', 'He signed the Treaty of Versailles personally'], a: 'His abdication was announced and he fled into exile in the Netherlands', explanation: 'Abandoned by his generals and facing mass strikes, Wilhelm fled to neutral Holland.' },
      { stage: 3, q: 'Why did Philipp Scheidemann hurriedly proclaim a German Republic from a Reichstag window on 9 November 1918?', options: ['To pre-empt radical communist Karl Liebknecht declaring a Soviet republic', 'Because Kaiser Wilhelm II ordered him to', 'To celebrate victory over France', 'To abolish all elections'], a: 'To pre-empt radical communist Karl Liebknecht declaring a Soviet republic', explanation: 'Scheidemann acted two hours before Liebknecht to keep Germany on a moderate democratic path.' },
      { stage: 3, q: 'Who took over as interim German Chancellor on 9 November 1918?', options: ['Friedrich Ebert (SPD)', 'Adolf Hitler', 'Paul von Hindenburg', 'Wolfgang Kapp'], a: 'Friedrich Ebert (SPD)', explanation: 'Prince Max von Baden handed the Chancellorship to moderate SPD leader Friedrich Ebert.' },
      { stage: 3, q: 'Why could Kaiser Wilhelm II not crush the November 1918 revolution using the German army?', options: ['Senior generals warned him that exhausted frontline soldiers would refuse to fight for him', 'Germany had no army left at all', 'The army had already joined the SPD', 'Britain occupied Berlin in October'], a: 'Senior generals warned him that exhausted frontline soldiers would refuse to fight for him', explanation: 'General Groener bluntly told Wilhelm at Spa that the army no longer stood behind the Emperor.' },
      { stage: 4, q: 'Which civilian politician signed the Armistice on 11 November 1918 on Germany’s behalf?', options: ['Matthias Erzberger', 'General Erich Ludendorff', 'Kaiser Wilhelm II', 'Heinrich Brüning'], a: 'Matthias Erzberger', explanation: 'Centre Party leader Matthias Erzberger signed the armistice at Compiègne after generals stepped aside.' },
      { stage: 4, q: 'What did the "stab in the back" myth (Dolchstoss) falsely claim?', options: ['Germany’s undefeated army had been betrayed by socialists, communists, and Jews at home', 'Britain had secretly surrendered in October 1918', 'German sailors had won the Battle of Jutland in 1918', 'The Kaiser had secretly aided France'], a: 'Germany’s undefeated army had been betrayed by socialists, communists, and Jews at home', explanation: 'Generals invented the myth to shift blame for military defeat onto democratic politicians.' },
      { stage: 4, q: 'What derogatory nickname did right-wing nationalists give the Weimar leaders who ended the war?', options: ['The November Criminals', 'The Iron Chancellors', 'The Ruhr Barons', 'The White Rose'], a: 'The November Criminals', explanation: 'Calling democratic leaders "November Criminals" poisoned public trust in the Weimar Republic from birth.' },
      { stage: 4, q: 'Why did many ordinary Germans find the Dolchstoss myth believable in 1918–19?', options: ['No Allied troops had entered German territory and wartime censorship had hidden battlefield defeats', 'Germany had captured Paris in October 1918', 'Every German soldier supported communism', 'The press had published daily casualty totals'], a: 'No Allied troops had entered German territory and wartime censorship had hidden battlefield defeats', explanation: 'Years of rosy military censorship left civilians stunned when surrender arrived suddenly.' },
      { stage: 5, q: 'What did the secret November 1918 Ebert-Groener Pact agree?', options: ['The army would protect Ebert’s government against communists if Ebert kept traditional officers in command', 'Germany would immediately restart the war against Britain', 'All factories would be handed to workers’ soviets', 'Kaiser Wilhelm II would return as President'], a: 'The army would protect Ebert’s government against communists if Ebert kept traditional officers in command', explanation: 'The pact saved the young republic from left-wing overthrow but preserved an anti-democratic officer corps.' },
      { stage: 5, q: 'What major democratic milestone occurred during the January 1919 National Assembly elections?', options: ['German women voted nationally for the first time alongside high 83% turnout', 'Only landowners were allowed to vote', 'All political parties except the SPD were banned', 'The Kaiser stood as a candidate'], a: 'German women voted nationally for the first time alongside high 83% turnout', explanation: 'Universal suffrage for men and women aged 20+ produced 37 female deputies in 1919.' },
      { stage: 5, q: 'Why did Germany’s newly elected National Assembly meet in the town of Weimar instead of Berlin in February 1919?', options: ['Berlin was too dangerous due to armed street fighting and revolutionary unrest', 'Berlin’s Reichstag had burned down in 1918', 'Weimar was the largest industrial port in Germany', 'The Allies banned politicians from entering Berlin'], a: 'Berlin was too dangerous due to armed street fighting and revolutionary unrest', explanation: 'Weimar offered calm security and humanist cultural prestige away from Berlin’s barricades.' },
      { stage: 5, q: 'Roughly what share of votes did moderate pro-democracy parties win in the January 1919 elections?', options: ['Around three-quarters (76%) of the seats', 'Under ten per cent', 'Exactly fifty per cent', 'Zero seats'], a: 'Around three-quarters (76%) of the seats', explanation: 'The SPD, Centre Party, and DDP ("Weimar Coalition") won an overwhelming mandate for democracy.' },
    ],
    exam_practice: {
      interpretations: {
        topic: 'the collapse of Imperial Germany and the Armistice in November 1918',
        interp_a: {
          author: 'Field Marshal Paul von Hindenburg',
          provenance: 'Adapted from Hindenburg’s testimony to a German parliamentary inquiry into the causes of the 1918 defeat (November 1919).',
          text: 'Our valiant German field army stood unbroken on enemy soil in autumn 1918. Yet secret agitation by socialists and mutineers behind the lines ruined supplies and morale. Just as an English general observed, the German army was stabbed in the back from home.',
        },
        interp_b: {
          author: 'Modern Military Historian (2018)',
          provenance: 'Adapted from a modern academic history of the First World War published in 2018 using German military archives.',
          text: 'Imperial Germany collapsed in 1918 because of unmistakable military defeat and economic exhaustion. Allied breakthroughs on the Western Front and the British naval blockade broke Germany’s capacity to fight long before sailors mutinied at Kiel; the generals themselves begged for an armistice in September 1918.',
        },
      },
      q1: {
        question: 'How does Interpretation B differ from Interpretation A about why Imperial Germany collapsed in 1918? Explain your answer based on what it says in Interpretations A and B. [4 marks]',
        tier_l1:
          'Interpretation A says the army was stabbed in the back by people at home. Interpretation B says the army actually lost the war.',
        tier_l2:
          'Interpretation A claims that the German army stood "unbroken" and was only defeated because "socialists and mutineers behind the lines" stabbed it in the back. By contrast, Interpretation B argues that Germany collapsed due to "unmistakable military defeat and economic exhaustion" caused by Allied attacks and the naval blockade, pointing out that the generals themselves asked for an armistice.',
        tier_l4:
          '<p>Interpretation A argues that Germany’s collapse was caused by internal political betrayal rather than battlefield failure, insisting the field army "stood unbroken on enemy soil" until "socialists and mutineers behind the lines" stabbed it in the back. By contrast, Interpretation B directly contradicts this view by blaming "unmistakable military defeat and economic exhaustion", stating that Allied battlefield breakthroughs and the British naval blockade forced the generals themselves to beg for an armistice before the Kiel Mutiny even began.</p>',
      },
      q2: {
        question: 'Why might the authors of Interpretations A and B have a different interpretation about why Imperial Germany collapsed in 1918? Explain your answer using Interpretations A and B and your contextual knowledge. [4 marks]',
        tier_l1:
          'They have different views because Hindenburg was a German general in 1919 who did not want to be blamed, whereas the author of Interpretation B is a modern historian.',
        tier_l2:
          'Hindenburg wrote Interpretation A in November 1919 while testifying to a German inquiry, so as the army’s wartime commander he had a clear motive to protect the military’s reputation and blame socialists for defeat. By contrast, the modern historian wrote Interpretation B in 2018 with access to German military archives and no personal stake in defending the wartime generals.',
        tier_l4:
          '<p>The two authors differ sharply because of their contrasting roles, dates, and motives. Paul von Hindenburg gave Interpretation A in November 1919 while defending his own wartime command before a parliamentary inquiry; to protect the prestige of the Prussian officer corps and discredit the new socialist-led Weimar Republic, he had a strong self-serving motive to promote the Dolchstoss myth. Conversely, the modern military historian wrote Interpretation B a century later in 2018 drawing on open German military archives, exposing Ludendorff’s private September 1918 admission of defeat without nationalist pressure.</p>',
      },
      q3: {
        question: 'Which interpretation gives the more convincing opinion about why Imperial Germany collapsed in 1918? Explain your answer based on your contextual knowledge and what it says in Interpretations A and B. [8 marks]',
        tier_l1:
          'Interpretation B is more convincing because Germany really did lose the war and people were starving from the British blockade, whereas Hindenburg was lying.',
        tier_l2:
          'Interpretation A is unconvincing because the German army was not "unbroken" in autumn 1918; Allied forces and fresh American troops had smashed German lines, and General Ludendorff himself urged the Kaiser to ask for peace in late September. Interpretation B is much more convincing because it matches the factual reality of the British naval blockade causing over 400,000 civilian deaths and deep war weariness before the October 1918 Kiel Mutiny.',
        tier_l4:
          '<p>Interpretation A is largely unconvincing when tested against contextual knowledge, even though it captures the genuine anger felt by many nationalist veterans. Hindenburg’s claim that the German army stood "unbroken" is historically false: after Germany’s Spring Offensive failed in 1918, Allied tanks and two million fresh American troops broke German defences while Germany’s allies Austria-Hungary and Turkey collapsed. Crucially, General Ludendorff himself admitted defeat in late September 1918—weeks before the Kiel Mutiny erupted—proving civilian agitation did not cause military defeat.</p><p>Interpretation B is therefore far more convincing because every claim aligns with the archival record. The British naval blockade cut off vital food imports, causing the 1916–17 Turnip Winter and over 400,000 civilian deaths, while wartime debt tripled to 150 billion marks. When admirals ordered a suicidal naval attack in late October 1918 despite military defeat, exhausted sailors launched the Kiel Mutiny, triggering strikes and Kaiser Wilhelm II’s abdication on 9 November. Thus Interpretation B accurately explains defeat as military and economic collapse rather than home-front betrayal.</p>',
      },
      q4: {
        question: 'Describe two economic or social problems faced by Germany at the end of the First World War in 1918. [4 marks]',
        feature1_model:
          'One severe problem was widespread civilian starvation caused by the British naval blockade. Food shortages had triggered the 1916–17 Turnip Winter, and malnutrition paired with the 1918 influenza outbreak killed over 400,000 civilians.',
        feature2_model:
          'A second problem was near-bankruptcy caused by financing four years of total war. German national debt had tripled to around 150 billion marks by 1918, leaving the new government unable to pay war pensions or rebuild industry easily.',
      },
      q6: {
        question: 'Which of the following was the more important reason why Kaiser Wilhelm II was forced to abdicate in November 1918: • the British naval blockade and war weariness • the Kiel Mutiny and revolution? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['the British naval blockade and war weariness', 'the Kiel Mutiny and revolution'],
        tier_l1:
          'The British blockade made Germans starve and hate the war. Then the Kiel Mutiny spread revolution to Berlin so the Kaiser had to flee.',
        tier_l2:
          'The British naval blockade and war weariness created massive suffering across Germany between 1916 and 1918, killing over 400,000 civilians and leaving two million soldiers dead so ordinary people lost faith in the Kaiser. Meanwhile, the Kiel Mutiny in late October 1918 directly triggered workers’ and soldiers’ councils across Bavaria and Berlin, persuading generals on 9 November that troops would no longer defend the monarchy.',
        tier_l4:
          '<p>The British naval blockade and deep war weariness provided the essential underlying conditions that destroyed loyalty to Kaiser Wilhelm II. By autumn 1918, four years of trench slaughter had killed over two million German soldiers, while the blockade starved cities into the "Turnip Winter" and claimed over 400,000 civilian lives. With national debt tripled to 150 billion marks and military victory impossible, exhausted workers and soldiers were primed to reject an emperor who symbolised endless sacrifice.</p><p>However, the Kiel Mutiny and November revolution provided the decisive immediate trigger that physically ended the monarchy. When naval admirals ordered a suicidal final raid against Britain in late October 1918, sailors at Wilhelmshaven and Kiel mutinied, spreading workers’ and soldiers’ councils to Hamburg, Munich, and Berlin within ten days. Facing massive Berlin strikes on 9 November, General Groener warned Wilhelm that army units would not march on Berlin to save him, forcing Prince Max von Baden to announce his abdication.</p><p>Overall, the British naval blockade and war weariness were the more fundamental cause because without four years of hunger, exhaustion, and clear battlefield defeat, sailors would never have defied orders at Kiel nor won instant nationwide backing. The Kiel Mutiny lit the match, but wartime blockade and exhaustion built the powder keg that destroyed the Kaiser’s empire.</p>',
      },
    },
    four_corners: {
      prompt: 'Which legacy of November 1918 crippled the newborn Weimar Republic most severely?',
      corners: [
        { label: 'Dolchstoss Myth', summary: 'Nationalists branded democrats "November Criminals" from day one.' },
        { label: 'War Bankruptcy', summary: 'National debt tripled to 150 billion marks with ruined trade.' },
        { label: 'Ebert-Groener Pact', summary: 'Kept anti-democratic Imperial army officers in command.' },
        { label: 'Left vs Right Split', summary: 'Moderate SPD clashed violently with radical communists.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 3 (KT 1.3): Weimar Democracy, Versailles, Uprisings & Hyperinflation (1919–1923)
  // ==========================================================================
  {
    id: 'lesson_1_3',
    num: '03',
    ktNum: 1,
    prefix: 'KT 1.3',
    thematic_strand: 'Imperial Power & Growth of Democracy',
    title: 'KT 1.3: Weimar Democracy, Treaty of Versailles, Uprisings & Hyperinflation (1919–1923)',
    enquiry: 'Why did the Weimar Republic almost collapse during the crisis years of 1919 to 1923?',
    datesBadge: '1919–1923',
    topicLabel: 'Part 1 (KT1): Germany and the Growth of Democracy, 1890–1929',
    specification_anchor:
      '1.3 Weimar democracy: political change and unrest, 1919–1923: Weimar Constitution strengths and weaknesses (proportional representation, Article 48, President and Chancellor); impact of the Treaty of Versailles (1919) territorial, military, war guilt, and reparations terms; political uprisings: Spartacist Uprising (1919), Kapp Putsch (1920), and Munich Putsch (1923); Occupation of the Ruhr (1923) and the hyperinflation crisis.',
    learning_objective:
      'Evaluate the Weimar Constitution, analyse German hatred of the Treaty of Versailles, and explain how the Spartacist Uprising, Kapp Putsch, Ruhr Occupation, hyperinflation crisis, and Munich Putsch threatened the Republic.',
    banner_image: '/images/aqa_germany/l03_banner_ruhr_occupation_dortmund_1923.jpg',
    banner_caption:
      'French soldiers and an armoured car patrolling Dortmund during the 1923 Franco-Belgian Occupation of the Ruhr (Library of Congress, Public Domain).',
    bridges: ['Weimar Rules', 'Versailles Shock', 'Left & Right', 'Ruhr & Marks', 'Munich Putsch'],
    stages: [
      {
        stage: 1,
        date: 'August 1919',
        title: 'Weimar Constitution: Strengths & Weaknesses',
        tag: '📜 PROPORTIONAL VOTE & ARTICLE 48',
        actor: 'President Ebert, Reichstag Coalition Cabinets & Voters',
        trigger: 'Proportional Representation & Article 48, splitting parliament and allowing decree rule.',
        desc: 'Weimar Constitution • proportional representation • Article 48 • President and Chancellor',
        connective:
          'Guaranteed modern rights and free elections yet created fragile coalitions and emergency presidential loopholes.',
        question: 'What were the main strengths and weaknesses of the Weimar Constitution?',
        level_4:
          'The Weimar Constitution granted universal suffrage for men and women over twenty and basic civil rights, but proportional representation produced weak coalitions while Article 48 allowed the President to rule by decree.',
        image: '/images/aqa_germany/l03_b1_weimar_constitution_1919.jpg',
        image_alt:
          'Official Reichsgesetzblatt title page of the August 1919 Constitution of the German Reich printed in traditional blackletter type',
        caption:
          'Official title page of the August 1919 Weimar Constitution (Reichsgesetzblatt), balancing sweeping democratic freedoms with emergency Article 48 powers (Public Domain).',
        vss_stat: 'Age 20+ Vote • 9 Coalitions (1919–1923)',
        vss_html:
          'The <strong>Weimar Constitution</strong> balanced a <strong>President and Chancellor</strong> with civil rights, yet <strong>proportional representation</strong> and <strong>Article 48</strong> created instability.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Signed in August 1919, the <strong>Weimar Constitution</strong> was among the most democratic charters in the world. All men and women aged twenty and over could vote, enjoying free speech, religious freedom, and equal legal rights. Power was balanced carefully between an elected <strong>President</strong>, who served seven-year terms, and a <strong>Chancellor</strong> who needed majority support in the Reichstag.',
          '<span class="para-ref">[1.2]</span> Yet two structural flaws weakened Weimar from birth. First, <strong>proportional representation</strong> gave every party seats matching its exact vote share. Dozens of tiny extremist groups entered parliament, forcing fragile coalitions—nine governments fell between 1919 and 1923. Second, <strong>Article 48</strong> let the President suspend democracy and rule by emergency decree without consulting the Reichstag.',
        ],
      },
      {
        stage: 2,
        date: 'June 1919',
        title: 'Impact of the Treaty of Versailles (1919)',
        tag: '⚖️ THE VERSAILLES DIKTAT',
        actor: 'Allied Big Three & German Delegation',
        trigger: 'Article 231 War Guilt & £6.6 Billion Reparations, sparking furious German outrage.',
        desc: 'Treaty of Versailles (1919) • territorial • military • war guilt • reparations terms',
        connective:
          'Branded Weimar democrats as traitors who accepted a dictated peace that stripped German land, arms, and pride.',
        question: 'Why did the terms of the Treaty of Versailles outrage Germans in 1919?',
        level_4:
          'Germans hated the dictated Treaty of Versailles (1919) for its Article 231 war guilt clause, £6.6 billion reparations, military cuts to 100,000 troops, and territorial losses of 13% of land including the Polish Corridor.',
        image: '/images/aqa_germany/l03_b2_versailles_signing_1919.jpg',
        image_alt:
          'Sir William Orpen oil painting showing Allied leaders and German delegates seated across a long table signing the Treaty of Versailles in the Hall of Mirrors in June 1919',
        caption:
          'Sir William Orpen’s painting of the signing of the Treaty of Versailles in the Hall of Mirrors on 28 June 1919 (Public Domain).',
        vss_stat: '13% Land Lost • 100,000 Army • £6.6bn Reparations',
        vss_html:
          'The <strong>Treaty of Versailles (1919)</strong> imposed harsh <strong>territorial</strong>, <strong>military</strong>, <strong>war guilt</strong>, and <strong>reparations terms</strong>, outraging Germans.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> On 28 June 1919, German ministers signed the <strong>Treaty of Versailles</strong> without negotiation, calling it a "Diktat" or dictated peace. Its <strong>territorial</strong> terms stripped thirteen per cent of German land and all overseas colonies. Alsace-Lorraine returned to France, while the Polish Corridor cut through Prussia to separate East Prussia.',
          '<span class="para-ref">[2.2]</span> Its <strong>military</strong> terms slashed the army to one hundred thousand men and banned tanks, submarines, and air forces. The Rhineland border was demilitarised. Worst of all for German pride, Article 231 forced Germany to accept sole <strong>war guilt</strong>. That clause justified huge <strong>reparations</strong> set in 1921 at £6.6 billion, making millions blame Weimar for signing away Germany’s honour.',
        ],
      },
      {
        stage: 3,
        date: '1919–1920',
        title: 'Spartacist Uprising (1919) & Kapp Putsch (1920)',
        tag: '🔫 LEFT & RIGHT UPRISINGS',
        actor: 'Rosa Luxemburg, Karl Liebknecht, Freikorps & Wolfgang Kapp',
        trigger: 'Violent Political Uprisings, testing Weimar from both communists and right-wing rebels.',
        desc: 'political uprisings • Spartacist Uprising (1919) • Kapp Putsch (1920) • Freikorps',
        connective:
          'Exposed how the army crushed left-wing workers brutally yet refused to fire on right-wing rebels.',
        question: 'How did the Spartacist Uprising and Kapp Putsch threaten the republic?',
        level_4:
          'In January 1919, communist rebels led the Spartacist Uprising until Ebert’s right-wing Freikorps crushed them; in March 1920, Freikorps troops backed Wolfgang Kapp’s Kapp Putsch until a Berlin workers’ general strike defeated it.',
        image: '/images/aqa_germany/l03_b3_spartacist_barricades_1919.jpg',
        image_alt:
          'Archival January 1919 photograph of armed Spartacist revolutionaries crouching behind piled paper-roll barricades firing rifles down a Berlin street',
        caption:
          'Armed revolutionaries crouching behind newspaper-roll barricades in Berlin during the January 1919 Spartacist Uprising (Public Domain).',
        vss_stat: 'Jan 1919 Spartacists • Mar 1920 Kapp Putsch',
        vss_html:
          'Violent <strong>political uprisings</strong> struck from left and right: the communist <strong>Spartacist Uprising (1919)</strong> and the nationalist <strong>Kapp Putsch (1920)</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Bitter <strong>political uprisings</strong> immediately battered the young republic from both extremes. In January 1919, revolutionary communists led by Rosa Luxemburg and Karl Liebknecht launched the <strong>Spartacist Uprising</strong>, seizing Berlin’s newspaper district to establish a Soviet-style state. Lacking loyal troops, President Ebert called in the Freikorps—heavily armed, anti-communist war veterans—who crushed the rising and murdered Luxemburg and Liebknecht.',
          '<span class="para-ref">[3.2]</span> Fourteen months later, the threat swung sharply to the right. In March 1920, Ebert tried to disband two Freikorps brigades. Five thousand armed veterans marched into Berlin under nationalist Wolfgang Kapp in the <strong>Kapp Putsch</strong>. Army generals refused to fire on fellow soldiers, forcing ministers to flee. Only a massive Berlin workers’ general strike shutting off power and water collapsed Kapp’s coup in four days.',
        ],
      },
      {
        stage: 4,
        date: 'January–November 1923',
        title: 'Occupation of the Ruhr & Hyperinflation Crisis',
        tag: '💸 RUHR & HYPERINFLATION',
        actor: 'French Troops, Ruhr Workers & Middle-Class Savers',
        trigger: 'Passive Resistance & Banknote Printing, driving bread to 200 billion marks.',
        desc: 'Occupation of the Ruhr (1923) • passive resistance • hyperinflation crisis • middle-class ruin',
        connective:
          'Wiped out life savings overnight and alienated loyal middle-class citizens from the Weimar Republic.',
        question: 'How did the 1923 Occupation of the Ruhr cause the hyperinflation crisis?',
        level_4:
          'When Germany missed reparations deliveries, France and Belgium launched the Occupation of the Ruhr; Berlin funded striking workers by printing trillions of marks, causing the hyperinflation crisis that destroyed savings.',
        image: '/images/aqa_germany/l03_b4_hyperinflation_children_1923.jpg',
        image_alt:
          'Archival 1923 photograph of young German children sitting outdoors stacking tall pyramids of worthless bundled paper Reichsmark banknotes like toy blocks',
        caption:
          'German children stacking bundles of worthless Reichsmark banknotes like wooden toy bricks during the peak of the 1923 hyperinflation crisis (Public Domain).',
        vss_stat: '200 Billion Marks for Bread (Nov 1923)',
        vss_html:
          'The Franco-Belgian <strong>Occupation of the Ruhr (1923)</strong> and reckless money-printing triggered the <strong>hyperinflation crisis</strong>, wiping out savings.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> In January 1923, Germany fell behind on timber and coal reparations. Sixty thousand French and Belgian troops marched into Germany’s industrial heartland in the <strong>Occupation of the Ruhr</strong>. Unable to fight back militarily, the Weimar government ordered workers to stage "passive resistance". Miners and factory hands went on strike while Berlin kept paying their wages.',
          '<span class="para-ref">[4.2]</span> With Ruhr factories silent and taxes collapsing, Berlin printed trillions of paper marks to cover bills. Confidence vanished, igniting the devastating <strong>hyperinflation crisis</strong>. By November 1923, a loaf of bread cost two hundred billion marks. Workers wheeled wages home in wheelbarrows before prices doubled hourly. Debtors cleared mortgages cheaply, yet pensioners and middle-class savers lost everything and blamed Weimar forever.',
        ],
      },
      {
        stage: 5,
        date: '8–9 November 1923',
        title: 'Adolf Hitler & the Munich Putsch (1923)',
        tag: '🍺 MUNICH PUTSCH FAILURE',
        actor: 'Adolf Hitler, Erich Ludendorff, SA & Bavarian Police',
        trigger: 'Beer Hall Coup Attempt, failing in Munich yet giving Hitler national publicity.',
        desc: 'Munich Putsch (1923) • Adolf Hitler • Landsberg Prison • Mein Kampf',
        connective:
          'Convinced Hitler to abandon violent coups and instead win power legally through elections.',
        question: 'Why did the 1923 Munich Putsch fail, yet still benefit Adolf Hitler?',
        level_4:
          'Bavarian police crushed the November 1923 Munich Putsch after leaders von Kahr and Lossow withdrew backing, yet Hitler’s treason trial gave him nationwide fame and nine months in Landsberg to write Mein Kampf.',
        image: '/images/aqa_germany/l03_b5_munich_putsch_marienplatz_1923.jpg',
        image_alt:
          'Archival 9 November 1923 photograph showing armed SA stormtroopers and nationalist crowds occupying Marienplatz square in central Munich during the Beer Hall Putsch',
        caption:
          'Armed SA stormtroopers gathering in Munich’s Marienplatz on 9 November 1923 shortly before Bavarian police shattered the Munich Putsch (Public Domain).',
        vss_stat: '16 Nazis Killed • 9 Months Served in Landsberg',
        vss_html:
          'Exploiting hyperinflation, Hitler launched the <strong>Munich Putsch (1923)</strong>; police crushed it, yet his trial won nationwide publicity and shifted Nazis to legal elections.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Sensing Weimar’s collapse during peak hyperinflation, Adolf Hitler and his small Nazi Party struck on 8 November 1923. Hitler stormed a Munich beer hall with armed SA followers and war hero General Ludendorff. At gunpoint, he forced Bavarian leaders Gustav von Kahr and Otto von Lossow to back his <strong>Munich Putsch</strong> and march on Berlin.',
          '<span class="para-ref">[5.2]</span> Once released overnight, Kahr and Lossow alerted armed police. The next morning, Bavarian police opened fire on two thousand marching Nazis near the Odeonsplatz, killing sixteen rebels. Yet sympathetic nationalist judges turned Hitler’s 1924 treason trial into a national propaganda stage. Serving just nine months in Landsberg Prison, Hitler dictated Mein Kampf and decided to win power legally through ballots.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Berlin Crowd Protesting the Treaty of Versailles (May 1919)',
        type: 'image',
        image: '/images/aqa_germany/l03_src_a_reichstag_versailles_protest_1919.jpg',
        image_alt:
          'Archival May 1919 photograph of thousands of German civilians gathered outside the Reichstag building in Berlin protesting against the terms of the Treaty of Versailles',
        caption:
          'Vast crowd gathered outside the Reichstag in Berlin in May 1919 protesting the dictated terms of the Treaty of Versailles (Bundesarchiv CC BY-SA 3.0 DE).',
        provenance: 'Archival press photograph taken outside the Reichstag, Berlin, May 1919.',
        question_badge: 'Public Reaction',
        question: 'What does Source A show about the breadth of German anger toward the Treaty of Versailles in 1919?',
        model_answer:
          'Source A shows tens of thousands of ordinary Berliners uniting outside parliament in protest, proving that anger over Versailles spanned democratic citizens as well as nationalists.',
        context:
          'Chancellor Philipp Scheidemann resigned in June 1919 rather than sign the Treaty of Versailles, asking "What hand would not wither that binds itself and us in these chains?"',
        discussion_prompt:
          'Did the Weimar government have any realistic alternative to signing the Treaty of Versailles in June 1919?',
      },
      {
        letter: 'B',
        title: 'Article 48 of the Weimar Constitution (11 August 1919)',
        type: 'text',
        quote:
          'If public security and order are seriously disturbed or endangered within the German Reich, the President may take measures necessary for their restoration, intervening if need be with armed force, and may temporarily suspend fundamental civil rights.',
        provenance:
          'Official English translation of Article 48 of the Constitution of the German Reich (11 August 1919).',
        question_badge: 'Constitutional Flaw',
        question: 'Why did Article 48 in Source B become such a dangerous weakness for Weimar democracy?',
        model_answer:
          'Source B shows Article 48 gave the President broad, vague power to suspend civil rights and rule without parliament during a crisis—a loophole later abused in 1930–33 to bypass the Reichstag.',
        context:
          'Even democratic President Ebert used Article 48 over 130 times between 1919 and 1924 to deal with uprisings and economic chaos.',
        discussion_prompt:
          'Why did the framers of the Weimar Constitution include Article 48 if they wanted a democratic republic?',
      },
      {
        letter: 'C',
        title: 'Freikorps Troops Entering Berlin During the Kapp Putsch (March 1920)',
        type: 'image',
        image: '/images/aqa_germany/l03_src_c_kapp_putsch_freikorps_1920.jpg',
        image_alt:
          'Archival March 1920 photograph of helmeted Marinebrigade Ehrhardt Freikorps soldiers riding an armoured truck through Berlin flying the old Imperial war flag',
        caption:
          'Armed Freikorps troops of Marinebrigade Ehrhardt riding into Berlin flying the Imperial flag during the March 1920 Kapp Putsch (Public Domain).',
        provenance: 'Contemporary Berlin press photograph taken during the Kapp Putsch, March 1920.',
        question_badge: 'Visual Evidence',
        question: 'What details in Source C reveal the political loyalties of the rebels in the 1920 Kapp Putsch?',
        model_answer:
          'Source C shows heavily armed veterans parading through Berlin under the old Imperial German flag rather than the Weimar banner, revealing their nationalist hatred of the Republic and Versailles.',
        context:
          'Between 1919 and 1922, right-wing extremists committed over 350 political assassinations (including Foreign Minister Walther Rathenau) while nationalist judges handed out lenient sentences.',
        discussion_prompt:
          'Why did Berlin’s working-class general strike succeed in stopping Wolfgang Kapp where the German army refused to act?',
      },
      {
        letter: 'D',
        title: 'One-Billion-Mark Reichsbank Banknote (Autumn 1923)',
        type: 'image',
        image: '/images/aqa_germany/l03_src_d_hyperinflation_billion_note_1923.jpg',
        image_alt:
          'Original 1923 German Reichsbank paper banknote originally printed as 1,000 marks and stamped across in bold red ink as Eine Milliarde Mark (one billion marks)',
        caption:
          'A 1923 Reichsbank 1,000-mark note hastily overprinted in red ink as "Eine Milliarde Mark" (one billion marks) during peak hyperinflation (Public Domain).',
        provenance: 'Official Reichsbank emergency overprinted currency, Germany, autumn 1923.',
        question_badge: 'Economic Artefact',
        question: 'How does Source D illustrate the speed and chaos of the 1923 hyperinflation crisis?',
        model_answer:
          'Because prices rose faster than mints could engrave fresh plates, the Reichsbank had to stamp "one billion marks" directly across old 1,000-mark notes—demonstrating complete collapse of faith in German currency.',
        context:
          'By November 1923, one US dollar exchanged for 4.2 trillion German marks.',
        discussion_prompt:
          'Why did hyperinflation hurt middle-class pensioners and savers far worse than industrialists with large debts?',
      },
      {
        letter: 'E',
        title: 'Hitler Addresses the Munich Treason Trial (March 1924)',
        type: 'text',
        quote:
          'You may pronounce us guilty a thousand times over, yet the goddess of the eternal court of history will smile and tear to tatters the prosecutor’s brief and this court’s verdict, for she acquits us.',
        provenance:
          'Adapted from Adolf Hitler’s closing speech at his Munich treason trial, March 1924.',
        question_badge: 'Trial Propaganda',
        question: 'How does Source E show Hitler turning the failure of the 1923 Munich Putsch into a political opportunity?',
        model_answer:
          'Source E shows Hitler using the courtroom floor to broadcast defiant nationalist speeches reported nationwide in newspapers, portraying himself as a patriot rather than a failed criminal.',
        context:
          'Although treason carried a mandatory life sentence or execution, right-wing Bavarian judges sentenced Hitler to the minimum five years and paroled him after nine months.',
        discussion_prompt:
          'What does Hitler’s lenient nine-month sentence reveal about the attitude of German judges toward right-wing extremists?',
      },
    ],
    vocab: [
      { term: 'Proportional representation', definition: 'A voting system awarding Reichstag seats strictly matching each party’s percentage of votes, creating fragile multi-party coalitions.' },
      { term: 'Article 48', definition: 'The emergency clause in the Weimar Constitution allowing the President to suspend rights and pass laws by decree.' },
      { term: 'Treaty of Versailles', definition: 'The harsh 1919 peace treaty imposing territorial losses, military limits, war guilt, and reparations on Germany.' },
      { term: 'Reparations', definition: 'Compensation payments fixed at £6.6 billion in 1921 that Germany was forced to pay the Allies for First World War damage.' },
      { term: 'Spartacist Uprising', definition: 'The failed January 1919 communist revolt in Berlin led by Rosa Luxemburg and Karl Liebknecht.' },
      { term: 'Freikorps', definition: 'Heavily armed right-wing volunteer units of former soldiers who crushed left-wing revolts and later backed the Kapp Putsch.' },
      { term: 'Occupation of the Ruhr', definition: 'The January 1923 invasion of Germany’s industrial Ruhr region by French and Belgian troops over unpaid reparations.' },
      { term: 'Hyperinflation', definition: 'Extreme, runaway price rises in 1923 that made the German mark worthless and wiped out middle-class life savings.' },
    ],
    vocab_cloze_text:
      'While Weimar’s constitution ensured free votes, [Proportional representation] produced weak coalitions and [Article 48] allowed emergency decree rule. Outrage over the [Treaty of Versailles] and heavy [Reparations] fuelled both the left-wing [Spartacist Uprising]—crushed by right-wing [Freikorps]—and the 1920 Kapp Putsch. When the 1923 [Occupation of the Ruhr] triggered devastating [Hyperinflation], Hitler attempted his failed Munich Putsch.',
    do_now: [
      { stage: 1, question: 'Which British wartime measure cut off Germany’s food imports and caused the 1916–17 Turnip Winter?', answer: 'The British naval blockade', explanation: 'The blockade caused severe civilian malnutrition and over 400,000 deaths by 1918.' },
      { stage: 2, question: 'Which naval base saw mutinous sailors ignite the German Revolution in late October 1918?', answer: 'Kiel (following refusal at Wilhelmshaven)', explanation: 'The Kiel Mutiny spread workers’ and soldiers’ councils across Germany within days.' },
      { stage: 3, question: 'On what date was Kaiser Wilhelm II’s abdication announced in Berlin?', answer: '9 November 1918', explanation: 'Prince Max von Baden announced the abdication and handed power to SPD leader Friedrich Ebert.' },
      { stage: 4, question: 'What German word describes the false "stab in the back" myth blamed on Weimar politicians?', answer: 'Dolchstoss', explanation: 'Generals spread the Dolchstoss myth to hide their own battlefield defeat.' },
      { stage: 5, question: 'Why did the newly elected German National Assembly meet in Weimar in February 1919?', answer: 'Berlin was gripped by violent street fighting and unrest', explanation: 'Weimar offered relative calm and safety for drafting the new democratic constitution.' },
    ],
    quiz: [
      { stage: 1, q: 'At what age did both men and women gain the right to vote under the 1919 Weimar Constitution?', options: ['Twenty years old', 'Thirty years old', 'Twenty-five for men only', 'Eighteen for property owners only'], a: 'Twenty years old', explanation: 'Universal suffrage at age twenty made Weimar one of the most democratic systems in Europe.' },
      { stage: 1, q: 'Why did proportional representation make Weimar governments unstable?', options: ['It banned the SPD from sitting in parliament', 'It let dozens of small parties win seats, forcing fragile coalitions that collapsed frequently', 'It gave Prussia an automatic veto', 'It abolished the office of Chancellor'], a: 'It let dozens of small parties win seats, forcing fragile coalitions that collapsed frequently', explanation: 'No single party ever won an outright Reichstag majority, causing nine coalitions to fall in 1919–23.' },
      { stage: 1, q: 'What emergency power did Article 48 of the Weimar Constitution grant the President?', options: ['Power to suspend civil rights and pass laws by decree without Reichstag approval', 'Power to declare war without warning', 'Power to print foreign currency', 'Power to appoint the Pope'], a: 'Power to suspend civil rights and pass laws by decree without Reichstag approval', explanation: 'Article 48 was intended for short emergencies but later allowed leaders to bypass democracy completely.' },
      { stage: 1, q: 'How long was the German President’s elected term under the Weimar Constitution?', options: ['Two years', 'Four years', 'Seven years', 'For life'], a: 'Seven years', explanation: 'Voters elected the President directly every seven years, giving the post strong independent authority.' },
      { stage: 2, q: 'What did Germans call the Treaty of Versailles because they were barred from negotiating its terms?', options: ['A "Diktat" (dictated peace)', 'A "Locarno" agreement', 'A "Concordat"', 'A "Gleichschaltung"'], a: 'A "Diktat" (dictated peace)', explanation: 'Allied powers threatened renewed invasion unless Germany signed the treaty unaltered.' },
      { stage: 2, q: 'What did Article 231 of the Treaty of Versailles force Germany to accept?', options: ['Sole "war guilt" for starting the First World War', 'Joining the League of Nations immediately', 'Uniting permanently with Austria', 'Doubling the size of the High Seas Fleet'], a: 'Sole "war guilt" for starting the First World War', explanation: 'The war guilt clause provided the legal justification for charging Germany heavy reparations.' },
      { stage: 2, q: 'To what maximum size did the Treaty of Versailles restrict the German army?', options: ['One million men', 'Five hundred thousand men', 'One hundred thousand men (with no tanks, submarines, or air force)', 'Zero soldiers'], a: 'One hundred thousand men (with no tanks, submarines, or air force)', explanation: 'Military limits slashed Germany’s proud army and demilitarised the Rhineland border.' },
      { stage: 2, q: 'How much were Germany’s total reparations fixed at in 1921?', options: ['£6.6 billion (132 billion gold marks)', '£50 million', '£100 million', 'Zero pounds'], a: '£6.6 billion (132 billion gold marks)', explanation: 'Germans viewed £6.6 billion as an impossible economic burden designed to keep Germany weak.' },
      { stage: 3, q: 'Who led the January 1919 communist Spartacist Uprising in Berlin?', options: ['Rosa Luxemburg and Karl Liebknecht', 'Wolfgang Kapp and General Lüttwitz', 'Gustav Stresemann and Hjalmar Schacht', 'Adolf Hitler and Ernst Röhm'], a: 'Rosa Luxemburg and Karl Liebknecht', explanation: 'Both Spartacist leaders were arrested and murdered by Freikorps troops in January 1919.' },
      { stage: 3, q: 'Which force did President Ebert rely on to crush the Spartacist Uprising in January 1919?', options: ['Right-wing Freikorps ex-soldiers', 'British Royal Marines', 'The Hitler Youth', 'French occupying forces'], a: 'Right-wing Freikorps ex-soldiers', explanation: 'Using anti-democratic Freikorps veterans saved Berlin from communism but alienated radical workers.' },
      { stage: 3, q: 'How was the right-wing Kapp Putsch of March 1920 finally defeated?', options: ['A massive Berlin workers’ general strike cut off electricity, transport, and water', 'The regular German army shot the rebels immediately', 'The League of Nations invaded Berlin', 'Kaiser Wilhelm II ordered Kapp to surrender'], a: 'A massive Berlin workers’ general strike cut off electricity, transport, and water', explanation: 'Army generals refused to fire on Freikorps rebels, so striking workers paralysed Kapp’s regime in four days.' },
      { stage: 3, q: 'What political bias did Weimar courts display after left-wing and right-wing uprisings in 1919–23?', options: ['Conservative judges punished left-wing rebels harshly while giving right-wing extremists lenient sentences', 'Judges jailed all army generals for life', 'Courts banned nationalist newspapers immediately', 'No trials were ever held in Germany'], a: 'Conservative judges punished left-wing rebels harshly while giving right-wing extremists lenient sentences', explanation: 'Imperial-era judges sympathised with nationalists, weakening protection of the democratic republic.' },
      { stage: 4, q: 'Why did French and Belgian troops occupy the Ruhr industrial region in January 1923?', options: ['Germany had fallen behind on reparations deliveries of coal and timber', 'Germany had invaded Belgium', 'Hitler had seized Berlin', 'Britain ordered France to occupy Berlin'], a: 'Germany had fallen behind on reparations deliveries of coal and timber', explanation: 'France and Belgium aimed to seize raw materials and factory goods directly as reparations.' },
      { stage: 4, q: 'How did the Weimar government tell Ruhr workers to respond to the French occupation?', options: ['"Passive resistance" — striking peacefully while Berlin continued paying their wages', 'Launching an immediate tank invasion of Paris', 'Surrendering the Ruhr permanently to France', 'Emigrating to the United States'], a: '"Passive resistance" — striking peacefully while Berlin continued paying their wages', explanation: 'Paying striking workers while losing Ruhr output forced Berlin to print worthless paper money.' },
      { stage: 4, q: 'What did a single loaf of bread cost in Germany at the height of hyperinflation in November 1923?', options: ['Two marks', 'Two hundred marks', 'Two hundred billion marks', 'Five thousand marks'], a: 'Two hundred billion marks', explanation: 'Runaway money printing made banknotes worth less than firewood by November 1923.' },
      { stage: 4, q: 'Which social group suffered permanent ruin and lasting bitterness from the 1923 hyperinflation crisis?', options: ['Middle-class savers and elderly people on fixed pensions', 'Wealthy industrialists repaying old bank loans', 'Foreign tourists carrying US dollars', 'Black-market hoarders'], a: 'Middle-class savers and elderly people on fixed pensions', explanation: 'Lifetime bank savings became worthless overnight, turning many middle-class Germans against Weimar.' },
      { stage: 5, q: 'Which famous First World War general marched alongside Adolf Hitler in the November 1923 Munich Putsch?', options: ['General Erich Ludendorff', 'Field Marshal Paul von Hindenburg', 'General Kurt von Schleicher', 'Admiral Alfred von Tirpitz'], a: 'General Erich Ludendorff', explanation: 'Hitler recruited Ludendorff hoping his wartime prestige would win over Bavarian soldiers.' },
      { stage: 5, q: 'Why did the Munich Putsch collapse on 9 November 1923?', options: ['Bavarian leaders Kahr and Lossow withdrew support and armed police fired on the Nazi march', 'The SPD general strike cut Munich’s power', 'French troops arrested Hitler in Munich', 'Hitler cancelled the march before it started'], a: 'Bavarian leaders Kahr and Lossow withdrew support and armed police fired on the Nazi march', explanation: 'Bavarian police killed sixteen Nazis near the Odeonsplatz and arrested Hitler two days later.' },
      { stage: 5, q: 'What key book did Adolf Hitler dictate during his nine months in Landsberg Prison in 1924?', options: ['Mein Kampf ("My Struggle")', 'The Communist Manifesto', 'All Quiet on the Western Front', 'The 25-Point Programme'], a: 'Mein Kampf ("My Struggle")', explanation: 'Mein Kampf set out Hitler’s racial antisemitism, Lebensraum aims, and rejection of democracy.' },
      { stage: 5, q: 'What major tactical lesson did Hitler draw from the failure of the 1923 Munich Putsch?', options: ['The Nazis must win power legally through elections rather than violent armed coups', 'The Nazis should merge with the German Communist Party', 'The Nazis should disband the SA permanently', 'The Nazis should support the Treaty of Versailles'], a: 'The Nazis must win power legally through elections rather than violent armed coups', explanation: 'Hitler realised he could not defeat the German army in the streets and had to win Reichstag votes.' },
    ],
    exam_practice: {
      q4: {
        question: 'Describe two weaknesses of the Weimar Constitution of 1919. [4 marks]',
        feature1_model:
          'One weakness was proportional representation, which awarded seats strictly according to each party’s vote share. This enabled dozens of tiny extremist parties to enter the Reichstag and forced unstable coalitions, causing nine governments to collapse between 1919 and 1923.',
        feature2_model:
          'A second weakness was Article 48, which allowed the President to suspend fundamental civil rights and rule by emergency decree without Reichstag approval. This created a constitutional loophole that later undermined parliamentary democracy.',
      },
      q5: {
        question: 'In what ways were the lives of German people affected by the hyperinflation crisis of 1923? [8 marks]',
        tier_l1:
          'Hyperinflation made money worthless so bread cost billions of marks and people lost their savings. Some people who had loans were happy because they paid them back easily.',
        tier_l2:
          'Hyperinflation devastated everyday German life by autumn 1923 as a loaf of bread hit 200 billion marks and workers carried wages in wheelbarrows before prices doubled hourly. Middle-class families and pensioners lost their entire life savings overnight and grew deeply bitter toward the Weimar Republic. By contrast, businessmen and landowners with fixed mortgages benefited because they could clear huge debts with worthless paper marks.',
        tier_l4:
          '<p>The 1923 hyperinflation crisis affected German society unevenly, inflicting sudden poverty on millions while enriching a small group of debtors. Following the Franco-Belgian Occupation of the Ruhr and Berlin’s reckless banknote printing, the mark collapsed until a loaf of bread cost 200 billion marks in November 1923. Wage earners scrambled to spend daily pay packets within minutes before prices surged again, while families bartered jewellery and furniture simply to buy potatoes or fuel.</p><p>The deepest lasting damage fell on Germany’s middle classes and elderly citizens on fixed pensions, whose hard-earned bank savings vanished overnight. Even after the currency was stabilised, this traumatic loss of status left many previously moderate citizens fiercely resentful of Weimar democracy. Conversely, wealthy industrialists, farmers, and homeowners with large pre-1923 mortgages gained substantially, paying off massive debts with pennies’ worth of paper marks and buying up bankrupt smaller firms cheaply.</p>',
      },
      q6: {
        question: 'Which of the following was the more important reason why the Weimar Republic faced severe crisis between 1919 and 1923: • the Treaty of Versailles • political uprisings from left and right? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['the Treaty of Versailles', 'political uprisings from left and right'],
        tier_l1:
          'The Treaty of Versailles made Germans furious because they lost land and had to pay reparations. Political uprisings like the Spartacists and Kapp Putsch also caused street fighting.',
        tier_l2:
          'The Treaty of Versailles (1919) damaged Weimar profoundly by stripping 13% of German land, cutting the army to 100,000 men, imposing Article 231 war guilt, and demanding £6.6 billion in reparations—leading directly to the 1923 Ruhr Occupation and hyperinflation. Meanwhile, armed political uprisings such as the 1919 Spartacist Uprising, 1920 Kapp Putsch, and 1923 Munich Putsch threatened to overthrow the government by force and exposed the army’s disloyalty.',
        tier_l4:
          '<p>The Treaty of Versailles (June 1919) undermined Weimar democracy both emotionally and economically throughout 1919–23. Its dictated terms stripped thirteen per cent of German territory, cut the army to 100,000 soldiers, imposed humiliating Article 231 war guilt, and set reparations at £6.6 billion in 1921. Directly linking foreign punishment to domestic chaos, missed reparations deliveries triggered the January 1923 Franco-Belgian Occupation of the Ruhr and catastrophic hyperinflation, wiping out middle-class savings and branding democratic leaders as traitors.</p><p>Political uprisings from both extremes posed an immediate physical threat to the Republic’s survival. From the left, the January 1919 Spartacist Uprising forced Ebert to rely on violent right-wing Freikorps units, fracturing the working class permanently. From the right, the March 1920 Kapp Putsch drove the government out of Berlin when regular army generals refused to fire on fellow veterans, while Hitler’s November 1923 Munich Putsch proved far-right extremists were eager to exploit economic misery and sympathetic nationalist courts.</p><p>Overall, the Treaty of Versailles was the more important root cause of Weimar’s 1919–23 crisis because it actively fuelled both the economic meltdown AND right-wing uprisings. The Kapp Putsch was triggered directly by Versailles troop reductions, and the Munich Putsch exploited the 1923 Ruhr hyperinflation caused by reparations. Without the poison of Versailles, Weimar’s fragile coalitions would have faced far fewer violent enemies.</p>',
      },
    },
    four_corners: {
      prompt: 'Which crisis of 1919–1923 left the deepest permanent scar on the Weimar Republic?',
      corners: [
        { label: 'Treaty of Versailles', summary: 'National humiliation over land, army cuts, war guilt, and reparations.' },
        { label: '1923 Hyperinflation', summary: 'Wiped out middle-class savings and destroyed faith in democracy.' },
        { label: 'Weimar Constitution', summary: 'Proportional representation and Article 48 built in chronic weakness.' },
        { label: 'Unpunished Far Right', summary: 'Army and judges protected Kapp rebels and gave Hitler a trial stage.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 4 (KT 1.4): Stresemann's Recovery, International Agreements & Weimar Culture (1924–1929)
  // ==========================================================================
  {
    id: 'lesson_1_4',
    num: '04',
    ktNum: 1,
    prefix: 'KT 1.4',
    thematic_strand: 'Imperial Power & Growth of Democracy',
    title: 'KT 1.4: Stresemann’s Recovery, Dawes & Young Plans, Diplomacy & Weimar Culture (1924–1929)',
    enquiry: 'How far were the years 1924 to 1929 a genuine "Golden Age" for the Weimar Republic?',
    datesBadge: '1924–1929',
    topicLabel: 'Part 1 (KT1): Germany and the Growth of Democracy, 1890–1929',
    specification_anchor:
      '1.4 Stresemann era: recovery and Weimar culture, 1924–1929: economic recovery under Gustav Stresemann: Rentenmark, Dawes Plan (1924), and Young Plan (1929); international rehabilitation: Locarno Pact (1925), League of Nations (1926), and Kellogg-Briand Pact (1928); Weimar culture: Bauhaus architecture, cinema, cabaret, and traditionalist opposition.',
    learning_objective:
      'Evaluate Gustav Stresemann’s economic recovery (Rentenmark, Dawes and Young Plans) and international rehabilitation (Locarno, League of Nations, Kellogg-Briand), and weigh Weimar cultural innovation against traditionalist opposition.',
    banner_image: '/images/aqa_germany/l04_banner_locarno_treaties_1925.jpg',
    banner_caption:
      'German Foreign Minister Gustav Stresemann alongside European statesmen at the 1925 Locarno Conference restoring Germany’s diplomatic standing (Public Domain).',
    bridges: ['Rentenmark', 'US Loans', 'Locarno Peace', 'Weimar Arts', 'Dancing on Volcano'],
    stages: [
      {
        stage: 1,
        date: 'Autumn 1923',
        title: 'Gustav Stresemann & the Rentenmark',
        tag: '💶 CURRENCY STABILISATION',
        actor: 'Gustav Stresemann & Hjalmar Schacht',
        trigger: 'Rentenmark Launch (Nov 1923), halting hyperinflation and restoring price stability.',
        desc: 'economic recovery • Gustav Stresemann • Rentenmark • ending passive resistance',
        connective:
          'Stopped runaway inflation overnight and created the stability needed to renegotiate reparations abroad.',
        question: 'How did Gustav Stresemann end hyperinflation in late 1923?',
        level_4:
          'Appointed Chancellor in August 1923, Gustav Stresemann ended Ruhr passive resistance, cut state spending, and introduced a strictly limited new currency—the Rentenmark—backed by German land and industry.',
        image: '/images/aqa_germany/l04_b1_rentenmark_1923.jpg',
        image_alt:
          'Original 1923 German 1-Rentenmark banknote issued by the Deutsche Rentenbank to replace the worthless paper mark',
        caption:
          'An original 1923 One-Rentenmark note backed by German land and industrial assets, which swiftly restored confidence after hyperinflation (Public Domain).',
        vss_stat: 'Nov 1923 Rentenmark • Inflation Halted',
        vss_html:
          '<strong>Economic recovery</strong> began under <strong>Gustav Stresemann</strong>, who ended Ruhr strikes and launched the <strong>Rentenmark</strong> in November 1923.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> In August 1923, pragmatic politician <strong>Gustav Stresemann</strong> became Chancellor during Germany’s darkest economic hour. He held the Chancellorship for just one hundred days, then served as Foreign Minister until his death in 1929. Leading a swift <strong>economic recovery</strong>, Stresemann took the brave step of ending Ruhr passive resistance and resuming reparations talks.',
          '<span class="para-ref">[1.2]</span> Next, Stresemann and banker Hjalmar Schacht scrapped the worthless paper mark in November 1923. They launched a temporary currency, the <strong>Rentenmark</strong>, whose supply stayed tightly limited and backed by German land and factories. Replaced by the permanent Reichsmark in 1924, the new currency stopped hyperinflation dead. Sadly, wiped-out middle-class savings were never refunded.',
        ],
      },
      {
        stage: 2,
        date: '1924 & 1929',
        title: 'The Dawes Plan (1924) & Young Plan (1929)',
        tag: '💵 AMERICAN LOANS & RISK',
        actor: 'Gustav Stresemann, Charles Dawes & US Banks',
        trigger: '800 Million Gold Marks in US Loans, reviving factories yet creating deep dependence.',
        desc: 'Dawes Plan (1924) • Young Plan (1929) • US loans • "dancing on a volcano"',
        connective:
          'Powered industrial output past 1913 levels while leaving German prosperity dangerously hooked on short-term Wall Street credit.',
        question: 'Why were the Dawes and Young Plans both a triumph and a risk?',
        level_4:
          'The Dawes Plan (1924) brought 800 million marks in US loans and French Ruhr withdrawal, while the Young Plan (1929) cut reparations to £2 billion; yet reliance on short-term American loans left Germany vulnerable.',
        image: '/images/aqa_germany/l04_b2_dawes_bond_1924.jpg',
        image_alt:
          'Original 1924 German External Loan gold bond certificate for $1,000 issued under the Dawes Plan to raise American investment capital',
        caption:
          'A 1924 $1,000 German External Loan bond certificate issued under the Dawes Plan, channelling American capital into Weimar industry (Public Domain).',
        vss_stat: '800m Marks Loan (1924) • Reparations Cut to £2bn (1929)',
        vss_html:
          'The <strong>Dawes Plan (1924)</strong> brought US loans and Ruhr exit, and the <strong>Young Plan (1929)</strong> slashed reparations—yet left Germany dependent on US credit.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> To restart German industry, Stresemann negotiated the <strong>Dawes Plan</strong> in 1924 with American banker Charles Dawes. Annual reparations payments were lowered to affordable levels, French troops agreed to leave the Ruhr, and US banks lent Germany 800 million gold marks. By 1928, over twenty-five billion marks of foreign loans had rebuilt German factories, housing estates, and schools, pushing industrial production above 1913 levels.',
          '<span class="para-ref">[2.2]</span> In 1929, Stresemann secured the <strong>Young Plan</strong>, slashing total reparations from £6.6 billion to £2 billion and extending repayments until 1988. Nationalists still furiously attacked any reparations payments, and Stresemann privately warned that Germany was "dancing on a volcano". Because recovery relied on short-term US loans that could be recalled overnight, any American slump would shatter Germany.',
        ],
      },
      {
        stage: 3,
        date: '1925–1928',
        title: 'International Rehabilitation: Locarno, League & Kellogg-Briand',
        tag: '🕊️ DIPLOMATIC REHABILITATION',
        actor: 'Gustav Stresemann, Aristide Briand & League of Nations',
        trigger: 'Locarno Pact (1925) & League Entry (1926), restoring Germany as a great power.',
        desc: 'international rehabilitation • Locarno Pact (1925) • League of Nations (1926) • Kellogg-Briand Pact (1928)',
        connective:
          'Ended Germany’s postwar isolation and secured early Allied troop withdrawal from the Rhineland.',
        question: 'How did Stresemann achieve international rehabilitation from 1925 to 1928?',
        level_4:
          'Through the 1925 Locarno Pact accepting western borders, joining the League of Nations Council in 1926, and signing the 1928 Kellogg-Briand Pact against war, Stresemann restored Germany’s great-power status.',
        image: '/images/aqa_germany/l04_b3_stresemann_geneva_1926.jpg',
        image_alt:
          'Archival September 1926 photograph showing German Foreign Minister Gustav Stresemann seated with German delegates at the League of Nations assembly in Geneva',
        caption:
          'Foreign Minister Gustav Stresemann representing Germany upon its admission to the League of Nations in Geneva in September 1926 (Public Domain).',
        vss_stat: '1925 Locarno • 1926 League • 1928 Kellogg-Briand',
        vss_html:
          'Stresemann drove <strong>international rehabilitation</strong> via the <strong>Locarno Pact (1925)</strong>, <strong>League of Nations (1926)</strong>, and <strong>Kellogg-Briand Pact (1928)</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Alongside economic stabilisation, Stresemann achieved Germany’s <strong>international rehabilitation</strong> through patient diplomacy rather than defiance. In the <strong>Locarno Pact</strong> of 1925, Germany voluntarily accepted its western Versailles borders with France and Belgium, promising never to alter them by force. Crucially, Stresemann avoided giving the same promise over eastern borders with Poland, keeping peaceful revision open.',
          '<span class="para-ref">[3.2]</span> Trust grew rapidly across Europe, earning Stresemann the 1926 Nobel Peace Prize. In September 1926, Germany was welcomed into the <strong>League of Nations</strong> with a prestigious permanent seat on its Council. Two years later, Germany joined sixty-one nations in signing the <strong>Kellogg-Briand Pact</strong> (1928), renouncing war as an instrument of policy. By 1928, moderate pro-democracy parties were winning elections easily and Nazi support had shrunk to just twelve Reichstag seats.',
        ],
      },
      {
        stage: 4,
        date: '1924–1929',
        title: 'Weimar Culture: Bauhaus, Cinema & Cabaret',
        tag: '🎬 GOLDEN TWENTIES CULTURE',
        actor: 'Walter Gropius, Fritz Lang, Marlene Dietrich & Otto Dix',
        trigger: 'Ending Imperial Censorship, unleashing world-famous modernist arts in Berlin.',
        desc: 'Weimar culture • Bauhaus architecture • cinema • cabaret • "New Woman"',
        connective:
          'Made Berlin Europe’s boldest creative capital while widening cultural divides between modern cities and conservative villages.',
        question: 'How did Weimar culture transform architecture, cinema, and nightlife?',
        level_4:
          'Freed from imperial censorship, Weimar culture pioneered functional glass-and-steel Bauhaus architecture under Walter Gropius, visionary Expressionist cinema like Fritz Lang’s Metropolis, and bold Berlin cabaret alongside freer roles for women.',
        image: '/images/aqa_germany/l04_b4_bauhaus_dessau_gropius.jpg',
        image_alt:
          'Photograph of Walter Gropius’s iconic modernist Bauhaus building in Dessau featuring crisp white concrete, glass curtain walls, and vertical BAUHAUS lettering',
        caption:
          'Walter Gropius’s pioneering Bauhaus design school in Dessau (1925–26), showcasing clean geometric glass-and-steel modernism (Public Domain).',
        vss_stat: 'Bauhaus Dessau • Fritz Lang’s Metropolis (1927)',
        vss_html:
          'Vibrant <strong>Weimar culture</strong> flourished in <strong>Bauhaus architecture</strong>, pioneering <strong>cinema</strong> like Metropolis, and bold Berlin <strong>cabaret</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Freed from the Kaiser’s strict censorship, <strong>Weimar culture</strong> exploded into a burst of bold experimentation. Architect Walter Gropius founded the <strong>Bauhaus architecture</strong> movement in Weimar and Dessau. Rejecting heavy imperial ornament, Bauhaus embraced clean glass, steel, and concrete designs that reshaped modern buildings worldwide.',
          '<span class="para-ref">[4.2]</span> German <strong>cinema</strong> stunned foreign audiences through UFA studios. Visionary directors produced masterpieces such as The Cabinet of Dr Caligari and Fritz Lang’s Metropolis (1927). In Berlin’s booming nightlife, satirical <strong>cabaret</strong> clubs hosted biting comedy, American jazz, and stars like Marlene Dietrich. Many young urban "New Women" bobbed their hair, took office jobs, and lived independently.',
        ],
      },
      {
        stage: 5,
        date: '1925–1929',
        title: 'Traditionalist Opposition & Hidden Cracks',
        tag: '⚠️ LIMITS OF THE GOLDEN AGE',
        actor: 'Rural Conservatives, Farmers, DNVP & Paul von Hindenburg',
        trigger: 'Traditionalist Opposition & Farm Slump, exposing fragile foundations by 1929.',
        desc: 'traditionalist opposition • cultural backlash • farming slump • Hindenburg elected (1925)',
        connective:
          'Showed that millions of conservative, rural, and nationalist Germans still rejected Weimar values even during prosperity.',
        question: 'Why did traditionalist opposition and economic cracks threaten Weimar by 1929?',
        level_4:
          'Rural conservatives, churches, and nationalists mounted fierce traditionalist opposition against Berlin cabaret and Bauhaus modernism, while falling farm prices, weak coalitions, and Hindenburg’s 1925 election exposed deep cracks.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Balance Sheet Evaluator',
          title: 'Was 1924–1929 a Genuine "Golden Age"? (Successes vs Cracks)',
          default_index: 0,
          caption: 'Weigh the achievements of the Stresemann era against the hidden economic, political, and cultural weaknesses.',
          steps: [
            {
              tab_label: '1. Economy',
              date: 'Loans vs Farming',
              badge: 'Mixed Picture',
              color: '#059669',
              title: 'Industrial Boom vs Agricultural Depression',
              prose:
                'Factory output passed 1913 levels and wages rose after 1924, yet German farmers suffered falling crop prices from 1927 and recovery depended completely on short-term US loans.',
            },
            {
              tab_label: '2. Politics',
              date: 'Votes vs Presidency',
              badge: 'Fragile Calm',
              color: '#0284c7',
              title: 'Moderate Majorities vs President Hindenburg',
              prose:
                'Extremist parties fell sharply—the Nazis won only 2.6% in 1928—yet coalition cabinets still changed often, and monarchist war hero Hindenburg won the presidency in 1925.',
            },
            {
              tab_label: '3. Diplomacy',
              date: 'Peace vs Resentment',
              badge: 'Strongest Gain',
              color: '#b45309',
              title: 'Locarno & League vs Nationalist Fury',
              prose:
                'Germany regained great-power respect at Locarno and Geneva, yet right-wing groups like the DNVP and Nazis raged that Stresemann had surrendered Alsace-Lorraine and accepted reparations.',
            },
            {
              tab_label: '4. Culture',
              date: 'Berlin vs Countryside',
              badge: 'Sharp Divide',
              color: '#dc2626',
              title: 'Modernist Pride vs Traditionalist Backlash',
              prose:
                'Cities celebrated Bauhaus, cinema, and cabaret, while rural Protestants, Catholics, and nationalists condemned Berlin culture as immoral, un-German decay.',
            },
          ],
        },
        vss_img: '/images/aqa_germany/l04_src_e_anti_young_plan_poster_1929.jpg',
        vss_stat: '2.6% Nazi Vote (1928) • Farm Slump & Hindenburg',
        vss_html:
          'Despite stability, fierce <strong>traditionalist opposition</strong> attacked modern culture, farmers faced falling prices, and Stresemann warned of "dancing on a volcano".',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Beneath the glitter of Berlin’s "Golden Twenties", fierce <strong>traditionalist opposition</strong> simmered across small towns and rural villages. Conservative churches, nationalist veterans, and right-wing parties such as the DNVP condemned cabaret, jazz, and Bauhaus buildings as un-German moral decay. Many traditionalists also disliked the "New Woman", insisting women belonged strictly inside the home.',
          '<span class="para-ref">[5.2]</span> Political and economic cracks remained equally worrying. After President Ebert died in 1925, voters elected seventy-seven-year-old Imperial Field Marshal Paul von Hindenburg—a committed monarchist who privately disliked democracy. Meanwhile, falling global food prices plunged German farmers into debt from 1927, and extremist right-wingers united against the 1929 Young Plan. When Gustav Stresemann died suddenly in October 1929, weeks before Wall Street crashed, Weimar’s fragile calm vanished overnight.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Gustav Stresemann Warns of "Dancing on a Volcano" (1929)',
        type: 'text',
        quote:
          'The German economy is doing well only on the surface. Germany is in fact dancing on a volcano. If the short-term American credits are called in, a large section of our economy would collapse.',
        provenance:
          'Adapted from a speech by Foreign Minister Gustav Stresemann shortly before his death in October 1929.',
        question_badge: 'Economic Foresight',
        question: 'Why did Stresemann describe Weimar’s 1924–29 recovery as "dancing on a volcano" in Source A?',
        model_answer:
          'Source A reveals that Stresemann knew Germany’s booming factories and public spending depended heavily on short-term US loans under the Dawes Plan, which could collapse instantly if American banks recalled them.',
        context:
          'Stresemann died of a stroke on 3 October 1929—just three weeks before the Wall Street Crash fulfilled his warning.',
        discussion_prompt:
          'Does Source A prove Stresemann failed, or that he achieved as much as anyone could under impossible Versailles limits?',
      },
      {
        letter: 'B',
        title: 'Stresemann Arriving in Paris for the Kellogg-Briand Pact (Aug 1928)',
        type: 'image',
        image: '/images/aqa_germany/l04_src_b_kellogg_briand_1928.jpg',
        image_alt:
          'Archival August 1928 press photograph of German Foreign Minister Gustav Stresemann arriving at the French Foreign Ministry in Paris for the Kellogg-Briand Pact',
        caption:
          'Gustav Stresemann arriving at the Quai d’Orsay in Paris in August 1928 to sign the Kellogg-Briand Pact alongside sixty-one other nations (Public Domain).',
        provenance: 'Agence Rol press photograph taken in Paris, August 1928.',
        question_badge: 'Diplomatic Change',
        question: 'How does Source B illustrate the dramatic improvement in Germany’s international standing since 1919?',
        model_answer:
          'Whereas German delegates in 1919 were barred from negotiating at Versailles, Source B shows Stresemann welcomed politely in Paris as an equal partner signing a global peace pact.',
        context:
          'The 1928 Kellogg-Briand Pact had no military enforcement power, yet symbolised Germany’s full return to respectable international diplomacy.',
        discussion_prompt:
          'Why did right-wing nationalists still attack Stresemann even after he won Germany a League of Nations Council seat?',
      },
      {
        letter: 'C',
        title: 'A Conservative Critic Attacks Berlin Cabaret & Modernism (1927)',
        type: 'text',
        quote:
          'Go into Berlin’s glittering cabarets or stare at those cold glass boxes built by the Bauhaus, and ask what remains of honest German heritage. Foreign jazz and shameless fashions mock the values of our countryside.',
        provenance:
          'Adapted from conservative German provincial newspaper commentary on Weimar metropolitan culture (c. 1927).',
        question_badge: 'Cultural Divide',
        question: 'What does Source C reveal about traditionalist opposition to Weimar culture in the late 1920s?',
        model_answer:
          'Source C highlights deep resentment among rural conservatives who viewed Berlin’s jazz cabarets, modernist Bauhaus buildings, and emancipated fashions as an alien threat to traditional German values.',
        context:
          'Later Nazi propaganda directly harnessed this conservative cultural backlash, shutting the Bauhaus in 1933 and branding modernist art "degenerate".',
        discussion_prompt:
          'Why did cultural freedoms in Berlin accidentally make it harder for moderate politicians to keep conservative rural voters loyal?',
      },
      {
        letter: 'D',
        title: 'Poster for Fritz Lang’s Film Metropolis (UFA, 1927)',
        type: 'image',
        image: '/images/aqa_germany/l04_src_d_metropolis_1927_poster.jpg',
        image_alt:
          'Original 1927 Art Deco theatrical poster for Fritz Lang’s German silent science-fiction film Metropolis showing futuristic skyscrapers and a metallic humanoid figure',
        caption:
          'Original 1927 poster for Fritz Lang’s groundbreaking UFA film Metropolis, symbolising Weimar cinema’s worldwide creative influence (Public Domain).',
        provenance: 'Original UFA Studios theatrical release poster, Berlin, 1927.',
        question_badge: 'Cultural Innovation',
        question: 'How does Source D reflect the energy and themes of Weimar cinema during the Golden Twenties?',
        model_answer:
          'Source D showcases cutting-edge modernist graphics and futuristic urban imagery from Fritz Lang’s Metropolis, reflecting both Weimar cinema’s technical brilliance and anxieties about industrial class divisions.',
        context:
          'Weimar’s UFA studios rivalled Hollywood in technical skill during the 1920s, innovating lighting, camera movement, and Expressionist set design.',
        discussion_prompt:
          'Why did artists like Fritz Lang and Marlene Dietrich later flee Germany once the Nazis took power?',
      },
      {
        letter: 'E',
        title: 'Nationalist Anti-Young Plan Campaign Poster (1929)',
        type: 'image',
        image: '/images/aqa_germany/l04_src_e_anti_young_plan_poster_1929.jpg',
        image_alt:
          '1929 German nationalist anti-Young Plan campaign poster by Herbert Rothgaengel warning voters against generations of reparations payments',
        caption:
          'Right-wing nationalist campaign poster opposing the 1929 Young Plan, portraying continuing reparations as permanent bondage for German families (Public Domain).',
        provenance: 'Right-wing referendum campaign poster issued by the DNVP–NSDAP alliance, 1929.',
        question_badge: 'Political Extremism',
        question: 'Why was the 1929 anti-Young Plan campaign shown in Source E a crucial breakthrough for Adolf Hitler?',
        model_answer:
          'Even though the referendum failed, campaigning alongside wealthy nationalist media tycoon Alfred Hugenberg gave Hitler national newspaper publicity and conservative respectability just before the Great Depression hit.',
        context:
          'Although 86% of voters rejected the anti-Young Plan referendum in December 1929, Hugenberg’s press empire had introduced Hitler to millions of middle-class households.',
        discussion_prompt:
          'Why did nationalists reject the Young Plan even though it cut Germany’s reparations bill by two-thirds?',
      },
    ],
    vocab: [
      { term: 'Rentenmark', definition: 'The strictly limited new currency introduced in November 1923 backed by German land and industry to end hyperinflation.' },
      { term: 'Dawes Plan', definition: 'The 1924 agreement lowering annual reparations, ending the Ruhr occupation, and lending Germany 800 million gold marks from the USA.' },
      { term: 'Young Plan', definition: 'The 1929 agreement reducing total German reparations from £6.6 billion to £2 billion with payments spread to 1988.' },
      { term: 'Locarno Pact', definition: 'The 1925 treaty in which Germany freely accepted its western borders with France and Belgium, improving European relations.' },
      { term: 'League of Nations', definition: 'The international peacekeeping organisation which Germany joined with a permanent Council seat in September 1926.' },
      { term: 'Kellogg-Briand Pact', definition: 'The 1928 international agreement signed by Germany and sixty-one other nations promising not to use war to settle disputes.' },
      { term: 'Bauhaus', definition: 'The pioneering modernist German school of architecture and design founded by Walter Gropius using clean glass, steel, and concrete.' },
      { term: 'Cabaret', definition: 'Lively Weimar nightclubs blending live music, jazz, and sharp political satire that thrilled Berliners yet outraged traditionalists.' },
    ],
    vocab_cloze_text:
      'Gustav Stresemann ended hyperinflation with the [Rentenmark] before securing US loans under the [Dawes Plan] and lower total reparations via the [Young Plan]. Abroad, he restored German prestige through the [Locarno Pact], admission to the [League of Nations], and the [Kellogg-Briand Pact]. Meanwhile, modernist [Bauhaus] design and bold Berlin [Cabaret] sparked both acclaim and traditionalist backlash.',
    do_now: [
      { stage: 1, question: 'Which clause of the Weimar Constitution let the President pass emergency laws without parliament?', answer: 'Article 48', explanation: 'Article 48 allowed the President to suspend rights and govern by decree in a crisis.' },
      { stage: 2, question: 'Which Versailles clause forced Germany to accept sole blame for starting the First World War?', answer: 'Article 231 (the War Guilt Clause)', explanation: 'Article 231 justified charging Germany £6.6 billion in reparations.' },
      { stage: 3, question: 'How did Berlin workers defeat the right-wing Kapp Putsch in March 1920?', answer: 'By launching a citywide general strike', explanation: 'Shutting off electricity, transport, and water collapsed Wolfgang Kapp’s coup in four days.' },
      { stage: 4, question: 'Which industrial region did French and Belgian troops occupy in January 1923?', answer: 'The Ruhr', explanation: 'Berlin’s funding of passive resistance in the Ruhr sparked the 1923 hyperinflation crisis.' },
      { stage: 5, question: 'What tactical change did Adolf Hitler adopt after the failed November 1923 Munich Putsch?', answer: 'Winning power legally through elections instead of violent coups', explanation: 'Hitler decided in Landsberg Prison to enter the Reichstag legally and dismantle democracy from inside.' },
    ],
    quiz: [
      { stage: 1, q: 'What crucial unpopular step did Gustav Stresemann take in September 1923 to begin ending hyperinflation?', options: ['Calling off passive resistance in the Ruhr and resuming reparations negotiations', 'Printing one-trillion-mark notes faster', 'Invading Belgium', 'Abolishing the Reichstag'], a: 'Calling off passive resistance in the Ruhr and resuming reparations negotiations', explanation: 'Ending the Ruhr strike halted the massive drain of government paper money.' },
      { stage: 1, q: 'What backed the value of the new Rentenmark introduced in November 1923?', options: ['German land and industrial assets', 'Captured French gold', 'British railway shares', 'Soviet oil reserves'], a: 'German land and industrial assets', explanation: 'Restricting supply and backing the Rentenmark with land and industry restored public trust.' },
      { stage: 1, q: 'Which permanent German currency replaced the temporary Rentenmark in 1924?', options: ['The Reichsmark', 'The Euro', 'The Gold Franc', 'The Prussian Thaler'], a: 'The Reichsmark', explanation: 'Supervised by an independent Reichsbank under Hjalmar Schacht, the Reichsmark stayed stable.' },
      { stage: 1, q: 'Why did middle-class savers remain resentful even after Stresemann stabilised the currency?', options: ['Their lost 1923 life savings were never refunded', 'Stresemann banned private bank accounts', 'Bread still cost billions of marks in 1926', 'Taxes were raised to ninety per cent'], a: 'Their lost 1923 life savings were never refunded', explanation: 'Stabilisation stopped further ruin, but wiped-out middle-class nest eggs were gone forever.' },
      { stage: 2, q: 'How much did American banks initially lend Germany under the 1924 Dawes Plan?', options: ['800 million gold marks', 'Five million marks', 'Ten billion pounds immediately', 'Zero—it only gave food parcels'], a: '800 million gold marks', explanation: 'The initial 800 million mark loan opened the door to over 25 billion marks in foreign investment by 1928.' },
      { stage: 2, q: 'What key concession did France make as part of the 1924 Dawes Plan?', options: ['Withdrawing French and Belgian troops from the Ruhr', 'Returning Alsace-Lorraine to Germany', 'Cancelling all reparations forever', 'Dissolving the French army'], a: 'Withdrawing French and Belgian troops from the Ruhr', explanation: 'Removing occupying troops restored Germany’s industrial engine to full production.' },
      { stage: 2, q: 'How did the 1929 Young Plan change Germany’s total reparations bill?', options: ['It cut reparations from £6.6 billion to £2 billion and extended payments to 1988', 'It doubled reparations to £13 billion', 'It cancelled reparations immediately in 1929', 'It forced Germany to pay Britain in ships'], a: 'It cut reparations from £6.6 billion to £2 billion and extended payments to 1988', explanation: 'The Young Plan lowered annual burdens and secured early Allied evacuation of the Rhineland.' },
      { stage: 2, q: 'Why did Stresemann warn in 1929 that Germany was "dancing on a volcano"?', options: ['German recovery depended on short-term US loans that could be recalled suddenly in a crisis', 'Mount Etna threatened German tourism', 'Hyperinflation had returned in 1928', 'German steel output had fallen to zero'], a: 'German recovery depended on short-term US loans that could be recalled suddenly in a crisis', explanation: 'If Wall Street failed, US banks would pull their money out of Germany immediately.' },
      { stage: 3, q: 'What did Germany voluntarily accept in the 1925 Locarno Pact?', options: ['Its western borders with France and Belgium as fixed by Versailles', 'Its eastern borders with Poland permanently', 'Permanent French occupation of the Ruhr', 'Total disarmament of the German police'], a: 'Its western borders with France and Belgium as fixed by Versailles', explanation: 'Accepting western borders voluntarily built European trust while leaving eastern borders open to future talks.' },
      { stage: 3, q: 'What international milestone did Germany achieve in September 1926?', options: ['Joining the League of Nations with a permanent Council seat', 'Hosting the Summer Olympics in Berlin', 'Signing an alliance with Japan', 'Annexing Austria peacefully'], a: 'Joining the League of Nations with a permanent Council seat', explanation: 'Admission to the League Council confirmed Germany’s return as an accepted great power.' },
      { stage: 3, q: 'What did sixty-two nations—including Germany—promise in the 1928 Kellogg-Briand Pact?', options: ['Not to use war as an instrument of national policy', 'To share a single European currency', 'To abolish the Treaty of Versailles', 'To ban American loans in Europe'], a: 'Not to use war as an instrument of national policy', explanation: 'Signing the pact alongside the USA, Britain, and France crowned Stresemann’s peaceful diplomacy.' },
      { stage: 3, q: 'How well did the Nazi Party perform in the May 1928 Reichstag election during Weimar’s calm years?', options: ['Poorly, winning just 2.6% of the vote and 12 seats', 'They won an outright majority of 300 seats', 'They became the second largest party with 150 seats', 'They boycotted all elections'], a: 'Poorly, winning just 2.6% of the vote and 12 seats', explanation: 'When jobs were steady and diplomacy worked, few Germans voted for political extremists.' },
      { stage: 4, q: 'Who founded the pioneering modernist Bauhaus school of architecture and design?', options: ['Walter Gropius', 'Albert Speer', 'Anton Drexler', 'Otto von Bismarck'], a: 'Walter Gropius', explanation: 'Gropius united fine art with modern industrial engineering in Weimar and Dessau.' },
      { stage: 4, q: 'Which famous 1927 German science-fiction film showcased Weimar cinema’s international brilliance?', options: ['Metropolis (directed by Fritz Lang)', 'The Eternal Jew', 'Triumph of the Will', 'All Quiet on the Eastern Front'], a: 'Metropolis (directed by Fritz Lang)', explanation: 'Made at Berlin’s UFA studios, Metropolis pioneered special effects and futuristic design.' },
      { stage: 4, q: 'Who were the "New Women" of Weimar Germany’s 1920s cities?', options: ['Young urban women embracing shorter hairstyles, office jobs, nightlife, and greater independence', 'Female Prussian cavalry officers', 'Traditional rural housewives banning radios', 'Members of the League of German Maidens'], a: 'Young urban women embracing shorter hairstyles, office jobs, nightlife, and greater independence', explanation: 'Although many women still faced lower pay and traditional expectations, urban women gained visible new freedoms.' },
      { stage: 4, q: 'Why did Berlin cabaret attract both enthusiastic audiences and furious critics?', options: ['It staged daring political satire, modern jazz, and bold social themes', 'It praised Kaiser Wilhelm II nightly', 'It banned all women from attending', 'It only performed silent medieval plays'], a: 'It staged daring political satire, modern jazz, and bold social themes', explanation: 'Satirical cabaret celebrated free speech but shocked conservative churchgoers and nationalists.' },
      { stage: 5, q: 'Which groups led traditionalist opposition against Weimar’s modernist culture?', options: ['Rural conservatives, churches, nationalists (DNVP), and Nazis', 'Berlin jazz musicians and Bauhaus architects', 'The Social Democratic Party (SPD)', 'American bankers'], a: 'Rural conservatives, churches, nationalists (DNVP), and Nazis', explanation: 'Traditionalists attacked Berlin nightlife and modern art as corrupt and un-German.' },
      { stage: 5, q: 'Who was elected President of the Weimar Republic in 1925 after Friedrich Ebert’s death?', options: ['Field Marshal Paul von Hindenburg', 'Gustav Stresemann', 'Adolf Hitler', 'Heinrich Brüning'], a: 'Field Marshal Paul von Hindenburg', explanation: 'Electing an elderly Imperial monarchist showed deep conservative nostalgia beneath Weimar’s calm.' },
      { stage: 5, q: 'Which major economic sector fell into severe debt from 1927 even before the Wall Street Crash?', options: ['German farming and agriculture', 'Berlin cinema studios', 'Chemical exports', 'The Reichsbank'], a: 'German farming and agriculture', explanation: 'Falling global food prices pushed indebted rural farmers toward radical nationalist protests.' },
      { stage: 5, q: 'In which month and year did Gustav Stresemann die—just weeks before the Wall Street Crash?', options: ['October 1929', 'November 1923', 'January 1933', 'August 1925'], a: 'October 1929', explanation: 'Stresemann’s sudden death on 3 October 1929 robbed Weimar of its ablest statesman on the eve of depression.' },
    ],
    exam_practice: {
      interpretations: {
        topic: 'whether the Stresemann era (1924–1929) brought genuine stability to the Weimar Republic',
        interp_a: {
          author: 'British Newspaper Correspondent (1928)',
          provenance: 'Adapted from an article published in a London liberal newspaper following a visit to Berlin in summer 1928.',
          text: 'Germany has achieved an astonishing recovery under Dr Stresemann. Modern factories hum with American investment, Berlin’s theatres and Bauhaus studios dazzle Europe, and Germany sits honoured at the League of Nations. Extremist parties have shrunk to tiny fringes because ordinary Germans now enjoy steady wages and peace.',
        },
        interp_b: {
          author: 'Modern Historian of Interwar Europe (2016)',
          provenance: 'Adapted from a modern academic textbook on interwar Europe written in 2016.',
          text: 'Weimar’s "Golden Twenties" were dangerously fragile. Prosperity rested on short-term US loans that could vanish overnight, German farmers faced mounting debt from 1927, and rural traditionalists despised Berlin’s modern culture. With monarchist Hindenburg as President and weak coalitions still collapsing, democracy lacked deep roots.',
        },
      },
      q1: {
        question: 'How does Interpretation B differ from Interpretation A about the Weimar Republic between 1924 and 1929? Explain your answer based on what it says in Interpretations A and B. [4 marks]',
        tier_l1:
          'Interpretation A says Germany recovered brilliantly and extremists were weak. Interpretation B says the recovery was fragile and built on American loans.',
        tier_l2:
          'Interpretation A describes 1924–29 as an "astonishing recovery" where factories boomed, culture dazzled Europe, and extremist parties shrank because Germans enjoyed steady wages. By contrast, Interpretation B calls the era "dangerously fragile", pointing out that prosperity depended on short-term US loans, farmers faced rising debt, and rural traditionalists despised Berlin’s culture.',
        tier_l4:
          '<p>Interpretation A presents the Stresemann era as a solid triumph of economic, diplomatic, and cultural progress, stressing booming factories, League of Nations respect, dazzling Berlin arts, and shrinking extremist parties. By contrast, Interpretation B portrays the same years as "dangerously fragile", arguing that short-term US loan dependence, rural farming debt, traditionalist hostility to modern culture, and Hindenburg’s conservative presidency left Weimar democracy without deep roots.</p>',
      },
      q2: {
        question: 'Why might the authors of Interpretations A and B have a different interpretation about the Weimar Republic between 1924 and 1929? Explain your answer using Interpretations A and B and your contextual knowledge. [4 marks]',
        tier_l1:
          'The British journalist visited Berlin in 1928 before the Wall Street Crash happened, whereas the modern historian wrote in 2016 knowing that Weimar later collapsed.',
        tier_l2:
          'The British correspondent wrote in summer 1928 as a visiting journalist observing thriving Berlin right after moderate parties won the May 1928 election, without knowing the 1929 Wall Street Crash was coming. By contrast, the modern historian wrote in 2016 with historical hindsight and access to national economic data, enabling a clear view of hidden rural poverty and financial risks beneath Berlin’s glittering surface.',
        tier_l4:
          '<p>Their interpretations diverge because of time, location, and hindsight. Visiting Berlin in summer 1928—just after pro-democracy parties triumphed and the Nazis won only twelve seats—the British newspaper correspondent saw Germany’s most vibrant city at its peak without knowing Stresemann would die and Wall Street would crash in October 1929. Writing nearly ninety years later in 2016, the modern academic historian had full hindsight of Weimar’s collapse and nationwide economic records, allowing a sharper view past Berlin’s theatres to rural farm debts and fragile short-term American credit.</p>',
      },
      q3: {
        question: 'Which interpretation gives the more convincing opinion about the Weimar Republic between 1924 and 1929? Explain your answer based on your contextual knowledge and what it says in Interpretations A and B. [8 marks]',
        tier_l1:
          'Both have some truth because factories and diplomacy improved, but Interpretation B is more convincing because Germany relied on US loans and collapsed in 1929.',
        tier_l2:
          'Interpretation A is partly convincing because Stresemann’s Rentenmark and 1924 Dawes Plan genuinely revived industry past 1913 levels, Germany joined the League of Nations in 1926, and the Nazis dropped to 2.6% in 1928. However, Interpretation B is more convincing overall because Stresemann himself warned Germany was "dancing on a volcano" due to 25 billion marks of short-term foreign credit, while farmers struggled from 1927 and monarchist Hindenburg held Article 48 powers.',
        tier_l4:
          '<p>Interpretation A contains genuine historical truth regarding Weimar’s visible achievements after 1923. Stresemann’s Rentenmark ended hyperinflation, 800 million marks of initial Dawes Plan loans pushed industrial output past 1913 levels, and the Locarno Pact (1925), League of Nations entry (1926), and Kellogg-Briand Pact (1928) restored Germany’s diplomatic standing. Furthermore, Weimar culture—from Gropius’s Bauhaus to Fritz Lang’s Metropolis—was internationally acclaimed, and the Nazis slumped to just twelve seats in 1928.</p><p>Nevertheless, Interpretation B offers the more convincing overall judgement because it captures the fatal structural cracks hidden beneath that surface. Even Stresemann admitted in 1929 that Germany was "dancing on a volcano" reliant on short-term US loans, while indebted farmers turned toward protest after 1927 and rural traditionalists fiercely resented Berlin cabaret and the "New Woman". Combined with fragile coalition cabinets and the 1925 election of anti-democratic monarchist Paul von Hindenburg as President, Interpretation B explains far more convincingly why prosperity vanished within months once Wall Street crashed.</p>',
      },
      q4: {
        question: 'Describe two ways in which Gustav Stresemann improved Germany’s international relations between 1924 and 1929. [4 marks]',
        feature1_model:
          'First, Stresemann negotiated the 1925 Locarno Pact, in which Germany voluntarily accepted its western Versailles borders with France and Belgium, easing French fears and paving the way for Allied troops to leave the Rhineland.',
        feature2_model:
          'Second, Stresemann secured Germany’s admission to the League of Nations in September 1926 with a permanent seat on its Council, followed by signing the 1928 Kellogg-Briand Pact alongside sixty-one other nations.',
      },
      q6: {
        question: 'Which of the following was the more important achievement of the Stresemann era (1924–1929): • economic recovery • international rehabilitation? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['economic recovery', 'international rehabilitation'],
        tier_l1:
          'Economic recovery gave people jobs and stopped hyperinflation. International rehabilitation got Germany into the League of Nations and made France trust Germany again.',
        tier_l2:
          'Economic recovery under Stresemann halted hyperinflation via the November 1923 Rentenmark, secured 800 million gold marks in US loans under the 1924 Dawes Plan, and pushed industrial production past 1913 levels—cutting Nazi support to 12 seats by 1928. International rehabilitation restored German respect through the 1925 Locarno Pact, 1926 League of Nations Council seat, and 1928 Kellogg-Briand Pact.',
        tier_l4:
          '<p>Stresemann’s economic recovery delivered immediate relief to a nation traumatised by 1923 hyperinflation. By introducing the strictly limited Rentenmark in November 1923 and negotiating the 1924 Dawes Plan—which lowered annual reparations and attracted over twenty-five billion marks in foreign loans by 1928—Stresemann revived factories, raised real wages, and funded modern housing estates. This everyday prosperity proved vital politically, cutting extremist Nazi support to just 2.6 per cent in 1928, even though dependence on short-term US loans left recovery dangerously exposed.</p><p>International rehabilitation achieved equally impressive breakthroughs by transforming Germany from a humiliated pariah into a respected great power. Through the 1925 Locarno Pact accepting western borders, Stresemann won the trust of France and Britain, securing a permanent seat on the League of Nations Council in 1926, joining the 1928 Kellogg-Briand Pact, and winning early Rhineland evacuation alongside the 1929 Young Plan’s two-thirds cut in total reparations.</p><p>Overall, international rehabilitation was the more important foundational achievement because it unlocked economic recovery itself. Only by ending Ruhr resistance and reassuring Britain, France, and the USA through cooperative diplomacy at Locarno and Geneva could Stresemann secure the Dawes loans, Ruhr withdrawal, and Young Plan cuts that kept Weimar stable until 1929.</p>',
      },
    },
    four_corners: {
      prompt: 'Which verdict best describes the Weimar Republic during the Stresemann years (1924–1929)?',
      corners: [
        { label: 'Genuine Recovery', summary: 'Stable currency, booming factories, League Council seat, 2.6% Nazi vote.' },
        { label: 'Dancing on Volcano', summary: 'Hooked on short-term US loans that could vanish overnight.' },
        { label: 'Divided Culture', summary: 'Vibrant Berlin arts clashed fiercely with angry rural traditionalists.' },
        { label: 'Fragile Politics', summary: 'Coalitions still fell often and monarchist Hindenburg sat as President.' },
      ],
    },
  },
];

module.exports = { KT1_LESSONS };
