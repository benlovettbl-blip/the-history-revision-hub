/**
 * Part 2 (KT2) Lesson Data (Lessons 5–8)
 * AQA GCSE (9–1) History Paper 1 Section B (8145/1B/A):
 * Conflict and Tension: The First World War, 1894–1918
 */

const KT2_LESSONS = [
  // ==========================================================================
  // LESSON 5 (KT 2.1): The Schlieffen Plan, Failure & Birth of Stalemate (1914)
  // ==========================================================================
  {
    id: 'lesson_2_1',
    num: '05',
    ktNum: 2,
    prefix: 'KT 2.1',
    thematic_strand: 'Trench Stalemate & Western Front',
    title: 'KT 2.1: The Schlieffen Plan: Reasons for Failure, Marne & Race to the Sea (1914)',
    enquiry: 'Why did Germany’s Schlieffen Plan fail in 1914 and turn a war of movement into trench stalemate?',
    datesBadge: 'Aug–Nov 1914',
    topicLabel: 'Part 2 (KT2): The First World War: Stalemate, 1914–1917',
    specification_anchor:
      '2.1 The Schlieffen Plan: reasons for the plan and its failure; Moltke’s alterations, Belgian resistance at Liège, the BEF at Mons, rapid Russian mobilisation, and the Battle of the Marne (September 1914); The Race to the Sea and the establishment of trench stalemate across the Western Front.',
    learning_objective:
      'Explain why the Schlieffen Plan was designed, why it failed through Belgian resistance, the BEF at Mons, Russian mobilisation, and the Marne, and how the Race to the Sea created trench stalemate.',
    banner_image: '/images/aqa_conflict_ww1/l05_banner_battle_marne_1914.jpg',
    banner_caption:
      'Contemporary French operational map of the Battle of the Marne (September 1914), where Allied counter-attacks halted the German advance short of Paris (Public Domain).',
    bridges: ['Schlieffen Logic', 'Moltke & Belgium', 'BEF & Russia', 'Battle of the Marne', 'Race to the Sea'],
    stages: [
      {
        stage: 1,
        date: '1905–1914',
        title: 'Why Germany Designed the Schlieffen Plan',
        tag: '🗺️ SCHLIEFFEN PLAN',
        actor: 'Count Alfred von Schlieffen & German General Staff',
        trigger: 'Two-Front War Dilemma, prompting a six-week knock-out gamble against France.',
        desc: 'Schlieffen Plan • reasons for the plan • six weeks • France and Russia',
        connective: 'Gambled everything on unrealistic railway speed and weak resistance.',
        question: 'Why did Count Schlieffen design Germany’s risky two-front war plan?',
        level_4:
          'To avoid fighting France and Russia simultaneously, Count Schlieffen planned to sweep through neutral Belgium and defeat France in six weeks while slow Russian railways were still mobilising.',
        image: '/images/aqa_conflict_ww1/l05_b1_schlieffen_plan_map.jpg',
        image_alt: 'Operational military map showing the German Schlieffen Plan sweeping through Belgium to encircle Paris in 1914',
        caption:
          'Operational map of the Schlieffen Plan (1905) and French Plan XVII, showing Germany’s planned giant wheel through neutral Belgium (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '6 Weeks • Knock Out France First',
        vss_html:
          'The <strong>Schlieffen Plan</strong> rested on risky assumptions about defeating <strong>France</strong> in six weeks before <strong>Russia</strong> mobilised.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Following the 1894 Franco-Russian Alliance, German Chief of Staff Count Alfred von Schlieffen spent years solving Germany’s two-front problem. France’s eastern frontier was guarded by mighty concrete forts, so attacking directly would take months. Meanwhile, Schlieffen assumed huge, underdeveloped <strong>Russia</strong> would need six slow weeks to gather its vast army by rail.',
          '<span class="para-ref">[1.2]</span> Schlieffen’s solution—the <strong>Schlieffen Plan</strong>—gambled everything on speed. Nearly 90% of Germany’s army would wheel through flat neutral Belgium and Luxembourg, capture Paris from the west, and force <strong>France</strong> to surrender inside six weeks. German troops would then board trains east to defeat Russia before a real two-front war began.',
        ],
      },
      {
        stage: 2,
        date: 'Aug 1914',
        title: 'Moltke’s Changes & Belgian Resistance at Liège',
        tag: '🛡️ BELGIAN RESISTANCE',
        actor: 'General Helmuth von Moltke & Belgian Defenders',
        trigger: 'Fierce Belgian Resistance at Liège, wrecking German timetables from week one.',
        desc: 'Moltke’s alterations • Belgian resistance at Liège • forts & blown bridges • exhaustion',
        connective: 'Slowed Germany’s right wing and exhausted infantry before they even reached France.',
        question: 'How did Moltke’s changes and Belgian resistance weaken the German advance?',
        level_4:
          'General Moltke weakened the decisive right wing by moving troops to Alsace and the East, while unexpected Belgian resistance at Liège and destroyed bridges wrecked Germany’s strict timetable.',
        image: '/images/aqa_conflict_ww1/l05_b2_dicke_bertha_liege_1914.jpg',
        image_alt: 'German soldiers manning a giant Krupp 42 cm siege gun used to bombard Belgian forts at Liège in August 1914',
        caption:
          'A German 42 cm "Dicke Bertha" siege howitzer deployed to smash Belgium’s concrete fortress ring around Liège in August 1914 (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'EARLY FLAWS IN THE SCHLIEFFEN PLAN',
          steps: [
            { label: 'Moltke Alters', sub1: 'Cut right-wing', sub2: 'attacking troops' },
            { label: 'Liège Forts', sub1: 'Belgian army', sub2: 'held for 11 days' },
            { label: 'Timetable Lost', sub1: 'Exhausted troops', sub2: 'marched far behind' },
          ],
        },
        vss_stat: 'Aug 1914 • 11-Day Liège Delay',
        vss_html:
          '<strong>Moltke’s alterations</strong> to troop numbers and fierce <strong>Belgian resistance</strong> at <strong>Liège</strong> shattered Germany’s timetable.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Before 1914, Schlieffen’s cautious successor, Helmuth von <strong>Moltke</strong>, made fatal alterations. Fearing a French attack into Alsace-Lorraine and a Russian raid into East Prussia, he weakened the critical Belgian right wing by shifting divisions away. He also respected Dutch neutrality, funneling the entire German attack through a narrow Belgian bottleneck.',
          '<span class="para-ref">[2.2]</span> Worse still, Germany expected Belgium to step aside quietly. Instead, intense <strong>Belgian resistance</strong> at the fortress city of <strong>Liège</strong> delayed German columns for eleven precious days until huge Krupp siege guns smashed the forts. Belgian engineers blew up bridges and tore up railway tracks, forcing German soldiers to march hundreds of exhausted miles on foot.',
        ],
      },
      {
        stage: 3,
        date: 'Aug 1914',
        title: 'The BEF at Mons & Rapid Russian Mobilisation',
        tag: '🚂 EASTERN SHOCK',
        actor: 'British Expeditionary Force (BEF) & Russian Armies',
        trigger: 'BEF Delay at Mons & 10-Day Russian Advance into East Prussia.',
        desc: 'BEF at Mons • rapid rifle fire • rapid Russian mobilisation • Tannenberg',
        connective: 'Forced Moltke to pull vital divisions west-to-east right before the decisive Paris battle.',
        question: 'How did the BEF at Mons and Russian mobilisation derail Germany’s plan?',
        level_4:
          'The professional BEF slowed Germany with rapid rifle fire at Mons, while rapid Russian mobilisation in just ten days forced Moltke to pull two corps from France to defend East Prussia.',
        image: '/images/aqa_conflict_ww1/l05_b3_bef_mons_1914.jpg',
        image_alt: 'Archival 1914 photograph of British Expeditionary Force soldiers assembled along a street during the Mons campaign',
        caption:
          'British Expeditionary Force infantrymen during the August 1914 Mons campaign, whose rapid rifle fire delayed Germany’s advancing columns (CC BY-SA 4.0).',
        vss_mode: 'photo',
        vss_stat: '23 Aug 1914 • 10-Day Russian Shock',
        vss_html:
          'The <strong>BEF</strong> delayed Germany at <strong>Mons</strong>, while <strong>rapid Russian mobilisation</strong> forced Moltke to send troops east.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Invading Belgium had brought Britain into the war, and its small professional army—the <strong>BEF</strong> (British Expeditionary Force)—landed in France within days. At <strong>Mons</strong> on 23 August, outnumbered British riflemen fired fifteen aimed rounds per minute. Their rapid fire sounded like machine guns, delaying Germany’s flank by a crucial day.',
          '<span class="para-ref">[3.2]</span> Simultaneously, Schlieffen’s biggest assumption collapsed in the east. Instead of taking six weeks, <strong>rapid Russian mobilisation</strong> put two Russian armies inside East Prussia within ten days. Panicking, Moltke stripped two army corps and a cavalry division from the Western Front and sent them east—right before the decisive battles outside Paris.',
        ],
      },
      {
        stage: 4,
        date: '5–12 Sep 1914',
        title: 'The Battle of the Marne Halts Germany',
        tag: '🛑 BATTLE OF THE MARNE',
        actor: 'French Army, BEF & German First/Second Armies',
        trigger: 'Battle of the Marne (September 1914), pushing German armies back to the Aisne.',
        desc: 'Battle of the Marne (September 1914) • Paris taxis • supply exhaustion • 30-mile gap',
        connective: 'Ended all German hopes of a quick six-week victory in France.',
        question: 'Why was the Battle of the Marne (September 1914) a decisive turning point?',
        level_4:
          'When exhausted German forces swung short of Paris and opened a gap between their armies in September 1914, French and BEF forces counter-attacked at the Battle of the Marne, forcing a German retreat.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Why the Schlieffen Plan Failed',
          title: 'Five Linked Causes of Germany’s September 1914 Defeat',
          default_index: 0,
          caption: 'Step through how five pressures combined to halt the German advance at the Marne.',
          steps: [
            {
              tab_label: '1. Belgian & British Delay',
              date: 'Aug 1914',
              badge: 'Lost Days',
              color: '#b45309',
              title: 'Liège and Mons Wrecked the Timetable',
              prose: 'Belgian fortress resistance at Liège and fierce BEF rifle fire at Mons cost Germany vital days and forced infantry to march on blistered feet.',
              so_what: 'Gave France and Russia time to regroup and counter-attack.',
            },
            {
              tab_label: '2. Russian Speed & Moltke Cuts',
              date: 'Late Aug 1914',
              badge: 'Weakened Wing',
              color: '#0284c7',
              title: 'Two Corps Pulled East Before Paris',
              prose: 'Rapid Russian mobilisation shocked Berlin; Moltke sent two corps east even as those corps were badly needed outside Paris.',
              so_what: 'Left Germany too short of men to encircle the French capital.',
            },
            {
              tab_label: '3. Marne Counter-Attack',
              date: 'Sep 1914',
              badge: 'Turning Point',
              color: '#b91c1c',
              title: 'Gap Exploited at the Battle of the Marne',
              prose: 'Outrunning food, shells, and railways, German armies swung east of Paris. French General Joffre rushed reserves—some by Paris taxis—into the 30-mile gap alongside the BEF.',
              so_what: 'German armies retreated north to the River Aisne and dug trenches.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'gauge',
          percent: 90,
          statText: 'SEP 1914',
          gaugeLabel: 'MARNE HALT',
          ringColor: '#b91c1c',
          fromTitle: 'GERMAN ADVANCE',
          fromSub: 'Outran food, shells & rail links near Paris',
          toTitle: 'ALLIED COUNTER-BLOW',
          toSub: 'Marne push forced German retreat to the Aisne',
        },
        vss_stat: 'Sep 1914 • Paris Saved',
        vss_html:
          'At the <strong>Battle of the Marne (September 1914)</strong>, French and BEF troops exploited a German gap and forced retreat.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> By early September 1914, German advance columns were starving, footsore, and hundreds of miles ahead of destroyed Belgian railheads. Lacking men to loop west around Paris, General Kluck turned east of the capital, opening a dangerous 30-mile gap between Germany’s First and Second Armies.',
          '<span class="para-ref">[4.2]</span> Allied reconnaissance pilots spotted the gap immediately. Between 5 and 12 September, French troops—some famously rushed from Paris in six hundred taxis—and the BEF struck hard at the <strong>Battle of the Marne (September 1914)</strong>. Threatened with encirclement themselves, German commanders retreated 40 miles north to high ground above the River Aisne and began digging trenches.',
        ],
      },
      {
        stage: 5,
        date: 'Sep–Nov 1914',
        title: 'The Race to the Sea & Birth of Trench Stalemate',
        tag: '🌊 RACE TO THE SEA',
        actor: 'British, French, Indian & German Armies',
        trigger: 'Race to the Sea & First Battle of Ypres, locking a continuous trench line.',
        desc: 'Race to the Sea • trench stalemate • Western Front • Ypres & Channel ports',
        connective: 'Ended mobile warfare and condemned Europe to nearly four years of trench deadlock.',
        question: 'How did the Race to the Sea create permanent trench stalemate in autumn 1914?',
        level_4:
          'As both sides tried to outflank each other northward toward the Channel ports, desperate clashes at Ypres halted all movement and locked trenches from Switzerland to the North Sea.',
        image: '/images/aqa_conflict_ww1/l05_b5_baluchis_flanders_1914.jpg',
        image_alt: 'Indian Army troops of the 129th Baluchis advancing across muddy Flanders fields near Hollebeke in late 1914',
        caption:
          'Infantrymen of the 129th Duke of Connaught’s Own Baluchis (Indian Expeditionary Force) in Flanders, autumn 1914, helping hold the Ypres line as stalemate set in (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'FROM MARNE TO TRENCH STALEMATE',
          steps: [
            { label: 'Aisne Trenches', sub1: 'Germans dug in', sub2: 'on high ridges' },
            { label: 'Race North', sub1: 'Both sides tried', sub2: 'to outflank' },
            { label: '475-Mile Line', sub1: 'Sea to Swiss', sub2: 'border locked' },
          ],
        },
        vss_stat: 'Nov 1914 • 475 Miles of Trenches',
        vss_html:
          'After the Marne, the <strong>Race to the Sea</strong> led to the establishment of <strong>trench stalemate</strong> across the <strong>Western Front</strong>.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Neither side planned to live underground for years. When Allied attacks stalled on high chalk ridges along the Aisne, both armies launched the <strong>Race to the Sea</strong>. Each side tried to swing north around its rival’s flank to reach Channel ports like Calais and Boulogne.',
          '<span class="para-ref">[5.2]</span> Throughout autumn 1914, British, French, Belgian, and Indian troops—including Sepoy Khudadad Khan’s 129th Baluchis—held Ypres against German breakthroughs. By winter, continuous zig-zagging trenches stretched 475 miles from Belgium to Switzerland, marking the establishment of <strong>trench stalemate</strong> across the <strong>Western Front</strong>.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Private Letter of a German Soldier Marching Toward the Marne (September 1914)',
        type: 'text',
        quote:
          'For twenty days we have marched until our boots split and our feet bleed. Food carts cannot catch us over the ruined Belgian roads, and every village wall hides tired men collapsing in ditches. Where is the swift parade to Paris?',
        provenance: 'Adapted from surviving field diaries of German First Army infantrymen during the advance into northern France, early September 1914.',
        question_badge: 'Supply & Exhaustion',
        question: 'What does Source A reveal about why the Schlieffen Plan faltered before reaching Paris?',
        model_answer:
          'Source A shows that forced marches over damaged Belgian roads left German infantry exhausted and cut off from food supplies, draining their strength before the Battle of the Marne.',
        context:
          'Because Belgian engineers destroyed railways and bridges around Liège, German troops marched up to 25 miles a day carrying heavy packs in summer heat.',
        discussion_prompt:
          'How does a soldier’s account of bleeding feet and missing food carts challenge the neat arrows drawn on Count Schlieffen’s 1905 staff map?',
      },
      {
        letter: 'B',
        title: 'Gutted Ruins of the University Library of Louvain, Belgium (August 1914)',
        type: 'image',
        image: '/images/aqa_conflict_ww1/l05_src_b_louvain_ruins_1914.jpg',
        image_alt: '1914 photograph of the burned-out ruins of Louvain University Library in Belgium after German reprisals',
        caption:
          'Burned ruins of Louvain University Library in August 1914 after German troops destroyed medieval manuscripts during Belgian resistance (Public Domain).',
        provenance: 'Contemporary 1914 archival photograph showing the destruction of Louvain Library, Belgium.',
        question_badge: 'AQA Source Utility',
        question: 'How is Source B useful to a historian studying the impact of the Schlieffen Plan in Belgium?',
        model_answer:
          'Source B is useful because it provides direct photographic proof of the destruction caused by German forces frustrated by Belgian resistance in August 1914—actions Allied newspapers used worldwide to turn neutral opinion, especially in the USA, against Germany.',
        context:
          'Infuriated by Belgian delays at Liège and suspected civilian snipers, German troops executed civilians and burned Louvain’s famous medieval library.',
        discussion_prompt:
          'Why did atrocities in Belgium damage Germany’s global reputation far more than German generals expected?',
      },
      {
        letter: 'C',
        title: 'General Helmuth von Moltke’s Despair at the Battle of the Marne (9 September 1914)',
        type: 'text',
        quote:
          'Your Majesty, we have lost the war! Our armies are forced back from the Marne, the English and French press into our gap, and our eastern troops still fight in Prussia. The quick victory is gone.',
        provenance: 'Adapted from remarks attributed to German Chief of Staff Helmuth von Moltke as German forces retreated from the Marne, September 1914.',
        question_badge: 'Command Assessment',
        question: 'Why did Moltke view the retreat at the Battle of the Marne as such a catastrophic defeat in Source C?',
        model_answer:
          'Source C shows Moltke recognised that failing to knock out France in six weeks ruined Germany’s entire strategy, leaving Germany trapped in the very two-front war of attrition it could not easily win.',
        context:
          'Moltke suffered a nervous breakdown after the Marne and was secretly replaced by Erich von Falkenhayn on 14 September 1914.',
        discussion_prompt:
          'Was Moltke right in September 1914 to claim Germany had already "lost the war", or could Germany still win a long conflict?',
      },
      {
        letter: 'D',
        title: 'Recruits of the Lincolnshire Regiment Parading in August 1914',
        type: 'image',
        image: '/images/aqa_conflict_ww1/l05_src_d_recruits_1914.jpg',
        image_alt: 'August 1914 photograph of cheerful civilian volunteers for the Lincolnshire Regiment marching before receiving uniforms',
        caption:
          'Volunteer recruits of the Lincolnshire Regiment marching in civilian clothes in August 1914 after Lord Kitchener’s call to arms (Public Domain).',
        provenance: 'Imperial War Museum archival photograph Q 53285, August 1914.',
        question_badge: 'Britain’s Mobilisation',
        question: 'Source D shows high British enthusiasm for war in August 1914. How do you know?',
        model_answer:
          'Source D shows large numbers of young men marching eagerly in everyday suits and caps before uniforms could even be issued, reflecting the surge of patriotic volunteers who joined Lord Kitchener’s New Armies after Germany invaded Belgium.',
        context:
          'Unlike Germany and France, Britain began 1914 with only a small professional BEF, relying on over two million volunteers before conscription arrived in 1916.',
        discussion_prompt:
          'Why was Britain’s need to train millions of civilian volunteers a major reason stalemate lasted through 1915?',
      },
      {
        letter: 'E',
        title: 'Sepoy Khudadad Khan Recalls the First Battle of Ypres (October 1914)',
        type: 'text',
        quote:
          'Our trench at Hollebeke was shelled until only two guns stayed standing. Five men beside me fell dead, yet I kept firing our machine gun to hold the Belgian road until darkness, even wounded, so the enemy could not break through to the coast.',
        provenance: 'Adapted from historical accounts of Sepoy Khudadad Khan (129th Baluchis), awarded the Victoria Cross for action on 31 October 1914.',
        question_badge: 'Empire & Resistance',
        question: 'What does Source E reveal about who fought to stop Germany during the Race to the Sea?',
        model_answer:
          'Source E shows that Indian Army soldiers like Khudadad Khan played a vital frontline role holding the line near Ypres in autumn 1914, helping prevent Germany seizing the Channel ports.',
        context:
          'Over 130,000 Indian Expeditionary Force troops reached France in autumn 1914, plugging desperate gaps in the British line while Kitchener’s volunteers trained.',
        discussion_prompt:
          'Why is it important for historians of the Western Front to include Indian and colonial testimonies alongside British and German sources?',
      },
    ],
    vocab: [
      { term: 'Schlieffen Plan', definition: 'Germany’s 1905 blueprint to beat France in six weeks via Belgium before turning east to fight Russia.' },
      { term: 'Moltke', definition: 'German Chief of Staff Helmuth von Moltke, who weakened the right wing of the Schlieffen Plan and sent corps east in August 1914.' },
      { term: 'Liège', definition: 'Belgian fortress city whose eleven-day resistance in August 1914 wrecked Germany’s advance timetable.' },
      { term: 'BEF', definition: 'The British Expeditionary Force: Britain’s small, highly trained professional army sent to France in August 1914.' },
      { term: 'Battle of the Marne', definition: 'September 1914 Allied counter-attack outside Paris that halted Germany’s advance and forced a retreat.' },
      { term: 'Race to the Sea', definition: 'Autumn 1914 series of outflanking attempts northward to the North Sea that created a continuous trench line.' },
      { term: 'Trench stalemate', definition: 'Military deadlock where neither side can achieve a breakthrough, forcing armies into fortified trenches.' },
      { term: 'Western Front', definition: 'The 475-mile fortified battle line running from the Belgian North Sea coast to the Swiss border.' },
    ],
    vocab_cloze_text:
      'Germany’s [Schlieffen Plan] aimed to defeat France before Russia mobilised, yet [Moltke] weakened the attacking wing. Fierce Belgian defence at [Liège] and the rapid rifle fire of the [BEF] at Mons cost Germany vital days. Halted at the [Battle of the Marne], both armies fought the [Race to the Sea] until [Trench stalemate] locked the [Western Front].',
    do_now: [
      { stage: 1, question: 'On what exact date was Archduke Franz Ferdinand assassinated in Sarajevo?', answer: '28 June 1914', explanation: 'Gavrilo Princip shot Franz Ferdinand and Sophie on 28 June 1914.' },
      { stage: 1, question: 'Which secret Serbian group armed the assassins in Sarajevo?', answer: 'The Black Hand', explanation: 'The Black Hand sought to unite Bosnian Serbs with Serbia.' },
      { stage: 2, question: 'What was Germany’s 5 July 1914 unconditional backing of Austria-Hungary called?', answer: 'The Blank Cheque', explanation: 'Berlin promised full support whatever Vienna decided against Serbia.' },
      { stage: 2, question: 'Why did Serbia reject part of Austria’s July Ultimatum?', answer: 'Refused foreign police inside Serbian courts', explanation: 'Belgrade accepted nine of ten demands but defended its legal independence.' },
      { stage: 3, question: 'Which country ordered full general mobilisation on 30 July 1914?', answer: 'Russia', explanation: 'Russia moved to protect Serbia, alarming German army planners.' },
      { stage: 3, question: 'Against which two countries did Germany declare war in early August 1914?', answer: 'Russia and France', explanation: 'Germany declared war on Russia (1 Aug) and France (3 Aug).' },
      { stage: 4, question: 'Which 1839 treaty did Britain cite when declaring war on Germany on 4 August 1914?', answer: 'The 1839 Treaty of London', explanation: 'Britain had guaranteed Belgian neutrality since 1839.' },
      { stage: 4, question: 'What dismissive phrase did Chancellor Bethmann-Hollweg use for Belgian neutrality?', answer: 'A scrap of paper', explanation: 'Berlin gambled mistakenly that Britain would stay out.' },
      { stage: 5, question: 'Which 1908 crisis left Russia determined never to back down again?', answer: 'The Bosnian Crisis', explanation: 'Austria annexed Bosnia while Germany forced Russia to retreat.' },
      { stage: 5, question: 'What did crowds across London, Paris, and Berlin expect in August 1914?', answer: 'A short war home by Christmas', explanation: 'Few citizens foresaw years of industrial trench warfare.' },
    ],
    quiz: [
      { stage: 1, q: 'Why did Count Schlieffen avoid attacking directly across the French-German border?', options: ['France’s eastern border was guarded by strong forts', 'France had no army there', 'Switzerland forbade crossings', 'Italy controlled Alsace-Lorraine'], a: 'France’s eastern border was guarded by strong forts', explanation: 'French border fortresses would take too long to break through.' },
      { stage: 1, q: 'How many weeks did Schlieffen assume it would take Russia to mobilise its army?', options: ['Six weeks', 'One week', 'Six months', 'Two years'], a: 'Six weeks', explanation: 'Schlieffen gambled Russia needed six weeks to gather troops by rail.' },
      { stage: 1, q: 'Roughly what share of Germany’s army was meant to sweep through Belgium against France?', options: ['Nearly 90%', 'About 25%', 'Exactly 50%', 'Only 10%'], a: 'Nearly 90%', explanation: 'Schlieffen concentrated massive force in the western wheel.' },
      { stage: 1, q: 'What did Germany plan to do once Paris fell?', options: ['Move troops east by rail to defeat Russia', 'Invade Spain', 'Disband the High Seas Fleet', 'Hand Alsace to France'], a: 'Move troops east by rail to defeat Russia', explanation: 'Rapid rail transfers east aimed to beat Russia before a two-front stalemate.' },
      { stage: 2, q: 'How did General Helmuth von Moltke alter the Schlieffen Plan before 1914?', options: ['Weakened the Belgian right wing by shifting divisions away', 'Invaded Switzerland instead', 'Doubled troops through Holland', 'Cancelled all railways'], a: 'Weakened the Belgian right wing by shifting divisions away', explanation: 'Moltke sent extra divisions to Alsace-Lorraine and East Prussia.' },
      { stage: 2, q: 'For how many days did Belgian defenders at Liège delay Germany’s advance?', options: ['Eleven days', 'One day', 'Two months', 'Sixty days'], a: 'Eleven days', explanation: 'Belgian forts at Liège held out for eleven precious days.' },
      { stage: 2, q: 'Which giant Krupp weapon had to be brought up to smash Liège’s concrete forts?', options: ['Huge Krupp siege guns', 'Mark I tanks', 'Poison gas shells', 'Sopwith Camels'], a: 'Huge Krupp siege guns', explanation: 'Giant Dicke Bertha siege guns pounded Liège’s forts.' },
      { stage: 2, q: 'How did Belgian engineers further slow German supply columns?', options: ['Blew up bridges and tore up railway tracks', 'Flooded the Rhine River', 'Captured Berlin', 'Sunk the Royal Navy'], a: 'Blew up bridges and tore up railway tracks', explanation: 'Destroyed railways forced German soldiers to march on foot far ahead of supplies.' },
      { stage: 3, q: 'Where did the British Expeditionary Force (BEF) delay the German advance on 23 August 1914?', options: ['Mons', 'Verdun', 'Amiens', 'Gallipoli'], a: 'Mons', explanation: 'British riflemen delayed German columns at the Battle of Mons.' },
      { stage: 3, q: 'Why did German officers at Mons mistakenly think they faced British machine guns?', options: ['BEF soldiers fired fifteen aimed rifle rounds per minute', 'Britain had deployed 500 tanks', 'Indian troops used poison gas', 'London sent aircraft carriers'], a: 'BEF soldiers fired fifteen aimed rifle rounds per minute', explanation: 'Professional BEF rapid rifle fire devastated advancing German ranks.' },
      { stage: 3, q: 'How quickly did Russian armies actually enter East Prussia, shocking Berlin?', options: ['Within ten days', 'After six months', 'Only in 1916', 'Never'], a: 'Within ten days', explanation: 'Rapid Russian mobilisation ruined Schlieffen’s six-week assumption.' },
      { stage: 3, q: 'What desperate move did Moltke make in response to Russia’s early advance?', options: ['Stripped two army corps from France and sent them east', 'Surrendered East Prussia', 'Asked Britain for peace', 'Attacked Italy'], a: 'Stripped two army corps from France and sent them east', explanation: 'Removing two corps weakened the German spearhead approaching Paris.' },
      { stage: 4, q: 'What fatal mistake did German General Kluck make outside Paris in September 1914?', options: ['Turned east of Paris, opening a 30-mile gap between German armies', 'Marched into Spain', 'Parked his troops in Brussels', 'Destroyed his own artillery'], a: 'Turned east of Paris, opening a 30-mile gap between German armies', explanation: 'Short of men and supplies, Kluck exposed Germany’s flank.' },
      { stage: 4, q: 'How were French reserve troops famously rushed from Paris to the Marne front?', options: ['In six hundred Paris taxis', 'By Royal Navy submarines', 'By German railways', 'On bicycles'], a: 'In six hundred Paris taxis', explanation: 'General Gallieni commandeered Paris taxis to reinforce the Marne.' },
      { stage: 4, q: 'In which month and year did the Battle of the Marne halt Germany’s advance?', options: ['September 1914', 'July 1914', 'July 1916', 'March 1918'], a: 'September 1914', explanation: 'The Battle of the Marne (5–12 September 1914) saved Paris.' },
      { stage: 4, q: 'Where did retreating German armies dig their first deep trenches after the Marne?', options: ['High ridges above the River Aisne', 'The Swiss Alps', 'Outside London', 'Along the Danube'], a: 'High ridges above the River Aisne', explanation: 'German troops dug in on strong high ground above the Aisne.' },
      { stage: 5, q: 'What were both sides trying to capture during the autumn 1914 "Race to the Sea"?', options: ['Vital Channel ports like Calais and Boulogne', 'Berlin and Vienna', 'Rome and Naples', 'Moscow and Kiev'], a: 'Vital Channel ports like Calais and Boulogne', explanation: 'Each side tried to outflank the other northward toward the Channel.' },
      { stage: 5, q: 'Around which Belgian town did British, French, Belgian, and Indian troops fight to halt Germany in autumn 1914?', options: ['Ypres', 'Verdun', 'Gallipoli', 'Sarajevo'], a: 'Ypres', explanation: 'Desperate defence at First Ypres blocked German breakthroughs to the ports.' },
      { stage: 5, q: 'Roughly how long was the continuous trench line along the Western Front by winter 1914?', options: ['475 miles', '50 miles', '2,000 miles', '10 miles'], a: '475 miles', explanation: 'Trenches stretched 475 miles from the North Sea coast to Switzerland.' },
      { stage: 5, q: 'What phase of fighting replaced mobile warfare on the Western Front after November 1914?', options: ['Trench stalemate', 'Naval blockade only', 'Armistice peace', 'Airborne war only'], a: 'Trench stalemate', explanation: 'Defensive firepower locked both sides into static trench warfare.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'B',
        question: 'Source B shows that Germany’s invasion caused severe destruction in Belgium in August 1914. How do you know? Explain your answer using Source B and your contextual knowledge. [4 marks]',
        tier_l1: 'Source B shows a burned-out building in Belgium. This proves German troops damaged Belgian cities during the invasion.',
        tier_l2: 'Source B shows severe destruction because the photograph depicts the gutted, roofless shell of Louvain’s famous University Library filled with rubble after German fires in August 1914. From contextual knowledge, angry at fierce Belgian resistance at Liège and blown bridges slowing the Schlieffen Plan, German troops burned Louvain and executed civilians, turning world opinion against Berlin.',
        tier_l4:
          '<p>Source B vividly demonstrates the destruction inflicted during Germany’s invasion of Belgium in August 1914. The photograph shows the roofless, charred walls and collapsed masonry of Louvain’s historic University Library after German forces set it ablaze, destroying priceless medieval books. From contextual knowledge, Germany’s Schlieffen Plan relied on a rapid sweep through neutral Belgium, but eleven days of stubborn Belgian defence at Liège and destroyed railways infuriated German commanders into harsh reprisals—atrocities that shocked Britain and neutral America.</p>',
      },
      q3: {
        type: 'aqa_account_8',
        marks: 8,
        question: 'Write an account of how the failure of the Schlieffen Plan led to trench stalemate on the Western Front in 1914. [8 marks]',
        tier_l1: 'The Schlieffen Plan failed because Belgium fought back, the BEF fought at Mons, and Russia attacked early. Then Germany lost at the Marne and both sides dug trenches to the sea.',
        tier_l2: 'First, Germany’s Schlieffen Plan failed before reaching Paris because Moltke had weakened the attacking wing, Belgian resistance at Liège cost eleven days, the BEF delayed Germans at Mons, and rapid Russian mobilisation in ten days forced Moltke to send two corps east. Second, exhausted German armies opened a gap outside Paris and were pushed back to the Aisne at the September 1914 Battle of the Marne. Finally, both sides failed to outflank each other during the Race to the Sea, locking 475 miles of trenches from Belgium to Switzerland.',
        tier_l4:
          '<p>Between August and November 1914, the collapse of Germany’s Schlieffen Plan transformed a hoped-for six-week campaign into permanent trench stalemate. First, the plan’s unrealistic timetable unravelled within weeks: Helmuth von Moltke had already weakened the decisive Belgian right wing, while fierce Belgian resistance at Liège (holding out eleven days behind demolished bridges) and rapid BEF rifle fire at Mons (23 August) exhausted German infantry marching far ahead of supplies. Simultaneously, Russia mobilised in just ten days rather than six weeks, panicking Moltke into stripping two army corps from France for the Eastern Front.</p><p>Second, these delays turned fatal at the Battle of the Marne (5–12 September 1914). Too weak and hungry to encircle Paris, German General Kluck swung east and exposed a 30-mile gap between German armies. French forces—rushed partly in Paris taxis—and the BEF drove into the breach, forcing a 40-mile German retreat to high ridges above the River Aisne where German soldiers dug deep defensive trenches.</p><p>Finally, neither side could break the deadlock during the autumn Race to the Sea. As British, French, Belgian, and Indian troops fought desperately at First Ypres to protect the Channel ports, every outflanking move ended in fresh spades and barbed wire—locking a continuous 475-mile trench line from the Belgian coast to Switzerland.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"Belgian resistance was the main reason Germany’s Schlieffen Plan failed in 1914." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree partly because Belgium delayed Germany at Liège for eleven days. However, Moltke changing the plan, the BEF at Mons, Russia mobilising fast, and the Battle of the Marne also caused failure.',
        tier_l2: 'Belgian resistance was crucial because holding Liège for eleven days and blowing up railways wrecked Germany’s six-week timetable and exhausted marching troops. However, General Moltke weakened the right wing before war began and pulled two corps east when rapid Russian mobilisation surprised Berlin in ten days. Meanwhile, the BEF slowed Germany at Mons, and Allied counter-attacks at the September 1914 Battle of the Marne finally broke the advance. Overall, Belgian resistance ruined the timetable, while Moltke’s choices and Allied counter-attacks sealed defeat.',
        tier_l4:
          '<p>Belgian resistance played a critical role in derailing the Schlieffen Plan from its very first week because Germany’s strategy possessed almost zero margin for delay. Count Schlieffen’s timetable demanded defeating France inside six weeks before Russia could strike. Instead, King Albert’s small army defied Germany’s ultimatum, held the fortified ring at Liège for eleven days until Krupp 42 cm guns arrived, and systematically blew up railway lines and bridges. That resistance both brought Britain into the war under the 1839 Treaty of London and forced German soldiers to march endlessly on foot far ahead of food and ammunition.</p><p>However, blaming failure solely on Belgium overlooks fatal flaws created by German command itself under Helmuth von Moltke. Years before August 1914, Moltke stripped divisions from the vital Belgian right wing to reinforce Alsace-Lorraine and East Prussia, leaving too few men to loop west around Paris. Furthermore, Schlieffen’s core assumption about Russian slowness proved disastrously wrong: rapid Russian mobilisation put two armies into East Prussia inside ten days, panicking Moltke into transferring two more Western Front corps eastwards right before Paris.</p><p>Equally decisive was British and French battlefield resistance once German columns crossed into France. On 23 August, the professional BEF halted Germany’s flank with devastating rapid rifle fire at Mons; two weeks later, Allied pilots spotted the 30-mile gap outside Paris, allowing French armies and the BEF to counter-attack at the Battle of the Marne (5–12 September 1914) and force Germany back to the Aisne.</p><p>These causes operated as a cumulative chain: Belgian destruction slowed German supply lines, Moltke’s troop cuts shrank German punch, Russian speed drained reserves, and Allied counter-attacks at the Marne snapped the overstretched advance.</p><p>Overall, while Belgian resistance at Liège inflicted the first fatal blow to Germany’s rigid six-week timetable, the Schlieffen Plan failed primarily because its own unrealistic assumptions—combined with Moltke’s troop cuts and rapid Russian and Allied responses—could not survive real war.</p>',
      },
    },
    four_corners: {
      prompt: 'Which factor most decisively caused the Schlieffen Plan to fail in 1914?',
      corners: [
        { label: 'Belgian Resistance at Liège', summary: 'Cost eleven vital days and wrecked German railway supply.' },
        { label: 'Moltke’s Troop Cuts', summary: 'Weakened the decisive right wing before and during the march.' },
        { label: 'Rapid Russian Mobilisation', summary: 'Attacked in 10 days, pulling two German corps east.' },
        { label: 'BEF & Battle of the Marne', summary: 'Delayed Germany at Mons and broke the flank outside Paris.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 6 (KT 2.2): The Western Front: Trench Warfare, Tactics & Technology
  // ==========================================================================
  {
    id: 'lesson_2_2',
    num: '06',
    ktNum: 2,
    prefix: 'KT 2.2',
    thematic_strand: 'Trench Stalemate & Western Front',
    title: 'KT 2.2: The Western Front: Trench Warfare, War of Attrition & New Technology (1914–1917)',
    enquiry: 'Why did trench warfare and new weapons turn the Western Front into a brutal war of attrition?',
    datesBadge: '1914–1917',
    topicLabel: 'Part 2 (KT2): The First World War: Stalemate, 1914–1917',
    specification_anchor:
      '2.2 The Western Front — Tactics & Technology: Trench warfare and living conditions on the Western Front (front-line, support, reserve, dugouts, no man’s land); The war of attrition and defensive advantages of barbed wire and machine guns; New military tactics and technology: heavy artillery, creeping barrage, poison gas, tanks, and aircraft reconnaissance.',
    learning_objective:
      'Explain trench layout and living conditions, why barbed wire and machine guns created a war of attrition, and how artillery, creeping barrages, poison gas, tanks, and aircraft changed fighting.',
    banner_image: '/images/aqa_conflict_ww1/l06_banner_aerial_trenches_loos_1917.jpg',
    banner_caption:
      'Vertical Royal Flying Corps reconnaissance photograph (1917) showing zig-zagging British and German trenches separated by shell-torn no man’s land near Loos (Public Domain).',
    bridges: ['Trench System', 'Daily Misery', 'Defence Advantage', 'Gas & Artillery', 'Tanks & Aircraft'],
    stages: [
      {
        stage: 1,
        date: '1914–1917',
        title: 'Anatomy of a Trench System',
        tag: '🪖 TRENCH SYSTEM',
        actor: 'Allied & German Infantrymen',
        trigger: 'Three-Line Defence-in-Depth, making any single breakthrough nearly impossible.',
        desc: 'trench warfare • front-line • support • reserve • dugouts • no man’s land',
        connective: 'Created deep layered fortresses separated by deadly strips of cratered ground.',
        question: 'How were trenches on the Western Front designed to stop enemy breakthroughs?',
        level_4:
          'Armies built three connected rows—front-line, support, and reserve trenches—linked by communication trenches with deep dugouts for shelter, facing shell-pocked no man’s land.',
        image: '/images/aqa_conflict_ww1/l06_b1_fire_trench_diagram_1914.jpg',
        image_alt: '1914 British War Office engineering diagram showing a fire-trench cross-section with parapet, fire-step, and duckboards',
        caption:
          'British War Office trench diagram (1914) showing the parapet, fire-step, sandbags, and deep zig-zag shelter design (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '3 Trench Lines • Zig-Zag Defence',
        vss_html:
          'Three rows—<strong>front-line</strong>, <strong>support</strong>, and <strong>reserve</strong>—with <strong>dugouts</strong> faced deadly <strong>no man’s land</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> <strong>Trench warfare</strong> across the Western Front was never a single ditch; it was a deep fortress network. Facing the enemy across cratered <strong>no man’s land</strong> stood the <strong>front-line</strong> firing trench, dug in zig-zags so shell blasts or enemy raiders could not sweep straight down a whole row. Soldiers stood on a wooden fire-step and sheltered beneath sandbagged walls.',
          '<span class="para-ref">[1.2]</span> Behind the front lay <strong>support</strong> and <strong>reserve</strong> trenches connected by narrow communication trenches for food, ammunition, and stretchers. Deep underground <strong>dugouts</strong>—German concrete bunkers reached thirty feet down—shielded troops from shellfire. Even if attackers captured the front trench, fresh defenders poured forward from reserve lines to seal the breach.',
        ],
      },
      {
        stage: 2,
        date: '1914–1917',
        title: 'Living Conditions in the Trenches',
        tag: '🌧️ LIVING CONDITIONS',
        actor: 'Front-Line Soldiers & Medical Orderlies',
        trigger: 'Rainwater, trench foot, lice, rats, and shell shock turned Flanders trenches into an ordeal.',
        desc: 'living conditions • trench foot • lice • rats • shell shock',
        connective: 'Constant artillery shells, mud, and mental trauma wore down front-line soldiers.',
        question: 'Why were living conditions on the Western Front so gruelling for soldiers?',
        level_4:
          'Soldiers endured freezing waterlogged mud causing trench foot, swarms of rats and body lice spreading trench fever, dull rations, and constant fear of random sniper and shell fire causing shell shock.',
        image: '/images/aqa_conflict_ww1/l06_b2_german_trench_1915.jpg',
        image_alt: '1915 photograph of German infantrymen wearing Pickelhaube helmets resting in a timber-lined Western Front trench',
        caption:
          'German soldiers in a timber-shored Western Front trench (1915); troops on both sides endured dampness, rats, lice, and relentless shellfire (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'DAILY HAZARDS IN THE TRENCHES',
          steps: [
            { label: 'Mud & Water', sub1: 'Trench foot in', sub2: 'flooded Flanders' },
            { label: 'Rats & Lice', sub1: 'Carried trench', sub2: 'fever in seams' },
            { label: 'Constant Fear', sub1: 'Snipers & shells', sub2: 'caused shell shock' },
          ],
        },
        vss_stat: 'Mud, Lice & Shell Shock • 4-Day Rotations',
        vss_html:
          '<strong>Living conditions</strong> meant waterlogged mud, <strong>trench foot</strong>, rats, lice, and psychological trauma from constant bombardment.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Although soldiers rotated roughly four days in the front line before moving back to support and reserve camps, <strong>living conditions</strong> were grim. In low-lying Flanders, rainwater filled trenches waist-deep, rotting wet boots and causing painful, swollen <strong>trench foot</strong> that could force amputation. Soldiers battled swarming rats and lice stitched into uniform seams that spread debilitating trench fever.',
          '<span class="para-ref">[2.2]</span> Worst of all was relentless mental strain. Soldiers ate cold bully beef and hard biscuits in damp mud while waiting for dawn "stand-to", sudden sniper bullets, or whistling shells. Thousands suffered "shell shock"—violent trembling, nightmares, and paralysis from nonstop artillery blasts—forcing military doctors to rethink psychological trauma.',
        ],
      },
      {
        stage: 3,
        date: '1914–1916',
        title: 'Why Defence Beat Attack: Barbed Wire & Machine Guns',
        tag: '🔫 WAR OF ATTRITION',
        actor: 'Commanders & Infantry Battalions',
        trigger: 'Defensive Firepower Dominance, turning offensives into costly attrition.',
        desc: 'war of attrition • barbed wire • machine guns • 600 rounds per minute',
        connective: 'Convinced generals that victory meant grinding down enemy manpower rather than quick encirclement.',
        question: 'Why did barbed wire and machine guns create a brutal war of attrition?',
        level_4:
          'Tangled barbed wire slowed infantry in no man’s land so rapid-firing machine guns could mow waves down, forcing commanders into a grim war of attrition to wear enemy armies out.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'The Defensive Deadlock',
          title: 'Why Attacking Trenches Was So Deadly (1914–1916)',
          default_index: 0,
          caption: 'Step through how defensive obstacles and firepower combined to trap attacking infantry.',
          steps: [
            {
              tab_label: '1. Barbed Wire Belts',
              date: 'Obstacle',
              badge: 'No Man’s Land',
              color: '#b45309',
              title: 'Thick Barbed Wire Funneled Attackers',
              prose: 'Rows of thick, rusted barbed wire thirty yards deep trapped advancing soldiers in no man’s land—and shells often tangled wire into worse knots.',
              so_what: 'Left infantry exposed right inside enemy killing zones.',
            },
            {
              tab_label: '2. Machine Guns',
              date: '500–600 rpm',
              badge: 'Firepower',
              color: '#b91c1c',
              title: 'Two Men Could Hold Off a Battalion',
              prose: 'Water-cooled Vickers and Maxim machine guns fired up to 600 bullets per minute across fixed overlapping arcs, cutting down lines of men crossing mud.',
              so_what: 'Made traditional bayonet charges suicidal and forced a grinding war of attrition.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: 'DEFENDER ADVANTAGE',
          rightHeader: 'ATTACKER STRUGGLE',
          leftItems: [
            { title: 'Machine Guns', sub: '600 rounds/min sweeping arcs' },
            { title: 'Barbed Wire & Dugouts', sub: 'Deep bunkers & wire belts' },
          ],
          rightItems: [
            { title: 'Mud & Craters', sub: 'Slowed heavy packs' },
            { title: 'Cut Communications', sub: 'No radios; runners died' },
          ],
        },
        vss_stat: '600 Rounds/Min • Attrition Logic',
        vss_html:
          'The defensive advantages of <strong>barbed wire</strong> and rapid-firing <strong>machine guns</strong> trapped attackers in a <strong>war of attrition</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Technology gave huge defensive advantages between 1914 and 1917. Deep belts of thick <strong>barbed wire</strong> stretched across no man’s land, slowing advancing soldiers into easy targets. Behind sandbags, two-man teams operated water-cooled <strong>machine guns</strong> firing 500 to 600 bullets every minute—equal to dozens of riflemen—sweeping overlapping fields of fire across mud and shell holes.',
          '<span class="para-ref">[3.2]</span> Meanwhile, attacking generals lacked portable radios; telephone wires snapped under shellfire, leaving commanders blind once infantry went "over the top". Unable to outflank trenches, leaders shifted to a grim <strong>war of attrition</strong>—aiming to bleed enemy manpower, shells, and money dry until one side collapsed.',
        ],
      },
      {
        stage: 4,
        date: '1915–1917',
        title: 'Heavy Artillery, Creeping Barrages & Poison Gas',
        tag: '☠️ GAS & ARTILLERY',
        actor: 'Artillery Crews, Chemists & Infantry',
        trigger: 'Industrial Bombardment & Chemical Warfare, starting at Second Ypres (April 1915).',
        desc: 'heavy artillery • creeping barrage • poison gas • gas masks',
        connective: 'Inflicted most battlefield casualties while forcing armies to invent smarter artillery timing.',
        question: 'How did heavy artillery and poison gas change trench fighting?',
        level_4:
          'Heavy artillery caused over 60% of wounds and evolved into the creeping barrage to shield advancing infantry, while poison gas caused terror from 1915 before gas masks blunted its shock.',
        image: '/images/aqa_conflict_ww1/l06_b4_sargent_gassed_1919.jpg',
        image_alt: 'John Singer Sargent’s 1919 painting Gassed showing blinded British soldiers walking hand-on-shoulder toward a dressing station',
        caption:
          'John Singer Sargent, "Gassed" (1919), depicting blinded soldiers led to a dressing station after a 1918 mustard gas attack (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '60%+ Casualties • Artillery & Gas',
        vss_html:
          'New military tactics paired <strong>heavy artillery</strong> with the <strong>creeping barrage</strong>, while <strong>poison gas</strong> spread terror from 1915.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> <strong>Heavy artillery</strong>—not rifles—was the biggest killer of the First World War, causing over 60% of casualties. Early week-long bombardments failed because they churned ground into mud and warned defenders where attacks were coming. By 1916–17, gunners perfected the <strong>creeping barrage</strong>, firing a moving curtain of shells just ahead of walking infantry so defenders could not leave dugouts in time.',
          '<span class="para-ref">[4.2]</span> Armies also turned to science for terror weapons. In April 1915 at Ypres, Germany released clouds of green chlorine <strong>poison gas</strong> that suffocated Allied troops, followed later by deadlier phosgene and blistering mustard gas. Yet changing winds blew gas back on attackers, and rapid issue of gas masks meant gas injured thousands without ever winning a breakthrough.',
        ],
      },
      {
        stage: 5,
        date: '1916–1917',
        title: 'Tanks & Aircraft Reconnaissance Transform Warfare',
        tag: '🚜 TANKS & AIRCRAFT',
        actor: 'Royal Tank Corps & Air Squadrons',
        trigger: 'First Tank Deployment (Somme 1916) & Massed Cambrai/Air Recon (1917).',
        desc: 'tanks • Flers & Cambrai • aircraft reconnaissance • dogfights',
        connective: 'Laid the mechanical groundwork for combined-arms breakthroughs in 1918.',
        question: 'How useful were tanks and aircraft in trench warfare between 1916 and 1917?',
        level_4:
          'Early tanks broke down often at the Somme (1916) before proving their wire-crushing power at Cambrai (1917), while aircraft reconnaissance spotted enemy guns and trench maps from above.',
        image: '/images/aqa_conflict_ww1/l06_b5_tank_western_front_1916.jpg',
        image_alt: 'British Mark I tank advancing with infantry across scarred ground during the Battle of Flers-Courcelette in September 1916',
        caption:
          'A British Mark I tank at Flers-Courcelette (September 1916); though slow and prone to breakdown, tanks could crush barbed wire and cross trenches (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'TANKS & AIRCRAFT EVOLVE (1915–17)',
          steps: [
            { label: 'Air Recon', sub1: 'Photographed guns', sub2: '& trench lines' },
            { label: '1916 Tanks', sub1: 'Slow, hot & often', sub2: 'broke in mud' },
            { label: '1917 Cambrai', sub1: '476 tanks smashed', sub2: '4 miles in hours' },
          ],
        },
        vss_stat: '1916–17 • New Eyes & Armour',
        vss_html:
          'Early <strong>tanks</strong> showed promise by 1917 Cambrai, while <strong>aircraft reconnaissance</strong> mapped trenches and directed artillery.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> To crush barbed wire and cross trenches, Britain secretly developed armoured <strong>tanks</strong>. First used at the Somme in September 1916, early Mark I tanks moved at walking pace, overheated crews inside, and broke down in deep mud. Yet when 476 improved tanks attacked together without warning at Cambrai in November 1917, they smashed four miles through German lines in hours.',
          '<span class="para-ref">[5.2]</span> Above the mud, fragile biplanes proved even more consistently useful. <strong>Aircraft reconnaissance</strong> photographed every enemy trench, spotted hidden artillery batteries for counter-fire, and tracked troop trains. Armed scouts like the Sopwith Camel fought bitter dogfights for air superiority—turning sky and armour into essential partners for future victory.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Private Ernest Shephard Describes Trench Conditions (1915–1916)',
        type: 'text',
        quote:
          'Water stands above our ankles along the duckboards, and our greatcoats weigh twice their dry weight in sticky chalk mud. When the bombardment stops at dusk, rats bold as cats run across our boots searching for biscuit crumbs.',
        provenance: 'Adapted from British Western Front infantry diaries (Dorsetshire Regiment) serving on the Western Front, 1915–1916.',
        question_badge: 'Living Conditions',
        question: 'What does Source A reveal about daily hardship in Western Front trenches?',
        model_answer:
          'Source A reveals that everyday misery came from flooded trenches, heavy mud-soaked coats, and bold rats thriving among soldiers even when major battles were not taking place.',
        context:
          'Infantry rotated through front, support, and reserve positions, spending far more days fighting wet mud, lice, and fatigue than charging across no man’s land.',
        discussion_prompt:
          'Why do eyewitness trench diaries like Source A capture hardships that official army maps leave out?',
      },
      {
        letter: 'B',
        title: 'German Gas Attack Report at Second Ypres (22 April 1915)',
        type: 'text',
        quote:
          'At five in the afternoon a thick greenish-yellow cloud drifted lazily across no man’s land on a northern breeze. Men choked, tore at their throats, and fell gasping as lungs filled with fluid—yet our own infantry dared not advance fast without masks.',
        provenance: 'Adapted from contemporary medical and eyewitness reports of Germany’s first chlorine gas release at Ypres, 22 April 1915.',
        question_badge: 'Chemical Warfare',
        question: 'What limitation of poison gas as a breakthrough weapon is revealed in Source B?',
        model_answer:
          'While Source B shows chlorine gas caused panic and terrible suffocation, it depended on wind direction and slowed attacking troops who feared walking into their own drifting gas cloud.',
        context:
          'Within days Allied soldiers improvised urine-soaked pads before receiving proper respirators, preventing gas from breaking trench stalemate.',
        discussion_prompt:
          'Why did poison gas become one of the most feared weapons of the war despite causing far fewer deaths than artillery?',
      },
      {
        letter: 'C',
        title: 'British Vickers Machine-Gun Crew Wearing Anti-Gas Helmets (Somme, 1916)',
        type: 'image',
        image: '/images/aqa_conflict_ww1/l06_src_c_vickers_machine_gun_1916.jpg',
        image_alt: '1916 archival photograph of two British soldiers in cloth gas hoods operating a water-cooled Vickers machine gun in a trench',
        caption:
          'Two British machine-gunners wearing early cloth PH anti-gas helmets while firing a water-cooled Vickers gun near Ovillers, July 1916 (Public Domain).',
        provenance: 'Official British War Photograph (IWM Q 3995), taken during the Battle of the Somme, July 1916.',
        question_badge: 'AQA Source Utility',
        question: 'How is Source C useful to a historian studying weapons and defensive adaptations on the Western Front?',
        model_answer:
          'Source C is useful because it shows both the water-cooled Vickers machine gun (capable of 500–600 rounds per minute) and the cloth PH gas hoods issued rapidly after 1915 gas attacks—though as an official photograph taken behind quiet ground, it omits the chaos of live enemy shellfire.',
        context:
          'Issued to counter chlorine and phosgene gas, chemically treated cloth helmets saved thousands of lives before the Small Box Respirator arrived.',
        discussion_prompt:
          'Look closely at the crew’s visors and surroundings in Source C—why might an official 1916 photographer pose this crew safely away from live German fire?',
      },
      {
        letter: 'D',
        title: 'Captain Albert Ball on Air Reconnaissance & Dogfights (1916)',
        type: 'text',
        quote:
          'Our squadron flew three patrols over Arras today photographing new German wire belts and spotting two heavy howitzers hidden in an orchard. Our gunners silenced both before tea, though Archie anti-aircraft fire tore holes in my wings.',
        provenance: 'Adapted from Royal Flying Corps squadron logs and letters reflecting British air reconnaissance on the Western Front, 1916–1917.',
        question_badge: 'Aircraft Role',
        question: 'How does Source D show that aircraft changed land battles even before bombers grew large?',
        model_answer:
          'Source D shows that reconnaissance aircraft acted as the eyes of the army, photographing barbed wire and guiding heavy artillery accurately onto hidden enemy guns.',
        context:
          'By 1917, both sides fought fierce air battles because whoever controlled the sky denied the enemy artillery spotting and trench photography.',
        discussion_prompt:
          'Why were slow two-seater observation planes arguably more valuable to generals than glamorous fighter aces?',
      },
      {
        letter: 'E',
        title: 'Tank Commander Recalls First Tank Action at Flers (15 September 1916)',
        type: 'text',
        quote:
          'Inside the steel hull the heat topped 110 degrees, fumes choked us, and noise deafened every order. Half our tanks ditched in craters or snapped tracks—yet where mine crawled over German wire, panicked defenders threw up their hands.',
        provenance: 'Adapted from accounts of early Tank Corps crews fighting at Flers-Courcelette during the Battle of the Somme, September 1916.',
        question_badge: 'Technology Limits',
        question: 'What does Source E suggest were both the strengths and weaknesses of early tanks in 1916?',
        model_answer:
          'Source E shows early tanks terrified German defenders and crushed barbed wire, yet suffered severe mechanical breakdowns, stifling heat, and mud traps that limited their breakthrough impact until 1917–18.',
        context:
          'Out of 49 Mark I tanks sent forward on 15 September 1916, only a handful reached German trenches—yet they proved armoured warfare’s future.',
        discussion_prompt:
          'Why did British commanders keep investing in tanks despite so many breaking down at Flers in 1916?',
      },
    ],
    vocab: [
      { term: 'No man’s land', definition: 'The blasted, cratered strip of ground between opposing Allied and German front-line trenches.' },
      { term: 'Dugouts', definition: 'Underground shelters cut deep into trench walls to protect soldiers from heavy artillery bombardment.' },
      { term: 'Trench foot', definition: 'Painful swelling and rotting of feet caused by standing for days in freezing, waterlogged mud.' },
      { term: 'War of attrition', definition: 'A strategy aimed at wearing down enemy manpower, supplies, and morale faster than one’s own.' },
      { term: 'Creeping barrage', definition: 'Artillery tactic firing a moving curtain of shells just ahead of advancing infantry so defenders stay pinned down.' },
      { term: 'Poison gas', definition: 'Chemical weapons—chlorine, phosgene, and mustard gas—first deployed at Ypres in 1915.' },
      { term: 'Mark I tank', definition: 'Britain’s first armoured tracked vehicle, built to crush barbed wire and cross trenches from September 1916.' },
      { term: 'Aircraft reconnaissance', definition: 'Using biplanes to photograph enemy trench systems and direct artillery fire from the sky.' },
    ],
    vocab_cloze_text:
      'Armies faced each other across cratered [No man’s land], sheltering inside deep [Dugouts] while wet mud caused painful [Trench foot]. Because barbed wire and machine guns stalled attacks, commanders fought a [War of attrition]. New tools emerged—from [Poison gas] and the artillery [Creeping barrage] to the [Mark I tank] and [Aircraft reconnaissance].',
    do_now: [
      { stage: 1, question: 'How many weeks did Count Schlieffen assume Russia would need to mobilise?', answer: 'Six weeks', explanation: 'Germany gambled on knocking out France in six weeks first.' },
      { stage: 1, question: 'Why did the Schlieffen Plan send troops through Belgium instead of Alsace-Lorraine?', answer: 'To bypass heavy French border forts', explanation: 'Concrete French fortresses blocked a direct eastern assault.' },
      { stage: 2, question: 'Which Belgian fortress city delayed German forces for eleven days in August 1914?', answer: 'Liège', explanation: 'Belgian resistance and blown railways ruined Germany’s timetable.' },
      { stage: 2, question: 'Which German general weakened the Belgian right wing before 1914?', answer: 'Helmuth von Moltke', explanation: 'Moltke shifted divisions to Alsace-Lorraine and East Prussia.' },
      { stage: 3, question: 'Where did the British Expeditionary Force delay Germany with rapid rifle fire in August 1914?', answer: 'Mons', explanation: 'Outnumbered BEF riflemen slowed Germany’s flank at Mons.' },
      { stage: 3, question: 'How quickly did Russia mobilise armies into East Prussia, shocking Berlin?', answer: 'Within ten days', explanation: 'Russian speed forced Moltke to pull two corps from France.' },
      { stage: 4, question: 'Which September 1914 battle halted Germany’s advance outside Paris?', answer: 'The Battle of the Marne', explanation: 'French troops and the BEF exploited a 30-mile German gap.' },
      { stage: 4, question: 'Where did retreating German forces dig in after the Battle of the Marne?', answer: 'Above the River Aisne', explanation: 'Germans fortified high chalk ridges along the Aisne.' },
      { stage: 5, question: 'What were armies trying to capture during the autumn 1914 Race to the Sea?', answer: 'Channel ports like Calais and Boulogne', explanation: 'Outflanking attempts extended trenches all the way to the coast.' },
      { stage: 5, question: 'Which Indian Army soldier won a Victoria Cross holding the line near Ypres in October 1914?', answer: 'Sepoy Khudadad Khan', explanation: 'His 129th Baluchis machine-gun team helped hold the Ypres road.' },
    ],
    quiz: [
      { stage: 1, q: 'Why were front-line trenches dug in zig-zags rather than straight lines?', options: ['To limit shell blasts and stop raiders firing down a whole row', 'To store more bicycles', 'To confuse aircraft photographers', 'To drain seawater faster'], a: 'To limit shell blasts and stop raiders firing down a whole row', explanation: 'Zig-zag corners contained explosions and enemy fire.' },
      { stage: 1, q: 'What were the three main rows of a Western Front trench network called?', options: ['Front-line, support, and reserve trenches', 'Alpha, beta, and gamma trenches', 'North, south, and central ditches', 'Watch, sleep, and cook lines'], a: 'Front-line, support, and reserve trenches', explanation: 'Deep layered trenches stopped single breakthroughs.' },
      { stage: 1, q: 'What was the blasted strip of ground between opposing trenches called?', options: ['No man’s land', 'The Rhineland', 'The Somme basin', 'The Hindenburg Line'], a: 'No man’s land', explanation: 'Shell craters and wire separated the two front lines across no man’s land.' },
      { stage: 1, q: 'What underground rooms shielded defenders from heavy shellfire?', options: ['Dugouts', 'Bunkhouses', 'Lookout towers', 'Cellars'], a: 'Dugouts', explanation: 'Deep dugouts—often thirty feet down in German lines—sheltered troops.' },
      { stage: 2, q: 'What painful medical condition rotted soldiers’ feet in flooded trenches?', options: ['Trench foot', 'Spanish flu', 'Smallpox', 'Scurvy'], a: 'Trench foot', explanation: 'Standing in cold mud caused swollen, rotting trench foot.' },
      { stage: 2, q: 'Which pests thrived in uniform seams and spread trench fever?', options: ['Body lice', 'Mosquitoes', 'Wasps', 'Locusts'], a: 'Body lice', explanation: 'Lice spread high-fever illness alongside swarming trench rats.' },
      { stage: 2, q: 'Roughly how long did infantry typically spend in the front-line trench before rotating back?', options: ['Around four days', 'Six months straight', 'One hour', 'Two years'], a: 'Around four days', explanation: 'Units rotated between front, support, and reserve lines.' },
      { stage: 2, q: 'What psychological condition left thousands trembling or paralysed after heavy shelling?', options: ['Shell shock', 'Weltpolitik', 'Trench fever', 'Frostbite'], a: 'Shell shock', explanation: 'Nonstop artillery blasts caused severe trauma known as shell shock.' },
      { stage: 3, q: 'How many rounds per minute could a water-cooled Vickers machine gun fire?', options: ['500 to 600 rounds', '10 rounds', '50 rounds', '2,000 rounds'], a: '500 to 600 rounds', explanation: 'Rapid machine-gun fire decimated waves of attacking infantry.' },
      { stage: 3, q: 'How did belts of barbed wire help defending trench crews?', options: ['Slowed advancing soldiers into easy targets', 'Hid tanks from pilots', 'Stopped artillery shells', 'Kept rain out of trenches'], a: 'Slowed advancing soldiers into easy targets', explanation: 'Thick wire forced attackers to bunch up under enemy fire.' },
      { stage: 3, q: 'Why did attacking commanders lose touch with infantry once troops went "over the top"?', options: ['Shellfire snapped telephone wires and portable radios did not exist', 'Commanders refused to use maps', 'Carrier pigeons flew backwards', 'Trench walls blocked whistles'], a: 'Shellfire snapped telephone wires and portable radios did not exist', explanation: 'Broken wires left generals blind to front-line progress.' },
      { stage: 3, q: 'What strategy sought to grind down enemy manpower and supplies until collapse?', options: ['War of attrition', 'Schlieffen Plan', 'Blitzkrieg', 'Splendid Isolation'], a: 'War of attrition', explanation: 'Attrition aimed to bleed the enemy dry over months and years.' },
      { stage: 4, q: 'Which weapon caused over 60% of all battlefield casualties on the Western Front?', options: ['Heavy artillery', 'Bayonets', 'Cavalry sabres', 'Flame-throwers'], a: 'Heavy artillery', explanation: 'High-explosive and shrapnel artillery shells inflicted most wounds.' },
      { stage: 4, q: 'How did a "creeping barrage" improve infantry attacks by 1916–17?', options: ['Fired a moving curtain of shells just ahead of walking troops', 'Shelled only enemy ships', 'Stopped firing a week before attacks', 'Replaced rifles with gas'], a: 'Fired a moving curtain of shells just ahead of walking troops', explanation: 'Kept defenders pinned underground until attacking infantry reached their trench.' },
      { stage: 4, q: 'Where and when did Germany first release chlorine poison gas on the Western Front?', options: ['Ypres in April 1915', 'Verdun in February 1916', 'Mons in August 1914', 'Amiens in August 1918'], a: 'Ypres in April 1915', explanation: 'German troops released green chlorine gas clouds at Second Ypres.' },
      { stage: 4, q: 'Why did poison gas fail to win a decisive breakthrough?', options: ['Changing winds blew gas back and gas masks were issued', 'Gas shells could not explode', 'Soldiers ignored yellow clouds', 'Gas froze in summer'], a: 'Changing winds blew gas back and gas masks were issued', explanation: 'Unpredictable winds and respirators limited gas’s strategic shock.' },
      { stage: 5, q: 'When and where were armoured tanks first used in combat?', options: ['At the Somme in September 1916', 'At Mons in August 1914', 'At Gallipoli in 1915', 'At Jutland in 1916'], a: 'At the Somme in September 1916', explanation: 'Britain debuted Mark I tanks at Flers-Courcelette in September 1916.' },
      { stage: 5, q: 'What major problem crippled early Mark I tanks in 1916?', options: ['Moved at walking pace, overheated crews, and broke down in mud', 'They flew too high', 'They fired backwards', 'They ran on sails'], a: 'Moved at walking pace, overheated crews, and broke down in mud', explanation: 'Early tanks stalled frequently and overheated crews inside.' },
      { stage: 5, q: 'Which November 1917 battle proved massed tanks could smash miles through German lines?', options: ['Cambrai', 'Marne', 'Sarajevo', 'Kiel'], a: 'Cambrai', explanation: '476 tanks achieved a major initial breakthrough at Cambrai.' },
      { stage: 5, q: 'What vital job did reconnaissance aircraft perform above the Western Front?', options: ['Photographed trenches and spotted hidden enemy artillery', 'Carried entire divisions', 'Sank dreadnoughts', 'Cleared barbed wire'], a: 'Photographed trenches and spotted hidden enemy artillery', explanation: 'Aerial photography and artillery spotting transformed battlefield intelligence.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'C',
        question: 'Source C shows that soldiers faced new technological dangers on the Western Front. How do you know? Explain your answer using Source C and your contextual knowledge. [4 marks]',
        tier_l1: 'Source C shows two soldiers wearing gas masks while using a machine gun. This shows gas and machine guns made trench fighting dangerous.',
        tier_l2: 'Source C shows technological dangers because two British soldiers wear cloth PH anti-gas hoods while operating a water-cooled Vickers machine gun in a trench. From contextual knowledge, Germany introduced chlorine poison gas at Ypres in April 1915, forcing armies to issue respirators rapidly, while Vickers and Maxim machine guns firing 500–600 rounds a minute turned no man’s land into a deadly killing zone.',
        tier_l4:
          '<p>Source C clearly illustrates two deadly technological innovations that locked the Western Front into stalemate. The photograph depicts a two-man British crew wearing early cloth PH anti-gas helmets while firing a water-cooled Vickers machine gun from a frontline pit in July 1916. From contextual knowledge, Germany’s introduction of chlorine poison gas at Ypres in April 1915 (followed by phosgene and mustard gas) forced armies into a race for effective respirators, while machine guns firing up to 600 rounds per minute across barbed wire belts devastated infantry crossing no man’s land.</p>',
      },
      q2: {
        type: 'aqa_utility_12',
        marks: 12,
        sourceRefs: ['A', 'E'],
        question: 'Study Sources A and E. How useful are Sources A and E to a historian studying trench conditions and new weapons on the Western Front? Explain your answer using Sources A and E and your contextual knowledge. [12 marks]',
        tier_l1: 'Source A is useful because a soldier describes flooded mud and rats in the trenches. Source E is useful because a tank commander describes how hot and unreliable tanks were in 1916.',
        tier_l2: 'Source A is useful as a frontline infantry diary detailing waterlogged duckboards, mud-soaked coats, and bold rats—confirming daily hardship like trench foot and lice—though it reflects one quiet sector rather than major offensives. Source E is useful as a first-hand account of the September 1916 Flers tank debut, showing both crew heat/breakdowns and panic among German wire defenders, though early Mark I teething problems improved by Cambrai in 1917. Together they illuminate everyday endurance and technological trial-and-error.',
        tier_l4:
          '<p>Both Sources A and E provide valuable eyewitness testimony into distinct sides of Western Front warfare—everyday trench endurance and experimental armoured technology.</p><p>Source A is highly useful for understanding daily living conditions behind the headlines of major battles. Its content captures flooded duckboards, heavy mud-caked greatcoats, and bold rats thriving on rations—details directly corroborated by medical records of trench foot, body lice, and trench fever during four-day front-line rotations. Because it comes from an infantryman’s personal diary written in 1915–16, it lacks wartime propaganda polish and honestly records boredom and discomfort. However, focusing on routine mud omits the terror of heavy artillery (which caused over 60% of casualties) and chlorine gas attacks.</p><p>Source E is equally valuable for assessing early tank technology at its combat debut during the Battle of the Somme on 15 September 1916. Its content balances brutal mechanical limits—110-degree heat, choking fumes, and half the Mark I tanks ditching in shell holes—against genuine tactical shock when surviving tanks crushed barbed wire and forced German troops to surrender. Written by a Tank Corps participant, it reveals why generals persisted with armour until 476 tanks broke four miles at Cambrai in November 1917, though it covers only British experience and omits aircraft reconnaissance or creeping barrages.</p><p>Taken together, Sources A and E complement one another strongly: Source A explains the gruelling physical environment soldiers endured, while Source E shows how new weapons struggled before gradually unlocking stalemate.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"New weapons such as poison gas and tanks failed to break trench stalemate between 1914 and 1917." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree because poison gas was stopped by gas masks and early tanks broke down at the Somme. Also machine guns and barbed wire helped defenders hold trenches until 1917.',
        tier_l2: 'Between 1914 and 1917, new weapons like poison gas (from Ypres 1915) and early Mark I tanks (from the Somme 1916) largely failed to break stalemate because shifting winds and gas masks blunted chemical attacks, while tanks overheated and ditched in mud until Cambrai in late 1917. Moreover, defensive barbed wire, deep dugouts, and 600-rpm machine guns kept defenders far stronger than attackers. However, artillery creeping barrages and aircraft reconnaissance quietly transformed tactics ready for 1918. Overall, new weapons did not break stalemate before 1918, though they laid vital groundwork.',
        tier_l4:
          '<p>There is strong evidence that between 1914 and 1917, headline new weapons failed to break the trench stalemate across the Western Front. When Germany unleashed chlorine poison gas at Second Ypres in April 1915, followed later by phosgene and mustard gas, attackers caused terror and horrific lung injuries—yet shifting winds endangered their own troops, and rapid Allied deployment of cloth helmets and box respirators sharply curtailed fatalities. Similarly, when Britain debuted Mark I tanks at Flers-Courcelette in September 1916, most broke down in craters or cooked their crews in 110-degree heat. Even when 476 tanks smashed four miles at Cambrai in November 1917, infantry lacked numbers to hold the bulge.</p><p>Stalemate persisted primarily because defensive systems retained overwhelming superiority. Across no man’s land, thirty-yard belts of barbed wire trapped infantry under overlapping machine guns firing 500–600 rounds per minute. Defenders sheltered inside thirty-foot concrete dugouts linked to support and reserve trenches, while attackers lacked portable radios once shells severed telephone lines—trapping generals in a costly war of attrition.</p><p>Nevertheless, dismissing all technological innovation as failure ignores quieter tactical breakthroughs in artillery and aviation. Heavy artillery—responsible for over 60% of casualties—evolved from wasteful week-long bombardments into the precision creeping barrage of 1916–17, keeping defenders pinned underground until infantry arrived. Simultaneously, aircraft reconnaissance transformed battlefield mapping and artillery spotting, guiding guns onto hidden batteries long before 1918.</p><p>Crucially, weapons only break stalemate when combined together rather than thrown in piecemeal: isolated gas clouds or unreliable 1916 tanks could not beat layered trenches alone, whereas creeping barrages, air spotting, and massed tanks were steadily forging a new combined-arms doctrine.</p><p>Overall, the statement is largely convincing for 1914–17: poison gas and early tanks failed to restore mobile warfare during these years, yet developments in artillery, aviation, and armour by late 1917 created the exact toolkit that finally broke deadlock in 1918.</p>',
      },
    },
    four_corners: {
      prompt: 'Which weapon or system played the biggest role in keeping the Western Front locked in stalemate (1914–1917)?',
      corners: [
        { label: 'Machine Guns & Barbed Wire', summary: 'Mowed down infantry waves across no man’s land.' },
        { label: 'Three-Line Trench & Dugouts', summary: 'Protected reserves underground to seal any breach.' },
        { label: 'Broken Communications', summary: 'No radios meant generals fought blind once attacks began.' },
        { label: 'Limits of Early Gas & Tanks', summary: 'Gas masks and tank breakdowns stopped clean breakthroughs.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 7 (KT 2.3): Key Battles: Verdun, the Somme & Passchendaele (1916–17)
  // ==========================================================================
  {
    id: 'lesson_2_3',
    num: '07',
    ktNum: 2,
    prefix: 'KT 2.3',
    thematic_strand: 'Trench Stalemate & Western Front',
    title: 'KT 2.3: Key Battles on the Western Front: Verdun, the Somme & Passchendaele (1916–1917)',
    enquiry: 'Were the battles of Verdun, the Somme, and Passchendaele futile slaughter or vital attrition?',
    datesBadge: '1916–1917',
    topicLabel: 'Part 2 (KT2): The First World War: Stalemate, 1914–1917',
    specification_anchor:
      '2.3 Key Battles on the Western Front: The Battle of Verdun (1916): Falkenhayn’s attrition strategy and French defence under Pétain; The Battle of the Somme (1916): General Haig’s offensive, 1 July casualties, and tactical debates; The Battle of Passchendaele (Third Ypres, 1917): mud, human cost, and Haig’s strategic aims.',
    learning_objective:
      'Analyse the aims, events, human cost, and leadership debates of the Battle of Verdun (1916), Battle of the Somme (1916), and Passchendaele / Third Ypres (1917).',
    banner_image: '/images/aqa_conflict_ww1/l07_banner_somme_ginchy_1916.jpg',
    banner_caption:
      'British supporting troops advancing across shell-churned ground under fire at Ginchy during the Battle of the Somme, September 1916 (Public Domain).',
    bridges: ['Verdun Attrition', 'Somme 1 July', 'Haig Debate', 'Passchendaele Mud', 'Attrition Cost'],
    stages: [
      {
        stage: 1,
        date: 'Feb–Dec 1916',
        title: 'Battle of Verdun: "Bleed France White"',
        tag: '🏰 VERDUN 1916',
        actor: 'Erich von Falkenhayn & General Philippe Pétain',
        trigger: 'German Assault on Verdun (February 1916), testing Falkenhayn’s attrition gamble.',
        desc: 'Battle of Verdun (1916) • Falkenhayn • Pétain • Voie Sacrée • 700,000 casualties',
        connective: 'Drained both French and German armies equally and forced Britain to strike early at the Somme.',
        question: 'Why did Germany attack Verdun in February 1916, and how did France hold out?',
        level_4:
          'German commander Falkenhayn attacked historic Verdun to "bleed France white", yet General Pétain’s rotating supply line along the Sacred Way held out at a combined cost of over 700,000 casualties.',
        image: '/images/aqa_conflict_ww1/l07_b1_verdun_fort_douaumont_1916.jpg',
        image_alt: 'Douaumont Ossuary and thousands of white crosses at the Verdun battlefield memorial in France',
        caption:
          'Douaumont Ossuary and graves at Verdun, honouring over 300,000 French and German soldiers killed during the ten-month 1916 attrition battle (CC BY 2.0).',
        vss_mode: 'photo',
        vss_stat: '1916 • 700,000+ Total Casualties',
        vss_html:
          'At the <strong>Battle of Verdun (1916)</strong>, <strong>Falkenhayn</strong> tried to bleed France white, yet <strong>Pétain</strong> held firm.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> In February <strong>1916</strong>, German commander Erich von <strong>Falkenhayn</strong> launched the <strong>Battle of Verdun</strong> with a chilling attrition strategy: to "bleed France white". Verdun was an ancient French fortress ring surrounded by German guns on three sides. Falkenhayn knew French pride would force France to pour every reserve regiment into a meat-grinder.',
          '<span class="para-ref">[1.2]</span> General Philippe <strong>Pétain</strong> rallied French defenders with the cry "They shall not pass!" By trucking food, shells, and rotating troops day and night along one narrow mud road—the "Sacred Way"—Pétain kept Verdun alive for ten brutal months. Falkenhayn’s plan misfired: Germany suffered roughly 337,000 casualties alongside 377,000 French, gaining barely any ground.',
        ],
      },
      {
        stage: 2,
        date: '1 Jul 1916',
        title: 'Battle of the Somme: First Day Disaster',
        tag: '💥 SOMME 1 JULY',
        actor: 'General Sir Douglas Haig & British Volunteer Armies',
        trigger: '1 July 1916 Assault, suffering 57,470 British casualties in a single day.',
        desc: 'Battle of the Somme (1916) • General Haig • 1 July casualties • uncut barbed wire',
        connective: 'Exposed deadly flaws in British artillery planning and inexperienced volunteer tactics.',
        question: 'Why did the British army suffer 57,470 casualties on 1 July 1916 at the Somme?',
        level_4:
          'General Haig’s week-long barrage failed to cut thick German wire or crush deep chalk dugouts, leaving heavily laden British volunteers easy targets for German machine guns on 1 July 1916.',
        image: '/images/aqa_conflict_ww1/l07_b2_somme_hawthorn_ridge_1916.jpg',
        image_alt: '1 July 1916 photograph of the huge Hawthorn Ridge underground mine explosion at Beaumont Hamel on the first morning of the Somme',
        caption:
          'Detonation of the Hawthorn Ridge mine at 7:20 a.m. on 1 July 1916, ten minutes before British troops went over the top at the Somme (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1 July 1916 • 57,470 Casualties',
        vss_html:
          'On <strong>1 July 1916</strong> at the <strong>Battle of the Somme</strong>, uncut wire and deep German dugouts inflicted 57,470 British casualties.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> To relieve desperate French defenders at Verdun and try to break German lines, British commander <strong>General Haig</strong> launched the <strong>Battle of the Somme</strong> on <strong>1 July</strong> 1916. For seven days, 1.5 million British shells pounded German trenches. Haig confidently expected Kitchener’s enthusiastic civilian volunteers—including local "Pals Battalions"—to walk across no man’s land unopposed.',
          '<span class="para-ref">[2.2]</span> Tragically, a third of the shells were duds, failing to cut thick barbed wire or smash German dugouts forty feet below chalk. When artillery lifted at 7:30 a.m., German machine-gunners climbed up and mowed down walking waves weighed down by 66-pound packs. Britain suffered 57,470 casualties—including 19,240 dead—on that single bloodiest day.',
        ],
      },
      {
        stage: 3,
        date: 'Jul–Nov 1916',
        title: 'Debates Over Haig & the Somme Campaign',
        tag: '⚖️ HAIG DEBATE',
        actor: 'General Haig, British & Dominion Troops',
        trigger: 'Somme Attrition Debate, weighing 420,000 British losses against German exhaustion.',
        desc: 'tactical debates • creeping barrage • German army bled • Lions led by Donkeys',
        connective: 'Left historians bitterly divided over whether Haig was a callous butcher or a learning commander.',
        question: 'Why do historians disagree over General Haig’s leadership at the Somme?',
        level_4:
          'Critics argue Haig wasted 420,000 British casualties for seven miles of mud using rigid tactics, while defenders argue the Somme saved Verdun, taught creeping-barrage tactics, and shattered Germany’s veteran army.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Historical Debate: Sir Douglas Haig',
          title: 'Was General Haig a "Donkey" or a Learning Commander?',
          default_index: 0,
          caption: 'Compare the two rival historical judgements on Haig’s Somme and Passchendaele offensives.',
          steps: [
            {
              tab_label: '1. The Critics ("Butcher")',
              date: 'Human Cost',
              badge: 'Rigid Tactics',
              color: '#b91c1c',
              title: 'Wasteful Frontal Assaults & Delayed Halts',
              prose: 'Critics stress 420,000 British casualties at the Somme and 245,000 at Passchendaele for tiny strips of mud, accusing Haig of clinging to cavalry dreams and ignoring warning mud reports.',
              so_what: 'Inspired the famous post-war charge of "Lions led by Donkeys".',
            },
            {
              tab_label: '2. The Defenders ("Learning Curve")',
              date: 'Attrition Reality',
              badge: 'Saved Verdun',
              color: '#047857',
              title: 'Bled Germany Dry & Mastered New Tactics',
              prose: 'Defenders note Haig had to attack early to save France at Verdun, bled Germany’s finest veteran regiments (around 465,000 German casualties), and adopted creeping barrages, air spotting, and tanks.',
              so_what: 'Argues Britain could not beat Germany’s army in France without grinding attrition first.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: 'CRITICS OF HAIG',
          rightHeader: 'DEFENDERS OF HAIG',
          leftItems: [
            { title: '420k British Losses', sub: 'Only 7 miles gained at Somme' },
            { title: 'Slow to Stop', sub: 'Kept pushing through mud' },
          ],
          rightItems: [
            { title: 'Saved Verdun', sub: 'Pulled German guns off France' },
            { title: 'Tactical Learning', sub: 'Adopted tanks & creeping barrage' },
          ],
        },
        vss_stat: 'Jul–Nov 1916 • 7 Miles, 1m+ Total Losses',
        vss_html:
          'Historians debate whether <strong>Haig’s</strong> Somme offensive wasted lives or saved Verdun and learned winning <strong>tactical</strong> lessons.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Fighting at the Somme dragged into November snow, sparking fierce <strong>tactical debates</strong> ever since. Critics condemn Haig as inflexible, noting Britain lost 420,000 casualties—and France 200,000—for seven miles of churned mud, while whole northern British towns mourned wiped-out Pals Battalions.',
          '<span class="para-ref">[3.2]</span> Defenders reply that Haig had no easy options. Britain’s attack saved France from collapse at Verdun and cost Germany roughly 465,000 veteran casualties. It also forced Haig’s commanders to adapt, introducing creeping barrages, light machine guns, and Mark I tanks by September 1916.',
        ],
      },
      {
        stage: 4,
        date: 'Jul–Nov 1917',
        title: 'Passchendaele (Third Ypres): Drowning in Mud',
        tag: '🌧️ PASSCHENDAELE 1917',
        actor: 'Haig, British, Canadian & ANZAC Troops',
        trigger: 'Third Ypres Offensive (July–November 1917), drowning battlefields in summer storms.',
        desc: 'Battle of Passchendaele • Third Ypres (1917) • mud • U-boat ports • human cost',
        connective: 'Became the lasting symbol of trench misery while straining German reserves.',
        question: 'Why did Passchendaele (1917) become notorious for its mud and human cost?',
        level_4:
          'Haig attacked at Third Ypres to capture Belgian U-boat ports and relieve a mutinous French army, yet heavy bombardment smashed drainage canals under record rain, turning Passchendaele into lethal mud.',
        image: '/images/aqa_conflict_ww1/l07_b4_flooded_trench_ypres_1917.jpg',
        image_alt: '1917 official photograph of a British soldier standing knee-deep in a flooded Ypres front-line trench',
        caption:
          'A British soldier standing in a flooded Ypres front-line trench in 1917, illustrating the waterlogged mud that swallowed men and pack mules at Passchendaele (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'gauge',
          percent: 86,
          statText: '245,000',
          gaugeLabel: 'ALLIED LOSSES',
          ringColor: '#b45309',
          fromTitle: 'HAIG’S STRATEGIC AIMS',
          fromSub: 'Seize Belgian U-boat ports & shield mutinous France',
          toTitle: 'REALITY IN FLANDERS',
          toSub: 'Shattered drainage + rain = 5 miles for 245k casualties',
        },
        vss_stat: '1917 • 5 Miles in Flanders Mud',
        vss_html:
          'At <strong>Passchendaele (Third Ypres, 1917)</strong>, heavy shelling wrecked drainage in pouring rain, turning Haig’s strategic aims into terrible <strong>mud</strong> and human cost.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> In July 1917, Haig launched the <strong>Battle of Passchendaele</strong> (<strong>Third Ypres, 1917</strong>) with urgent strategic aims. German U-boats were starving Britain from Belgian ports at Ostend and Zeebrugge, while French soldiers had mutinied after bloody spring defeats—leaving Britain to carry the Western Front.',
          '<span class="para-ref">[4.2]</span> Tragically, four million preliminary British shells shattered Flanders’ delicate underground drainage pipes just as the wettest August in decades struck. Battlefield ground dissolved into liquid <strong>mud</strong> where tanks sank, rifles jammed, and wounded soldiers slipped off narrow wooden duckboards to drown. By November, Canadians captured ruined Passchendaele village after five miles gained at a horrific <strong>human cost</strong> of 245,000 Allied and 220,000 German casualties.',
        ],
      },
      {
        stage: 5,
        date: '1916–1917',
        title: 'Imperial & Global Contributions on the Western Front',
        tag: '🌍 EMPIRE AT THE FRONT',
        actor: 'ANZAC, Canadian, Indian & Caribbean Soldiers',
        trigger: 'Commonwealth & Colonial Mobilisation, sustaining British lines through attrition.',
        desc: 'British West Indies Regiment • Canadians at Vimy & Passchendaele • ANZACs • global sacrifice',
        connective: 'Proved Britain fought not alone, but through millions across its worldwide empire.',
        question: 'What role did colonial and dominion troops play on the Western Front?',
        level_4:
          'Canadian troops stormed Vimy Ridge and Passchendaele, ANZAC and South African divisions fought at the Somme, and British West Indies Regiment soldiers carried shells under fire.',
        image: '/images/aqa_conflict_ww1/l07_b5_bwir_somme_1916.jpg',
        image_alt: '1916 official photograph of soldiers of the British West Indies Regiment stacked in camp during the Battle of the Somme',
        caption:
          'Soldiers of the British West Indies Regiment (BWIR) encamped on the Somme in 1916, where they hauled heavy shells up to frontline batteries (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'THE EMPIRE BEHIND THE WESTERN FRONT',
          steps: [
            { label: 'Dominion Corps', sub1: 'Canadians took Vimy', sub2: '& Passchendaele' },
            { label: 'ANZAC & Africa', sub1: 'Fought at Somme,', sub2: 'Delville Wood & Ypres' },
            { label: 'BWIR & Labour', sub1: 'Hauled shells &', sub2: 'dug trenches under fire' },
          ],
        },
        vss_stat: '1916–17 • Global Forces in France',
        vss_html:
          'Dominion, Caribbean, Indian, and African troops shared the burden of Verdun, the Somme, and Passchendaele.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Neither Britain nor France fought Western Front attrition alone. Canadian divisions stunned defenders by storming Vimy Ridge in April 1917 and finally capturing Passchendaele’s ruins in November. Australian, New Zealand, and South African units suffered devastating losses across Pozières, Delville Wood, and Ypres mud.',
          '<span class="para-ref">[5.2]</span> Colonial regiments were equally vital behind and beside the guns. Soldiers of the British West Indies Regiment (BWIR) hauled tons of heavy shells along exposed Somme tracks under shellfire, while over 140,000 Chinese Labour Corps workers repaired railways and trenches. By winter 1917, both alliances looked exhausted—yet attrition had quietly hollowed out Germany’s manpower.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'German Commander Erich von Falkenhayn Explains Verdun (Christmas 1915)',
        type: 'text',
        quote:
          'Behind the French section of the Western Front lie objectives for whose retention France’s General Staff will be compelled to throw in every man they have. If they do so, the forces of France will bleed to death—since there can be no question of voluntary retreat.',
        provenance: 'Adapted from General Erich von Falkenhayn’s memorandum to Kaiser Wilhelm II proposing the Verdun offensive, December 1915.',
        question_badge: 'Attrition Strategy',
        question: 'What does Source A reveal about Germany’s real aim at the Battle of Verdun in 1916?',
        model_answer:
          'Source A reveals that Falkenhayn did not expect a swift breakthrough at Verdun; instead, he deliberately chose a proud French fortress so France would sacrifice its entire army defending it.',
        context:
          'Falkenhayn’s gamble nearly worked early on, yet French defence under General Pétain inflicted almost equal German losses—ending Falkenhayn’s career in August 1916.',
        discussion_prompt:
          'Why did a strategy meant to "bleed France white" end up bleeding Germany nearly as badly?',
      },
      {
        letter: 'B',
        title: '18-Pounder Field Gun Mired in Mud at Langemarck, Third Ypres (16 October 1917)',
        type: 'image',
        image: '/images/aqa_conflict_ww1/l07_src_b_passchendaele_chateau_wood_1917.jpg',
        image_alt: '16 October 1917 Imperial War Museum photograph of twenty British gunners struggling to haul an 18-pounder field gun out of deep Passchendaele mud beside broken duckboards',
        caption:
          'British artillerymen straining to haul an 18-pounder field gun across shattered duckboards and deep mud near Langemarck during Passchendaele, October 1917 (Public Domain).',
        provenance: 'Official British War Photograph (IWM Q 6087) taken at Langemarck during Third Ypres, 16 October 1917.',
        question_badge: 'AQA Visual Source Utility',
        question: 'How is Source B useful to a historian studying why the Passchendaele offensive stalled in 1917?',
        model_answer:
          'Source B is useful because it shows dozens of soldiers struggling just to drag one light 18-pounder gun through knee-deep mud past splintered duckboards, proving how impossible it was to bring artillery forward to support advancing infantry at Third Ypres.',
        context:
          'Taken during October 1917—nearly three months into Passchendaele—heavy shellfire and relentless rain had destroyed Flanders’ drainage system completely.',
        discussion_prompt:
          'Seeing Source B from October 1917, why do critics accuse Haig of continuing Third Ypres too long into the autumn mud?',
      },
      {
        letter: 'C',
        title: 'Private George Coppard Describes 1 July 1916 on the Somme',
        type: 'text',
        quote:
          'At 7:30 a.m. our battalions climbed out laden like pack-mules with picks, shovels, bombs, and two days’ rations. Our barrage had left great hedges of German wire untouched. Within minutes machine guns swept our lines like scythes cutting corn.',
        provenance: 'Adapted from frontline testimonies of British infantrymen attacking on the morning of 1 July 1916 at the Somme.',
        question_badge: '1 July Failures',
        question: 'What tactical mistakes helped cause the 57,470 British casualties shown in Source C?',
        model_answer:
          'Source C highlights two fatal errors on 1 July 1916: British artillery failed to cut German barbed wire, and soldiers overloaded with heavy tools walked slowly across no man’s land into waiting machine guns.',
        context:
          'Over 19,240 British soldiers were killed on 1 July 1916, though units that crept close behind a moving barrage in the south made better progress.',
        discussion_prompt:
          'Did all British sectors fail equally on 1 July 1916, or did artillery and creeping tactics make a difference in the south?',
      },
      {
        letter: 'D',
        title: 'Sir Edwin Lutyens’s Thiepval Memorial to the Missing of the Somme',
        type: 'image',
        image: '/images/aqa_conflict_ww1/l07_src_d_thiepval_somme.jpg',
        image_alt: 'Monumental brick and stone arches of the Thiepval Memorial overlooking Somme battlefield graves in northern France',
        caption:
          'The Thiepval Memorial to the Missing of the Somme, bearing the carved names of over 72,000 British and South African soldiers with no known grave (CC BY-SA 4.0).',
        provenance: 'Architectural war memorial designed by Sir Edwin Lutyens in Picardy, France, commemorating the Somme missing (1915–1918).',
        question_badge: 'Human Cost & Memory',
        question: 'What does Source D show about the lasting human impact of the Battle of the Somme?',
        model_answer:
          'Source D bears over 72,000 names of British and Commonwealth soldiers who vanished in Somme mud with no known grave, revealing the vast human loss that turned the Somme into a lasting symbol of tragedy.',
        context:
          'Because artillery shells obliterated bodies across churned chalk fields, tens of thousands of families never had an individual grave to visit.',
        discussion_prompt:
          'Why did memorials like Thiepval shape how later generations judged General Haig far more harshly than wartime newspapers did?',
      },
      {
        letter: 'E',
        title: 'General Sir Douglas Haig Defends Passchendaele in His Final Despatch (1919)',
        type: 'text',
        quote:
          'Had our offensive in Flanders halted in August, Germany could have thrown all her strength against the exhausted French army or crushed Italy. Even in terrible mud, our relentless pressure wore down German divisions until their 1918 collapse.',
        provenance: 'Adapted from Field Marshal Sir Douglas Haig’s Final Despatch, published in 1919.',
        question_badge: 'Reliability & Justification',
        question: 'How useful is Source E for understanding Haig’s strategic aims at Passchendaele?',
        model_answer:
          'Source E is useful because Haig explains the wider Allied crisis—shielding a mutinous French army in 1917 and wearing down German reserves—though written in 1919 it naturally defends his own reputation against critics of the 245,000 Allied casualties.',
        context:
          'Modern historians agree French morale was fragile after the failed Nivelle Offensive of April 1917, even while questioning Haig’s refusal to halt Passchendaele once October mud set in.',
        discussion_prompt:
          'Compare Source B (the mud photograph) with Source E (Haig’s defence): which carries more weight when judging Third Ypres?',
      },
    ],
    vocab: [
      { term: 'Battle of Verdun', definition: 'Ten-month 1916 attrition battle where Germany’s Falkenhayn aimed to "bleed France white", costing 700,000+ casualties.' },
      { term: 'Falkenhayn', definition: 'German Chief of Staff Erich von Falkenhayn, architect of the 1916 attrition strategy at Verdun.' },
      { term: 'Pétain', definition: 'French General Philippe Pétain, who organised Verdun’s supply lifeline along the Sacred Way and held the fortress.' },
      { term: 'Battle of the Somme', definition: 'July–November 1916 Anglo-French offensive; 57,470 British casualties on 1 July alone, later introducing tanks.' },
      { term: 'General Haig', definition: 'British Commander-in-Chief Sir Douglas Haig, central figure in debates over the Somme and Passchendaele.' },
      { term: 'Pals Battalions', definition: 'British volunteer units formed of friends, neighbours, and workmates from the same town who suffered together on 1 July 1916.' },
      { term: 'Passchendaele', definition: 'Third Battle of Ypres (July–November 1917), notorious for shattered drainage, deep Flanders mud, and 245,000 Allied losses.' },
      { term: 'British West Indies Regiment', definition: 'Caribbean volunteer regiment whose soldiers hauled shells and dug fortifications under fire at the Somme and across the front.' },
    ],
    vocab_cloze_text:
      'In February 1916, German commander [Falkenhayn] launched the [Battle of Verdun], yet General [Pétain] held the fortress. To relieve France, [General Haig] opened the [Battle of the Somme] on 1 July, devastating volunteer [Pals Battalions] alongside supporting troops like the [British West Indies Regiment]. A year later, [Passchendaele] drowned in Flanders mud.',
    do_now: [
      { stage: 1, question: 'Why were Western Front front-line trenches built in zig-zags?', answer: 'To contain shell blasts and enemy fire', explanation: 'Corners stopped explosions sweeping down a straight trench.' },
      { stage: 1, question: 'What were the deep underground shelters protecting soldiers from shells called?', answer: 'Dugouts', explanation: 'German concrete dugouts often reached thirty feet underground.' },
      { stage: 2, question: 'What painful condition rotted soldiers’ feet in waterlogged mud?', answer: 'Trench foot', explanation: 'Standing in cold mud caused severe swelling and infection.' },
      { stage: 2, question: 'What psychological trauma was triggered by nonstop artillery bombardment?', answer: 'Shell shock', explanation: 'Thousands suffered trembling, nightmares, and paralysis.' },
      { stage: 3, question: 'How many rounds per minute could a Vickers machine gun fire?', answer: '500 to 600 rounds', explanation: 'Rapid fire swept no man’s land behind thick barbed wire.' },
      { stage: 3, question: 'What kind of warfare tried to grind down enemy manpower faster than one’s own?', answer: 'War of attrition', explanation: 'Attrition replaced mobile encirclement from late 1914.' },
      { stage: 4, question: 'Which weapon caused over 60% of all Western Front casualties?', answer: 'Heavy artillery', explanation: 'Shellfire caused more wounds and deaths than rifles or gas.' },
      { stage: 4, question: 'What moving artillery curtain walked just ahead of advancing infantry?', answer: 'Creeping barrage', explanation: 'Pinned defenders down until attacking infantry reached the trench.' },
      { stage: 5, question: 'Where did Britain debut Mark I tanks in September 1916?', answer: 'Flers-Courcelette on the Somme', explanation: 'Early tanks scared defenders though many broke down in mud.' },
      { stage: 5, question: 'What vital service did biplanes provide to artillery crews?', answer: 'Aerial photography and gun spotting', explanation: 'Aircraft reconnaissance located hidden enemy batteries.' },
    ],
    quiz: [
      { stage: 1, q: 'In which month and year did Germany launch the Battle of Verdun?', options: ['February 1916', 'July 1916', 'August 1914', 'July 1917'], a: 'February 1916', explanation: 'Verdun began in February 1916 and lasted ten months.' },
      { stage: 1, q: 'What chilling goal did German commander Falkenhayn set at Verdun?', options: ['To "bleed France white"', 'To capture Calais in a week', 'To invade Britain', 'To seize Swiss railways'], a: 'To "bleed France white"', explanation: 'Falkenhayn targeted a proud French fortress to exhaust France’s army.' },
      { stage: 1, q: 'Which French general organised Verdun’s defence along the "Sacred Way" road?', options: ['General Philippe Pétain', 'Marshal Ferdinand Foch', 'Georges Clemenceau', 'General Kluck'], a: 'General Philippe Pétain', explanation: 'Pétain rotated troops and trucks constantly to hold Verdun.' },
      { stage: 1, q: 'Roughly how many French and German casualties did Verdun cost?', options: ['337,000 German alongside 377,000 French casualties', 'Around 50,000 casualties', 'Under 100,000 casualties', 'Over 5 million casualties'], a: '337,000 German alongside 377,000 French casualties', explanation: 'Around 377,000 French and 337,000 German casualties fell at Verdun.' },
      { stage: 2, q: 'How many British casualties fell on the single opening day of the Somme (1 July 1916)?', options: ['57,470 casualties', '5,000 casualties', '245,000 casualties', '12,000 casualties'], a: '57,470 casualties', explanation: '1 July 1916 brought 57,470 British casualties, including 19,240 dead.' },
      { stage: 2, q: 'Why did Britain’s seven-day bombardment fail to clear German defences before 1 July?', options: ['Many shells were duds and failed to cut wire or smash deep dugouts', 'Guns fired backwards', 'Germany had evacuated the Somme', 'Heavy rain put shells out'], a: 'Many shells were duds and failed to cut wire or smash deep dugouts', explanation: 'Uncut barbed wire and forty-foot chalk dugouts left defenders intact.' },
      { stage: 2, q: 'What were the local British volunteer units raised from the same towns called?', options: ['Pals Battalions', 'Stormtroopers', 'Red Guards', 'ANZACs'], a: 'Pals Battalions', explanation: 'Friends and workmates fought and suffered side by side in Pals Battalions.' },
      { stage: 2, q: 'How heavy was the equipment pack carried by British infantry walking across no man’s land on 1 July?', options: ['Around 66 pounds', 'Around 5 pounds', 'Around 200 pounds', 'Nothing at all'], a: 'Around 66 pounds', explanation: 'Heavy 66-pound packs slowed troops to a walk under machine-gun fire.' },
      { stage: 3, q: 'How far did Allied troops advance during five months at the Somme?', options: ['Roughly seven miles', 'Sixty miles', 'To the Rhine River', 'Five hundred yards'], a: 'Roughly seven miles', explanation: 'Britain lost 420,000 casualties for about seven miles of mud.' },
      { stage: 3, q: 'How do defenders of General Haig argue the Somme helped win the war?', options: ['Saved France at Verdun and introduced creeping barrages and tanks', 'Captured Berlin in November 1916', 'Had zero British casualties', 'Forced Russia to re-enter the war'], a: 'Saved France at Verdun and introduced creeping barrages and tanks', explanation: 'The Somme inflicted ~465,000 German casualties and forced tactical learning.' },
      { stage: 3, q: 'Which tactical improvements did British armies adopt during the Somme campaign?', options: ['Creeping barrages, light machine guns, and Mark I tanks', 'Cavalry charges with lances', 'Hot-air balloons only', 'Wooden shields'], a: 'Creeping barrages, light machine guns, and Mark I tanks', explanation: 'Combined tactics steadily improved between July and November 1916.' },
      { stage: 3, q: 'Why do critics condemn General Haig’s leadership at the Somme?', options: ['Britain lost 420,000 casualties for seven miles of mud', 'He refused to attack at all', 'He retreated across the Channel', 'He surrendered to Falkenhayn'], a: 'Britain lost 420,000 casualties for seven miles of mud', explanation: 'Critics point to 420,000 British losses for seven miles of ground.' },
      { stage: 4, q: 'By what official name is the 1917 Battle of Passchendaele also known?', options: ['Third Battle of Ypres', 'Battle of the Marne', 'Battle of Amiens', 'Battle of Jutland'], a: 'Third Battle of Ypres', explanation: 'Passchendaele was the Third Battle of Ypres (July–November 1917).' },
      { stage: 4, q: 'What Belgian coastal targets did Haig hope to capture at Third Ypres?', options: ['German U-boat ports at Ostend and Zeebrugge', 'Brussels train stations', 'Luxembourg iron mines', 'Dutch canals'], a: 'German U-boat ports at Ostend and Zeebrugge', explanation: 'German submarines operating from Belgian ports threatened Britain.’' },
      { stage: 4, q: 'Why did the Passchendaele battlefield turn into lethal liquid mud in August 1917?', options: ['Four million shells shattered drainage pipes during heavy rain', 'A dam broke in France', 'Tanks dug deep canals', 'Sea tides flooded Paris'], a: 'Four million shells shattered drainage pipes during heavy rain', explanation: 'Destroyed drainage combined with torrential rain flooded the clay plain.' },
      { stage: 4, q: 'Which Dominion soldiers finally captured the ruined village of Passchendaele in November 1917?', options: ['Canadian troops', 'American marines', 'Italian cavalry', 'Russian guards'], a: 'Canadian troops', explanation: 'Canadian Corps captured Passchendaele ridge in November 1917.' },
      { stage: 5, q: 'Which famous ridge did Canadian divisions storm in April 1917?', options: ['Vimy Ridge', 'Hawthorn Ridge', 'Gallipoli Heights', 'Kiel Canal'], a: 'Vimy Ridge', explanation: 'Canadian troops captured Vimy Ridge using careful preparation and creeping barrages.' },
      { stage: 5, q: 'What crucial battlefield job did soldiers of the British West Indies Regiment perform at the Somme?', options: ['Hauled tons of heavy shells along exposed Somme tracks', 'Flew Sopwith Camels', 'Commanded U-boats', 'Signed the Armistice'], a: 'Hauled tons of heavy shells along exposed Somme tracks', explanation: 'BWIR soldiers kept artillery supplied under heavy shellfire.' },
      { stage: 5, q: 'How many Chinese Labour Corps workers supported Allied logistics behind the lines?', options: ['Over 140,000', 'Around 500', 'Ten million', 'Five thousand'], a: 'Over 140,000', explanation: 'Chinese Labour Corps crews repaired railways, roads, and trenches.' },
      { stage: 5, q: 'What hidden effect did 1916–17 attrition battles have on Germany by winter 1917?', options: ['Quietly hollowed out Germany’s manpower', 'Doubled German food rations', 'Gave Germany naval victory', 'Ended the British blockade'], a: 'Quietly hollowed out Germany’s manpower', explanation: 'Germany could not replace fallen veteran soldiers as easily as the Allies.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'B',
        question: 'Source B shows that conditions made fighting extremely difficult at Passchendaele in 1917. How do you know? Explain your answer using Source B and your contextual knowledge. [4 marks]',
        tier_l1: 'Source B shows lots of soldiers trying to pull a cannon out of thick mud. This shows mud stopped weapons moving at Passchendaele.',
        tier_l2: 'Source B shows extreme difficulty because twenty British artillerymen are straining together to haul one light 18-pounder field gun out of deep, churned mud past splintered duckboards at Langemarck in October 1917. From contextual knowledge, four million preliminary shells destroyed Flanders’ underground drainage pipes just as torrential August rain fell during Third Ypres, swallowing tanks, mules, and wounded men.',
        tier_l4:
          '<p>Source B clearly illustrates how catastrophic battlefield conditions stalled the Battle of Passchendaele (Third Ypres) in autumn 1917. The October 1917 photograph shows roughly twenty British gunners straining to drag a single light 18-pounder field gun out of churned liquid mud alongside shattered wooden duckboards at Langemarck. From contextual knowledge, Haig’s preliminary four-million-shell bombardment destroyed Flanders’ delicate underground drainage system right before the wettest August in decades—stalling artillery support, sinking tanks, and turning a five-mile advance into 245,000 Allied casualties.</p>',
      },
      q3: {
        type: 'aqa_account_8',
        marks: 8,
        question: 'Write an account of how the Battles of Verdun and the Somme became costly struggles of attrition in 1916. [8 marks]',
        tier_l1: 'In 1916 Germany attacked Verdun to bleed France white, and Britain attacked the Somme to help France. Huge numbers of soldiers died on 1 July and over the whole year for almost no land.',
        tier_l2: 'First, in February 1916 German commander Falkenhayn attacked Verdun to "bleed France white", yet General Pétain held out via the Sacred Way, turning Verdun into a ten-month deadlock costing over 700,000 combined casualties. Second, to relieve Verdun, General Haig launched the Somme on 1 July 1916, where uncut barbed wire and deep German dugouts inflicted 57,470 British casualties on Day 1. Finally, five months of grinding attacks gained only seven miles while costing over a million total casualties across both armies.',
        tier_l4:
          '<p>In 1916, both alliances fought two colossal battles designed explicitly around industrial attrition rather than rapid movement. First, in February 1916 German commander Erich von Falkenhayn launched the Battle of Verdun to "bleed France white"—targeting a historic fortress city he knew French pride could never abandon. Yet French General Philippe Pétain rotated fresh troops and shells along the narrow Sacred Way road, turning Verdun into a ten-month stalemate that cost roughly 377,000 French and 337,000 German casualties for negligible ground.</p><p>Second, Verdun’s agony forced Britain’s General Sir Douglas Haig to open the Battle of the Somme early on 1 July 1916 to pull German guns away from France. Because Britain’s seven-day barrage contained many dud shells, thick barbed wire stayed uncut and German machine-gunners survived inside forty-foot chalk dugouts—inflicting 57,470 British casualties (19,240 dead) on the first morning alone.</p><p>Finally, fighting at the Somme ground on until November snows, turning into pure attrition: Britain lost 420,000 casualties and France 200,000 for seven miles of mud, while inflicting 465,000 irreplaceable losses on veteran German regiments and forcing the British army to adopt creeping barrages and early tanks.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"General Haig was a poor commander whose tactics caused needless slaughter at the Somme and Passchendaele." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree partly because 57,470 British men were hit on 1 July 1916 and thousands drowned in mud at Passchendaele. However, Haig had to help France and learned to use tanks and creeping barrages.',
        tier_l2: 'There are strong reasons to criticise General Haig: on 1 July 1916 at the Somme, his belief that a week-long barrage had destroyed German wire led to 57,470 casualties, and in 1917 at Passchendaele he continued attacking through flooded Flanders mud for 245,000 Allied losses. On the other hand, Haig had to attack at the Somme to save France at Verdun, and at Third Ypres to shield a mutinous French army and threaten German U-boat ports—while learning to use creeping barrages, air spotting, and tanks. Overall, Haig made costly mistakes in timing and persistence, yet operated under grim strategic constraints.',
        tier_l4:
          '<p>Critics have powerful grounds to condemn General Sir Douglas Haig’s leadership at both the Somme (1916) and Passchendaele (1917). On 1 July 1916, Haig placed fatal faith in a seven-day artillery barrage whose dud shells left barbed wire uncut and forty-foot German dugouts intact, sending heavily laden Pals Battalions walking into machine-gun fire for 57,470 Day-1 casualties. Worse still, critics point to Haig’s stubborn refusal to stop either battle once breakthroughs failed: Britain bled 420,000 casualties at the Somme for seven miles, and at Third Ypres (Passchendaele) Haig kept pushing through liquid mud after four million shells destroyed Flanders drainage, costing 245,000 Allied losses for five miles.</p><p>Nevertheless, condemning Haig simply as a callous "donkey" ignores the harsh Allied strategic crises shaping his orders. In 1916, France was bleeding at Verdun under Falkenhayn’s attrition offensive; Haig attacked early at the Somme largely to save Britain’s chief ally. Likewise, in summer 1917 French regiments had mutinied after spring disasters while German U-boats operating from Belgian ports threatened Britain with starvation—giving Haig urgent reasons to strike in Flanders.</p><p>Furthermore, modern military historians highlight a clear "learning curve" under Haig’s command. After 1 July, British forces pioneered precision creeping barrages, light machine guns, aerial artillery spotting, and Mark I tanks at Flers in September 1916—laying the tactical groundwork for Canadian success at Vimy Ridge, Cambrai’s tank breakthrough, and the victorious 1918 Hundred Days. Meanwhile, Somme and Ypres attrition inflicted roughly 685,000 German casualties that depleted Germany’s finest troops.</p><p>Even so, strategic necessity does not excuse ignoring October mud reports in 1917 or over-optimistic Day-1 orders in 1916.</p><p>Overall, Haig was neither an incompetent butcher nor a faultless genius: his tactical over-optimism and reluctance to halt stalled offensives caused tragic, avoidable casualties, yet his steady attrition and tactical reforms helped exhaust Germany’s army by 1918.</p>',
      },
    },
    four_corners: {
      prompt: 'How should historians best judge General Sir Douglas Haig (1916–1917)?',
      corners: [
        { label: 'Severe Critic ("Butcher")', summary: '1 July 1916 and Passchendaele mud caused needless slaughter.' },
        { label: 'Strategic Realist', summary: 'Had to attack to save Verdun (1916) and mutinous France (1917).' },
        { label: 'Learning Commander', summary: 'Adopted creeping barrages, air spotting, and tanks ready for 1918.' },
        { label: 'Trapped by Technology', summary: 'Any commander faced defensive machine-gun deadlock.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 8 (KT 2.4): The Wider War: Gallipoli, Other Fronts & War at Sea
  // ==========================================================================
  {
    id: 'lesson_2_4',
    num: '08',
    ktNum: 2,
    prefix: 'KT 2.4',
    thematic_strand: 'Wider Global War & War at Sea',
    title: 'KT 2.4: The Wider War: Gallipoli (1915), Other Fronts & the War at Sea (1914–1917)',
    enquiry: 'Why did Britain fail at Gallipoli in 1915, and why did the War at Sea prove decisive?',
    datesBadge: '1914–1917',
    topicLabel: 'Part 2 (KT2): The First World War: Stalemate, 1914–1917',
    specification_anchor:
      '2.4 The Wider War: The Gallipoli Campaign (1915): aims, ANZAC landings, Turkish resistance under Mustafa Kemal, and withdrawal; The war on other fronts (Eastern Front, Middle East, Africa) and the global struggle for supplies; The War at Sea: the British naval blockade, Battle of Jutland (1916), German U-boat campaign, Lusitania (1915), unrestricted submarine warfare, and convoys.',
    learning_objective:
      'Explain the aims and failure of the 1915 Gallipoli Campaign, fighting on the Eastern Front, Middle East, and Africa, and how Jutland, the British blockade, U-boats, and convoys shaped the War at Sea.',
    banner_image: '/images/aqa_conflict_ww1/l08_banner_anzac_cove_1915.jpg',
    banner_caption:
      'Australian and New Zealand (ANZAC) troops landing along the steep rocky cliffs of ANZAC Cove, Gallipoli, on 25 April 1915 (Public Domain).',
    bridges: ['Gallipoli 1915', 'Eastern & Global', 'Jutland & Blockade', 'U-Boats & Lusitania', 'Convoy Victory'],
    stages: [
      {
        stage: 1,
        date: '1915',
        title: 'The Gallipoli Campaign: Aims, ANZACs & Mustafa Kemal',
        tag: '⛵ GALLIPOLI 1915',
        actor: 'Winston Churchill, ANZACs & Mustafa Kemal',
        trigger: 'Gallipoli Landings (April 1915), attempting to knock out Ottoman Turkey.',
        desc: 'Gallipoli Campaign (1915) • ANZAC landings • Turkish resistance • Mustafa Kemal • withdrawal',
        connective: 'Ended in Allied withdrawal after 250,000 Allied casualties without aiding Russia.',
        question: 'Why did the 1915 Gallipoli Campaign fail to knock Turkey out of the war?',
        level_4:
          'Early naval mines alerted Ottoman forces to fortify Gallipoli’s cliffs, where Turkish resistance led by Mustafa Kemal pinned ANZAC, British, and French landings on narrow beaches until Allied withdrawal in January 1916.',
        image: '/images/aqa_conflict_ww1/ki_mustafa_kemal.jpg',
        image_alt: '1915 archival photograph of Ottoman commander Mustafa Kemal observing trenches at Gallipoli',
        caption:
          'Ottoman commander Mustafa Kemal in the Gallipoli trenches in 1915, whose swift leadership halted the ANZAC landings (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1915 • 250,000 Allied Casualties',
        vss_html:
          'At the <strong>Gallipoli Campaign (1915)</strong>, fierce <strong>Turkish resistance</strong> under <strong>Mustafa Kemal</strong> pinned <strong>ANZAC</strong> landings until Allied <strong>withdrawal</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> To break Western Front deadlock, Winston Churchill backed the <strong>Gallipoli Campaign (1915)</strong>. Warships would force the Dardanelles, take Constantinople, knock out Turkey, and open a sea supply lane to Russia. When mines sank ships in March 1915, fleets retreated—giving Turkish troops weeks to fortify cliffs.',
          '<span class="para-ref">[1.2]</span> On 25 April 1915, British, French, Indian, and <strong>ANZAC</strong> (Australian and New Zealand) troops made landings on narrow beaches. Steep cliffs and fierce <strong>Turkish resistance</strong> led by <strong>Mustafa Kemal</strong> pinned them down. Heat, dysentery, and trench deadlock forced complete Allied <strong>withdrawal</strong> by January 1916 after 250,000 casualties.',
        ],
      },
      {
        stage: 2,
        date: '1914–1917',
        title: 'The Eastern Front, Middle East & Africa',
        tag: '🌍 OTHER FRONTS',
        actor: 'Russian, German, Ottoman & African Forces',
        trigger: 'Global Multi-Front Struggle, draining Central Power troops far beyond France.',
        desc: 'Eastern Front • Middle East • Africa • global struggle for supplies',
        connective: 'Tied down millions of German and Austrian troops until Russia collapsed in 1917.',
        question: 'How did the Eastern Front, Middle East, and Africa shape the wider war?',
        level_4:
          'Mobile battles on the Eastern Front tied down huge German forces despite Russian defeats, while Middle East Arab revolts and African campaigns drained Central Power empires and colonial supplies.',
        image: '/images/aqa_conflict_ww1/l08_b2_eastern_front_tannenberg_1914.jpg',
        image_alt: '1914 archival photograph of Russian troops marching along a street on the Eastern Front',
        caption:
          'Russian infantry marching on the Eastern Front in 1914; vast distances kept eastern warfare mobile while tying down over a million German troops (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'THE WIDER GLOBAL WAR (1914–17)',
          steps: [
            { label: 'Eastern Front', sub1: 'Tannenberg loss, yet', sub2: 'tied German armies' },
            { label: 'Middle East', sub1: 'Arab Revolt &', sub2: 'Jerusalem taken' },
            { label: 'Africa', sub1: 'Porters & colonial', sub2: 'troops fought' },
          ],
        },
        vss_stat: '3 Wider Theatres • Global Supplies',
        vss_html:
          'Fighting across the <strong>Eastern Front</strong>, <strong>Middle East</strong>, and <strong>Africa</strong> turned the conflict into a global struggle for manpower and supplies.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Beyond France, the <strong>Eastern Front</strong> stayed vast and mobile. Germany crushed Russian armies at Tannenberg in August 1914. Yet Russia’s huge manpower and 1916 Brusilov Offensive tied down over a million German and Austrian troops until 1917. Italy’s 1915 entry also opened brutal Alpine mountain fighting.',
          '<span class="para-ref">[2.2]</span> Elsewhere, the war became a global struggle for oil, ports, and supplies. In the <strong>Middle East</strong>, British, Indian, and ANZAC troops alongside T. E. Lawrence and Arab rebels pushed back Ottoman forces, capturing Baghdad and Jerusalem in 1917. In <strong>Africa</strong>, Allied colonial troops seized German colonies while over a million African porters hauled supplies through deadly malaria.',
        ],
      },
      {
        stage: 3,
        date: '1914–1916',
        title: 'The British Naval Blockade & Battle of Jutland',
        tag: '⚓ JUTLAND & BLOCKADE',
        actor: 'Royal Navy Grand Fleet & German High Seas Fleet',
        trigger: 'North Sea Blockade & Battle of Jutland (May–June 1916).',
        desc: 'War at Sea • British naval blockade • Battle of Jutland (1916) • German fleet bottled up',
        connective: 'Left Britain in unbroken control of world oceans while slow starvation hit Germany.',
        question: 'Why were Britain’s blockade and the Battle of Jutland (1916) so decisive?',
        level_4:
          'Although Britain lost more ships at the 1916 Battle of Jutland, Germany’s High Seas Fleet retreated to port and never sailed again, leaving Britain’s naval blockade free to starve Germany.',
        image: '/images/aqa_conflict_ww1/l08_b4_battle_of_jutland_1916.jpg',
        image_alt: 'Contemporary oil painting of Royal Navy destroyer HMS Maenad dodging shell splashes during the Battle of Jutland, 1916',
        caption:
          'HMS Maenad steaming under shellfire at the Battle of Jutland (31 May–1 June 1916); Germany’s surface fleet never risked a major battle again (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1916 • Blockade Unbroken',
        vss_html:
          'After the <strong>Battle of Jutland (1916)</strong>, Germany’s surface fleet stayed in port, keeping the <strong>British naval blockade</strong> tight.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> In the <strong>War at Sea</strong>, dreadnoughts barely fought—yet sea power decided survival. From August 1914, Britain imposed a suffocating <strong>British naval blockade</strong> across the North Sea, blocking imports of food, nitrates for shells, oil, and rubber into Germany. Shortages hit German civilians hard by 1916.',
          '<span class="para-ref">[3.2]</span> To break the stranglehold, Germany’s High Seas Fleet sailed out for the war’s only giant battleship clash: the <strong>Battle of Jutland (1916)</strong>. German gunners sank fourteen British ships—including three battlecruisers—against eleven German losses. Yet Admiral Jellicoe’s Grand Fleet twice forced Germany to retreat. Never risking its capital ships again, Germany’s fleet stayed rusting in port while Britain’s blockade tightened.',
        ],
      },
      {
        stage: 4,
        date: '1915–1917',
        title: 'German U-Boats, the Lusitania & Unrestricted Warfare',
        tag: '🚢 U-BOAT WARFARE',
        actor: 'German U-Boats & Atlantic Merchant Shipping',
        trigger: 'Sinking of Lusitania (May 1915) & Unrestricted Submarine Warfare (Feb 1917).',
        desc: 'German U-boat campaign • Lusitania (1915) • unrestricted submarine warfare • 1917 food panic',
        connective: 'Nearly starved Britain in spring 1917 while driving the USA toward war.',
        question: 'Why did Germany’s U-boat campaign both threaten Britain and risk American entry?',
        level_4:
          'German U-boats torpedoed merchant ships including the Lusitania (1915), then resumed unrestricted submarine warfare in February 1917—nearly exhausting British food stocks while provoking the USA.',
        image: '/images/aqa_conflict_ww1/l08_b5_lusitania_warning_1915.jpg',
        image_alt: '1915 New York newspaper clipping printing the Cunard Lusitania sailing advertisement beside the Imperial German Embassy warning notice',
        caption:
          'The 1915 Imperial German Embassy warning printed alongside the Cunard sailing notice for RMS Lusitania before a U-boat sank her off Ireland (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'THE U-BOAT STARVATION GAMBLE',
          steps: [
            { label: 'May 1915', sub1: 'Lusitania sunk;', sub2: '1,198 drowned' },
            { label: 'Feb 1917', sub1: 'Unrestricted', sub2: 'U-boat war resumed' },
            { label: 'Spring 1917', sub1: 'Britain down to', sub2: '6 weeks of grain' },
          ],
        },
        vss_stat: '1915 & 1917 • 6 Weeks of British Food Left',
        vss_html:
          'The <strong>German U-boat campaign</strong> sank the <strong>Lusitania (1915)</strong> and returned to <strong>unrestricted submarine warfare</strong> in 1917.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Bottled up on the surface, Germany turned to the <strong>German U-boat campaign</strong>—using submarines to sink merchant ships feeding Britain. In May 1915, a U-boat torpedoed the British passenger liner <strong>Lusitania (1915)</strong> off Ireland, drowning 1,198 civilians including 128 Americans. Outrage forced Germany to pause sinking neutral ships without warning.',
          '<span class="para-ref">[4.2]</span> Desperate by February 1917, German leaders gambled on <strong>unrestricted submarine warfare</strong>—sinking every ship near Britain without warning to starve London out in months before America could react. In April alone, U-boats sank 860,000 tons of Allied shipping, leaving Britain with barely six weeks of wheat.',
        ],
      },
      {
        stage: 5,
        date: '1917',
        title: 'How the Convoy System Defeated U-Boats',
        tag: '🛡️ CONVOY VICTORY',
        actor: 'David Lloyd George, Royal Navy & US Destroyers',
        trigger: 'Allied Convoy System (May 1917), slashing Atlantic shipping losses.',
        desc: 'convoys • depth charges • sonar/hydrophones • German gamble fails',
        connective: 'Saved Britain from starvation and carried American armies safely to France.',
        question: 'How did Allied convoys defeat Germany’s 1917 U-boat blockade?',
        level_4:
          'Grouping merchant ships into armed convoys escorted by destroyers, aircraft, and depth charges cut U-boat sinkings dramatically and allowed US troops to cross the Atlantic safely.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'War at Sea Turning Point (1917)',
          title: 'How Convoys Turned the Tide Against German U-Boats',
          default_index: 0,
          caption: 'Step through why unescorted ships failed and why armed convoys solved the U-boat threat.',
          steps: [
            {
              tab_label: '1. Solo Ships (Easy Prey)',
              date: 'Feb–Apr 1917',
              badge: 'Crisis',
              color: '#b91c1c',
              title: 'Lone Freighters Were Picked Off One by One',
              prose: 'Admiral Jellicoe feared grouping ships would offer U-boats bigger targets. Meanwhile, lone merchant ships crossing regular shipping lanes lost 1 in 4 vessels leaving Britain.',
              so_what: 'Brought Britain perilously close to starvation in April 1917.',
            },
            {
              tab_label: '2. Armed Convoys (Victory)',
              date: 'May–Dec 1917',
              badge: 'Solution',
              color: '#047857',
              title: 'Escorted Convoys Slashed Losses Under 1%',
              prose: 'Prime Minister Lloyd George ordered merchant vessels to sail in protected convoys guarded by British and US destroyers carrying depth charges and listening hydrophones.',
              so_what: 'U-boats lost lone targets; Atlantic losses plunged while two million US soldiers crossed safely.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: 'FEBRUARY–APRIL 1917',
          rightHeader: 'MAY–DECEMBER 1917',
          leftItems: [
            { title: 'Unescorted Ships', sub: '860k tons sunk in April' },
            { title: '6 Weeks of Food', sub: 'Britain near panic' },
          ],
          rightItems: [
            { title: 'Armed Convoys', sub: 'Destroyers & depth charges' },
            { title: 'Losses Under 1%', sub: 'US troops crossed safely' },
          ],
        },
        vss_stat: '1917 • Losses Cut Under 1%',
        vss_html:
          'Protected <strong>convoys</strong> with destroyers and depth charges broke Germany’s U-boat blockade while Britain’s blockade starved Germany.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Saving Britain required bold action. Prime Minister David Lloyd George overruled cautious admirals and introduced protected <strong>convoys</strong> in May 1917. Instead of crossing the Atlantic alone as easy prey, thirty or forty merchant ships sailed together surrounded by fast British and newly arrived American destroyers armed with underwater depth charges.',
          '<span class="para-ref">[5.2]</span> Convoys transformed the ocean overnight. Because U-boats could not spot widely spaced convoys in an empty ocean—and risked depth-charge destruction whenever they surfaced—merchant losses plunged below 1%. Germany’s U-boat gamble had failed completely: Britain stayed fed, US troops poured across safely, and Britain’s own North Sea blockade slowly starved Germany’s home front.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'ANZAC Corporal Recalls the Gallipoli Landing (25 April 1915)',
        type: 'text',
        quote:
          'Our boats grounded beneath sheer scrub cliffs spitting Turkish machine-gun fire. Men scrambled upward through thorny ravines without maps or water while shells burst above the cove. Every ridge ahead was already held by Turkish defenders.',
        provenance: 'Adapted from Australian Imperial Force (ANZAC) diary accounts of the 25 April 1915 landing at Gallipoli.',
        question_badge: 'Gallipoli Failure',
        question: 'What does Source A show about why the ANZAC landing at Gallipoli failed to break through?',
        model_answer:
          'Source A reveals that steep rocky cliffs, lack of accurate maps, water shortages, and well-prepared Turkish defenders waiting above the beaches pinned ANZAC troops on narrow ridges.',
        context:
          'Alerted by failed British naval minesweeping in March 1915, Ottoman commanders led by Mustafa Kemal rushed reinforcements to hold the high ground above ANZAC Cove.',
        discussion_prompt:
          'Why did launching naval attacks in March 1915 before landing soldiers in April doom the Gallipoli campaign?',
      },
      {
        letter: 'B',
        title: 'Indian Expeditionary Force Machine-Gun Crew in Flanders (1914–1915)',
        type: 'image',
        image: '/images/aqa_conflict_ww1/l08_src_b_indian_mg_crew.jpg',
        image_alt: 'Archival 1914–15 photograph of Indian Army soldiers manning a machine gun on the Western Front',
        caption:
          'Indian Expeditionary Force machine-gun crew in action in Flanders, 1914–15—one of over 1.3 million Indian soldiers who served across Europe, Gallipoli, the Middle East, and East Africa (Public Domain).',
        provenance: 'Official British War Photograph (Public Domain / Crown Copyright Expired).',
        question_badge: 'Global War Scope',
        question: 'How does Source B challenge the idea that the First World War was solely a European conflict?',
        model_answer:
          'Source B shows Indian Army soldiers fighting alongside Britain on the Western Front; altogether over a million Indian troops fought across France, Gallipoli, the Middle East, and Africa, turning imperial manpower into a decisive Allied strength.',
        context:
          'Empire soldiers fought not only on the Somme and at Gallipoli, but bore the main burden of campaigns in Mesopotamia (Iraq), Palestine, and East Africa.',
        discussion_prompt:
          'Why do historians studying the "wider war" look at both other geographical fronts and global imperial troops?',
      },
      {
        letter: 'C',
        title: 'Mustafa Kemal’s Order to His Turkish Regiment at Gallipoli (25 April 1915)',
        type: 'text',
        quote:
          'I do not order you to attack; I order you to die! In the time which passes until we die, other troops and commanders can come forward and take our places to hold the heights.',
        provenance: 'Order issued by Lieutenant-Colonel Mustafa Kemal to the 57th Ottoman Infantry Regiment at Chunuk Bair, Gallipoli, 25 April 1915.',
        question_badge: 'Ottoman Leadership',
        question: 'How does Source C help explain why Allied forces failed to advance inland at Gallipoli?',
        model_answer:
          'Source C shows Mustafa Kemal’s fierce determination to sacrifice his regiment to buy time on the high ridges, ensuring Turkish reinforcements blocked ANZAC forces from seizing the peninsula.',
        context:
          'British planners underestimated Ottoman soldiers and leadership, assuming Turkey would collapse quickly once Allied troops landed.',
        discussion_prompt:
          'What does Source C reveal about Ottoman motivation at Gallipoli—fighting on their own soil near Constantinople—compared with Allied invaders?',
      },
      {
        letter: 'D',
        title: 'Illustration of a German U-Boat Periscope Stalking Ships (WWI Era)',
        type: 'image',
        image: '/images/aqa_conflict_ww1/l08_src_d_uboat_convoy_1917.jpg',
        image_alt: 'First World War cutaway illustration showing a German U-boat commander peering through a periscope beneath surface warships',
        caption:
          'First World War cutaway illustration showing a German U-boat commander observing enemy shipping through a periscope (Public Domain).',
        provenance: 'Contemporary First World War archival illustration showing German submarine warfare.',
        question_badge: 'AQA Visual Source Utility',
        question: 'How is Source D useful to a historian studying Germany’s U-boat campaign during the War at Sea?',
        model_answer:
          'Source D is useful because it illustrates how stealthy underwater periscopes let small German U-boats ambush merchant ships silently despite Britain’s superior surface Grand Fleet, though as an artist’s cutaway diagram it simplifies the danger U-boats later faced from convoy destroyers and depth charges.',
        context:
          'Unable to defeat the Royal Navy at Jutland in 1916, Germany relied on submarines to cut off Britain’s imported grain and munitions.',
        discussion_prompt:
          'Why was a submarine commander’s difficulty spotting ships in a vast ocean made even harder once Britain adopted convoys in May 1917?',
      },
      {
        letter: 'E',
        title: 'US Secretary of State Condemns the Sinking of the Lusitania (May 1915)',
        type: 'text',
        quote:
          'Over one thousand innocent civilians, including more than a hundred American citizens, were drowned without warning by a German submarine. No nation may lawfully torpedo unarmed passenger vessels on the open seas.',
        provenance: 'Adapted from the official United States diplomatic protest note to Berlin after the sinking of RMS Lusitania, May 1915.',
        question_badge: 'Diplomatic Consequences',
        question: 'Why did the sinking of the Lusitania in May 1915 create a long-term danger for Germany?',
        model_answer:
          'Source E shows the drowning of 128 Americans turned US public opinion sharply against Germany, warning Berlin that unrestricted U-boat attacks risked pulling the USA into the war.',
        context:
          'Although Britain’s Lusitania carried hidden ammunition alongside passengers, Germany’s return to unrestricted submarine warfare in February 1917 fulfilled the exact warning in Source E.',
        discussion_prompt:
          'If German leaders knew unrestricted U-boat warfare might bring America into the war, why did they still gamble on it in February 1917?',
      },
    ],
    vocab: [
      { term: 'Gallipoli Campaign', definition: 'Failed 1915 Allied naval and amphibious expedition to knock Ottoman Turkey out of the war and open sea supply to Russia.' },
      { term: 'ANZAC', definition: 'Australian and New Zealand Army Corps troops who fought bravely on the steep beaches of Gallipoli from 25 April 1915.' },
      { term: 'Mustafa Kemal', definition: 'Able Ottoman commander whose swift leadership at Gallipoli halted Allied landings on the high ridges.' },
      { term: 'British naval blockade', definition: 'Royal Navy control of the North Sea from 1914, cutting off German food, oil, and raw-material imports.' },
      { term: 'Battle of Jutland', definition: 'The only major 1916 battleship clash; Britain lost more ships yet kept Germany’s High Seas Fleet bottled up in port.' },
      { term: 'Lusitania', definition: 'British passenger liner torpedoed by a German U-boat in May 1915, killing 1,198 civilians including 128 Americans.' },
      { term: 'Unrestricted submarine warfare', definition: 'Germany’s 1917 U-boat policy of sinking every ship sailing near Britain without warning.' },
      { term: 'Convoys', definition: 'Grouping merchant cargo ships together under armed destroyer and depth-charge escort to defeat U-boats from May 1917.' },
    ],
    vocab_cloze_text:
      'In 1915, the [Gallipoli Campaign] failed when [ANZAC] landings stalled against [Mustafa Kemal] and Ottoman troops. At sea, the [Battle of Jutland] left the [British naval blockade] intact. In reply, U-boats sank the [Lusitania] and launched [Unrestricted submarine warfare] in 1917—until Allied [Convoys] saved Britain’s food lifeline.',
    do_now: [
      { stage: 1, question: 'Why did German General Falkenhayn attack Verdun in February 1916?', answer: 'To bleed France white', explanation: 'Falkenhayn targeted Verdun knowing French pride would defend it at all costs.' },
      { stage: 1, question: 'Which French general held Verdun via the Sacred Way supply road?', answer: 'General Philippe Pétain', explanation: 'Pétain rotated troops and shells constantly for ten months.' },
      { stage: 2, question: 'How many British casualties fell on 1 July 1916 at the Somme?', answer: '57,470 casualties', explanation: 'Uncut wire and deep German dugouts caused Britain’s worst day.' },
      { stage: 2, question: 'Who commanded British forces at both the Somme and Passchendaele?', answer: 'General Sir Douglas Haig', explanation: 'Haig remains the centre of fierce historical debate.' },
      { stage: 3, question: 'How far did Allied troops advance during five months at the Somme?', answer: 'Roughly seven miles', explanation: 'Britain lost 420,000 casualties for around seven miles.' },
      { stage: 3, question: 'What tactical lessons did British armies develop during 1916?', answer: 'Creeping barrages and tanks', explanation: 'Artillery timing and early Mark I tanks appeared by autumn 1916.' },
      { stage: 4, question: 'What official name was given to the 1917 Battle of Passchendaele?', answer: 'Third Battle of Ypres', explanation: 'Third Ypres dissolved into mud after heavy shells broke drainage.' },
      { stage: 4, question: 'Which Dominion troops captured Passchendaele village in November 1917?', answer: 'Canadian troops', explanation: 'Canadians finally took the ruined ridge at vast cost.' },
      { stage: 5, question: 'Which Caribbean regiment hauled heavy shells under fire at the Somme?', answer: 'British West Indies Regiment', explanation: 'Imperial soldiers kept Allied batteries supplied across the front.' },
      { stage: 5, question: 'How many Chinese Labour Corps workers helped maintain Allied railways and trenches?', answer: 'Over 140,000', explanation: 'Colonial and Chinese labour freed British troops for the line.' },
    ],
    quiz: [
      { stage: 1, q: 'Why did Winston Churchill back the 1915 Gallipoli Campaign?', options: ['To knock out Turkey and open a sea supply route to Russia', 'To capture Berlin by boat', 'To defend Belgium', 'To invade Egypt'], a: 'To knock out Turkey and open a sea supply route to Russia', explanation: 'Controlling the Dardanelles aimed to reach Constantinople and aid Russia.' },
      { stage: 1, q: 'Why had Ottoman forces strengthened Gallipoli’s cliffs before troops landed in April 1915?', options: ['Fleets hit mines in March 1915 and gave Turkish troops weeks to dig in', 'Germany gave away British maps', 'Churchill announced the landing date in newspapers', 'ANZAC ships anchored for three months'], a: 'Fleets hit mines in March 1915 and gave Turkish troops weeks to dig in', explanation: 'Mines sank Allied warships in March, warning Turkey to fortify the hills.' },
      { stage: 1, q: 'Which Turkish commander rallied Ottoman defenders to pin down ANZAC troops?', options: ['Mustafa Kemal', 'Enver Pasha', 'Franz Joseph', 'Falkenhayn'], a: 'Mustafa Kemal', explanation: 'Mustafa Kemal’s leadership stopped Allied breakthroughs on key ridges.' },
      { stage: 1, q: 'How did the Gallipoli Campaign finally end in January 1916?', options: ['Complete Allied withdrawal after 250,000 casualties', 'Allied capture of Constantinople', 'Turkey surrendered immediately', 'Russia landed at ANZAC Cove'], a: 'Complete Allied withdrawal after 250,000 casualties', explanation: 'Deadlock, heat, and dysentery forced Allied evacuation.' },
      { stage: 2, q: 'How did warfare on the Eastern Front differ from the Western Front?', options: ['Stayed vast and mobile', 'Had no artillery or rifles', 'Used only submarines', 'Lasted only two weeks'], a: 'Stayed vast and mobile', explanation: 'Huge eastern plains saw sweeping advances and retreats.' },
      { stage: 2, q: 'Which 1916 Russian attack briefly shook Austria-Hungary while tying down German troops?', options: ['The Brusilov Offensive', 'The Schlieffen Plan', 'Operation Michael', 'The Somme'], a: 'The Brusilov Offensive', explanation: 'Brusilov’s 1916 offensive pulled German divisions away from Verdun.' },
      { stage: 2, q: 'Which two major Middle Eastern cities did Allied and Arab forces capture in 1917?', options: ['Baghdad and Jerusalem', 'Tehran and Ankara', 'Cairo and Beirut', 'Mecca and Medina'], a: 'Baghdad and Jerusalem', explanation: 'Allied drives with Arab rebels pushed Ottoman forces back.' },
      { stage: 2, q: 'What tragic toll did the African campaigns inflict on local communities?', options: ['Over a million African porters hauled supplies through deadly disease', 'African cities were spared completely', 'Only naval ships fought in Africa', 'Germany conquered South Africa'], a: 'Over a million African porters hauled supplies through deadly disease', explanation: 'Colonial campaigns conscripted vast numbers of African carriers.' },
      { stage: 3, q: 'What vital goods did Britain’s North Sea naval blockade cut off from Germany?', options: ['Food, nitrates for shells, oil, and rubber', 'Coal and iron mines inside Berlin', 'Wooden ships from Austria', 'Swiss watches'], a: 'Food, nitrates for shells, oil, and rubber', explanation: 'Cut off from world trade, Germany suffered growing shortages.' },
      { stage: 3, q: 'In which year was the Battle of Jutland—the war’s only big battleship clash—fought?', options: ['1916', '1914', '1917', '1918'], a: '1916', explanation: 'Jutland took place on 31 May–1 June 1916.' },
      { stage: 3, q: 'Why can Britain claim strategic victory at Jutland despite losing 14 ships to Germany’s 11?', options: ['Germany’s High Seas Fleet retreated and never risked battle again', 'Britain captured Berlin by sea', 'All German U-boats surrendered', 'Germany lost all 17 dreadnoughts'], a: 'Germany’s High Seas Fleet retreated and never risked battle again', explanation: 'Britain’s blockade stayed unbroken for the rest of the war.' },
      { stage: 3, q: 'What happened to Germany’s giant High Seas Fleet battleships after Jutland?', options: ['Germany’s fleet stayed rusting in port', 'They sailed to New York', 'They captured Calais', 'They invaded Gallipoli'], a: 'Germany’s fleet stayed rusting in port', explanation: 'Idle crews later mutinied at Kiel in 1918.' },
      { stage: 4, q: 'Which British passenger liner did a German U-boat sink off Ireland in May 1915?', options: ['RMS Lusitania', 'HMS Dreadnought', 'HMS Lion', 'Titanic'], a: 'RMS Lusitania', explanation: 'The Lusitania’s sinking killed 1,198 civilians including 128 Americans.' },
      { stage: 4, q: 'Why did Germany briefly halt sinking neutral ships without warning after May 1915?', options: ['Outrage forced Germany to pause sinking neutral ships', 'U-boats ran out of torpedoes', 'Britain ended its blockade', 'Russia surrendered in 1915'], a: 'Outrage forced Germany to pause sinking neutral ships', explanation: 'American fury forced Berlin to pause unrestricted attacks until 1917.' },
      { stage: 4, q: 'When did Germany resume unrestricted submarine warfare?', options: ['February 1917', 'May 1915', 'August 1914', 'November 1918'], a: 'February 1917', explanation: 'German leaders gambled in February 1917 to starve Britain quickly.' },
      { stage: 4, q: 'How close did U-boats push Britain to starvation in April 1917?', options: ['Down to barely six weeks of wheat supplies', 'Down to five years of food', 'Zero impact on food', 'Britain had surplus exports'], a: 'Down to barely six weeks of wheat supplies', explanation: '860,000 tons of shipping sunk in April caused urgent food panic.' },
      { stage: 5, q: 'Who overruled cautious admirals to introduce protected merchant convoys in May 1917?', options: ['Prime Minister David Lloyd George', 'Admiral Tirpitz', 'General Haig', 'Kaiser Wilhelm II'], a: 'Prime Minister David Lloyd George', explanation: 'Lloyd George pushed through the convoy system.' },
      { stage: 5, q: 'How did the Allied convoy system work?', options: ['Grouped 30–40 merchant ships with armed destroyer escorts', 'Used unarmed passenger ferries', 'Sent ships one by one at night', 'Moved cargo only by air'], a: 'Grouped 30–40 merchant ships with armed destroyer escorts', explanation: 'Destroyers carrying depth charges hunted any attacking U-boat.' },
      { stage: 5, q: 'What happened to Allied merchant shipping losses once convoys took effect?', options: ['Losses plunged below 1%', 'Losses doubled to 50%', 'U-boats sank every convoy', 'Convoys stopped US troops crossing'], a: 'Losses plunged below 1%', explanation: 'Convoys broke Germany’s U-boat blockade cleanly.' },
      { stage: 5, q: 'What critical Allied strength crossed the Atlantic safely under convoy escort in 1917–18?', options: ['Two million US troops crossed safely', 'Russian battleships', 'Ottoman oil tankers', 'Austrian railways'], a: 'Two million US troops crossed safely', explanation: 'Safe Atlantic convoys transformed Allied strength in France.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'D',
        question: 'Source D shows why German U-boats were a serious threat to Britain at sea. How do you know? Explain your answer using Source D and your contextual knowledge. [4 marks]',
        tier_l1: 'Source D shows a German submarine looking through a periscope underwater at ships above. This shows U-boats could sneak up on British ships.',
        tier_l2: 'Source D shows the U-boat threat because it depicts a submerged German submarine silently tracking surface ships through a hidden periscope before firing torpedoes. From contextual knowledge, after Britain’s surface blockade bottled up Germany’s High Seas Fleet at Jutland (1916), Germany launched unrestricted submarine warfare in February 1917, sinking 860,000 tons of shipping in April and cutting Britain to six weeks of wheat.',
        tier_l4:
          '<p>Source D vividly explains why German U-boats posed a deadly invisible threat to Britain’s sea lanes. The cutaway illustration shows a submarine commander peering silently through a raised periscope from beneath the waves, stalking surface vessels unawares. From contextual knowledge, unable to break Britain’s surface blockade at Jutland (1916), Germany gambled on U-boats—sinking the <em>Lusitania</em> in 1915 and resuming unrestricted submarine warfare in February 1917, cutting British wheat reserves to barely six weeks before Allied convoys turned the tide.</p>',
      },
      q2: {
        type: 'aqa_utility_12',
        marks: 12,
        sourceRefs: ['A', 'C'],
        question: 'Study Sources A and C. How useful are Sources A and C to a historian studying why the Gallipoli Campaign failed in 1915? Explain your answer using Sources A and C and your contextual knowledge. [12 marks]',
        tier_l1: 'Source A is useful because an ANZAC soldier explains how hard the cliffs and lack of maps were. Source C is useful because Mustafa Kemal tells Turkish soldiers to die holding the hills.',
        tier_l2: 'Source A is useful as a contemporary ANZAC diary showing steep terrain, missing maps, water shortages, and Turkish machine-gun fire pinned landings on 25 April 1915, though it reflects one beach sector and misses early March naval failures. Source C is useful as Mustafa Kemal’s famous 25 April order proving fierce Turkish resistance and leadership on the high ridges stopped Allied progress—though as a dramatic battlefield command it omits summer heat, dysentery, and Churchill’s flawed planning. Together they explain both Allied tactical chaos and Turkish resolve.',
        tier_l4:
          '<p>Both Sources A and C provide crucial eyewitness insight from opposing trenches into why the 1915 Gallipoli Campaign ended in Allied withdrawal.</p><p>Source A is highly useful for exposing the severe geographical and logistical failures confronting Allied invaders on 25 April 1915. Its content describes ANZAC troops landing without accurate maps or water beneath steep scrub cliffs already held by Turkish machine guns. Contextual knowledge confirms that Churchill’s earlier failed naval mine-clearing in March 1915 had forfeited surprise, giving Ottoman forces weeks to fortify beaches. Written by an ANZAC participant, Source A candidly reveals confusion rarely admitted in London communiqués, though focusing on a single cove omits British landings at Helles and wider summer dysentery.</p><p>Source C is equally valuable because it captures Ottoman determination from the decisive Turkish commander on the spot, Lieutenant-Colonel Mustafa Kemal. Ordering his 57th Regiment to hold the heights at any cost ("I order you to die!") until reinforcements arrived directly explains why ANZAC troops never broke inland across Chunuk Bair. Its provenance as a real-time 25 April combat order gives it remarkable immediacy—free from post-war spin—showing how British planners gravely underestimated Turkish morale fighting to defend Constantinople, even though it ignores how heat, disease, and 250,000 Allied casualties eventually forced evacuation in January 1916.</p><p>Taken together, Sources A and C complement one another powerfully: Source A explains Allied terrain and planning blunders, while Source C reveals the determined Turkish leadership that turned those blunders into defeat.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"The British naval blockade was the most important factor in the War at Sea between 1914 and 1917." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree partly because Britain’s blockade starved Germany of food and supplies. However, the Battle of Jutland, German U-boats sinking the Lusitania, and Allied convoys were also very important.',
        tier_l2: 'Britain’s naval blockade from 1914 was hugely important because it strangled German imports of food, oil, and nitrates for shells, creating severe shortages by 1916–17. However, the 1916 Battle of Jutland was essential to keep Germany’s High Seas Fleet bottled up so the blockade held, while Germany’s U-boat campaign (Lusitania 1915 and unrestricted warfare in 1917) nearly starved Britain with only six weeks of wheat left—until Lloyd George’s May 1917 convoy system saved Atlantic supply lanes and provoked US entry. Overall, the blockade bled Germany slowly, while convoys stopped Britain losing the war first.',
        tier_l4:
          '<p>Britain’s naval blockade was undeniably the quiet, relentless engine of Allied victory in the War at Sea between 1914 and 1917. Imposed from August 1914 across the North Sea, the Royal Navy cut Germany off from overseas grain, fertilisers, nitrates for explosives, rubber, and oil. Unlike brief surface clashes, the blockade tightened steadily for over three years—causing acute civilian malnutrition, industrial shortages, and crumbling home-front morale that later exploded in 1918.</p><p>Yet the blockade could only survive because of the 1916 Battle of Jutland. When Admiral Scheer’s High Seas Fleet sailed out in May 1916 to break the stranglehold, German gunners sank fourteen British ships against eleven losses—yet Admiral Jellicoe’s Grand Fleet twice blocked Germany’s path and forced the Kaiser’s battleships back to harbour. Because Germany never risked a second fleet battle after Jutland, Britain’s surface grip on world oceans remained unbroken.</p><p>Equally decisive, however, was the counter-crisis of Germany’s U-boat campaign and Britain’s May 1917 convoy triumph. Trapped on the surface, Germany turned to submarines: sinking the <em>Lusitania</em> in 1915 (killing 128 Americans) and launching unrestricted submarine warfare in February 1917. By April 1917, U-boats sank 860,000 tons in a month and left Britain with six weeks of wheat. Only Prime Minister Lloyd George’s convoy system—grouping merchant ships behind British and US destroyers with depth charges—slashed losses under 1%, while Germany’s U-boat gamble provoked the USA into war.</p><p>In practice, every naval contest was linked: Jutland protected Britain’s blockade; that blockade drove Berlin into desperate unrestricted U-boat attacks; and convoys defeated U-boats while keeping US manpower flowing.</p><p>Overall, while the British blockade slowly hollowed out Germany’s capacity to fight, Britain’s 1917 convoy victory was equally decisive because without beating the U-boats, Britain itself might have starved before the blockade broke Germany.</p>',
      },
    },
    four_corners: {
      prompt: 'Which aspect of the wider war (1914–1917) mattered most to the final outcome?',
      corners: [
        { label: 'British Naval Blockade', summary: 'Slowly starved Germany of food, oil, and raw materials.' },
        { label: '1917 Convoy Victory', summary: 'Saved Britain from 6-week starvation and brought US troops.' },
        { label: 'Eastern Front & Brusilov', summary: 'Tied down over a million German soldiers until 1917.' },
        { label: 'Gallipoli Failure (1915)', summary: 'Failed to aid Russia and left Ottoman forces fighting till 1918.' },
      ],
    },
  },
];

module.exports = { KT2_LESSONS };
