/**
 * Part 3 (KT3) Lesson Data (Lessons 9–12)
 * AQA GCSE (9–1) History Paper 1 Section B (8145/1B/A):
 * Conflict and Tension: The First World War, 1894–1918
 */

const KT3_LESSONS = [
  // ==========================================================================
  // LESSON 9 (KT 3.1): Changes in the Allied Forces: Russia & USA (1917–1918)
  // ==========================================================================
  {
    id: 'lesson_3_1',
    num: '09',
    ktNum: 3,
    prefix: 'KT 3.1',
    thematic_strand: '1917–1918 Turning Points & Allied Victory',
    title: 'KT 3.1: Changes in the Allied Forces: Bolshevik Revolution, Brest-Litovsk & US Entry (1917–1918)',
    enquiry: 'How did Russia’s withdrawal and the entry of the USA transform the balance of the war in 1917–1918?',
    datesBadge: '1917–Mar 1918',
    topicLabel: 'Part 3 (KT3): Ending the War, 1917–1918',
    specification_anchor:
      '3.1 Changes in the Allied Forces: Consequences of the Bolshevik Revolution (November 1917) and Russia’s withdrawal via the Treaty of Brest-Litovsk (March 1918); Reasons for the entry of the USA (April 1917): unrestricted submarine warfare and the Zimmermann Telegram; Impact of US entry: Woodrow Wilson, fresh manpower, finance, industrial supplies, and Allied morale.',
    learning_objective:
      'Analyse why the Bolshevik Revolution removed Russia via Brest-Litovsk, why the USA declared war in April 1917, and how American manpower, finance, supplies, and Woodrow Wilson transformed Allied morale.',
    banner_image: '/images/aqa_conflict_ww1/l09_banner_us_doughboys_france_1918.jpg',
    banner_caption:
      'Officers of the American 30th Infantry Division at Montbrehain, France in 1918; fresh US troops and supplies tipped the balance after Russia’s collapse (Public Domain).',
    bridges: ['Bolsheviks Nov 1917', 'Brest-Litovsk', 'Zimmermann Note', 'USA Enters Apr 1917', 'Manpower & Morale'],
    stages: [
      {
        stage: 1,
        date: 'Nov 1917',
        title: 'Consequences of the Bolshevik Revolution',
        tag: '🚩 BOLSHEVIK REVOLUTION',
        actor: 'Vladimir Lenin & the Bolsheviks',
        trigger: 'Bolshevik Revolution (November 1917), seizing power on a promise of peace.',
        desc: 'Bolshevik Revolution (November 1917) • Lenin • Peace, Land, Bread • Eastern Front ends',
        connective: 'Ended Russian resistance in the east and handed Germany a brief window to attack France.',
        question: 'What were the military consequences of the November 1917 Bolshevik Revolution?',
        level_4:
          'When Vladimir Lenin’s Bolsheviks seized power in November 1917 promising peace, Russia stopped fighting on the Eastern Front, freeing hundreds of thousands of German soldiers to move west.',
        image: '/images/aqa_conflict_ww1/l09_b1_petrograd_bolshevik_1917.jpg',
        image_alt: '1917 archival photograph of armed Bolshevik Red Guards marching through Petrograd during the Russian Revolution',
        caption:
          'Armed Bolshevik Red Guards in Petrograd in late 1917; Lenin’s takeover pulled exhausted Russia out of the First World War (Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Nov 1917 • Peace, Land, Bread',
        vss_html:
          'The <strong>Bolshevik Revolution (November 1917)</strong> ended Russia’s war effort, freeing German armies for the Western Front.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Three years of staggering casualties, hunger, and frozen transport shattered Tsarist Russia. After Tsar Nicholas II abdicated in March 1917, a temporary government tried to keep fighting—triggering mass army desertions. In the <strong>Bolshevik Revolution (November 1917)</strong>, Vladimir Lenin and his Bolshevik Party seized power in Petrograd, promising desperate soldiers and peasants "Peace, Land, and Bread".',
          '<span class="para-ref">[1.2]</span> The immediate consequences hit the Allies hard. Lenin ordered a ceasefire on the Eastern Front and began Russia’s withdrawal from the war. For the first time since 1914, Germany escaped a two-front war—freeing nearly a million German troops and heavy guns to shift west.',
        ],
      },
      {
        stage: 2,
        date: '3 Mar 1918',
        title: 'The Harsh Treaty of Brest-Litovsk',
        tag: '📜 BREST-LITOVSK',
        actor: 'Bolshevik Russia & Imperial Germany',
        trigger: 'Treaty of Brest-Litovsk (March 1918), stripping Russia of vast western lands.',
        desc: 'Treaty of Brest-Litovsk (March 1918) • Ukraine & Baltic lost • Allied warning',
        connective: 'Showed Britain and France how mercilessly Germany treated defeated nations.',
        question: 'Why did the March 1918 Treaty of Brest-Litovsk alarm Britain and France?',
        level_4:
          'Signed in March 1918, the Treaty of Brest-Litovsk forced Russia to surrender a third of its population and fertile farmland to Germany, freeing German divisions west while proving Germany sought total domination.',
        image: '/images/aqa_conflict_ww1/l09_b2_brest_litovsk_1918.jpg',
        image_alt: '1918 official map annexed to the Treaty of Brest-Litovsk showing the new frontier stripping Baltic and western lands from Russia',
        caption:
          'Official 1918 boundary map annexed to the Treaty of Brest-Litovsk, marking the massive western territories Russia was forced to surrender (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'CONSEQUENCES OF BREST-LITOVSK (MARCH 1918)',
          steps: [
            { label: 'Russia Lost', sub1: '34% population &', sub2: '80% coal/iron mines' },
            { label: '50+ Divisions', sub1: 'German troops', sub2: 'shifted to France' },
            { label: 'Allied Resolve', sub1: 'Saw how harsh a', sub2: 'German victory was' },
          ],
        },
        vss_stat: 'Mar 1918 • 1/3 of Russia Lost',
        vss_html:
          'Under the <strong>Treaty of Brest-Litovsk (March 1918)</strong>, Russia surrendered vast western territories and Germany moved troops west.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> When Russian delegates stalled talks, German armies marched deeper into Russia, forcing Lenin to accept the punishing <strong>Treaty of Brest-Litovsk (March 1918)</strong>. Under its terms, Russia lost Ukraine, Poland, Finland, and the Baltic states—around a third of Russia’s population, half its farmland, and most of its coal and iron mines.',
          '<span class="para-ref">[2.2]</span> Germany’s eastern triumph seemed terrifying in London and Paris. Over fifty German divisions boarded trains for the Western Front just in time for spring 1918. Yet Brest-Litovsk also hardened Allied determination: seeing how brutally Germany treated a beaten rival convinced Britain and France they must never accept a German peace.',
        ],
      },
      {
        stage: 3,
        date: 'Jan–Apr 1917',
        title: 'Why the USA Entered the War: U-Boats & Zimmermann',
        tag: '🇺🇸 WHY USA ENTERED',
        actor: 'President Woodrow Wilson, Arthur Zimmermann & US Congress',
        trigger: 'Zimmermann Telegram & Unrestricted Submarine Warfare (1917).',
        desc: 'entry of the USA (April 1917) • unrestricted submarine warfare • Zimmermann Telegram • Mexico',
        connective: 'Shattered American neutrality and pushed Congress to declare war on 6 April 1917.',
        question: 'Why did the United States enter the war in April 1917?',
        level_4:
          'Germany provoked the USA in early 1917 by resuming unrestricted submarine warfare against American ships and sending the secret Zimmermann Telegram urging Mexico to attack Texas, New Mexico, and Arizona.',
        image: '/images/aqa_conflict_ww1/l09_b3_zimmermann_telegram_1917.jpg',
        image_alt: '1917 archival Western Union coded telegram sheet of the Zimmermann Telegram intercepted by British intelligence',
        caption:
          'Original coded Western Union sheet of the Zimmermann Telegram (January 1917), decoded by British naval intelligence to reveal Germany’s Mexico plot (Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Apr 1917 • U-Boats + Mexico Plot',
        vss_html:
          'The <strong>entry of the USA (April 1917)</strong> followed <strong>unrestricted submarine warfare</strong> and Germany’s secret <strong>Zimmermann Telegram</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> For nearly three years, President <strong>Woodrow Wilson</strong> kept the United States neutral—winning re-election in 1916 as the man who "kept us out of war". Yet two German actions in early 1917 destroyed American neutrality. First, in February 1917, Germany resumed <strong>unrestricted submarine warfare</strong>, torpedoing American merchant vessels sailing to Britain.',
          '<span class="para-ref">[3.2]</span> Second, British Room 40 codebreakers decoded Germany’s secret <strong>Zimmermann Telegram</strong>. Foreign Secretary Arthur Zimmermann offered Mexico German money to invade the United States and reclaim Texas, New Mexico, and Arizona. Outraged Americans backed Wilson as Congress declared war on 6 April 1917.',
        ],
      },
      {
        stage: 4,
        date: '1917–1918',
        title: 'Impact of US Entry: Finance, Supplies & Manpower',
        tag: '💵 FINANCE & MANPOWER',
        actor: 'General John J. Pershing & American Expeditionary Forces',
        trigger: 'US Industrial & Manpower Surge, rescuing cash-strapped Allied nations.',
        desc: 'manpower • finance • industrial supplies • 2 million doughboys',
        connective: 'Gave Britain and France endless credit, steel, destroyers, and fresh young divisions.',
        question: 'How did American finance, supplies, and manpower boost the Allied war effort?',
        level_4:
          'Even before US troops fought in large numbers, American banks saved Britain from bankruptcy with vast loans, US destroyers joined convoys, and fresh manpower reached 10,000 soldiers a day by summer 1918.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'What the USA Brought to the War',
          title: 'Four Decisive Impacts of American Entry (1917–1918)',
          default_index: 0,
          caption: 'Step through how the USA transformed Allied finance, sea defence, supplies, and front-line numbers.',
          steps: [
            {
              tab_label: '1. Finance & Supplies',
              date: 'Immediate (1917)',
              badge: 'Economic Lifeline',
              color: '#047857',
              title: 'Billions in Credit, Food, Oil & Munitions',
              prose: 'By spring 1917 Britain was nearly out of money to buy American shells and wheat. US entry unlocked $7 billion in Allied loans alongside endless steel, oil, and grain.',
              so_what: 'Prevented Allied economic collapse before a single American soldier reached the front.',
            },
            {
              tab_label: '2. Destroyers & Convoys',
              date: 'May 1917+',
              badge: 'Sea Power',
              color: '#1d4ed8',
              title: 'US Warships Helped Defeat U-Boats',
              prose: 'American destroyers joined Royal Navy escorts immediately, hunting submarines and protecting Atlantic merchant convoys.',
              so_what: 'Guaranteed safe passage for food and two million US soldiers.',
            },
            {
              tab_label: '3. Fresh Manpower & Morale',
              date: 'Summer 1918',
              badge: '2 Million Men',
              color: '#b45309',
              title: 'Healthy, Fresh Divisions Replaced Exhausted Troops',
              prose: 'By July 1918 over a million "doughboys" were in France—rising to two million by November—while Wilson’s Fourteen Points gave Allies fresh moral hope.',
              so_what: 'Convinced German commanders they had to gamble in March 1918 or lose inevitably.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: 'LOSS OF RUSSIA',
          rightHeader: 'GAIN OF THE USA',
          leftItems: [
            { title: '50+ German Divisions', sub: 'Freed to move west' },
            { title: 'Brest-Litovsk Gains', sub: 'Ukrainian grain & coal' },
          ],
          rightItems: [
            { title: 'Unlimited Finance', sub: '$7bn loans & steel/oil' },
            { title: '2 Million Doughboys', sub: 'Fresh troops & morale' },
          ],
        },
        vss_stat: '1917–18 • $7bn Loans & 2m Troops',
        vss_html:
          '<strong>Woodrow Wilson’s</strong> USA delivered fresh <strong>manpower</strong>, vast <strong>finance</strong>, <strong>industrial supplies</strong>, and renewed <strong>Allied morale</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> America’s impact was felt in money and factories months before its troops reached France. By April 1917, Britain was running out of dollars to pay for American steel and shells. Immediately, Washington extended billions in Allied <strong>finance</strong> alongside huge <strong>industrial supplies</strong> of grain, oil, trucks, and destroyers to guard Atlantic convoys.',
          '<span class="para-ref">[4.2]</span> Raising and training a huge American army took time—only 200,000 US troops were in France by late 1917. Yet by summer 1918, fresh American <strong>manpower</strong> poured ashore at 10,000 well-fed "doughboys" every day, reaching two million by November. Combined with President <strong>Woodrow Wilson’s</strong> Fourteen Points ideal of a fair post-war world, US entry electrified <strong>Allied morale</strong>.',
        ],
      },
      {
        stage: 5,
        date: 'Early 1918',
        title: 'The Strategic Race Between East and West',
        tag: '⏳ 1918 RACE',
        actor: 'Allied & German High Commands',
        trigger: 'Temporary German Numerical Edge, creating a brief spring 1918 window.',
        desc: 'temporary German advantage • race against US arrival • morale collapse in Germany',
        connective: 'Forced General Ludendorff into one desperate all-or-nothing gamble in March 1918.',
        question: 'Why did Russia’s exit and US entry leave Germany facing a narrow 1918 deadline?',
        level_4:
          'Russia’s exit gave Germany temporary troop superiority in spring 1918, yet German leaders knew two million fresh Americans arriving by summer would make defeat certain unless Germany won first.',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'gauge',
          percent: 85,
          statText: 'SPRING 18',
          gaugeLabel: 'LAST WINDOW',
          ringColor: '#b91c1c',
          fromTitle: 'GERMAN DILEMMA (EARLY 1918)',
          fromSub: 'Russia out, yet US troops arriving 10,000/day soon',
          toTitle: 'LUDENDORFF’S GAMBLE',
          toSub: 'Attack Britain & France before America dominates',
        },
        vss_stat: 'Early 1918 • One Final Window',
        vss_html:
          'Russia’s exit gave Germany a brief troop lead, forcing Berlin to gamble before US <strong>manpower</strong> flooded France.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> By January 1918, the war hung on a dramatic race against time. Russia’s collapse gave Germany a brief edge on the Western Front—about 192 German divisions facing 178 tired Allied divisions—before America’s main army arrived.',
          '<span class="para-ref">[5.2]</span> Inside Germany, meanwhile, US entry crushed civilian morale. Ordinary Germans enduring harsh blockade rationing realised their U-boat gamble had failed to starve Britain and had instead brought the world’s richest industrial giant into the fight. For German commanders Hindenburg and Ludendorff, only one desperate chance remained: smash the Allies in spring 1918 before American millions tilted the scales forever.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Lenin’s Bolshevik Decree on Peace (8 November 1917)',
        type: 'text',
        quote:
          'The Workers’ and Peasants’ Government calls upon all warring peoples and their governments to begin immediate negotiations for a just, democratic peace—without annexations and without indemnities. Let the slaughter end at once.',
        provenance: 'Adapted from Vladimir Lenin’s Decree on Peace adopted by the Second All-Russian Congress of Soviets, 8 November 1917.',
        question_badge: 'Bolshevik Aims',
        question: 'What does Source A show about why the Bolshevik Revolution immediately changed the war?',
        model_answer:
          'Source A shows Lenin’s brand-new Bolshevik government immediately appealing to end Russia’s fighting in November 1917, fulfilling its promise of peace and opening the path to the March 1918 Treaty of Brest-Litovsk.',
        context:
          'Exhausted Russian peasants and mutinous soldiers backed the Bolsheviks largely because Lenin promised an instant exit from a devastating war.',
        discussion_prompt:
          'Compare Lenin’s demand in Source A ("without annexations") with what Germany actually forced Russia to sign at Brest-Litovsk in March 1918.',
      },
      {
        letter: 'B',
        title: 'Text of the Zimmermann Telegram (16 January 1917)',
        type: 'text',
        quote:
          'We intend to begin unrestricted submarine warfare on the first of February. We shall endeavour in spite of this to keep the United States neutral. In the event of this not succeeding, we make Mexico a proposal of alliance: generous financial support and an understanding that Mexico is to reconquer the lost territory in Texas, New Mexico, and Arizona.',
        provenance: 'Decoded telegram from German Foreign Secretary Arthur Zimmermann to the German Minister in Mexico, 16 January 1917.',
        question_badge: 'US Entry Trigger',
        question: 'How does Source B explain why American anger exploded in spring 1917?',
        model_answer:
          'Source B proves Germany planned to launch unrestricted U-boat warfare while simultaneously plotting with Mexico to invade US states (Texas, New Mexico, and Arizona), leaving American neutrality impossible.',
        context:
          'British naval intelligence (Room 40) passed the decoded telegram to President Wilson in February 1917, persuading hesitant Midwestern and Western Americans to back war.',
        discussion_prompt:
          'Why did British codebreakers share Source B with President Wilson at that exact moment in February 1917?',
      },
      {
        letter: 'C',
        title: 'President Woodrow Wilson Asking Congress to Declare War (2 April 1917)',
        type: 'image',
        image: '/images/aqa_conflict_ww1/l09_src_c_wilson_congress_war_1917.jpg',
        image_alt: '1917 colour-tinted historical illustration showing President Woodrow Wilson addressing a crowded US Congress to request war against Germany',
        caption:
          'President Woodrow Wilson addressing Congress on 2 April 1917 to request a declaration of war on Germany ("The world must be made safe for democracy") (Public Domain).',
        provenance: 'Contemporary archival print depicting President Woodrow Wilson addressing a Joint Session of Congress, 2 April 1917.',
        question_badge: 'AQA Visual Source Support',
        question: 'Source C shows that entering the war had strong backing across the United States by April 1917. How do you know?',
        model_answer:
          'Source C shows packed chambers of Senators, Representatives, and spectators listening attentively to Wilson beneath the US flag; from contextual knowledge, Congress voted overwhelmingly for war four days later on 6 April after German U-boats sank US ships and the Zimmermann Telegram exposed Germany’s plot with Mexico.',
        context:
          'In this speech Wilson framed US entry as a crusade for democracy—boosting weary British and French morale immediately.',
        discussion_prompt:
          'Why did Wilson frame US entry as making "the world safe for democracy" rather than simply defending US merchant shipping?',
      },
      {
        letter: 'D',
        title: 'British War Cabinet Memo on US Financial Aid (Spring 1917)',
        type: 'text',
        quote:
          'Without immediate American Treasury loans our gold reserves cannot pay next month’s shell and wheat contracts in New York. America’s declaration of war saves the Allied purse at the twelfth hour.',
        provenance: 'Adapted from British Treasury and War Cabinet assessments of Allied finances in early 1917.',
        question_badge: 'Economic Lifeline',
        question: 'What does Source D reveal about the immediate impact of US entry before American soldiers arrived in battle?',
        model_answer:
          'Source D reveals that Britain was nearly bankrupt and unable to buy vital food and shells in early 1917, meaning US government loans rescued the Allied war economy long before US troops fought in 1918.',
        context:
          'British and French war production depended heavily on American steel, explosives, oil, and grain bought on credit.',
        discussion_prompt:
          'Why is financial support often overlooked when people think of America’s role in 1917–18, even though Source D calls it a lifeline at "the twelfth hour"?',
      },
      {
        letter: 'E',
        title: 'American Doughboy Letter After Arriving in France (Summer 1918)',
        type: 'text',
        quote:
          'The French villages look worn down to bone and shadow—old women and boys working fields alone. When our fresh, well-fed regiments march through singing, weary British Tommies and French Poilus cheer with tears in their eyes.',
        provenance: 'Adapted from letters home written by American Expeditionary Forces soldiers arriving in France, summer 1918.',
        question_badge: 'Morale & Freshness',
        question: 'What does Source E suggest about how fresh US manpower affected exhausted Allies in 1918?',
        model_answer:
          'Source E shows that healthy, well-fed American "doughboys" arriving in huge numbers in summer 1918 lifted the spirits and morale of exhausted French and British troops and civilians.',
        context:
          'Even before all US divisions were battle-hardened, their visible arrival—10,000 fresh men per day—proved Germany could never outlast the Allies.',
        discussion_prompt:
          'What are the limitations of relying on an upbeat young American soldier’s letter like Source E to judge Allied fighting effectiveness in 1918?',
      },
    ],
    vocab: [
      { term: 'Bolshevik Revolution', definition: 'November 1917 takeover in Russia led by Vladimir Lenin’s Bolsheviks, who promised peace and ended Russian fighting.' },
      { term: 'Treaty of Brest-Litovsk', definition: 'Harsh March 1918 peace treaty forcing Russia to surrender vast western lands and mines to Germany.' },
      { term: 'Unrestricted submarine warfare', definition: 'Germany’s February 1917 return to sinking all Allied and neutral ships without warning, angering the USA.' },
      { term: 'Zimmermann Telegram', definition: 'Secret January 1917 German telegram inviting Mexico to attack the USA, decoded by Britain and sparking US war entry.' },
      { term: 'Woodrow Wilson', definition: 'US President who kept America neutral until April 1917, then championed Allied victory and his Fourteen Points.' },
      { term: 'Doughboys', definition: 'Popular nickname for American Expeditionary Forces soldiers who arrived in France in 1917–18.' },
      { term: 'Allied morale', definition: 'The fighting spirit and confidence of Allied troops and civilians, transformed by US money, supplies, and troops.' },
      { term: 'Manpower', definition: 'Fresh, healthy soldiers—two million Americans reached France by November 1918 to replace exhausted Allied ranks.' },
    ],
    vocab_cloze_text:
      'After the November 1917 [Bolshevik Revolution], Russia exited the war via the [Treaty of Brest-Litovsk]. Yet Germany provoked President [Woodrow Wilson] into war in April 1917 through [Unrestricted submarine warfare] and the [Zimmermann Telegram]. Fresh US [Manpower]—nicknamed [Doughboys]—alongside vast finance lifted [Allied morale].',
    do_now: [
      { stage: 1, question: 'Which Turkish commander rallied Ottoman troops to halt ANZAC landings at Gallipoli in 1915?', answer: 'Mustafa Kemal', explanation: 'Mustafa Kemal held the high ridges until Allied withdrawal.' },
      { stage: 1, question: 'Why did failed British naval attacks in March 1915 doom the Gallipoli landings?', answer: 'They alerted Ottoman forces to fortify the cliffs', explanation: 'Mines sank Allied ships, costing Britain surprise.' },
      { stage: 2, question: 'What goods did Britain’s North Sea blockade cut off from Germany?', answer: 'Food, nitrates, oil, and rubber', explanation: 'The blockade steadily starved German industry and civilians.' },
      { stage: 2, question: 'Why was the 1916 Battle of Jutland a strategic victory for Britain?', answer: 'Germany’s High Seas Fleet never risked battle again', explanation: 'Britain’s blockade stayed intact for the rest of the war.' },
      { stage: 3, question: 'Which British passenger liner did a U-boat sink in May 1915, killing 128 Americans?', answer: 'RMS Lusitania', explanation: 'The tragedy turned American public opinion against Germany.' },
      { stage: 3, question: 'How low did British wheat supplies fall in April 1917 during unrestricted U-boat attacks?', answer: 'Barely six weeks', explanation: '860,000 tons of shipping sank in April 1917 alone.' },
      { stage: 4, question: 'What shipping system did Prime Minister Lloyd George introduce in May 1917?', answer: 'Armed merchant convoys', explanation: 'Destroyers with depth charges slashed shipping losses under 1%.' },
      { stage: 4, question: 'Which two Middle Eastern cities fell to Allied and Arab forces in 1917?', answer: 'Baghdad and Jerusalem', explanation: 'Ottoman forces retreated across Mesopotamia and Palestine.' },
      { stage: 5, question: 'Why did Russia’s Eastern Front tie down over a million German troops despite defeats?', answer: 'Vast geography and huge manpower', explanation: 'Even after Tannenberg, Russia’s 1916 Brusilov Offensive strained Germany.' },
      { stage: 5, question: 'What African burden did colonial war effort impose on local populations?', answer: 'Over a million African porters hauling supplies', explanation: 'Disease and exhaustion killed tens of thousands of carriers.' },
    ],
    quiz: [
      { stage: 1, q: 'Which party seized power in Russia during the November 1917 Bolshevik Revolution?', options: ['Lenin’s Bolsheviks', 'The German Social Democrats', 'The Tsar’s Guards', 'The Black Hand'], a: 'Lenin’s Bolsheviks', explanation: 'Vladimir Lenin led the Bolshevik takeover in November 1917.' },
      { stage: 1, q: 'What three-word slogan did Lenin’s Bolsheviks promise desperate Russians?', options: ['Peace, Land, and Bread', 'Rule Britannia', 'We Want Eight', 'Liberty, Equality, Fraternity'], a: 'Peace, Land, and Bread', explanation: 'Exhausted soldiers and peasants rallied to Lenin’s peace promise.' },
      { stage: 1, q: 'How did Russia’s ceasefire affect Germany’s two-front war?', options: ['Ended Eastern fighting and freed troops for the West', 'Forced Germany to surrender in 1917', 'Brought Japan into Berlin', 'Closed the Kiel Canal'], a: 'Ended Eastern fighting and freed troops for the West', explanation: 'Germany could now move nearly a million men westward.' },
      { stage: 1, q: 'Why had Tsarist Russia collapsed into revolution by 1917?', options: ['Staggering casualties, hunger, and broken transport', 'A British naval blockade of Moscow', 'American invasion of Siberia', 'Victory at Tannenberg'], a: 'Staggering casualties, hunger, and broken transport', explanation: 'Three years of catastrophic losses shattered Tsar Nicholas II’s regime.' },
      { stage: 2, q: 'In which month and year did Russia sign the Treaty of Brest-Litovsk?', options: ['March 1918', 'November 1917', 'April 1917', 'November 1918'], a: 'March 1918', explanation: 'Germany forced Lenin’s delegates to sign Brest-Litovsk in March 1918.' },
      { stage: 2, q: 'Which territories did Russia lose under the Treaty of Brest-Litovsk?', options: ['Ukraine, Poland, Finland, and the Baltic states', 'Siberia and Alaska', 'Austria and Bosnia', 'Alsace-Lorraine and Belgium'], a: 'Ukraine, Poland, Finland, and the Baltic states', explanation: 'Russia surrendered a third of its population and rich farmland.' },
      { stage: 2, q: 'Roughly how many German divisions transferred from east to west for spring 1918?', options: ['Over fifty divisions', 'Two battalions', 'Five hundred divisions', 'Zero divisions'], a: 'Over fifty divisions', explanation: 'Germany shifted over fifty divisions to the Western Front.' },
      { stage: 2, q: 'How did Brest-Litovsk affect British and French resolve?', options: ['Convinced them Germany sought total domination and must be beaten', 'Persuaded them to surrender', 'Ended US loans', 'Made France join Germany'], a: 'Convinced them Germany sought total domination and must be beaten', explanation: 'Allied leaders saw how ruthlessly Germany treated defeated states.' },
      { stage: 3, q: 'Which US President won re-election in 1916 hoping to keep America neutral?', options: ['Woodrow Wilson', 'Theodore Roosevelt', 'Herbert Hoover', 'Franklin Roosevelt'], a: 'Woodrow Wilson', explanation: 'Wilson sought neutrality until early 1917 German actions forced war.' },
      { stage: 3, q: 'Which German U-boat policy resumed in February 1917, angering the USA?', options: ['Unrestricted submarine warfare', 'The Convoy System', 'The Jutland Blockade', 'Naval disarmament'], a: 'Unrestricted submarine warfare', explanation: 'Sinking American merchant vessels without warning outraged US citizens.' },
      { stage: 3, q: 'What did the decoded January 1917 Zimmermann Telegram propose to Mexico?', options: ['German backing for Mexico to attack the USA and reclaim lost states', 'A Mexican trade treaty with Britain', 'Surrendering German ships to Mexico', 'Sending Mexican troops to Gallipoli'], a: 'German backing for Mexico to attack the USA and reclaim lost states', explanation: 'Germany offered Texas, New Mexico, and Arizona to Mexico.' },
      { stage: 3, q: 'In which month and year did the United States declare war on Germany?', options: ['April 1917', 'November 1917', 'March 1918', 'May 1915'], a: 'April 1917', explanation: 'Congress voted for war on 6 April 1917.' },
      { stage: 4, q: 'What immediate economic crisis did US entry rescue Britain and France from in spring 1917?', options: ['Running out of money to buy American shells and wheat', 'German occupation of London', 'Loss of India', 'Flooded coalmines in Wales'], a: 'Running out of money to buy American shells and wheat', explanation: 'US loans ($7 billion+) kept Allied war production alive.' },
      { stage: 4, q: 'How did the US Navy immediately help Britain defeat German U-boats in 1917?', options: ['Sent destroyers to escort Atlantic convoys', 'Built the Kiel Canal', 'Captured Constantinople', 'Abolished merchant ships'], a: 'Sent destroyers to escort Atlantic convoys', explanation: 'US destroyers reinforced Royal Navy convoy escorts from May 1917.' },
      { stage: 4, q: 'At roughly what daily rate did fresh US "doughboys" reach France by summer 1918?', options: ['10,000 soldiers a day', '100 soldiers a week', '1 million a day', '500 soldiers a month'], a: '10,000 soldiers a day', explanation: 'Two million Americans stood in France by November 1918.' },
      { stage: 4, q: 'How did President Woodrow Wilson’s Fourteen Points boost Allied morale?', options: ['Fair post-war world ideal electrified Allied morale', 'Promised to annex Europe', 'Ended convoy escorts', 'Backed Brest-Litovsk'], a: 'Fair post-war world ideal electrified Allied morale', explanation: 'Wilson rallied exhausted Allies behind democracy and peace.' },
      { stage: 5, q: 'What temporary advantage did Russia’s exit give Germany in early 1918?', options: ['192 German divisions faced 178 Allied divisions', 'Control of the Atlantic Ocean', 'Peace with the United States', 'Extra oil from Britain'], a: '192 German divisions faced 178 Allied divisions', explanation: 'Around 192 German divisions briefly outnumbered 178 Allied divisions.' },
      { stage: 5, q: 'How did US entry affect civilian morale inside blockaded Germany?', options: ['Crushed hope because U-boats failed and brought in America', 'Made German civilians celebrate', 'Ended the Turnip Winter', 'Doubled German bread rations'], a: 'Crushed hope because U-boats failed and brought in America', explanation: 'Hungry Germans realised their submarine gamble had backfired.' },
      { stage: 5, q: 'Why did German generals feel forced to attack in spring 1918?', options: ['To smash the Allies before American millions arrived', 'Because France had disbanded its army', 'Because Britain lifted its blockade', 'Because Russia rejoined the Allies'], a: 'To smash the Allies before American millions arrived', explanation: 'Ludendorff knew Germany’s last numerical window would close by summer.' },
      { stage: 5, q: 'How many American soldiers had arrived in France by the end of the war in November 1918?', options: ['Two million', 'Fifty thousand', 'Ten million', 'One hundred thousand'], a: 'Two million', explanation: 'Two million US troops tipped Allied reserves decisively.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'C',
        question: 'Source C shows that entering the war in April 1917 was a major national moment for the United States. How do you know? Explain your answer using Source C and your contextual knowledge. [4 marks]',
        tier_l1: 'Source C shows Woodrow Wilson speaking to a crowded room in Congress with a big US flag. This shows America supported joining the war.',
        tier_l2: 'Source C shows a historic national moment because President Woodrow Wilson stands at the rostrum beneath a huge American flag addressing packed galleries of Senators, Representatives, and guests in Congress. From contextual knowledge, Germany’s return to unrestricted submarine warfare in February 1917 and the British-decoded Zimmermann Telegram proposing a Mexican attack on US states outraged Americans, leading Congress to declare war on 6 April 1917.',
        tier_l4:
          '<p>Source C captures the overwhelming national importance of the United States’ entry into the First World War in April 1917. The contemporary print depicts President Woodrow Wilson standing beneath the American flag to address a packed Joint Session of Congress—every gallery seat filled—calling for war to make "the world safe for democracy." From contextual knowledge, Wilson had tried to maintain neutrality until Germany resumed unrestricted submarine warfare in February 1917 and British codebreakers revealed the Zimmermann Telegram urging Mexico to invade Texas, New Mexico, and Arizona—uniting Congress behind a declaration of war on 6 April 1917.</p>',
      },
      q3: {
        type: 'aqa_account_8',
        marks: 8,
        question: 'Write an account of how the events of 1917 changed the balance of forces in the First World War. [8 marks]',
        tier_l1: 'In 1917 Russia had a revolution and left the war at Brest-Litovsk, which helped Germany. At the same time, Germany sank US ships and sent the Zimmermann Telegram, so America joined the Allies and helped them win.',
        tier_l2: 'First, the November 1917 Bolshevik Revolution saw Lenin pull exhausted Russia out of the war, leading to the harsh March 1918 Treaty of Brest-Litovsk that freed over fifty German divisions to move west. Second, Germany’s February 1917 resumption of unrestricted submarine warfare and the decoded Zimmermann Telegram provoked President Woodrow Wilson and the USA into declaring war in April 1917. Finally, US loans rescued Allied finances immediately while two million American doughboys arriving by summer 1918 forced Germany into a desperate race to attack before losing permanently.',
        tier_l4:
          '<p>In 1917, two seismic political upheavals overturned the balance of power on both land and sea. First, exhaustion, hunger, and staggering casualties culminated in the Bolshevik Revolution (November 1917), bringing Vladimir Lenin to power on a promise of peace. When Germany enforced the punishing Treaty of Brest-Litovsk in March 1918—stripping Russia of Ukraine, Poland, and the Baltic states—Germany escaped its two-front nightmare and shifted over fifty divisions westward, handing Berlin a brief numerical advantage for spring 1918.</p><p>Yet Germany simultaneously triggered a fatal counterweight in the west. Desperate to starve Britain out quickly, Berlin resumed unrestricted submarine warfare in February 1917 while sending the secret Zimmermann Telegram urging Mexico to attack the United States. Outraged, President Woodrow Wilson asked Congress to declare war on 6 April 1917.</p><p>Finally, US entry transformed Allied survival and morale: American Treasury loans rescued cash-strapped Britain immediately, US destroyers reinforced May 1917 Atlantic convoys, and fresh American manpower poured into France at 10,000 doughboys a day by summer 1918—locking Germany into an unwinnable countdown unless Ludendorff won quickly.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"The entry of the USA in April 1917 was more important than Russia’s withdrawal in deciding the outcome of the First World War." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree because America brought huge loans, supplies, and two million fresh soldiers to help the Allies win. However, Russia leaving at Brest-Litovsk gave Germany a big chance in spring 1918.',
        tier_l2: 'The USA’s entry in April 1917 was more decisive in the long run because American loans saved Britain from running out of money, US destroyers helped convoys beat German U-boats, and two million fresh American doughboys plus Woodrow Wilson’s leadership boosted Allied morale while crushing German hopes. On the other hand, Russia’s Bolshevik Revolution and the March 1918 Treaty of Brest-Litovsk gave Germany over fifty extra divisions to launch the dangerous 1918 Spring Offensive. Overall, Russia’s exit only gave Germany a short-lived gamble, while American strength sealed Allied victory.',
        tier_l4:
          '<p>There is compelling evidence that the entry of the United States in April 1917 proved far more decisive to the war’s final outcome than Russia’s withdrawal. Provoked by unrestricted submarine warfare and the Zimmermann Telegram, President Woodrow Wilson’s entry immediately transformed Allied staying power before a single US battalion fought. American Treasury loans—eventually exceeding $7 billion—saved cash-strapped Britain and France from bankruptcy, while US steel, grain, and oil sustained war production and American destroyers reinforced the May 1917 convoy triumph. Above all, by summer 1918 fresh US manpower arrived at 10,000 healthy doughboys daily (reaching two million by November), inspiring weary French and British armies while shattering German civilian morale.</p><p>Nonetheless, Russia’s departure after the November 1917 Bolshevik Revolution profoundly shaped the war’s dramatic climax in 1918. Lenin’s ceasefire and the brutal March 1918 Treaty of Brest-Litovsk surrendered a third of Russia’s population and freed over fifty battle-hardened German divisions to race westwards. That windfall briefly handed Germany a 192-to-178 division edge—making Ludendorff’s March 1918 Spring Offensive possible and coming perilously close to splitting British and French armies.</p><p>Yet even Russia’s exit paradoxically aided Allied victory in two ways. First, seeing Germany’s merciless treatment of Russia at Brest-Litovsk convinced Britain and France they had to fight to total victory rather than accept an unjust peace. Second, Germany kept nearly a million soldiers tied down policing conquered Ukraine and eastern lands, while Ludendorff’s rushed Spring Offensive—launched solely to beat the arriving American millions—exhausted Germany’s remaining shock troops.</p><p>In truth, both 1917 shifts worked together as cause and countdown: Russia’s collapse gave Berlin a fleeting tactical opportunity, while America’s arrival guaranteed that if Germany failed to win by July 1918, Allied victory became mathematically certain.</p><p>Overall, US entry was clearly more decisive than Russian withdrawal: Brest-Litovsk merely bought Germany one desperate spring gamble, whereas American finance, convoys, morale, and two million fresh troops ensured Allied victory in 1918.</p>',
      },
    },
    four_corners: {
      prompt: 'Which contribution from US entry in 1917–18 mattered most to Allied victory?',
      corners: [
        { label: 'Finance & Industrial Supplies', summary: 'Saved Britain from bankruptcy and fed Allied factories.' },
        { label: 'Destroyers & Convoy Aid', summary: 'Helped slash U-boat sinkings and guard Atlantic lifelines.' },
        { label: 'Two Million Fresh Doughboys', summary: 'Replaced exhausted Allied manpower in summer 1918.' },
        { label: 'Allied Morale & Wilson’s Vision', summary: 'Convinced Allies—and Germans—that Germany could not outlast the West.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 10 (KT 3.2): Military Developments in 1918: The Spring Offensive
  // ==========================================================================
  {
    id: 'lesson_3_2',
    num: '10',
    ktNum: 3,
    prefix: 'KT 3.2',
    thematic_strand: '1917–1918 Turning Points & Allied Victory',
    title: 'KT 3.2: Military Developments in 1918: Ludendorff’s Spring Offensive (March–July 1918)',
    enquiry: 'Why did Ludendorff’s 1918 Spring Offensive win dramatic early gains before collapsing in July?',
    datesBadge: 'Mar–Jul 1918',
    topicLabel: 'Part 3 (KT3): Ending the War, 1917–1918',
    specification_anchor:
      '3.2 Military developments in 1918 — The Spring Offensive: Ludendorff’s Spring Offensive (Operation Michael, March–July 1918) using troops freed from the Eastern Front; Stormtrooper tactics, initial breakthroughs, overstretched supply lines, heavy German casualties, and defeat at the Second Battle of the Marne.',
    learning_objective:
      'Explain why Ludendorff launched the 1918 Spring Offensive, how stormtrooper tactics broke stalemate initially, and why overstretched supplies, heavy casualties, and the Second Battle of the Marne defeated it.',
    banner_image: '/images/aqa_conflict_ww1/l10_banner_german_stormtroopers_1918.jpg',
    banner_caption:
      'German stormtroopers (Sturmtruppen) equipped with steel helmets, stick grenades, and light gear for rapid infiltration during 1918 (NARA / Public Domain).',
    bridges: ['Eastern Troops', 'Stormtroopers', 'Operation Michael', 'Supply Stretch', 'Second Marne'],
    stages: [
      {
        stage: 1,
        date: 'Mar 1918',
        title: 'Ludendorff’s Gamble & Troops From the East',
        tag: '🎲 LUDENDORFF’S GAMBLE',
        actor: 'General Erich Ludendorff & German High Command',
        trigger: 'Transfer of 50+ Eastern Front Divisions, creating Germany’s final offensive.',
        desc: 'Ludendorff • Spring Offensive • troops freed from the Eastern Front • beat US arrival',
        connective: 'Launched Germany’s all-or-nothing blow before summer American reinforcements arrived.',
        question: 'Why did General Ludendorff launch the German Spring Offensive in March 1918?',
        level_4:
          'Using over fifty divisions freed from the Eastern Front by Brest-Litovsk, General Ludendorff launched the March 1918 Spring Offensive to split British and French armies before two million US troops arrived.',
        image: '/images/aqa_conflict_ww1/ki_erich_ludendorff.jpg',
        image_alt: '1918 archival portrait of German Quartermaster-General Erich Ludendorff in spiked Pickelhaube helmet and medals',
        caption:
          'General Erich Ludendorff (1918), architect of Germany’s desperate March–July 1918 Spring Offensive gamble (CC BY-SA 4.0).',
        vss_mode: 'photo',
        vss_stat: 'Mar 1918 • 50+ Eastern Divisions',
        vss_html:
          'Using troops freed from the <strong>Eastern Front</strong>, <strong>Ludendorff</strong> launched the <strong>Spring Offensive</strong> before US armies massed.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> By March 1918, Germany’s top commander General Erich <strong>Ludendorff</strong> faced a stark truth: Germany was starving under Britain’s blockade, Austria-Hungary was crumbling, and American troops were landing daily in France. Yet Russia’s collapse at Brest-Litovsk had given Berlin one final gift—over fifty battle-ready divisions freed from the <strong>Eastern Front</strong>.',
          '<span class="para-ref">[1.2]</span> Moving swiftly, Ludendorff assembled nearly two million men using troops freed from the east for his <strong>Spring Offensive</strong> (March–July 1918). He aimed to drive a wedge between British and French forces on the Somme and push Britain toward Channel ports before American numbers crushed Germany.',
        ],
      },
      {
        stage: 2,
        date: '21 Mar–Apr 1918',
        title: 'Stormtrooper Tactics & Operation Michael’s Breakthrough',
        tag: '⚡ STORMTROOPERS',
        actor: 'German Sturmtruppen & British Fifth Army',
        trigger: 'Operation Michael (21 March 1918), shattering three years of trench deadlock.',
        desc: 'Operation Michael • stormtrooper tactics • initial breakthroughs • 40-mile advance',
        connective: 'Restored open warfare across northern France for the first time since 1914.',
        question: 'How did stormtrooper tactics achieve breakthroughs in Operation Michael?',
        level_4:
          'After a short five-hour hurricane barrage, lightly armed German stormtrooper squads used morning fog to bypass strongpoints and hit rear headquarters, advancing forty miles across Operation Michael’s Somme front.',
        image: '/images/aqa_conflict_ww1/l10_b2_operation_michael_1918.jpg',
        image_alt: 'Historical campaign map showing the deep westward German bulge toward Amiens during Operation Michael in March–April 1918',
        caption:
          'Map of Operation Michael (March–April 1918), showing the sweeping forty-mile German advance across the old Somme battlefield toward Amiens (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'STORMTROOPER TACTICS IN OPERATION MICHAEL',
          steps: [
            { label: '5-Hour Barrage', sub1: 'Short surprise', sub2: 'smoke & gas storm' },
            { label: 'Stormtroopers', sub1: 'Small fast squads', sub2: 'bypassed strongpoints' },
            { label: '40 Miles Won', sub1: 'Reclaimed 1916–17', sub2: 'ground in days' },
          ],
        },
        vss_stat: '21 Mar 1918 • 40 Miles in Weeks',
        vss_html:
          'During <strong>Operation Michael</strong>, German <strong>stormtrooper tactics</strong> achieved massive <strong>initial breakthroughs</strong> across the Somme.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> At dawn on 21 March 1918, Ludendorff opened <strong>Operation Michael</strong> with brilliant new <strong>stormtrooper tactics</strong>. Instead of week-long bombardments that warned defenders, German guns unleashed a sudden five-hour hurricane storm of high explosive, smoke, and gas onto British trenches shrouded in thick spring fog.',
          '<span class="para-ref">[2.2]</span> Behind the smoke crept elite <strong>stormtrooper</strong> squads carrying flamethrowers, light machine guns, and grenades. Slipping around strongpoints, they cut phone lines and overran artillery guns from behind. Within days, these initial breakthroughs carried Germans forty miles toward Amiens, bringing Paris under shellfire.',
        ],
      },
      {
        stage: 3,
        date: 'Apr–Jun 1918',
        title: 'Overstretched Supply Lines & Temptation of Allied Stores',
        tag: '🥖 SUPPLY COLLAPSE',
        actor: 'Exhausted German Infantry & Quartermasters',
        trigger: 'Supply Chain Breakdown, trapping stormtroopers ahead of food and guns.',
        desc: 'overstretched supply lines • horse & shell shortages • looting British depots • salient trap',
        connective: 'Turned dazzling territorial gains into vulnerable, starving salients.',
        question: 'Why did overstretched supply lines stall Ludendorff’s rapid German advance?',
        level_4:
          'Advancing stormtroopers outran heavy artillery and food carts across shell-cratered Somme wasteland, while starving German soldiers halted to raid well-stocked British depots—creating dangerous exposed bulges.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Why the Spring Offensive Stalled',
          title: 'How Early Success Created Fatal Weaknesses (March–July 1918)',
          default_index: 0,
          caption: 'Step through why Ludendorff’s tactical breakthroughs turned into strategic traps.',
          steps: [
            {
              tab_label: '1. Outran Guns & Food',
              date: 'Supply Failure',
              badge: 'Cratered Land',
              color: '#b45309',
              title: 'No Trucks or Petrol to Cross Old Somme Craters',
              prose: 'Unlike Allied armies backed by American lorries, Germany lacked fuel and horses. Stormtroopers outran artillery and bread wagons across blasted 1916 Somme mud.',
              so_what: 'Left advanced troops starving and unprotected against Allied counter-fire.',
            },
            {
              tab_label: '2. Looting Allied Depots',
              date: 'Shocking Contrast',
              badge: 'Morale Blow',
              color: '#b91c1c',
              title: 'Starving Troops Discovered Allied Plenty',
              prose: 'Hungry German soldiers broke discipline to feast on captured British white bread, tinned beef, boots, and wine—realising Allied armies were nowhere near starving.',
              so_what: 'Shattered German officers’ propaganda that Britain was starving under U-boats.',
            },
            {
              tab_label: '3. Exposed Salients',
              date: 'Tactical Trap',
              badge: '800k Losses',
              color: '#991b1b',
              title: 'Elite Stormtroopers Bled Out',
              prose: 'Because Ludendorff switched attacks wildly from Amiens to Flanders to the Marne without clear goals, Germany lost 800,000 casualties—mostly irreplaceable stormtroopers.',
              so_what: 'Left Germany holding weak, thinly defended bulges when Allies struck back.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: 'STORMTROOPER GAINS',
          rightHeader: 'WHY IT BROKE DOWN',
          leftItems: [
            { title: '40 Miles Captured', sub: 'Broke 1914–17 stalemate' },
            { title: 'Threatened Amiens', sub: 'Shelled Paris from afar' },
          ],
          rightItems: [
            { title: 'Supply Lines Snapped', sub: 'No lorries across craters' },
            { title: '800,000 Casualties', sub: 'Irreplaceable elites lost' },
          ],
        },
        vss_stat: 'Spring 1918 • 800,000 German Casualties',
        vss_html:
          '<strong>Overstretched supply lines</strong> and <strong>heavy German casualties</strong> left starving stormtroopers trapped in exposed bulges.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Yet Ludendorff’s dazzling map arrows hid a fatal flaw: <strong>overstretched supply lines</strong>. Germany had almost no petrol lorries or healthy horses left under Britain’s blockade. Advancing forty miles across the churned-up craters of the 1916 Somme battlefield left exhausted stormtroopers far ahead of their artillery, ammunition, and field kitchens.',
          '<span class="para-ref">[3.2]</span> Worse still, starving German troops breaking into captured British dumps found mountains of white bread, jam, and boots—shattering German claims that U-boats had starved Britain. Exhausted units stopped to loot and eat, while Ludendorff switched attacks piecemeal without seizing vital rail hubs like Amiens.',
        ],
      },
      {
        stage: 4,
        date: 'Mar–Jul 1918',
        title: 'Heavy German Casualties & Allied Unity Under Foch',
        tag: '📉 MANPOWER DRAIN',
        actor: 'German Army, Marshal Foch & Haig',
        trigger: 'Appointment of Marshal Ferdinand Foch (March 1918), uniting Allied command.',
        desc: 'heavy German casualties • 800,000 lost • Haig Backs to the Wall • Marshal Foch',
        connective: 'Turned Germany’s finest surviving assault troops into irreplaceable losses while Allies united.',
        question: 'How did 1918 casualties weaken Germany while uniting Allied command under Foch?',
        level_4:
          'Germany suffered roughly 800,000 casualties—losing its finest trained stormtroopers and leaving raw teenage recruits behind—while Allied panic forced Britain, France, and the USA to unite under Marshal Foch.',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'gauge',
          percent: 80,
          statText: '800,000',
          gaugeLabel: 'GERMAN LOSSES',
          ringColor: '#b91c1c',
          fromTitle: 'ELITE ASSAULT COST',
          fromSub: 'Best German troops died leading open-field charges',
          toTitle: 'ALLIED RESPONSE',
          toSub: 'Foch named Supreme Commander; US divisions rushed up',
        },
        vss_stat: 'Mar–Jul 1918 • Best Soldiers Lost',
        vss_html:
          '<strong>Heavy German casualties</strong> cost Germany 800,000 soldiers while shocking Britain and France into unified command.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Fighting outside deep trenches proved terribly expensive for Germany. Because elite stormtroopers led every assault in the open, they absorbed the worst machine-gun and air-bombing losses. Between March and July 1918, Germany suffered roughly 800,000 <strong>heavy German casualties</strong>—wiping out its bravest veteran troops and leaving tired teenagers and elderly reservists to hold stretched new lines.',
          '<span class="para-ref">[4.2]</span> Meanwhile, the emergency shocked Britain and France into fixing their biggest weakness: divided command. On 26 March at Doullens, British, French, and US leaders appointed French Marshal Ferdinand Foch as Allied Supreme Commander. As Haig rallied British troops with his "Backs to the Wall" order, fresh American divisions arrived to reinforce French lines.',
        ],
      },
      {
        stage: 5,
        date: '15 Jul–6 Aug 1918',
        title: 'Defeat at the Second Battle of the Marne',
        tag: '🛑 SECOND MARNE',
        actor: 'French, American, British & German Forces',
        trigger: 'Second Battle of the Marne (July 1918), breaking Germany’s last offensive.',
        desc: 'Second Battle of the Marne • July 1918 • Franco-American counterattack • initiative shifts',
        connective: 'Handed permanent military initiative to Marshal Foch and the Allies for the rest of 1918.',
        question: 'Why was Germany’s defeat at the Second Battle of the Marne (July 1918) decisive?',
        level_4:
          'When Ludendorff launched one last attack across the Marne in July 1918, French, American, and British troops halted the exhausted Germans and smashed their flank, permanently handing the initiative to the Allies.',
        image: '/images/aqa_conflict_ww1/l10_b4_second_marne_1918.jpg',
        image_alt: 'Military operations map of the Franco-American counterattack at the Second Battle of the Marne, 18 July to 6 August 1918',
        caption:
          'Campaign map of the Second Battle of the Marne (July–August 1918), where Foch’s Franco-American counter-attack broke Germany’s final offensive (Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Jul 1918 • Germany’s Final Attack Broken',
        vss_html:
          'Defeat at the <strong>Second Battle of the Marne (July 1918)</strong> broke Germany’s offensive power for good.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> By mid-July 1918, Ludendorff staked everything on one final blow across the River Marne, just thirty-five miles from Paris. Yet French intelligence spotted the build-up, and influenza alongside hunger had hollowed out German regiments. When Germans crossed the Marne on 15 July, Allied artillery smashed their river bridges.',
          '<span class="para-ref">[5.2]</span> Three days later, Foch unleashed a devastating counter-attack led by French troops, British divisions, 350 Renault tanks, and over 250,000 fresh American soldiers. At the <strong>Second Battle of the Marne</strong>, German forces were driven back in confusion with 168,000 further losses. Germany had shot its final bolt—and from August 1918 onward, the Allies never stopped advancing.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'General Sir Douglas Haig’s "Backs to the Wall" Special Order (11 April 1918)',
        type: 'text',
        quote:
          'There is no other course open to us but to fight it out! Every position must be held to the last man: there must be no retirement. With our backs to the wall and believing in the justice of our cause, each one of us must fight on to the end.',
        provenance: 'Special Order of the Day issued by Field Marshal Sir Douglas Haig to all British troops in Flanders, 11 April 1918.',
        question_badge: 'Allied Emergency',
        question: 'What does Source A reveal about how close Germany’s Spring Offensive came to breaking the British army?',
        model_answer:
          'Source A reveals genuine panic at British headquarters in April 1918, as Haig forbade any further retreat with German forces dangerously close to the vital Channel ports after Operation Michael’s forty-mile advance.',
        context:
          'Issued during Germany’s second spring blow (Operation Georgette) along the River Lys, Haig’s dramatic order signalled both grave peril and grim British determination to hold until US troops arrived.',
        discussion_prompt:
          'Why was it unusual for a British commander like Haig to issue such an emotional "backs to the wall" appeal to ordinary soldiers?',
      },
      {
        letter: 'B',
        title: 'German Soldier Herbert Sulzbach Describes Captured British Stores (Spring 1918)',
        type: 'text',
        quote:
          'We broke into British canteens and stared in disbelief. Case upon case of white flour, corned beef, tinned butter, jam, and fine woollen boots lay stacked to the roof! At home our wives queue for rotten turnips while we were told England is starving!',
        provenance: 'Adapted from diaries of German front-line soldiers advancing across the Somme sector during Operation Michael, March–April 1918.',
        question_badge: 'Morale & Supply Shock',
        question: 'How does Source B help explain why the German Spring Offensive lost momentum?',
        model_answer:
          'Source B shows two fatal blows to Germany’s attack: starving soldiers stopped advancing to raid rich British food dumps, and seeing Allied abundance shattered German belief in wartime propaganda that Britain was collapsing.',
        context:
          'Britain’s May 1917 convoy victory had kept British forces well fed even while Britain’s North Sea blockade starved Germany’s home front.',
        discussion_prompt:
          'Why did discovering tinned meat and white bread in British trenches damage German soldiers’ will to fight harder than enemy bullets?',
      },
      {
        letter: 'C',
        title: 'British Officer Recalls Stormtrooper Fog Tactics on 21 March 1918',
        type: 'text',
        quote:
          'Thick mist hid everything beyond twenty yards. Suddenly out of the grey fog came small knots of German stormtroopers carrying light machine guns, slipping straight past our isolated pillboxes without stopping—until firing erupted behind our gun pits.',
        provenance: 'Adapted from British Fifth Army eyewitness accounts of the opening day of Operation Michael, 21 March 1918.',
        question_badge: 'Stormtrooper Tactics',
        question: 'How does Source C explain why German stormtroopers broke British defences so rapidly in March 1918?',
        model_answer:
          'Source C explains that stormtroopers used dense morning fog and light portable weapons to bypass tough front-line pillboxes and strike gunners and headquarters from behind rather than charging in slow lines.',
        context:
          'Trained specially for rapid infiltration behind brief five-hour barrages, stormtrooper tactics stunned Allied defences—yet those elite units suffered unsustainable casualties in open ground.',
        discussion_prompt:
          'Compare stormtrooper infiltration in Source C with British infantry tactics on 1 July 1916—what made the 1918 German method so much more effective?',
      },
      {
        letter: 'D',
        title: 'German General Staff Assessment After the Second Battle of the Marne (July 1918)',
        type: 'text',
        quote:
          'Our assault divisions are burned out, depleted by influenza and eight hundred thousand casualties since March. Fresh American divisions strike our exposed Marne salient alongside French tanks. Hope of winning the war by arms has vanished.',
        provenance: 'Adapted from senior German High Command situation assessments following the defeat at the Second Battle of the Marne, late July 1918.',
        question_badge: 'Turning Point 1918',
        question: 'What does Source D suggest was the lasting impact of the Second Battle of the Marne?',
        model_answer:
          'Source D confirms that after losing 800,000 men since March and failing at the Second Marne against fresh US and French forces, German commanders realised Germany could no longer win the war militarily.',
        context:
          'Even before Britain struck at Amiens in August 1918, the Second Battle of the Marne ended Germany’s last capacity to attack on the Western Front.',
        discussion_prompt:
          'If German generals already suspected victory had vanished in late July 1918, why did fighting continue for nearly four more bloody months until November?',
      },
      {
        letter: 'E',
        title: 'French Citizen Watches US and French Troops Counter-Attack at the Marne (July 1918)',
        type: 'text',
        quote:
          'For weeks we packed carts ready to flee Paris as German big shells crashed into the streets. Then on 18 July young Americans in broad-brimmed hats surged past beside French blue coats and agile light tanks—and for the first time in four years, Paris cheered.',
        provenance: 'Adapted from Parisian eyewitness memoirs and press reports during the Franco-American counter-offensive on the Marne, July 1918.',
        question_badge: 'Allied Combined Action',
        question: 'How useful is Source E for understanding the role of the USA and unified Allied command in July 1918?',
        model_answer:
          'Source E is useful for showing how fresh American divisions fought directly alongside French troops and tanks under Foch’s unified command to save Paris in July 1918, though as a celebratory civilian memoir it overlooks earlier Allied panic and British defensive battles in Flanders.',
        context:
          'Under Marshal Foch’s coordination, nine US divisions fought alongside French and British corps at the Second Battle of the Marne, proving America’s decisive combat weight.',
        discussion_prompt:
          'Why did Marshal Foch’s appointment as Supreme Commander matter so much when coordinating French, British, and newly arrived US divisions?',
      },
    ],
    vocab: [
      { term: 'Ludendorff', definition: 'German Quartermaster-General Erich Ludendorff, who directed Germany’s 1918 Spring Offensive gamble.' },
      { term: 'Spring Offensive', definition: 'Germany’s massive March–July 1918 Western Front assault aimed at beating the Allies before US armies massed.' },
      { term: 'Operation Michael', definition: 'Opening German Spring Offensive launched on 21 March 1918 that pushed forty miles across the Somme.' },
      { term: 'Stormtrooper tactics', definition: 'Lightly armed elite German assault squads (Sturmtruppen) using fog and short barrages to bypass strongpoints.' },
      { term: 'Overstretched supply lines', definition: 'Advances moving faster than food, shells, and heavy artillery could cross ruined Somme craters.' },
      { term: 'Marshal Ferdinand Foch', definition: 'French commander appointed Supreme Allied Commander in March 1918 to unite British, French, and US strategy.' },
      { term: 'Second Battle of the Marne', definition: 'July 1918 turning point where Franco-American and British forces shattered Germany’s final offensive.' },
      { term: 'Salient', definition: 'An exposed outward bulge in a battle line, vulnerable to enemy counter-attacks from three sides.' },
    ],
    vocab_cloze_text:
      'Using troops freed from the east, [Ludendorff] launched the 1918 [Spring Offensive] starting with [Operation Michael]. Using [Stormtrooper tactics], German forces advanced forty miles before [Overstretched supply lines] and 800,000 casualties trapped them in an exposed [Salient]. United under [Marshal Ferdinand Foch], Allied forces broke Germany at the [Second Battle of the Marne].',
    do_now: [
      { stage: 1, question: 'Which political party seized power in Russia during the November 1917 revolution?', answer: 'Lenin’s Bolsheviks', explanation: 'Lenin promised "Peace, Land, and Bread" to end Russian fighting.' },
      { stage: 1, question: 'How did the Bolshevik Revolution immediately help German planners on the Western Front?', answer: 'Ended Eastern fighting and freed troops west', explanation: 'Germany no longer faced a deadly two-front war.' },
      { stage: 2, question: 'Which harsh March 1918 treaty took Russia out of the First World War?', answer: 'The Treaty of Brest-Litovsk', explanation: 'Russia lost a third of its population and fertile Ukraine.' },
      { stage: 2, question: 'Roughly how many German divisions shifted from east to west after Brest-Litovsk?', answer: 'Over fifty divisions', explanation: 'Transferred troops gave Germany a brief spring 1918 edge.' },
      { stage: 3, question: 'Which two German actions provoked the USA into declaring war in April 1917?', answer: 'Unrestricted U-boats and the Zimmermann Telegram', explanation: 'Germany sank US ships and urged Mexico to invade US states.' },
      { stage: 3, question: 'Which US President led America into the war promising to make the world safe for democracy?', answer: 'Woodrow Wilson', explanation: 'Wilson’s Fourteen Points also rallied Allied morale.' },
      { stage: 4, question: 'What immediate economic crisis did US entry rescue Britain from in spring 1917?', answer: 'Running out of money for US shells and wheat', explanation: 'Billions in US loans sustained Allied war supplies.' },
      { stage: 4, question: 'How many fresh American soldiers arrived in France each day by summer 1918?', answer: 'Roughly 10,000 soldiers a day', explanation: 'Two million doughboys reached France by November 1918.' },
      { stage: 5, question: 'How did US entry affect German civilian morale under blockade?', answer: 'Crushed hope of starving Britain out', explanation: 'Hungry Germans realised U-boats had dragged America into war.' },
      { stage: 5, question: 'Why did German generals face a narrow spring 1918 deadline?', answer: 'Had to win before US millions arrived', explanation: 'Germany’s brief troop edge would vanish by summer 1918.' },
    ],
    quiz: [
      { stage: 1, q: 'Who directed Germany’s March–July 1918 Spring Offensive?', options: ['General Erich Ludendorff', 'General Falkenhayn', 'Admiral Tirpitz', 'Count Schlieffen'], a: 'General Erich Ludendorff', explanation: 'Ludendorff planned the 1918 offensive using troops from the east.' },
      { stage: 1, q: 'Where did Germany get the fifty+ extra divisions needed for its 1918 Spring Offensive?', options: ['Over fifty divisions freed from the Eastern Front', 'Sent by Italy', 'Raised in Belgium', 'Captured from Gallipoli'], a: 'Over fifty divisions freed from the Eastern Front', explanation: 'Russia’s exit ended eastern fighting and freed German armies.' },
      { stage: 1, q: 'Why did Ludendorff launch the offensive urgently in March 1918?', options: ['Before American numbers crushed Germany', 'Because Russia invaded Berlin', 'To capture Constantinople', 'Because Britain lifted its blockade'], a: 'Before American numbers crushed Germany', explanation: 'Germany’s brief numerical edge would close by summer.' },
      { stage: 1, q: 'What was Ludendorff’s strategic goal on the Somme sector?', options: ['Drive a wedge between British and French forces', 'March into Switzerland', 'Capture Rome', 'Defend Antwerp only'], a: 'Drive a wedge between British and French forces', explanation: 'Separating British forces from French reserves aimed to force peace.' },
      { stage: 2, q: 'What was the opening assault of the Spring Offensive (21 March 1918) codenamed?', options: ['Operation Michael', 'Operation Barbarossa', 'Plan XVII', 'Operation Overlord'], a: 'Operation Michael', explanation: 'Operation Michael smashed into the British Fifth Army on 21 March 1918.' },
      { stage: 2, q: 'How long was the German hurricane artillery barrage opening Operation Michael?', options: ['Five-hour hurricane storm', 'Seven days', 'Three weeks', 'Thirty seconds'], a: 'Five-hour hurricane storm', explanation: 'A sudden five-hour storm preserved total tactical surprise.' },
      { stage: 2, q: 'How did German stormtrooper squads advance so rapidly in the morning fog?', options: ['Cut phone lines and overran artillery guns from behind', 'Rode armoured horses', 'Used 500 British tanks', 'Marched slowly in straight lines'], a: 'Cut phone lines and overran artillery guns from behind', explanation: 'Small infiltration squads broke open three years of static trench lines.' },
      { stage: 2, q: 'Roughly how far did German forces advance across the Somme during Operation Michael?', options: ['Forty miles', 'Four hundred yards', 'Three hundred miles', 'Two miles'], a: 'Forty miles', explanation: 'Germany captured more ground in weeks than Allies had in three years.' },
      { stage: 3, q: 'Why could heavy German artillery and bread wagons not keep pace with advancing stormtroopers?', options: ['No petrol lorries or horses across churned-up Somme craters', 'British tanks blocked the Rhine', 'German generals banned food carts', 'Heavy snow buried Belgium in July'], a: 'No petrol lorries or horses across churned-up Somme craters', explanation: 'Blockade shortages left Germany short of trucks and healthy horses.' },
      { stage: 3, q: 'What stunned hungry German troops when they broke into captured British supply depots?', options: ['White bread, jam, and boots shattering German claims', 'Empty shelves and turnips', 'Russian flags', 'Locked gold vaults'], a: 'White bread, jam, and boots shattering German claims', explanation: 'Allied plenty shattered German home-front propaganda and discipline.' },
      { stage: 3, q: 'Which key railway junction near the Somme did Germany fail to capture?', options: ['Amiens', 'Berlin', 'Sarajevo', 'Kiel'], a: 'Amiens', explanation: 'Allied defenders held the crucial rail hub of Amiens.' },
      { stage: 3, q: 'What tactical danger did Germany’s rapid advances create?', options: ['Exhausted stormtroopers far ahead of artillery and ammunition', 'Unbreakable concrete forts', 'Safe ports on the Channel', 'Shortened trench lines'], a: 'Exhausted stormtroopers far ahead of artillery and ammunition', explanation: 'Bulges stretched German manpower thin without decisive strategic gains.' },
      { stage: 4, q: 'Roughly how many casualties did Germany suffer during the March–July 1918 Spring Offensive?', options: ['Roughly 800,000 heavy German casualties', 'Around 50,000 casualties', 'Under 10,000 casualties', 'Three million casualties'], a: 'Roughly 800,000 heavy German casualties', explanation: 'Germany lost 800,000 soldiers—including its best stormtroopers.' },
      { stage: 4, q: 'Who was appointed Allied Supreme Commander in March 1918 to unify Allied armies?', options: ['Marshal Ferdinand Foch', 'General Philippe Pétain', 'Admiral Jellicoe', 'Kaiser Wilhelm II'], a: 'Marshal Ferdinand Foch', explanation: 'Foch coordinated British, French, and US forces from March 1918.' },
      { stage: 4, q: 'What famous Special Order did General Haig issue to British troops in April 1918?', options: ['"Backs to the Wall"', '"Home by Christmas"', '"Bleed France white"', '"A place in the sun"'], a: '"Backs to the Wall"', explanation: 'Haig forbade retreat as German forces pressed toward the Channel.' },
      { stage: 4, q: 'Who replaced fallen veteran German stormtroopers by summer 1918?', options: ['Tired teenagers and elderly reservists', 'Fresh American marines', 'Spanish volunteers', 'Ottoman cavalry'], a: 'Tired teenagers and elderly reservists', explanation: 'Germany could not replace its lost assault elite.' },
      { stage: 5, q: 'At which July–August 1918 battle was Germany’s final offensive shattered?', options: ['Second Battle of the Marne', 'Battle of Verdun', 'Battle of Jutland', 'Battle of Mons'], a: 'Second Battle of the Marne', explanation: 'Franco-American and British counter-attacks broke Germany at the Second Marne.' },
      { stage: 5, q: 'Which fresh Allied nation contributed over 250,000 troops to the Second Marne counter-attack?', options: ['Over 250,000 fresh American soldiers', 'Russia', 'Japan', 'Brazil'], a: 'Over 250,000 fresh American soldiers', explanation: 'Fresh American divisions fought alongside French forces and tanks.' },
      { stage: 5, q: 'What weapon supported French and American infantry in large numbers on 18 July 1918?', options: ['350 Renault tanks', 'Poison gas zeppelins', 'U-boats', 'Dicke Bertha howitzers'], a: '350 Renault tanks', explanation: 'Light tanks spearheaded the counter-attack across the Marne.' },
      { stage: 5, q: 'How did the Second Battle of the Marne change the rest of 1918?', options: ['Allies never stopped advancing from August 1918 onward', 'Restored trench deadlock till 1920', 'Led to German capture of Paris', 'Ended American involvement'], a: 'Allies never stopped advancing from August 1918 onward', explanation: 'From August 1918, the Allies drove Germany steadily back.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'A',
        question: 'Source A shows Britain faced a desperate emergency during the 1918 German Spring Offensive. How do you know? Explain your answer using Source A and your contextual knowledge. [4 marks]',
        tier_l1: 'Source A says British soldiers have their backs to the wall and cannot retreat. This shows Britain was nearly losing in April 1918.',
        tier_l2: 'Source A reveals a desperate emergency because General Sir Douglas Haig orders British soldiers to hold every position "to the last man" with "no retirement" because their backs are to the wall. From contextual knowledge, Ludendorff used fifty divisions freed from Russia’s Brest-Litovsk exit to launch Operation Michael and Flanders blows using stormtroopers, pushing Britain perilously close to the Channel ports in March–April 1918.',
        tier_l4:
          '<p>Source A vividly demonstrates how close Germany’s 1918 Spring Offensive came to breaking the British army. Issuing an extraordinary Special Order on 11 April 1918, Field Marshal Sir Douglas Haig forbade any retreat ("no retirement") and warned soldiers fighting "with our backs to the wall" to hold every inch "to the last man." From contextual knowledge, troops freed from the Eastern Front at Brest-Litovsk enabled Ludendorff’s stormtroopers in Operation Michael and the Lys offensive to sweep forty miles west—threatening Amiens and the vital Channel ports before unified Allied command under Marshal Foch stabilised the line.</p>',
      },
      q2: {
        type: 'aqa_utility_12',
        marks: 12,
        sourceRefs: ['B', 'D'],
        question: 'Study Sources B and D. How useful are Sources B and D to a historian studying why Germany’s 1918 Spring Offensive failed? Explain your answer using Sources B and D and your contextual knowledge. [12 marks]',
        tier_l1: 'Source B is useful because a German soldier describes finding rich British food dumps, which made Germans stop fighting and lose hope. Source D is useful because German generals admit losing 800,000 men at the Second Marne.',
        tier_l2: 'Source B is useful as a German front-line diary from spring 1918 exposing how overstretched supply lines and starvation under Britain’s blockade led German troops to loot British white bread and beef dumps, shattering belief in German propaganda—though it covers one soldier’s sector rather than Ludendorff’s overall strategy. Source D is useful as a senior High Command assessment from late July 1918 confirming 800,000 casualties, influenza, and fresh US divisions at the Second Marne destroyed all hope of German victory, though high-command papers overlook ordinary soldiers’ desertions. Together they reveal both bottom-up supply collapse and top-level military exhaustion.',
        tier_l4:
          '<p>Both Sources B and D are exceptionally valuable historical evidence explaining why Ludendorff’s 1918 Spring Offensive collapsed despite dramatic early gains.</p><p>Source B offers priceless bottom-up insight into German morale and logistics during Operation Michael (March–April 1918). Its content highlights starving German stormtroopers breaking discipline to raid mountains of white flour, corned beef, and boots inside captured British depots—directly reflecting how Germany’s lack of petrol lorries and horses overstretched supply lines across Somme craters while Britain’s naval blockade starved Germany at home. Written by a participating German soldier at the time, it records honest shock free from post-war excuses, though one soldier’s experience on the Somme omits the wider strategic confusion of Ludendorff shifting attacks across Flanders and the Marne.</p><p>Source D provides complementary top-level strategic proof from late July 1918 immediately after the Second Battle of the Marne. Its content identifies three fatal structural causes: 800,000 German casualties since March (wiping out irreplaceable elite stormtroopers), crippling influenza, and 250,000 fresh American divisions alongside French tanks smashing Germany’s exposed Marne salient under Marshal Foch. Its provenance as a confidential High Command situation review makes it candid—unlike public German newspapers still promising victory—though generals tended to stress material numbers rather than their own flawed strategy of failing to secure Amiens.</p><p>Combined, Sources B and D reinforce one another decisively: Source B explains how blockade hunger and broken supply chains stalled stormtroopers on the ground, while Source D proves why 800,000 losses and US strength broke Germany’s offensive power by July 1918.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"Overstretched supply lines were the main reason Ludendorff’s 1918 Spring Offensive failed." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree partly because German troops marched faster than their food and cannons across old craters. However, losing 800,000 men, Marshal Foch uniting the Allies, and fresh American troops at the Second Battle of the Marne also defeated Germany.',
        tier_l2: 'Overstretched supply lines were a major reason the Spring Offensive failed: Germany lacked petrol lorries to cross blasted Somme craters, leaving stormtroopers ahead of food and artillery while hungry men stopped to loot British supply depots. However, Germany also suffered 800,000 heavy casualties—losing its best stormtroopers—while Ludendorff lacked clear strategic goals, failing to seize Amiens. Meanwhile, Marshal Foch united Allied command and fresh US troops crushed Germany at the July 1918 Second Battle of the Marne. Overall, supply failure stalled the advances, while heavy casualties and Allied/US counter-attacks broke Germany’s army.',
        tier_l4:
          '<p>Overstretched supply lines were certainly a critical flaw that turned Germany’s early 1918 tactical breakthroughs into strategic exhaustion. Using fifty divisions freed by Brest-Litovsk and brilliant stormtrooper infiltration behind five-hour barrages, Operation Michael pushed forty miles across the Somme in March 1918. Yet because Britain’s naval blockade starved Germany of rubber, petrol, and horse fodder, Ludendorff lacked motorised lorries to haul heavy artillery, shells, and rations across the cratered 1916 Somme wasteland. Starving stormtroopers outran their guns and repeatedly broke discipline to raid well-stocked British depots—discovering to their dismay that Allied forces were far better fed than blockaded Germany.</p><p>Nevertheless, logistics alone cannot explain complete German failure when Ludendorff’s own tactical choices and massive human losses crippled the German army. Fighting in open ground exposed Germany’s finest assault squads to Allied machine guns and aircraft, inflicting roughly 800,000 German casualties between March and July 1918 that could only be replaced by exhausted teenagers and flu-ridden reservists. Moreover, Ludendorff shifted attacks erratically across Picardy, Flanders, and Champagne without seizing crucial rail hubs like Amiens—leaving German forces stranded inside vulnerable salients.</p><p>Equally decisive was Allied resilience, unified command, and the timely arrival of fresh American manpower. Shocked by Operation Michael, Britain, France, and the USA appointed Marshal Ferdinand Foch as Supreme Allied Commander on 26 March, enabling swift movement of reserves across sectors. By mid-July 1918, over 250,000 fresh US doughboys fought alongside French troops and 350 Renault tanks to smash Germany’s exposed flank at the Second Battle of the Marne.</p><p>Clearly, these pressures reinforced each other: stormtrooper speed outran supplies, stalled advances invited crippling casualties in exposed salients, and Foch’s fresh US-reinforced reserves exploited Germany’s burnout.</p><p>Overall, while overstretched supply lines stopped stormtroopers turning early breakthroughs into total victory in spring 1918, the decisive reasons the Spring Offensive failed permanently were 800,000 irreplaceable German casualties and Foch’s Allied and American counter-blow at the Second Battle of the Marne.</p>',
      },
    },
    four_corners: {
      prompt: 'What was the chief reason Ludendorff’s 1918 Spring Offensive ended in defeat?',
      corners: [
        { label: 'Overstretched Supply Lines', summary: 'No lorries or fuel left stormtroopers without food or guns.' },
        { label: '800,000 German Casualties', summary: 'Wiped out Germany’s irreplaceable elite assault troops.' },
        { label: 'No Clear Strategic Target', summary: 'Ludendorff chased open ground instead of taking Amiens.' },
        { label: 'Foch & Fresh US Divisions', summary: 'United Allied reserves smashed Germany at the Second Marne.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 11 (KT 3.3): Military Developments in 1918: The Allied Advance
  // ==========================================================================
  {
    id: 'lesson_3_3',
    num: '11',
    ktNum: 3,
    prefix: 'KT 3.3',
    thematic_strand: '1917–1918 Turning Points & Allied Victory',
    title: 'KT 3.3: Military Developments in 1918: Battle of Amiens, Combined Arms & Hundred Days',
    enquiry: 'How did Foch, Haig, and combined-arms warfare break the Hindenburg Line in the Hundred Days Offensive?',
    datesBadge: 'Aug–Nov 1918',
    topicLabel: 'Part 3 (KT3): Ending the War, 1917–1918',
    specification_anchor:
      '3.3 Military developments in 1918 — The Allied Advance: Unified command under Marshal Ferdinand Foch and British leadership under Sir Douglas Haig; Combined-arms technology and tactics (tanks, aircraft, creeping barrage, infantry) at the Battle of Amiens (August 1918); The Hundred Days Offensive, breaking the Hindenburg Line, and the collapse of Germany’s allies.',
    learning_objective:
      'Explain how Foch and Haig coordinated combined-arms tactics at the Battle of Amiens (August 1918) and during the Hundred Days Offensive to break the Hindenburg Line as Germany’s allies collapsed.',
    banner_image: '/images/aqa_conflict_ww1/l11_banner_battle_of_amiens_1918.jpg',
    banner_caption:
      'Carrier pigeon released from a British tank porthole during the Battle of Amiens, August 1918, linking tanks, aircraft, and infantry (IWM Q 9247 / Public Domain).',
    bridges: ['Foch & Haig', 'Amiens Black Day', 'Combined Arms', 'Hindenburg Line', 'Allies Collapse'],
    stages: [
      {
        stage: 1,
        date: 'Aug 1918',
        title: 'Battle of Amiens: "The Black Day of the German Army"',
        tag: '🖤 AMIENS AUG 1918',
        actor: 'Sir Douglas Haig, Marshal Foch, Canadian & Australian Corps',
        trigger: 'Battle of Amiens (8 August 1918), shattering German morale in hours.',
        desc: 'Battle of Amiens (August 1918) • Marshal Ferdinand Foch • Sir Douglas Haig • Black Day',
        connective: 'Saw thousands of hungry German troops surrender instead of fighting to the death.',
        question: 'Why did Ludendorff call Amiens (1918) “the black day of the German army”?',
        level_4:
          'At the Battle of Amiens on 8 August 1918, Haig’s British, Canadian, and Australian forces launched a surprise attack under Foch’s unified plan, advancing seven miles in one day while 16,000 Germans surrendered.',
        image: '/images/aqa_conflict_ww1/ki_ferdinand_foch.jpg',
        image_alt: '1918 archival portrait postcard of French Marshal Ferdinand Foch, Supreme Allied Commander',
        caption:
          'Marshal Ferdinand Foch, Supreme Allied Commander from March 1918, who orchestrated staggered Allied blows across the Western Front (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '8 Aug 1918 • 7 Miles & 16k POWs',
        vss_html:
          'Under <strong>Marshal Ferdinand Foch</strong> and British leadership under <strong>Sir Douglas Haig</strong>, the <strong>Battle of Amiens (August 1918)</strong> broke German morale.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Following the Second Marne, Supreme Allied Commander <strong>Marshal Ferdinand Foch</strong> established a unified Allied command with British leadership under <strong>Sir Douglas Haig</strong> and refused to let Germany recover. On 8 August 1918, Haig launched the surprise <strong>Battle of Amiens</strong>, spearheaded by crack Australian and Canadian corps alongside British and French troops.',
          '<span class="para-ref">[1.2]</span> Without any warning bombardment, 2,000 guns opened fire at 4:20 a.m. in morning mist as over 500 tanks rolled forward. By nightfall, Allied forces had advanced seven miles and captured 16,000 German soldiers—many surrendering in whole companies without fighting. General Ludendorff famously called 8 August "the black day of the German army".',
        ],
      },
      {
        stage: 2,
        date: 'Aug–Nov 1918',
        title: 'Combined-Arms Technology & Tactics Win the Field',
        tag: '⚙️ COMBINED ARMS',
        actor: 'Artillery, Royal Tank Corps, RAF & Infantry',
        trigger: 'Mature Combined-Arms Doctrine, integrating tanks, planes, guns, and infantry.',
        desc: 'combined-arms • tanks • aircraft • creeping barrage • infantry',
        connective: 'Solved the trench deadlock that had baffled commanders from 1914 to 1917.',
        question: 'How did combined-arms tactics and technology make Allied attacks succeed?',
        level_4:
          'Instead of using weapons separately, 1918 Allied commanders synchronised sound-ranging creeping barrages, Whippet and Mark V tanks, low-flying RAF aircraft, and well-armed infantry platoons.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'The 1918 Allied Combined-Arms Machine',
          title: 'How Four Weapons Worked Together to Break Trench Deadlock',
          default_index: 0,
          caption: 'Tap each element to see how combined-arms warfare overcame 1914–17 trench stalemate.',
          steps: [
            {
              tab_label: '1. Creeping Barrage',
              date: 'Sound-Ranging',
              badge: 'Artillery',
              color: '#b45309',
              title: 'Surprise Smoke & Counter-Battery Fire',
              prose: 'Using flash-spotting and sound-ranging from aircraft and listening posts, guns destroyed 95% of German batteries silently at zero hour, then fired an accurate creeping barrage.',
              so_what: 'Replaced useless week-long warning bombardments like 1 July 1916.',
            },
            {
              tab_label: '2. Improved Tanks',
              date: 'Mark V & Whippet',
              badge: 'Armour',
              color: '#047857',
              title: 'Faster Tanks Crushed Wire & Machine Guns',
              prose: 'Mark V tanks steered far easier and carried Lewis guns alongside infantry, while fast Whippet tanks raced ahead to overrun rear German camps.',
              so_what: 'Cleared barbed wire without sacrificing infantry waves.',
            },
            {
              tab_label: '3. RAF Aircraft & Infantry',
              date: 'Air-Land Team',
              badge: 'Close Support',
              color: '#1d4ed8',
              title: 'Low-Flying Planes & Small Platoons',
              prose: 'Newly formed Royal Air Force (RAF) planes strafed German retreats, dropped ammunition by parachute, and spotted antitank guns, while small infantry platoons carried Lewis guns and rifle grenades.',
              so_what: 'Turned Allied armies into a fast-moving combined-arms force.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: '1918 COMBINED-ARMS TACTICS',
          steps: [
            { label: 'Surprise Fire', sub1: 'Creeping barrage', sub2: 'without warning' },
            { label: 'Tanks + Air', sub1: 'Mark V tanks &', sub2: 'RAF ground support' },
            { label: 'Smart Infantry', sub1: 'Light Lewis guns', sub2: '& small platoons' },
          ],
        },
        vss_stat: '1918 • 4 Weapons Synchronised',
        vss_html:
          'Allied victory used <strong>combined-arms</strong> tactics uniting <strong>tanks</strong>, <strong>aircraft</strong>, precision <strong>creeping barrage</strong>, and small <strong>infantry</strong> platoons.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Victory at Amiens was no lucky accident—it proved <strong>combined-arms</strong> warfare had finally matured. Instead of sending men walking blindly as on 1 July 1916, Allied planners synchronised four arms in tight harmony. Gunners used scientific sound-ranging to locate and silence German artillery silently at zero hour before rolling a precise <strong>creeping barrage</strong> forward.',
          '<span class="para-ref">[2.2]</span> Beside walking <strong>infantry</strong> platoons—now armed with portable Lewis machine guns and rifle grenades—improved Mark V <strong>tanks</strong> crushed wire while fast Whippet tanks raced ahead. Overhead, newly merged Royal Air Force (RAF) <strong>aircraft</strong> bombed retreats, spotted hidden anti-tank guns, and even dropped extra ammunition boxes by parachute.',
        ],
      },
      {
        stage: 3,
        date: 'Aug–Nov 1918',
        title: 'The Hundred Days Offensive & Breaking the Hindenburg Line',
        tag: '💥 HINDENBURG LINE',
        actor: 'British, Canadian, Australian, French & US Armies',
        trigger: 'St Quentin Canal Crossing (29 September 1918), breaching the Hindenburg Line.',
        desc: 'Hundred Days Offensive • breaking the Hindenburg Line • Foch’s staggered blows • St Quentin Canal',
        connective: 'Shattered Germany’s strongest concrete defensive belt and triggered open retreat.',
        question: 'How did the Hundred Days Offensive break the mighty Hindenburg Line?',
        level_4:
          'During the Hundred Days Offensive, Foch launched staggered attacks along the entire front so German reserves could not rest, culminating in September 1918 when British, Australian, and US troops breached the fortified Hindenburg Line.',
        image: '/images/aqa_conflict_ww1/l11_b2_hindenburg_line_1918.jpg',
        image_alt: '1918 official British war painting of the St Quentin Canal crossing north of Bellenglise along the broken Hindenburg Line',
        caption:
          'Temporary bridge across the St Quentin Canal at Bellenglise, painted in late 1918 after British 46th Division troops swam and bridged the deep Hindenburg Line barrier (Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Sep–Nov 1918 • Hindenburg Line Broken',
        vss_html:
          'During the <strong>Hundred Days Offensive</strong>, staggered Allied blows culminated in <strong>breaking the Hindenburg Line</strong> across the St Quentin Canal.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Rather than hammering one muddy field for months like 1917, Foch ordered rolling attacks across the whole front during the <strong>Hundred Days Offensive</strong> (August–November 1918). Whenever German resistance stiffened in one sector, Haig or Pershing paused there while another Allied army struck elsewhere—preventing exhausted German reserves from plugging every leak.',
          '<span class="para-ref">[3.2]</span> By late September, Allied troops faced Germany’s deepest concrete fortress belt: the Hindenburg Line, shielded by the steep St Quentin Canal. On 29 September, British Midlanders wearing lifebelts swam the canal under smoke and heavy fire alongside Australian and American divisions, <strong>breaking the Hindenburg Line</strong> cleanly. Further south, a million US soldiers battled through rugged Meuse-Argonne forests.',
        ],
      },
      {
        stage: 4,
        date: '1917–1918',
        title: 'Logistics, Imperial Labour & Industrial Muscle',
        tag: '🚂 SUPPLY & LABOUR',
        actor: 'Allied Engineers, Railway Crews & Chinese Labour Corps',
        trigger: 'Superior Allied Logistics, sustaining nonstop hundred-day movement.',
        desc: 'lorries • railways • Chinese Labour Corps • industrial superiority',
        connective: 'Kept guns, shells, and food rolling seamlessly behind advancing Allied divisions.',
        question: 'Why could Allied logistics and labour outlast Germany’s war economy?',
        level_4:
          'Backed by US factories, oil, and vast imperial labour including the Chinese Labour Corps, Allied engineers repaired railways and moved lorries steadily behind advancing troops, whereas Germany lacked fuel and shells.',
        image: '/images/aqa_conflict_ww1/l11_b3_chinese_labour_corps_1917.jpg',
        image_alt: 'Official 1917 photograph of Chinese Labour Corps men unloading heavy artillery shells for Allied supply lines in France',
        caption:
          'Chinese Labour Corps personnel unloading heavy munitions in France; skilled logistics and imperial labour kept the 1918 Hundred Days supplied (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: 'ALLIED LOGISTICS (1918)',
          rightHeader: 'GERMAN LOGISTICS (1918)',
          leftItems: [
            { title: 'US Fuel & Lorries', sub: 'Continuous food & shells' },
            { title: '140k+ Labour Corps', sub: 'Built rails & depots fast' },
          ],
          rightItems: [
            { title: 'Blockade Shortages', sub: 'No oil, rubber, or horses' },
            { title: 'Shell Rationing', sub: 'Could not hold lines' },
          ],
        },
        vss_stat: '1918 • Industrial & Supply Muscle',
        vss_html:
          'American oil, lorries, and imperial supply workers kept the <strong>Hundred Days Offensive</strong> moving continuously.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Tactics alone could not win a hundred-day advance without vast industrial logistics. Behind advancing troops, Royal Engineers laid fresh narrow-gauge railways and bridged blown canals within hours. Thousands of petrol lorries—fuelled by American oil—kept shells, hot stew, and water flowing smoothly to the front.',
          '<span class="para-ref">[4.2]</span> Behind supply depots worked the British West Indies Regiment, Indian muleteers, and 140,000 Chinese Labour Corps workers unloading millions of shells at Channel docks. While Germany ran short of shell brass, lorry tyres, and horses, Allied factories buried German defences under unmatched industrial weight.',
        ],
      },
      {
        stage: 5,
        date: 'Sep–Nov 1918',
        title: 'The Collapse of Germany’s Allies',
        tag: '🍂 ALLIES COLLAPSE',
        actor: 'Bulgaria, Ottoman Empire & Austria-Hungary',
        trigger: 'Surrender of Bulgaria (Sept), Ottomans (Oct) & Austria-Hungary (Nov 1918).',
        desc: 'collapse of Germany’s allies • Bulgaria • Ottoman Empire • Austria-Hungary • Southern Front open',
        connective: 'Exposed Germany’s southern borders to invasion and forced Ludendorff to demand an armistice.',
        question: 'How did the collapse of Germany’s allies seal Berlin’s final defeat?',
        level_4:
          'Between September and early November 1918, Allied victories forced Bulgaria, the Ottoman Empire, and Austria-Hungary to surrender, leaving Germany completely isolated with its southern border undefended.',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'CENTRAL POWERS COLLAPSE (AUTUMN 1918)',
          steps: [
            { label: '29 Sep: Bulgaria', sub1: 'Allied Salonika', sub2: 'advance forced peace' },
            { label: '30 Oct: Ottomans', sub1: 'Allenby took', sub2: 'Damascus & Aleppo' },
            { label: '3 Nov: Austria', sub1: 'Vittorio Veneto', sub2: 'left Germany alone' },
          ],
        },
        vss_stat: 'Sep–Nov 1918 • 3 Allies Surrender',
        vss_html:
          'The rapid <strong>collapse of Germany’s allies</strong>—Bulgaria, the Ottoman Empire, and Austria-Hungary—left Germany completely alone.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Even as the Hindenburg Line cracked, the <strong>collapse of Germany’s allies</strong> struck Berlin in rapid succession. On 29 September, British, French, Serbian, and Greek armies broke out of Salonika and forced Bulgaria to sign an armistice. This opened a direct Allied road toward Austria and Germany’s southern border.',
          '<span class="para-ref">[5.2]</span> Weeks later, British, Australian, Indian, and Arab forces under General Allenby routed Ottoman armies across Syria, forcing Turkey out on 30 October. On 3 November, shattered at Vittorio Veneto by Italian, British, and French forces while subject nationalities broke away, Austria-Hungary surrendered too. Germany stood utterly alone, facing invasion from north, west, and south.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'General Erich Ludendorff Reflects on 8 August 1918 (Memoirs, 1919)',
        type: 'text',
        quote:
          'August 8th was the black day of the German army in the history of this war. Six or seven German divisions were completely shattered, whole regiments surrendered to advancing tanks, and retreating men shouted to fresh reserves arriving at the front: "You’re prolonging the war!"',
        provenance: 'Adapted from General Erich Ludendorff’s My War Memories, published in 1919.',
        question_badge: 'Morale Collapse',
        question: 'What does Source A reveal about how the Battle of Amiens shocked German leaders?',
        model_answer:
          'Source A reveals that at Amiens on 8 August 1918, German troops did not merely retreat—whole units surrendered willingly and shouted at reinforcements for "prolonging the war," proving German fighting morale was breaking.',
        context:
          'After Amiens, Ludendorff quietly informed Kaiser Wilhelm II that Germany could no longer win and must seek an armistice before total military collapse.',
        discussion_prompt:
          'Why did hearing soldiers shout "You’re prolonging the war!" frighten Ludendorff even more than losing seven miles of territory?',
      },
      {
        letter: 'B',
        title: 'Sopwith Camel Fighting Aircraft Over Mountain Ridges (1918)',
        type: 'image',
        image: '/images/aqa_conflict_ww1/l11_src_b_sopwith_camel_1918.jpg',
        image_alt: '1918 official British war art pencil drawing of a Sopwith Camel biplane flying high above mountain peaks',
        caption:
          'Sydney Carline, "Sopwith Camel Flying above the Italian Alps, 1918" (Imperial War Museum ART 4495), showing RAF air support across Western and Italian fronts (Public Domain).',
        provenance: 'Official British War Art drawing by Lieutenant Sydney Carline (RAF), 1918 (IWM Art.IWM ART 4495).',
        question_badge: 'AQA Source Utility',
        question: 'How is Source B useful to a historian studying Allied military developments and wider fronts in 1918?',
        model_answer:
          'Source B is useful because it illustrates both the agile Sopwith Camel aircraft used by the newly formed Royal Air Force for ground attack and reconnaissance in 1918, and Britain’s air support on the Italian Front that helped defeat Austria-Hungary—though one calm sky drawing omits fierce anti-aircraft fire and heavy tank-infantry coordination in France.',
        context:
          'By 1918, Allied air superiority allowed RAF squadrons to strafe German columns, map the Hindenburg Line, and support Italian allies ahead of Vittorio Veneto.',
        discussion_prompt:
          'Why did combining air support, creeping artillery, and tanks work so much better in 1918 than sending planes or tanks separately earlier in the war?',
      },
      {
        letter: 'C',
        title: 'Sir John Monash Describes Australian-British Combined Arms (August 1918)',
        type: 'text',
        quote:
          'A perfected modern battle plan is like nothing so much as a score for an orchestral composition, where all arms—infantry, tanks, aeroplanes, and heavy guns—play in exact time to clear the enemy without wasting soldiers’ lives.',
        provenance: 'Adapted from Australian Corps Commander Lieutenant-General Sir John Monash’s writings on 1918 Hundred Days tactics.',
        question_badge: 'Combined-Arms Doctrine',
        question: 'What does Source C reveal about how Allied command tactics had evolved by 1918?',
        model_answer:
          'Source C reveals that Allied commanders like Monash had learned to coordinate infantry, tanks, aircraft, and artillery simultaneously "like an orchestra" to break trenches without the blind frontal slaughters of 1915–16.',
        context:
          'Monash’s Battle of Hamel (July 1918) became the blueprint for Amiens and the Hundred Days Offensive under Haig and Foch.',
        discussion_prompt:
          'Compare Monash’s "orchestral composition" in Source C with General Haig’s Somme planning on 1 July 1916—how much had changed in two years?',
      },
      {
        letter: 'D',
        title: 'British Corporal Crosses the St Quentin Canal on the Hindenburg Line (29 September 1918)',
        type: 'text',
        quote:
          'Wearing Channel steamer lifebelts, our lads plunged down steep brick canal banks under thick smoke and whistling bullets. Some swam with rifles held high while engineers threw floating piers across behind us, storming the concrete bunkers on the far ridge.',
        provenance: 'Adapted from accounts of the 46th (North Midland) Division crossing the St Quentin Canal at Bellenglise, 29 September 1918.',
        question_badge: 'Hindenburg Line Breach',
        question: 'What does Source D show about how British troops overcame Germany’s strongest fortress line?',
        model_answer:
          'Source D shows bold improvisation and close infantry-engineer teamwork—using lifebelts, smoke screens, and portable bridges to cross the deep St Quentin Canal and breach the concrete Hindenburg Line.',
        context:
          'Breaching the Hindenburg Line on 29 September convinced Ludendorff immediately that Germany’s Western Front could no longer hold.',
        discussion_prompt:
          'Notice how Bulgaria surrendered on the exact same day (29 September 1918)—why did both events together break Berlin’s nerve?',
      },
      {
        letter: 'E',
        title: 'French Marshal Ferdinand Foch’s Directive for the Hundred Days (September 1918)',
        type: 'text',
        quote:
          'Everything depends on speed and relentless pressure across the entire front. Strike in Flanders, strike in Champagne, strike on the Meuse—give the enemy no pause to dig a new line or rest a single reserve division.',
        provenance: 'Adapted from Marshal Ferdinand Foch’s operational directives to Allied commanders during the Hundred Days Offensive, September 1918.',
        question_badge: 'Unified Command',
        question: 'How does Source E explain the success of Marshal Foch’s leadership in autumn 1918?',
        model_answer:
          'Source E shows Foch coordinating staggered, simultaneous attacks by British, French, and US armies across the whole front so depleted German reserves could never recover or rebuild defences.',
        context:
          'Before March 1918, British and French generals often fought separate battles months apart; Foch’s unified pressure turned 1918 into one nonstop advance.',
        discussion_prompt:
          'Why did having one Supreme Allied Commander (Foch) make Britain’s and America’s armies far deadlier together than fighting separately?',
      },
    ],
    vocab: [
      { term: 'Battle of Amiens', definition: 'Surprise 8 August 1918 Allied victory advancing seven miles in a day; called "the black day of the German army".' },
      { term: 'Combined-arms', definition: 'Coordinating creeping artillery, tanks, RAF aircraft, and infantry platoons together in tight timing.' },
      { term: 'Hundred Days Offensive', definition: 'Relentless rolling Allied advances from August to November 1918 that drove German armies out of France.' },
      { term: 'Hindenburg Line', definition: 'Germany’s deepest concrete trench, bunker, and canal fortress system across northern France, broken in September 1918.' },
      { term: 'Sir Douglas Haig', definition: 'British Commander-in-Chief who directed the Amiens breakthrough and Britain’s decisive 1918 Hundred Days battles.' },
      { term: 'Marshal Ferdinand Foch', definition: 'French Supreme Allied Commander whose unified rolling offensives prevented German reserves recovering.' },
      { term: 'Whippet tanks', definition: 'Faster medium British tanks used in 1918 to race through gaps and disrupt retreating German lines.' },
      { term: 'Vittorio Veneto', definition: 'Late October 1918 Allied victory in Italy that triggered the surrender of Austria-Hungary on 3 November.' },
    ],
    vocab_cloze_text:
      'Coordinating under [Marshal Ferdinand Foch], [Sir Douglas Haig] launched the surprise [Battle of Amiens] on 8 August 1918 using [Combined-arms] tactics and fast [Whippet tanks]. During the [Hundred Days Offensive], Allied forces stormed the concrete [Hindenburg Line], while defeat at [Vittorio Veneto] forced Austria-Hungary to surrender.',
    do_now: [
      { stage: 1, question: 'Which German general launched the March–July 1918 Spring Offensive?', answer: 'General Erich Ludendorff', explanation: 'Ludendorff gambled on winning before American millions massed.' },
      { stage: 1, question: 'Where did Germany get fifty+ extra divisions for spring 1918?', answer: 'Freed from the Eastern Front after Brest-Litovsk', explanation: 'Russia’s exit let Germany shift armies west.' },
      { stage: 2, question: 'What was the opening March 1918 German assault on the Somme codenamed?', answer: 'Operation Michael', explanation: 'Short five-hour barrages and fog stunned British defences.' },
      { stage: 2, question: 'Which elite German infiltration squads bypassed strongpoints in March 1918?', answer: 'Stormtroopers (Sturmtruppen)', explanation: 'Lightly armed squads moved rapidly through mist to hit rear guns.' },
      { stage: 3, question: 'Why did starving German soldiers halt their advance inside captured British depots?', answer: 'To eat abundant British food and supplies', explanation: 'White bread and tinned beef shattered German propaganda.' },
      { stage: 3, question: 'Which crucial Somme railway hub did Germany fail to capture in 1918?', answer: 'Amiens', explanation: 'Allied defenders held Amiens despite losing forty miles of ground.' },
      { stage: 4, question: 'Roughly how many casualties did Germany lose between March and July 1918?', answer: 'Around 800,000 casualties', explanation: 'Open warfare wiped out Germany’s bravest veteran stormtroopers.' },
      { stage: 4, question: 'Who was named Allied Supreme Commander in March 1918?', answer: 'Marshal Ferdinand Foch', explanation: 'Allied leaders finally united British, French, and US planning.' },
      { stage: 5, question: 'Which July–August 1918 battle broke Germany’s final offensive?', answer: 'The Second Battle of the Marne', explanation: 'Franco-American counter-attacks with 350 tanks turned the war.' },
      { stage: 5, question: 'How many fresh US troops joined the Second Battle of the Marne counter-attack?', answer: 'Over 250,000 soldiers', explanation: 'Fresh American divisions tilted the battle decisively.' },
    ],
    quiz: [
      { stage: 1, q: 'On what date did the Allied Battle of Amiens shatter German defences?', options: ['8 August 1918', '1 July 1916', '21 March 1918', '11 November 1918'], a: '8 August 1918', explanation: 'Amiens opened on 8 August 1918 in total secrecy.' },
      { stage: 1, q: 'What did General Ludendorff call 8 August 1918 after thousands of Germans surrendered?', options: ['The black day of the German army', 'The glorious triumph', 'The turning of the tide', 'A scrap of paper'], a: 'The black day of the German army', explanation: '16,000 German soldiers surrendered in whole companies on Day 1.' },
      { stage: 1, q: 'Which two Dominion corps spearheaded Haig’s surprise attack at Amiens?', options: ['Australian and Canadian corps', 'Indian and Russian corps', 'Italian and Belgian corps', 'Serbian and Greek corps'], a: 'Australian and Canadian corps', explanation: 'Experienced Australian and Canadian divisions led the Amiens strike.' },
      { stage: 1, q: 'How far did Allied forces advance on the opening day at Amiens?', options: ['Seven miles', 'Two hundred yards', 'Fifty miles', 'One quarter mile'], a: 'Seven miles', explanation: 'Allied forces advanced seven miles and shattered German morale.' },
      { stage: 2, q: 'How did 1918 Allied artillery destroy 95% of German guns without warning barrages?', options: ['Scientific sound-ranging from aircraft and listening posts', 'Seven-day bombardments', 'Balloon bombs', 'Secret tunnels only'], a: 'Scientific sound-ranging from aircraft and listening posts', explanation: 'Accurately locating German guns let artillery open surprise creeping barrages.' },
      { stage: 2, q: 'Which two British tank models spearheaded 1918 combined-arms advances?', options: ['Mark V and fast Whippet tanks', 'Dicke Bertha and Krupp', 'Tiger and Sherman', 'Dreadnought and U-boat'], a: 'Mark V and fast Whippet tanks', explanation: 'Reliable Mark V and nimble Whippet tanks cleared wire and harassed retreats.' },
      { stage: 2, q: 'What vital support did Royal Air Force (RAF) aircraft provide during 1918 advances?', options: ['Bombed retreats, spotted guns, and dropped ammunition by parachute', 'Carried heavy tanks across canals', 'Sank U-boats in Berlin', 'Replaced all infantry'], a: 'Bombed retreats, spotted guns, and dropped ammunition by parachute', explanation: 'Air superiority integrated sky and land tactics cleanly.' },
      { stage: 2, q: 'What portable weapon made small 1918 infantry platoons far deadlier?', options: ['Portable Lewis machine guns and rifle grenades', 'Wooden spears', 'Six-pound pikes', 'Horse sabres'], a: 'Portable Lewis machine guns and rifle grenades', explanation: 'Platoon firepower allowed flexible fire-and-manoeuvre.' },
      { stage: 3, q: 'How did Marshal Foch prevent German reserves resting during the Hundred Days Offensive?', options: ['Ordered rolling attacks across the whole front', 'Paused for two months after each battle', 'Attacked only one narrow mud field', 'Waited for winter frost'], a: 'Ordered rolling attacks across the whole front', explanation: 'Constant pressure across British, French, and US sectors stretched Germany thin.' },
      { stage: 3, q: 'What major defensive fortress belt did Allied troops smash in late September 1918?', options: ['The Hindenburg Line', 'The Maginot Line', 'Hadrian’s Wall', 'The Alps'], a: 'The Hindenburg Line', explanation: 'Germany’s strongest concrete belt fell after the St Quentin Canal crossing.' },
      { stage: 3, q: 'How did British 46th Division troops cross the steep St Quentin Canal on 29 September 1918?', options: ['Swam the canal wearing lifebelts under smoke and heavy fire', 'Flew over in passenger planes', 'Drove submarines up the canal', 'Walked over frozen ice'], a: 'Swam the canal wearing lifebelts under smoke and heavy fire', explanation: 'Bold engineering and smoke cover broke the Hindenburg Line.' },
      { stage: 3, q: 'Where did a million American soldiers battle through rugged forests during autumn 1918?', options: ['Meuse-Argonne', 'Gallipoli', 'Flanders coast', 'East Prussia'], a: 'Meuse-Argonne', explanation: 'Pershing’s AEF tied down huge German forces in the Meuse-Argonne.' },
      { stage: 4, q: 'What crucial industrial advantage kept Allied 1918 advances moving nonstop?', options: ['Laid fresh railways and fuelled petrol lorries with US oil', 'Captured German horses', 'Swiss coal shipments', 'Russian grain trains'], a: 'Laid fresh railways and fuelled petrol lorries with US oil', explanation: 'Allied logistics outpaced Germany’s starving supply system.' },
      { stage: 4, q: 'How many Chinese Labour Corps workers supported Allied docks, railways, and depots?', options: ['140,000 Chinese Labour Corps workers', 'Around 1,000 workers', 'Five million workers', 'Two hundred workers'], a: '140,000 Chinese Labour Corps workers', explanation: 'Imperial and Chinese workers unloaded millions of tons of munitions.' },
      { stage: 4, q: 'What severe shortages crippled Germany’s ability to hold lines by autumn 1918?', options: ['Short of shell brass, lorry tyres, and horses', 'Too many tanks', 'Surplus steel', 'Excess winter coal'], a: 'Short of shell brass, lorry tyres, and horses', explanation: 'The British blockade choked Germany’s war economy.' },
      { stage: 4, q: 'Why did Allied armies avoid outrunning their artillery in autumn 1918 unlike Germany in spring?', options: ['Royal Engineers laid railways and lorries kept shells flowing', 'Armies used no artillery', 'Battles stayed in one trench', 'War ended in August'], a: 'Royal Engineers laid railways and lorries kept shells flowing', explanation: 'Strong logistics sustained rapid 100-day movement.' },
      { stage: 5, q: 'Which German ally was first to surrender on 29 September 1918 after Allied Salonika breakthroughs?', options: ['Bulgaria', 'Austria-Hungary', 'Italy', 'Spain'], a: 'Bulgaria', explanation: 'Bulgaria’s collapse opened Germany’s southern flank.' },
      { stage: 5, q: 'Which empire surrendered on 30 October 1918 after General Allenby’s Syria victories?', options: ['Ottoman armies (Turkey)', 'Russia', 'Japan', 'Belgium'], a: 'Ottoman armies (Turkey)', explanation: 'Defeats at Megiddo and Damascus forced Ottoman surrender.' },
      { stage: 5, q: 'After which Italian-front battle did Austria-Hungary surrender on 3 November 1918?', options: ['Vittorio Veneto', 'Verdun', 'Tannenberg', 'Mons'], a: 'Vittorio Veneto', explanation: 'Vittorio Veneto and internal revolts forced Austria-Hungary out.' },
      { stage: 5, q: 'What geopolitical position did Germany face by 4 November 1918?', options: ['Germany stood utterly alone, facing invasion from north, west, and south', 'Protected by three allies', 'Holding Paris and Rome', 'Winning the War at Sea'], a: 'Germany stood utterly alone, facing invasion from north, west, and south', explanation: 'All three Central Power allies had collapsed, leaving Germany isolated.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'B',
        question: 'Source B shows that Allied military methods had expanded by 1918. How do you know? Explain your answer using Source B and your contextual knowledge. [4 marks]',
        tier_l1: 'Source B shows a British Sopwith Camel aeroplane flying over Italian mountains in 1918. This shows planes helped the Allies fight in many places.',
        tier_l2: 'Source B shows expanded Allied methods because Lt Sydney Carline’s 1918 drawing depicts a Royal Air Force Sopwith Camel flying above the Italian Alps supporting Allied fronts. From contextual knowledge, by 1918 the newly formed RAF won air superiority—strafing retreating German columns, spotting anti-tank guns during the Battle of Amiens and Hundred Days, and backing Italian forces before Vittorio Veneto.',
        tier_l4:
          '<p>Source B illustrates how Allied air power had matured by 1918 into a decisive multi-front weapon. The official Royal Air Force drawing by Sydney Carline depicts an agile Sopwith Camel biplane operating high above the Italian Alps in 1918. From contextual knowledge, air superiority transformed fighting across both Western and Italian theatres: RAF squadrons photographed the Hindenburg Line, guided sound-ranging creeping barrages, strafed retreating German columns, dropped ammunition during the Battle of Amiens and Hundred Days, and supported the Italian victory at Vittorio Veneto.</p>',
      },
      q3: {
        type: 'aqa_account_8',
        marks: 8,
        question: 'Write an account of how the Allied Advance during the Hundred Days Offensive broke German resistance between August and November 1918. [8 marks]',
        tier_l1: 'In August 1918 Britain and Canada won at Amiens with tanks and planes. Then Marshal Foch attacked everywhere, broke the Hindenburg Line, and Germany’s allies surrendered.',
        tier_l2: 'First, on 8 August 1918 Haig’s British, Australian, and Canadian forces won the surprise Battle of Amiens using combined-arms tactics—creeping barrages, 500+ tanks, and RAF planes—advancing seven miles while 16,000 Germans surrendered in Ludendorff’s "black day". Second, Marshal Foch ordered rolling attacks across the Hundred Days Offensive, smashing the fortified Hindenburg Line across the St Quentin Canal on 29 September as US troops pushed through Meuse-Argonne. Finally, backed by superior US logistics while Bulgaria, the Ottoman Empire, and Austria-Hungary collapsed, Germany faced inevitable defeat.',
        tier_l4:
          '<p>Between August and November 1918, unified Allied command and combined-arms warfare turned German retreat into irreversible collapse. First, on 8 August Sir Douglas Haig launched the surprise Battle of Amiens under Marshal Ferdinand Foch’s overall direction. Using scientific sound-ranging to silence German batteries without a warning bombardment, Australian, Canadian, and British corps advanced behind creeping barrages, 500 Mark V and Whippet tanks, and low-flying RAF aircraft—gaining seven miles in one day and capturing 16,000 demoralised prisoners in what Ludendorff called "the black day of the German army".</p><p>Second, rather than stalling in one sector, Foch orchestrated staggered rolling blows throughout the Hundred Days Offensive so depleted German reserves could never recover. On 29 September, British troops swam and bridged the St Quentin Canal under smoke alongside Australian and US forces, breaking Germany’s deepest concrete fortress belt—the Hindenburg Line—while a million Americans attacked the Meuse-Argonne.</p><p>Finally, Allied petrol lorries, repaired railways, and US supplies sustained nonstop pressure while Germany’s allies collapsed in quick succession—Bulgaria (29 September), the Ottoman Empire (30 October), and Austria-Hungary (3 November)—leaving an exhausted Germany isolated and exposed to invasion.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"Unified Allied leadership and improved military tactics were the main reasons the Allies broke German resistance in autumn 1918." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree because Marshal Foch united the Allies and combined-arms tactics with tanks, planes, and creeping barrages won at Amiens and broke the Hindenburg Line. However, US troops, German exhaustion from spring, and Germany’s allies collapsing also mattered.',
        tier_l2: 'Unified command under Marshal Ferdinand Foch and improved combined-arms tactics under Sir Douglas Haig were vital in autumn 1918: at Amiens on 8 August and during the Hundred Days, creeping barrages, Mark V and Whippet tanks, RAF aircraft, and infantry broke German lines without warning bombardments, while Foch’s rolling blows prevented German recovery and breached the Hindenburg Line. However, Germany had already lost 800,000 elite soldiers in Ludendorff’s failed Spring Offensive, two million US doughboys and American petrol/supplies transformed Allied staying power, and Bulgaria, Turkey, and Austria-Hungary collapsed. Overall, combined-arms and unified command supplied the decisive knockout blow against a weakened, isolated enemy.',
        tier_l4:
          '<p>There is compelling evidence that unified Allied leadership and mature combined-arms tactics were the decisive cutting edge that broke German resistance between August and November 1918. Appointed Supreme Allied Commander in March 1918, Marshal Ferdinand Foch ended years of disjointed national offensives by directing staggered rolling blows across the Hundred Days so depleted German reserves could never rest. Meanwhile, British leadership under Sir Douglas Haig and commanders like Sir John Monash perfected Sir John’s "orchestral" combined-arms doctrine: at the Battle of Amiens (8 August 1918), scientific sound-ranging, surprise creeping barrages, 500 Mark V and Whippet tanks, and RAF ground-support aircraft achieved a seven-mile breakthrough and 16,000 German surrenders—culminating on 29 September in breaking the concrete Hindenburg Line across the St Quentin Canal.</p><p>Yet those brilliant Allied offensives succeeded so rapidly because Ludendorff’s Spring Offensive had already hollowed out the German army. Losing 800,000 elite stormtroopers between March and July and suffering defeat at the Second Marne left Germany’s thinly stretched trenches manned by exhausted teenagers and influenza-weakened troops whose morale cracked when confronting Allied plenty.</p><p>Equally essential was the overwhelming material and strategic weight brought by the United States and the British naval blockade. Two million fresh American doughboys—fighting heavily in the Meuse-Argonne—alongside American petrol, lorries, and $7 billion in loans kept Allied advances rolling nonstop while blockaded Germany ran short of shell brass and tyres. Simultaneously, the autumn collapse of Bulgaria (29 September), the Ottoman Empire (30 October), and Austria-Hungary (3 November) stripped away Germany’s last buffer and exposed its southern frontier.</p><p>In reality, leadership and material strength depended on each other: US supplies and tired German defenders could not have restored mobile war in 1918 without combined-arms tactics, yet Foch’s rolling advances needed American manpower and petrol to maintain pace for a hundred days.</p><p>Overall, unified Allied command and combined-arms tactics were the primary military reason the stalemate was shattered in autumn 1918, converting Germany’s spring exhaustion and home-front starvation into unstoppable battlefield victory.</p>',
      },
    },
    four_corners: {
      prompt: 'Which element made the biggest difference in the 1918 Allied Hundred Days victory?',
      corners: [
        { label: 'Combined-Arms Tactics', summary: 'Synchronised creeping barrages, tanks, RAF aircraft, and infantry.' },
        { label: 'Foch’s Unified Rolling Blows', summary: 'Gave depleted German reserves zero pause across the front.' },
        { label: 'Allied Industrial & US Supplies', summary: 'Petrol, lorries, railways, and labour kept advances moving.' },
        { label: 'Collapse of German Allies & Morale', summary: 'Amiens surrenders plus Bulgaria, Turkey, and Austria falling.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 12 (KT 3.4): Germany Surrenders: Blockade, Revolution & Armistice
  // ==========================================================================
  {
    id: 'lesson_3_4',
    num: '12',
    ktNum: 3,
    prefix: 'KT 3.4',
    thematic_strand: '1917–1918 Turning Points & Allied Victory',
    title: 'KT 3.4: Germany Surrenders: Naval Blockade, Kiel Mutiny, Abdication & Armistice (1918)',
    enquiry: 'Why did Germany surrender in November 1918, and which factor proved decisive?',
    datesBadge: 'Oct–Nov 1918',
    topicLabel: 'Part 3 (KT3): Ending the War, 1917–1918',
    specification_anchor:
      '3.4 Germany Surrenders: Impact of the British naval blockade on Germany: food shortages, Turnip Winter, and home-front collapse; The Kiel Mutiny, German Revolution, and abdication of Kaiser Wilhelm II (9 November 1918); The signing of the Armistice (11 November 1918) and evaluating the main reasons why Germany lost the war.',
    learning_objective:
      'Explain how Britain’s naval blockade starved Germany’s home front, how the Kiel Mutiny and German Revolution forced Kaiser Wilhelm II’s abdication on 9 November 1918, and why the 11 November Armistice was signed.',
    banner_image: '/images/aqa_conflict_ww1/l12_banner_kiel_mutiny_1918.jpg',
    banner_caption:
      'Mutinous German sailors at Kiel in November 1918 holding a sign reading "Soldiers’ Council — Long live the Socialist Republic" (Bundesarchiv / Public Domain).',
    bridges: ['Blockade Starvation', 'Kiel Mutiny', 'Kaiser Abdicates', 'Armistice 11 Nov', 'Why Germany Lost'],
    stages: [
      {
        stage: 1,
        date: '1916–1918',
        title: 'Impact of the British Naval Blockade on Germany',
        tag: '🥖 TURNIP WINTER',
        actor: 'German Civilians & Royal Navy',
        trigger: 'Four-Year North Sea Blockade, culminating in home-front starvation by 1918.',
        desc: 'British naval blockade • food shortages • Turnip Winter • home-front collapse',
        connective: 'Left working families starving, sick, and ready to revolt against the Kaiser’s war.',
        question: 'How did the British naval blockade weaken Germany’s home front by 1918?',
        level_4:
          'Britain’s naval blockade cut off vital food, fertiliser, and fuel imports, causing severe food shortages from the 1916–17 Turnip Winter onward, killing hundreds of thousands via malnutrition and sparking strikes and home-front collapse.',
        image: '/images/aqa_conflict_ww1/l12_b1_berlin_revolution_1918.jpg',
        image_alt: 'November 1918 archival photograph of mass crowds filling Berlin streets during the German Revolution',
        caption:
          'Berlin streets packed with demonstrators during the November 1918 German Revolution after four years of blockade hunger and war weariness (Bundesarchiv / Public Domain).',
        vss_mode: 'photo',
        vss_stat: '750,000+ Dead • Turnip Winter & Hunger',
        vss_html:
          'The <strong>British naval blockade</strong> triggered desperate <strong>food shortages</strong> from the <strong>Turnip Winter</strong> onward, causing <strong>home-front collapse</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> While German armies crumbled in France, Germany’s home front collapsed from hunger. From August 1914, the <strong>British naval blockade</strong> choked off imported grain, meat, animal feed, nitrates for shells, oil, rubber, and fertilisers. During the freezing "<strong>Turnip Winter</strong>" of 1916–17, potato crops failed and desperate families ate turnips and sawdust-stretched bread.',
          '<span class="para-ref">[1.2]</span> By 1918, severe <strong>food shortages</strong> and coal scarcity crippled cities. Malnutrition, tuberculosis, and the deadly 1918 Spanish flu pandemic killed over 750,000 German civilians. Across Berlin and munitions towns, over a million angry workers went on strike in January 1918. When Ludendorff’s spring gamble failed, exhausted civilians lost all faith in military promises—leading straight to <strong>home-front collapse</strong>.',
        ],
      },
      {
        stage: 2,
        date: 'Oct–Nov 1918',
        title: 'The Kiel Mutiny & German Revolution',
        tag: '⚓ KIEL MUTINY',
        actor: 'German High Seas Fleet Sailors & Workers',
        trigger: 'Kiel Mutiny (29 October–3 November 1918), sparking nationwide revolution.',
        desc: 'Kiel Mutiny • German Revolution • workers’ & soldiers’ councils • suicidal sortie refused',
        connective: 'Spread red flags and revolution across German ports and industrial cities within days.',
        question: 'How did the Kiel Mutiny trigger the German Revolution in November 1918?',
        level_4:
          'When admirals ordered Germany’s idle fleet out for a suicidal last battle in late October 1918, sailors refused at Wilhelmshaven and Kiel—seizing the port, freeing prisoners, and sparking workers’ councils nationwide.',
        image: '/images/aqa_conflict_ww1/atlas/aqa_conflict_ww1_era_3_1918_offensives_armistice.svg',
        image_alt: 'Reference map showing the 1918 Spring Offensive, Hundred Days advance, Kiel Mutiny, Berlin Revolution, and Compiègne Armistice',
        caption:
          'Reference Map: Part 3 turning points from the 1918 Spring Offensive and Allied Hundred Days to the Kiel Mutiny, Berlin Revolution, and Armistice.',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'FROM KIEL MUTINY TO GERMAN REVOLUTION',
          steps: [
            { label: '29 Oct 1918', sub1: 'Admirals ordered', sub2: 'suicidal last battle' },
            { label: '3 Nov: Kiel', sub1: 'Sailors mutinied', sub2: '& seized ships' },
            { label: '4–8 Nov', sub1: 'Councils took', sub2: 'Munich & cities' },
          ],
        },
        vss_stat: 'Nov 1918 • Sailors & Workers Revolt',
        vss_html:
          'Refusing a hopeless last sortie, sailors launched the <strong>Kiel Mutiny</strong>, spreading the <strong>German Revolution</strong> across Germany.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> By October 1918, Ludendorff realised defeat was certain and urged politicians to ask President Woodrow Wilson for an armistice—hoping civilian ministers would take the blame for surrender. When Wilson refused to negotiate with military dictators or the Kaiser, die-hard German admirals plotted one desperate final gesture of honour without telling Berlin.',
          '<span class="para-ref">[2.2]</span> Ordered to sail out into certain destruction against the Royal Navy on 29 October, sailors refused to stoke ship boilers. Spreading to <strong>Kiel</strong> on 3 November, the <strong>Kiel Mutiny</strong> erupted as sailors disarmed officers and formed revolutionary councils alongside dockworkers. Within days the <strong>German Revolution</strong> swept Hamburg, Munich, and Cologne—leaving Berlin powerless.',
        ],
      },
      {
        stage: 3,
        date: '9 Nov 1918',
        title: 'Abdication of Kaiser Wilhelm II & Weimar Republic',
        tag: '👑 KAISER ABDICATES',
        actor: 'Kaiser Wilhelm II, Philipp Scheidemann & Friedrich Ebert',
        trigger: 'Abdication of Kaiser Wilhelm II (9 November 1918), ending imperial monarchy.',
        desc: 'abdication of Kaiser Wilhelm II (9 November 1918) • Scheidemann • Friedrich Ebert • Dutch exile',
        connective: 'Handed power to socialist civilian politicians forced to sign Germany’s surrender.',
        question: 'Why was Kaiser Wilhelm II forced to abdicate on 9 November 1918?',
        level_4:
          'With revolution sweeping Berlin, army commanders warning troops would no longer obey him, and President Wilson refusing peace with autocrats, Kaiser Wilhelm II abdicated on 9 November 1918 as politicians proclaimed a republic.',
        image: '/images/aqa_conflict_ww1/l12_b3_scheidemann_republic_1918.jpg',
        image_alt: '9 November 1918 archival photograph of huge crowds outside the Reichstag building in Berlin as the German Republic was proclaimed',
        caption:
          'Crowds gathered outside the Berlin Reichstag on 9 November 1918 as Philipp Scheidemann proclaimed the German Republic following Kaiser Wilhelm II’s abdication (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '9 Nov 1918 • Republic Proclaimed',
        vss_html:
          'With revolution in Berlin and the army refusing to fight, the <strong>abdication of Kaiser Wilhelm II (9 November 1918)</strong> cleared the way for peace.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> By <strong>9 November 1918</strong>, armed workers and mutinous soldiers filled central Berlin demanding an end to war and monarchy. Generals at headquarters told <strong>Kaiser Wilhelm II</strong> bluntly that front-line regiments would no longer shoot German citizens to save his throne. Worse still, Woodrow Wilson insisted America would sign peace only with a democratic government.',
          '<span class="para-ref">[3.2]</span> At noon, Chancellor Prince Max of Baden announced the <strong>abdication</strong> of <strong>Kaiser Wilhelm II</strong> (9 November 1918) before the reluctant monarch signed papers. Wilhelm fled by train into Dutch exile. From a Reichstag balcony, Social Democrat Philipp Scheidemann proclaimed a democratic German Republic led by Friedrich Ebert.',
        ],
      },
      {
        stage: 4,
        date: '11 Nov 1918',
        title: 'Signing of the Armistice in Compiègne Forest',
        tag: '🕊️ ARMISTICE SIGNED',
        actor: 'Matthias Erzberger & Marshal Ferdinand Foch',
        trigger: 'Signing of the Armistice (11 November 1918), silencing guns at 11 a.m.',
        desc: 'signing of the Armistice (11 November 1918) • Foch’s carriage • harsh truce terms • November Criminals myth',
        connective: 'Ended four years of world war while leaving fatal bitterness inside Germany.',
        question: 'What did Germany agree to when signing the Armistice on 11 November 1918?',
        level_4:
          'Inside Marshal Foch’s railway carriage on 11 November 1918, German civilian delegates signed an Armistice surrendering occupied lands, warships, aircraft, and artillery as fighting stopped at 11:00 a.m.',
        image: '/images/aqa_conflict_ww1/l12_b5_compiegne_armistice_1918.jpg',
        image_alt: 'Historical depiction of German delegates signing the Armistice opposite Marshal Foch inside railway carriage 2419D at Compiègne on 11 November 1918',
        caption:
          'Signing of the Armistice inside Marshal Foch’s railway carriage at Compiègne on 11 November 1918, bringing the First World War to an end at 11:00 a.m. (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '11 Nov 1918 • 11th Hour Silence',
        vss_html:
          'The <strong>signing of the Armistice (11 November 1918)</strong> ended fighting at 11:00 a.m. on harsh Allied terms.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Crucially, Ludendorff and the Kaiser’s generals stepped aside so civilian politician Matthias Erzberger—not an army marshal—carried out the signing of the <strong>Armistice</strong> (11 November 1918). Inside Marshal Foch’s railway carriage in Compiègne Forest, shocked German delegates had 72 hours to accept uncompromising terms designed to prevent Germany ever restarting fighting.',
          '<span class="para-ref">[4.2]</span> Germany agreed to evacuate France, Belgium, and Alsace-Lorraine immediately and hand over 5,000 heavy guns, 1,700 aircraft, and the High Seas Fleet. Allies occupied the Rhineland while Britain’s blockade stayed until final peace. At five in the morning Erzberger signed; at eleven o’clock on 11 November 1918, the guns fell silent.',
        ],
      },
      {
        stage: 5,
        date: '1918 Verdict',
        title: 'Weighing the Main Reasons Why Germany Lost the War',
        tag: '⚖️ WHY GERMANY LOST',
        actor: 'Historians & Key Factors (1914–1918)',
        trigger: 'Combined Military, Naval & Economic Verdict, explaining Central Powers defeat.',
        desc: 'evaluating reasons • British blockade • US entry • 1918 Allied combined arms • home-front collapse',
        connective: 'Shows how battlefield skill, sea blockade, and US entry reinforced one another to end the war.',
        question: 'Which factor was most important in causing Germany to lose the First World War?',
        level_4:
          'Germany lost through linked military, economic, and political pressures: Britain’s naval blockade starved Germany’s home front, US entry ended all hope of outlasting the Allies, and Foch’s combined-arms Hundred Days broke Germany’s army.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Course Synthesis: Why Did Germany Lose in 1918?',
          title: 'Weighing the Four Decisive Reasons for German Defeat',
          default_index: 0,
          caption: 'Step through the four major factors to prepare your 16-mark Paper 1B evaluation.',
          steps: [
            {
              tab_label: '1. British Naval Blockade',
              date: '1914–1918',
              badge: 'Slow Strangulation',
              color: '#1d4ed8',
              title: 'Starved Civilians, Factories & Army Transport',
              prose: 'Cut off food, nitrates, rubber, and oil for four years—killing 750,000 civilians, sparking strikes, and leaving 1918 stormtroopers without petrol or bread.',
              so_what: 'Made a long war of attrition mathematically impossible for Germany to survive.',
            },
            {
              tab_label: '2. US Entry & Convoys',
              date: '1917–1918',
              badge: 'Tipping Point',
              color: '#047857',
              title: 'Rescued Allied Money & Sent 2m Fresh Troops',
              prose: 'Germany’s failed 1917 U-boat gamble met Lloyd George’s convoys and brought $7 billion in US credit plus two million fresh doughboys to France.',
              so_what: 'Forced Ludendorff’s desperate 1918 Spring Offensive before US strength peaked.',
            },
            {
              tab_label: '3. Allied Combined Arms',
              date: 'Aug–Nov 1918',
              badge: 'Knockout Blow',
              color: '#b91c1c',
              title: 'Amiens & Hundred Days Broke the German Army',
              prose: 'After Ludendorff lost 800,000 men, Foch and Haig used tanks, RAF aircraft, creeping barrages, and staggered blows to smash the Hindenburg Line.',
              so_what: 'Germany’s army surrendered in tens of thousands—proving military defeat came on the battlefield, not from a "stab in the back".',
            },
            {
              tab_label: '4. Allies & Revolution',
              date: 'Oct–Nov 1918',
              badge: 'Final Collapse',
              color: '#b45309',
              title: 'Central Allies Fell & Kiel Mutiny Toppled Kaiser',
              prose: 'Bulgaria, Turkey, and Austria surrendered in autumn, while the Kiel Mutiny and Berlin Revolution forced Kaiser Wilhelm II to abdicate on 9 November.',
              so_what: 'Turned military defeat into rapid political surrender on 11 November 1918.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: 'HOME FRONT & SEA',
          rightHeader: 'BATTLEFIELD & USA',
          leftItems: [
            { title: 'Naval Blockade', sub: '750k starved; Kiel Mutiny' },
            { title: 'Allies Surrendered', sub: 'Bulgaria, Turkey, Austria' },
          ],
          rightItems: [
            { title: 'US Entry (1917)', sub: '$7bn loans + 2m doughboys' },
            { title: '1918 Combined Arms', sub: 'Amiens & Hindenburg Line' },
          ],
        },
        vss_stat: '1918 • Combined Causes of Defeat',
        vss_html:
          'Evaluating the main reasons why Germany lost the war shows linked blows: the <strong>naval blockade</strong>, <strong>US entry</strong>, <strong>1918 Allied combined arms</strong>, and the <strong>German Revolution</strong>.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Later nationalists claimed German soldiers were "stabbed in the back" by 1918 revolutionaries. Evaluating the evidence demolishes that myth. Germany lost militarily first: after Ludendorff’s failed Spring Offensive lost 800,000 troops, Foch’s Hundred Days smashed the Hindenburg Line while Germany’s allies surrendered.',
          '<span class="para-ref">[5.2]</span> Yet battlefield defeat rested on deeper causes. Britain’s four-year naval blockade starved civilians into the Kiel Mutiny and German Revolution, staying active until final peace in 1919. Meanwhile, Germany’s 1917 U-boat gamble brought US finance and two million fresh doughboys. Together, sea power, economic weight, and combined-arms tactics ended the First World War.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Berlin Mother Describes the "Turnip Winter" and Blockade Hunger (1917–1918)',
        type: 'text',
        quote:
          'We stand in freezing queues from four in the morning for a handful of grey bread mixed with sawdust and dried turnip meal. My children’s ribs show through thin shirts, and there is no coal for the stove nor soap to wash away illness.',
        provenance: 'Adapted from civilian letters and Berlin municipal relief records during the Allied blockade, 1917–1918.',
        question_badge: 'Blockade Impact',
        question: 'What does Source A reveal about how the British naval blockade weakened Germany by 1918?',
        model_answer:
          'Source A reveals that Britain’s blockade reduced German working families to freezing queues, sawdust-stretched turnip bread, malnutrition, and coal shortages—eroding civilian health and will to support the Kaiser’s war.',
        context:
          'From the 1916–17 Turnip Winter onward, blockaded food and fuel shortages killed over 750,000 German civilians and sparked waves of factory strikes in 1918.',
        discussion_prompt:
          'Why was it morally controversial—yet strategically devastating—for Britain’s Royal Navy to maintain its food blockade even after the Armistice until Versailles?',
      },
      {
        letter: 'B',
        title: 'Deutscher Reichsanzeiger Official Decree Announcing the Kaiser’s Abdication (9 November 1918)',
        type: 'image',
        image: '/images/aqa_conflict_ww1/l12_src_b_abdication_decree_1918.jpg',
        image_alt: '9 November 1918 evening issue of the official German government gazette Deutscher Reichsanzeiger announcing Kaiser Wilhelm II’s abdication',
        caption:
          'Evening edition of the official German gazette Deutscher Reichsanzeiger (9 November 1918), printing Prince Max of Baden’s formal announcement of Kaiser Wilhelm II’s abdication (Public Domain).',
        provenance: 'Official German Imperial Gazette (Deutscher Reichsanzeiger Nr. 267), published in Berlin on the evening of 9 November 1918.',
        question_badge: 'AQA Visual Source Support',
        question: 'Source B shows that Imperial authority collapsed in Berlin on 9 November 1918. How do you know?',
        model_answer:
          'Source B is the official German government gazette dated 9 November 1918 printing Chancellor Prince Max of Baden’s urgent announcement that the Kaiser and Crown Prince had renounced the throne and handed government to Friedrich Ebert to call democratic elections.',
        context:
          'Issued while armed mutineers from Kiel and striking workers filled Berlin streets, the decree aimed to prevent a Russian-style Bolshevik revolution.',
        discussion_prompt:
          'Why did Max of Baden rush Source B into print before Kaiser Wilhelm II had even signed formal abdication papers?',
      },
      {
        letter: 'C',
        title: 'British Wartime Food Queue Outside a London Shop (1918)',
        type: 'image',
        image: '/images/aqa_conflict_ww1/l12_src_c_food_queue_1918.jpg',
        image_alt: '1918 wartime British painting showing civilians queuing calmly outside a London provision shop',
        caption:
          'The Food Queue (1918 official British war art), depicting rationed Londoners queuing—showing Britain faced food pressure too before rationing and convoys succeeded (Public Domain).',
        provenance: 'Official British War Art painting (1918), Imperial War Museum (Public Domain).',
        question_badge: 'AQA Source Utility',
        question: 'How is Source C useful to a historian comparing the British and German home fronts in 1918?',
        model_answer:
          'Source C is useful because it shows that German U-boats forced even British civilians into food queues and rationing in 1918; however, because May 1917 convoys and US food supplies kept queues orderly and fed—unlike Germany’s Turnip Winter starvation—Britain’s home front held firm while Germany’s collapsed.',
        context:
          'Britain introduced compulsory food rationing in early 1918—far later and far more generously supplied than Germany’s severe rationing.',
        discussion_prompt:
          'Comparing Source A (Berlin) and Source C (London), why did Britain’s home front survive 1918 food pressures when Germany’s broke?',
      },
      {
        letter: 'D',
        title: 'German Sailor Explains the Kiel Mutiny (November 1918)',
        type: 'text',
        quote:
          'After four years rusting in harbour on mouldy cabbage, our officers ordered steam up for a death ride against the entire British Grand Fleet while politicians begged Wilson for peace. We quenched the boiler fires and raised the red flag—we wanted peace, not suicide.',
        provenance: 'Adapted from High Seas Fleet sailors’ testimonies during the Wilhelmshaven and Kiel mutinies, late October–early November 1918.',
        question_badge: 'Kiel Mutiny Causes',
        question: 'What does Source D reveal about why German sailors sparked the November 1918 Revolution?',
        model_answer:
          'Source D reveals sailors mutinied because years of poor food and boredom boiled over when admirals ordered a suicidal last naval attack against Britain even as peace talks had begun.',
        context:
          'Mutinous sailors quickly carried revolutionary councils across railways to Munich, Frankfurt, and Berlin, toppling German princes within days.',
        discussion_prompt:
          'Would the Kiel Mutiny have succeeded without four years of blockade hunger and Ludendorff’s battlefield defeats behind it?',
      },
      {
        letter: 'E',
        title: 'General Hindenburg Urges Civilian Politicians to Seek an Armistice (October 1918)',
        type: 'text',
        quote:
          'Because of the collapse of Macedonia and losses on the Western Front where reserves can no longer be replaced, there remains no prospect of forcing peace upon the enemy. Every twenty-four hours could worsen our position and break the front.',
        provenance: 'Adapted from Field Marshal Paul von Hindenburg’s letter to the new German civilian government urging an immediate armistice, 3 October 1918.',
        question_badge: 'Debunking "Stab in the Back"',
        question: 'How does Source E disprove later German claims that the army was unbeaten in 1918?',
        model_answer:
          'Source E proves Germany’s own military supreme commander admitted in early October 1918—a full month before the Kiel Mutiny and Berlin Revolution—that battlefield losses and Bulgaria’s collapse left Germany facing imminent military breakthrough.',
        context:
          'Generals Hindenburg and Ludendorff deliberately let democratic civilians sign the 11 November Armistice, later blaming those politicians as "November Criminals".',
        discussion_prompt:
          'Why is a confidential letter written by Hindenburg in October 1918 such powerful evidence against post-war Nazi propaganda?',
      },
    ],
    vocab: [
      { term: 'Turnip Winter', definition: 'Freezing 1916–17 winter in blockaded Germany when potato failure forced civilians to eat turnips.' },
      { term: 'Home-front collapse', definition: 'Breakdown of German civilian morale, strikes, and food supply by 1918 under Britain’s blockade.' },
      { term: 'Kiel Mutiny', definition: 'Late October–November 1918 naval revolt by German sailors refusing a suicidal last fleet battle.' },
      { term: 'German Revolution', definition: 'November 1918 wave of sailors’ and workers’ councils that overthrew princes and forced the Kaiser out.' },
      { term: 'Abdication', definition: 'Kaiser Wilhelm II’s forced giving up of the German throne on 9 November 1918 before fleeing to Holland.' },
      { term: 'Armistice', definition: 'The ceasefire agreement signed at Compiègne on 11 November 1918 ending WWI fighting at 11:00 a.m.' },
      { term: 'Philipp Scheidemann', definition: 'German Social Democrat politician who proclaimed the democratic German Republic from the Reichstag on 9 November.' },
      { term: 'Matthias Erzberger', definition: 'Civilian politician sent by Germany’s new government to sign the harsh Armistice inside Foch’s railway carriage.' },
    ],
    vocab_cloze_text:
      'Britain’s blockade triggered the [Turnip Winter] and eventual [Home-front collapse]. When admirals ordered a suicidal sortie, the [Kiel Mutiny] ignited the [German Revolution]. Forced into [Abdication] on 9 November, the Kaiser fled as [Philipp Scheidemann] proclaimed a republic and [Matthias Erzberger] signed the 11 November [Armistice].',
    do_now: [
      { stage: 1, question: 'What did General Ludendorff call 8 August 1918 at the Battle of Amiens?', answer: 'The black day of the German army', explanation: '16,000 demoralised German troops surrendered in whole units.' },
      { stage: 1, question: 'Which two Dominion corps spearheaded Haig’s surprise attack at Amiens?', answer: 'Australian and Canadian corps', explanation: 'Led the seven-mile combined-arms breakthrough.' },
      { stage: 2, question: 'What four weapons were synchronised in 1918 combined-arms warfare?', answer: 'Artillery, tanks, RAF aircraft, and infantry', explanation: 'Allied planners combined creeping barrages, armour, and air support.' },
      { stage: 2, question: 'How did 1918 Allied artillery locate and destroy German guns without warning barrages?', answer: 'Sound-ranging and flash-spotting', explanation: 'Preserved total surprise at zero hour.' },
      { stage: 3, question: 'How did Marshal Foch prevent exhausted German reserves resting during the Hundred Days?', answer: 'Staggered rolling attacks across the whole front', explanation: 'British, French, and US armies struck continuously in turn.' },
      { stage: 3, question: 'Which concrete German defensive barrier fell on 29 September 1918 at the St Quentin Canal?', answer: 'The Hindenburg Line', explanation: 'British 46th Division swam and bridged the canal under smoke.' },
      { stage: 4, question: 'How many Chinese Labour Corps workers helped keep Allied docks and depots supplied?', answer: 'Around 140,000 workers', explanation: 'Imperial and Chinese labour sustained nonstop logistics.' },
      { stage: 4, question: 'Why could Allied armies advance for a hundred days without stalling like Germany in spring?', answer: 'US petrol, lorries, and rapid rail repairs', explanation: 'Allied industrial logistics outpaced blockaded Germany.' },
      { stage: 5, question: 'Which three Central Power allies surrendered in September–November 1918?', answer: 'Bulgaria, Ottoman Empire, and Austria-Hungary', explanation: 'Left Germany completely alone and open from the south.' },
      { stage: 5, question: 'Which late October Italian-front victory helped force Austria-Hungary’s surrender?', answer: 'Vittorio Veneto', explanation: 'Austria-Hungary signed an armistice on 3 November 1918.' },
    ],
    quiz: [
      { stage: 1, q: 'Why did German civilians call the freezing winter of 1916–17 the "Turnip Winter"?', options: ['Potato crops failed and families ate turnips', 'Germany exported millions of turnips to Britain', 'Turnip farmers won the war', 'Kaiser Wilhelm banned bread forever'], a: 'Potato crops failed and families ate turnips', explanation: 'Blockade shortages left cities scraping by on animal-fodder turnips.' },
      { stage: 1, q: 'Roughly how many German civilians died from malnutrition, disease, and flu by 1918?', options: ['Over 750,000 German civilians', 'Around 5,000 civilians', 'Ten million civilians', 'None'], a: 'Over 750,000 German civilians', explanation: 'Malnutrition and the 1918 Spanish flu devastated the blockaded home front.' },
      { stage: 1, q: 'What happened across Berlin and German munitions towns in January 1918?', options: ['Over a million angry workers went on strike', 'Civilians celebrated extra rations', 'Russian armies entered Berlin', 'The blockade was lifted'], a: 'Over a million angry workers went on strike', explanation: 'Strikes showed growing war weariness and hunger.' },
      { stage: 1, q: 'Why did the 1918 British blockade damage Germany’s army as well as civilians?', options: ['Choked off nitrates for shells, oil, and rubber', 'Flooded German dugouts', 'Sank all German railways', 'Armed French pilots'], a: 'Choked off nitrates for shells, oil, and rubber', explanation: 'Germany lacked fuel, tyres, and shell materials by 1918.' },
      { stage: 2, q: 'Why did German High Seas Fleet sailors mutiny at Wilhelmshaven and Kiel in late October–November 1918?', options: ['Ordered to sail into destruction against the Royal Navy', 'Britain invaded Kiel', 'Peace had already lasted a year', 'Soldiers wanted longer rations of cabbage'], a: 'Ordered to sail into destruction against the Royal Navy', explanation: 'Sailors refused to die in a hopeless battle while peace talks began.' },
      { stage: 2, q: 'What did mutinous sailors and workers set up across German cities in early November 1918?', options: ['Revolutionary councils alongside dockworkers', 'Prussian royal palaces', 'British naval bases', 'League offices'], a: 'Revolutionary councils alongside dockworkers', explanation: 'Revolutionary councils took over Kiel, Hamburg, Munich, and Cologne.' },
      { stage: 2, q: 'Why did President Woodrow Wilson refuse to sign peace with German generals or the Kaiser?', options: ['Refused to negotiate with military dictators', 'Wanted Germany to conquer France first', 'Had never heard of Germany', 'Supported the Kiel admirals'], a: 'Refused to negotiate with military dictators', explanation: 'Wilson insisted on dealing with a democratic German government.' },
      { stage: 2, q: 'Why did Ludendorff urge civilian politicians to ask Wilson for peace in October 1918?', options: ['Hoping civilian ministers would take the blame for surrender', 'Because Germany had conquered Paris', 'To join the Bolsheviks', 'Because Austria invaded Germany'], a: 'Hoping civilian ministers would take the blame for surrender', explanation: 'Generals passed responsibility to civilians, breeding the "stab in the back" myth.' },
      { stage: 3, q: 'On what exact date did Kaiser Wilhelm II abdicate and Germany become a republic?', options: ['9 November 1918', '11 November 1918', '8 August 1918', '28 June 1914'], a: '9 November 1918', explanation: 'Wilhelm II abdicated on 9 November 1918 and fled to Holland.' },
      { stage: 3, q: 'What did army commanders tell Kaiser Wilhelm II when he considered crushing Berlin protests?', options: ['Regiments would no longer shoot German citizens to save his throne', 'Two million soldiers were marching to save his throne', 'Britain would protect his palace', 'Russia sent reinforcements'], a: 'Regiments would no longer shoot German citizens to save his throne', explanation: 'The German army refused to fight a civil war for the Kaiser.' },
      { stage: 3, q: 'Who proclaimed the new democratic German Republic from a Reichstag balcony on 9 November 1918?', options: ['Philipp Scheidemann', 'Erich Ludendorff', 'Matthias Erzberger', 'Gavrilo Princip'], a: 'Philipp Scheidemann', explanation: 'Scheidemann proclaimed the republic to head off a Bolshevik takeover.' },
      { stage: 3, q: 'Where did Kaiser Wilhelm II flee into permanent exile?', options: ['Dutch exile', 'Switzerland', 'Britain', 'Austria'], a: 'Dutch exile', explanation: 'Wilhelm II crossed into neutral Holland by train.' },
      { stage: 4, q: 'Which German civilian politician signed the Armistice on 11 November 1918?', options: ['Matthias Erzberger', 'General Ludendorff', 'Kaiser Wilhelm II', 'Admiral Tirpitz'], a: 'Matthias Erzberger', explanation: 'Civilian Centre Party leader Erzberger signed at Compiègne.' },
      { stage: 4, q: 'Where was the 11 November 1918 Armistice signed?', options: ['Marshal Foch’s railway carriage in Compiègne Forest', 'Buckingham Palace', 'The Reichstag in Berlin', 'The Palace of Versailles'], a: 'Marshal Foch’s railway carriage in Compiègne Forest', explanation: 'Signed at 5:00 a.m. in Foch’s train carriage.' },
      { stage: 4, q: 'At what time on 11 November 1918 did fighting across the Western Front officially end?', options: ['Eleven o’clock on 11 November 1918', 'Midnight', '6:00 p.m.', 'Dawn at 5:00 a.m.'], a: 'Eleven o’clock on 11 November 1918', explanation: 'Guns fell silent at the eleventh hour of the eleventh day of the eleventh month.' },
      { stage: 4, q: 'What did Germany have to surrender immediately under the Armistice terms?', options: ['Evacuate France and hand over 5,000 heavy guns, 1,700 aircraft, and fleet', 'Only twenty rifles', 'Berlin and Munich', 'All German railways'], a: 'Evacuate France and hand over 5,000 heavy guns, 1,700 aircraft, and fleet', explanation: 'Harsh truce terms made it impossible for Germany to resume fighting.' },
      { stage: 5, q: 'What false myth did right-wing nationalists later invent to blame 1918 revolutionaries for defeat?', options: ['The "stab in the back" myth', 'Splendid Isolation', 'Weltpolitik', 'Risk Theory'], a: 'The "stab in the back" myth', explanation: 'Nationalists ignored that Hindenburg and Ludendorff had admitted defeat in October.' },
      { stage: 5, q: 'How did Hindenburg’s October 1918 letter prove Germany lost militarily?', options: ['Foch’s Hundred Days smashed the Hindenburg Line while allies surrendered', 'Claimed German armies were marching on London', 'Blamed Berlin strikers before Amiens', 'Denied the Hindenburg Line fell'], a: 'Foch’s Hundred Days smashed the Hindenburg Line while allies surrendered', explanation: 'Hindenburg demanded an armistice weeks before the Kiel Mutiny.' },
      { stage: 5, q: 'Which three linked factors together caused Germany’s defeat in 1918?', options: ['Naval blockade, US finance, and combined-arms tactics', 'Belgian neutrality alone', 'Gallipoli victory', 'Russian victory in 1918'], a: 'Naval blockade, US finance, and combined-arms tactics', explanation: 'Sea power, economic weight, and battlefield skill reinforced one another.' },
      { stage: 5, q: 'Why did Britain keep its naval blockade active even after 11 November 1918?', options: ['Kept the blockade until final peace', 'Because radios broke', 'To stop US food reaching France', 'Because Japan attacked Kiel'], a: 'Kept the blockade until final peace', explanation: 'Allies kept the blockade until the 1919 Treaty of Versailles.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'B',
        question: 'Source B shows that Imperial power collapsed suddenly inside Berlin in November 1918. How do you know? Explain your answer using Source B and your contextual knowledge. [4 marks]',
        tier_l1: 'Source B is a German newspaper from 9 November 1918 saying the Kaiser abdicated and handed power to Friedrich Ebert.',
        tier_l2: 'Source B shows Imperial collapse because this official German government gazette dated 9 November 1918 prints Chancellor Prince Max of Baden’s urgent announcement that Kaiser Wilhelm II and the Crown Prince had renounced the throne and passed power to Friedrich Ebert to call elections. From contextual knowledge, the Kiel Mutiny (3 November) had ignited the German Revolution across German cities, while front-line commanders told the Kaiser his troops would no longer obey him.',
        tier_l4:
          '<p>Source B provides direct official proof of how rapidly Imperial authority collapsed in Berlin on 9 November 1918. Published that evening in the official German gazette <em>Deutscher Reichsanzeiger</em>, Prince Max of Baden’s decree announces the abdication of Kaiser Wilhelm II and the Crown Prince alongside the handover of government to Social Democrat Friedrich Ebert to hold democratic elections. From contextual knowledge, the Kiel Mutiny (3 November) had spread workers’ and soldiers’ councils nationwide, President Woodrow Wilson refused to negotiate with the Kaiser, and army generals admitted troops would no longer fire on German citizens to defend the monarchy.</p>',
      },
      q2: {
        type: 'aqa_utility_12',
        marks: 12,
        sourceRefs: ['A', 'E'],
        question: 'Study Sources A and E. How useful are Sources A and E to a historian studying why Germany surrendered in November 1918? Explain your answer using Sources A and E and your contextual knowledge. [12 marks]',
        tier_l1: 'Source A is useful because a Berlin mother describes starving during the Turnip Winter. Source E is useful because General Hindenburg says the German army could no longer win in October 1918.',
        tier_l2: 'Source A is useful as a civilian account showing how Britain’s naval blockade caused freezing bread queues, turnip rations, coal shortages, and illness in Germany from 1916–18—contributing to over 750,000 deaths, strikes, and the Kiel Mutiny—though one Berlin letter does not cover battlefield defeats. Source E is extraordinarily useful because Field Marshal Paul von Hindenburg privately admitted to civilian ministers on 3 October 1918—before any revolution—that Western Front exhaustion and Bulgaria’s collapse made victory impossible, exposing later "stab in the back" lies, though Hindenburg omits his own errors in Ludendorff’s Spring Offensive. Together they prove both home-front starvation and military defeat forced surrender.',
        tier_l4:
          '<p>Both Sources A and E are extraordinarily useful because together they destroy the post-war myth that Germany’s army was "stabbed in the back", proving defeat came from both civilian starvation and military exhaustion.</p><p>Source A is invaluable for illuminating the brutal civilian impact of the British naval blockade. Its content captures freezing dawn queues for sawdust-stretched turnip bread, starving children, and lack of coal or soap—accurately reflecting Germany’s 1916–17 Turnip Winter and the malnutrition and Spanish flu that killed over 750,000 civilians by 1918. Drawn from contemporary civilian relief records, it reflects real home-front suffering that drove a million workers onto strike in 1918 and fed the Kiel Mutiny, though focusing on Berlin families omits military breakthroughs in France.</p><p>Source E provides devastating insider proof from Germany’s own military supreme commander, Field Marshal Paul von Hindenburg, written on 3 October 1918. Its content concedes flatly that Bulgaria’s collapse (29 September) and irreplaceable Western Front losses—following 800,000 Spring Offensive casualties, Amiens (8 August), and the breach of the Hindenburg Line (29 September)—left "no prospect of forcing peace upon the enemy". Because this was a confidential warning sent a full month <em>before</em> the Kiel Mutiny and Kaiser’s abdication, it carries immense reliability as unwilling military testimony—though Hindenburg conveniently shifts the burden of seeking peace onto civilian politicians and avoids blaming his own Spring Offensive miscalculations.</p><p>Taken together, Sources A and E are powerfully complementary: Source A explains why blockaded civilians could endure no more, while Source E proves Germany’s top generals knew the war was lost on the battlefield first.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"The British naval blockade was the main reason Germany lost the First World War in November 1918." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree partly because Britain’s blockade starved Germany and caused the Turnip Winter and Kiel Mutiny. However, the entry of the USA, Allied combined-arms attacks at Amiens and the Hundred Days, and the collapse of Germany’s allies also caused defeat.',
        tier_l2: 'The British naval blockade was crucial because for over four years it cut off German grain, fertilisers, oil, and rubber—killing over 750,000 civilians from the 1916–17 Turnip Winter onward, starving stormtroopers of petrol lorries in 1918, and sparking strikes and the Kiel Mutiny. However, Allied military victories in the 1918 Hundred Days Offensive (led by Foch and Haig using combined-arms tanks, RAF planes, and creeping barrages at Amiens and the Hindenburg Line) physically broke the German army after Ludendorff lost 800,000 men. Meanwhile, US entry in April 1917 supplied $7bn in credit and two million fresh doughboys, while Bulgaria, Turkey, and Austria-Hungary collapsed. Overall, the blockade weakened Germany from within, while US resources and 1918 Allied combined-arms warfare delivered the final military defeat.',
        tier_l4:
          '<p>There is a strong historical case that Britain’s naval blockade was the underlying structural reason Germany lost the First World War. Imposed from August 1914 and protected after Jutland (1916), the Royal Navy slowly starved Germany of imported grain, nitrates for explosives, rubber, and oil. By the 1916–17 Turnip Winter, civilians survived on sawdust-cut bread; by 1918, malnutrition and Spanish flu had claimed over 750,000 lives, sparking million-strong strikes and shattering military discipline when starving stormtroopers looted well-stocked British depots. Without petrol lorries or horses—both casualties of the blockade—Germany’s 1918 Spring Offensive stalled, while idle, half-starved sailors ignited the Kiel Mutiny and German Revolution that forced Kaiser Wilhelm II to abdicate on 9 November.</p><p>However, a blockade alone does not force an army out of France while it still holds concrete fortresses; Allied battlefield breakthroughs in 1918 were equally decisive. After Ludendorff wasted 800,000 elite soldiers in his Spring Offensive and failed at the Second Marne, Supreme Commander Marshal Ferdinand Foch and British Field Marshal Sir Douglas Haig unleashed mature combined-arms tactics. At Amiens (8 August 1918)—"the black day of the German army"—surprise creeping barrages, 500 Mark V and Whippet tanks, and RAF aircraft shattered German morale, before rolling Hundred Days blows breached the Hindenburg Line across the St Quentin Canal on 29 September.</p><p>Crucially, US entry in April 1917 underpinned both economic and military collapse. Provoked by unrestricted U-boats and the Zimmermann Telegram, Washington rescued Britain financially with billions in loans, bolstered May 1917 Atlantic convoys with destroyers, and delivered two million fresh doughboys by November 1918—making German defeat unavoidable. Meanwhile, the autumn 1918 surrenders of Bulgaria, the Ottoman Empire, and Austria-Hungary left Germany exposed from the south and convinced Hindenburg on 3 October to demand an armistice.</p><p>In truth, Germany’s defeat was caused by total industrial and military overstretch: the British blockade bled Germany’s home front and transport, US entry made time Germany’s enemy, and Foch’s 1918 combined-arms Hundred Days turned internal weakness into outright battlefield collapse.</p><p>Overall, while the British naval blockade hollowed out Germany’s economy and sparked the November revolution, it was only decisive alongside American entry and the 1918 Allied Hundred Days offensives, which proved on the battlefield that Germany could no longer fight.</p>',
      },
    },
    four_corners: {
      prompt: 'Which factor was ultimately the #1 reason Germany surrendered in November 1918?',
      corners: [
        { label: 'British Naval Blockade', summary: 'Starved civilians (750k+ dead) and choked German petrol/shells.' },
        { label: '1918 Allied Combined Arms', summary: 'Amiens & Hundred Days smashed the Hindenburg Line on land.' },
        { label: 'Entry of the USA (1917)', summary: 'Brought $7bn credit, convoy escorts, and 2m fresh troops.' },
        { label: 'Kiel Mutiny & Ally Collapse', summary: 'Bulgaria/Turkey/Austria fell as sailors toppled the Kaiser.' },
      ],
    },
  },
];

module.exports = { KT3_LESSONS };
