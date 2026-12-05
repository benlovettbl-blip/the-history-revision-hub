'use strict';

module.exports = [
  // =========================================================================
  // LESSON 5 — Early Bolshevik Rule, Decrees & the Treaty of Brest-Litovsk
  // =========================================================================
  {
    num: 5,
    ktNum: 2,
    id: 'russia_l5',
    prefix: 'KT 2.1',
    title: 'Early Bolshevik Rule & Brest-Litovsk',
    enquiry: 'How did Lenin secure Bolshevik power and end Russia’s First World War?',
    thematic_strand: 'Power, Resistance & Dictatorship',
    datesBadge: 'Oct 1917 – Mar 1918',
    topicLabel: 'Key Topic 2.1 • Early Decrees, Assembly & Brest-Litovsk',
    specification_anchor:
      'Early Bolshevik rule: decrees, the closing of the Constituent Assembly; Treaty of Brest-Litovsk: reasons for, terms, significance and reactions.',
    banner_image: '/images/russia_soviet_union/l05_b1_constituent_assembly_jan1918.jpg',
    banner_caption:
      'Armed Red Guards standing outside the Tauride Palace in Petrograd, January 1918, before closing the Constituent Assembly (Public Domain).',
    learning_objective:
      'Explain how early Bolshevik decrees built support, why Lenin shut down the Constituent Assembly, and why the Treaty of Brest-Litovsk divided Russia.',
    vocab_cloze_text:
      'In November 1917, Vladimir Lenin ruled through [Sovnarkom] and issued rapid popular [decrees] promising land and an eight-hour working day. When voters rejected the Bolsheviks in the [Constituent Assembly] elections, armed Red Guards shut the hall down after one sitting. Facing German invasion, Leon Trotsky signed the harsh [Treaty of Brest-Litovsk] in March 1918, costing Russia huge [reparations], rich farmland and millions of people.',
    bridges: [
      'Stage 1 explains how Sovnarkom decrees won immediate worker and peasant support.',
      'Stage 2 tracks how Lenin used the Cheka and closed opposition newspapers.',
      'Stage 3 examines why the Bolsheviks dissolved the elected Constituent Assembly.',
      'Stage 4 explores the harsh terms of the Treaty of Brest-Litovsk.',
      'Stage 5 evaluates angry Russian reactions and why Brest-Litovsk triggered Civil War.',
    ],
    do_now: [
      {
        q: 'From Lesson 4: Why could Alexander Kerensky’s Provisional Government find few defenders at the Winter Palace in October 1917?',
        a: 'Army mutinies, the failed June Offensive, and the Kornilov Revolt had wrecked Kerensky’s credibility, so only cadets and the Women’s Battalion guarded the palace.',
      },
      {
        q: 'From Lesson 3: What were the three core demands in Lenin’s April Theses of 1917?',
        a: 'Immediate peace without annexations, peasant seizure of landlord land, and transferring all power to the Soviets.',
      },
      {
        q: 'From Lesson 1: Why did Tsar Nicholas II abdicate in March 1917?',
        a: 'Food shortages, cold weather, Petrograd strikes, and army mutinies left the Tsar without loyal troops or Duma support.',
      },
    ],
    stages: [
      {
        stage: 1,
        date: 'Oct–Nov 1917',
        title: 'Popular Bolshevik Decrees & Sovnarkom',
        tag: 'Revolutionary Decrees',
        actor: 'Lenin & Sovnarkom',
        trigger: 'Sovnarkom issued early Bolshevik decrees of November–December 1917 on peace and peasant land seizures.',
        desc: 'Sovnarkom formed • Decrees on Land & Peace • 8-hour workday',
        connective: 'Factory workers gained an eight-hour day, unemployment insurance and workshop committees to win support across Russia.',
        question: 'How did early Bolshevik decrees strengthen Lenin’s grip on power in 1917?',
        level_4:
          'Governing through Sovnarkom on 26 October 1917, Lenin issued rapid decrees on peace and land legalising peasant seizures of aristocratic and Church estates, plus an eight-hour working day and unemployment insurance for workers.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> On 26 October 1917, Lenin formed a new Bolshevik cabinet called <strong>Sovnarkom</strong>, the Council of People’s Commissars. Issuing early Bolshevik <strong>decrees</strong> of November–December 1917 brought urgent popularity across Russia. The Decree on Peace called for an immediate armistice without conquered territory, appealing to exhausted front-line soldiers.',
          '<span class="para-ref">[5.2]</span> Simultaneously, the Decree on Land legalised peasant seizures of aristocratic, Crown and Church estates without compensation. Factory workers gained an eight-hour working day, unemployment insurance and workshop committees. Early decrees also ended noble titles and granted women legal equality.',
        ],
        image: '/images/russia_soviet_union/l04_src_b_decree_peace_land.jpg',
        image_alt: 'Front page of Izvestia dated 28 October 1917 printing the Bolshevik Decree on Land',
        caption: 'Izvestia newspaper, 28 October 1917, publishing the Decree on Land to win immediate peasant backing (Public Domain).',
        vss_stat: '8-Hour Day & Land Seizure Legalised',
        vss_html:
          '<p>Governing through <strong>Sovnarkom</strong>, Lenin used popular <strong>decrees</strong> on peace, land and workers’ rights to win rapid support across cities and villages.</p>',
      },
      {
        stage: 2,
        date: 'Nov–Dec 1917',
        title: 'Coercion, Press Bans & First Restrictions',
        tag: 'Control Mechanism',
        actor: 'Bolshevik Leadership',
        trigger: 'Other socialist parties demanded a broad coalition government',
        desc: 'Opposition papers closed • Kadets banned • Cheka founded Dec 1917',
        connective: 'Silencing political rivals',
        question: 'How did the Bolsheviks weaken political opposition before winter 1917?',
        level_4:
          'While offering popular concessions, Lenin crushed rival parties by banning opposition newspapers, outlawing the liberal Kadets, and creating the Cheka secret police under Felix Dzerzhinsky.',
        paragraphs: [
          '<span class="para-ref">[5.3]</span> Popular decrees came paired with swift removal of political <strong>opposition</strong>. Within days of taking Petrograd, Sovnarkom shut down hostile newspapers and outlawed the liberal Constitutional Democratic Party, known as the <strong>Kadets</strong>. Only a handful of Left Socialist Revolutionaries briefly entered junior posts.',
          '<span class="para-ref">[5.4]</span> On 7 December 1917, Lenin set up the <strong>Cheka</strong>, a secret political police force headed by Felix Dzerzhinsky. Tasked with crushing counter-revolution and sabotage, the Cheka answered only to Bolshevik leaders. It operated outside normal courts from Petrograd.',
        ],
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'DUAL STRATEGY • OCT–DEC 1917',
          title: 'Carrot and Stick: Early Bolshevik Consolidation',
          caption: 'Tap through the twin pillars Lenin used to survive his fragile first winter in power.',
          steps: [
            {
              kicker: 'Pillar 1 • Concessions (Land & Workers)',
              heading: 'Buying Popular Loyalty',
              body: 'The Decree on Land confirmed peasant land seizures, while worker decrees introduced eight-hour shifts and wage minimums, making counter-revolution look like a return of landlords.',
            },
            {
              kicker: 'Pillar 2 • Peace Diplomacy',
              heading: 'Answering Exhausted Soldiers',
              body: 'Proclaiming an immediate armistice undermined military officers and drew desperate conscripts toward the Bolshevik banner.',
            },
            {
              kicker: 'Pillar 3 • Censorship & Bans',
              heading: 'Closing Civic Criticism',
              body: 'Hostile newspapers were shut down in November 1917 and liberal Kadet leaders were branded enemies of the people.',
            },
            {
              kicker: 'Pillar 4 • Coercive Apparatus',
              heading: 'Founding the Cheka',
              body: 'Dzerzhinsky’s Cheka investigated rumours of plots without judicial warrants, turning political dissent into treason.',
            },
          ],
        },
        vss_stat: 'Cheka Founded: 7 Dec 1917',
        vss_html:
          '<p>Popular concessions were paired with censorship, banning the <strong>Kadets</strong>, and establishing Dzerzhinsky’s <strong>Cheka</strong> secret police in December 1917.</p>',
      },
      {
        stage: 3,
        date: 'Jan 1918',
        title: 'Closing the Constituent Assembly',
        tag: 'Democratic End',
        actor: 'Red Guards & Lenin',
        trigger: 'Socialist Revolutionaries won twice as many seats as the Bolsheviks',
        desc: 'Nov 1917 free election • Bolsheviks 24% • Closed after 1 day',
        connective: 'Rejecting parliamentary democracy',
        question: 'Why did Lenin shut down the Constituent Assembly after only one day?',
        level_4:
          'When Russia’s November 1917 election gave the Socialist Revolutionaries 370 seats against 175 Bolshevik seats, Lenin rejected parliamentary democracy as bourgeois and sent Red Guards to close the Tauride Palace.',
        paragraphs: [
          '<span class="para-ref">[5.5]</span> Having criticised Kerensky for delaying Russia’s democratic elections, Lenin allowed voting for the nationwide <strong>Constituent Assembly</strong> to go ahead in November 1917. Over forty million citizens voted, making it the freest election in Russian history. However, peasant voters overwhelmingly backed the Socialist Revolutionaries, who won 370 seats compared to just 175 for the Bolsheviks.',
          '<span class="para-ref">[5.6]</span> When the Constituent Assembly finally met at the Tauride Palace on 5 January 1918, delegates rejected Lenin’s demand to surrender power to Sovnarkom. Armed Bolshevik guards fired on pro-Assembly street marchers, killing twelve people, and locked the palace doors the next morning. The <strong>closing of the Constituent Assembly</strong> ended Russia’s brief experiment with multi-party democracy.',
        ],
        image: '/images/russia_soviet_union/l03_b3_red_guards_factory.jpg',
        image_alt: 'Armed Petrograd factory Red Guard detachment carrying rifles and machine guns beneath a Vulkan Factory banner',
        caption: 'Armed Red Guards from the Vulkan factory—paramilitary detachments backing Sovnarkom as it dissolved opposition bodies (Public Domain).',
        vss_stat: '370 SR Seats vs 175 Bolshevik Seats',
        vss_html:
          '<p>After losing the nationwide vote to the Socialist Revolutionaries, Lenin ordered armed Red Guards to execute the <strong>closing of the Constituent Assembly</strong> after one sitting.</p>',
      },
      {
        stage: 4,
        date: 'Mar 1918',
        title: 'Treaty of Brest-Litovsk: Reasons & Terms',
        tag: 'Catastrophic Peace',
        actor: 'Trotsky & German High Command',
        trigger: 'German armies advanced almost unopposed toward Petrograd in February 1918',
        desc: 'Brest-Litovsk 3 Mar 1918 • Lost 34% population • 3 bn roubles gold',
        connective: 'Paying a brutal price for peace',
        question: 'What were Lenin’s reasons for signing Brest-Litovsk and its main terms?',
        level_4:
          'Russia’s army had collapsed and German troops were marching on Petrograd, forcing Lenin to accept the March 1918 Treaty of Brest-Litovsk at the cost of a third of Russia’s population and half its industry.',
        paragraphs: [
          '<span class="para-ref">[5.7]</span> Lenin’s core reasons for seeking the <strong>Treaty of Brest-Litovsk</strong> were survival and keeping his promise of peace. Russia’s army had melted away, and when Trotsky walked out of talks hoping German workers would revolt, German forces marched rapidly eastward in February 1918. Lenin warned his divided party that refusing Germany’s ultimatum would destroy Bolshevik rule overnight.',
          '<span class="para-ref">[5.8]</span> Signed on 3 March 1918, the terms stripped Russia of huge western lands: Poland, Finland, Ukraine and the Baltic states. Russia lost 34 per cent of its population, 54 per cent of its industry and 89 per cent of its coalfields. Moscow also lost over half its farmland and owed three billion gold roubles.',
        ],
        image: '/images/russia_soviet_union/l05_b2_brest_litovsk_signing.jpg',
        image_alt: 'German, Austro-Hungarian and Soviet delegates seated across the negotiating table at Brest-Litovsk in 1918',
        caption: 'Delegates negotiating the Treaty of Brest-Litovsk inside the fortress town, winter 1917–18 (Public Domain).',
        vss_stat: 'Lost 34% Population & 89% Coalfields',
        vss_html:
          '<p>Facing German invasion, Lenin accepted the <strong>Treaty of Brest-Litovsk</strong>: reasons included army collapse, while terms cost Russia Ukraine, Poland, industry and coalfields.</p>',
      },
      {
        stage: 5,
        date: 'Spring 1918',
        title: 'Significance & Hostile Reactions to the Treaty',
        tag: 'Civil War Spark',
        actor: 'Allied Powers & Russian Critics',
        trigger: 'Loss of Russia’s grain belt and exit from the Allied war effort',
        desc: 'Left SRs quit cabinet • Allies intervene • White armies rally',
        connective: 'Igniting internal and foreign opposition',
        question: 'What was Brest-Litovsk’s significance and how did Russians and Allies react?',
        level_4:
          'Brest-Litovsk bought the Bolsheviks survival and shifted the capital to Moscow, yet angry Left SRs, Russian patriots and Western Allies reacted furiously, igniting foreign intervention and Civil War.',
        paragraphs: [
          '<span class="para-ref">[5.9]</span> Different reactions to the Treaty of Brest-Litovsk split opinion sharply at home and abroad. Furious Left Socialist Revolutionaries resigned from Sovnarkom and later shot the German ambassador to restart war. Russian officers saw handing away Ukraine as betrayal while cities faced fresh hunger.',
          '<span class="para-ref">[5.10]</span> Britain, France and other Western Allies condemned Russia’s exit for freeing German divisions for the Western Front. The treaty’s double-edged significance was clear. It bought Lenin breathing space to move Russia’s capital to Moscow, yet helped unite patriotic White armies and Allied troops against him.',
        ],
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'REACTIONS & SIGNIFICANCE • 1918',
          title: 'Four Shockwaves of Brest-Litovsk',
          caption: 'Explore how one treaty both saved Bolshevik survival and ignited wider conflict.',
          steps: [
            {
              kicker: '1 • Left SR Walkout',
              heading: 'End of the Coalition',
              body: 'Left SRs quit Sovnarkom in disgust, leaving the Bolsheviks (renamed the Communist Party in March 1918) as a strict one-party state.',
            },
            {
              kicker: '2 • Patriotic Fury',
              heading: 'Recruiting the Whites',
              body: 'Former tsarist officers denounced Lenin as a German agent, rallying anti-Bolshevik White armies in southern Russia and Siberia.',
            },
            {
              kicker: '3 • Allied Intervention',
              heading: 'Foreign Troops Land',
              body: 'Britain, France, Japan and the USA landed forces at Murmansk, Archangel and Vladivostok to guard Allied war supplies and oppose Bolshevik rule.',
            },
            {
              kicker: '4 • Economic Blow',
              heading: 'Food Shortages Deepen',
              body: 'Losing Ukraine’s rich grain fields deepened bread shortages in northern cities, pushing Lenin toward ruthless War Communism.',
            },
          ],
        },
        vss_stat: 'Capital Moved to Moscow: Mar 1918',
        vss_html:
          '<p>The treaty’s <strong>significance</strong> bought Lenin time, yet angry <strong>reactions</strong> from patriots, Left SRs and Western Allies helped ignite Civil War.</p>',
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Map of Territory Ceded under the Treaty of Brest-Litovsk (1918)',
        type: 'Cartographic Map',
        image: '/images/russia_soviet_union/l05_src_a_brest_map_1918.png',
        image_alt: 'Historical map showing western Russian territories lost under the March 1918 Treaty of Brest-Litovsk',
        caption: 'Territories severed from Soviet Russia under the March 1918 Treaty of Brest-Litovsk (Public Domain).',
        provenance: 'Historical territorial boundary map illustrating the March 1918 Treaty of Brest-Litovsk.',
        question_badge: 'Source Inference',
        question: 'What can you infer from Source A about the economic and strategic cost of Brest-Litovsk to Russia?',
        model_answer:
          'Source A reveals that Russia surrendered its entire western industrial and agricultural belt, losing buffer borders from Finland through Poland to Ukraine while leaving Moscow and Petrograd dangerously exposed.',
        context:
          'Losing Ukraine immediately cut off northern Russian cities from their chief grain supplies. Class Discussion: Why did Lenin argue giving up territory shown on this map was better than fighting on?',
        discussion_prompt: 'Why did Lenin argue giving up territory shown on this map was better than fighting on?',
      },
      {
        letter: 'B',
        title: 'Pro-Constituent Assembly Demonstration in Petrograd (January 1918)',
        type: 'Archival Photograph',
        image: '/images/russia_soviet_union/l05_src_b_chernov_sr_poster.jpg',
        image_alt: 'Large winter crowd of citizens marching with banners demanding power for the Constituent Assembly in January 1918',
        caption: 'Citizens demonstrating in support of the Constituent Assembly in Petrograd, 5 January 1918 (Public Domain).',
        provenance: 'Contemporary street photograph taken during the pro-Assembly march in Petrograd, 5 January 1918.',
        question_badge: 'Source Utility',
        question: 'How useful is Source B for understanding public reactions to Bolshevik rule in early January 1918?',
        model_answer:
          'Source B is very useful because it captures organised, large-scale urban opposition supporting the democratically elected Constituent Assembly on the very day Bolshevik guards dispersed marchers with gunfire.',
        context:
          'Socialist Revolutionaries under Viktor Chernov had expected democratic legitimacy to halt Bolshevik rule. Class Discussion: Why did peaceful demonstrations fail to stop Lenin closing the Assembly?',
        discussion_prompt: 'Why did peaceful demonstrations fail to stop Lenin closing the Assembly?',
      },
      {
        letter: 'C',
        title: 'The Bolshevik Decree on Land (26 October 1917)',
        type: 'Official State Decree',
        quote:
          '“Landlord ownership of land is abolished forthwith without any compensation. Landed estates, as also all crown, monastery, and church lands, with all their livestock, implements, buildings and everything pertaining thereto, shall be placed at the disposal of the peasant land committees.”',
        provenance: 'Drafted by Vladimir Lenin and passed by the Second All-Russian Congress of Soviets, 26 October 1917.',
        question_badge: 'Author’s Purpose',
        question: 'Why did Lenin adopt the Socialist Revolutionaries’ peasant land policy in Source C within hours of seizing power?',
        model_answer:
          'Lenin adopted peasant land seizures because the Bolsheviks had very little rural following and needed to win peasant support—or at least keep peasants neutral—while consolidating urban control.',
        context:
          'Though orthodox Marxism favoured state-owned collective farms, Lenin bowed to peasant reality in autumn 1917. Class Discussion: Did this decree genuinely turn peasants into loyal Bolsheviks?',
        discussion_prompt: 'Did this decree genuinely turn peasants into loyal Bolsheviks?',
      },
      {
        letter: 'D',
        title: 'Lenin’s Address to the Bolshevik Central Committee on Peace (February 1918)',
        type: 'Political Speech',
        quote:
          '“If you do not sign this peace, you will sign a death warrant for Soviet power within three weeks. The peasants do not want to fight; the army cannot fight. We must gain breathing space at any price.”',
        provenance: 'Spoken by Vladimir Lenin during heated Bolshevik Party debates before accepting German terms, February 1918.',
        question_badge: 'Source Inference',
        question: 'What does Source D reveal about Lenin’s priorities and divisions inside the Bolshevik Party in February 1918?',
        model_answer:
          'Source D reveals sharp disagreement inside the leadership, showing Lenin valued preserving Bolshevik regime survival above revolutionary pride or Russian territory because Russia’s army had collapsed.',
        context:
          'Nikolai Bukharin wanted a revolutionary guerrilla war against Germany, while Trotsky initially stalled with "neither peace nor war". Class Discussion: Was Lenin realistic or cowardly in February 1918?',
        discussion_prompt: 'Was Lenin realistic or cowardly in February 1918?',
      },
      {
        letter: 'E',
        title: 'Peasant Soldier’s Letter Home on Returning from the Front (Early 1918)',
        type: 'Ordinary Testimony',
        quote:
          '“Brothers in the village, nobody here waits for officers anymore. We heard land is being divided back home, so men drop their rifles and cram onto freight roofs. Better a bad peace alive than rotting in German wire.”',
        provenance: 'Testimony typical of rank-and-file Russian conscripts demobilising along the Western Front, winter 1917–18.',
        question_badge: 'Cross-Referencing',
        question: 'How does Source E support Lenin’s argument in Source D about Russia’s capacity to fight Germany?',
        model_answer:
          'Source E strongly confirms Lenin’s warning in Source D by showing that ordinary peasant soldiers were abandoning the trenches to claim village land rather than continuing to fight.',
        context:
          'Millions of soldier-peasants walked home carrying rifles, later playing key roles in village land divisions. Class Discussion: How did the Decree on Land directly speed up the collapse of the front line?',
        discussion_prompt: 'How did the Decree on Land directly speed up the collapse of the front line?',
      },
    ],
    vocab: [
      { term: 'Sovnarkom', definition: 'The Council of People’s Commissars, the new all-Bolshevik government cabinet formed by Lenin in October 1917.' },
      { term: 'decrees', definition: 'Immediate executive laws issued by Sovnarkom without waiting for parliamentary debate, such as on peace and land.' },
      { term: 'Constituent Assembly', definition: 'Russia’s democratically elected parliament of November 1917, shut down by Lenin after sitting for just one day.' },
      { term: 'Cheka', definition: 'The Bolshevik secret political police created in December 1917 under Felix Dzerzhinsky to crush counter-revolution.' },
      { term: 'Treaty of Brest-Litovsk', definition: 'The harsh March 1918 peace treaty taking Russia out of the First World War at huge territorial and economic cost.' },
      { term: 'reparations', definition: 'Large payments in gold, raw materials or money demanded by Germany under the Treaty of Brest-Litovsk.' },
    ],
    quiz: [
      { stage: 1, q: 'What was Sovnarkom, created on 26 October 1917?', options: ['The new Bolshevik cabinet chaired by Lenin', 'The elected Constituent Assembly parliament', 'The Tsarist secret police force', 'The German military command'], a: 0, explanation: 'Sovnarkom was the Council of People’s Commissars chaired by Lenin.' },
      { stage: 1, q: 'What did the Decree on Land of October 1917 permit?', options: ['Peasants to keep seized noble and Church land without compensation', 'British companies to rent Ukrainian estates', 'Landlords to collect three years’ back rent', 'Factories to tax rural grain harvests'], a: 0, explanation: 'It legalised peasant seizures of aristocratic, Crown and Church estates.' },
      { stage: 1, q: 'Which workplace reform did early Bolshevik decrees grant industrial workers?', options: ['An eight-hour working day and unemployment insurance', 'Automatic private ownership of Moscow palaces', 'Free shares in British shipping firms', 'Exemption from all military service forever'], a: 0, explanation: 'Worker decrees introduced an eight-hour working day and social insurance.' },
      { stage: 1, q: 'Why did Lenin issue rapid popular decrees immediately after seizing Petrograd?', options: ['To win urgent popularity across Russia', 'To please Tsar Nicholas II in Tobolsk', 'To satisfy foreign bankers in Paris', 'To prepare for rejoining the German alliance'], a: 0, explanation: 'Early decrees on peace, land and working hours brought urgent popularity across Russia.' },
      { stage: 2, q: 'Who led the Cheka secret police founded in December 1917?', options: ['Felix Dzerzhinsky', 'Alexander Kerensky', 'General Lavr Kornilov', 'Georgy Lvov'], a: 0, explanation: 'Polish revolutionary Felix Dzerzhinsky headed the Cheka.' },
      { stage: 2, q: 'Which liberal political party was outlawed by Sovnarkom in November 1917?', options: ['The Kadets (Constitutional Democrats)', 'The Petrograd Soviet executive', 'The Kronstadt naval committee', 'The Bolshevik Red Guards'], a: 0, explanation: 'The liberal Kadet party was declared illegal as an enemy of the people.' },
      { stage: 2, q: 'Which minor socialist party briefly joined Sovnarkom as junior partners in late 1917?', options: ['The Left Socialist Revolutionaries', 'The Conservative Octobrists', 'The German Social Democrats', 'The British Labour Party'], a: 0, explanation: 'Left SRs briefly entered Sovnarkom before quitting over Brest-Litovsk.' },
      { stage: 2, q: 'How did Sovnarkom restrict public criticism during November 1917?', options: ['By shutting down opposition newspapers', 'By holding open televised debates', 'By inviting tsarist ministers back to the Winter Palace', 'By expanding the State Duma’s press freedoms'], a: 0, explanation: 'Hostile non-Bolshevik newspapers were swiftly closed down.' },
      { stage: 3, q: 'Which party won the largest share of seats (370) in the November 1917 Constituent Assembly elections?', options: ['The Socialist Revolutionaries (SRs)', 'The Bolsheviks', 'The Kadets', 'The Mensheviks'], a: 0, explanation: 'Peasant backing gave the SRs 370 seats against 175 for the Bolsheviks.' },
      { stage: 3, q: 'How many seats did the Bolsheviks win in the Constituent Assembly election?', options: ['Just 175 seats', 'Over 600 seats', 'Zero seats outside Moscow', 'Every seat in Petrograd'], a: 0, explanation: 'The Bolsheviks won just 175 seats against 370 for the Socialist Revolutionaries.' },
      { stage: 3, q: 'When did Bolshevik guards shut the Constituent Assembly doors after its first day?', options: ['Locked palace doors the next morning', 'Four full years later in 1922', 'Six months later under Kerensky', 'Two weeks later in Siberia'], a: 0, explanation: 'Red Guards locked the Tauride Palace doors the very next morning on 6 January 1918.' },
      { stage: 3, q: 'Why did armed Bolshevik guards lock the Tauride Palace on 6 January 1918?', options: ['Delegates rejected Lenin’s demand to surrender power to Sovnarkom', 'Voting booths in Petrograd had burned down', 'Tsar Nicholas II ordered new ballots', 'British warships shelled Moscow'], a: 0, explanation: 'Because delegates rejected Lenin’s demand to hand power to Sovnarkom, guards closed the Assembly.' },
      { stage: 4, q: 'Why did Lenin insist on signing the Treaty of Brest-Litovsk in March 1918?', options: ['Russia’s army melted away as German forces marched eastward', 'German workers had already seized Berlin', 'Britain promised to pay Russia’s war debts', 'Ukraine offered to feed Petrograd for free'], a: 0, explanation: 'Russia’s army melted away while German forces marched rapidly eastward in February 1918.' },
      { stage: 4, q: 'Approximately what share of Russia’s population was lost under Brest-Litovsk?', options: ['34 per cent (around one-third)', '2 per cent', '75 per cent', '0 per cent'], a: 0, explanation: 'Russia lost roughly 34% of its population across ceded western provinces.' },
      { stage: 4, q: 'Which vital grain-producing region did Soviet Russia surrender under Brest-Litovsk?', options: ['Ukraine', 'Siberia', 'The Urals', 'Kamchatka'], a: 0, explanation: 'Losing Ukraine cost Soviet Russia critical farmland and coal reserves.' },
      { stage: 4, q: 'How much gold reparations did Germany demand at Brest-Litovsk?', options: ['Three billion roubles in gold', 'Ten thousand pounds of wheat', 'One million horses', 'Nothing besides an apology'], a: 0, explanation: 'Germany imposed three billion roubles in gold alongside vast land losses.' },
      { stage: 5, q: 'How did the Left Socialist Revolutionaries react to the Treaty of Brest-Litovsk?', options: ['They resigned from Sovnarkom in protest', 'They voted unanimously to praise Trotsky', 'They joined the German army in Finland', 'They disbanded all peasant villages'], a: 0, explanation: 'Outraged Left SRs walked out of Sovnarkom, ending the coalition.' },
      { stage: 5, q: 'Why did Britain, France and Western Allies condemn the Treaty of Brest-Litovsk?', options: ['It freed German divisions for the Western Front', 'They wanted to celebrate Soviet socialism', 'They hoped to buy cheap coal from Moscow', 'They intended to crown Trotsky as Tsar'], a: 0, explanation: 'Allies condemned Russia’s exit for freeing German divisions to attack on the Western Front.' },
      { stage: 5, q: 'Where did Lenin move the Soviet capital in March 1918 for greater safety from German attack?', options: ['Moscow', 'Yekaterinburg', 'Vladivostok', 'Kyiv'], a: 0, explanation: 'Moscow lay deeper inland than vulnerable coastal Petrograd.' },
      { stage: 5, q: 'What was the double-edged domestic consequence of Brest-Litovsk inside Russia?', options: ['It helped unite patriotic White armies and Allied troops', 'It permanently ended all internal opposition to Lenin', 'It kept the multi-party Constituent Assembly open', 'It made Ukraine richer for Moscow’s factories'], a: 0, explanation: 'Though saving Lenin short-term, the treaty helped unite patriotic White armies and Allied troops against him.' },
    ],
    exam_practice: {
      q1_inference: {
        question: 'Give two things you can infer from Source A about the impact of the Treaty of Brest-Litovsk on Soviet Russia.',
        source_letter: 'A',
        tier_l1: 'The map shows Russia lost land in the west. Some big areas near Germany were taken away.',
        tier_l2: 'Firstly, Source A shows Russia lost huge western borderlands including Ukraine, Poland and the Baltic states. Secondly, this pushed the frontier much closer to Moscow and Petrograd, reducing both economic wealth and military security.',
      },
      q2_explain: {
        question: 'Explain why the Bolsheviks signed the Treaty of Brest-Litovsk in March 1918.',
        stimulus: ['Collapse of the Russian army', 'Bolshevik promises of peace'],
        tier_l1: 'They signed it because soldiers did not want to fight anymore and Lenin had promised peace in 1917.',
        tier_l2: 'Lenin promised immediate peace to gain soldier support, and by February 1918 Russia’s army had collapsed. German armies advanced rapidly eastward, threatening Petrograd, so Lenin accepted harsh terms simply to keep the Bolshevik regime alive.',
        tier_l4:
          'One decisive reason was the total disintegration of the Russian army after October 1917. Front-line peasant soldiers had deserted in millions to claim village land following the Decree on Land, leaving Soviet Russia defenceless when Germany resumed its offensive in February 1918 and marched swiftly toward Petrograd. A second linked reason was Lenin’s overriding priority of regime survival and honouring his slogan of "Peace, Bread and Land". While Bukharin urged revolutionary guerrilla war, Lenin recognised that continuing a war Russia could not fight would destroy Sovnarkom within weeks, just as war exhaustion had toppled both Tsar Nicholas II and Kerensky; sacrificing 34 per cent of the population bought crucial breathing space to relocate the capital to Moscow.',
      },
    },
    four_corners: [
      { corner: 'A', statement: 'Early Bolshevik decrees were genuine socialist idealism rather than a bid for power.' },
      { corner: 'B', statement: 'Closing the Constituent Assembly proved Lenin never believed in democracy.' },
      { corner: 'C', statement: 'Signing Brest-Litovsk was Lenin’s greatest political gamble, not cowardice.' },
      { corner: 'D', statement: 'Brest-Litovsk made a brutal Russian Civil War practically unavoidable.' },
    ],
    standoff: {
      title: 'Was Brest-Litovsk Wise Realism or National Betrayal?',
      side_a: {
        label: 'Wise Survival Strategy',
        points: [
          'Russia’s army had melted away; fighting Germany meant instant Bolshevik collapse.',
          'Moving the capital to Moscow gave Lenin breathing space to build the Red Army.',
          'Germany soon lost the wider war in November 1918, letting Soviet Russia reclaim lands.',
        ],
      },
      side_b: {
        label: 'National Disaster & Betrayal',
        points: [
          'Surrendered 34% of the population, 54% of industry and 89% of coal mines.',
          'Cost Russia Ukraine’s grain belt, causing acute hunger across northern cities.',
          'Enraged Russian officers and Western Allies, triggering Civil War and invasion.',
        ],
      },
    },
  },

  // =========================================================================
  // LESSON 6 — The Russian Civil War: Whites, Foreign Intervention & Trotsky
  // =========================================================================
  {
    num: 6,
    ktNum: 2,
    id: 'russia_l6',
    prefix: 'KT 2.2',
    title: 'The Civil War & Bolshevik Victory',
    enquiry: 'Why did the Reds win the Russian Civil War against the Whites and foreign powers?',
    thematic_strand: 'War, Logistics & Ideological Unity',
    datesBadge: '1918 – 1921',
    topicLabel: 'Key Topic 2.2 • Civil War, Trotsky & Foreign Intervention',
    specification_anchor:
      'The causes, nature and consequences of the Civil War, including the roles of Trotsky and foreign intervention; reasons for Bolshevik victory and White defeat.',
    banner_image: '/images/russia_soviet_union/cover_kt2_bolsheviks_1917_24.jpg',
    banner_caption:
      'Red Army troops marching through Kharkov in 1920 during the Russian Civil War (Public Domain).',
    learning_objective:
      'Analyse the causes and nature of the Civil War, evaluate Trotsky’s Red Army leadership and foreign intervention, and explain why the Reds defeated the Whites.',
    vocab_cloze_text:
      'By summer 1918, anti-Bolshevik [Whites]—from monarchists to rival socialists—clashed with Lenin’s Reds in a brutal [Civil War], complicated by [foreign intervention] from Britain, France, Japan and the USA. Appointed War Commissar, Leon Trotsky rebuilt the [Red Army] using strict discipline and ex-tsarist officers shadowed by a loyal [political commissar]. Across war-torn Ukraine, ruthless militias also unleashed antisemitic [pogrom] attacks while White disunity doomed their cause by 1921.',
    bridges: [
      'Stage 1 explains the causes of the Civil War and who made up the rival Red, White and Green forces.',
      'Stage 2 investigates the brutal nature of the Civil War and Allied foreign intervention.',
      'Stage 3 analyses how Trotsky transformed the Red Army into a disciplined fighting machine.',
      'Stage 4 compares Red geographical and political strengths against fatal White weaknesses.',
      'Stage 5 evaluates the devastating consequences of Bolshevik victory by 1921.',
    ],
    do_now: [
      {
        q: 'From Lesson 5: Why did angry Russian officers and Western Allies condemn the Treaty of Brest-Litovsk in March 1918?',
        a: 'Officers felt Russia had betrayed the nation by ceding western lands, while Britain and France feared Germany would seize Allied war supplies and move troops west.',
      },
      {
        q: 'From Lesson 5: What happened to the elected Constituent Assembly in January 1918?',
        a: 'Bolshevik Red Guards closed it after one sitting because the Socialist Revolutionaries had won twice as many seats as the Bolsheviks.',
      },
      {
        q: 'From Lesson 2: What had happened when General Kornilov attempted to march on Petrograd in August 1917?',
        a: 'Railway workers blocked his trains and Bolshevik agitators persuaded his troops to desert, collapsing the coup without a battle.',
      },
    ],
    stages: [
      {
        stage: 1,
        date: 'Summer 1918',
        title: 'Causes & Rival Factions of the Civil War',
        tag: 'Divided Empire',
        actor: 'Reds, Whites & Greens',
        trigger: 'Closure of Constituent Assembly, Brest-Litovsk and Czech Legion revolt',
        desc: 'Whites unite loosely • Czech Legion seize rail • Greens defend villages',
        connective: 'Sparking multi-sided warfare',
        question: 'What were the main causes of the Civil War and who fought in it?',
        level_4:
          'Anger over Brest-Litovsk, closing the Constituent Assembly and grain seizures united monarchists and SRs into White armies, sparked by the Czech Legion’s railway revolt in May 1918 while peasant Greens fought both sides.',
        paragraphs: [
          '<span class="para-ref">[6.1]</span> The causes of the Russian <strong>Civil War</strong> grew out of anger over closing the Constituent Assembly, signing Brest-Litovsk and early grain seizures. Fighting erupted in May 1918 when 40,000 armed Czech prisoners of war—known as the Czech Legion—seized the Trans-Siberian Railway after clashing with local Soviets. Soon anti-Bolshevik forces known as the <strong>Whites</strong> assembled around tsarist generals Anton Denikin, Nikolai Yudenich and Alexander Kolchak.',
          '<span class="para-ref">[6.2]</span> Alongside Reds and Whites stood regional peasant armies called the Greens, who fought both sides to stop men and grain being taken from villages. National independence armies in Ukraine, Poland and the Baltic also battled Moscow. Yet the Whites shared only hatred of Bolshevism: tsarist officers wanted empire restored, while moderate socialists wanted the Constituent Assembly back.',
        ],
        image: '/images/russia_soviet_union/atlas/rsu_atlas_kt2_civil_war_brest_litovsk.svg',
        image_alt: 'Map of Soviet Russia 1918 to 1921 showing Brest-Litovsk borders, Bolshevik central heartland, White army fronts and foreign intervention ports',
        caption: 'Cartographic synthesis showing the compact Bolshevik railway heartland encircled by divided White fronts and Allied ports, 1918–21.',
        vss_stat: 'Czech Legion Seized Railway: May 1918',
        vss_html:
          '<p>Anger over Brest-Litovsk and the Assembly triggered the <strong>Civil War</strong>: divided <strong>Whites</strong>, regional Greens and the Czech Legion challenged Lenin’s Reds.</p>',
      },
      {
        stage: 2,
        date: '1918 – 1920',
        title: 'Nature of Fighting & Foreign Intervention',
        tag: 'Total Brutality',
        actor: 'Britain, France, Japan & USA',
        trigger: 'Western Allies feared communism and German capture of war supplies',
        desc: 'Mobile rail front • Both sides commit atrocities • Half-hearted Allied aid',
        connective: 'Internationalising a bitter conflict',
        question: 'What was the nature of the Civil War and why did foreign intervention fail?',
        level_4:
          'Unlike First World War trenches, fighting surged along railway lines with atrocities by both sides, while half-hearted foreign intervention from Britain, France, Japan and the USA let Reds pose as patriots.',
        paragraphs: [
          '<span class="para-ref">[6.3]</span> Unlike First World War trench deadlock, the Civil War’s nature was brutal, fast-moving and fought along railway corridors by cavalry and armoured trains. Both Red and White troops tortured prisoners, burned rebellious villages and massacred Jewish communities in horrific pogroms across Ukraine. Around ten million people perished, mostly from typhus, cold and starvation rather than bullets.',
          '<span class="para-ref">[6.4]</span> <strong>Foreign intervention</strong> complicated the war as Britain, France, Japan and the United States sent troops, artillery and money to the Whites. Western leaders hoped to guard Allied weapons ports, restart war against Germany and stop communism spreading. Yet war-weary Western soldiers refused major offensives, withdrawing by 1920 and handing Lenin easy propaganda against "foreign invaders".',
        ],
        image: '/images/russia_soviet_union/l06_b2_trotsky_armoured_train.jpg',
        image_alt: 'Heavy steel-plated armoured train United Russia used along railway lines during the Russian Civil War',
        caption: 'An armoured train ("United Russia") during the Russian Civil War—steel trains turned railway junctions into decisive battlefields (Public Domain).',
        vss_stat: '~10 Million Dead in War & Famine',
        vss_html:
          '<p>The <strong>Civil War</strong> saw mobile railway battles and atrocities, while half-hearted <strong>foreign intervention</strong> failed to defeat Moscow and boosted Red patriotic propaganda.</p>',
      },
      {
        stage: 3,
        date: '1918 – 1920',
        title: 'Leon Trotsky & the Red Army Machine',
        tag: 'Military Architect',
        actor: 'Leon Trotsky',
        trigger: 'Early volunteer Red Guards proved chaotic against professional White forces',
        desc: '5m conscripts • Ex-tsarist officers • Family hostages • Armoured train HQ',
        connective: 'Forging ruthless military discipline',
        question: 'How did Leon Trotsky turn the Red Army into a disciplined winning force?',
        level_4:
          'As War Commissar, Trotsky expanded the Red Army to five million conscripts, forced experienced ex-tsarist officers to serve under political commissars, restored the death penalty, and rallied troops from his armoured train.',
        paragraphs: [
          '<span class="para-ref">[6.5]</span> Appointed Commissar for War in March 1918, Leon <strong>Trotsky</strong> rebuilt chaotic Red Guards into a five-million-strong conscript <strong>Red Army</strong>. Defying angry fellow Bolsheviks, Trotsky recruited around 50,000 experienced former tsarist officers to command troops effectively. To stop betrayal, Bolshevik political commissars shadowed every commander, while officers’ families were held hostage in Moscow.',
          '<span class="para-ref">[6.6]</span> Trotsky restored traditional ranks, harsh discipline and execution for desertion—even ordering every tenth man shot in fleeing units. For over two years he lived aboard a fortified armoured train equipped with printing presses, radio transmitters and spare boots. Appearing suddenly at crisis points near Tsaritsyn, Kazan and Petrograd, Trotsky’s energy inspired victory.',
        ],
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'TROTSKY’S TRANSFORMATION • 1918–20',
          title: 'Four Keys to Red Army Victory',
          caption: 'Explore how War Commissar Trotsky turned militias into a five-million-strong army.',
          steps: [
            {
              kicker: '1 • Former Tsarist Officers',
              heading: 'Buying Military Expertise',
              body: '50,000 former imperial officers brought essential battle command, watched constantly by loyal communist political commissars.',
            },
            {
              kicker: '2 • Brutal Iron Discipline',
              heading: 'Death Penalty Restored',
              body: 'Soldier committees were abolished and fleeing troops faced shooting squads, ensuring orders were obeyed under fire.',
            },
            {
              kicker: '3 • Armoured HQ Train',
              heading: 'Mobility & Propaganda',
              body: 'Trotsky travelled over 65,000 miles by armoured rail, bringing boots, tobacco, speeches and urgent reserves to threatened fronts.',
            },
            {
              kicker: '4 • Mass Conscription',
              heading: 'Five Million Soldiers',
              body: 'Compulsory recruitment in populous central provinces gave the Red Army overwhelming manpower over smaller White forces.',
            },
          ],
        },
        vss_stat: '5 Million Red Army Soldiers',
        vss_html:
          '<p>War Commissar Leon <strong>Trotsky</strong> built a five-million-strong <strong>Red Army</strong> using ex-tsarist officers, political commissars, harsh discipline and his mobile armoured train.</p>',
      },
      {
        stage: 4,
        date: '1919 – 1920',
        title: 'Bolshevik Strengths vs White Defeat',
        tag: 'Decisive Contrast',
        actor: 'Central Reds vs Divided Whites',
        trigger: 'The Reds controlled Moscow, Petrograd, armaments factories and internal rail lines to move troops fast.',
        desc: 'Central rail hub • Industrial factories • Divided Whites • Peasant hostility',
        connective: 'Divided White generals Kolchak, Denikin and Yudenich quarrelled, looted villages and returned land to former landlords.',
        question: 'Why did Red strengths combine with White weaknesses to ensure victory?',
        level_4:
          'The Reds controlled central factories around Moscow and Petrograd and shifted forces rapidly along internal rail lines, whereas separated White generals Denikin, Kolchak and Yudenich quarrelled, let officers loot villages and restored landlords.',
        paragraphs: [
          '<span class="para-ref">[6.7]</span> Geography and unity gave Lenin decisive reasons for Bolshevik <strong>victory</strong>. The Reds held Russia’s central heartland containing Moscow, Petrograd, main armaments factories and railway hubs. Operating on short internal rail lines, Red commanders shifted troops rapidly from Kolchak in the east to Denikin in the south and Yudenich outside Petrograd.',
          '<span class="para-ref">[6.8]</span> Conversely, White <strong>defeat</strong> flowed from bitter disunity and social blindness. Separated across Siberia, southern Russia and Estonia, White generals quarrelled over power, rarely attacked together, and let officers loot villages. Crucially, returning seized estates to former landlords convinced Russian peasants that a White triumph meant losing their land.',
        ],
        image: '/images/russia_soviet_union/l06_b1_white_armies_kolchak.jpg',
        image_alt: 'White Army commander General Anton Denikin photographed later in exile after the defeat of anti-Bolshevik forces',
        caption: 'Former White commander General Anton Denikin (seen later in exile): divided White leaders refused to coordinate or promise peasants land (CC BY-SA).',
        vss_stat: 'Central Heartland & Rail Hub Control',
        vss_html:
          '<p>Bolshevik <strong>victory</strong> relied on central factories, short rail lines and unity, while White <strong>defeat</strong> stemmed from divided generals and restoring landlords’ estates.</p>',
      },
      {
        stage: 5,
        date: '1920 – 1921',
        title: 'Consequences of the Civil War',
        tag: 'Ruined Victor',
        actor: 'Communist State',
        trigger: 'Last main White armies evacuated Crimea in November 1920',
        desc: 'Empire shattered • Economy ruined • Polish defeat 1920 • Militarised state',
        connective: 'Measuring the cost of survival',
        question: 'What were the key consequences of the Civil War by 1921?',
        level_4:
          'Although Wrangel’s defeat sealed Communist survival by 1921, war wrecked industry to one-fifth of 1913 output, ruined railways, halted European revolution in Poland, and forged a militarised dictatorship.',
        paragraphs: [
          '<span class="para-ref">[6.9]</span> By November 1920, Baron Wrangel’s surviving White forces evacuated Crimea, sealing Communist survival across Russia by 1921. Fighting in Central Asia and the Far East dragged into 1922. Yet the consequences were devastating: industrial output fell to one-fifth of 1913 levels, railways lay broken, and coal and iron production collapsed.',
          '<span class="para-ref">[6.10]</span> Politically, the Civil War transformed the Bolsheviks into a hardened military dictatorship accustomed to ruling by force and decree. Hopes of sparking European revolution died when Poland defeated the Red Army outside Warsaw in August 1920. Lenin now governed an isolated, starving country alone.',
        ],
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'CONSEQUENCES BY 1921',
          title: 'Five Lasting Legacies of Civil War',
          caption: 'Examine how surviving the Civil War reshaped Soviet politics, borders and society.',
          steps: [
            {
              kicker: '1 • Human Catastrophe',
              heading: '10 Million Lives Lost',
              body: 'Combat, executions, typhus epidemics and famine devastated cities; Moscow and Petrograd lost half their populations as workers fled for food.',
            },
            {
              kicker: '2 • Economic Ruin',
              heading: 'Industry Collapsed',
              body: 'Industrial production fell below 20% of pre-1914 output, coal mining stalled and transport networks lay wrecked.',
            },
            {
              kicker: '3 • Militarised Dictatorship',
              heading: 'Rule by Command',
              body: 'Hundreds of thousands of Bolsheviks learned harsh wartime habits of issuing orders and shooting dissenters rather than debating democracy.',
            },
            {
              kicker: '4 • National Isolation',
              heading: 'Defeat in Poland (1920)',
              body: 'Polish victory at the Battle of Warsaw halted Red Army expansion into Europe, isolating Soviet Russia.',
            },
            {
              kicker: '5 • Empire Rebuilt',
              heading: 'Conquest of Borderlands',
              body: 'Though Poland, Finland and the Baltic states remained free, the Red Army retook Ukraine, Belarus and the Caucasus.',
            },
          ],
        },
        vss_stat: 'Output Fell to 1/5th of 1913 Levels',
        vss_html:
          '<p>Civil War <strong>consequences</strong> ensured Communist survival but wrecked industry, cost ten million lives, halted expansion in Poland and hardened wartime dictatorship.</p>',
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Bolshevik Propaganda Poster: “Have You Volunteered?” (1920)',
        type: 'Political Poster',
        image: '/images/russia_soviet_union/l06_src_a_bolshevik_poster_vrangel.jpg',
        image_alt: 'Iconic 1920 Soviet propaganda poster by Dmitry Moor showing a Red Army soldier pointing directly at the viewer asking Have You Volunteered?',
        caption: 'Dmitry Moor’s famous Civil War recruitment poster asking citizens: “Have you volunteered?” (Public Domain).',
        provenance: 'Designed by Soviet artist Dmitry Moor in 1920 to urge factory workers and peasants to enlist in the Red Army.',
        question_badge: 'Author’s Purpose',
        question: 'Why did Dmitry Moor design Source A in this direct, confronting style during 1920?',
        model_answer:
          'Moor showed a Red Army soldier pointing straight at the viewer against smoking factory chimneys to make military service feel like an urgent personal duty to defend workers’ gains.',
        context:
          'Trotsky understood morale mattered as much as rifles, covering railway stations with bold, simple posters readable even by illiterate peasants. Class Discussion: How does Source A avoid mentioning hunger or harsh discipline?',
        discussion_prompt: 'How does Source A avoid mentioning hunger or harsh discipline?',
      },
      {
        letter: 'B',
        title: 'White Army Propaganda Poster Depicting Trotsky (1919)',
        type: 'Political Poster',
        image: '/images/russia_soviet_union/l06_src_b_white_poster.jpg',
        image_alt: 'Anti-Bolshevik White propaganda poster portraying Leon Trotsky as a monstrous red figure looming over Moscow above piles of human skulls',
        caption: 'White Army propaganda poster depicting Trotsky above Moscow and piles of skulls, 1919 (Public Domain).',
        provenance: 'Produced by White propaganda offices (OSVAG) in southern Russia, 1919.',
        question_badge: 'Reliability & Provenance',
        question: 'What can you infer from Source B about how White propaganda tried to win support—and why did this message fail?',
        model_answer:
          'Source B sought to terrify Russians by blaming Trotsky and Jewish or "alien" Bolsheviks for Moscow’s destruction and mass death, yet it offered peasants no positive promise to protect their newly won land.',
        context:
          'White propaganda routinely blended anti-Bolshevism with violent antisemitism while remaining vague about Russia’s future land ownership. Class Discussion: Compare Source A and Source B—which gave ordinary people a clearer reason to fight?',
        discussion_prompt: 'Compare Source A and Source B—which gave ordinary people a clearer reason to fight?',
      },
      {
        letter: 'C',
        title: 'Trotsky’s Order on Deserters and Commanders (1918)',
        type: 'Military Order',
        quote:
          '“I give warning that if any unit retreats without orders, the first to be shot will be the commissar, and second the commander. Cowards, self-seekers and traitors will not escape the bullet.”',
        provenance: 'Issued by Leon Trotsky aboard his armoured train during the critical Volga campaign, August 1918.',
        question_badge: 'Source Inference',
        question: 'What does Source C reveal about Trotsky’s methods for restoring Red Army discipline in 1918?',
        model_answer:
          'Source C reveals that Trotsky enforced absolute obedience through fear of instant execution, holding both military commanders and Bolshevik political commissars personally accountable for any retreat.',
        context:
          'Shortly after issuing this order near Kazan, Trotsky ordered every tenth soldier in a retreating regiment shot. Class Discussion: Was Trotsky’s brutality essential for victory, or did geographical advantages matter more?',
        discussion_prompt: 'Was Trotsky’s brutality essential for victory, or did geographical advantages matter more?',
      },
      {
        letter: 'D',
        title: 'Report on White Rule in Southern Russia by General Wrangel (1919)',
        type: 'Private Diary',
        quote:
          '“We are not delivering Russia, we are plundering her. Officers are turning towns into personal estates, taking bribes, drinking and driving the peasants straight back into the arms of the Bolsheviks.”',
        provenance: 'Written by senior White general Baron Pyotr Wrangel observing fellow White commanders in southern Russia, 1919.',
        question_badge: 'Source Utility',
        question: 'How useful is Source D for explaining reasons for White defeat in the Civil War?',
        model_answer:
          'Source D is highly useful because it comes from a senior White general admitting privately that White corruption, looting and alienation of peasants destroyed their own support.',
        context:
          'Unlike boastful public speeches, Wrangel’s private observation reveals severe indiscipline inside White rear areas. Class Discussion: Why was a White commander’s confession more damaging than Bolshevik criticism?',
        discussion_prompt: 'Why was a White commander’s confession more damaging than Bolshevik criticism?',
      },
      {
        letter: 'E',
        title: 'Winston Churchill on British Aid and Withdrawal (1919–20)',
        type: 'Government Statement',
        quote:
          '“Were they to win, they owed it not to foreign bayonets, for we Allies gave only half-hearted aid—sending old rifles and surplus uniforms while refusing to commit our own exhausted armies to Moscow.”',
        provenance: 'Adapted from statements by British Secretary of State for War Winston Churchill reflecting on Allied intervention, 1920.',
        question_badge: 'Cross-Referencing',
        question: 'How does Source E explain why foreign intervention failed to stop a Bolshevik victory?',
        model_answer:
          'Source E shows Allied intervention was half-hearted and inconsistent—Britain and its partners sent surplus weapons rather than decisive combat armies, helping Bolshevik propaganda depict Whites as foreign puppets.',
        context:
          'British dockworkers even struck in 1920 to stop ships loading munitions bound for Poland against Soviet Russia. Class Discussion: Did foreign intervention hurt the Whites more than it helped them?',
        discussion_prompt: 'Did foreign intervention hurt the Whites more than it helped them?',
      },
    ],
    vocab: [
      { term: 'Civil War', definition: 'The bloody 1918–21 conflict between Lenin’s Reds and their divided White, Green and national rivals.' },
      { term: 'Whites', definition: 'A loose anti-Bolshevik coalition including monarchists, former tsarist generals, liberals and moderate socialists.' },
      { term: 'foreign intervention', definition: 'Troops, weapons and funds sent by Britain, France, Japan and the USA to aid White forces in 1918–20.' },
      { term: 'Red Army', definition: 'The five-million-strong revolutionary military force created and disciplined by Leon Trotsky.' },
      { term: 'political commissar', definition: 'A loyal Communist official attached to Red Army units to watch ex-tsarist officers and enforce morale.' },
      { term: 'pogrom', definition: 'Violent organised mob attack or massacre targeting Jewish communities, widespread during Civil War fighting.' },
    ],
    quiz: [
      { stage: 1, q: 'Which event in May 1918 triggered full-scale fighting along the Trans-Siberian Railway?', options: ['The revolt of the 40,000-strong Czech Legion', 'Tsar Nicholas II returning to Petrograd', 'Britain landing tanks in Moscow', 'Lenin signing the Treaty of Versailles'], a: 0, explanation: 'The armed Czech Legion seized stations along the Trans-Siberian Railway in May 1918.' },
      { stage: 1, q: 'Who were the "Whites" during the Russian Civil War?', options: ['Anti-Bolshevik forces around tsarist generals and moderate socialists', 'Lenin’s loyal Petrograd Red Guards', 'German infantry guarding Brest-Litovsk', 'Factory workers supporting Trotsky'], a: 0, explanation: 'The Whites united tsarist officers and moderate socialists sharing hatred of Bolshevism.' },
      { stage: 1, q: 'Who were the "Green" forces fighting in the countryside?', options: ['Regional peasant armies that fought both sides', 'British naval landing parties', 'Tsarist palace cavalry in Petrograd', 'Allied diplomats in Moscow'], a: 0, explanation: 'Green peasant armies fought both Reds and Whites to stop men and grain being taken from villages.' },
      { stage: 1, q: 'Name two prominent White military commanders.', options: ['Kolchak and Denikin', 'Stalin and Molotov', 'Zinoviev and Kamenev', 'Rasputin and Stolypin'], a: 0, explanation: 'Admiral Kolchak fought in Siberia and General Denikin commanded in southern Russia.' },
      { stage: 2, q: 'How did Civil War battles differ from First World War trench fighting?', options: ['Fast-moving along railway corridors using cavalry and armoured trains', 'No artillery or horses were ever used', 'Fighting lasted only six weeks near Berlin', 'Armies stayed inside concrete trenches for four years'], a: 0, explanation: 'Armoured trains and cavalry gave the Civil War fast-moving campaigns along railway corridors.' },
      { stage: 2, q: 'What caused most of the roughly ten million deaths during the Civil War era?', options: ['Mostly typhus, cold and starvation rather than bullets', 'Naval battles in the Atlantic Ocean', 'Nuclear accidents in Siberia', 'Volcanic eruptions in the Caucasus'], a: 0, explanation: 'Typhus, cold and starvation claimed far more lives than battlefield bullets.' },
      { stage: 2, q: 'Which four major foreign powers intervened against the Bolsheviks in 1918–20?', options: ['Britain, France, Japan and the United States', 'Spain, Italy, Brazil and Egypt', 'Sweden, Norway, China and India', 'Germany, Austria, Greece and Turkey'], a: 0, explanation: 'Britain, France, Japan and the USA deployed forces and supplied White armies.' },
      { stage: 2, q: 'Why did British and French intervention ultimately prove ineffective?', options: ['Aid was half-hearted and war-weary Allied troops withdrew by 1920', 'German armies joined the Reds to sink Allied ships', 'Allied troops conquered Moscow in 1919 and left immediately', 'Trotsky paid Britain in gold to retreat'], a: 0, explanation: 'Tired of world war, Allied governments withdrew troops and let Lenin claim patriotic victory.' },
      { stage: 3, q: 'What senior military post did Leon Trotsky hold from March 1918?', options: ['Commissar for War', 'Tsarist Chief of Police', 'Mayor of Vladivostok', 'Head of the Cheka'], a: 0, explanation: 'Trotsky became War Commissar, rebuilding Red Guards into the Red Army.' },
      { stage: 3, q: 'Approximately how many former tsarist officers did Trotsky recruit into the Red Army?', options: ['Around 50,000 experienced officers', 'None—all officers were banned', 'Only 25 retired admirals', 'Half a million German officers'], a: 0, explanation: 'Roughly 50,000 ex-imperial officers led troops under strict commissar supervision.' },
      { stage: 3, q: 'How did Trotsky ensure former tsarist officers stayed loyal to the Reds?', options: ['Political commissars watched them and their families were held hostage', 'He doubled their aristocratic titles', 'He paid them in British sterling', 'He sent them home before battles began'], a: 0, explanation: 'Commissars countersigned orders while family hostages deterred betrayal.' },
      { stage: 3, q: 'What equipped Trotsky’s fortified armoured train during his two years at the front?', options: ['Printing presses, radio transmitters and spare boots', 'Tsar Nicholas II and British tanks', 'Gold bars from Siberia', 'Naval torpedo launchers'], a: 0, explanation: 'Trotsky’s fortified armoured train carried printing presses, radio transmitters and spare boots.' },
      { stage: 4, q: 'What vital geographic advantage helped secure Bolshevik victory?', options: ['Controlling central Russia’s Moscow-Petrograd hub, factories and dense rail network', 'Holding uninhabited Arctic islands', 'Having ports next to New York', 'Controlling Siberian permafrost'], a: 0, explanation: 'Central rail hubs allowed fast internal troop movements and arms manufacture.' },
      { stage: 4, q: 'Why did White offensives fail to crush the Reds in 1919?', options: ['White generals quarrelled and rarely attacked together', 'The Whites refused to accept any foreign rifles', 'White troops mutinied to join Germany', 'Kolchak and Denikin ran out of horses'], a: 0, explanation: 'White generals quarrelled over power and rarely attacked together.' },
      { stage: 4, q: 'Why did most peasants prefer a Red victory over a White victory?', options: ['Whites returned seized land to former landlords while Bolsheviks let peasants keep it', 'Reds promised never to touch village grain', 'Whites banned all farming across Russia', 'Reds invited priests to run collective farms'], a: 0, explanation: 'Though peasants hated grain raids, Whites threatened to restore landlord estates.' },
      { stage: 4, q: 'Across which three widely separated fronts did White generals fail to unite?', options: ['Siberia, southern Russia and Estonia', 'Moscow, Petrograd and Warsaw', 'Berlin, Vienna and Paris', 'Crimea, Alaska and Ukraine'], a: 0, explanation: 'Separated across Siberia, southern Russia and Estonia, White generals quarrelled instead of coordinating.' },
      { stage: 5, q: 'Which surviving White leader evacuated southern Crimea in November 1920?', options: ['Baron Wrangel', 'Admiral Kolchak', 'General Kornilov', 'Tsar Nicholas II'], a: 0, explanation: 'Baron Wrangel evacuated his surviving White forces from Crimea in November 1920.' },
      { stage: 5, q: 'Roughly how low had Russian industrial output dropped by the end of the Civil War?', options: ['To about one-fifth (20%) of 1913 levels', 'It doubled compared to 1913', 'It stayed unchanged at 100%', 'It fell by only 5%'], a: 0, explanation: 'Years of war wrecked factories, reducing industrial output to around 20% of 1913 levels.' },
      { stage: 5, q: 'Which country defeated the Red Army outside Warsaw in August 1920, halting hopes of European revolution?', options: ['Poland', 'Finland', 'Japan', 'Romania'], a: 0, explanation: 'Poland’s 1920 victory forced Soviet Russia to focus inward on survival.' },
      { stage: 5, q: 'How did fighting the Civil War reshape Bolshevik political culture?', options: ['A hardened military dictatorship ruling by force and decree', 'It convinced Lenin to restore parliament immediately', 'It dissolved the Red Army and Cheka in 1921', 'It encouraged gentle multi-party debate'], a: 0, explanation: 'The Civil War hardened the Bolsheviks into a military dictatorship ruling by force and decree.' },
    ],
    exam_practice: {
      q1_inference: {
        question: 'Give two things you can infer from Source B about White propaganda against the Bolsheviks during the Civil War.',
        source_letter: 'B',
        tier_l1: 'The poster shows Trotsky as a scary red devil sitting on skulls near Moscow.',
        tier_l2: 'Firstly, Source B presents Trotsky as a bloodthirsty monster responsible for mass deaths shown by the pile of skulls. Secondly, it aims to stir religious and anti-revolutionary hatred to unite Russians behind the Whites.',
      },
      q2_explain: {
        question: 'Explain why the Bolsheviks won the Russian Civil War (1918–21).',
        stimulus: ['Leadership of Leon Trotsky', 'Geographical control of central Russia'],
        tier_l1: 'They won because Trotsky was a good leader and they controlled Moscow and Petrograd.',
        tier_l2: 'Trotsky built a disciplined five-million-strong Red Army using ex-tsarist officers and political commissars. In addition, controlling Russia’s central railway hub, factories and manpower let the Reds defeat divided White armies one by one.',
        tier_l4:
          'First, Leon Trotsky transformed scattered Red Guards into an effective five-million-strong fighting machine. By recruiting 50,000 former tsarist officers watched by political commissars, restoring harsh military discipline and travelling front-to-front on his armoured train, Trotsky ensured Red units outfought early setbacks. Second, geographic control of Russia’s industrial and railway heartland around Moscow and Petrograd gave the Reds decisive interior lines, munitions factories and massive manpower. This stood in stark contrast to the divided Whites, whose rival generals attacked at different times and lost peasant backing by restoring landlord estates while relying on unpopular foreign intervention.',
      },
    },
    four_corners: [
      { corner: 'A', statement: 'Trotsky’s leadership was the single most important reason for Red Army victory.' },
      { corner: 'B', statement: 'Holding Moscow, factories and central railways won the war before a shot was fired.' },
      { corner: 'C', statement: 'The Whites lost the Civil War themselves through disunity and landlord policies.' },
      { corner: 'D', statement: 'Allied foreign intervention actually helped the Bolsheviks more than the Whites.' },
    ],
    standoff: {
      title: 'Did the Reds Win the Civil War, or Did the Whites Lose It?',
      side_a: {
        label: 'Bolshevik Strengths Decided Victory',
        points: [
          'Trotsky forged five million conscripts using ex-tsarist officers and brutal discipline.',
          'Central Moscow-Petrograd heartland gave Reds factories, munitions and interior rail lines.',
          'Unified Communist Party leadership spoke with one political and military command.',
        ],
      },
      side_b: {
        label: 'White Failures & Disunity Decided Defeat',
        points: [
          'Kolchak, Denikin and Yudenich pursued rival ambitions and never attacked together.',
          'White restoration of former landlords drove angry peasants away from supporting them.',
          'Half-hearted foreign intervention let Reds rally patriotism against "alien invaders".',
        ],
      },
    },
  },

  // =========================================================================
  // LESSON 7 — Red Terror, Romanov Execution, Centralisation & War Communism
  // =========================================================================
  {
    num: 7,
    ktNum: 2,
    id: 'russia_l7',
    prefix: 'KT 2.3',
    title: 'Red Terror, War Communism & Kronstadt',
    enquiry: 'How did terror, War Communism and the Kronstadt Mutiny transform Soviet government by 1921?',
    thematic_strand: 'State Coercion & Economic Centralisation',
    datesBadge: '1918 – 1922',
    topicLabel: 'Key Topic 2.3 • Red Terror, USSR Centralisation & War Communism',
    specification_anchor:
      'Red Terror, Cheka, execution of Tsar Nicholas II and his family, Kronstadt Mutiny; centralisation, Politburo, creation of the USSR; War Communism: reasons, effects and unpopularity.',
    banner_image: '/images/russia_soviet_union/l07_b3_kronstadt_ice_attack.jpg',
    banner_caption:
      'Red Army troops advancing across the frozen Gulf of Finland to crush the Kronstadt naval mutiny, March 1921 (Public Domain).',
    learning_objective:
      'Explain the Red Terror and execution of the Romanovs, analyse War Communism’s effects and unpopularity, and evaluate why the Kronstadt Mutiny and Politburo centralisation reshaped Soviet power.',
    vocab_cloze_text:
      'After an assassination attempt on Lenin in August 1918, Dzerzhinsky’s Cheka unleashed the [Red Terror], imprisoning suspects without trial after the execution of Tsar Nicholas II and his family at Yekaterinburg. To feed cities and troops, Lenin introduced [War Communism], nationalising factories and seizing peasant grain. Widespread [unpopularity] exploded in the 1921 [Kronstadt Mutiny], while [centralisation] placed decisions inside the [Politburo] before the formal [USSR] formed in 1922.',
    bridges: [
      'Stage 1 examines the Red Terror, Cheka brutality and the execution of Tsar Nicholas II and his family.',
      'Stage 2 analyses the reasons for and policies of War Communism.',
      'Stage 3 explores the devastating famine, effects and unpopularity of War Communism.',
      'Stage 4 investigates why former Red heroes revolted in the 1921 Kronstadt Mutiny.',
      'Stage 5 tracks the growth of centralisation through the Politburo and creation of the USSR.',
    ],
    do_now: [
      {
        q: 'From Lesson 6: Why was Leon Trotsky’s recruitment of 50,000 former tsarist officers controversial among Bolsheviks?',
        a: 'Radical Bolsheviks distrusted aristocratic officers, so Trotsky paired them with Communist political commissars and held their families hostage.',
      },
      {
        q: 'From Lesson 6: Why did Russian peasants largely refuse to support White generals such as Denikin and Kolchak?',
        a: 'White commanders returned seized land to former landlords and allowed looting, threatening peasants’ hard-won farms.',
      },
      {
        q: 'From Lesson 5: Why was the Cheka first established in December 1917?',
        a: 'Lenin created the Cheka under Felix Dzerzhinsky to root out counter-revolution, political opposition and sabotage outside normal courts.',
      },
    ],
    stages: [
      {
        stage: 1,
        date: 'July–Sept 1918',
        title: 'The Red Terror & Execution of the Romanovs',
        tag: 'State Violence',
        actor: 'Cheka & Ural Soviet',
        trigger: 'White advance toward Yekaterinburg and Dora Kaplan shooting Lenin',
        desc: 'Romanovs shot July 1918 • Kaplan shoots Lenin • Mass Cheka executions',
        connective: 'Normalising terror as state policy',
        question: 'Why did the Bolsheviks kill Nicholas II and launch the Red Terror in 1918?',
        level_4:
          'Fearing Czech troops would rescue Tsar Nicholas II, Ural Bolsheviks executed the imperial family in July 1918; after Fanny Kaplan shot Lenin in August, Dzerzhinsky’s Cheka unleashed the Red Terror.',
        paragraphs: [
          '<span class="para-ref">[7.1]</span> As Czech Legion forces neared Yekaterinburg in July 1918, local Bolsheviks feared White rescue of a monarchist symbol. On 16–17 July, Moscow sanctioned the <strong>execution of Tsar Nicholas II</strong> and his family. Empress Alexandra, five children and four servants died inside Ipatiev House cellar.',
          '<span class="para-ref">[7.2]</span> Six weeks later, Socialist Revolutionary Fanny Kaplan shot and wounded Lenin in Moscow, while Petrograd Cheka chief Uritsky was murdered. In retaliation, Dzerzhinsky’s <strong>Cheka</strong> unleashed the <strong>Red Terror</strong>. Squads arrested "class enemies", priests and strikers without trial, shooting perhaps 140,000 victims by 1922.',
        ],
        image: '/images/russia_soviet_union/l07_b1_cheka_lubyanka_1919.jpg',
        image_alt: 'Official 1923 archival Cheka document extract detailing arrests and executions during early Soviet political repression',
        caption: 'Archival Soviet secret police execution extract illustrating the Cheka’s sweeping summary powers during the Red Terror (Public Domain).',
        vss_stat: '16–17 July 1918: Romanovs Shot',
        vss_html:
          '<p>Fearing White rescue led to the <strong>execution of Tsar Nicholas II and his family</strong>, while shooting Lenin triggered the <strong>Red Terror</strong> by the <strong>Cheka</strong>.</p>',
      },
      {
        stage: 2,
        date: '1918 – 1920',
        title: 'War Communism: Reasons & Key Policies',
        tag: 'Command Economy',
        actor: 'Sovnarkom & Requisition Squads',
        trigger: 'Losing Ukraine at Brest-Litovsk and surging inflation threatened hunger in Moscow cities and the Red Army.',
        desc: 'Grain requisitioning • Factories nationalised • Strikes banned • Rationing',
        connective: 'War Communism nationalised factories, banned strikes, outlawed private trade and sent armed grain requisitioning detachments into villages.',
        question: 'What were the reasons for War Communism and what harsh policies did it impose?',
        level_4:
          'Losing Ukraine and rising inflation threatened hunger in cities and the Red Army, so Lenin launched War Communism to nationalise factories, ban strikes, outlaw private trade and use armed detachments for grain requisitioning.',
        paragraphs: [
          '<span class="para-ref">[7.3]</span> By summer 1918, losing Ukraine at Brest-Litovsk and surging inflation threatened hunger in cities and the Red Army. Lenin launched <strong>War Communism</strong> from both military emergency and socialist zeal. The state took total control to push weapons and bread directly to soldiers.',
          '<span class="para-ref">[7.4]</span> Under War Communism, the state nationalised factories, banned strikes and forced labour brigades. Armed detachments raided villages in <em>prodrazverstka</em> (<strong>grain requisitioning</strong>), seizing grain by force. Private trade became illegal, money collapsed, and strict class rationing fed troops and workers first.',
        ],
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'WAR COMMUNISM • 1918–21',
          title: 'Four Pillars of Lenin’s War Economy',
          caption: 'Explore how War Communism transformed farms, factories and daily trade.',
          steps: [
            {
              kicker: '1 • Rural Grain Requisitioning',
              heading: 'Armed Squads in Villages',
              body: 'Detachments of Cheka agents and urban workers seized grain by force, branding resisting peasants as greedy "kulaks".',
            },
            {
              kicker: '2 • Total Nationalisation',
              heading: 'Factories Under State Control',
              body: 'By 1920 every workshop employing over ten workers—and many smaller ones—belonged to the state under strict managers.',
            },
            {
              kicker: '3 • Militarised Labour',
              heading: 'Strikes Outlawed',
              body: 'Workers faced military-style discipline, internal work books and harsh penalties for absenteeism or protesting shortages.',
            },
            {
              kicker: '4 • Rationing & Trade Ban',
              heading: 'End of Private Markets',
              body: 'Private shops were closed, money grew worthless, and strict class rationing gave soldiers and heavy labourers larger bread portions.',
            },
          ],
        },
        vss_stat: 'Armed Squads Seized Peasant Grain',
        vss_html:
          '<p>Reasons for <strong>War Communism</strong> combined feeding the Red Army with socialist control, imposing nationalisation, state rationing and armed grain requisitioning.</p>',
      },
      {
        stage: 3,
        date: '1920 – 1922',
        title: 'Effects, Famine & Unpopularity of War Communism',
        tag: 'Economic Collapse',
        actor: 'Peasants & Urban Workers',
        trigger: 'Requisition squads seized seed grain needed for next year’s harvest',
        desc: 'Peasants hid grain • 1921 Volga famine • 5m starved • Worker strikes',
        connective: 'Driving Russia to economic breaking point',
        question: 'What were the effects and unpopularity of War Communism by 1921?',
        level_4:
          'Peasants killed livestock and sowed half as much grain rather than surrender harvests, sparking a catastrophic 1921 famine that killed five million people alongside furious strikes in starving cities.',
        paragraphs: [
          '<span class="para-ref">[7.5]</span> Although War Communism fed Red soldiers, its effects and bitter <strong>unpopularity</strong> nearly toppled the Bolsheviks. Furious at armed squads seizing even spring seed grain, peasants killed cattle and hid crops. Soon villagers sowed barely half as much food as before.',
          '<span class="para-ref">[7.6]</span> Severe drought then struck the Volga basin in 1921, cutting harvests below half of pre-war norms. Catastrophic famine killed five million people before American charity arrived. Meanwhile, factory workers suffered icy barracks and bread cuts, sparking strikes and the Tambov peasant uprising.',
        ],
        image: '/images/russia_soviet_union/l07_b2_war_communism_requisition.jpg',
        image_alt: 'Archival 1921 photograph by Fridtjof Nansen’s relief mission showing starving villagers crowded inside a famine refuge during the Volga famine',
        caption: 'Villagers crowded at a relief centre during the catastrophic 1921 Volga famine after grain requisitioning and drought (Public Domain).',
        vss_stat: '~5 Million Died in 1921 Famine',
        vss_html:
          '<p>Devastating effects and intense <strong>unpopularity</strong> of <strong>War Communism</strong> saw peasants cut sowing, triggering the 1921 famine that killed five million people.</p>',
      },
      {
        stage: 4,
        date: 'March 1921',
        title: 'The Kronstadt Naval Mutiny',
        tag: 'Turning Point',
        actor: 'Kronstadt Sailors & Trotsky',
        trigger: 'Sailors saw starving Petrograd strikers and Cheka arrests',
        desc: '"Soviets without Bolsheviks" • 60,000 Reds storm ice • Brutally crushed',
        connective: 'Forcing Lenin to retreat economically',
        question: 'Why was the March 1921 Kronstadt Mutiny such a shock for Lenin’s government?',
        level_4:
          'When loyal Kronstadt sailors who had spearheaded 1917 mutinied demanding free elections and "Soviets without Bolsheviks", Trotsky crushed them across the ice, yet Lenin realised War Communism had to end immediately.',
        paragraphs: [
          '<span class="para-ref">[7.7]</span> The sharpest shock struck in March 1921 at the island naval base of Kronstadt outside Petrograd. Once praised as the "pride and glory of the Revolution", 16,000 sailors mutinied after seeing Petrograd strikes. Angry crews heard peasants’ outrage over forced grain seizures.',
          '<span class="para-ref">[7.8]</span> The <strong>Kronstadt Mutiny</strong> demanded secret Soviet elections, socialist free speech and an end to grain requisitioning—"Soviets without Bolsheviks". Alarmed before the Tenth Party Congress, Lenin sent 50,000 troops under Tukhachevsky to storm the sea fortress across ice. Thousands died, yet Lenin realised War Communism was doomed.',
        ],
        image: '/images/russia_soviet_union/l04_b2_aurora_cruiser.jpg',
        image_alt: 'Russian Baltic Fleet cruiser Aurora with three smokestacks—whose sailors stood at the heart of both 1917 and the 1921 Kronstadt crisis',
        caption: 'Baltic Fleet warship Aurora—veteran Baltic sailors who helped win October 1917 became Lenin’s harshest critics at Kronstadt in March 1921 (Public Domain).',
        vss_stat: '"Soviets Without Bolsheviks" • Mar 1921',
        vss_html:
          '<p>Rebellion by loyal sailors in the <strong>Kronstadt Mutiny</strong> was crushed across sea ice, yet shocked Lenin into abandoning War Communism.</p>',
      },
      {
        stage: 5,
        date: '1919 – 1922',
        title: 'Centralisation, the Politburo & Creation of the USSR',
        tag: 'One-Party State',
        actor: 'Communist Party Leadership',
        trigger: 'Wartime emergencies shifted power from local Soviets to party bosses',
        desc: 'Politburo inner cabinet • Ban on factions 1921 • USSR formed Dec 1922',
        connective: 'Locking in central party supremacy',
        question: 'How did centralisation, the Politburo and the USSR transform Soviet rule?',
        level_4:
          'Centralisation moved real decisions from local Soviets into the five-member Politburo and the 1921 Ban on Factions, before Moscow absorbed Ukraine and neighbour republics into the USSR in December 1922.',
        paragraphs: [
          '<span class="para-ref">[7.9]</span> Beneath all crises lay growing <strong>centralisation</strong> of Soviet government. Local Soviets became rubber stamps as real authority passed from Sovnarkom into the five-member <strong>Politburo</strong>—including Lenin, Trotsky and Stalin. At the Tenth Party Congress in March 1921, Lenin also passed a "Ban on Factions", silencing public disagreement inside the Party.',
          '<span class="para-ref">[7.10]</span> Central Party control absorbed former borderlands through the formal <strong>creation of the USSR</strong>—the Union of Soviet Socialist Republics—in December 1922. Ukraine, Belarus and Transcaucasia gained nominal equality and local cultural rights on paper. Yet Moscow’s centralised Communist Party controlled defence, foreign policy and secret policing everywhere.',
        ],
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'GROWTH OF CENTRALISATION • 1919–22',
          title: 'How Moscow Locked In One-Party Control',
          caption: 'Trace how authority narrowed from factory Soviets into a tightly centralised union.',
          steps: [
            {
              kicker: 'Step 1 • 1919 Politburo',
              heading: 'Five-Man Inner Cabinet',
              body: 'The Politburo—Lenin, Trotsky, Stalin, Kamenev and Krestinsky—decided state policy in secret behind Communist Party doors.',
            },
            {
              kicker: 'Step 2 • Nomenklatura Lists',
              heading: 'Party Patronage',
              body: 'Moscow officials controlled who was appointed to provincial factories, courts and newspapers, ensuring total obedience.',
            },
            {
              kicker: 'Step 3 • 1921 Ban on Factions',
              heading: 'No Internal Opposition',
              body: 'Once the Politburo voted on a decision, party members risked expulsion if they continued arguing against it.',
            },
            {
              kicker: 'Step 4 • December 1922 USSR',
              heading: 'A Centralised Union',
              body: 'Russia joined Ukraine, Belarus and Transcaucasia inside the USSR—nominally federal, yet directed firmly by Moscow.',
            },
          ],
        },
        vss_stat: 'Creation of the USSR: Dec 1922',
        vss_html:
          '<p><strong>Centralisation</strong> shifted power into the five-man <strong>Politburo</strong> and Ban on Factions, culminating in the <strong>creation of the USSR</strong> in December 1922.</p>',
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Tsar Nicholas II and His Children in Captivity at Tobolsk (1917–18)',
        type: 'Archival Photograph',
        image: '/images/russia_soviet_union/l07_src_a_romanov_ekaterinburg.jpg',
        image_alt: 'Deposed Tsar Nicholas II seated with his five children on a greenhouse roof during Siberian captivity in Tobolsk before their transfer to Yekaterinburg',
        caption: 'Nicholas II and his children during captivity in Tobolsk prior to their execution in Yekaterinburg, July 1918 (Public Domain).',
        provenance: 'Family photograph taken during the Romanovs’ Siberian confinement in Tobolsk, winter 1917–18.',
        question_badge: 'Source Inference',
        question: 'What does Source A suggest about the changed position of the Romanov family before July 1918?',
        model_answer:
          'Source A captures the stark contrast between former imperial majesty and captivity: dressed in plain winter clothes in provincial Siberia, the deposed Tsar appears powerless yet remained a dangerous living symbol for monarchists.',
        context:
          'When White and Czech forces neared Yekaterinburg in July 1918, local Bolsheviks executed the entire family and burned their bodies in mine shafts. Class Discussion: Why did Lenin’s government consider even the Romanov children a political threat?',
        discussion_prompt: 'Why did Lenin’s government consider even the Romanov children a political threat?',
      },
      {
        letter: 'B',
        title: 'Save the Children Relief Photograph from the 1921 Volga Famine',
        type: 'Humanitarian Plate',
        image: '/images/russia_soviet_union/l07_src_b_famine_relief_1921.jpg',
        image_alt: '1921 humanitarian relief card published during the Russian Volga famine appealing for urgent grain aid for starving children',
        caption: 'International famine relief card from the 1921 Volga famine crisis following Civil War and War Communism (Public Domain).',
        provenance: 'Issued by European humanitarian relief charities during the 1921–22 Volga famine appeal.',
        question_badge: 'Source Utility',
        question: 'How useful is Source B for understanding the human impact and consequences of War Communism?',
        model_answer:
          'Source B is very useful because it reveals the international scale of childhood starvation caused by years of armed grain requisitioning combined with the 1921 Volga drought.',
        context:
          'Even ideological enemies like the US American Relief Administration shipped emergency food to feed ten million Soviets in 1921–22. Class Discussion: Why did Lenin allow foreign charities into Soviet villages in 1921 despite attacking capitalism?',
        discussion_prompt: 'Why did Lenin allow foreign charities into Soviet villages in 1921 despite attacking capitalism?',
      },
      {
        letter: 'C',
        title: 'Felix Dzerzhinsky Explaining Cheka Methods (June 1918)',
        type: 'Press Interview',
        quote:
          '“We stand for organised terror—this should be frankly stated. Terror is an absolute necessity during times of revolution. We judge quickly. In most cases only a day passes between the apprehension of a criminal and his sentence.”',
        provenance: 'Statement by Cheka chief Felix Dzerzhinsky published in Moscow’s Novaia Zhizn newspaper, June 1918.',
        question_badge: 'Author’s Purpose',
        question: 'Why did Felix Dzerzhinsky speak so openly about “organised terror” in Source C?',
        model_answer:
          'Dzerzhinsky spoke bluntly to intimidate potential anti-Bolshevik conspirators with the certainty of swift arrest and execution while reassuring party militants that the Cheka would defend the revolution ruthlessly.',
        context:
          'Notice Dzerzhinsky admitted this even two months before Fanny Kaplan shot Lenin in August 1918. Class Discussion: Does Source C show the Red Terror was already planned before the attempt on Lenin’s life?',
        discussion_prompt: 'Does Source C show the Red Terror was already planned before the attempt on Lenin’s life?',
      },
      {
        letter: 'D',
        title: 'Demands of the Kronstadt Sailors’ Committee (1 March 1921)',
        type: 'Rebel Manifesto',
        quote:
          '“Because the present Soviets do not express the will of the workers and peasants, immediately hold new elections by secret ballot. Grant freedom of speech and press to workers, peasants and Left socialist parties. Give peasants full freedom over their own land.”',
        provenance: 'Adopted by 16,000 sailors and dockyard workers on Anchor Square, Kronstadt naval base, 1 March 1921.',
        question_badge: 'Source Inference',
        question: 'What do the demands in Source D reveal about why Kronstadt sailors mutinied against Bolshevik rule?',
        model_answer:
          'Source D reveals the sailors were not monarchists trying to bring back the Tsar; instead, they felt Lenin’s one-party dictatorship and grain seizures had betrayed the 1917 promises of free Soviet democracy.',
        context:
          'Bolshevik newspapers falsely smeared Kronstadt sailors as White agents led by French spies to justify storming the fortress. Class Discussion: Why was Source D far more dangerous to Lenin’s authority than another White general?',
        discussion_prompt: 'Why was Source D far more dangerous to Lenin’s authority than another White general?',
      },
      {
        letter: 'E',
        title: 'Lenin Admitting Retreat at the Tenth Party Congress (March 1921)',
        type: 'Party Congress Speech',
        quote:
          '“Kronstadt lit up reality better than anything else. We had gone too far along the road of seizing peasant surpluses; if we do not grant concessions to the peasantry right now, Soviet power cannot survive.”',
        provenance: 'Adapted from Lenin’s remarks at the Tenth Communist Party Congress while guns still fired on Kronstadt, March 1921.',
        question_badge: 'Cross-Referencing',
        question: 'How does Source E show that the rebels in Source D forced a major change in Soviet economic policy even in defeat?',
        model_answer:
          'Although Red Army troops crushed the Kronstadt rebels physically, Source E proves their complaints in Source D convinced Lenin that War Communism had pushed peasants too far and had to be replaced immediately.',
        context:
          'Within days of this speech, Lenin announced the New Economic Policy while simultaneously tightening political control via the Ban on Factions. Class Discussion: Why did Lenin loosen economic rules in March 1921 while tightening political freedom?',
        discussion_prompt: 'Why did Lenin loosen economic rules in March 1921 while tightening political freedom?',
      },
    ],
    vocab: [
      { term: 'Red Terror', definition: 'Mass arrests, hostage-taking and summary executions carried out by the Cheka from 1918 to crush opposition.' },
      { term: 'War Communism', definition: 'Lenin’s 1918–21 economic policy featuring state nationalisation, trade bans and armed peasant grain requisitioning.' },
      { term: 'unpopularity', definition: 'Deep hostility among peasants and workers toward grain seizures, rationing and banned strikes.' },
      { term: 'Kronstadt Mutiny', definition: 'The March 1921 revolt of loyal Baltic sailors demanding free Soviets and an end to grain seizures.' },
      { term: 'centralisation', definition: 'Concentrating political and economic decisions in Moscow rather than allowing regional autonomy.' },
      { term: 'Politburo', definition: 'The small inner cabinet of five Communist leaders created in 1919 that directed Soviet state policy.' },
      { term: 'USSR', definition: 'The Union of Soviet Socialist Republics, officially established in December 1922 under Moscow’s party rule.' },
    ],
    quiz: [
      { stage: 1, q: 'Where were Tsar Nicholas II and his family executed on 16–17 July 1918?', options: ['In the basement of Ipatiev House in Yekaterinburg', 'Inside the Winter Palace courtyard in Petrograd', 'On board a British battleship in the Baltic', 'At Brest-Litovsk fortress'], a: 0, explanation: 'Local Ural Bolsheviks executed the entire family in Yekaterinburg as Czech troops neared.' },
      { stage: 1, q: 'Which event directly sparked the official declaration of the Red Terror in late August 1918?', options: ['Fanny Kaplan shooting and wounding Lenin in Moscow', 'General Kornilov winning a battle in Poland', 'Germany invading Kronstadt harbour', 'Trotsky resigning as War Commissar'], a: 0, explanation: 'Kaplan’s shooting of Lenin and Uritsky’s murder triggered mass Red Terror reprisals.' },
      { stage: 1, q: 'Approximately how many victims were shot by the Cheka during the Red Terror era (1918–22)?', options: ['Perhaps 140,000 victims by 1922', 'Only 12 former tsarist ministers', 'Over 40 million peasants', 'Exactly 500 German spies'], a: 0, explanation: 'Summary Cheka courts shot perhaps 140,000 victims without trial by 1922.' },
      { stage: 1, q: 'Why did the Bolsheviks murder all the Romanov children alongside Tsar Nicholas II?', options: ['Bolsheviks feared White rescue of a monarchist symbol', 'Because Alexei had taken command of a White army', 'To satisfy Allied demands in Paris', 'To open Ipatiev House as a grain store'], a: 0, explanation: 'As Czech troops neared Yekaterinburg, Bolsheviks feared White rescue of a monarchist symbol.' },
      { stage: 2, q: 'What was "prodrazverstka" under War Communism?', options: ['Armed detachments seizing grain by force', 'Free distribution of American tractors to villages', 'Voluntary worker savings accounts', 'Legalising private corner shops in Moscow'], a: 0, explanation: 'Armed requisition squads seized grain by force to feed cities and the Red Army.' },
      { stage: 2, q: 'What were the two main reasons Lenin introduced War Communism in 1918?', options: ['To feed cities and the Red Army in war while advancing state control', 'To reward private factory owners with war profits', 'To please British and French diplomats', 'To encourage peasants to export wheat to Berlin'], a: 0, explanation: 'War Communism met urgent military supply needs while abolishing private trade.' },
      { stage: 2, q: 'How did War Communism affect urban industrial factories?', options: ['The state nationalised factories and banned worker strikes', 'Foreign corporations bought Petrograd shipyards', 'Workers worked only three hours a week', 'Wages were paid strictly in gold coins'], a: 0, explanation: 'State control replaced private bosses and subjected workers to strict discipline.' },
      { stage: 2, q: 'What happened to money and private shops under War Communism?', options: ['Private trade became illegal and money collapsed', 'Silver roubles doubled in purchasing power', 'Every village opened private department stores', 'Sovnarkom minted new tsarist gold coins'], a: 0, explanation: 'Private trade became illegal, money collapsed, and rationing replaced open markets.' },
      { stage: 3, q: 'How did many peasants resist grain requisitioning squads?', options: ['Peasants killed cattle, hid crops and sowed half', 'By paying higher taxes voluntarily', 'By migrating straight to Berlin', 'By building extra railway tracks for Trotsky'], a: 0, explanation: 'Furious peasants killed cattle, hid crops and sowed barely half as much food.' },
      { stage: 3, q: 'Roughly how many people died during the catastrophic 1921–22 Volga famine?', options: ['Around five million people', 'Around 5,000 people', 'Around 50,000 people', 'No deaths occurred thanks to War Communism'], a: 0, explanation: 'Requisitioning of seed grain combined with drought killed about five million people.' },
      { stage: 3, q: 'Which major peasant rebellion in 1920–21 showed rural hatred of War Communism?', options: ['The Tambov Uprising', 'The Warsaw Revolt', 'The Ural Gold Strike', 'The Alaska Mutiny'], a: 0, explanation: 'Tens of thousands of peasants fought Red troops and poison gas in Tambov province.' },
      { stage: 3, q: 'How did urban conditions fuel unpopularity among industrial workers by early 1921?', options: ['Icy barracks and bread cuts sparked strikes', 'Excessive holidays left workers bored', 'High wages flooded markets with luxury goods', 'Rural peasants shipped too much free butter'], a: 0, explanation: 'Icy barracks and severe bread cuts triggered widespread strikes among workers.' },
      { stage: 4, q: 'Why did the March 1921 Kronstadt Mutiny alarm Lenin more than earlier revolts?', options: ['Once praised as the “pride and glory of the Revolution”', 'Kronstadt was controlled by German generals', 'The sailors owned Russia’s largest wheat farms', 'Trotsky personally led the mutiny against Lenin'], a: 0, explanation: 'Once praised as the “pride and glory of the Revolution”, their revolt proved Bolshevik unpopularity ran deep.' },
      { stage: 4, q: 'What did the Kronstadt rebels mean by demanding “Soviets without Bolsheviks”?', options: ['Free secret-ballot elections to local Soviets without Communist monopoly', 'Bringing Tsar Nicholas II’s brother back to the throne', 'Handing Petrograd directly to France', 'Abolishing all worker councils immediately'], a: 0, explanation: 'Sailors wanted democratic worker-peasant Soviets rather than one-party rule.' },
      { stage: 4, q: 'How did Lenin’s government respond militarily to the Kronstadt Mutiny?', options: ['50,000 troops stormed the sea fortress across ice', 'Lenin invited rebel leaders to join the Politburo', 'The navy sailed peacefully to Vladivostok', 'Britain paid Moscow to release the sailors'], a: 0, explanation: 'Lenin sent 50,000 troops under Tukhachevsky to storm the sea fortress across ice.' },
      { stage: 4, q: 'What did the Kronstadt Mutiny convince Lenin about War Communism?', options: ['War Communism was doomed', 'Expanding armed grain requisitioning across Siberia', 'Restoring the Constituent Assembly', 'Invading Poland a second time'], a: 0, explanation: 'Though crushing the revolt, Kronstadt forced Lenin to realise War Communism was doomed.' },
      { stage: 5, q: 'What was the Politburo created in 1919?', options: ['Five-member leadership including Lenin, Trotsky and Stalin', 'The democratic peasant parliament in Moscow', 'The Cheka interrogation prison', 'The international league of trade unions'], a: 0, explanation: 'Real authority passed from Sovnarkom into the five-member Politburo.' },
      { stage: 5, q: 'What was the purpose of Lenin’s March 1921 “Ban on Factions”?', options: ['Silencing public disagreement inside the Party', 'Allowing peasants to form capitalist parties', 'Letting factories elect rival managers', 'Ending trade union membership'], a: 0, explanation: 'The Ban on Factions silenced organised public disagreement inside the Communist Party.' },
      { stage: 5, q: 'When was the Union of Soviet Socialist Republics (USSR) formally created?', options: ['December 1922', 'March 1917', 'July 1918', 'November 1936'], a: 0, explanation: 'Russia, Ukraine, Belarus and Transcaucasia united into the USSR in December 1922.' },
      { stage: 5, q: 'How did real authority work inside the new USSR after 1922?', options: ['Republics held paper autonomy, but Moscow’s centralised Communist Party controlled key powers', 'Each republic maintained independent rival armies', 'Every village ignored Moscow laws completely', 'The Tsarist Duma controlled foreign affairs'], a: 0, explanation: 'Centralisation left all defence, economic and police levers inside Moscow’s party centre.' },
    ],
    exam_practice: {
      q1_inference: {
        question: 'Give two things you can infer from Source D about the aims of the Kronstadt sailors in March 1921.',
        source_letter: 'D',
        tier_l1: 'The sailors wanted secret elections and wanted peasants to have freedom with land.',
        tier_l2: 'Firstly, Source D shows the sailors supported genuine Soviet democracy rather than restoring the Tsar, demanding free secret elections and Left socialist speech. Secondly, they sided with angry peasants by asking for full peasant freedom over land.',
      },
      q2_explain: {
        question: 'Explain why War Communism became so unpopular in Soviet Russia by 1921.',
        stimulus: ['Grain requisitioning in the countryside', 'The Kronstadt Mutiny'],
        tier_l1: 'War Communism was unpopular because soldiers stole peasant grain and people starved in the famine.',
        tier_l2: 'Armed grain requisitioning angered peasants so deeply that many sowed less seed and livestock, leading to the 1921 famine. Meanwhile, rationing and banned strikes pushed starving workers and loyal Kronstadt sailors into open protest.',
        tier_l4:
          'War Communism grew intensely unpopular because its policies devastated both countryside and city alike. In villages, armed requisition squads seized surplus harvests and even seed grain at gunpoint, prompting peasants to slash crop sowing, kill livestock and revolt in regions like Tambov; combined with drought, this unleashed the catastrophic 1921 Volga famine that killed five million people. Simultaneously, in towns, factory nationalisation, tiny class-based bread rations and strict bans on strikes alienated industrial workers. This shared rural and urban fury peaked in the March 1921 Kronstadt Mutiny, when previously loyal sailors demanded an end to Bolshevik dictatorship and grain seizures.',
      },
    },
    four_corners: [
      { corner: 'A', statement: 'War Communism was forced on Lenin by survival, not Communist ideology.' },
      { corner: 'B', statement: 'The Cheka’s Red Terror saved the revolution more effectively than the Red Army.' },
      { corner: 'C', statement: 'Executing the Romanov children proved Bolshevik rule rested on ruthlessness.' },
      { corner: 'D', statement: 'Crushing Kronstadt while launching the NEP was hypocritical survival politics.' },
    ],
    standoff: {
      title: 'Was War Communism Necessary Military Survival or Ideological Disaster?',
      side_a: {
        label: 'Military Necessity in Total War',
        points: [
          'Without forced grain seizures after losing Ukraine, Red troops and workers would starve.',
          'Nationalising factories delivered rifles and ammunition straight to front lines.',
          'Secured victory over divided Whites despite economic collapse.',
        ],
      },
      side_b: {
        label: 'Catastrophic & Ideological Failure',
        points: [
          'Many Bolsheviks celebrated outlawing money and shops as an instant leap into communism.',
          'Seizing seed grain worsened the 1921 Volga famine that killed five million citizens.',
          'Sparked the Tambov revolt and Kronstadt Mutiny from Russia’s own revolutionary sailors.',
        ],
      },
    },
  },

  // =========================================================================
  // LESSON 8 — The New Economic Policy (NEP) & Early Bolshevik Social Change
  // =========================================================================
  {
    num: 8,
    ktNum: 2,
    id: 'russia_l8',
    prefix: 'KT 2.4',
    title: 'The NEP & Bolshevik Social Change',
    enquiry: 'Did Lenin’s New Economic Policy and social reforms transform or betray the revolution?',
    thematic_strand: 'Retreat, Recovery & Social Transformation',
    datesBadge: '1921 – 1924',
    topicLabel: 'Key Topic 2.4 • NEP & Women, Education and Culture',
    specification_anchor:
      'The New Economic Policy (NEP): reasons for, and effects of, policies. Social changes under the Bolsheviks: women, education and culture.',
    banner_image: '/images/russia_soviet_union/l08_b2_goelro_electrification.jpg',
    banner_caption:
      'Soviet 1920 GOELRO electrification map showing power-station expansion alongside the New Economic Policy recovery (Public Domain).',
    learning_objective:
      'Evaluate the reasons for and effects of the New Economic Policy, and assess how far Bolshevik policies transformed the lives of women, education and culture by 1924.',
    vocab_cloze_text:
      'To halt famine and peasant rebellions after Kronstadt, Lenin replaced grain seizures with the [New Economic Policy], taxing farmers lightly and legalising small private trade under [Nepmen]. Recovery brought a [Scissors Crisis] as industrial prices outran cheap farm crops. Beyond economics, [social changes] granted equal rights for [women] through Zhenotdel, launched mass literacy drives in [education], and sparked bold experimentation in Soviet [culture].',
    bridges: [
      'Stage 1 analyses why Lenin retreated from War Communism to the New Economic Policy.',
      'Stage 2 investigates the economic effects of the NEP, Nepmen and the Scissors Crisis.',
      'Stage 3 evaluates political reactions inside the Communist Party to Lenin’s capitalist retreat.',
      'Stage 4 examines Bolshevik social changes for women under Aleksandra Kollontai and Zhenotdel.',
      'Stage 5 assesses early Soviet breakthroughs in education, literacy and experimental culture.',
    ],
    do_now: [
      {
        q: 'From Lesson 7: How did the Kronstadt Mutiny of March 1921 expose the crisis of War Communism?',
        a: 'Loyal sailors mutinied over starving cities and grain raids, demanding free Soviets and proving peasants and workers would rebel unless policies changed.',
      },
      {
        q: 'From Lesson 7: How did the 1921 Ban on Factions and the Politburo change Bolshevik decision-making?',
        a: 'Power concentrated inside a small five-member Politburo in Moscow, and Party members were forbidden to organise rival groups against official leadership decisions.',
      },
      {
        q: 'From Lesson 6: Why had industrial output fallen to one-fifth of 1913 levels by 1921?',
        a: 'Years of Civil War destruction, broken railways, worker flight to villages and War Communism nationalisation crippled Russian industry.',
      },
    ],
    stages: [
      {
        stage: 1,
        date: 'March 1921',
        title: 'The New Economic Policy: Reasons & Terms',
        tag: 'Strategic Retreat',
        actor: 'Vladimir Lenin',
        trigger: 'Peasant rebellions, Volga famine and Kronstadt Mutiny threatened collapse',
        desc: 'Requisitions scrapped • Tax in kind • Small shops & markets legal • State keeps heights',
        connective: 'Trading ideology for economic breathing space',
        question: 'What were Lenin’s reasons for introducing the New Economic Policy in 1921?',
        level_4:
          'Facing famine, peasant revolts and the Kronstadt Mutiny, Lenin introduced the NEP in March 1921 to restore food supplies by replacing grain seizures with a fixed tax and allowing peasants to sell surplus crops for profit.',
        paragraphs: [
          '<span class="para-ref">[8.1]</span> Lenin’s core reasons for launching the <strong>New Economic Policy (NEP)</strong> in March 1921 were stark survival after Tambov, Petrograd strikes and the Kronstadt Mutiny. War Communism had wrecked output and turned peasants hostile. Calling the move "one step backward to take two steps forward", Lenin needed immediate incentives to encourage farmers to sow grain again.',
          '<span class="para-ref">[8.2]</span> Under the NEP, armed grain requisitioning stopped immediately. Peasants paid a smaller, fixed tax in kind—and after 1923 in cash—and were legally free to sell surplus produce at open markets for private profit. Small workshops employing fewer than twenty workers returned to private hands, while the state kept "the commanding heights" of heavy industry, banks, mines and railways.',
        ],
        image: '/images/russia_soviet_union/l07_src_b_famine_relief_1921.jpg',
        image_alt: '1921 humanitarian relief card published during the Russian Volga famine appealing for urgent grain aid for starving children',
        caption: '1921 Volga famine relief appeal—widespread rural starvation after War Communism compelled Lenin to introduce the NEP tax in kind (Public Domain).',
        vss_stat: 'Commanding Heights Stayed State-Owned',
        vss_html:
          '<p>Reasons for the <strong>New Economic Policy</strong> rested on preventing economic collapse after Kronstadt: grain seizures ended while heavy banks and industry stayed state-run.</p>',
      },
      {
        stage: 2,
        date: '1921 – 1925',
        title: 'Effects of the NEP: Recovery & the Scissors Crisis',
        tag: 'Mixed Economy',
        actor: 'Peasants & Nepmen',
        trigger: 'Private trade revived markets far faster than state factories rebuilt',
        desc: 'Grain harvests recover • Nepmen traders • 1923 Scissors Crisis • Kulaks reappear',
        connective: 'Weighing rapid recovery against sharp tensions',
        question: 'What were the economic effects of the NEP on farms, shops and factories?',
        level_4:
          'The NEP boosted the economy and ended urban starvation while wealthy Nepmen dominated trade, yet slow factory recovery caused the 1923 Scissors Crisis and provoked angry different reactions inside the Party.',
        paragraphs: [
          '<span class="para-ref">[8.3]</span> The NEP brought rapid effects on the <strong>economy</strong>. Grain harvests recovered from 37 million tonnes in 1921 to over 72 million tonnes by 1925, ending urban starvation as cafés reopened. Private middlemen known as <strong>Nepmen</strong> handled small trade, while richer peasants—often called <strong>kulaks</strong>—leased extra land.',
          '<span class="para-ref">[8.4]</span> Different reactions divided Soviet cities and Party members. Slow state factory output triggered Trotsky’s 1923 <strong>Scissors Crisis</strong>, as costly factory goods discouraged peasants from selling cheap grain until Moscow lowered prices. Meanwhile, Red Army veterans hated wealthy Nepmen flaunting silk suits beside urban unemployment.',
        ],
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'NEP EFFECTS • 1921–24',
          title: 'Winners, Losers and the 1923 Scissors Crisis',
          caption: 'Examine how partial capitalism healed starvation yet stirred resentment across Soviet society.',
          steps: [
            {
              kicker: '1 • Harvest Revival',
              heading: 'Farms Rebounded Fast',
              body: 'Freed to sell grain privately, peasants planted more acres, doubling livestock and cereal harvests between 1921 and 1925.',
            },
            {
              kicker: '2 • Rise of Nepmen',
              heading: 'Private Traders Returned',
              body: 'Private shopkeepers and wholesalers moved grain, clothes and restaurant food back into starved towns—handling 75% of retail trade.',
            },
            {
              kicker: '3 • The Scissors Crisis (1923)',
              heading: 'Widening Price Gap',
              body: 'High industrial goods prices vs low grain prices formed widening "scissor blades", discouraging farmers from selling food until Moscow intervened.',
            },
            {
              kicker: '4 • Party Disgust',
              heading: 'Idealists Felt Betrayed',
              body: 'Red Army veterans asked why they had bled in the Civil War if silk-suited Nepmen and richer peasants grew rich again.',
            },
          ],
        },
        vss_stat: 'Grain Output Nearly Doubled by 1925',
        vss_html:
          '<p>Effects of the <strong>NEP</strong> revived grain harvests and created wealthy <strong>Nepmen</strong>, yet slow heavy industry caused the 1923 Scissors Crisis and party anger.</p>',
      },
      {
        stage: 3,
        date: '1921 – 1924',
        title: 'Social Changes for Women & Family Life',
        tag: 'Legal Equality',
        actor: 'Aleksandra Kollontai & Zhenotdel',
        trigger: 'Bolshevik ideology promised full liberation from traditional patriarchy',
        desc: 'Easy divorce • Abortion legalised • Zhenotdel drives • Muslim Hujum clashes',
        connective: 'Reshaping marriage, work and tradition',
        question: 'How far did Bolshevik social changes improve the lives of women by 1924?',
        level_4:
          'Early Bolshevik laws gave women legal equality, easy divorce and abortion rights, while Aleksandra Kollontai’s Zhenotdel built literacy and crèches, though rising divorce left many urban women raising children alone.',
        paragraphs: [
          '<span class="para-ref">[8.5]</span> Early Bolshevik <strong>social changes</strong> brought dramatic legal gains for <strong>women</strong>. New family codes introduced civil marriage, legalised easy divorce on either partner’s request, and promised equal pay. In 1920, Soviet Russia became the first nation to legalise abortion on demand alongside planned public nurseries.',
          '<span class="para-ref">[8.6]</span> Led by Aleksandra Kollontai and Inessa Armand, <strong>Zhenotdel</strong> trained female delegates and campaigned for equal rights up to 1924. Yet everyday practice lagged behind laws: NEP unemployment hit female workers hardest, and easy "postcard divorces" abandoned many mothers alone. Meanwhile, conservative Central Asian villages violently resisted unveiling.',
        ],
        image: '/images/russia_soviet_union/l08_b3_womens_congress_1920s.jpg',
        image_alt: 'Group of Soviet women seated at desks inside a 1920s Likbez adult literacy class under the guidance of a teacher',
        caption: 'Women attending a 1920s Likbez literacy class—expanding female education stood at the heart of early Bolshevik social reforms (Public Domain).',
        vss_stat: '1920: First Nation to Legalise Abortion',
        vss_html:
          '<p><strong>Social changes</strong> gave <strong>women</strong> legal equality, civil marriage and easy divorce through <strong>Zhenotdel</strong>, though NEP poverty and male hostility limited equality.</p>',
      },
      {
        stage: 4,
        date: '1918 – 1924',
        title: 'Education, Literacy Drives & Youth Organisations',
        tag: 'Mass Literacy',
        actor: 'Anatoly Lunacharsky & Pioneers',
        trigger: 'Over half of Russian adults could not read Communist posters or manuals',
        desc: '1919 Likbez decree • Free schools • Rabfaks for workers • Young Pioneers 1922',
        connective: 'Training a new Soviet generation',
        question: 'How did Bolshevik education tackle illiteracy and win youth loyalty?',
        level_4:
          'Bolshevik reforms launched the 1919 Likbez literacy drive, free secular schools and worker Rabfaks, while founding Komsomol and Young Pioneers to teach Marxist loyalty and boost reading above 85% in barracks.',
        paragraphs: [
          '<span class="para-ref">[8.7]</span> Education Commissar Anatoly Lunacharsky declared that citizens who could not read could not build socialism. In December 1919, Bolshevik leader Lenin launched <strong>Likbez</strong>—the Campaign to Liquidate Illiteracy. Literate citizens were ordered to teach reading inside factory clubs, village huts and Red Army barracks.',
          '<span class="para-ref">[8.8]</span> In <strong>education</strong>, Sovnarkom scrapped fees, banned corporal punishment and introduced mixed co-educational schools. Special worker faculties (<em>Rabfaks</em>) helped factory youths reach university. Simultaneously, the <strong>Komsomol</strong> and <strong>Young Pioneers</strong> (founded 1922) blended summer camps with Marxist atheism and devotion to Communist leadership.',
        ],
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'EDUCATION & YOUTH • 1919–24',
          title: 'Inside the Bolshevik Classroom Revolution',
          caption: 'See how literacy campaigns combined genuine opportunity with early ideological control.',
          steps: [
            {
              kicker: '1 • Likbez Campaign',
              heading: 'Reading Rooms Everywhere',
              body: 'Red Army literacy grew above 85% by 1924 as soldiers and factory workers learned reading alongside basic Bolshevik slogans.',
            },
            {
              kicker: '2 • Progressive Classrooms',
              heading: 'No Exams or Canes (1920s)',
              body: 'Early Soviet schools banned cane beatings, Latin and homework, encouraging group projects until shortages hit chalk and heating.',
            },
            {
              kicker: '3 • Worker Rabfaks',
              heading: 'Fast-Track to University',
              body: 'Working-class youths bypassed old elite secondary schools through crash courses preparing engineers and doctors.',
            },
            {
              kicker: '4 • Young Pioneers',
              heading: 'Red Scarves & Loyalty',
              body: 'Founded in 1922 for ages 10–15, Pioneers wore red neckerchiefs, ran civic clean-ups and mocked religious elders.',
            },
          ],
        },
        vss_stat: 'Red Army Literacy Reached >85%',
        vss_html:
          '<p>In <strong>education</strong>, the <strong>Likbez</strong> literacy campaign, free co-educational schools, worker Rabfaks and the Young Pioneers broadened reading while teaching loyalty.</p>',
      },
      {
        stage: 5,
        date: '1921 – 1924',
        title: 'Agitprop, Cinema & Experimental Culture',
        tag: 'Avant-Garde Golden Age',
        actor: 'Lunacharsky, Eisenstein & Workers’ Clubs',
        trigger: 'Bolsheviks viewed art, film and architecture as tools to shape Soviet minds',
        desc: 'Lenin backed cinema • Agitprop trains • Constructivist clubs • 1922 Glavlit censorship',
        connective: 'Bridging creative freedom and state control',
        question: 'How did Soviet culture balance bold art with state control under Lenin?',
        level_4:
          'Under Anatoly Lunacharsky, the 1920s saw bold Soviet culture—from Eisenstein’s revolutionary films and Constructivist workers’ clubs to Agitprop trains—even as the new Glavlit censorship board vetted books from 1922.',
        paragraphs: [
          '<span class="para-ref">[8.9]</span> Early Bolshevik <strong>culture</strong> combined experimental art with persuasive propaganda called <strong>Agitprop</strong>. Calling cinema "the most important of all arts", Lenin backed mobile film trucks screening Sergei Eisenstein’s dramas in villages. Poets like Mayakovsky and Constructivist architects designed bold street murals and geometric workers’ clubs.',
          '<span class="para-ref">[8.10]</span> Lunacharsky protected writers and theatres provided they did not attack Soviet rule. Yet cultural freedom had tight limits from 1922 onward. Moscow created <strong>Glavlit</strong> to censor manuscripts and deported critical intellectuals abroad, just as Lenin suffered strokes leaving his succession uncertain.',
        ],
        image: '/images/russia_soviet_union/l08_b1_nep_market_traders.jpg',
        image_alt: 'Geometric Soviet Constructivist facade of the Kauchuk Workers Club in Moscow built in the late 1920s',
        caption: 'Konstantin Melnikov’s Constructivist Kauchuk Workers’ Club in Moscow (1920s)—bold modernist architecture aimed to house workers’ reading and leisure (CC BY-SA).',
        vss_stat: 'Glavlit Censorship Created: 1922',
        vss_html:
          '<p>Early Bolshevik <strong>culture</strong> sparked Constructivist architecture, Agitprop art and revolutionary cinema, tempered by <strong>Glavlit</strong> book censorship from 1922.</p>',
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Vladimir Lenin Defending the NEP at the Tenth Party Congress (March 1921)',
        type: 'Political Speech',
        quote:
          '“Only an agreement with the peasantry can save the socialist revolution in Russia until revolution occurs in other countries. We must concede freedom of local trade to the small farmer; state capitalism under our supervision is not fatal.”',
        provenance: 'Speech delivered by Vladimir Lenin introducing the New Economic Policy tax-in-kind, 15 March 1921.',
        question_badge: 'Author’s Purpose',
        question: 'How does Lenin justify the New Economic Policy to sceptical Communists in Source A?',
        model_answer:
          'Lenin frames the NEP not as surrendering socialism, but as a temporary tactical deal with Russia’s peasant majority—arguing small trade under Communist oversight was essential until revolutions succeeded abroad.',
        context:
          'Hardline militants like Alexandra Kollontai’s Workers’ Opposition accused Lenin of selling out to capitalists. Class Discussion: Why did Lenin insist state control of banks and heavy industry kept Russia socialist?',
        discussion_prompt: 'Why did Lenin insist state control of banks and heavy industry kept Russia socialist?',
      },
      {
        letter: 'B',
        title: 'Young Pioneers Troop at a Soviet Camp (Mid-1920s)',
        type: 'Archival Photograph',
        image: '/images/russia_soviet_union/l08_src_b_pioneers_1922.jpg',
        image_alt: 'Group of uniformed boys and girls wearing Young Pioneer neckerchiefs standing in front of an arched camp banner in the 1920s',
        caption: 'Soviet Young Pioneers troop photographed during the mid-1920s youth movement expansion (Public Domain).',
        provenance: 'Archival photograph of a Young Pioneers youth detachment, mid-1920s.',
        question_badge: 'Source Inference',
        question: 'What can you infer from Source B about how the Bolsheviks used youth groups to reshape Soviet society?',
        model_answer:
          'Source B shows boys and girls dressed in matching Pioneer uniforms beneath collective banners, suggesting the state used peer discipline, outdoor camps and shared identity to raise children loyal to socialism rather than religion or family traditions.',
        context:
          'Founded in May 1922 for ten-to-fifteen-year-olds, the Pioneers replaced disbanded Boy Scout troops. Class Discussion: Why were youth clubs and literacy classes more effective long-term than closing churches by force?',
        discussion_prompt: 'Why were youth clubs and literacy classes more effective long-term than closing churches by force?',
      },
      {
        letter: 'C',
        title: 'Aleksandra Kollontai on Family Equality and Women’s Liberation (1920)',
        type: 'Political Essay',
        quote:
          '“The working woman will no longer weep over dirty pots alone in a cramped kitchen. Public dining halls, free laundries and state crèches will lift housework from women’s backs so she enters factory and Soviet equal to man.”',
        provenance: 'Adapted from essays by Bolshevik Women’s Department (Zhenotdel) co-founder Aleksandra Kollontai, 1920.',
        question_badge: 'Reliability & Provenance',
        question: 'How accurately did Source C reflect the real experience of most Soviet women during the early 1920s?',
        model_answer:
          'Source C expresses Kollontai’s genuine radical ambition, yet it reflects an ideal rather than reality: civil-war poverty meant public canteens remained scarce and most women still worked double shifts at factories and home.',
        context:
          'Although 1918–20 decrees gave dramatic legal rights, male factory supervisors and budget cuts during the NEP restricted nursery construction. Class Discussion: Did legal equality outpace economic equality for Soviet women in the 1920s?',
        discussion_prompt: 'Did legal equality outpace economic equality for Soviet women in the 1920s?',
      },
      {
        letter: 'D',
        title: 'Moscow Worker’s Reaction to Nepmen Prosperity (1923)',
        type: 'Worker Letter',
        quote:
          '“While my comrades lie in graves from the Civil War and my sister queues for bread, silk-hatted Nepmen dine on pastries in Arbat cafés. Did we bleed against Kolchak so new shopkeepers could grow fat?”',
        provenance: 'Typical complaint published in factory wall-newspapers and letters to Rabochaya Gazeta during the early NEP, 1923.',
        question_badge: 'Source Utility',
        question: 'How useful is Source D for understanding Communist and worker hostility toward the NEP?',
        model_answer:
          'Source D is highly useful for capturing authentic class bitterness among urban militants who saw rich Nepmen trading openly while industrial workers still suffered low wages and unemployment.',
        context:
          'Even Trotsky later joked the NEP stood for "New Exploitation of the Proletariat" when critics complained about urban joblessness. Class Discussion: Why did peasants usually view the NEP much more warmly than angry factory workers?',
        discussion_prompt: 'Why did peasants usually view the NEP much more warmly than angry factory workers?',
      },
      {
        letter: 'E',
        title: 'Decree on the Liquidation of Illiteracy (December 1919)',
        type: 'Official State Decree',
        quote:
          '“Every citizen of the Republic between eight and fifty years of age who cannot read or write is obliged to study literacy in their native language or Russian, with two hours paid off factory shifts to attend classes.”',
        provenance: 'Signed by Vladimir Lenin for Sovnarkom launching the nationwide Likbez drive, 26 December 1919.',
        question_badge: 'Cross-Referencing',
        question: 'How does Source E explain the rapid growth of Soviet literacy alongside the youth culture shown in Source B?',
        model_answer:
          'Source E proves the Bolshevik state treated literacy as both an obligation and a funded right—releasing workers from shifts to study—which paired with youth movements like Source B to raise a literate, ideologically loyal generation.',
        context:
          'Although 1921 funding cuts briefly slowed school building during the famine, adult literacy climbed noticeably by the mid-1920s. Class Discussion: How did teaching reading also serve the Communist Party’s political propaganda goals?',
        discussion_prompt: 'How did teaching reading also serve the Communist Party’s political propaganda goals?',
      },
    ],
    vocab: [
      { term: 'New Economic Policy', definition: 'Lenin’s March 1921 economic retreat replacing grain seizures with a fixed tax and permitting small private trade.' },
      { term: 'Nepmen', definition: 'Private traders, shopkeepers and middlemen who profited rapidly from legal retail trade under the NEP.' },
      { term: 'Scissors Crisis', definition: 'The 1923 economic imbalance when high industrial prices and falling farm prices threatened peasant grain sales.' },
      { term: 'social changes', definition: 'Transformations in Soviet marriage, women’s rights, literacy, youth clubs and everyday culture after 1917.' },
      { term: 'women', definition: 'Citizens granted legal equality, civil marriage, divorce and 1920 abortion rights, organised via Zhenotdel.' },
      { term: 'education', definition: 'Free co-educational schooling, adult Likbez literacy classes and Rabfak worker colleges expanding basic reading.' },
      { term: 'culture', definition: 'Early 1920s Agitprop art, Constructivist architecture and revolutionary cinema tempered by Glavlit censorship.' },
    ],
    quiz: [
      { stage: 1, q: 'When did Lenin officially announce the New Economic Policy (NEP)?', options: ['March 1921', 'October 1917', 'November 1918', 'December 1924'], a: 0, explanation: 'Lenin unveiled the NEP in March 1921 after Tambov, Petrograd strikes and Kronstadt.' },
      { stage: 1, q: 'What replaced armed grain requisitioning under the NEP?', options: ['A smaller fixed tax in kind (later cash), letting peasants sell surplus grain privately', 'Confiscating all village horses for Moscow', 'Selling Siberia to American farmers', 'Banning bread sales in all cities'], a: 0, explanation: 'Peasants paid a fixed tax and traded leftover food on open markets.' },
      { stage: 1, q: 'Which "commanding heights" of the Soviet economy remained strictly under state control under the NEP?', options: ['Heavy industry, coal mines, banks and railways', 'Hairdressers and street-corner bakeries', 'Small village vegetable stalls', 'Shoemakers with three employees'], a: 0, explanation: 'While small workshops became private, the state kept banks, heavy industry and transport.' },
      { stage: 1, q: 'How did Lenin defend the NEP against Communists accusing him of reviving capitalism?', options: ['He called it a tactical breathing space—"one step backward to take two steps forward"', 'He declared Marx’s writings completely wrong', 'He invited ex-tsarist ministers to run the Politburo', 'He promised to outlaw the Communist Party by 1925'], a: 0, explanation: 'Lenin framed the NEP as temporary state capitalism necessary for survival.' },
      { stage: 2, q: 'How did grain production change between 1921 and 1925 under the NEP?', options: ['It nearly doubled from 37 million tonnes to over 72 million tonnes', 'It collapsed to zero nationwide', 'It stayed frozen at 1921 famine levels', 'It shifted entirely to cotton farming'], a: 0, explanation: 'Private market incentives spurred farmers to plant more acres and rebuild herds.' },
      { stage: 2, q: 'Who were the "Nepmen" in 1920s Soviet towns?', options: ['Private middlemen handling small trade', 'Secret Cheka assassins in Petrograd', 'Sailors stationed at Kronstadt harbour', 'Peasants who burnt their own wheat'], a: 0, explanation: 'Private middlemen known as Nepmen handled urban retail trade under the NEP.' },
      { stage: 2, q: 'What caused the 1923 “Scissors Crisis” named by Leon Trotsky?', options: ['Costly factory goods discouraged peasants from selling cheap grain', 'A shortage of tailoring needles in Moscow', 'Conflict between Poland and Ukraine over borders', 'A dispute inside Zhenotdel over divorce laws'], a: 0, explanation: 'Costly factory goods discouraged peasants from selling cheap grain until Moscow adjusted prices.' },
      { stage: 2, q: 'Why did many idealistic Red Army veterans and urban workers dislike the NEP?', options: ['Wealthy Nepmen flaunting silk suits beside urban unemployment', 'They disliked buying cheap bread in city markets', 'They wanted Tsar Nicholas II’s portrait back on stamps', 'They opposed reopening Soviet railways'], a: 0, explanation: 'Red Army veterans hated seeing wealthy Nepmen flaunt silk suits beside urban unemployment.' },
      { stage: 3, q: 'What did "Zhenotdel" do up to 1924 under Aleksandra Kollontai and Inessa Armand?', options: ['Trained female delegates and campaigned for equal rights', 'Ran secret police raids inside Kronstadt', 'Managed private Nepman grain markets', 'Directed Orthodox church schools'], a: 0, explanation: 'Zhenotdel trained female delegates and campaigned actively for women’s equal rights.' },
      { stage: 3, q: 'Which major medical and legal step did Soviet Russia take in 1920 before any other state?', options: ['Legalising abortion on demand alongside easy civil divorce', 'Banning women from factory shifts', 'Restoring arranged church marriages', 'Closing all maternity hospitals'], a: 0, explanation: 'Soviet Russia became the first country to legalise abortion on demand in 1920.' },
      { stage: 3, q: 'What practical limitation weakened early Bolshevik legal equality for many women?', options: ['NEP unemployment and “postcard divorces” abandoned mothers alone', 'Women were banned from learning to read', 'Zhenotdel outlawed factory work for married women', 'Peasants abolished all civil courts'], a: 0, explanation: 'NEP unemployment hit women hardest while easy “postcard divorces” left many mothers alone.' },
      { stage: 3, q: 'How did conservative Central Asian villages respond to Zhenotdel unveiling drives?', options: ['Conservative villages violently resisted unveiling', 'Central Asian cities banned cotton farming', 'All schools in Tashkent taught only German', 'White armies still ruled Moscow'], a: 0, explanation: 'Conservative Central Asian villages violently resisted unveiling campaigns.' },
      { stage: 4, q: 'What was the aim of the 1919 “Likbez” decree launched by Lenin?', options: ['The Campaign to Liquidate Illiteracy', 'To burn all pre-1917 Russian novels', 'To send factory managers to Oxford', 'To double school fees for workers'], a: 0, explanation: 'Likbez was the Campaign to Liquidate Illiteracy across towns, villages and barracks.' },
      { stage: 4, q: 'What were “Rabfaks” in early Soviet education?', options: ['Worker faculties helping factory youths reach university', 'Compulsory military camps in Siberia', 'Private Nepman boarding schools', 'Church choirs funded by Moscow'], a: 0, explanation: 'Special worker faculties (Rabfaks) helped factory youths qualify for university.' },
      { stage: 4, q: 'Which mass youth movement was founded in 1922 for Soviet children aged 10 to 15?', options: ['The Young Pioneers', 'The Tsar’s Cadets', 'The Kolkhoz Brigade', 'The Boy Scouts of Petrograd'], a: 0, explanation: 'The Young Pioneers combined youth camps with Communist education.' },
      { stage: 4, q: 'How did early 1920s classrooms differ from old tsarist schools?', options: ['They banned fees, religious lessons and corporal punishment, encouraging mixed groups', 'They forced children to salute Orthodox icons daily', 'They barred girls from studying science', 'They taught strictly in French'], a: 0, explanation: 'Sovnarkom introduced free, secular, co-educational schooling.' },
      { stage: 5, q: 'How did Lenin bring cinema propaganda into remote villages in the 1920s?', options: ['Mobile film trucks screening Eisenstein’s dramas in villages', 'Cinema tickets paid all foreign reparations', 'Lenin acted in silent comedies himself', 'Films were watched only inside the Kremlin'], a: 0, explanation: 'Calling cinema “the most important of all arts”, Lenin backed mobile film trucks reaching villages.' },
      { stage: 5, q: 'Who directed bold revolutionary Soviet films of the 1920s such as Battleship Potemkin?', options: ['Sergei Eisenstein', 'Felix Dzerzhinsky', 'Anton Denikin', 'Viktor Chernov'], a: 0, explanation: 'Eisenstein pioneered dramatic Soviet montage cinema in the 1920s.' },
      { stage: 5, q: 'What was “Agitprop” in early Soviet culture?', options: ['Persuasive propaganda through art, cinema and street murals', 'A private trade guild for grain Nepmen', 'The secret naval treaty with Germany', 'An Orthodox Easter festival'], a: 0, explanation: 'Agitprop combined experimental art, murals and cinema with persuasive propaganda.' },
      { stage: 5, q: 'What did the creation of "Glavlit" in 1922 show about cultural life under Lenin?', options: ['Glavlit censored manuscripts and deported critical intellectuals abroad', 'Every writer could publish attacks on Sovnarkom freely', 'All theatres closed permanently in 1922', 'Church newspapers received free state paper'], a: 0, explanation: 'From 1922 Moscow created Glavlit to censor manuscripts and deported critical intellectuals abroad.' },
    ],
    exam_practice: {
      q1_inference: {
        question: 'Give two things you can infer from Source D about how industrial workers viewed the New Economic Policy.',
        source_letter: 'D',
        tier_l1: 'The worker was angry at Nepmen eating cakes while workers waited in bread queues.',
        tier_l2: 'Firstly, Source D shows bitter resentment that private traders (Nepmen) grew rich again while working-class living standards stayed low. Secondly, it reveals workers felt the Civil War sacrifices had been betrayed by a return to capitalism.',
      },
      q2_explain: {
        question: 'Explain why Bolshevik social policies brought both significant opportunities and clear limits for women and young people (1917–24).',
        stimulus: ['Zhenotdel and legal reforms for women', 'The Likbez literacy campaign'],
        tier_l1: 'Women got equal rights and divorce, and people learned to read through Likbez, though shortages held things back.',
        tier_l2: 'Legal codes granted women divorce, civil marriage and abortion rights, while Likbez and Young Pioneers expanded literacy. However, scarce nurseries, NEP unemployment and conservative village opposition limited real equality in daily life.',
        tier_l4:
          'Bolshevik reforms created rapid legal and educational breakthroughs for women and youth. Under Zhenotdel, new family laws replaced Church control with civil marriage, easy divorce, equal legal status and the 1920 legalisation of abortion, while Likbez classes and worker Rabfaks expanded female and working-class literacy dramatically alongside the Young Pioneers. Nevertheless, harsh economic and cultural limits persisted: NEP factory cutbacks left many women unemployed, easy divorce without state nurseries trapped single mothers in poverty, and violent male backlash resisted unveiling in Central Asia.',
      },
    },
    four_corners: [
      { corner: 'A', statement: 'The NEP saved Soviet Russia economically even though Communists hated it.' },
      { corner: 'B', statement: 'Early 1920s Bolshevik rule brought genuine liberation for Soviet women.' },
      { corner: 'C', statement: 'Likbez literacy classes did more for ordinary Russians than the NEP ever did.' },
      { corner: 'D', statement: 'Glavlit censorship and the Philosophers’ Ships proved culture was never truly free.' },
    ],
    standoff: {
      title: 'Did the NEP & 1920s Culture Fulfil or Betray the 1917 Revolution?',
      side_a: {
        label: 'Vital Recovery & Liberation',
        points: [
          'Doubled grain output by 1925, ending mass starvation and saving the Soviet state.',
          'Gave women legal equality, civil divorce and abortion rights ahead of Europe.',
          'Expanded literacy through Likbez while unleashing innovative cinema and art.',
        ],
      },
      side_b: {
        label: 'Partial Betrayal & Limits',
        points: [
          'Revived wealthy Nepmen and kulaks while urban unemployment lingered.',
          'Underfunded crèches and easy divorces burdened working-class single mothers.',
          '1922 Glavlit censorship and expulsions clamped down on intellectual debate.',
        ],
      },
    },
  },
];
