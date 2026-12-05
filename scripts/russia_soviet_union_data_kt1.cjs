// Pearson Edexcel GCSE (9-1) History Paper 3 Option 30: Russia & Soviet Union, 1917–41
// Key Topic 1: The revolutions of 1917 (Lessons 1–4)

const KT1_LESSONS = [
  // ===========================================================================
  // LESSON 1: KT 1.1 — Growth of opposition to the Tsar in early 1917
  // ===========================================================================
  {
    num: 1,
    ktNum: 1,
    id: 'russia_l1',
    prefix: 'KT 1.1',
    title: 'Growth of Opposition to the Tsar in Early 1917',
    enquiry: 'Why was Tsarist Russia close to collapse by February 1917?',
    thematic_strand: 'war_revolution_politics',
    datesBadge: '1914–FEBRUARY 1917',
    topicLabel: '1.1 Opposition to Tsarism',
    specification_anchor: 'KT1.1 • Growing discontent among peasants and town workers; impact of the First World War (military defeats, economic, political & social effects, Tsar as commander-in-chief); Rasputin.',
    banner_image: '/images/russia_soviet_union/cover_kt1_1917_revolution.jpg',
    banner_caption: 'Barricades erected along snowy Petrograd streets during the revolutionary crisis of early 1917 (Public Domain).',
    learning_objective: 'Analyse how First World War defeats, economic hardship, and political mismanagement eroded Tsar Nicholas II’s autocratic authority by early 1917.',
    vocab_cloze_text:
      'Russia’s system of unlimited personal rule, known as [Autocracy], came under severe strain during the First World War. When Tsar Nicholas II made himself [Commander-in-Chief] in 1915, he took direct blame for devastating military defeats and terrible [Inflation] across cities. Left behind in Petrograd, Tsarina Alexandra relied heavily on peasant mystic [Rasputin], alienating nobles and deputies in the [State Duma].',
    bridges: [
      'Russian peasants & soldiers bore staggering First World War losses',
      '15 million conscripts drained harvests & clogged railways',
      'Inflation & winter bread queues turned town workers militant',
      'Tsar Nicholas II took personal blame at Mogilev army HQ',
      'Alexandra & Rasputin destroyed noble support in Petrograd',
    ],
    do_now: [
      {
        q: 'Pre-Course Context (Imperial Russia, 1905–14): What limited elected parliament did Tsar Nicholas II reluctantly establish after the 1905 Revolution?',
        a: 'The State Duma — a parliament whose powers Nicholas II rapidly curtailed through the 1906 Fundamental Laws.',
      },
      {
        q: 'Prior Background (WWI Alliances, 1914): Which two major European powers fought alongside Russia in the Triple Entente against Germany and Austria-Hungary?',
        a: 'Britain and France.',
      },
      {
        q: 'Prior Background (Industrialising Society, early 1900s): Name two grievances that made Russian factory workers in St Petersburg (Petrograd) increasingly rebellious before 1917.',
        a: 'Overcrowded barracks, unsafe long shifts, low pay, and violent suppression of strikes (such as the Lena Goldfields massacre of 1912).',
      },
    ],
    stages: [
      {
        stage: 1,
        date: '1914–1916',
        title: 'Military Defeats in the First World War',
        tag: '⚔️ EASTERN FRONT COLLAPSE',
        actor: 'Imperial Russian Army',
        trigger: 'Tannenberg & Masurian Lakes defeats, costing over 5 million casualties by 1916.',
        desc: 'military defeats • First World War • shell shortages',
        connective: 'shattered soldier morale and convinced troops that imperial officers were incompetent.',
        question: 'How did First World War military defeats weaken Russia by 1916?',
        level_4:
          'Russian armies suffered crushing First World War defeats at Tannenberg and Masurian Lakes, leaving millions dead, wounded, or captured while soldiers lacked rifles, boots, and artillery shells.',
        image: '/images/russia_soviet_union/l01_b1_tsarist_ww1_front.jpg',
        image_alt: 'Russian First World War infantry soldiers retreating across open countryside during the collapse of the Eastern Front',
        caption: 'Russian soldiers retreating along the Eastern Front during the First World War, after repeated defeats and severe supply shortages (Public Domain).',
        vss_stat: '5.5 Million Casualties & Rifle Shortages',
        vss_html:
          'Crushing <strong>First World War</strong> <strong>military defeats</strong> cost over 5 million Russian casualties by late 1916, turning front-line soldiers against the war.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> When the <strong>First World War</strong> began in August 1914, patriotic crowds cheered <strong>Tsar Nicholas II</strong> outside the Winter Palace. Within weeks, outdated training and poor railways produced catastrophic <strong>military defeats</strong> against modern German forces at Tannenberg and the Masurian Lakes. By December 1916, Russia had lost over 5 million men dead, wounded, or captured.',
          '<span class="para-ref">[1.2]</span> Supply failures deepened army bitterness. Recruits marched into battle without enough boots, warm coats, or artillery shells, sometimes waiting for dead comrades to drop a rifle. Although General Brusilov won brief gains in summer 1916, fresh Austrian and German counter-attacks shattered morale and triggered mass desertion.',
        ],
      },
      {
        stage: 2,
        date: '1915–JAN 1917',
        title: 'Rural Strain and Growing Peasant Discontent',
        tag: '🌾 CONSCRIPTION & HUNGER',
        actor: 'Peasants across Russian Provinces',
        trigger: 'Conscription of 15 million farm men and grain hoarding as paper money lost value.',
        desc: 'growing discontent • peasants • conscription',
        connective: 'reduced urban grain deliveries while turning exhausted villages sharply against tsarist officials.',
        question: 'Why did peasant discontent grow between 1915 and 1917?',
        level_4:
          'Conscripting 15 million peasants and requisitioning horses hurt villages from 1915 to 1917, while treble inflation led peasants to hoard grain rather than sell for paper roubles.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Social & Economic Impact',
          title: 'How Total War Hit Countryside & Cities (1914–17)',
          caption: 'Step through how war mobilisations broke Russia’s food and transport chain.',
          steps: [
            {
              kicker: '1914–1916',
              heading: 'Villages Lose Men and Plough Horses',
              body: 'The Imperial Army conscripted 15 million peasants and seized over two million horses. Without young men or animals, rural harvests grew harder to bring in, sparking acute bitterness in Russian villages.',
            },
            {
              kicker: '1915–1917',
              heading: 'Worthless Roubles Trigger Grain Hoarding',
              body: 'To pay war bills, Nicholas II’s treasury printed vast piles of paper money. Rapid inflation robbed roubles of buying power, so peasants kept their grain in barns rather than selling cheaply to the state.',
            },
            {
              kicker: 'Winter 1916–17',
              heading: 'Frozen Railways Starve Northern Cities',
              body: 'Army troop trains monopolised single-track railways while snowstorms blocked locomotives. Potatoes and flour rotted inside rural sidings while city bakeries in Petrograd ran out of daily bread.',
            },
          ],
        },
        vss_stat: '15 Million Peasants & 2 Million Horses Conscripted',
        vss_html:
          'Conscripting 15 million <strong>peasants</strong> and army horses drained villages, while currency inflation sparked <strong>growing discontent among peasants</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> War disrupted the countryside, home to four-fifths of Russia’s population. Between 1915 and early 1917, conscripting 15 million <strong>peasants</strong> and requisitioning over two million horses stripped villages of farm labour. Growing discontent <strong>among peasants</strong> sharpened as casualty lists lengthened.',
          '<span class="para-ref">[2.2]</span> Economic chaos broke the food trade between countryside and towns. Printing paper money caused prices to treble by early 1917, making manufactured goods unaffordable. Rather than trade harvests for worthless paper roubles, millions of peasants hoarded surplus grain.',
        ],
      },
      {
        stage: 3,
        date: '1915–FEB 1917',
        title: 'Economic Crisis and Town Worker Strikes',
        tag: '🏭 HUNGER & INFLATION',
        actor: 'Town Workers in Petrograd & Moscow',
        trigger: '300% inflation, frozen rail networks, and 12-hour shifts with falling living standards.',
        desc: 'town workers • economic & social effects • fuel shortages',
        connective: 'turned Petrograd and Moscow factories into centres of open political protest.',
        question: 'What social and economic effects hit town workers in early 1917?',
        level_4:
          'Prices soared by 300% while factory wages lagged far behind, leaving town workers queuing in freezing streets for scarce bread and coal while railway breakdowns halted food and fuel deliveries.',
        image: '/images/russia_soviet_union/atlas/rsu_atlas_kt1_1917_revolutions.svg',
        image_alt: 'GIS map of European Russia in 1917 showing the Eastern Front, Mogilev army HQ, Petrograd, Kronstadt, Pskov, Moscow, and Ukraine',
        caption: 'Reference Map: European Russia in 1917—linking Front-line Mogilev HQ and railway lines back to restive Petrograd and Moscow.',
        vss_stat: '300% Price Rise & 40% Fuel Cut in Petrograd',
        vss_html:
          'Severe <strong>economic, political and social effects</strong> hit <strong>town workers</strong> as 300% inflation, collapsing railways, and winter bread queues triggered Petrograd strikes.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Across Petrograd and Moscow, wartime crowding stretched housing and food supplies to breaking point. Munitions growth brought tens of thousands of new <strong>town workers</strong> into slums where families shared freezing rooms. Meanwhile, army priority clogged single-track railways, cutting Petrograd’s daily coal and flour deliveries almost in half.',
          '<span class="para-ref">[3.2]</span> The <strong>economic</strong> and <strong>social effects</strong> were severe. While living costs rose 300 per cent between 1914 and 1917, industrial wages rose far more slowly, slashing real buying power. Exhausted mothers stood in queues before dawn at minus twenty degrees only to hear bakeries had run dry, driving 145,000 workers out on strike in January 1917.',
        ],
      },
      {
        stage: 4,
        date: 'AUG 1915–1916',
        title: 'The Tsar as Commander-in-Chief',
        tag: '🎖️ PERSONAL RESPONSIBILITY',
        actor: 'Tsar Nicholas II at Mogilev HQ',
        trigger: 'Nicholas II assumed personal army command in August 1915, leaving ministers behind.',
        desc: 'Tsar as commander-in-chief • Mogilev • political blame',
        connective: 'tied every future defeat directly to the Tsar’s own name while destabilising Petrograd.',
        question: 'Why was taking command of the army in 1915 disastrous for Nicholas II?',
        level_4:
          'By naming himself commander-in-chief at Mogilev, Nicholas II took direct personal blame for every military failure and left Petrograd government in the hands of his unpopular wife.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Political Effects of Autocracy',
          title: 'How Dual Absence Broke Confidence (1915–17)',
          caption: 'Explore the political consequences of Nicholas II leaving Petrograd for Mogilev.',
          steps: [
            {
              kicker: 'Fatal Blame',
              heading: 'The Tsar Becomes the Face of Defeat',
              body: 'Before August 1915, Russians could blame weak generals for battlefield disasters. Once the Tsar became Commander-in-Chief at Mogilev, every dead son and lost province became his personal responsibility.',
            },
            {
              kicker: 'Ministerial Leapfrog',
              heading: 'Unstable Government Inside Petrograd',
              body: 'In sixteen months, Alexandra and Nicholas appointed four Prime Ministers, five Interior Ministers, and three War Ministers. Loyal officials were sacked solely for questioning palace favourites.',
            },
            {
              kicker: 'Alienated Allies',
              heading: 'Noble and Duma Anger Boils Over',
              body: 'Even conservative Duma deputies forming the Progressive Bloc watched in horror as Russia appeared rudderless. In November 1916, Paul Milyukov asked parliament openly: “Is this stupidity, or is this treason?”',
            },
          ],
        },
        vss_stat: '4 Prime Ministers in 16 Months (1915–16)',
        vss_html:
          'Taking post as the <strong>Tsar as commander-in-chief</strong> tied <strong>Nicholas II</strong> personally to every defeat while paralysing politics in Petrograd.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> In August 1915, against unanimous advice from cabinet ministers, <strong>Tsar Nicholas II</strong> dismissed Grand Duke Nikolai and named himself <strong>commander-in-chief</strong> at Mogilev headquarters. Nicholas lacked military training, yet believed a Romanov ruler must stand beside his soldiers during Russia’s darkest trial.',
          '<span class="para-ref">[4.2]</span> The <strong>political effects</strong> were immediate and fatal. Previously, anger fell upon incompetent generals and corrupt officials rather than the throne. Now every casualty list and retreat damaged Nicholas directly, while his physical absence left Petrograd’s daily government adrift.',
        ],
      },
      {
        stage: 5,
        date: '1915–DEC 1916',
        title: 'Alexandra, Rasputin, and Royal Isolation',
        tag: '🕯️ PALACE SCANDAL & MURDER',
        actor: 'Tsarina Alexandra & Grigori Rasputin',
        trigger: 'German-born Tsarina Alexandra relied on Siberian holy man Rasputin to appoint ministers.',
        desc: 'Rasputin • Tsarina Alexandra • isolated monarchy',
        connective: 'left the Romanov dynasty with virtually no defenders left by January 1917.',
        question: 'How did Alexandra and Rasputin destroy support for the monarchy?',
        level_4:
          'Tsarina Alexandra’s German birth and reliance on the scandalous mystic Rasputin to dismiss capable ministers convinced nobles, Duma politicians, and ordinary citizens that the court was corrupt or treasonous.',
        image: '/images/russia_soviet_union/ki_rasputin.jpg',
        image_alt: 'Archival studio portrait of Grigory Rasputin, whose influence over Tsarina Alexandra undermined support for the Romanov monarchy',
        caption: 'Grigory Rasputin (c1916): his sway over Tsarina Alexandra deepened public contempt for the monarchy (Public Domain).',
        vss_stat: '16 Dec 1916: Aristocrats Murder Rasputin',
        vss_html:
          'German-born Tsarina Alexandra and peasant mystic <strong>Rasputin</strong> ruined ministers through corrupt appointments, destroying elite backing for the <strong>Tsar</strong> before February 1917.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> With Nicholas at Mogilev, German-born Tsarina Alexandra oversaw domestic affairs and leaned heavily on <strong>Rasputin</strong>, a Siberian mystic who eased her son Alexei’s painful haemophilia. Ordinary soldiers and nobles alike hated hearing rumours that a dirty, drunken peasant influenced cabinet appointments while Russians died fighting Germany.',
          '<span class="para-ref">[5.2]</span> To save the dynasty, Prince Felix Yusupov and two nobles assassinated <strong>Rasputin</strong> in December 1916. Yet Nicholas still rejected <strong>State Duma</strong> calls for a responsible parliament, stubbornly defending complete autocracy even as bread queues froze outside palace gates.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Imperial State Duma Admission Ticket (Original Entry Pass #39)',
        type: 'Official State Ticket',
        image: '/images/russia_soviet_union/l01_src_a_duma_february.jpg',
        image_alt: 'Pre-1917 Imperial Russian admission ticket number 39 printed in old Cyrillic for entry to the State Duma chamber',
        caption: 'Admission pass to the Imperial State Duma (Public Domain archival artefact).',
        provenance: 'Russian State Museum Collection, Petrograd (original entry pass granting access to Duma sittings).',
        question_badge: 'Source Inference',
        question: 'What does this admission pass suggest about how Tsar Nicholas II ruled alongside parliament before 1917?',
        model_answer:
          'The official pass confirms that Russia possessed a formal State Duma parliament with numbered seating and bureaucracy. However, because entry and parliamentary sittings remained strictly regulated by imperial officials, real autocratic authority stayed concentrated with the Tsar rather than elected deputies.',
        context: 'Created after 1905 to calm unrest, the State Duma had limited power; by November 1916 deputies like Milyukov openly attacked palace corruption.',
        discussion_prompt: 'Why did refusing Duma leaders like Rodzianko a share in government make total collapse far more likely in 1917?',
      },
      {
        letter: 'B',
        title: 'Secret Petrograd Okhrana Police Report on Bread Queues (October 1916)',
        type: 'Secret Police Report',
        quote:
          '“Food prices have risen catastrophically. Mothers spend entire nights shivering outside empty bakeries for a single loaf of black bread. Patience is exhausted: workers whisper openly in queues that nothing will improve while this government rules from Mogilev.”',
        provenance: 'Confidential report from the Petrograd Okhrana (Tsarist secret police) to the Interior Ministry, October 1916.',
        question_badge: 'Reliability & Provenance',
        question: 'Why is this secret police report especially valuable evidence of growing opposition in Petrograd?',
        model_answer:
          'Because the Okhrana wrote confidentially to warn the Interior Ministry of real unrest rather than to publish propaganda, its warning about shivering bread queues and worker anger against Mogilev is highly reliable. It also shows that loyal state agents clearly foresaw collapse four months before revolution struck.',
        context: 'Inflation hit 300% by early 1917 while railway priorities left Petrograd bakeries short of flour.',
        discussion_prompt: 'If the Tsar’s own secret police saw explosion coming in 1916, why did Nicholas II ignore them?',
      },
      {
        letter: 'C',
        title: '“The Russian Ruling House” — Satirical Caricature of Rasputin, Nicholas II & Alexandra (1916)',
        type: 'Political Caricature',
        image: '/images/russia_soviet_union/l01_src_b_rasputin_cartoon.jpg',
        image_alt: 'Anti-monarchy 1916 caricature showing a giant looming Rasputin cradling miniature puppet figures of Tsar Nicholas II and Tsarina Alexandra in his hands',
        caption: 'Underground 1916 Russian postcard satire titled “The Russian Ruling House” (Public Domain).',
        provenance: 'Widely circulated Russian underground postcard caricature published in 1916.',
        question_badge: 'Author’s Purpose',
        question: 'How does the artist use size and posture to attack the Romanov monarchy in this 1916 caricature?',
        model_answer:
          'The artist makes Rasputin tower ominously above the crown while shrinking Tsar Nicholas II and Tsarina Alexandra into helpless tiny puppets cradled in his huge hands. Its purpose was to mock royal authority by showing a discredited mystic controlling Russia’s rulers.',
        context: 'Rasputin gained influence over Alexandra by easing Tsarevich Alexei’s bleeding episodes, fuelling rumours of treason inside wartime Petrograd.',
        discussion_prompt: 'Why did rumours about Rasputin hurt the Tsar’s reputation more severely than any single military defeat?',
      },
      {
        letter: 'D',
        title: 'Letter from Tsarina Alexandra to Tsar Nicholas II at Mogilev (December 1916)',
        type: 'Private Royal Letter',
        quote:
          '“Be Peter the Great, Ivan the Terrible, Emperor Paul — crush them all under you. Never give way to that rotten Duma! Our Friend Grigori begged me to tell you to hold firm as Autocrat and dismiss ministers who dare disobey.”',
        provenance: 'Private correspondence written by Empress Alexandra Feodorovna to Tsar Nicholas II, 14 December 1916.',
        question_badge: 'Cross-Referencing',
        question: 'How does Alexandra’s private letter support the claim that the Tsar resisted political reform?',
        model_answer:
          'Written two days before Rasputin’s murder, Alexandra’s private letter explicitly urges Nicholas II to behave like “Ivan the Terrible” and crush the Duma. It corroborates parliamentary complaints that Rasputin (“Our Friend Grigori”) encouraged royal stubbornness and prevented compromise with moderate reformers.',
        context: 'By December 1916, even royalist princes felt forced to murder Rasputin because Nicholas refused to remove him or appoint Duma ministers.',
        discussion_prompt: 'Could Nicholas II have saved his throne in December 1916 by granting a responsible Duma cabinet?',
      },
      {
        letter: 'E',
        title: 'From an Infantryman’s Unsent Trench Letter, Russian South-Western Front (January 1917)',
        type: 'Soldier’s Diary / Letter',
        quote:
          '“We sit knee-deep in freezing mud with two rifles for every five men while German guns hammer us day and night. Home letters say our wives have no horse left to plough and grain sits unbought because money buys nothing. Tell me: who are we dying for now?”',
        provenance: 'Intercepted Russian soldier’s letter confiscated by military censors on the South-Western Front, January 1917.',
        question_badge: 'Source Inference',
        question: 'Give two things you can infer from this letter about conditions facing ordinary Russian soldiers and peasants in January 1917.',
        model_answer:
          'First, front-line troops suffered extreme equipment shortages and exhaustion, sharing two rifles among five soldiers under heavy German bombardment. Second, rural conscription and worthless currency had devastated soldiers’ home villages, leaving wives without plough horses and destroying faith in continuing the war.',
        context: 'By early 1917 over two million Russian soldiers had deserted or surrendered, turning peasant armies into a revolutionary powder keg.',
        discussion_prompt: 'Why was losing the loyalty of peasant-soldiers so much more dangerous than worker strikes alone?',
      },
    ],
    vocab: [
      { term: 'Autocracy', definition: 'A system of government in which one absolute monarch (the Tsar) holds unlimited personal power without legal limits.' },
      { term: 'Commander-in-Chief', definition: 'Supreme military leader of all armed forces; Tsar Nicholas II assumed this title at Mogilev in August 1915.' },
      { term: 'State Duma', definition: 'The elected national Russian parliament created after the 1905 Revolution, whose powers the Tsar heavily restricted.' },
      { term: 'Inflation', definition: 'A rapid rise in food and fuel prices that slashed the real value of printed paper roubles by 1917.' },
      { term: 'Rasputin', definition: 'A controversial Siberian mystic trusted by Tsarina Alexandra for easing her son’s haemophilia, widely hated for influencing ministerial appointments.' },
      { term: 'Mogilev', definition: 'The railway town in western Russia where Tsar Nicholas II relocated to act as military Commander-in-Chief from 1915.' },
    ],
    quiz: [
      { stage: 1, q: 'Which two 1914 battles inflicted early catastrophic defeats on Russian forces?', options: ['Tannenberg & Masurian Lakes', 'Kursk & Stalingrad', 'Borodino & Waterloo', 'Tsaritsyn & Kronstadt'], a: 0, explanation: 'German armies crushed Russian forces at Tannenberg and the Masurian Lakes in August–September 1914.' },
      { stage: 1, q: 'Roughly how many Russian soldiers were killed, wounded, or captured by late 1916?', options: ['500,000', 'Over 5 million', '800,000', '12 million'], a: 1, explanation: 'Russia had lost over 5 million men dead, wounded, or captured by December 1916.' },
      { stage: 1, q: 'What vital front-line equipment did Russian infantry often share in 1915–16?', options: ['Tanks and radios', 'Rifles, boots, and shells', 'Gas masks and bicycles', 'Steel helmets and binoculars'], a: 1, explanation: 'Industry and railways failed to supply enough rifles, boots, and artillery shells.' },
      { stage: 1, q: 'Which 1916 Russian offensive brought brief gains before fresh setbacks broke morale?', options: ['Kerensky Offensive', 'Brusilov Offensive', 'Kornilov March', 'Red Offensive'], a: 1, explanation: 'General Brusilov’s summer 1916 offensive achieved initial success before exhausting Russian reserves.' },
      { stage: 2, q: 'Approximately how many peasant men were conscripted into the army during WWI?', options: ['1.5 million', '15 million', '3 million', '40 million'], a: 1, explanation: 'Conscripting 15 million peasant men deprived villages of essential farm labour.' },
      { stage: 2, q: 'Besides young men, what vital farm asset did the army seize from villages?', options: ['Tractors', 'Over two million horses', 'Windmills', 'Combine harvesters'], a: 1, explanation: 'Over two million farm horses were requisitioned for army transport and cavalry.' },
      { stage: 2, q: 'Why did many peasants hoard grain instead of selling it in 1916?', options: ['The Tsar banned bread sales', 'Worthless paper roubles and trebled prices', 'German armies burned all barns', 'Harvests doubled across Siberia'], a: 1, explanation: 'Printing money caused prices to treble, leaving peasants unwilling to trade food for worthless paper notes.' },
      { stage: 2, q: 'What fraction of the Russian Empire’s population lived in rural villages?', options: ['One fifth', 'About half', 'Four fifths', 'One third'], a: 2, explanation: 'Around 80% (four-fifths) of the Empire’s population were rural peasants.' },
      { stage: 3, q: 'By how much did living prices jump in Russian towns between 1914 and early 1917?', options: ['30%', '300%', '50%', '1,000%'], a: 1, explanation: 'Living costs soared by around 300% while wages trailed badly behind.' },
      { stage: 3, q: 'Why did food and coal rot inside sidings instead of reaching Petrograd bakeries?', options: ['All river barges sank', 'Army priority clogged single-track railways', 'Rail workers went on permanent holiday', 'Grain ships were sunk in the Baltic'], a: 1, explanation: 'Army priority clogged limited single-track rail capacity, halving Petrograd deliveries.' },
      { stage: 3, q: 'How many Petrograd workers walked out on strike in January 1917?', options: ['12,000', '145,000', '2,000', '900,000'], a: 1, explanation: 'Severe food and fuel hardship sparked strikes involving 145,000 Petrograd workers in January 1917.' },
      { stage: 3, q: 'In what freezing condition did city women queue outside bakeries by early 1917?', options: ['Summer heatwaves', 'Minus twenty degrees Celsius', 'Dry autumn winds', 'Spring floods'], a: 1, explanation: 'Citizens queued from pre-dawn hours in bitter minus twenty degree winter cold.' },
      { stage: 4, q: 'In what month and year did Tsar Nicholas II take command as Commander-in-Chief?', options: ['August 1914', 'August 1915', 'February 1917', 'October 1917'], a: 1, explanation: 'Nicholas II replaced Grand Duke Nikolai in August 1915 at Mogilev headquarters.' },
      { stage: 4, q: 'Which railway town served as Imperial Army headquarters while the Tsar was away?', options: ['Kronstadt', 'Mogilev', 'Ekaterinburg', 'Magnitogorsk'], a: 1, explanation: 'Nicholas II stayed hundreds of miles away at Stavka headquarters in Mogilev.' },
      { stage: 4, q: 'Which senior general did Tsar Nicholas II dismiss when taking supreme command in August 1915?', options: ['General Brusilov', 'Grand Duke Nikolai', 'General Kornilov', 'General Ruzsky'], a: 1, explanation: 'Against unanimous cabinet advice, Nicholas II dismissed Grand Duke Nikolai and took personal command.' },
      { stage: 4, q: 'Why was assuming personal command disastrous for Nicholas II politically?', options: ['Casualty lists and retreats damaged Nicholas directly', 'The Duma arrested him in Mogilev', 'Germany invaded Moscow immediately', 'He handed command to Lenin'], a: 0, explanation: 'Taking personal command meant every casualty list and retreat damaged the Tsar directly.' },
      { stage: 5, q: 'Which royal illness caused Tsarina Alexandra to depend on Rasputin?', options: ['Tuberculosis', 'Haemophilia in Tsarevich Alexei', 'Cholera', 'Typhus'], a: 1, explanation: 'Rasputin appeared able to calm young Alexei’s life-threatening haemophilia bleeding episodes.' },
      { stage: 5, q: 'Why did Tsarina Alexandra attract suspicion during the war against Germany?', options: ['German-born background while Russians died fighting Germany', 'She joined the Bolsheviks', 'She lived in Siberia', 'She led strikes in Moscow'], a: 0, explanation: 'Wartime rumours targeted German-born Alexandra and Rasputin while Russian soldiers died fighting Germany.' },
      { stage: 5, q: 'Who assassinated Rasputin in December 1916?', options: ['Bolshevik Red Guards', 'Prince Felix Yusupov and loyal aristocrats', 'Petrograd factory women', 'The British Embassy'], a: 1, explanation: 'Monarchist aristocrats led by Prince Yusupov killed Rasputin to try to rescue the dynasty’s reputation.' },
      { stage: 5, q: 'What political reform did Tsar Nicholas II stubbornly reject in late 1916 despite Duma calls?', options: ['A responsible parliament', 'Entering the First World War', 'Crowning Rasputin', 'Moving the capital to Vladivostok'], a: 0, explanation: 'Nicholas rejected State Duma calls for a responsible parliament and stubbornly defended complete autocracy.' },
    ],
    exam_practice: {
      q1_inference: {
        question: 'Give two things you can infer from Source E (the soldier’s letter of January 1917) about the impact of the First World War on Russia.',
        source_letter: 'E',
        tier_l1: 'The source shows soldiers were cold and short of weapons, and people at home were struggling too.',
        tier_l2:
          '<p>First, I can infer that Russian front-line armies suffered severe shortages and low morale, shown by the quote “two rifles for every five men while German guns hammer us”.</p><p>Second, I can infer that rural villages were collapsing economically under war strain, supported by “our wives have no horse left to plough and grain sits unbought because money buys nothing.”</p>',
      },
      q2_explain: {
        question: 'Explain why opposition to the Tsar grew in early 1917.',
        stimulus: ['The Tsar’s decision to become commander-in-chief', 'Economic shortages'],
        tier_l1: 'Opposition grew because Russia was losing the war and the Tsar went to run the army while people starved in Petrograd.',
        tier_l2:
          '<p>One reason opposition grew was Nicholas II’s decision to become commander-in-chief in 1915, which meant he took direct blame for military defeats. Another reason was severe economic shortages in towns.</p>',
        tier_l4:
          '<p>First, Nicholas II’s decision in August 1915 to appoint himself <strong>commander-in-chief</strong> at Mogilev destroyed the monarchy’s political insulation. Previously, ministers and generals absorbed public anger over defeats at Tannenberg and Masurian Lakes. Now, over five million casualties and mass desertions damaged the Tsar personally while leaving Petrograd government rudderless.</p><p>Second, crippling wartime <strong>economic shortages</strong> united town workers and peasants in anger. Conscripting 15 million peasant men and two million farm horses cut harvests, while 300% price inflation made paper roubles worthless, encouraging villages to hoard grain. In cities like Petrograd, frozen single-track railways halved coal and flour deliveries, triggering pre-dawn bread queues in minus twenty degrees and 145,000 strikes in January 1917.</p><p>Finally, from beyond the stimulus bullets, political scandals around German-born <strong>Tsarina Alexandra</strong> and <strong>Rasputin</strong> alienated Russia’s ruling elite. Rapid ministerial leapfrog—four Prime Ministers in sixteen months—convinced even loyal Duma deputies and aristocrats that the autocracy was corrupt and unfit to govern.</p>',
      },
    },
    four_corners: [
      { corner: 'Agree Strongly', statement: 'Nicholas II taking personal command at Mogilev was the decisive mistake that doomed Tsarism.' },
      { corner: 'Agree', statement: 'Winter bread and fuel shortages did more than frontline defeats to spark street revolt in Petrograd.' },
      { corner: 'Disagree', statement: 'Rasputin and Tsarina Alexandra destroyed elite support faster than rural grain hoarding.' },
      { corner: 'Disagree Strongly', statement: 'Russia was already bound for revolution regardless of whether the Tsar stayed in Petrograd or went to the front.' },
    ],
    standoff: {
      title: 'Why Did Tsarism Lose Legitimacy Before February 1917?',
      side_a: { label: 'Military & Personal Blame (Mogilev)', points: ['5m+ casualties & rifle/shell shortages', 'Tsar takes personal blame from Aug 1915', 'Alexandra & Rasputin destroy elite trust'] },
      side_b: { label: 'Economic & Home Front Breakdown', points: ['15m peasants conscripted & 300% inflation', 'Grain hoarding & frozen single-track rails', '145,000 Petrograd strikes in Jan 1917'] },
    },
  },

  // ===========================================================================
  // LESSON 2: KT 1.2 — The February Revolution, 1917
  // ===========================================================================
  {
    num: 2,
    ktNum: 1,
    id: 'russia_l2',
    prefix: 'KT 1.2',
    title: 'The February Revolution, 1917',
    enquiry: 'How did eight days of street protests topple three centuries of Romanov rule?',
    thematic_strand: 'war_revolution_politics',
    datesBadge: '23 FEB–3 MAR 1917',
    topicLabel: '1.2 February Revolution',
    specification_anchor: 'KT1.2 • Immediate reasons for the February Revolution: events in Petrograd in February 1917 (including strikes and the mutiny in the army); the Tsar’s absence and abdication.',
    banner_image: '/images/russia_soviet_union/l01_b2_womens_day_petrograd.jpg',
    banner_caption: 'Women textile workers and supporting crowds marching through Petrograd during International Women’s Day, February 1917 (Public Domain).',
    learning_objective: 'Trace the eight-day escalation in Petrograd from Putilov lockouts and Women’s Day marches to the garrison mutiny and Nicholas II’s abdication.',
    vocab_cloze_text:
      'After the massive [Putilov] engineering works locked out 30,000 employees, female textile workers marched on [International Women’s Day] demanding bread and peace. When Tsar Nicholas II ordered troops to crush protests, soldiers in the [Petrograd Garrison] refused to shoot and began a [Mutiny] against their officers. Stranded aboard his railway train near [Pskov], the Tsar signed his [Abdication] on 2 March 1917.',
    bridges: [
      '18–23 Feb: Putilov lockouts & Women’s Day bread marches fuse',
      '24–25 Feb: 200,000 strikers shut Petrograd factories & trams',
      '26–27 Feb: Bloodshed turns Pavlovsky & Volynsky regiments mutinous',
      '27–28 Feb: Duma Committee & Petrograd Soviet fill Tauride Palace',
      '2 Mar 1917: Pskov rail halt forces Tsar’s abdication',
    ],
    do_now: [
      {
        q: 'Last Lesson (KT 1.1): Where did Tsar Nicholas II reside as Commander-in-Chief from August 1915, leaving Petrograd’s government weakened?',
        a: 'Mogilev (Stavka Imperial Army Headquarters).',
      },
      {
        q: 'Last Lesson (KT 1.1): Why did 300% inflation lead Russian peasants to hoard their grain instead of feeding northern cities?',
        a: 'Printed paper roubles lost buying power, so peasants refused to trade real harvests for worthless paper currency.',
      },
      {
        q: 'Pre-Course Context (1905–14): Which earlier 1905 protest outside the Winter Palace turned crowds against Nicholas II when Imperial troops fired on unarmed marchers?',
        a: 'Bloody Sunday (January 1905).',
      },
    ],
    stages: [
      {
        stage: 1,
        date: '18–23 FEB 1917',
        title: 'Putilov Strikes and International Women’s Day',
        tag: '🥖 BREAD QUEUES IGNITE',
        actor: 'Petrograd Female Textile Workers & Putilov Engineers',
        trigger: 'Bread rationing rumours plus a lockout of 30,000 Putilov steelworkers on 22 February.',
        desc: 'events in Petrograd • February 1917 • strikes',
        connective: 'brought tens of thousands of angry hungry citizens into Nevsky Prospekt simultaneously.',
        question: 'How did immediate strikes ignite the February Revolution in Petrograd?',
        level_4:
          'When Petrograd’s giant Putilov steelworks locked out 30,000 workers and authorities announced bread rationing, International Women’s Day marches on 23 February united women and factory strikers demanding bread, peace, and an end to Tsarism.',
        image: '/images/russia_soviet_union/cover_kt1_1917_revolution.jpg',
        image_alt: 'Armed soldiers and factory workers gathered beside winter street barricades in Petrograd during the early 1917 strike wave',
        caption: 'Petrograd street barricades in early 1917 as Putilov engineering lockouts and bread queues turned strikes into revolution (Public Domain).',
        vss_stat: '23 Feb: 90,000 Workers Strike in Petrograd',
        vss_html:
          'Immediate <strong>events in Petrograd in February 1917</strong> began when Putilov <strong>strikes</strong> merged with women textile marchers demanding bread and an end to war.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Bitterly cold winter snow gripped <strong>Petrograd in February 1917</strong>, freezing locomotives and starving city bakeries of flour. On 18 February, workers at the giant Putilov steelworks demanded higher wages; management locked out 30,000 employees on 22 February, pouring angry skilled craftsmen onto snowbound streets.',
          '<span class="para-ref">[1.2]</span> Next morning, 23 February (8 March in western calendars), city officials announced strict bread rationing. Furious women textile workers celebrating <strong>International Women’s Day</strong> marched out from the Vyborg district urging metalworkers to join them. By dusk, nearly 90,000 men and women marched toward the city centre chanting “Bread! Down with the war!”',
        ],
      },
      {
        stage: 2,
        date: '24–25 FEB 1917',
        title: 'General Strike Paralyses the Capital',
        tag: '🚩 200,000 WORKERS MARCH',
        actor: 'Petrograd Strikers & Red Banners',
        trigger: 'Across 24 and 25 February 1917, over 200,000 workers joined a general strike as trams froze and Cossack horsemen hesitated.',
        desc: 'general strike • Cossacks waver • Nevsky Prospekt',
        connective: 'Middle-class citizens crossed frozen Neva bridges while Tsar Nicholas II brushed off warnings as street hooliganism.',
        question: 'Why did street protests grow unstoppable on 24–25 February 1917?',
        level_4:
          'On 24 and 25 February 1917, over 200,000 strikers shut trams and newspapers in a general strike, middle-class citizens marched across Neva bridges, and Cossack horsemen exchanged winks instead of charging protesters.',
        image: '/images/russia_soviet_union/unit_cover_russia_wide.jpg',
        image_alt: 'Crowds of Petrograd workers, women, and children marching in deep snow beneath tall revolutionary protest banners',
        caption: 'Snowy Petrograd street procession carrying banners calling for liberty and end to rule by capitalists and enemies (Public Domain).',
        vss_stat: '200,000 Strikers & Hesitant Cossacks',
        vss_html:
          'Over 200,000 strikers closed Petrograd factories by 25 February while even fearsome Cossack horsemen hesitated to disperse angry crowds.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Across 24 and 25 February 1917, protests grew into a near-total <strong>general strike</strong> of over 200,000 workers. Trams froze mid-street, newspapers stopped printing, and red banners demanded "Down with the Tsar!". Even middle-class students and clerks marched across frozen Neva bridges past police cordons.',
          '<span class="para-ref">[2.2]</span> Crucially, traditional Tsarist policing began faltering. Cossack horsemen—normally feared for brutal whip charges—merely rode slowly past protesters and exchanged friendly winks. Yet 400 miles south at Mogilev, <strong>Tsar Nicholas II</strong> brushed off emergency warnings as street hooliganism.',
        ],
      },
      {
        stage: 3,
        date: '26–27 FEB 1917',
        title: 'Fatal Orders and the Garrison Mutiny',
        tag: '🔫 SOLDIERS TURN ON OFFICERS',
        actor: 'Pavlovsky & Volynsky Regiments of the Petrograd Garrison',
        trigger: 'Tsar ordered General Khabalov to suppress unrest by rifle fire; troops killed 40 on 26 Feb.',
        desc: 'mutiny in the army • Petrograd Garrison • arsenals',
        connective: 'stripped Nicholas II of all loyal armed force inside his own capital.',
        question: 'Why did the mutiny in the Petrograd Garrison decide the February Revolution?',
        level_4:
          'After troops reluctantly shot 40 unarmed demonstrators on 26 February, the Pavlovsky and Volynsky regiments refused further orders, shot their officers, armed workers, and joined the revolt across the city.',
        image: '/images/russia_soviet_union/l01_scene_strikes_pitylov.jpg',
        image_alt: 'Barricades of wooden crates and captured artillery cannons manned by revolutionary soldiers along snowy Liteiny Prospekt in Petrograd',
        caption: 'Armed revolutionary soldiers with captured field guns and crate barricades controlling Liteiny Prospekt, Petrograd, February 1917 (Public Domain).',
        vss_stat: '170,000 Garrison Troops Revolt (27 Feb)',
        vss_html:
          'Following the Tsar’s order to fire, the <strong>mutiny in the army</strong> saw Petrograd soldiers shoot officers, hand out 40,000 rifles, and seize the arsenal.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> On Saturday night, 25 February, Nicholas II telegraphed Petrograd commander General Khabalov ordering him to crush disorder by rifle fire the next day. On Sunday 26 February, training detachments opened fire along Nevsky Prospekt, killing roughly forty unarmed demonstrators and turning shock into cold fury.',
          '<span class="para-ref">[3.2]</span> That night brought the decisive <strong>mutiny in the army</strong> inside the Petrograd Garrison. Sergeants in the Volynsky Regiment refused to shoot civilians; next morning they shot their officer and rallied other barracks. Within hours, 66,000—soon 170,000—mutinied and opened the Peter and Paul Fortress arsenals to workers.',
        ],
      },
      {
        stage: 4,
        date: '27–28 FEB 1917',
        title: 'The Tsar’s Absence and Twin Centres of Power',
        tag: '🏛️ TAURIDE PALACE SPLIT',
        actor: 'State Duma Committee & Petrograd Soviet',
        trigger: 'Nicholas dissolved the Duma by telegraph while stranded away from Petrograd.',
        desc: 'Tsar’s absence • Tauride Palace • power vacuum',
        connective: 'forced Duma liberals and socialist councils to seize authority before Nicholas could return.',
        question: 'How did the Tsar’s absence help new authorities take over on 27 February?',
        level_4:
          'Absent at Mogilev and cut off by striking railway workers, Nicholas II could not direct loyal troops, allowing defiant Duma deputies and elected worker-soldier Soviets to take control of Petrograd’s Tauride Palace.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Crisis Timeline',
          title: 'The Tsar’s Absence vs Rival Authorities (27 Feb–1 Mar)',
          caption: 'See why physical isolation at Mogilev left Nicholas II helpless as Petrograd formed new bodies.',
          steps: [
            {
              kicker: 'Mogilev Blindspot',
              heading: 'Dissolving the Duma from 400 Miles Away',
              body: 'Out of touch with street reality, Nicholas ordered the State Duma suspended by telegraph. Instead of obeying, twelve Duma deputies stayed inside the Tauride Palace and formed a Provisional Committee to restore order.',
            },
            {
              kicker: 'Left Wing Surge',
              heading: 'Petrograd Soviet Reborn in Another Wing',
              body: 'Inside another wing of the very same Tauride Palace, socialist organisers, striking workers, and mutinied soldiers formed the Petrograd Soviet of Workers’ and Soldiers’ Deputies—claiming loyalty from streets and barracks.',
            },
            {
              kicker: 'Railway Blockade',
              heading: 'Imperial Train Trapped Short of Petrograd',
              body: 'Realising the danger too late on 28 February, Nicholas boarded his royal blue train for Petrograd. Mutinous railwaymen switched tracks repeatedly, halting the emperor completely outside Pskov.',
            },
          ],
        },
        vss_stat: '400 Miles Away • Train Blocked by Railmen',
        vss_html:
          'During the <strong>Tsar’s absence</strong> at Mogilev, rebel Duma deputies and the new Petrograd Soviet filled the Tauride Palace while railmen stranded his train.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Throughout those crucial five days, the <strong>Tsar’s absence</strong> at Mogilev proved fatal to the monarchy. Relying on optimistic palace wires, Nicholas ordered the <strong>State Duma</strong> dissolved on 26 February. Twelve prominent deputies refused to go home, staying inside Petrograd’s Tauride Palace to form a temporary executive committee.',
          '<span class="para-ref">[4.2]</span> Simultaneously, factory workers and mutinous soldiers packed another wing of the same Tauride Palace, electing delegates to the revived <strong>Petrograd Soviet</strong>. Realising too late on 28 February that Khabalov’s command had collapsed, Nicholas boarded his imperial train toward Petrograd—only for loyal-turned-rebel railway workers to trap him 150 miles short.',
        ],
      },
      {
        stage: 5,
        date: '2–3 MAR 1917',
        title: 'Abdication at Pskov and End of the Romanovs',
        tag: '👑 304 YEARS ENDED',
        actor: 'Tsar Nicholas II, Army Generals & Duma Envoys',
        trigger: 'Front-line commanders advised abdication; Grand Duke Mikhail refused the crown.',
        desc: 'abdication • Pskov railway carriage • Romanov dynasty',
        connective: 'ended three centuries of Romanov autocracy without a single battle to save the Tsar.',
        question: 'Why did Nicholas II sign his abdication at Pskov on 2 March 1917?',
        level_4:
          'Trapped inside his train at Pskov, Nicholas II signed his abdication on 2 March after senior army generals joined Duma envoys in warning that only stepping down could prevent wider military collapse; his brother Mikhail refused the throne next day.',
        image: '/images/russia_soviet_union/l01_b3_tsar_abdication_train.jpg',
        image_alt: 'Deposed Tsar Nicholas II and his daughter Maria standing beside a woodpile in the forest grounds of Tsarskoye Selo under armed guard in 1917',
        caption: 'Citizen Nikolai Romanov (former Tsar Nicholas II, background right) under armed guard at Tsarskoye Selo following his March 1917 abdication (Public Domain).',
        vss_stat: '2 Mar 1917: Romanov Dynasty Ended After 304 Years',
        vss_html:
          'Stranded at Pskov and urged by his own generals, Nicholas II signed his <strong>abdication</strong> on 2 March 1917—ending 304 years of Romanov rule quietly.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Shunted into a railway siding at <strong>Pskov</strong> on 1 March, Nicholas met General Ruzsky and read telegrams from all senior front-line commanders. To his quiet shock, every leading general agreed with visiting Duma envoys Guchkov and Shulgin: the army could no longer fight unless Nicholas gave up the crown.',
          '<span class="para-ref">[5.2]</span> On 2 March 1917, inside his green-draped train carriage, Nicholas signed his <strong>abdication</strong>, passing the throne to his brother Grand Duke Mikhail rather than his fragile son Alexei. When Mikhail refused the crown next day without an elected assembly’s consent, three centuries of Romanov rule ended overnight.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Mutinous Petrograd Garrison Detachment in a Requisitioned Car (March 1917)',
        type: 'Archival Photograph',
        image: '/images/russia_soviet_union/l02_src_a_order_no1_soldiers.jpg',
        image_alt: 'Soldiers of the Petrograd garrison wearing fur papakha hats and armed with rifles surrounding an open commandeered motor car outside a public building in March 1917',
        caption: 'Armed Petrograd soldiers and commandeered car patrolling the city during the February/March Revolution (Public Domain).',
        provenance: 'Russian archival photograph, Petrograd, February/March 1917 (Published in contemporary chronicle of the 1917 Revolution).',
        question_badge: 'Source Inference',
        question: 'What can you infer from this photograph about how power shifted on Petrograd streets during late February 1917?',
        model_answer:
          'You can infer that ordinary soldiers seized both armed force and city transport, shown by rifles carried openly around a commandeered motorcar outside public buildings. Their calm posture alongside crowds indicates organised garrison participation rather than isolated street looting.',
        context: 'On 27 February 1917, regiments such as the Volynsky and Preobrazhensky joined workers in capturing police stations, arsenals, and vehicles.',
        discussion_prompt: 'Why did commandeering motorcars and bridges matter tactically during a modern urban revolution?',
      },
      {
        letter: 'B',
        title: 'Account by Menshevik Witness Nikolai Sukhanov on International Women’s Day (23 February 1917)',
        type: 'Eyewitness Memoir',
        quote:
          '“Today was Women’s Day. Nobody—not one Socialist party leader—planned an uprising. Yet tens of thousands of women textile workers poured across the frozen Neva bridges demanding ‘Bread!’. Factory gates swung open everywhere to join them, and by evening I knew I was watching a true revolution begin spontaneously.”',
        provenance: 'From Nikolai Sukhanov, Notes on the Revolution (1922), recalling events he witnessed in Petrograd on 23 February 1917.',
        question_badge: 'Reliability & Provenance',
        question: 'How useful is Sukhanov’s account for understanding why the February Revolution began?',
        model_answer:
          'Sukhanov is highly useful because as an experienced socialist journalist living inside Petrograd, he honestly admits that no revolutionary party organised the 23 February uprising. However, published five years later in 1922, his memory may simplify how local Bolshevik and Socialist Revolutionary factory activists also agitated within those strikes.',
        context: 'Lenin was still exiled in Switzerland and Trotsky in New York when Petrograd women sparked the February strike wave.',
        discussion_prompt: 'If no major party leader planned 23 February, who truly made the February Revolution happen?',
      },
      {
        letter: 'C',
        title: 'Urgent Telegram from Duma President Mikhail Rodzianko to Tsar Nicholas II (26 February 1917)',
        type: 'Official State Telegram',
        quote:
          '“The situation is serious. The capital is in a state of anarchy. The government is paralysed; transport and food supply have broken down completely. Firing has broken out in the streets, and troops are shooting at one another. Any delay means death!”',
        provenance: 'Telegram sent by State Duma Chairman Mikhail Rodzianko to Tsar Nicholas II at Mogilev headquarters, evening of 26 February 1917.',
        question_badge: 'Author’s Purpose',
        question: 'Why did monarchist Duma Chairman Rodzianko send such dramatic language to the Tsar on 26 February 1917?',
        model_answer:
          'Rodzianko’s purpose was to frighten Nicholas II out of his complacency at Mogilev and persuade him immediately to appoint a trusted Duma cabinet before street mutinies destroyed the monarchy altogether. Being a loyal moderate monarchist rather than a socialist makes his alarm over “troops shooting at one another” especially credible.',
        context: 'Nicholas II famously remarked upon reading Rodzianko’s warning: “That fat man Rodzianko has written me some nonsense again, which I won’t even bother answering.”',
        discussion_prompt: 'What does the Tsar’s dismissal of Rodzianko’s warning reveal about the dangers of his absence at Mogilev?',
      },
      {
        letter: 'D',
        title: 'From Sergeant Timofei Kirpichnikov’s Recollection of the Volynsky Regiment Mutiny (27 February 1917)',
        type: 'Soldier’s Account',
        quote:
          '“On Sunday we obeyed orders and fired on our own people on Nevsky Prospekt; my men returned to barracks pale and sick at heart. By dawn we knew we could never shed workers’ blood again. When Captain Lashkevich ordered us out next morning, we raised our rifles against him instead and marched out calling the barracks to freedom.”',
        provenance: 'Recollection by Sergeant Timofei Kirpichnikov of the Volynsky Guards Training Detachment, published in Petrograd later in 1917.',
        question_badge: 'Cross-Referencing',
        question: 'How does Kirpichnikov’s account explain why Sunday’s shooting turned into Monday’s army mutiny?',
        model_answer:
          'Kirpichnikov explains that being ordered to shoot unarmed neighbours on Sunday left soldiers “pale and sick at heart,” destroying their obedience overnight. This matches eyewitness reports showing that garrison troops refused a second bloodbath, killed Captain Lashkevich, and spread mutiny from barracks to barracks on 27 February.',
        context: 'Kirpichnikov became celebrated across Petrograd as one of the first non-commissioned officers to swing the military balance against Tsarism.',
        discussion_prompt: 'Why did the Tsar’s order to open fire backfire in 1917 when soldiers had obeyed similar orders during Bloody Sunday in 1905?',
      },
      {
        letter: 'E',
        title: 'Official Instrument of Abdication Signed by Tsar Nicholas II at Pskov (2 March 1917)',
        type: 'State Decree',
        quote:
          '“In these decisive days in the life of Russia, We consider it a duty of conscience to ease the close union of Our people and the rallying of all national forces for the fastest victory, and in agreement with the State Duma We have judged it right to renounce the Throne of the Russian State.”',
        provenance: 'Text of Nicholas II’s Abdication Manifesto signed at 3:00 pm on 2 March 1917 (Old Style) inside the Imperial Train at Pskov.',
        question_badge: 'Author’s Purpose',
        question: 'Why does Nicholas II claim he stepped down to achieve “the fastest victory” rather than admitting defeat by revolutionaries?',
        model_answer:
          'Nicholas framed his abdication as a noble wartime sacrifice made “in agreement with the State Duma” to preserve his personal dignity and urge troops to keep fighting Germany. By mentioning duty rather than the Petrograd mutiny, he concealed how completely he had lost army and civilian loyalty.',
        context: 'Within 24 hours, Grand Duke Mikhail also refused the throne, leaving the Provisional Government in charge until an elected assembly could meet.',
        discussion_prompt: 'Was the February Revolution mainly won on the streets of Petrograd, or inside the generals’ railway carriage at Pskov?',
      },
    ],
    vocab: [
      { term: 'International Women’s Day', definition: 'Annual socialist women’s demonstration held on 23 February (8 March), which triggered mass strikes in Petrograd in 1917.' },
      { term: 'Putilov', definition: 'Petrograd’s largest steel and armaments factory, whose 30,000 locked-out workers joined February 1917 street protests.' },
      { term: 'Petrograd Garrison', definition: 'Roughly 170,000 soldiers stationed in Petrograd barracks, mostly peasant recruits reluctant to fire on civilians.' },
      { term: 'Mutiny', definition: 'Open rebellion by soldiers or sailors refusing officers’ orders, decisively carried out by the Volynsky Regiment on 27 February 1917.' },
      { term: 'Pskov', definition: 'The railway city 150 miles south-west of Petrograd where Nicholas II’s royal train was halted and he abdicated.' },
      { term: 'Abdication', definition: 'A monarch’s formal renunciation of the throne; Nicholas II signed his on 2 March 1917, ending 304 years of Romanov rule.' },
    ],
    quiz: [
      { stage: 1, q: 'Which giant Petrograd metalworks locked out 30,000 workers on 22 February 1917?', options: ['Baltic Shipyard', 'Putilov works', 'Magnitogorsk works', 'Vulkan factory'], a: 1, explanation: 'Workers at the Putilov engineering works were locked out on 22 February 1917, pouring angry strikers into the streets.' },
      { stage: 1, q: 'What event brought tens of thousands of women textile workers onto Petrograd streets on 23 February?', options: ['Tsar’s birthday parade', 'International Women’s Day', 'May Day holiday', 'Easter procession'], a: 1, explanation: 'International Women’s Day marches merged with bread-queue anger to trigger widespread strikes.' },
      { stage: 1, q: 'Roughly how many Petrograd workers were striking by the end of 23 February 1917?', options: ['5,000', '90,000', '500,000', '1,200'], a: 1, explanation: 'Nearly 90,000 women and men marched across the city demanding bread and an end to the war.' },
      { stage: 1, q: 'What immediate rumour helped drive housewives out onto Vyborg streets on 23 February?', options: ['Imminent bread rationing', 'German landing in Crimea', 'Abolition of money', 'Closure of churches'], a: 0, explanation: 'The announcement of strict bread rationing infuriated families already waiting hours in freezing queues.' },
      { stage: 2, q: 'How many workers joined Petrograd’s city-wide general strike by 25 February 1917?', options: ['40,000', 'Over 200,000', '15,000', '800,000'], a: 1, explanation: 'Over 200,000 workers halted factories, trams, and shops across the capital.' },
      { stage: 2, q: 'How did Cossack cavalry famously react to crowds on 24–25 February?', options: ['Charged with machine guns', 'Winked at marchers and refused to attack', 'Arrested Lenin immediately', 'Escorted Nicholas back to the palace'], a: 1, explanation: 'Cossack units held back, refusing to charge protesters and smiling at strikers.' },
      { stage: 2, q: 'What slogan began appearing on red banners across Nevsky Prospekt by 25 February?', options: ['Long Live the Tsar!', 'Down with the Tsar!', 'Vote Kerensky!', 'All Power to Kornilov!'], a: 1, explanation: 'Demonstrations quickly shifted from bread demands to political cries against Tsarism.' },
      { stage: 2, q: 'How did Nicholas II react at Mogilev to early street reports on 25 February?', options: ['Appointed Lenin minister', 'Brushed off warnings as street hooliganism', 'Returned by aeroplane', 'Surrendered to Germany'], a: 1, explanation: 'Isolated from Petrograd reality, the Tsar brushed off warnings as street hooliganism and ordered troops to fire.' },
      { stage: 3, q: 'Who did Nicholas II order to crush Petrograd protests by rifle fire on 26 February?', options: ['General Khabalov', 'General Trotsky', 'General Denikin', 'Felix Dzerzhinsky'], a: 0, explanation: 'General Khabalov commanded the Petrograd military district.' },
      { stage: 3, q: 'Which regiment sparked the full army mutiny on the morning of 27 February 1917?', options: ['Savage Division', 'Volynsky Regiment', 'Red Guards', 'Checka Squads'], a: 1, explanation: 'Sergeants in the Volynsky Regiment refused to fire on crowds again, killed their captain, and marched to rally other barracks.' },
      { stage: 3, q: 'Roughly how many garrison troops joined the Petrograd mutiny by 28 February?', options: ['1,500', '170,000', '8,000', '2 million'], a: 1, explanation: 'Initially 66,000 and swiftly 170,000 garrison troops joined the revolt, arming factory workers.' },
      { stage: 3, q: 'Where did mutinied soldiers and workers capture rifles and political prisoners on 27 February?', options: ['The Winter Palace', 'Peter and Paul Fortress', 'Smolny School', 'Finland Station'], a: 1, explanation: 'Rebels stormed police stations, arsenals, and the Peter and Paul Fortress.' },
      { stage: 4, q: 'Which palace became home to both the Duma Provisional Committee and the new Petrograd Soviet?', options: ['Kremlin Palace', 'Tauride Palace', 'Winter Palace', 'Tsarskoye Selo'], a: 1, explanation: 'Both the Duma Committee and the Petrograd Soviet met in rival wings of the Tauride Palace.' },
      { stage: 4, q: 'How did Nicholas II’s distance at Mogilev weaken his response on 26–27 February?', options: ['Relying on optimistic wires, he ordered the Duma dissolved', 'He spoke only German', 'He hid inside Kronstadt base', 'He fought at Verdun'], a: 0, explanation: 'Relying on optimistic palace wires at Mogilev, Nicholas ordered the Duma dissolved, sparking open defiance.' },
      { stage: 4, q: 'Why did Nicholas II fail to reach Petrograd by train on 28 February 1917?', options: ['Bridge collapse over the Volga', 'Rebel railway workers trapped him 150 miles short', 'German bombers hit Moscow', 'Rasputin halted the engine'], a: 1, explanation: 'Rebellious railway workers blocked his tracks, trapping his imperial train 150 miles short of the capital.' },
      { stage: 4, q: 'Which body claimed popular authority from factories and mutinied soldiers on 27 February?', options: ['The Petrograd Soviet', 'The Politburo', 'The Supreme Council of Cossacks', 'The Gosplan Board'], a: 0, explanation: 'Elected worker and soldier representatives formed the Petrograd Soviet inside the Tauride Palace.' },
      { stage: 5, q: 'At which town did Nicholas II sign his abdication on 2 March 1917?', options: ['Mogilev', 'Pskov', 'Tsaritsyn', 'Kiev'], a: 1, explanation: 'Trapped in his royal carriage at Pskov, Nicholas signed his abdication manifesto.' },
      { stage: 5, q: 'Who persuaded Nicholas II that stepping down was unavoidable?', options: ['Lenin and Trotsky', 'His own senior army generals alongside Duma envoys', 'British diplomats', 'Women textile strikers directly'], a: 1, explanation: 'Telegrams from Russia’s front-line generals unanimously backed Duma envoys urging abdication.' },
      { stage: 5, q: 'To whom did Nicholas II pass the throne on 2 March 1917 rather than his fragile son Alexei?', options: ['Alexander Kerensky', 'His brother Grand Duke Mikhail', 'Vladimir Lenin', 'General Ruzsky'], a: 1, explanation: 'Nicholas passed the crown to his brother Grand Duke Mikhail instead of his fragile son Alexei.' },
      { stage: 5, q: 'What ended when Grand Duke Mikhail refused the throne on 3 March 1917?', options: ['The First World War', 'Three centuries of Romanov rule', 'The Provisional Government', 'All strikes across Russia'], a: 1, explanation: 'Mikhail refused to rule without an elected assembly’s consent, ending three centuries of Romanov rule.' },
    ],
    exam_practice: {
      q1_inference: {
        question: 'Give two things you can infer from Source C (Rodzianko’s telegram) about the situation in Petrograd on 26 February 1917.',
        source_letter: 'C',
        tier_l1: 'The source shows the city was chaotic and soldiers were firing.',
        tier_l2:
          '<p>First, I can infer that public order and essential urban services had collapsed, shown by the words “government is paralysed; transport and food supply have broken down completely”.</p><p>Second, I can infer that armed loyalty inside the capital was disintegrating dangerously, backed by the warning “troops are shooting at one another”.</p>',
      },
      q2_explain: {
        question: 'Explain why Tsar Nicholas II abdicated in March 1917.',
        stimulus: ['The mutiny in the Petrograd Garrison', 'The Tsar’s absence from Petrograd'],
        tier_l1: 'The Tsar abdicated because soldiers in Petrograd rebelled and stopped his train while he was away from the city.',
        tier_l2:
          '<p>One reason Nicholas II abdicated was the Petrograd Garrison mutiny, where troops refused orders to shoot strikers. Another reason was the Tsar’s absence at Mogilev headquarters, which stopped him returning safely.</p>',
        tier_l4:
          '<p>First, the <strong>mutiny in the Petrograd Garrison</strong> on 27 February 1917 destroyed Nicholas II’s coercive control of his capital. Following the shooting of roughly forty civilians on Sunday 26 February, sergeants of the Volynsky Regiment killed their captain and led up to 170,000 troops in revolt, seizing arsenals and arming factory strikers so no loyal force remained in Petrograd.</p><p>Second, the <strong>Tsar’s absence</strong> 400 miles away at Mogilev left the government paralysed at its decisive hour. Nicholas misread Duma Chairman Rodzianko’s warnings, ordered the State Duma dissolved from afar, and then found rebellious railway workers diverting his royal train to Pskov before he could rally loyal reinforcements.</p><p>Third, beyond the stimulus points, Nicholas lost the support of both Russia’s elected politicians and his own military high command. At Pskov on 2 March 1917, senior front-line generals telegraphed unanimous support for Duma envoys demanding abdication, leaving the Tsar isolated and forcing him to surrender 304 years of Romanov power.</p>',
      },
    },
    four_corners: [
      { corner: 'Agree Strongly', statement: 'Without the garrison mutiny on 27 February, the strikes would have been crushed like 1905.' },
      { corner: 'Agree', statement: 'Women textile marchers on 23 February lit the spark that united workers and soldiers.' },
      { corner: 'Disagree', statement: 'Front-line army generals forcing abdication at Pskov mattered more than Petrograd crowds.' },
      { corner: 'Disagree Strongly', statement: 'Bolshevik organisers orchestrated the entire February Revolution from start to finish.' },
    ],
    standoff: {
      title: 'What Delivered the Fatal Blow on 27 Feb–2 Mar 1917?',
      side_a: { label: 'Street Revolution & Mutiny', points: ['International Women’s Day bread marches', '200,000 strikers shut Petrograd', '170,000 garrison troops arm workers'] },
      side_b: { label: 'Elite Abandonment & Isolation', points: ['Tsar stranded 400 miles from capital', 'Duma deputies defy dissolution order', 'Front generals advise abdication at Pskov'] },
    },
  },

  // ===========================================================================
  // LESSON 3: KT 1.3 — The Provisional Government, Dual Control & Kornilov Revolt
  // ===========================================================================
  {
    num: 3,
    ktNum: 1,
    id: 'russia_l3',
    prefix: 'KT 1.3',
    title: 'The Provisional Government, Dual Control & Kornilov',
    enquiry: 'Why did the Provisional Government fail to keep control between March and September 1917?',
    thematic_strand: 'war_revolution_politics',
    datesBadge: 'MAR–SEP 1917',
    topicLabel: '1.3 Provisional Govt & Kornilov',
    specification_anchor: 'KT1.3 • Establishment of the Provisional Government and the problems it faced (including Dual Control and Soviet Order Number 1); Kerensky; weaknesses and failures; significance of the Kornilov Revolt.',
    banner_image: '/images/russia_soviet_union/l02_b1_provisional_govt_cabinet.jpg',
    banner_caption: 'Ministers of the Provisional Government led by Alexander Kerensky, which struggled to govern Russia alongside the Petrograd Soviet in 1917 (Public Domain).',
    learning_objective: 'Evaluate how Dual Control, Soviet Order Number 1, the decision to continue WWI, and the Kornilov Revolt destroyed the Provisional Government’s authority.',
    vocab_cloze_text:
      'Following the Tsar’s abdication, unelected Duma leaders formed the temporary [Provisional Government], yet shared power with the workers’ and soldiers’ council under [Dual Control]. Crucially, [Soviet Order Number 1] instructed troops to obey government orders only if the Petrograd Soviet approved them. Minister [Alexander Kerensky] ruined government popularity with his disastrous [June Offensive], and when General Kornilov launched the [Kornilov Revolt] in August, Kerensky armed Bolshevik Red Guards.',
    bridges: [
      'Establishment of Provisional Government under Prince Lvov & Kerensky',
      'Dual Control & Soviet Order Number 1 cripple army authority',
      'Refusal to end WWI or redistribute noble land fuels crisis',
      'Kerensky’s disastrous June Offensive triggers desertions',
      'Significance of Kornilov Revolt: Bolsheviks armed as saviours',
    ],
    do_now: [
      {
        q: 'Last Lesson (KT 1.2): Inside which Petrograd building did both the defiant Duma Committee and the new Petrograd Soviet meet in late February 1917?',
        a: 'The Tauride Palace.',
      },
      {
        q: 'Last Lesson (KT 1.2): Why did the Romanov dynasty end completely on 3 March 1917 even though Nicholas II offered the crown to Grand Duke Mikhail?',
        a: 'Mikhail refused to accept the crown unless chosen by an elected Constituent Assembly.',
      },
      {
        q: 'Earlier Unit Link (KT 1.1): Why were millions of Russian peasants already demanding land reform before 1917?',
        a: 'Rapid population growth left peasant plots overcrowded while wealthy landlords and nobles retained vast estates.',
      },
    ],
    stages: [
      {
        stage: 1,
        date: '2–3 MAR 1917',
        title: 'Establishment of the Provisional Government',
        tag: '⚖️ UNELECTED CARETAKERS',
        actor: 'Prince Georgy Lvov & Alexander Kerensky',
        trigger: 'Twelve Duma deputies formed a temporary cabinet pending national elections.',
        desc: 'Provisional Government • Constituent Assembly • early reforms',
        connective: 'granted sweeping civil liberties yet lacked any democratic mandate from voters.',
        question: 'What problems did the newly formed Provisional Government face in March 1917?',
        level_4:
          'Formed by unelected upper- and middle-class Duma politicians under Prince Lvov and Justice Minister Kerensky, the Provisional Government granted wide democratic freedoms yet lacked public legitimacy until an elected Constituent Assembly could meet.',
        image: '/images/russia_soviet_union/l01_src_a_duma_february.jpg',
        image_alt: 'Pre-1917 Imperial Russian admission ticket number 39 printed in old Cyrillic for entry to the State Duma chamber',
        caption: 'Official admission pass to the Imperial State Duma—whose former deputies formed the Provisional Committee in February 1917 (Public Domain).',
        vss_stat: '0 Elections Held Until Autumn 1917',
        vss_html:
          'The <strong>establishment of the Provisional Government</strong> brought free speech and amnesties, yet left unelected former Duma ministers facing acute <strong>problems</strong> of legitimacy.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Following Nicholas II’s abdication, twelve Duma deputies formed the <strong>Provisional Government</strong> on 2 March 1917—an establishment led by Prince Georgy Lvov alongside eloquent lawyer Alexander <strong>Kerensky</strong>. This establishment was meant as a temporary bridge until nationwide elections for a <strong>Constituent Assembly</strong>.',
          '<span class="para-ref">[1.2]</span> Initially, the cabinet passed popular liberal reforms: abolishing the Okhrana secret police, releasing political prisoners, granting free press and assembly, and ending religious discrimination. Yet those very freedoms allowed angry opponents to organise openly, while the ministers remained unelected landlords and industrialists out of touch with workers.',
        ],
      },
      {
        stage: 2,
        date: '1 MAR–APR 1917',
        title: 'Dual Control and Soviet Order Number 1',
        tag: '⛓️ POWER WITHOUT ARMIES',
        actor: 'Petrograd Soviet Executive Committee',
        trigger: 'Petrograd Soviet issued Order Number 1 giving elected soldier committees control over weapons.',
        desc: 'Dual Control • Soviet Order Number 1 • soldiers’ committees',
        connective: 'ensured the Provisional Government had formal responsibility without real military control.',
        question: 'How did Dual Control and Soviet Order Number 1 weaken the government?',
        level_4:
          'Under Dual Control, ministers had to share authority with the Petrograd Soviet, whose Order Number 1 gave elected soldier committees control over weapons and restricted officers unless the Soviet agreed.',
        image: '/images/russia_soviet_union/l02_b2_petrograd_soviet_meeting.jpg',
        image_alt: 'Crowded assembly hall of the Tauride Palace packed with hundreds of Russian soldiers and workers debating at a meeting of the Petrograd Soviet in 1917',
        caption: 'Hundreds of elected soldiers’ and workers’ deputies packed into the Tauride Palace chamber of the Petrograd Soviet, spring 1917 (Public Domain).',
        vss_stat: '1 March: Soviet Takes Control of Weapons',
        vss_html:
          'Under <strong>Dual Control</strong>, <strong>Soviet Order Number 1</strong> handed control of barracks, railways, and rifles to the Petrograd Soviet instead of ministers.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> From day one, ministers did not rule alone: they operated in uneasy partnership with the <strong>Petrograd Soviet</strong>, an arrangement historians call <strong>Dual Control</strong>. Because workers and soldiers trusted elected Soviet deputies far more than privileged ministers, the Soviet held practical control over railways, postal offices, factories, and troops.',
          '<span class="para-ref">[2.2]</span> On 1 March, the Soviet issued <strong>Soviet Order Number 1</strong>, which proved devastating to government authority. It instructed regiments to elect soldier committees to guard all weapons. Troops would obey Provisional Government orders only when approved by the Soviet, leaving Kerensky and Lvov with formal responsibility but zero real obedience.',
        ],
      },
      {
        stage: 3,
        date: 'MAR–MAY 1917',
        title: 'Weaknesses Over War and the Land Question',
        tag: '⚠️ WAR & LAND PARALYSIS',
        actor: 'Provisional Government Ministers & Rural Peasants',
        trigger: 'Ministers honoured Allied war debts and delayed land reform until the Constituent Assembly.',
        desc: 'weaknesses and failures • First World War • land seizures',
        connective: 'drove hungry soldiers to desert and peasants to seize estates illegally.',
        question: 'Why were the Provisional Government’s policies on war and land failures?',
        level_4:
          'Ministers continued the First World War to secure Western Allied loans and delayed land redistribution for legal reasons, causing troops to desert and peasants to seize noble estates violently.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Policy Deadlock',
          title: 'Two Fatal Mistakes: Continuing the War & Delaying Land',
          caption: 'Explore why cautious legalism destroyed support for Lvov and Kerensky across town and village.',
          steps: [
            {
              kicker: 'War Honour & Loans',
              heading: 'Staying in the First World War',
              body: 'Russia desperately needed British and French war loans to avoid bankruptcy. Ministers feared a separate German peace would forfeit territory and Allied help, so Foreign Minister Milyukov pledged to fight on—outraging exhausted soldiers.',
            },
            {
              kicker: 'Legal Delay',
              heading: 'Telling Peasants to Wait for Land',
              body: 'Many cabinet politicians owned estates or believed only an elected Constituent Assembly could legally redistribute landlords’ farms. Asking hungry villagers to wait months while armies dissolved proved impossible.',
            },
            {
              kicker: 'Rural Revolt',
              heading: 'Peasants Seize Land Themselves',
              body: 'Instead of waiting, peasants raided manor houses, seized cattle, and burned landowners’ deeds across summer 1917. Soldier sons deserted the front in thousands to ensure their families got a fair share.',
            },
          ],
        },
        vss_stat: 'April Crisis Over Continuing the War',
        vss_html:
          'Key <strong>weaknesses and failures</strong> of the <strong>Provisional Government</strong> were continuing the hated war for Allied loans and delaying peasant land reform.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Fatal <strong>weaknesses and failures</strong> rapidly alienated ordinary Russians from the Provisional Government. Dependent on British and French financial loans, the cabinet insisted Russia must honour alliances and keep fighting Germany. When Foreign Minister Milyukov leaked his commitment to Allied victory in April, furious street protests forced his resignation.',
          '<span class="para-ref">[3.2]</span> Equally damaging was hesitation over land and food. Believing only an elected <strong>Constituent Assembly</strong> could legally transfer noble estates, ministers told peasants to wait. Yet war chaos stalled voting repeatedly, so impatient villagers seized estates and burned manor houses while urban bread shortages persisted.',
        ],
      },
      {
        stage: 4,
        date: 'JUN–JUL 1917',
        title: 'Kerensky and the Disastrous June Offensive',
        tag: '💥 SUMMER COLLAPSE AT FRONT',
        actor: 'Alexander Kerensky (Minister of War & PM)',
        trigger: 'Kerensky ordered a major summer offensive against Austria-Hungary on 18 June.',
        desc: 'Kerensky • June Offensive • mass desertion',
        connective: 'shattered remaining army discipline and prompted Kerensky to appoint conservative General Kornilov.',
        question: 'How did Kerensky’s June Offensive wreck his reputation in summer 1917?',
        level_4:
          'War Minister Kerensky launched a patriotic June Offensive hoping victory would unite Russia, but German-backed counter-attacks inflicted 400,000 casualties and triggered mass desertion and angry protests back in Petrograd.',
        image: '/images/russia_soviet_union/l02_src_b_kerensky_front.jpg',
        image_alt: 'Front cover of Le Miroir dated 8 July 1917 showing War Minister Alexander Kerensky (centre) alongside Commander-in-Chief General Alexei Brusilov (left) at South-Western Front headquarters',
        caption: 'Le Miroir, 8 July 1917: War Minister Alexander Kerensky (centre) with General Alexei Brusilov at South-Western Front HQ during the disastrous summer June Offensive (Public Domain).',
        vss_stat: '400,000 Casualties in the June Offensive',
        vss_html:
          'Hoping victory would save Dual Control, <strong>Kerensky</strong> ordered the June Offensive, only to lose 400,000 troops and wreck remaining army morale.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Seeking patriotic glory to silence critics, War Minister Alexander <strong>Kerensky</strong> toured front-line trenches in May 1917, delivering fiery speeches to persuade weary soldiers to attack once more. On 18 June, he launched a major offensive against Austro-Hungarian forces in Galicia, gambling everything on military triumph.',
          '<span class="para-ref">[4.2]</span> After brief gains, German reinforcements smashed back through disintegrating Russian regiments. Around 400,000 Russian soldiers were killed, wounded, or captured while entire units shot officers and headed home. Elevated to Prime Minister in July, Kerensky now faced fury on both the left and conservative right.',
        ],
      },
      {
        stage: 5,
        date: 'AUG–SEP 1917',
        title: 'Significance of the Kornilov Revolt',
        tag: '🛡️ RED GUARDS ARMED TO SAVE CAPITAL',
        actor: 'General Lavr Kornilov & Prime Minister Kerensky',
        trigger: 'Army chief Kornilov ordered troops toward Petrograd to crush the Soviet and restore order.',
        desc: 'Kornilov Revolt • Bolshevik Red Guards • Kerensky humiliated',
        connective: 'destroyed Kerensky’s credibility while leaving the Bolsheviks armed and hailed as saviours.',
        question: 'What was the significance of the Kornilov Revolt in August 1917?',
        level_4:
          'When General Kornilov marched troops toward Petrograd in August 1917, panicked Prime Minister Kerensky released jailed Bolsheviks and supplied 40,000 rifles to Red Guards, wrecking his own prestige while leaving Bolsheviks armed and popular.',
        image: '/images/russia_soviet_union/l02_b3_kornilov_troops_1917.jpg',
        image_alt: 'General Lavr Kornilov and deputy war minister Boris Savinkov seated together in an open military motorcar in 1917',
        caption: 'Army Commander-in-Chief General Lavr Kornilov (left) with Boris Savinkov in 1917 shortly before the August Kornilov Revolt (Public Domain).',
        vss_stat: '40,000 Rifles Given to Bolshevik Red Guards',
        vss_html:
          'The <strong>significance of the Kornilov Revolt</strong> was fatal: Kerensky armed 40,000 Bolshevik Red Guards to block General Kornilov’s coup, leaving ministers defenceless.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> In July 1917, Kerensky appointed conservative General <strong>Lavr Kornilov</strong> as Commander-in-Chief to restore discipline. Fearing socialist anarchy, Kornilov ordered Cossack and Caucasian troops toward Petrograd on 27 August during the <strong>Kornilov Revolt</strong>. His clear goal was shutting the Petrograd Soviet and imposing military rule.',
          '<span class="para-ref">[5.2]</span> Panicking, Kerensky begged the Petrograd Soviet for protection, freed jailed Bolshevik leaders, and handed 40,000 rifles to Red Guard workers. Railwaymen blocked Kornilov’s trains and socialist agitators talked his soldiers out of fighting. The <strong>significance</strong> was immense: Kerensky looked weak and double-dealing, while the Bolsheviks emerged armed and heroic.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Soviet Order Number 1 Issued by the Petrograd Soviet (1 March 1917)',
        type: 'Official Soviet Decree',
        quote:
          '“3. In all political actions, each military unit is subordinate to the Soviet of Workers’ and Soldiers’ Deputies and its committees. 4. Orders of the Military Commission of the State Duma shall be carried out only in such cases as do not conflict with orders and decrees of the Soviet. 5. All arms—rifles, machine guns, armoured cars—must remain under the control of company and battalion committees.”',
        provenance: 'Decree drafted and published by the Petrograd Soviet of Workers’ and Soldiers’ Deputies, 1 March 1917.',
        question_badge: 'Source Inference',
        question: 'Give two things you can infer from Source A about who controlled Russia’s armed forces after 1 March 1917.',
        model_answer:
          'First, you can infer that officers and Duma ministers lost independent command, since soldiers had to obey Duma orders only if they did not conflict with the Soviet. Second, you can infer that ordinary troops gained control over weapons through elected battalion committees guarding all rifles and armoured cars.',
        context: 'Issued a day before Nicholas II even abdicated, Order Number 1 institutionalised Dual Control inside every regiment.',
        discussion_prompt: 'Why did soldiers welcome Order Number 1 so eagerly while generals felt discipline was doomed?',
      },
      {
        letter: 'B',
        title: 'Declaration by the Provisional Government on Land Reform (19 March 1917)',
        type: 'Official State Policy',
        quote:
          '“The Land Question cannot be solved by any seizure of estates. Violence and robbery are the most dangerous methods in the economic sphere. Only the future Constituent Assembly, elected by all Russia’s citizens, holds the sacred legal authority to prepare new land laws carefully.”',
        provenance: 'Official Provisional Government proclamation issued from Petrograd under Prime Minister Prince Lvov, 19 March 1917.',
        question_badge: 'Author’s Purpose',
        question: 'Why did Provisional Government ministers issue this warning against land seizures in March 1917?',
        model_answer:
          'Ministers wanted to stop angry peasants raiding noble estates and maintain legal property rights while arguing that only an elected Constituent Assembly held authority to pass land reform. Because many ministers were wealthy landowners themselves, their legalistic appeal ignored urgent rural hunger.',
        context: 'Delaying both elections and land division until late autumn fuelled over 4,000 peasant estate seizures by October 1917.',
        discussion_prompt: 'If you were a soldier’s wife in a Russian village in May 1917, how would you react to this proclamation?',
      },
      {
        letter: 'C',
        title: 'Proclamation by General Lavr Kornilov During His Advance on Petrograd (27 August 1917)',
        type: 'Military Proclamation',
        quote:
          '“Russian people! Our great Motherland is dying under the treason of German spies inside the Provisional Government. I, General Kornilov, declare I seek nothing for myself—only to lead our nation safely to the Constituent Assembly and restore iron honour in army and rear!”',
        provenance: 'Telegraphed proclamation issued by Commander-in-Chief General Lavr Kornilov from Mogilev HQ, 27 August 1917.',
        question_badge: 'Reliability & Provenance',
        question: 'Why should historians treat Kornilov’s claim that he wanted only to protect the Constituent Assembly with caution?',
        model_answer:
          'Kornilov issued this telegram as political propaganda to justify marching troops onto Petrograd against an elected government’s partner, the Soviet. Claiming selfless patriotism (“I seek nothing for myself”) helped reassure moderate officers and Allied diplomats, even though he actually intended military dictatorship.',
        context: 'Kerensky dismissed Kornilov as a traitor and armed Petrograd workers to block the coup before it reached the city.',
        discussion_prompt: 'How did Kornilov’s fear of “anarchy” end up handing real weapons to the very revolutionaries he hated?',
      },
      {
        letter: 'D',
        title: 'Bolshevik Demonstration in Petrograd Bearing Slogans Against “Capitalist Ministers” (18 June 1917)',
        type: 'Archival Photograph',
        image: '/images/russia_soviet_union/l03_src_b_jun_demonstration.jpg',
        image_alt: 'Large street demonstration in Petrograd on 18 June 1917 carrying banners reading All Power to the People and Down with the Capitalist Ministers',
        caption: 'Political demonstration in Petrograd, 18 June 1917: banners read “Down with the Capitalist Ministers” and “All Land to the People” (Public Domain).',
        provenance: 'Contemporary Russian press photograph, Petrograd, 18 June 1917 (exact day Kerensky’s summer offensive began).',
        question_badge: 'Source Inference',
        question: 'What does this 18 June 1917 photograph reveal about public attitudes toward the Provisional Government?',
        model_answer:
          'The banners reading “Down with the Capitalist Ministers” and “All Land to the People” reveal deep working-class hostility toward wealthy cabinet ministers and impatience over delayed land reform. Taken on the exact day the June Offensive launched, the huge march shows how disconnected Petrograd street mood was from Kerensky’s war policy.',
        context: 'Although Mensheviks and SRs hoped the 18 June rally would back the Provisional Government, Bolshevik supporters dominated the banners.',
        discussion_prompt: 'Why did slogans attacking “Ten Capitalist Ministers” appeal more strongly than defending the Provisional Government?',
      },
      {
        letter: 'E',
        title: 'From British Ambassador Sir George Buchanan’s Diary on the Aftermath of Kornilov (September 1917)',
        type: 'Diplomatic Diary',
        quote:
          '“Kerensky has crushed Kornilov only by throwing himself into the arms of the Soviets and arming 40,000 Petrograd workmen. Now his conservative officers refuse to lift a finger for him, while the Bolsheviks hold every rifle inside the city.”',
        provenance: 'Private diary entry by British Ambassador Sir George Buchanan in Petrograd, September 1917 (published in My Mission to Russia, 1923).',
        question_badge: 'Cross-Referencing',
        question: 'How does Buchanan’s diary corroborate the argument that the Kornilov Revolt was a turning point for Kerensky?',
        model_answer:
          'Buchanan confirms that defeating Kornilov destroyed Kerensky’s support on both sides: military officers felt betrayed and “refuse to lift a finger,” while Bolshevik workers now held “40,000 rifles inside the city.” As a well-informed foreign diplomat watching Petrograd politics closely, his alarm supports later historical assessments.',
        context: 'Right after Kornilov’s defeat, the Bolsheviks won their first majorities in both the Petrograd and Moscow Soviets in September 1917.',
        discussion_prompt: 'After September 1917, did Kerensky still possess any realistic chance of defending his government?',
      },
    ],
    vocab: [
      { term: 'Provisional Government', definition: 'Temporary government set up by twelve former Duma deputies after Nicholas II abdicated in March 1917.' },
      { term: 'Dual Control', definition: 'The awkward power-sharing system from March to October 1917 between the Provisional Government and the Petrograd Soviet.' },
      { term: 'Soviet Order Number 1', definition: 'The 1 March 1917 decree ordering soldiers to obey Provisional Government commands only when approved by the Petrograd Soviet.' },
      { term: 'Alexander Kerensky', definition: 'Moderate socialist lawyer who served as Justice Minister, War Minister, and Prime Minister (July–October 1917).' },
      { term: 'June Offensive', definition: 'Kerensky’s failed June 1917 military attack against Austria-Hungary, which lost 400,000 troops and destroyed army discipline.' },
      { term: 'Kornilov Revolt', definition: 'General Lavr Kornilov’s attempted August 1917 military coup against Petrograd, defeated only after Kerensky armed Bolshevik Red Guards.' },
    ],
    quiz: [
      { stage: 1, q: 'Who served as the first Prime Minister of the Provisional Government in March 1917?', options: ['Vladimir Lenin', 'Prince Georgy Lvov', 'Leon Trotsky', 'General Kornilov'], a: 1, explanation: 'Moderate liberal landowner Prince Georgy Lvov led the Provisional Government until Kerensky replaced him in July.' },
      { stage: 1, q: 'Why did the Provisional Government lack popular legitimacy in spring 1917?', options: ['Ministers remained unelected landlords and industrialists', 'Lenin appointed them secretly', 'It met in Germany', 'It banned newspapers'], a: 0, explanation: 'Ministers were unelected Duma landlords and industrialists out of touch with workers.' },
      { stage: 1, q: 'Which body was the Provisional Government waiting to elect before passing permanent laws?', options: ['The Politburo', 'The Constituent Assembly', 'The Supreme Soviet', 'The Tsarist Council'], a: 1, explanation: 'Ministers insisted only a freely elected Constituent Assembly had the legal mandate to redraw land and constitution.' },
      { stage: 1, q: 'Which liberal freedoms did the Provisional Government introduce in March 1917?', options: ['Abolished Okhrana secret police, freed political prisoners, and legalised free press', 'Banned all strikes and opposition parties', 'Created collective farms immediately', 'Crowned Grand Duke Mikhail'], a: 0, explanation: 'Wide civil liberties were granted immediately—which also let exiled revolutionaries like Lenin return and campaign freely.' },
      { stage: 2, q: 'What did historians call the split authority between the Provisional Government and Petrograd Soviet?', options: ['War Communism', 'Dual Control', 'Socialism in One Country', 'Dictatorship of the Proletariat'], a: 1, explanation: 'Dual Control (or Dual Power) split authority between ministers and the Petrograd Soviet.' },
      { stage: 2, q: 'Which crucial 1 March 1917 decree placed soldiers’ committees in charge of weapons?', options: ['Decree on Land', 'Soviet Order Number 1', 'April Theses', 'Treaty of Brest-Litovsk'], a: 1, explanation: 'Soviet Order Number 1 instructed soldiers to guard weapons via committees and obey ministers only if the Soviet agreed.' },
      { stage: 2, q: 'Which practical infrastructure did the Petrograd Soviet effectively control?', options: ['British navy ships', 'Railways, telegraphs, factories, and garrison troops', 'Mogilev palaces', 'German embassies'], a: 1, explanation: 'Workers and soldiers in the Soviet held real practical power over railways, communications, and troops.' },
      { stage: 2, q: 'Why was Dual Control paralysing for the Provisional Government?', options: ['Ministers had formal responsibility without real armed obedience', 'The Soviet abolished money in March', 'Both bodies moved to Paris', 'Trotsky became Tsar'], a: 0, explanation: 'Whenever ministers disagreed with the Soviet, troops and railmen followed the Soviet instead.' },
      { stage: 3, q: 'Why did ministers decide to keep fighting in the First World War after March 1917?', options: ['Dependent on British and French financial loans', 'Peasants begged to invade Berlin', 'Lenin ordered them to fight', 'Food stocks were overflowing'], a: 0, explanation: 'Honouring Allied alliances secured crucial British and French loans keeping Russia’s economy afloat.' },
      { stage: 3, q: 'Why did Foreign Minister Milyukov lose office during the April Crisis?', options: ['He leaked a note promising to keep fighting until Allied victory', 'He signed peace at Brest-Litovsk', 'He arrested Kornilov', 'He gave estates away'], a: 0, explanation: 'Milyukov’s leaked note triggered street outrage against continuing the unpopular war.' },
      { stage: 3, q: 'How did impatient rural peasants react when ministers told them to wait for land reform?', options: ['They quietly waited until 1919', 'Villagers seized estates and burned manor houses', 'They joined Kornilov’s cavalry', 'They paid double taxes'], a: 1, explanation: 'Impatient villagers burned manor houses and seized noble estates illegally in summer 1917.' },
      { stage: 3, q: 'Why did Foreign Minister Milyukov’s leaked April note anger crowds in Petrograd?', options: ['It stopped food imports', 'It revealed cabinet commitment to Allied victory', 'It ordered troops home immediately', 'It praised Tsar Nicholas II'], a: 1, explanation: 'Milyukov’s leaked commitment to Allied victory provoked furious street protests demanding peace.' },
      { stage: 4, q: 'Who became War Minister in May 1917 and launched a disastrous summer offensive?', options: ['Prince Lvov', 'Alexander Kerensky', 'General Brusilov', 'Sergei Kirov'], a: 1, explanation: 'Alexander Kerensky gambled on military success to restore unity and prestige.' },
      { stage: 4, q: 'Roughly how many Russian casualties were suffered in the failed June Offensive?', options: ['20,000', 'Around 400,000', '3 million', '5,000'], a: 1, explanation: 'Austro-German counter-attacks inflicted around 400,000 casualties, collapsing morale.' },
      { stage: 4, q: 'What political promotion did Kerensky receive in July 1917 despite army collapse?', options: ['Tsar', 'Prime Minister of the Provisional Government', 'Mayor of Moscow', 'Head of Cheka'], a: 1, explanation: 'Following Prince Lvov’s resignation during July protests, Kerensky became Prime Minister.' },
      { stage: 4, q: 'How did the failed June Offensive leave Kerensky politically isolated by July 1917?', options: ['It united cities behind Kerensky', 'He faced fury on both the left and right', 'It ended bread queues', 'It stopped Bolshevik newspapers'], a: 1, explanation: 'Becoming Prime Minister in July after military disaster left Kerensky facing fury on both the left and right.' },
      { stage: 5, q: 'Who led an attempted conservative coup against Petrograd in late August 1917?', options: ['General Lavr Kornilov', 'Admiral Kolchak', 'Marshal Tukhachevsky', 'General Yudenich'], a: 0, explanation: 'Commander-in-Chief General Kornilov marched troops toward Petrograd to crush the Soviet.' },
      { stage: 5, q: 'How did Prime Minister Kerensky defeat the Kornilov Revolt?', options: ['By freeing jailed Bolsheviks and issuing 40,000 rifles to Red Guard workers', 'By calling British warships into Petrograd', 'By using Cossack cavalry against railwaymen', 'By signing peace with Austria'], a: 0, explanation: 'Kerensky armed the Petrograd Soviet’s Red Guards and relied on railworkers to block Kornilov’s trains.' },
      { stage: 5, q: 'How did the Kornilov Revolt affect Bolshevik standing in Petrograd after August 1917?', options: ['They surrendered every rifle', 'The Bolsheviks emerged armed and heroic', 'Kerensky dissolved the Soviet', 'Kornilov captured Smolny'], a: 1, explanation: 'Handed 40,000 rifles to defend the city, Bolshevik Red Guards emerged armed and heroic.' },
      { stage: 5, q: 'How did the Kornilov Revolt damage Prime Minister Kerensky’s reputation?', options: ['Kerensky looked weak and double-dealing', 'He fled to Finland immediately', 'Lenin arrested him in August', 'The Duma re-elected Nicholas II'], a: 0, explanation: 'Conservative officers felt betrayed while workers saw Kerensky as weak and double-dealing.' },
    ],
    exam_practice: {
      q1_inference: {
        question: 'Give two things you can infer from Source D (the 18 June 1917 Petrograd demonstration) about attitudes towards the Provisional Government.',
        source_letter: 'D',
        tier_l1: 'The source shows people were unhappy with ministers and wanted land.',
        tier_l2:
          '<p>First, I can infer that working-class crowds deeply resented wealthy ministers in the Provisional Government, shown by the banner “Down with the Capitalist Ministers”.</p><p>Second, I can infer that protesters demanded immediate radical reform over estates rather than waiting for elections, supported by “All Land to the People”.</p>',
      },
      q2_explain: {
        question: 'Explain why the Provisional Government lost control between March and September 1917.',
        stimulus: ['Dual Control and Soviet Order Number 1', 'The Kornilov Revolt'],
        tier_l1: 'It lost control because the Petrograd Soviet undermined its orders and Kerensky armed the Bolsheviks against Kornilov.',
        tier_l2:
          '<p>One reason it lost control was Dual Control and Soviet Order Number 1, which meant soldiers obeyed the Petrograd Soviet instead of ministers. Another reason was the Kornilov Revolt, when Kerensky armed Bolshevik Red Guards.</p>',
        tier_l4:
          '<p>First, <strong>Dual Control and Soviet Order Number 1</strong> trapped the Provisional Government with formal responsibility but no independent military power. Issued on 1 March 1917, Order Number 1 instructed regiments to place rifles under elected soldier committees and obey government orders only if approved by the Petrograd Soviet, leaving ministers unable to enforce unpopular laws.</p><p>Second, from beyond the stimulus bullets, ministers fatally damaged their own legitimacy by <strong>continuing the First World War</strong> and delaying land reform. Needing British and French credits, Kerensky launched the disastrous June Offensive, losing 400,000 men and triggering mass desertions as peasant-soldiers returned home to seize landlords’ estates immediately rather than wait for a Constituent Assembly.</p><p>Finally, the <strong>Kornilov Revolt</strong> of August 1917 destroyed Kerensky’s remaining support. Panicking at General Kornilov’s advance, Kerensky freed jailed Bolsheviks and armed 40,000 Red Guards; officers despised his betrayal while workers credited the Bolsheviks with saving Petrograd, leaving ministers practically defenceless by September.</p>',
      },
    },
    four_corners: [
      { corner: 'Agree Strongly', statement: 'Soviet Order Number 1 made effective government by the Provisional Government impossible from day one.' },
      { corner: 'Agree', statement: 'Continuing the First World War was the biggest policy error made by Lvov and Kerensky.' },
      { corner: 'Disagree', statement: 'The Kornilov Revolt—not Dual Control—was the decisive turning point that wrecked Kerensky.' },
      { corner: 'Disagree Strongly', statement: 'Ministers could easily have survived if only they had held Constituent Assembly elections in May 1917.' },
    ],
    standoff: {
      title: 'Was the Provisional Government Doomed from March, or Destroyed by Mistakes?',
      side_a: { label: 'Doomed from March (Structural)', points: ['Unelected Duma ministers', 'Dual Control with Tauride Soviet', 'Order No. 1 removes army control'] },
      side_b: { label: 'Destroyed by Bad Decisions (Summer)', points: ['Refusal to exit WWI', '400,000 lost in June Offensive', 'Arming Red Guards against Kornilov'] },
    },
  },

  // ===========================================================================
  // LESSON 4: KT 1.4 — Lenin's Return, the July Days & the Bolshevik Revolution
  // ===========================================================================
  {
    num: 4,
    ktNum: 1,
    id: 'russia_l4',
    prefix: 'KT 1.4',
    title: 'Lenin’s Return & the Bolshevik Seizure of Power',
    enquiry: 'How did the Bolsheviks seize power so swiftly in October 1917?',
    thematic_strand: 'war_revolution_politics',
    datesBadge: 'APR–OCT 1917',
    topicLabel: '1.4 October Bolshevik Revolution',
    specification_anchor: 'KT1.4 • Lenin’s return and activities (including the April Theses and the growth in support for the Bolshevik Party); the July Days; the Bolshevik seizure of power in October 1917; reasons for their success; roles of Trotsky and Lenin.',
    banner_image: '/images/russia_soviet_union/l03_b2_july_days_shooting.jpg',
    banner_caption: 'Crowds diving for cover under machine-gun fire on Nevsky Prospekt during the July Days crisis in Petrograd, July 1917 (Public Domain).',
    learning_objective: 'Explain how Lenin’s April Theses, recovery after the July Days, and Trotsky’s Military Revolutionary Committee enabled the Bolshevik seizure of power in October 1917.',
    vocab_cloze_text:
      'Arriving at Finland Station in a German sealed train, Vladimir Lenin published his radical [April Theses], demanding “All Power to the Soviets” and promising Peace, Bread and Land. Although chaotic street protests in the [July Days] forced Lenin into hiding, the Bolsheviks rebounded during autumn to win majorities in key Soviets. [Leon Trotsky] chaired the [Military Revolutionary Committee] to coordinate Red Guards and the cruiser [Aurora] before Lenin proclaimed a new Bolshevik government, [Sovnarkom], on 25 October 1917.',
    bridges: [
      'Lenin’s return from Switzerland & the radical April Theses',
      'July Days setback & autumn surge in Soviet majorities',
      'Lenin overcomes Central Committee doubts to vote for armed coup',
      'Trotsky & the Military Revolutionary Committee seize key bridges & Aurora',
      'Why they succeeded: Kerensky’s weakness vs Trotsky & Lenin’s drive',
    ],
    do_now: [
      {
        q: 'Last Lesson (KT 1.3): Why did Prime Minister Kerensky arm 40,000 Bolshevik Red Guards with rifles in August 1917?',
        a: 'To defend Petrograd against General Lavr Kornilov’s attempted military coup (the Kornilov Revolt).',
      },
      {
        q: 'Last Lesson (KT 1.3): How did Soviet Order Number 1 restrict the Provisional Government’s control over Russian soldiers?',
        a: 'Soldiers only obeyed Provisional Government orders if approved by the Petrograd Soviet, and elected committees controlled arms.',
      },
      {
        q: 'Earlier Unit Link (KT 1.2): Which Petrograd naval base stationed thousands of radical Baltic Fleet sailors just west of the capital?',
        a: 'Kronstadt Naval Base.',
      },
    ],
    stages: [
      {
        stage: 1,
        date: '3–4 APR 1917',
        title: 'Lenin’s Return and the April Theses',
        tag: '🚂 FINLAND STATION & THESES',
        actor: 'Vladimir Lenin',
        trigger: 'Germany transported exiled Lenin across wartime borders in a sealed train to Petrograd.',
        desc: 'Lenin’s return • April Theses • Peace Bread and Land',
        connective: 'gave the tiny Bolshevik Party bold, uncompromising slogans distinct from every rival.',
        question: 'How did Lenin’s return and April Theses transform Bolshevik policy in April 1917?',
        level_4:
          'Returning from Swiss exile on 3 April 1917, Lenin issued his April Theses ending Bolshevik cooperation with the Provisional Government and rallying workers, peasants, and soldiers behind two sharp slogans: “Peace, Bread and Land” and “All Power to the Soviets”.',
        image: '/images/russia_soviet_union/l03_b1_lenin_finland_station.jpg',
        image_alt: 'Vladimir Lenin in overcoat and hat striding forward through Stockholm in April 1917 on his sealed-train journey back to Petrograd',
        caption: 'Vladimir Lenin passing through Stockholm in April 1917 aboard the German-arranged journey back to Petrograd’s Finland Station (Public Domain).',
        vss_stat: '2 Slogans That Split Every Rival Party',
        vss_html:
          '<strong>Lenin’s return</strong> from exile brought his <strong>April Theses</strong>: zero cooperation with ministers, an immediate war exit, and “All Power to the Soviets”.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> While the Bolshevik Party initially supported the Provisional Government cautiously, German officials gambled on sending exiled leader <strong>Vladimir Lenin</strong> home across Europe in a sealed train. Steaming into Petrograd’s Finland Station on 3 April 1917, <strong>Lenin’s return</strong> electrified waiting Red Guards and sailors beneath glaring searchlights.',
          '<span class="para-ref">[1.2]</span> Next day Lenin stunned even loyal Bolsheviks with his <strong>April Theses</strong>. He demanded an immediate halt to the First World War, land transfer to peasants, and zero cooperation with “capitalist” ministers. Two crystal-clear slogans—<strong>“Peace, Bread and Land”</strong> and <strong>“All Power to the Soviets”</strong>—soon drove surging growth in support for the <strong>Bolshevik Party</strong>.',
        ],
      },
      {
        stage: 2,
        date: 'JUL–SEP 1917',
        title: 'The July Days Setback and Autumn Soviet Surge',
        tag: '📉 NEAR DEFEAT → SOVIET MAJORITY',
        actor: 'Petrograd Soldiers, Kronstadt Sailors & Bolshevik Organisers',
        trigger: 'Disorganised armed demonstrations on 3–6 July provoked a fierce government crackdown.',
        desc: 'July Days • growth in support • Soviet majorities',
        connective: 'temporarily jailed Trotsky and drove Lenin into Finland, yet failed to stop autumn Bolshevik gains.',
        question: 'How did the Bolsheviks recover from the July Days by September 1917?',
        level_4:
          'Although troops scattered uncoordinated July Days protests, arrested Trotsky, and forced Lenin into Finnish hiding, war fatigue and the Kornilov Revolt restored support so Bolsheviks won majorities in the Petrograd and Moscow Soviets by September.',
        image: '/images/russia_soviet_union/l03_src_a_pravda_1917.jpg',
        image_alt: 'Contemporary 1917 editions of Bolshevik newspapers Rabochy Put and Pravda carrying the slogans Peace, Bread and Land and early Soviet decrees',
        caption: '1917 issues of Bolshevik newspapers Rabochy Put and Pravda—suppressed after the July Days before surging back with Peace, Bread and Land (Public Domain).',
        vss_stat: '24,000 Members (Feb) → 250,000+ (Oct 1917)',
        vss_html:
          'Despite the humiliating <strong>July Days</strong> crackdown, <strong>growth in support for the Bolshevik Party</strong> surged after Kornilov, winning majorities in Petrograd and Moscow Soviets.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> After the failed June Offensive, 20,000 armed Kronstadt sailors, workers, and soldiers flooded Petrograd on 3–6 July 1917 demanding Soviet power. Lenin judged this <strong>“July Days”</strong> uprising premature and offered lukewarm backing. Loyal troops crushed the march, shut Pravda presses, arrested Leon Trotsky, and forced Lenin across the Finnish border.',
          '<span class="para-ref">[2.2]</span> Yet Provisional Government recovery proved brief. As inflation worsened and Kornilov’s August threat forced Kerensky to arm Red Guards, weary voters abandoned Mensheviks and Socialist Revolutionaries who backed continuing the war. By September, Bolshevik membership had soared tenfold and Bolsheviks held majorities in both the Petrograd and Moscow Soviets.',
        ],
      },
      {
        stage: 3,
        date: '10–24 OCT 1917',
        title: 'Roles of Lenin and Trotsky Before the Coup',
        tag: '🧠 WILLPOWER MEETS ORGANISATION',
        actor: 'Vladimir Lenin & Leon Trotsky',
        trigger: 'Lenin secretly slipped back into Petrograd to persuade a divided Central Committee.',
        desc: 'roles of Trotsky and Lenin • MRC • Central Committee',
        connective: 'locked in exact dates and tactical control over every key Petrograd bridge and regiment.',
        question: 'What distinct roles did Lenin and Trotsky play in planning October 1917?',
        level_4:
          'Lenin secretly returned to bully doubting colleagues into voting for an immediate uprising before the All-Russian Congress of Soviets met, while Trotsky organised the troops, weapons, and tactics cleanly through the Military Revolutionary Committee.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Division of Labour',
          title: 'Comparing the Roles of Lenin and Trotsky (October 1917)',
          caption: 'Explore how political drive and military execution combined to make the October takeover possible.',
          steps: [
            {
              kicker: 'Lenin’s Political Drive',
              heading: 'Overcoming Reluctant Bolshevik Leaders',
              body: 'Senior Bolsheviks Zinoviev and Kamenev feared another July Days disaster and leaked opposition to the press. Sneaking back into Petrograd on 10 October, Lenin argued furiously for ten hours until the Central Committee voted 10–2 for armed insurrection.',
            },
            {
              kicker: 'Timing the Congress',
              heading: 'Presenting Soviets with a Done Deal',
              body: 'Lenin insisted on seizing power BEFORE the Second All-Russian Congress of Soviets opened on 25 October. By claiming victory in the Soviet’s name rather than the Bolshevik Party’s alone, opposition deputies were outmanoeuvred.',
            },
            {
              kicker: 'Trotsky’s Organisation',
              heading: 'The Military Revolutionary Committee (MRC)',
              body: 'As Chairman of both the Petrograd Soviet and its new Military Revolutionary Committee (formed 9 October), Leon Trotsky legally controlled Petrograd garrison weapons and deployed 20,000 Red Guards across bridges, power stations, and railways.',
            },
          ],
        },
        vss_stat: '10–2 Vote & 20,000 MRC Red Guards',
        vss_html:
          'The complementary <strong>roles of Trotsky and Lenin</strong> proved vital: Lenin forced a 10–2 party vote for action while <strong>Trotsky</strong> armed and directed Red Guards via the MRC.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Understanding the <strong>roles of Trotsky and Lenin</strong> explains why October 1917 succeeded. Slipping back into Petrograd in disguise, <strong>Lenin</strong> badgered his hesitant Central Committee on 10 October into voting 10–2 for armed seizure. He rejected Zinoviev and Kamenev’s warnings and insisted on striking before the Soviet Congress opened.',
          '<span class="para-ref">[3.2]</span> While Lenin supplied relentless political will, <strong>Leon Trotsky</strong> directed the practical takeover. Newly elected Chairman of the Petrograd Soviet, Trotsky formed the <strong>Military Revolutionary Committee (MRC)</strong> on 9 October, claiming to defend Petrograd from German troops. Instead, he used the MRC legally to win over garrison troops and deploy Red Guards.',
        ],
      },
      {
        stage: 4,
        date: '24–25 OCT 1917',
        title: 'The Bolshevik Seizure of Power',
        tag: '⚓ AURORA & WINTER PALACE',
        actor: 'Red Guards, Kronstadt Sailors & Women’s Battalion',
        trigger: 'Kerensky closed two Bolshevik newspapers on 24 October, giving Trotsky a defensive excuse.',
        desc: 'seizure of power • October 1917 • Winter Palace',
        connective: 'handing Petrograd’s infrastructure to Trotsky’s forces almost without bloodshed.',
        question: 'How did the Bolsheviks carry out their seizure of power in October 1917?',
        level_4:
          'Between 24 and 25 October 1917, Trotsky’s MRC Red Guards and Kronstadt sailors smoothly seized bridges, railways, and telegraph offices, signalled by a blank shot from the cruiser Aurora before arresting ministers inside the weakly defended Winter Palace.',
        image: '/images/russia_soviet_union/l04_b2_aurora_cruiser.jpg',
        image_alt: 'Russian protected cruiser Aurora steamed on open water with three tall smokestacks, the warship whose blank shell signalled the assault on the Winter Palace',
        caption: 'The Baltic Fleet cruiser Aurora: sailing up the Neva on 25 October 1917, her blank shell signalled Red Guards to enter the Winter Palace (Public Domain).',
        vss_stat: '24–25 Oct: Minimal Casualties Across Petrograd',
        vss_html:
          'During the <strong>Bolshevik seizure of power in October 1917</strong>, Red Guards calmly occupied bridges and stations while the cruiser <strong>Aurora</strong> signalled the Winter Palace arrest.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> When Kerensky shut down Bolshevik presses on 24 October 1917, Trotsky seized the legal pretext to defend the Soviet. Throughout that night, calm Red Guards and Kronstadt sailors seized bridges, telephone exchanges, railways, and state banks. Meanwhile, Petrograd cafés, trams, and theatres stayed open normally.',
          '<span class="para-ref">[4.2]</span> By dawn on 25 October, Kerensky fled in a borrowed American Embassy car seeking loyal troops. Only military cadets and the Women’s Death Battalion guarded ministers inside the sprawling Winter Palace. At 9:40 pm the cruiser <strong>Aurora</strong> fired a blank shell, and Red Guards entered to arrest the cabinet at 2:00 am.',
        ],
      },
      {
        stage: 5,
        date: '25–26 OCT 1917',
        title: 'Reasons for Bolshevik Victory in October',
        tag: '🚩 CONGRESS ACCEPTS POWER',
        actor: 'Second All-Russian Congress of Soviets & Sovnarkom',
        trigger: 'Menshevik and moderate SR delegates walked out in protest at the Soviet Congress.',
        desc: 'reasons for success • Sovnarkom • Decrees on Peace & Land',
        connective: 'left Lenin’s Bolsheviks unchallenged to form the new Soviet government at Smolny.',
        question: 'What were the main reasons for the Bolsheviks’ success in October 1917?',
        level_4:
          'Bolshevik success combined Provisional Government weakness, popular slogans matching peasant and soldier desires, Lenin’s decisive leadership, Trotsky’s smooth MRC coordination, and rivals’ tactical walkout from the Congress of Soviets.',
        image: '/images/russia_soviet_union/l04_b3_winter_palace_aftermath.jpg',
        image_alt: 'Soldiers of the Women’s Battalion standing with stacked rifles in front of the Alexander Column on Palace Square outside the Winter Palace in November 1917',
        caption: 'Women’s Battalion defenders outside the Winter Palace: with most garrison regiments backing the Soviet or staying neutral, Kerensky lacked loyal troops in October 1917 (Public Domain).',
        vss_stat: '26 Oct: Lenin Announces New Sovnarkom Cabinet',
        vss_html:
          'Key <strong>reasons for their success</strong> included weak Winter Palace defences, Trotsky’s MRC planning, Lenin’s drive, and rivals walking out of the Soviet Congress.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Multiple <strong>reasons for their success</strong> converged inside Smolny Institute on 25 October 1917. First, the Provisional Government possessed almost no loyal troops willing to fight for it after the Kornilov crisis. Second, Bolshevik slogans met immediate mass demands for land and peace far more crisply than rival coalition speeches.',
          '<span class="para-ref">[5.2]</span> Third, Lenin’s timing and Trotsky’s Military Revolutionary Committee struck before opposition groups could unite. Outraged Mensheviks and moderate Socialist Revolutionaries walked out of the Second All-Russian Congress of Soviets in protest. Trotsky jeered they belonged in the “dustbin of history”—handing Lenin clear Soviet backing to announce a Bolshevik government.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'From Vladimir Lenin’s April Theses, Published in Pravda (7 April 1917)',
        type: 'Political Programme',
        quote:
          '“No support for the Provisional Government; all power must pass to the Soviets of Workers’ Deputies! The war remains an imperialist, predatory war. All landed estates must be confiscated immediately and transferred to local Soviets of Peasants’ Deputies. Peace, Bread and Land!”',
        provenance: 'Summary of Lenin’s “The Tasks of the Proletariat in the Present Revolution” (April Theses), delivered 4 April and printed in Pravda, 7 April 1917.',
        question_badge: 'Source Inference',
        question: 'Give two things you can infer from Lenin’s April Theses about why the Bolsheviks gained support after April 1917.',
        model_answer:
          'First, you can infer that Lenin won over tired soldiers by uniquely refusing any support for continuing the First World War, calling it an “imperialist, predatory war.” Second, you can infer that promising immediate seizure of landed estates directly met peasant hunger where the Provisional Government kept telling them to wait.',
        context: 'German intelligence permitted Lenin’s return hoping his anti-war programme would weaken Russia’s Eastern Front.',
        discussion_prompt: 'Why did Lenin’s refusal to compromise make the Bolsheviks stronger in autumn 1917 even though it shocked moderates in April?',
      },
      {
        letter: 'B',
        title: 'Leon Trotsky Inspecting Armed Red Detachments on Red Square (1917–18)',
        type: 'Archival Photograph',
        image: '/images/russia_soviet_union/l04_src_a_mrc_trotsky.jpg',
        image_alt: 'Leon Trotsky in military coat and peaked cap saluting lines of armed Red Guards and soldiers in front of Kremlin walls',
        caption: 'Leon Trotsky inspecting armed Red fighters (Public Domain).',
        provenance: 'Archival photograph published in Albert Rhys Williams, Through the Russian Revolution (1921).',
        question_badge: 'Source Inference',
        question: 'What does this photograph suggest about Leon Trotsky’s importance to Bolshevik success in 1917?',
        model_answer:
          'The photograph suggests that Trotsky projected military authority and direct command over armed Red fighters rather than acting solely as a political theorist. Saluting disciplined detachments reflects his crucial work organising the Military Revolutionary Committee and Petrograd garrison during October 1917.',
        context: 'Lenin himself praised Trotsky later, saying no one in Petrograd outperformed Trotsky in rallying the garrison and coordinating the MRC.',
        discussion_prompt: 'Could Lenin alone have pulled off the October coup without Trotsky’s practical organisation of the MRC?',
      },
      {
        letter: 'C',
        title: 'John Reed’s Eyewitness Account of Guards and Citizens Outside the Winter Palace (25 October 1917)',
        type: 'Foreign Eyewitness Report',
        quote:
          '“On Nevsky Prospekt streetcars still rattled past brightly lit cinemas and ladies in furs shopping for shoes, even as Red Guards crouched behind stacked logs a block away. When we walked right up to the Winter Palace gate, nobody stopped us; inside, exhausted cadets were drifting home.”',
        provenance: 'From American journalist John Reed, Ten Days That Shook the World (1919), describing Petrograd on the evening of 25 October 1917.',
        question_badge: 'Reliability & Provenance',
        question: 'How useful is John Reed’s account for judging whether October 1917 was a mass violent battle or a swift coup?',
        model_answer:
          'Reed’s eyewitness report is highly useful because it shows ordinary city life (trams and cinemas) continuing normally right beside Red Guard checkpoints, confirming that minimal street fighting occurred and Palace defenders drifted away. However, because Reed admired Lenin and later promoted the revolution enthusiastically, he downplays opposition within the wider population.',
        context: 'Later Soviet propaganda films staged dramatic heroic storming scenes at the Winter Palace, whereas actual casualties numbered around five dead.',
        discussion_prompt: 'Why did Soviet films later show thousands storming the Winter Palace gates instead of cadets quietly drifting home?',
      },
      {
        letter: 'D',
        title: 'Original Izvestia Front Page Printing the “Decree on Land” Signed by Lenin (28 October 1917)',
        type: 'Official State Newspaper / Decree',
        image: '/images/russia_soviet_union/l04_src_b_decree_peace_land.jpg',
        image_alt: 'Historic front page of Izvestia dated 28 October 1917 headed Decree on Land printed in bold Cyrillic columns and signed by Vladimir Ulyanov Lenin',
        caption: 'Front page of Izvestia (28 October 1917): printing the Bolshevik Decree on Land ratified at 2 am on 26 October (Public Domain).',
        provenance: 'Izvestia (News of the Petrograd Soviet), Issue No. 209, Saturday 28 October 1917 (Old Style), Russian State Archive.',
        question_badge: 'Author’s Purpose',
        question: 'Why did Lenin immediately rush the Decree on Land into print across newspapers like Izvestia within hours of seizing power?',
        model_answer:
          'Printing the Decree on Land immediately proved to millions of peasants that the new Soviet government delivered what the Provisional Government kept delaying, confiscating landlord estates without compensation. Publicising this overnight secured swift rural acquiescence across provinces before opposition armies could mobilise.',
        context: 'Passed at the Second All-Russian Congress of Soviets alongside the Decree on Peace (26 October 1917), it borrowed the Socialist Revolutionaries’ own land programme.',
        discussion_prompt: 'Was publishing the Decree on Land an ideological conviction or a clever political bribe to keep peasants neutral?',
      },
      {
        letter: 'E',
        title: 'Protest Letter from Menshevik Leader Julius Martov Leaving the Soviet Congress (25 October 1917)',
        type: 'Political Speech / Protest',
        quote:
          '“This military conspiracy carried out behind the back of the Congress by one armed party destroys the chance of a united democratic socialist government. Rather than endorse this Bolshevik dictatorship of bayonets, we leave this hall!”',
        provenance: 'Speech delivered by Menshevik delegate Julius Martov at the Second All-Russian Congress of Soviets, Smolny Institute, 25 October 1917.',
        question_badge: 'Cross-Referencing',
        question: 'How does Martov’s protest help explain how the Bolsheviks gained unchallenged control of the Soviet Congress?',
        model_answer:
          'Martov’s speech reveals that moderate socialists angrily condemned the takeover as a one-party “military conspiracy” and walked out of the hall in protest. Paradoxically, their exit left Bolshevik delegates and Left Socialist Revolutionaries holding an uncontested majority to vote Lenin’s new Sovnarkom cabinet into office.',
        context: 'As Mensheviks and SRs stormed out of Smolny, Trotsky famously shouted after them: “Go where you belong—into the dustbin of history!”',
        discussion_prompt: 'Did Martov and the moderate socialists make a fatal tactical blunder by walking out instead of staying to vote against Lenin?',
      },
    ],
    vocab: [
      { term: 'April Theses', definition: 'Lenin’s radical April 1917 programme ending cooperation with the Provisional Government and demanding “Peace, Bread and Land”.' },
      { term: 'July Days', definition: 'Chaotic armed protests in Petrograd (3–6 July 1917) crushed by loyal troops, briefly driving Lenin into hiding in Finland.' },
      { term: 'Leon Trotsky', definition: 'Brilliant orator who joined the Bolsheviks in 1917, chaired the Petrograd Soviet, and led the Military Revolutionary Committee in October.' },
      { term: 'Military Revolutionary Committee', definition: 'The armed coordinating body (MRC) created by the Petrograd Soviet on 9 October 1917 under Trotsky to organise the seizure of power.' },
      { term: 'Aurora', definition: 'The Baltic Fleet naval cruiser moored on the Neva River whose blank shell at 9:40 pm on 25 October signalled the entry into the Winter Palace.' },
      { term: 'Sovnarkom', definition: 'The Council of People’s Commissars—the new Bolshevik government cabinet headed by Vladimir Lenin from October 1917.' },
    ],
    quiz: [
      { stage: 1, q: 'Who transported Vladimir Lenin back across Europe from Switzerland in April 1917?', options: ['British intelligence', 'The German government (in a sealed train)', 'Kerensky’s cabinet', 'American diplomats'], a: 1, explanation: 'German officials allowed Lenin through in a sealed train hoping his anti-war message would knock Russia out of WWI.' },
      { stage: 1, q: 'At which Petrograd railway terminal did Lenin deliver his first speech on 3 April 1917?', options: ['Moscow Station', 'Finland Station', 'Baltic Station', 'Warsaw Station'], a: 1, explanation: 'Crowds of workers and sailors greeted Lenin outside the Finland Station.' },
      { stage: 1, q: 'What were the two most famous slogans from Lenin’s April Theses?', options: ['“Vote Duma” and “Fight On”', '“Peace, Bread and Land” and “All Power to the Soviets”', '“Socialism in One Country”', '“Long Live Kerensky”'], a: 1, explanation: 'Those two clear slogans addressed war weariness, urban hunger, rural land hunger, and Soviet democracy.' },
      { stage: 1, q: 'What position did the April Theses take toward the Provisional Government?', options: ['Zero cooperation with capitalist ministers', 'Join Prince Lvov’s cabinet', 'Support the June Offensive', 'Crown Grand Duke Mikhail'], a: 0, explanation: 'Lenin shocked moderate Bolsheviks by demanding zero cooperation with “capitalist” ministers.' },
      { stage: 2, q: 'Why did the chaotic July Days demonstrations end in a setback for the Bolsheviks?', options: ['Loyal troops scattered crowds, shut Pravda, arrested Trotsky, and forced Lenin to flee to Finland', 'Kornilov crowned Lenin Tsar', 'Workers refused to march in July', 'Germany bombed Petrograd'], a: 0, explanation: 'Kerensky temporarily rallied troops, accused Lenin of taking German gold, and drove him into hiding.' },
      { stage: 2, q: 'Which August 1917 event revived Bolshevik popularity and reversed July losses?', options: ['Treaty of Brest-Litovsk', 'The Kornilov Revolt', 'Rasputin’s murder', 'Death of Lenin'], a: 1, explanation: 'Arming Bolshevik Red Guards to stop Kornilov turned them into defenders of the Revolution.' },
      { stage: 2, q: 'In which two vital councils did the Bolsheviks win voting majorities in September 1917?', options: ['The State Duma and Senate', 'The Petrograd and Moscow Soviets', 'Berlin and Vienna councils', 'Archangel and Vladivostok'], a: 1, explanation: 'Winning the Petrograd and Moscow Soviets gave the Bolsheviks political control of Russia’s two biggest cities.' },
      { stage: 2, q: 'How did Bolshevik party membership change by September 1917 after the Kornilov crisis?', options: ['Shrank steeply', 'Membership soared tenfold', 'Stayed exactly the same', 'Halved after July'], a: 1, explanation: 'Unpopular war continuation and inflation multiplied Bolshevik recruits tenfold by September.' },
      { stage: 3, q: 'How did Lenin convince doubting Bolshevik leaders on 10 October 1917?', options: ['He badgered his hesitant Central Committee into voting 10–2', 'Sent a polite letter from Switzerland', 'Signed a pact with Kerensky', 'Replaced Trotsky with Stalin'], a: 0, explanation: 'Returning in disguise, Lenin badgered his Central Committee into voting 10–2 for armed seizure.' },
      { stage: 3, q: 'Which two Bolshevik leaders opposed Lenin’s October uprising plan and leaked criticism?', options: ['Trotsky and Stalin', 'Zinoviev and Kamenev', 'Bukharin and Rykov', 'Kirov and Yezhov'], a: 1, explanation: 'Zinoviev and Kamenev feared crushing defeat and published arguments against immediate action.' },
      { stage: 3, q: 'What armed body did Leon Trotsky chair from October 1917 to direct garrison troops and Red Guards?', options: ['The Cheka', 'The Military Revolutionary Committee (MRC)', 'The Politburo', 'Gosplan'], a: 1, explanation: 'Trotsky’s MRC controlled garrison arsenals and organised every strategic seizure point.' },
      { stage: 3, q: 'Why did Lenin insist on striking before the Soviet Congress opened?', options: ['To strike before the Soviet Congress opened', 'Because German soldiers arrived on 26 October', 'To save Nicholas II at Pskov', 'Because railways froze on 27 October'], a: 0, explanation: 'Presenting the Soviet Congress with a completed overthrow prevented coalition compromise.' },
      { stage: 4, q: 'What action by Kerensky on 24 October gave Trotsky a legal excuse to deploy Red Guards?', options: ['Shut down Bolshevik presses on 24 October', 'Firing cannons on Kronstadt', 'Invading Finland', 'Signing Brest-Litovsk'], a: 0, explanation: 'Closing Bolshevik presses allowed Trotsky to claim the MRC was defending the Soviet.' },
      { stage: 4, q: 'Which warship fired a blank signal shot at the Winter Palace on 25 October 1917?', options: ['Potemkin', 'Aurora', 'Dreadnought', 'Kronstadt'], a: 1, explanation: 'The cruiser Aurora anchored near Nikolayevsky Bridge and fired a blank shot at 9:40 pm.' },
      { stage: 4, q: 'Who defended the Winter Palace as Kerensky fled to seek front-line reinforcements?', options: ['200,000 elite Cossacks', 'A handful of military cadets and the Women’s Death Battalion', 'British Marines', 'Stalin’s Georgian guards'], a: 1, explanation: 'With Petrograd’s garrison backing Trotsky or remaining neutral, only cadets and the Women’s Battalion guarded ministers.' },
      { stage: 4, q: 'What was remarkable about everyday civilian life in Petrograd during 24–25 October?', options: ['Petrograd cafés, trams, and theatres stayed open normally', 'The entire city burned down', '300,000 citizens died in street trench warfare', 'Foreign ships shelled Nevsky Prospekt'], a: 0, explanation: 'Because Trotsky seized strategic hubs smoothly overnight, cafés, trams, and theatres stayed open normally.' },
      { stage: 5, q: 'How did Mensheviks and moderate SRs help Lenin inside the Soviet Congress on 25 October?', options: ['They voted for Kerensky', 'They walked out of the Soviet Congress in protest', 'They blew up Smolny Institute', 'They crowned Trotsky'], a: 1, explanation: 'Walking out of the Congress in protest handed Lenin clear Soviet backing.' },
      { stage: 5, q: 'Why could the Provisional Government not defend itself on 25 October 1917?', options: ['It possessed almost no loyal troops after Kornilov', 'Lenin arrested Kerensky in September', 'Germany bombed the Winter Palace', 'Stalin led 500,000 miners into Petrograd'], a: 0, explanation: 'After the Kornilov crisis, the Provisional Government had almost no loyal troops willing to fight.' },
      { stage: 5, q: 'What famous phrase did Trotsky hurl at Mensheviks and SRs walking out of the Soviet Congress?', options: ['“Socialism in One Country”', 'They belonged in the “dustbin of history”', '“Dizzy with Success”', '“Soviets without Bolsheviks”'], a: 1, explanation: 'As moderates walked out, Trotsky jeered they belonged in the “dustbin of history”.' },
      { stage: 5, q: 'Where were the Bolsheviks’ revolutionary headquarters located in October 1917?', options: ['Tauride Palace', 'Smolny Institute', 'Peterhof Palace', 'Pskov station'], a: 1, explanation: 'Bolsheviks and the Petrograd Soviet moved headquarters from the Tauride Palace to the Smolny Institute.' },
    ],
    exam_practice: {
      q1_inference: {
        question: 'Give two things you can infer from Source C (John Reed’s eyewitness account) about the Bolshevik seizure of power in October 1917.',
        source_letter: 'C',
        tier_l1: 'The source shows ordinary people went shopping while few soldiers defended the Winter Palace.',
        tier_l2:
          '<p>First, I can infer that the Bolshevik takeover involved minimal street disruption across much of Petrograd, shown by “streetcars still rattled past brightly lit cinemas and ladies in furs shopping”.</p><p>Second, I can infer that Provisional Government defences had practically melted away, backed by “nobody stopped us; inside, exhausted cadets were drifting home.”</p>',
      },
      q2_explain: {
        question: 'Explain why the Bolsheviks were able to seize power in October 1917.',
        stimulus: ['The role of Trotsky', 'Lenin’s leadership'],
        tier_l1: 'They won because Lenin made smart promises and Trotsky commanded the Red Guards at the Winter Palace.',
        tier_l2:
          '<p>One reason was Lenin’s leadership, as his April Theses offered Peace, Bread and Land. Another reason was Trotsky, who led Red Guards in taking over the Winter Palace.</p>',
        tier_l4:
          '<p>First, <strong>Lenin’s leadership</strong> gave the Bolsheviks political clarity and timing that no rival matched. Returning in April 1917, his April Theses ended cooperation with the Provisional Government behind crisp slogans (“Peace, Bread and Land” and “All Power to the Soviets”), multiplying membership tenfold by autumn. In October, Lenin returned secretly to win a 10–2 Central Committee vote against hesitant colleagues like Zinoviev and Kamenev, insisting on striking before the Soviet Congress opened.</p><p>Second, the <strong>role of Leon Trotsky</strong> turned political willpower into bloodless execution. As Chairman of the Petrograd Soviet and its Military Revolutionary Committee (MRC), Trotsky legally armed Red Guards, gained Petrograd garrison backing, and smoothly occupied bridges, telegraph offices, railways, and the Winter Palace on 24–25 October signalled by the cruiser Aurora.</p><p>Third, beyond the stimulus bullets, <strong>Provisional Government weaknesses</strong> and rival errors cleared their path. Following the 400,000-casualty June Offensive and August Kornilov Revolt, Kerensky possessed few loyal defenders beyond cadets and the Women’s Battalion, while Mensheviks and moderate SRs walked out of the Soviet Congress—leaving Lenin free to announce Sovnarkom unopposed.</p>',
      },
    },
    four_corners: [
      { corner: 'Agree Strongly', statement: 'Trotsky’s MRC military planning was more decisive than Lenin’s speeches in seizing Petrograd.' },
      { corner: 'Agree', statement: 'Without the April Theses (“Peace, Bread and Land”), Bolsheviks would have stayed a fringe minority.' },
      { corner: 'Disagree', statement: 'The Menshevik/SR walkout from Smolny gifted power to Lenin as much as Red Guard rifles.' },
      { corner: 'Disagree Strongly', statement: 'October 1917 was a genuine mass worker uprising across all Russia, not just a Petrograd coup.' },
    ],
    standoff: {
      title: 'Was October 1917 Lenin & Trotsky’s Triumph or Kerensky’s Collapse?',
      side_a: { label: 'Bolshevik Will & Organisation', points: ['April Theses win mass backing', 'Lenin forces 10–2 coup vote', 'Trotsky’s MRC seizes city hubs smoothly'] },
      side_b: { label: 'Provisional Vacuum & Walkout', points: ['Garrison troops back Soviet or stay neutral', 'Only cadets & Women’s Battalion defend Palace', 'Menshevik/SR walkout hands Congress to Lenin'] },
    },
  },
];

module.exports = KT1_LESSONS;
