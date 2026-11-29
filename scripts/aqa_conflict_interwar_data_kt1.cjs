/**
 * Part 1 (KT1) Lesson Data (Lessons 1–4)
 * AQA GCSE (9–1) History Paper 1 Section B (8145/1B/B):
 * Conflict and Tension: The Inter-War Years, 1918–1939
 */

const KT1_LESSONS = [
  // ==========================================================================
  // LESSON 1 (KT 1.1): The Armistice & Aims of the Big Three (1918–1919)
  // ==========================================================================
  {
    id: 'lesson_1_1',
    num: '01',
    ktNum: 1,
    prefix: 'KT 1.1',
    thematic_strand: 'Peacemaking & International Diplomacy',
    title: 'KT 1.1: The Armistice & Aims of the Big Three: Clemenceau, Lloyd George & Wilson (1918–1919)',
    enquiry: 'Why did the Big Three clash so sharply when peacemaking began in Paris in 1919?',
    datesBadge: '1918–1919',
    topicLabel: 'Part 1 (KT1): Peacemaking, 1918–1919',
    specification_anchor:
      '1.1 The Armistice and aims of the peacemakers: The November 1918 Armistice and the devastated state of Europe; Aims of the Big Three at Paris: Woodrow Wilson (Fourteen Points), Georges Clemenceau, and David Lloyd George; Clashes and compromises between the Big Three.',
    learning_objective:
      'Explain how the November 1918 Armistice and the devastated state of Europe shaped the conflicting aims, clashes, and compromises of Woodrow Wilson, Georges Clemenceau, and David Lloyd George at Paris.',
    banner_image: '/images/aqa_conflict_interwar/l01_banner_big_four_paris_1919.jpg',
    banner_caption:
      'Allied leaders David Lloyd George, Vittorio Orlando, Georges Clemenceau, and Woodrow Wilson gathered outside the Paris Peace Conference in May 1919 (Public Domain).',
    bridges: ['1918 Armistice', 'Wilson’s Idealism', 'Clemenceau’s Fear', 'Lloyd George’s Balance', 'Paris Clashes'],
    stages: [
      {
        stage: 1,
        date: 'Nov 1918',
        title: 'The Armistice & Devastated Europe',
        tag: '🕊️ ARMISTICE & RUIN',
        actor: 'Allied Powers, German Delegates & European Civilians',
        trigger: 'November 1918 Armistice, ending four years of industrial slaughter across Europe.',
        desc: 'November 1918 Armistice • devastated state of Europe • famine • collapsed empires',
        connective: 'Left thirty-two victorious nations facing a shattered continent demanding security, food, and lasting peace.',
        question: 'Why did Europe’s condition in November 1918 make peacemaking so urgent?',
        level_4:
          'When the November 1918 Armistice ended fighting, Europe faced over ten million dead soldiers, flattened French farmland, Spanish flu, and four collapsed empires, creating urgent demands for security and recovery.',
        image: '/images/aqa_conflict_interwar/l01_b1_compiegne_armistice_1918.jpg',
        image_alt: 'Allied and German delegates standing outside Marshal Foch’s railway carriage at Compiègne on 11 November 1918',
        caption:
          'Marshal Foch and Allied officers standing outside the Compiègne railway carriage where the November 1918 Armistice was signed (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '11 Nov 1918 • 10m+ Soldiers Dead',
        vss_html:
          'The <strong>November 1918 Armistice</strong> revealed the <strong>devastated state of Europe</strong>, with millions dead, ruined farmland, and four fallen empires.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> At eleven in the morning on 11 November 1918, the guns along the Western Front finally fell silent. Inside a quiet railway carriage in Compiègne Forest, German civilian delegates signed the <strong>November 1918 Armistice</strong>, agreeing to surrender weapons, ships, and occupied land. Across London, Paris, and New York, exhausted crowds wept and cheered in the streets.',
          '<span class="para-ref">[1.2]</span> Yet celebration could not hide the <strong>devastated state of Europe</strong>. Four years of industrial warfare had killed ten million soldiers and left twenty million wounded. Across northern France and Belgium, shattered railways, poisoned fields, and flattened towns lay in mud. Meanwhile, the German, Austro-Hungarian, Russian, and Ottoman empires had collapsed, leaving famine, revolution, and the deadly Spanish flu sweeping across borders.',
        ],
      },
      {
        stage: 2,
        date: 'Jan 1919',
        title: 'Woodrow Wilson & the Fourteen Points',
        tag: '🇺🇸 WILSON’S IDEALISM',
        actor: 'President Woodrow Wilson (United States)',
        trigger: 'Fourteen Points (1918), proposing self-determination and a League of Nations.',
        desc: 'Woodrow Wilson • Fourteen Points • self-determination • League of Nations',
        connective: 'Put forward an idealistic blueprint for a fair peace that clashed with European demands for revenge.',
        question: 'What did Woodrow Wilson hope to achieve through his Fourteen Points?',
        level_4:
          'Woodrow Wilson aimed to prevent future wars without punishing Germany too harshly, using his Fourteen Points to champion national self-determination, disarmament, free trade, and a League of Nations.',
        image: '/images/aqa_conflict_interwar/l01_b2_devastated_france_1918.jpg',
        image_alt: '1919 archival photograph showing the shattered ruins of the medieval Cloth Hall in Ypres after four years of artillery bombardment',
        caption:
          'The shattered Cloth Hall of Ypres in 1919, showing the European destruction that contrasted sharply with America’s untouched homeland (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'WILSON’S FOURTEEN POINTS BLUEPRINT',
          steps: [
            { label: 'No Revenge', sub1: 'Fair peace', sub2: 'Avoid future war' },
            { label: 'Self-Rule', sub1: 'Free nations', sub2: 'Disarmament' },
            { label: 'League', sub1: 'Talks not war', sub2: 'Global body' },
          ],
        },
        vss_stat: '14 Points • Self-Determination & League',
        vss_html:
          '<strong>Woodrow Wilson</strong> used his <strong>Fourteen Points</strong> at <strong>Paris</strong> to push self-determination, disarmament, and a new League of Nations.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> When the victorious leaders gathered in <strong>Paris</strong> in January 1919, three statesmen dominated decisions: the <strong>Big Three</strong>. American President <strong>Woodrow Wilson</strong> arrived as a passionate idealist determined to build a lasting peace. Because the United States entered the war late in 1917 and suffered no invasion, American cities and factories stood completely untouched.',
          '<span class="para-ref">[2.2]</span> Wilson based his peace plan on his famous <strong>Fourteen Points</strong>, published in January 1918. He wanted national self-determination so peoples ruled by collapsed empires could form independent states. He also demanded disarmament, open diplomacy, and free trade. Above all, Wilson championed a new international parliament—the League of Nations—where countries could settle disputes peacefully rather than fighting again.',
        ],
      },
      {
        stage: 3,
        date: 'Jan–Mar 1919',
        title: 'Georges Clemenceau & French Security',
        tag: '🇫🇷 THE TIGER’S DEMANDS',
        actor: 'Prime Minister Georges Clemenceau (France)',
        trigger: 'French Invasion Fear, after two German invasions in 1870 and 1914.',
        desc: 'Georges Clemenceau • French security • heavy reparations • cripple Germany',
        connective: 'Pushed relentlessly to cripple German military and economic strength so France could never be invaded again.',
        question: 'Why did Georges Clemenceau demand a harsh peace against Germany?',
        level_4:
          'Having suffered two German invasions since 1870, 1.4 million dead soldiers, and ruined north-eastern farmland and coalmines, Georges Clemenceau demanded heavy reparations and German disarmament to guarantee permanent French security.',
        image: '/images/aqa_conflict_interwar/ki_georges_clemenceau.jpg',
        image_alt: 'Archival circa 1919 studio portrait of French Prime Minister Georges Clemenceau',
        caption:
          'French Prime Minister Georges Clemenceau, nicknamed "The Tiger", who fought fiercely at Paris to strip Germany of military power (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'gauge',
          percent: 75,
          statText: '1.4m',
          gaugeLabel: 'DEAD',
          ringColor: '#b91c1c',
          fromTitle: 'FRENCH TRAUMA (1870 & 1914)',
          fromSub: 'Ruined north-east farms & mines',
          toTitle: 'CLEMENCEAU’S DEMANDS',
          toSub: 'Break army, take Rhineland, pay all costs',
        },
        vss_stat: '1.4m French Dead • Invaded Twice',
        vss_html:
          '<strong>Georges Clemenceau</strong> demanded harsh reparations and military weakness to protect France after two devastating German invasions.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> French Prime Minister <strong>Georges Clemenceau</strong>, nicknamed "The Tiger", viewed Wilson’s idealism with fierce suspicion. Germany had invaded France twice within living memory, in 1870 and 1914. Nearly 1.4 million French soldiers had died, and northern France’s richest coalmines, factories, and farmland had been pounded into cratered wasteland.',
          '<span class="para-ref">[3.2]</span> Facing angry French voters who wanted revenge, Clemenceau pursued one overriding goal: permanent French security. He demanded that Germany pay massive reparations to rebuild France’s shattered economy. He also wanted Alsace-Lorraine returned, Germany’s armed forces crushed, and the Rhineland split away into an independent buffer state so German troops could never cross the Rhine again.',
        ],
      },
      {
        stage: 4,
        date: 'Jan–Mar 1919',
        title: 'David Lloyd George & British Realism',
        tag: '🇬🇧 BRITISH MIDDLE GROUND',
        actor: 'Prime Minister David Lloyd George (Britain)',
        trigger: 'Fontainebleau Memorandum (March 1919), warning a harsh peace would spark another war.',
        desc: 'David Lloyd George • British Empire • naval supremacy • German trade recovery',
        connective: 'Caught between British voters crying "Make Germany Pay" and Britain’s need for a stable European trading partner.',
        question: 'Why did David Lloyd George seek a middle ground between Wilson and Clemenceau?',
        level_4:
          'David Lloyd George wanted to protect Britain’s Royal Navy and empire while satisfying voters demanding punishment, yet he feared crippling Germany would ruin British trade and spread Russian Communism.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Big Three Comparison Matrix',
          title: 'Comparing the Aims of the Big Three at Paris (1919)',
          default_index: 0,
          caption: 'Step through each leader’s pressures at home and goals in Paris to see why compromises were unavoidable.',
          steps: [
            {
              tab_label: '1. Wilson (USA)',
              date: 'Idealism',
              badge: 'Fourteen Points',
              color: '#0284c7',
              title: 'Woodrow Wilson: Lasting Peace Without Revenge',
              prose:
                'Backed by an untouched USA, Wilson wanted a fair peace, national self-determination, disarmament, free trade, and a League of Nations to stop future wars.',
            },
            {
              tab_label: '2. Clemenceau (France)',
              date: 'Security',
              badge: 'The Tiger',
              color: '#b91c1c',
              title: 'Georges Clemenceau: Cripple Germany Permanently',
              prose:
                'Scarred by 1.4 million dead and ruined farmland, Clemenceau demanded massive reparations, Alsace-Lorraine, a tiny German army, and an independent Rhineland.',
            },
            {
              tab_label: '3. Lloyd George (UK)',
              date: 'Realism',
              badge: 'Middle Ground',
              color: '#b45309',
              title: 'David Lloyd George: Punish Without Destroying',
              prose:
                'Caught between angry British voters and trade needs, Lloyd George wanted German colonies and navy gone, yet feared a broken Germany would turn Communist.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: '✓ PUBLIC DEMANDS',
          rightHeader: '✗ PRIVATE FEARS',
          leftItems: [
            { title: 'Punish Germany', sub: 'Voters want reparations' },
            { title: 'Empire & Navy', sub: 'Take colonies & fleet' },
          ],
          rightItems: [
            { title: 'Lost Trade', sub: 'Germany bought UK goods' },
            { title: 'Communism', sub: 'Starving Reich turns Red' },
          ],
        },
        vss_stat: 'Middle Ground • Trade & Royal Navy',
        vss_html:
          '<strong>David Lloyd George</strong> sought a middle ground, defending Britain’s navy and empire while keeping Germany strong enough for trade.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> British Prime Minister <strong>David Lloyd George</strong> stood awkwardly between Wilson and Clemenceau. Britain had lost over 750,000 servicemen across the empire, and British newspapers roared "Make Germany Pay" and "Hang the Kaiser". Having just won the December 1918 general election on tough promises, Lloyd George needed visible reparations, Germany’s overseas colonies, and the removal of Germany’s naval threat.',
          '<span class="para-ref">[4.2]</span> Privately, however, Lloyd George was a cautious realist. Before 1914, Germany had been Britain’s second-largest trading partner, so ruining the German economy would cost British factory jobs. He also worried that a desperate, starving Germany might follow Russia into Communist revolution. In March 1919, he warned that a vengeful peace would trigger another European war within twenty years.',
        ],
      },
      {
        stage: 5,
        date: 'Mar–Jun 1919',
        title: 'Clashes & Compromises in Paris',
        tag: '⚖️ CLASHES & COMPROMISES',
        actor: 'Wilson, Clemenceau & Lloyd George',
        trigger: 'Horse-Trading Compromises, leaving every leader partly frustrated by June 1919.',
        desc: 'clashes • compromises • Rhineland compromise • League Covenant • no German seat',
        connective: 'Produced a stitched-together treaty that barred German negotiators and satisfied none of the Big Three completely.',
        question: 'How did clashes between the Big Three force painful compromises at Paris?',
        level_4:
          'Because Wilson, Clemenceau, and Lloyd George held incompatible goals, fierce clashes forced compromises: Clemenceau dropped an independent Rhineland for demilitarisation, while Wilson accepted harsher German penalties to save his League.',
        image: '/images/aqa_conflict_interwar/l04_banner_paris_conference_table_1919.jpg',
        image_alt: 'Detail of Sir William Orpen’s painting showing Allied leaders and delegates seated around the peace table at Versailles in 1919',
        caption:
          'Detail of Sir William Orpen’s painting of the Paris peacemakers in the Hall of Mirrors, capturing the strained negotiations among the Allies (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '5 Months of Clashes • Fragile Compromises',
        vss_html:
          'Fierce <strong>clashes</strong> between the <strong>Big Three</strong> forced uneasy <strong>compromises</strong> over the Rhineland, colonies, and the League Covenant.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Throughout spring 1919, heated <strong>clashes</strong> repeatedly threatened to break up the Paris Peace Conference. Clemenceau mocked Wilson’s Fourteen Points, joking that God Almighty had only needed ten commandments. Lloyd George flatly rejected Wilson’s demand for total freedom of the seas because it threatened Britain’s Royal Navy, while Wilson blocked French plans to break Germany into tiny separate states.',
          '<span class="para-ref">[5.2]</span> To avoid total breakdown, the Big Three forged tense <strong>compromises</strong>. Clemenceau abandoned an independent Rhineland in return for Allied occupation for fifteen years and permanent demilitarisation. Wilson surrendered pure self-determination over German colonies—turning them into League mandates run mainly by Britain and France—to ensure his League of Nations sat inside the treaty. Excluded from every talk, Germany could only wait in dread.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Woodrow Wilson’s Fourteen Points Address to Congress (January 1918)',
        type: 'text',
        quote:
          'What we demand in this war is that the world be made fit and safe to live in. Open covenants of peace, openly arrived at; national armaments reduced to the lowest point; and a general association of nations formed to guarantee political independence for great and small states alike.',
        provenance: 'Adapted from President Woodrow Wilson’s speech to the US Congress, 8 January 1918.',
        question_badge: 'Aims & Idealism',
        question: 'How does Source A show Woodrow Wilson’s vision for preventing future wars?',
        model_answer:
          'Source A shows Wilson calling for open diplomacy, disarmament, and a "general association of nations" (the League of Nations) to protect both great and small states rather than relying on secret alliances.',
        context:
          'Wilson’s speech convinced many Germans in October 1918 that signing an armistice would lead to a moderate peace based on fairness rather than punishment.',
        discussion_prompt:
          'Why did Wilson’s promise of protection for "great and small states alike" alarm European imperial powers like Britain and France?',
      },
      {
        letter: 'B',
        title: 'Georges Clemenceau Opens the Paris Peace Conference (January 1919)',
        type: 'text',
        quote:
          'America is far away, protected by the ocean. Not even Napoleon could touch England. You are both sheltered; we are not. Our towns lie in ashes, our young men lie beneath the soil, and Germany sits just across the Rhine.',
        provenance: 'Adapted from remarks by French Prime Minister Georges Clemenceau to Wilson and Lloyd George in Paris, spring 1919.',
        question_badge: 'Geography & Security',
        question: 'Why does Clemenceau argue in Source B that France cannot accept a mild peace?',
        model_answer:
          'Clemenceau points out that Britain and the USA are shielded by seas while France shares a land border with Germany and suffered ruined towns and massive loss of life, justifying strict security guarantees.',
        context:
          'Germany had invaded France in both 1870 and 1914, leaving French politicians terrified that Germany’s larger population would quickly recover and strike again.',
        discussion_prompt:
          'Was Clemenceau being vengeful in Source B, or simply realistic about France’s geography?',
      },
      {
        letter: 'C',
        title: 'Punch Cartoon: "Overweighted" (26 March 1919)',
        type: 'image',
        image: '/images/aqa_conflict_interwar/l01_src_c_wilson_overweighted_punch_1919.jpg',
        image_alt: 'March 1919 Punch political cartoon showing smiling Woodrow Wilson handing a huge olive branch labelled League of Nations to a tiny worried dove of peace',
        caption:
          'Leonard Raven-Hill, "Overweighted" (Punch, 26 March 1919), showing President Woodrow Wilson handing a huge "League of Nations" branch to a small dove of peace (Public Domain).',
        provenance: 'Political cartoon by Leonard Raven-Hill published in the British satirical magazine Punch, 26 March 1919.',
        question_badge: 'AQA Visual Source Utility',
        question: 'Source C criticises Woodrow Wilson’s plans for the League of Nations. How do you know?',
        model_answer:
          'The cartoon shows Wilson grinning as he hands a massive, heavy branch labelled "LEAGUE OF NATIONS" to a tiny, alarmed dove of peace, suggesting his idealistic plan is far too burdensome and unrealistic for the fragile peace of 1919.',
        context:
          'Published in March 1919 while the Big Three argued in Paris, British commentators doubted whether Wilson’s untested League could keep peace without real armed power.',
        discussion_prompt:
          'Why is a British satirical magazine from March 1919 valuable to a historian studying European doubts about Wilson?',
      },
      {
        letter: 'D',
        title: 'David Lloyd George’s Fontainebleau Memorandum (March 1919)',
        type: 'text',
        quote:
          'You may strip Germany of her colonies and reduce her armaments, yet if she feels she has been unjustly treated in the peace of 1919 she will find means of exacting retribution from her conquerors. Injustice and arrogance displayed in the hour of triumph will never be forgotten.',
        provenance: 'Adapted from Prime Minister David Lloyd George’s confidential Fontainebleau Memorandum circulated to the Big Three, 25 March 1919.',
        question_badge: 'Private vs Public View',
        question: 'How does Source D reveal the tension between Lloyd George’s public speeches and private fears?',
        model_answer:
          'While Lloyd George had won the 1918 election promising harsh punishment, Source D reveals his private warning to the Big Three that an unjust, humiliating treaty would breed lasting German resentment and trigger future revenge.',
        context:
          'Lloyd George retreated to Fontainebleau with close advisers in March 1919 to urge Clemenceau to soften territorial demands before Germany turned to revolution.',
        discussion_prompt:
          'Why did Lloyd George share this warning in a confidential memorandum rather than a public newspaper interview?',
      },
      {
        letter: 'E',
        title: 'An American Delegate Describes the Atmosphere in Paris (April 1919)',
        type: 'text',
        quote:
          'Every afternoon the three men bend over huge floor maps with red and blue pencils, arguing over coal mines, ports, and frontiers. Outside the palace gates, hungry delegations from Poland, Czechoslovakia, and Arabia wait endlessly for a hearing.',
        provenance: 'Adapted from the private diary of a junior American adviser attending the Paris Peace Conference, April 1919.',
        question_badge: 'Eyewitness Evidence',
        question: 'What does Source E suggest about how decisions were actually reached at the Paris Peace Conference?',
        model_answer:
          'Source E shows that despite thirty-two Allied states attending Paris, key territorial borders were carved up privately by the Big Three while smaller nations waited outside with little say.',
        context:
          'Although commissions studied borders and economics, major deadlocks were settled behind closed doors by Wilson, Clemenceau, and Lloyd George—with defeated nations excluded altogether.',
        discussion_prompt:
          'How did excluding defeated powers and side-lining smaller delegations shape reactions to the final treaties?',
      },
    ],
    vocab: [
      { term: 'Armistice', definition: 'A formal agreement to stop fighting; Germany signed the November 1918 Armistice on 11 November 1918.' },
      { term: 'Big Three', definition: 'The three dominant Allied leaders at the 1919 Paris Peace Conference: Woodrow Wilson, Georges Clemenceau, and David Lloyd George.' },
      { term: 'Fourteen Points', definition: 'Woodrow Wilson’s January 1918 peace blueprint advocating self-determination, disarmament, free trade, and a League of Nations.' },
      { term: 'Self-determination', definition: 'The principle that people sharing a national identity should choose their own independent government rather than be ruled by empires.' },
      { term: 'Reparations', definition: 'Financial compensation paid by a defeated nation to cover wartime damage and losses suffered by the victors.' },
      { term: 'Mandate', definition: 'A former German or Ottoman territory placed under League of Nations supervision and governed temporarily by an Allied power.' },
      { term: 'Demilitarisation', definition: 'The banning of soldiers, weapons, and military fortifications from a specific border region such as the Rhineland.' },
      { term: 'Compromise', definition: 'A settlement reached when rival leaders give up parts of their original demands to secure a workable agreement.' },
    ],
    vocab_cloze_text:
      'Following the November 1918 [Armistice], the [Big Three] met in Paris to rebuild Europe. Woodrow Wilson promoted his [Fourteen Points] and national [Self-determination], while Georges Clemenceau demanded heavy [Reparations] and border [Demilitarisation] to protect France. Forced into uneasy [Compromise], the peacemakers turned former German colonies into League [Mandate] territories.',
    do_now: [
      { stage: 1, question: 'In which year did the First World War begin across Europe?', answer: '1914', explanation: 'The First World War broke out in August 1914 after the assassination of Archduke Franz Ferdinand.' },
      { stage: 1, question: 'Which three major powers formed the original Triple Entente against Germany in 1914?', answer: 'Britain, France, and Russia', explanation: 'Britain, France, and Russia allied against the Central Powers of Germany and Austria-Hungary.' },
      { stage: 2, question: 'Which major overseas power joined the Allies in April 1917, tipping the balance of the war?', answer: 'The United States', explanation: 'American troops, ships, and financial loans gave the Allies decisive strength by 1918.' },
      { stage: 2, question: 'Why did Russia pull out of the First World War early in March 1918?', answer: 'The 1917 Bolshevik Revolution', explanation: 'Lenin’s Bolshevik government signed the harsh Treaty of Brest-Litovsk with Germany in March 1918.' },
      { stage: 3, question: 'Which European country suffered most of the trench fighting on the Western Front?', answer: 'France and Belgium', explanation: 'Four years of trench warfare devastated northern France and western Belgium.' },
      { stage: 3, question: 'Who was the German Emperor forced to abdicate in November 1918?', answer: 'Kaiser Wilhelm II', explanation: 'Wilhelm II fled to the Netherlands on 9 November 1918 as revolution swept Germany.' },
      { stage: 4, question: 'What military method did Britain use at sea to cut off German food and raw-material imports during WWI?', answer: 'A naval blockade', explanation: 'The Royal Navy’s North Sea blockade caused severe food shortages and war weariness inside Germany.' },
      { stage: 4, question: 'Which region on the French-German border had Germany seized from France in 1871?', answer: 'Alsace-Lorraine', explanation: 'Recovering Alsace-Lorraine was a top emotional and strategic aim for France.' },
      { stage: 5, question: 'Which large central European empire fought alongside Germany as its chief ally in WWI?', answer: 'Austria-Hungary', explanation: 'The Austro-Hungarian Empire collapsed into separate national states in autumn 1918.' },
      { stage: 5, question: 'Where is the historic Palace of Versailles located?', answer: 'Just outside Paris in France', explanation: 'Versailles was chosen symbolically because the German Empire had been proclaimed there in 1871.' },
    ],
    quiz: [
      { stage: 1, q: 'Where did German delegates sign the November 1918 Armistice?', options: ['A railway carriage in Compiègne Forest', 'Buckingham Palace in London', 'The Reichstag in Berlin', 'Geneva in Switzerland'], a: 'A railway carriage in Compiègne Forest', explanation: 'German civilian delegates signed the Armistice inside Marshal Foch’s railway carriage on 11 November 1918.' },
      { stage: 1, q: 'Roughly how many soldiers were killed across Europe during the First World War?', options: ['Ten million soldiers', 'One hundred thousand soldiers', 'Fifty million soldiers', 'Half a million soldiers'], a: 'Ten million soldiers', explanation: 'Four years of industrial trench warfare left ten million soldiers dead and twenty million wounded.' },
      { stage: 1, q: 'Which four major empires had collapsed by November 1918?', options: ['German, Austro-Hungarian, Russian, and Ottoman', 'British, French, American, and Japanese', 'Spanish, Dutch, Swedish, and Swiss', 'Italian, Belgian, Greek, and Serbian'], a: 'German, Austro-Hungarian, Russian, and Ottoman', explanation: 'The collapse of four empires left power vacuums, famine, and border disputes across Europe.' },
      { stage: 1, q: 'Which deadly disease swept across devastated Europe alongside famine in 1918?', options: ['Spanish flu', 'Black Death', 'Smallpox', 'Cholera'], a: 'Spanish flu', explanation: 'The 1918 Spanish flu pandemic killed millions of weakened civilians across war-torn Europe.' },
      { stage: 2, q: 'What was the name of President Woodrow Wilson’s January 1918 peace blueprint?', options: ['The Fourteen Points', 'The Locarno Pact', 'The Dawes Plan', 'The Munich Agreement'], a: 'The Fourteen Points', explanation: 'Wilson published his Fourteen Points in January 1918 to outline a fair, lasting peace.' },
      { stage: 2, q: 'Why did Woodrow Wilson view Germany less vengefully than European leaders?', options: ['The USA entered late in 1917 and suffered no invasion', 'The USA had fought on Germany’s side', 'American towns had been bombed heavily', 'Wilson wanted to expand the US empire in Europe'], a: 'The USA entered late in 1917 and suffered no invasion', explanation: 'Untouched American cities and later wartime entry allowed Wilson to prioritise idealistic long-term peace.' },
      { stage: 2, q: 'What did Woodrow Wilson mean by "national self-determination"?', options: ['Peoples from collapsed empires forming independent states', 'Giving all colonies to France and Britain', 'Allowing kings to rule without parliaments', 'Uniting Europe into one empire'], a: 'Peoples from collapsed empires forming independent states', explanation: 'Wilson wanted national groups in former empires to choose their own independent governments.' },
      { stage: 2, q: 'Which international organisation was the centrepiece of Woodrow Wilson’s Fourteen Points?', options: ['The League of Nations', 'The Triple Entente', 'The Congress of Vienna', 'The Warsaw Pact'], a: 'The League of Nations', explanation: 'Wilson championed the League of Nations as a global forum to settle disputes peacefully.' },
      { stage: 3, q: 'What nickname did French Prime Minister Georges Clemenceau earn for his fierce determination?', options: ['The Tiger', 'The Iron Chancellor', 'The Peacemaker', 'The Lion'], a: 'The Tiger', explanation: 'Clemenceau was nicknamed "The Tiger" for his relentless focus on French security.' },
      { stage: 3, q: 'In which two years within living memory had Germany invaded France before 1919?', options: ['1870 and 1914', '1815 and 1848', '1900 and 1918', '1890 and 1905'], a: '1870 and 1914', explanation: 'Two German invasions in 1870 and 1914 convinced Clemenceau that France needed permanent border security.' },
      { stage: 3, q: 'Approximately how many French soldiers had died during the First World War?', options: ['Nearly 1.4 million soldiers', 'Around 100,000 soldiers', 'Roughly 50,000 soldiers', 'Over 8 million soldiers'], a: 'Nearly 1.4 million soldiers', explanation: 'Massive French casualties and ruined north-eastern farmland drove Clemenceau’s demands.' },
      { stage: 3, q: 'What did Clemenceau originally want to do with Germany’s Rhineland?', options: ['Split it into an independent buffer state', 'Hand it to the United States', 'Build German army forts there', 'Leave it armed under German generals'], a: 'Split it into an independent buffer state', explanation: 'Clemenceau wanted the Rhineland detached from Germany so French borders could never be attacked again.' },
      { stage: 4, q: 'Why did David Lloyd George publicly promise tough terms against Germany in December 1918?', options: ['British newspapers roared Make Germany Pay and Hang the Kaiser', 'He wanted to abolish British trade with Europe', 'He planned to invade Germany in 1919', 'Woodrow Wilson forced him to demand revenge'], a: 'British newspapers roared Make Germany Pay and Hang the Kaiser', explanation: 'British voters mourning 750,000 empire dead rallied behind slogans like "Make Germany Pay".' },
      { stage: 4, q: 'Why did Lloyd George privately oppose crippling the German economy?', options: ['Germany had been Britain’s second-largest trading partner', 'Britain wanted Germany to rebuild its navy', 'Britain owed reparations to Germany', 'Lloyd George wanted France to annex Berlin'], a: 'Germany had been Britain’s second-largest trading partner', explanation: 'A bankrupt Germany could not buy British factory exports, threatening British jobs.' },
      { stage: 4, q: 'Which political threat did Lloyd George fear would spread into a starving, humiliated Germany?', options: ['Communist revolution', 'British imperialism', 'American isolationism', 'Spanish fascism'], a: 'Communist revolution', explanation: 'Lloyd George feared harsh punishment would push desperate Germans to follow Russia into Communism.' },
      { stage: 4, q: 'What did Lloyd George warn in March 1919 would happen if the peace was overly vengeful?', options: ['Another European war within twenty years', 'The collapse of the United States', 'An immediate French civil war', 'Permanent world disarmament'], a: 'Another European war within twenty years', explanation: 'In March 1919 Lloyd George warned a vengeful peace would spark another war within twenty years.' },
      { stage: 5, q: 'Why did David Lloyd George reject Wilson’s demand for total freedom of the seas?', options: ['It threatened Britain’s Royal Navy supremacy', 'Britain had no merchant ships', 'France asked Britain to scrap its navy', 'It violated the 1918 Armistice'], a: 'It threatened Britain’s Royal Navy supremacy', explanation: 'Britain relied on the Royal Navy and wartime blockades to protect its global empire.' },
      { stage: 5, q: 'What compromise replaced Clemenceau’s demand for an independent Rhineland state?', options: ['Allied occupation for fifteen years and permanent demilitarisation', 'Giving the Rhineland to Belgium permanently', 'Allowing 500,000 German troops in Cologne', 'Handing the Rhineland to the USA'], a: 'Allied occupation for fifteen years and permanent demilitarisation', explanation: 'Wilson and Lloyd George blocked splitting the Rhineland, offering 15-year occupation and permanent demilitarisation instead.' },
      { stage: 5, q: 'What happened to Germany’s former overseas colonies under the Paris compromises?', options: ['They became League mandates run mainly by Britain and France', 'They were returned to Germany in 1920', 'They became immediately independent republics', 'They were sold to Russia'], a: 'They became League mandates run mainly by Britain and France', explanation: 'Wilson compromised on self-determination so former German colonies became mandates overseen by Britain and France.' },
      { stage: 5, q: 'What role were German delegates allowed to play during the spring 1919 Paris negotiations?', options: ['They were excluded from every talk', 'They chaired the border committee', 'They voted equally with the Big Three', 'They drafted the League Covenant'], a: 'They were excluded from every talk', explanation: 'Defeated Germany was barred from negotiating at Paris and presented with the finished terms.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'C',
        question: 'Source C criticises Woodrow Wilson’s plans for the League of Nations. How do you know? Explain your answer using Source C and your contextual knowledge. [4 marks]',
        tier_l1: 'Source C shows Woodrow Wilson giving a big branch to a little dove. This shows people did not think his League of Nations would work very well.',
        tier_l2: 'Source C criticises Wilson’s plans because it shows President Wilson handing a huge, heavy branch labelled "LEAGUE OF NATIONS" to a tiny, alarmed dove of peace. From contextual knowledge, many British observers in March 1919 doubted Wilson’s idealistic Fourteen Points could prevent war without an army.',
        tier_l4:
          '<p>Source C criticises Woodrow Wilson’s League of Nations by exaggerating the impossible burden placed on peace. The British cartoonist Leonard Raven-Hill draws a beaming Wilson thrusting an enormous, heavy olive branch labelled "LEAGUE OF NATIONS" toward a tiny, startled dove, implying the bird cannot possibly lift it. Published in <em>Punch</em> in March 1919 while the Big Three clashed in Paris, the cartoon reflects widespread European scepticism toward Wilson’s Fourteen Points. Unlike the untouched USA, Britain and France had suffered catastrophic losses and doubted whether an untested talking-shop with no standing army could deter future aggression.</p>',
      },
      q3: {
        type: 'aqa_account_8',
        marks: 8,
        question: 'Write an account of how the contrasting aims of the Big Three created clashes and compromises at the Paris Peace Conference in 1919. [8 marks]',
        tier_l1: 'The Big Three met in Paris in 1919. Clemenceau wanted to punish Germany, Wilson wanted his Fourteen Points, and Lloyd George was in the middle so they had to argue and compromise.',
        tier_l2: 'Clashes erupted in Paris because each leader faced different pressures at home. Clemenceau wanted heavy reparations and an independent Rhineland after 1.4 million French deaths, whereas Wilson pushed a fairer peace through his Fourteen Points and League of Nations. Lloyd George stood in the middle to protect British trade and the Royal Navy, forcing compromises such as demilitarising the Rhineland rather than detaching it permanently.',
        tier_l4:
          '<p>When the Big Three assembled in Paris in January 1919, peacemaking rapidly became a tense clash of national survival, economic interest, and idealism. First, wartime experience divided the allies sharply. Having suffered 1.4 million military deaths, flattened north-eastern coalmines, and two German invasions since 1870, French Prime Minister Georges Clemenceau demanded crippling reparations, German disarmament, and an independent Rhineland buffer state. By contrast, American President Woodrow Wilson—representing a country untouched by invasion—arrived championing his January 1918 Fourteen Points, warning that a vengeful peace would spark another war while pressing for national self-determination and a League of Nations.</p><p>Second, British Prime Minister David Lloyd George intensified negotiations by pursuing a delicate middle ground. Although angry British voters mourning 750,000 empire dead demanded harsh punishment and Germany’s colonies, Lloyd George feared that bankrupting Britain’s second-largest pre-war trading partner would ruin British jobs and drive desperate Germans toward Russian Communism. He also clashed directly with Wilson by rejecting freedom of the seas to safeguard Britain’s Royal Navy.</p><p>By spring 1919, these deadlocks threatened to collapse the conference, forcing painful horse-trading compromises that shaped the Treaty of Versailles. Clemenceau abandoned splitting off the Rhineland in exchange for fifteen years of Allied occupation and permanent demilitarisation, while Wilson sacrificed pure self-determination by turning Germany’s colonies into League mandates run largely by Britain and France so his League Covenant survived. Ultimately, these uneasy compromises produced a treaty harsh enough to enrage Germany yet too mild to satisfy French fears.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"The main reason the Big Three disagreed at the Paris Peace Conference was Georges Clemenceau’s desire for revenge against Germany." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'I agree partly because Clemenceau hated Germany and wanted revenge after the war. However, Wilson wanted his Fourteen Points and Lloyd George wanted to keep trading with Germany, so all three disagreed.',
        tier_l2: 'Clemenceau’s desire for French security and revenge certainly sparked major clashes in Paris, because France had lost 1.4 million soldiers and wanted Germany’s Rhineland removed and huge reparations paid. However, Woodrow Wilson’s idealistic Fourteen Points also caused clashes, as he opposed harsh punishment and demanded self-determination and a League of Nations. Meanwhile, David Lloyd George clashed with both men to defend Britain’s Royal Navy and protect German trade. Overall, all three leaders’ differing wartime experiences caused the disagreements.',
        tier_l4:
          '<p>Georges Clemenceau’s determination to cripple Germany was undeniably a central driver of disagreement at Paris in 1919. Having endured two German invasions within living memory in 1870 and 1914, the loss of 1.4 million French soldiers, and the systematic destruction of northern France’s coalmines and farmland, "The Tiger" spoke for an embittered French public demanding permanent security. Clemenceau’s insistence on stripping away the Rhineland as an independent buffer state, smashing the German army, and imposing massive reparations directly alarmed both his Anglo-American partners, who feared his programme would turn Europe into a permanent powder keg.</p><p>However, blaming disagreements solely on French vengeance ignores how sharply Woodrow Wilson’s idealism clashed with European realities. Because the United States entered the war late in 1917 and suffered zero invasion on home soil, Wilson arrived in Paris determined to remake global diplomacy through his Fourteen Points. His calls for national self-determination, open covenants, disarmament, and a League of Nations irritated Clemenceau—who mocked that God Almighty needed only ten commandments—and directly threatened British and French overseas empires. Wilson’s refusal to back permanent Rhineland separation stalled talks for weeks until a fifteen-year occupation compromise emerged.</p><p>David Lloyd George’s pragmatic British self-interest formed a third distinct source of friction. On one side, Lloyd George clashed with Wilson by flatly refusing freedom of the seas to preserve the Royal Navy’s blockade power, while ensuring former German colonies became British and French mandates rather than free states. On the other side, Lloyd George broke with Clemenceau in his March 1919 Fontainebleau Memorandum, warning that crushing Britain’s second-largest pre-war trading partner would damage British industry and push starving Germans into Bolshevik Communism—just as Russia had fallen in 1917.</p><p>Crucially, these three positions collided because of an underlying structural cause: the allies had fought radically different wars and answered to fiercely demanding electorates at home. Clemenceau’s land frontier with Germany made security existential; Lloyd George had just won the December 1918 election promising to make Germany pay while privately needing European trade; Wilson faced a sceptical American public wary of endless European quarrels.</p><p>Overall, while Clemenceau’s uncompromising demands triggered the loudest confrontations in Paris, his desire for revenge was only part of a broader clash of national interests. Disagreement was fundamentally rooted in the gulf between France’s terrifying land-border vulnerability, Britain’s imperial and commercial realism, and America’s sheltered idealism—making a fully harmonious peace almost impossible in 1919.</p>',
      },
    },
    four_corners: {
      prompt: 'Which leader faced the hardest balancing act at the 1919 Paris Peace Conference?',
      corners: [
        { label: 'Georges Clemenceau', summary: 'Shared a land border with Germany after 1.4 million French deaths.' },
        { label: 'David Lloyd George', summary: 'Torn between angry voters, trade needs, and fear of Communism.' },
        { label: 'Woodrow Wilson', summary: 'Defended idealistic Fourteen Points against European empires.' },
        { label: 'All Equally Trapped', summary: 'Home electorates and ruined Europe made easy peace impossible.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 2 (KT 1.2): The Treaty of Versailles: Main Terms (June 1919)
  // ==========================================================================
  {
    id: 'lesson_1_2',
    num: '02',
    ktNum: 1,
    prefix: 'KT 1.2',
    thematic_strand: 'Peacemaking & International Diplomacy',
    title: 'KT 1.2: The Treaty of Versailles: Territorial Losses, War Guilt, Reparations & Disarmament (1919)',
    enquiry: 'Why did the terms of the Treaty of Versailles shock Germany so profoundly in June 1919?',
    datesBadge: 'June 1919',
    topicLabel: 'Part 1 (KT1): Peacemaking, 1918–1919',
    specification_anchor:
      '1.2 The Treaty of Versailles: main terms: Diktat, territorial losses (Alsace-Lorraine, Polish Corridor, Saar, colonies), and ban on Anschluss; Military restrictions (100,000 army, no air force/submarines, Rhineland demilitarised), Article 231 War Guilt, and £6.6 billion reparations.',
    learning_objective:
      'Analyse the main terms of the Treaty of Versailles—Diktat, Article 231 War Guilt, £6.6 billion reparations, territorial losses, ban on Anschluss, and military restrictions.',
    banner_image: '/images/aqa_conflict_interwar/l02_banner_versailles_crowd_1919.jpg',
    banner_caption:
      'Packed crowds of Allied diplomats and observers watching the signing of the Treaty of Versailles inside the Hall of Mirrors on 28 June 1919 (Public Domain).',
    bridges: ['Diktat Signing', 'War Guilt 231', '£6.6bn Debt', 'Lost Lands', 'Military Cuts'],
    stages: [
      {
        stage: 1,
        date: '28 Jun 1919',
        title: 'The Diktat in the Hall of Mirrors',
        tag: '📜 THE DIKTAT',
        actor: 'German Delegates & Allied Powers',
        trigger: '28 June 1919 Ultimatum, forcing Germany to sign without negotiation.',
        desc: 'Diktat • Hall of Mirrors • 440 clauses • threat of renewed Allied invasion',
        connective: 'Stamped the entire treaty with bitter German resentment before a single clause took effect.',
        question: 'Why did Germans brand the Treaty of Versailles a "Diktat"?',
        level_4:
          'Germans called Versailles a "Diktat" (dictated peace) because Allied leaders barred Germany from negotiations and gave German ministers days to sign all 440 clauses under threat of renewed invasion.',
        image: '/images/aqa_conflict_interwar/l02_b1_versailles_treaty_cover_1919.jpg',
        image_alt: 'Printed 1919 English title page of the Treaty of Peace Between the Allied and Associated Powers and Germany signed at Versailles',
        caption:
          'Official 1919 printed cover of the Treaty of Versailles, containing 440 clauses imposed without German negotiation (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'HOW VERSAILLES BECAME A "DIKTAT"',
          steps: [
            { label: 'Excluded', sub1: 'No German seat', sub2: 'Jan–May 1919' },
            { label: 'Ultimatum', sub1: 'Sign 440 clauses', sub2: 'Or face invasion' },
            { label: 'Diktat', sub1: '28 June 1919', sub2: 'Hall of Mirrors' },
          ],
        },
        vss_stat: '28 June 1919 • 440 Dictated Clauses',
        vss_html:
          'Barred from talks and threatened with invasion, Germans branded the 440-clause Treaty of Versailles a humiliating <strong>Diktat</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> On 28 June 1919—exactly five years after the assassination that triggered war—two nervous German ministers stepped inside the glittering Hall of Mirrors at Versailles. Allied leaders had chosen the room deliberately, because the German Empire had been proclaimed there after defeating France in 1871. Surrounded by silent victorious diplomats, the Germans put pen to paper.',
          '<span class="para-ref">[1.2]</span> Across Germany, outraged citizens immediately condemned the 440-clause settlement as a <strong>Diktat</strong>, meaning a dictated peace. German negotiators had been excluded from Paris and handed the finished text in May 1919 with only minor tweaks allowed. Facing the continued British naval blockade and the threat of immediate Allied invasion, Germany’s new government felt it had no choice but to sign.',
        ],
      },
      {
        stage: 2,
        date: '1919–1921',
        title: 'Article 231 War Guilt & £6.6bn Reparations',
        tag: '💰 BLAME & BILLS',
        actor: 'Allied Reparations Commission & Weimar Germany',
        trigger: 'Article 231 War Guilt, legally justifying £6.6 billion in reparations.',
        desc: 'Article 231 • War Guilt • £6.6 billion reparations • economic strain',
        connective: 'Pinning total moral blame onto Germany created the legal hook for staggering financial repayments.',
        question: 'How did Article 231 War Guilt link directly to £6.6 billion in reparations?',
        level_4:
          'Article 231 forced Germany to accept sole War Guilt for causing the war, providing the legal foundation for the Allies to set £6.6 billion in reparations in 1921—payments stretching until 1984.',
        image: '/images/aqa_conflict_interwar/l02_b2_orpen_versailles_1919.jpg',
        image_alt: 'Sir William Orpen’s 1919 oil painting of German delegates signing the Treaty of Versailles seated opposite the Big Three in the Hall of Mirrors',
        caption:
          'Sir William Orpen, "The Signing of Peace in the Hall of Mirrors" (1919), showing German delegates seated opposite Wilson, Clemenceau, and Lloyd George (Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Article 231 • £6.6 Billion (Set 1921)',
        vss_html:
          '<strong>Article 231</strong> imposed <strong>War Guilt</strong> on Germany, legally justifying the huge <strong>£6.6 billion reparations</strong> bill fixed in 1921.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> No single clause enraged Germans more fiercely than <strong>Article 231</strong>, known as the <strong>War Guilt</strong> clause. It forced Germany and its allies to accept full legal responsibility for causing all the loss and damage of the First World War. Most Germans believed Russia, Serbia, and rival European alliances shared the blame, making sole guilt feel like a national insult.',
          '<span class="para-ref">[2.2]</span> Yet Article 231 was not merely moral punishment; it was the legal mechanism for financial compensation. In 1921, an Allied commission fixed the final bill at <strong>£6.6 billion reparations</strong> (132 billion gold marks), payable in yearly cash and raw-material instalments until 1984. Stripped of rich coalmines and merchant ships, German leaders protested that the massive debt would crush their fragile post-war economy.',
        ],
      },
      {
        stage: 3,
        date: '1919–1920',
        title: 'European Territorial Losses & Ban on Anschluss',
        tag: '🗺️ LOST LANDS',
        actor: 'Germany, France, Poland, Denmark & Austria',
        trigger: '13% Land Loss, splitting East Prussia via the Polish Corridor.',
        desc: 'territorial losses • Alsace-Lorraine • Polish Corridor • Saar • ban on Anschluss',
        connective: 'Separated six million German speakers from Germany and stripped vital coal, iron, and farmland.',
        question: 'Which key European territories and union rights did Germany lose at Versailles?',
        level_4:
          'Germany lost 13% of its European land—including Alsace-Lorraine to France, the Polish Corridor and Danzig to Poland, and the Saar coalfields to League control for 15 years—alongside a strict ban on Anschluss with Austria.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Versailles Territorial Breakdown',
          title: 'Mapping Germany’s Territorial Losses & Restrictions (1919)',
          default_index: 0,
          caption: 'Step through the four main territorial blows to understand why Germans claimed Wilson’s self-determination was applied unfairly.',
          steps: [
            {
              tab_label: '1. West (France)',
              date: 'Alsace-Lorraine & Saar',
              badge: 'Coal & Iron',
              color: '#b91c1c',
              title: 'Alsace-Lorraine Returned & Saar Under League',
              prose:
                'Alsace-Lorraine returned to France, while the rich Saar coalfields went under League control for fifteen years so France could take the coal before a 1935 vote.',
            },
            {
              tab_label: '2. East (Poland)',
              date: 'Polish Corridor',
              badge: 'Split Reich',
              color: '#b45309',
              title: 'Polish Corridor, Posen & Free City of Danzig',
              prose:
                'To give reborn Poland access to the Baltic Sea, the Polish Corridor cut East Prussia off from mainland Germany, while German-speaking Danzig became a League Free City.',
            },
            {
              tab_label: '3. North & South',
              date: 'Schleswig & Austria',
              badge: 'Anschluss Banned',
              color: '#7c3aed',
              title: 'Eupen-Malmedy, North Schleswig & Ban on Anschluss',
              prose:
                'Belgium gained Eupen-Malmedy, Denmark won North Schleswig after a vote, and a strict ban on Anschluss forbade German-speaking Austria from uniting with Germany.',
            },
            {
              tab_label: '4. Overseas',
              date: 'All Colonies Lost',
              badge: 'League Mandates',
              color: '#0284c7',
              title: 'Loss of All African & Pacific Colonies',
              prose:
                'Germany surrendered every overseas colony—including Togoland, Cameroon, East Africa, and Pacific islands—which passed mainly to Britain, France, and Japan as mandates.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'gauge',
          percent: 13,
          statText: '13%',
          gaugeLabel: 'LAND',
          ringColor: '#b91c1c',
          fromTitle: 'MAJOR TERRITORIAL LOSSES',
          fromSub: 'Alsace-Lorraine, Polish Corridor, Saar',
          toTitle: 'HUMAN & ECONOMIC BLOW',
          toSub: '6m Germans abroad, colonies & Anschluss banned',
        },
        vss_stat: '13% Land • 48% Iron • Ban on Anschluss',
        vss_html:
          '<strong>Territorial losses</strong> stripped <strong>Alsace-Lorraine</strong>, the <strong>Polish Corridor</strong>, the <strong>Saar</strong>, overseas <strong>colonies</strong>, and imposed a <strong>ban on Anschluss</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Under Versailles, Germany’s <strong>territorial losses</strong> stripped away 13 per cent of its European land, 10 per cent of its population, and nearly half its iron production. In the west, <strong>Alsace-Lorraine</strong> returned to France, while the rich <strong>Saar</strong> coalfields came under League of Nations control for fifteen years, with France receiving the coal. Belgium gained Eupen-Malmedy, and Denmark won North Schleswig after a local vote.',
          '<span class="para-ref">[3.2]</span> In the east, the <strong>Polish Corridor</strong> gave reborn Poland access to the sea and split East Prussia from mainland Germany. Meanwhile, the port of Danzig became a League Free City. Overseas, Germany lost all its African and Pacific <strong>colonies</strong> as League mandates. Finally, a strict <strong>ban on Anschluss</strong> forbade Germany from ever uniting with German-speaking Austria.',
        ],
      },
      {
        stage: 4,
        date: '1919–1920',
        title: 'Severe Military Restrictions & Demilitarisation',
        tag: '⚔️ DISARMAMENT',
        actor: 'German Reichswehr & Allied Control Commission',
        trigger: '100,000 Army Cap, banning conscription, tanks, submarines, and any air force.',
        desc: 'military restrictions • 100,000 army • no air force/submarines • Rhineland demilitarised',
        connective: 'Stripped Germany of the proud military tradition that had defined Prussian identity for generations.',
        question: 'How did Versailles’s military restrictions leave Germany feeling defenceless?',
        level_4:
          'Versailles cut Germany to a 100,000-man volunteer army with no conscription, tanks, submarines, or air force, capped the navy at six battleships, and kept the Rhineland permanently demilitarised.',
        image: '/images/aqa_conflict_interwar/l02_b4_german_weapons_destroyed_1919.jpg',
        image_alt: 'Archival 1919 photograph of a surrendered Imperial German U-boat submarine beached near Portsmouth after the Armistice',
        caption:
          'A surrendered German submarine beached near Portsmouth in 1919, illustrating the strict disarmament clauses stripping Germany’s U-boat fleet (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '100,000 Army • 0 Planes/Subs • Rhineland',
        vss_html:
          'Strict <strong>military restrictions</strong> imposed a <strong>100,000 army</strong>, banned an <strong>air force</strong> and <strong>submarines</strong>, and left the <strong>Rhineland demilitarised</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> To calm French terror of another invasion, Versailles imposed sweeping <strong>military restrictions</strong>. Germany was limited to a small volunteer <strong>100,000 army</strong> with conscription completely banned. Tanks and armoured cars were outlawed, while the German navy was slashed to just six old battleships and fifteen thousand sailors. Germany was forbidden to possess any <strong>air force</strong> or <strong>submarines</strong>.',
          '<span class="para-ref">[4.2]</span> Along Germany’s exposed western frontier, the treaty left the <strong>Rhineland demilitarised</strong> permanently. No German soldiers, artillery, or forts could be stationed west of the River Rhine or within fifty kilometres of its eastern bank. Allied troops policed the region for fifteen years. Worse still for Germans, none of the victorious Allies disarmed to match Germany’s tiny force.',
        ],
      },
      {
        stage: 5,
        date: 'Jun 1919',
        title: 'The League Covenant & Double Standards',
        tag: '🌐 EXCLUDED FROM PEACE',
        actor: 'Allied Peacemakers & Weimar Germany',
        trigger: 'German Exclusion from the League, confirming resentment of double standards.',
        desc: 'League Covenant • Germany barred • self-determination gap • lasting grievance',
        connective: 'Embedded Germany’s grievances into the same treaty that created the new international peacekeeping order.',
        question: 'Why did Germans see the League clause inside Versailles as hypocritical?',
        level_4:
          'Although the League Covenant formed the opening articles of Versailles to uphold peace, Germany was barred from joining until it proved peaceful, reinforcing German anger that Versailles enforced victors’ justice.',
        image: '/images/aqa_conflict_interwar/atlas/aqa_conflict_interwar_era_1_versailles_1919.svg',
        image_alt: 'Reference map showing 1919 Versailles territorial losses, the demilitarised Rhineland, the Polish Corridor, and successor states',
        caption:
          'Reference Map: Treaty of Versailles territorial changes, the demilitarised Rhineland, the Polish Corridor, and the wider Paris settlement (Hub GIS Studio).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: '✓ ALLIED PROMISE',
          rightHeader: '✗ GERMAN REALITY',
          leftItems: [
            { title: 'Self-Rule', sub: 'Fourteen Points ideal' },
            { title: 'Global League', sub: 'Peace for all nations' },
          ],
          rightItems: [
            { title: '6m Split Away', sub: 'Anschluss & Corridor' },
            { title: 'Germany Barred', sub: 'Called "Victors’ Club"' },
          ],
        },
        vss_stat: 'League Tied to Versailles • Germany Barred',
        vss_html:
          'Placing the League inside Versailles while barring Germany fuelled anger over double standards and fragile peace.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Woodrow Wilson insisted that the Covenant of the League of Nations form the very first twenty-six articles of the Treaty of Versailles. He hoped the new organisation would gradually smooth out any unfair borders once wartime anger cooled. Yet the Allies refused to let Germany join immediately, declaring it must first prove itself a peaceful nation.',
          '<span class="para-ref">[5.2]</span> To bitter German eyes, every part of the settlement reeked of double standards. Poles, Czechs, and Yugoslavs won self-determination, yet millions of German speakers were placed under foreign rule in Poland and Czechoslovakia while Austria was barred from uniting with Germany. Tying the League directly to Versailles ensured that every German attack on the treaty would become an attack on international peace itself.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Article 231 of the Treaty of Versailles (28 June 1919)',
        type: 'text',
        quote:
          'The Allied and Associated Governments affirm and Germany accepts the responsibility of Germany and her allies for causing all the loss and damage to which the Allied and Associated Governments and their nationals have been subjected as a consequence of the war imposed upon them by the aggression of Germany and her allies.',
        provenance: 'Official English text of Article 231, Part VIII (Reparations), Treaty of Versailles, 28 June 1919.',
        question_badge: 'Official Treaty Clause',
        question: 'Why was Article 231 placed at the opening of Part VIII (Reparations) of the Treaty of Versailles?',
        model_answer:
          'Placing Article 231 at the start of the reparations section established Germany’s legal liability for wartime damage, enabling the Allies to demand £6.6 billion in financial compensation.',
        context:
          'American legal advisers originally drafted Article 231 to establish financial liability, but Germans translated it bitterly as the Kriegsschuldfrage (War Guilt Clause).',
        discussion_prompt:
          'Why did Article 231 hurt German national pride even more deeply than the loss of overseas colonies?',
      },
      {
        letter: 'B',
        title: 'German Foreign Minister Ulrich von Brockdorff-Rantzau Protests at Versailles (May 1919)',
        type: 'text',
        quote:
          'We know the full brunt of hate that confronts us here. It is demanded of us that we shall confess ourselves to be the only ones guilty of the war. Such a confession in my mouth would be a lie. Hundreds of thousands of non-combatants have died since 11 November because of the blockade.',
        provenance: 'Adapted from Count Ulrich von Brockdorff-Rantzau’s speech on receiving the draft Treaty of Versailles, 7 May 1919.',
        question_badge: 'German Eyewitness Protest',
        question: 'How does Source B show why Germans rejected the moral authority of Versailles from the start?',
        model_answer:
          'Brockdorff-Rantzau refuses to accept sole war guilt as "a lie" and accuses the Allies of hypocrisy for keeping the deadly naval blockade in place after the November 1918 Armistice.',
        context:
          'Brockdorff-Rantzau remained seated while speaking to the Allies—an act Clemenceau viewed as arrogant defiance—before resigning rather than signing the treaty.',
        discussion_prompt:
          'How useful is Brockdorff-Rantzau’s speech to a historian studying why the Weimar Republic struggled to defend Versailles?',
      },
      {
        letter: 'C',
        title: 'British Newspaper Headline on the Signing of Peace (June 1919)',
        type: 'text',
        quote:
          'Germany’s military tyranny is broken at last. Her army is shrunk to a police force, her U-boats surrendered, and her western frontier cleared of forts. After four years of sacrifice, Europe can finally breathe without fear of Prussian aggression.',
        provenance: 'Adapted from a British conservative daily newspaper editorial published in London, 29 June 1919.',
        question_badge: 'Allied Perspective',
        question: 'Why does Source C welcome the military terms of the Treaty of Versailles so warmly?',
        model_answer:
          'Source C celebrates cutting the German army to 100,000 men, removing submarines, and demilitarising the Rhineland as vital protection against future Prussian military aggression after four years of war.',
        context:
          'In June 1919, most British and French newspapers greeted the military clauses with relief rather than sympathy for defeated Germany.',
        discussion_prompt:
          'Compare Sources B and C: why did German and British audiences judge the exact same treaty so differently in June 1919?',
      },
      {
        letter: 'D',
        title: 'Treaty of Versailles Military Clauses (Articles 159–198, June 1919)',
        type: 'text',
        quote:
          'The German military forces shall be demobilised and reduced to a total not exceeding one hundred thousand men. Universal compulsory military service shall be abolished. The armed forces of Germany must not include any military or naval air forces, nor any submarine vessels.',
        provenance: 'Official summary of Part V (Military, Naval and Air Clauses), Treaty of Versailles, 28 June 1919.',
        question_badge: 'Disarmament Evidence',
        question: 'What specific military capabilities did Articles 159–198 strip from Germany?',
        model_answer:
          'These clauses slashed the German army to 100,000 volunteers, abolished conscription, and completely outlawed any military air force or submarines.',
        context:
          'German army commanders secretly evaded parts of these clauses during the 1920s by training pilots and tank crews inside Soviet Russia under the 1922 Treaty of Rapallo.',
        discussion_prompt:
          'Why did restricting Germany to a 100,000-man army while neighbours kept large armies become a powerful propaganda weapon for German nationalists?',
      },
      {
        letter: 'E',
        title: 'A Resident of Danzig Writes About the Polish Corridor (1920)',
        type: 'text',
        quote:
          'Our town has been cut free from Berlin and placed under a League Commissioner so Polish ships can reach the Baltic. Nine out of ten neighbours here speak German, yet nobody ever asked us to vote on our future.',
        provenance: 'Adapted from a petition sent by German-speaking civic leaders in the Free City of Danzig to Geneva, 1920.',
        question_badge: 'Local Human Impact',
        question: 'What grievance does Source E highlight about the territorial settlement in eastern Germany?',
        model_answer:
          'Source E highlights resentment that overwhelmingly German-speaking Danzig was separated from Germany without a plebiscite to give Poland Baltic Sea access via the Polish Corridor.',
        context:
          'Danzig’s status as a Free City remained one of the sharpest territorial flashpoints of the inter-war years—and became Hitler’s pretext for invading Poland in September 1939.',
        discussion_prompt:
          'Why was it impossible for the Big Three to give Poland sea access without angering German speakers in Danzig and East Prussia?',
      },
    ],
    vocab: [
      { term: 'Diktat', definition: 'German term meaning "dictated peace", condemning Versailles because Germany was barred from negotiating its terms.' },
      { term: 'Article 231', definition: 'The War Guilt clause forcing Germany and its allies to accept full legal responsibility for starting the First World War.' },
      { term: 'Alsace-Lorraine', definition: 'Rich border territory seized by Germany in 1871 and returned to France under the 1919 Treaty of Versailles.' },
      { term: 'Polish Corridor', definition: 'A strip of former German land granted to reborn Poland for Baltic Sea access, separating East Prussia from Germany.' },
      { term: 'Saar Basin', definition: 'A coal-rich industrial border region placed under League of Nations control for fifteen years, with coal output going to France.' },
      { term: 'Anschluss', definition: 'Political union between Germany and German-speaking Austria, strictly forbidden by the Treaty of Versailles.' },
      { term: 'Rhineland', definition: 'Germany’s strategic western border region along the River Rhine, permanently demilitarised under the Treaty of Versailles.' },
      { term: 'Conscription', definition: 'Compulsory military service for citizens, outlawed in Germany under Versailles’s 100,000-man volunteer army cap.' },
    ],
    vocab_cloze_text:
      'Outraged Germans branded Versailles a [Diktat] because [Article 231] forced sole war guilt onto them. Territorially, Germany lost [Alsace-Lorraine] to France, yielded coal from the [Saar Basin], saw East Prussia split by the [Polish Corridor], and faced a ban on [Anschluss] with Austria. Militarily, [Conscription] was banned and the western [Rhineland] was permanently demilitarised.',
    do_now: [],
    quiz: [
      { stage: 1, q: 'In which palace room was the Treaty of Versailles signed on 28 June 1919?', options: ['The Hall of Mirrors', 'The Palace of Westminster', 'The Palais Wilson', 'The Reichstag Chamber'], a: 'The Hall of Mirrors', explanation: 'Allied leaders chose the Hall of Mirrors symbolically because the German Empire had been proclaimed there in 1871.' },
      { stage: 1, q: 'What did Germans mean when they called the Treaty of Versailles a "Diktat"?', options: ['A dictated peace imposed without negotiation', 'A fair alliance between equals', 'A democratic referendum', 'A secret trade deal'], a: 'A dictated peace imposed without negotiation', explanation: 'German delegates were excluded from Paris talks and ordered to sign 440 clauses or face invasion.' },
      { stage: 1, q: 'How many clauses were contained inside the Treaty of Versailles?', options: ['440 clauses', '14 clauses', '26 clauses', '100 clauses'], a: '440 clauses', explanation: 'The massive 440-clause treaty redrew borders, cut armed forces, and established the League of Nations.' },
      { stage: 1, q: 'What immediate threat forced Germany’s government to sign Versailles in June 1919?', options: ['The continued blockade and threat of renewed Allied invasion', 'A Japanese naval attack on Berlin', 'An American offer to cancel all debt', 'A Soviet invasion of Paris'], a: 'The continued blockade and threat of renewed Allied invasion', explanation: 'Facing starvation under the naval blockade and Allied armies ready to advance, Berlin felt forced to sign.' },
      { stage: 2, q: 'Which clause of the Treaty of Versailles forced Germany to accept sole War Guilt?', options: ['Article 231', 'Article 48', 'Article 16', 'Article 10'], a: 'Article 231', explanation: 'Article 231 pinned full responsibility for wartime loss and damage onto Germany and its allies.' },
      { stage: 2, q: 'What total reparations figure did the Allied commission fix for Germany in 1921?', options: ['£6.6 billion', '£660 million', '£100 million', '£20 billion'], a: '£6.6 billion', explanation: 'The 1921 commission set reparations at £6.6 billion (132 billion gold marks), payable until 1984.' },
      { stage: 2, q: 'Why was Article 231 legally essential to Allied leaders in 1919?', options: ['It was the legal mechanism for financial compensation', 'It created the Free City of Danzig', 'It established the 100,000 army cap', 'It banned German submarines'], a: 'It was the legal mechanism for financial compensation', explanation: 'Without Germany admitting legal guilt for wartime damage, the Allies lacked a legal basis to demand reparations.' },
      { stage: 2, q: 'Until which year were Germany’s £6.6 billion reparations instalments scheduled to run?', options: ['1984', '1929', '1935', '1950'], a: '1984', explanation: 'The original 1921 repayment schedule stretched across generations until 1984.' },
      { stage: 3, q: 'What percentage of its European land did Germany lose under the Treaty of Versailles?', options: ['13 per cent', '50 per cent', '2 per cent', '35 per cent'], a: '13 per cent', explanation: 'Versailles removed 13 per cent of Germany’s European land, 10 per cent of its people, and nearly half its iron.' },
      { stage: 3, q: 'For how many years was the coal-rich Saar region placed under League of Nations control?', options: ['Fifteen years', 'Five years', 'Fifty years', 'Two years'], a: 'Fifteen years', explanation: 'France took Saar coal for fifteen years before a 1935 plebiscite let residents vote on their future.' },
      { stage: 3, q: 'Which territorial change split East Prussia off from mainland Germany?', options: ['The Polish Corridor', 'The Rhineland', 'Alsace-Lorraine', 'North Schleswig'], a: 'The Polish Corridor', explanation: 'The Polish Corridor gave newly restored Poland access to the Baltic Sea while separating East Prussia.' },
      { stage: 3, q: 'What did the Versailles ban on "Anschluss" strictly forbid?', options: ['Germany ever uniting with German-speaking Austria', 'German trade with Britain', 'French mining in the Saar', 'German membership of the ILO'], a: 'Germany ever uniting with German-speaking Austria', explanation: 'The Allies banned Anschluss to stop Germany expanding its population and power by absorbing Austria.' },
      { stage: 4, q: 'What maximum size was set for the German volunteer army under Versailles?', options: ['100,000 men', '500,000 men', '1,000,000 men', '10,000 men'], a: '100,000 men', explanation: 'Versailles cut Germany to a 100,000-man volunteer army and abolished conscription.' },
      { stage: 4, q: 'Which weapons were completely forbidden to Germany under Versailles’s military clauses?', options: ['Tanks, submarines, and an air force', 'Rifles and bayonets', 'All merchant ships and railways', 'Police batons and horses'], a: 'Tanks, submarines, and an air force', explanation: 'Germany was banned from owning tanks, submarines, or any military air force, and capped at six battleships.' },
      { stage: 4, q: 'What special restriction applied permanently to Germany’s western Rhineland border?', options: ['It was permanently demilitarised with no German troops or forts', 'It was annexed directly into Britain', 'It became an independent kingdom under Austria', 'It was reserved for German tank exercises'], a: 'It was permanently demilitarised with no German troops or forts', explanation: 'No German soldiers or forts were allowed in the Rhineland, while Allied troops occupied it for fifteen years.' },
      { stage: 4, q: 'How many battleships was the post-Versailles German navy permitted to keep?', options: ['Six old battleships', 'Fifty dreadnoughts', 'Zero ships of any kind', 'Twenty-four submarines'], a: 'Six old battleships', explanation: 'Germany’s navy was limited to six battleships, 15,000 sailors, and zero submarines.' },
      { stage: 5, q: 'Where did Woodrow Wilson insist the Covenant of the League of Nations be placed?', options: ['As the first twenty-six articles of the Treaty of Versailles', 'Inside a separate secret treaty with Russia', 'At the end of the 1925 Locarno Pact', 'Inside the German Weimar Constitution'], a: 'As the first twenty-six articles of the Treaty of Versailles', explanation: 'Placing the League Covenant at the start of Versailles bound the League to enforcing the treaty.' },
      { stage: 5, q: 'Why was Germany barred from joining the League of Nations immediately in 1919?', options: ['Allies insisted Germany first prove itself a peaceful nation', 'Wilson banned all European countries from joining', 'Germany had already joined in 1918', 'Switzerland refused to host German diplomats'], a: 'Allies insisted Germany first prove itself a peaceful nation', explanation: 'Excluding defeated Germany reinforced German resentment that the League was a "victors’ club".' },
      { stage: 5, q: 'Why did Germans accuse the peacemakers of double standards over self-determination?', options: ['Millions of German speakers were placed under foreign rule while Anschluss was banned', 'Poland was abolished in 1919', 'France lost Alsace-Lorraine to Germany', 'All German colonies voted to stay German'], a: 'Millions of German speakers were placed under foreign rule while Anschluss was banned', explanation: 'Poles and Czechs gained states while Germans in Danzig, Poland, Czechoslovakia, and Austria were denied union.' },
      { stage: 5, q: 'Which groups were placed under foreign rule in Poland and Czechoslovakia despite self-determination?', options: ['Millions of German speakers', 'British sailors', 'French factory owners', 'American diplomats'], a: 'Millions of German speakers', explanation: 'Millions of German speakers were placed under Polish and Czech rule, fuelling anger at double standards.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'B',
        question: 'Source B opposes the terms of the Treaty of Versailles. How do you know? Explain your answer using Source B and your contextual knowledge. [4 marks]',
        tier_l1: 'Source B opposes Versailles because the German minister says it would be a lie to admit Germany started the war and complains about people dying.',
        tier_l2: 'Source B clearly opposes Versailles because Count Brockdorff-Rantzau calls confessing sole war guilt "a lie" and condemns the Allied blockade killing civilians after 11 November 1918. From contextual knowledge, Germans furiously rejected Article 231 War Guilt and saw Versailles as an unjust Diktat.',
        tier_l4:
          '<p>Source B fiercely opposes the Treaty of Versailles by rejecting both its moral verdict and the Allied methods used to enforce it. Receiving the draft treaty in May 1919, German Foreign Minister Brockdorff-Rantzau denounces the demand to confess sole war guilt as "a lie" and exposes Allied hypocrisy by pointing to hundreds of thousands of civilians still dying under the post-Armistice naval blockade. From contextual knowledge, Germans viewed Article 231 as a national humiliation designed to justify £6.6 billion in reparations, and resented being barred from negotiations so that Versailles felt like an imposed Diktat.</p>',
      },
      q2: {
        type: 'aqa_utility_12',
        marks: 12,
        sourceRefs: ['B', 'C'],
        question: 'How useful are Sources B and C to a historian studying reactions to the Treaty of Versailles in 1919? Explain your answer using Sources B and C and your contextual knowledge. [12 marks]',
        tier_l1: 'Source B is useful because it shows a German leader hating War Guilt. Source C is useful because a British newspaper likes cutting the German army. Both are biased so they are limited.',
        tier_l2: 'Source B is useful because Brockdorff-Rantzau’s May 1919 speech captures authentic German fury at Article 231 War Guilt and the continuing naval blockade, which matches how Weimar citizens called Versailles a Diktat. Its provenance as Germany’s lead delegate makes it one-sided—he ignores German wartime destruction in France—yet this bias is valuable for understanding German outrage. Source C is useful because the June 1919 London editorial shows British public relief at the 100,000 army cap, U-boat ban, and demilitarised Rhineland. However, it reflects conservative relief rather than private warnings like Lloyd George’s Fontainebleau Memorandum. Together, they reveal the stark divide between victors and defeated.',
        tier_l4:
          '<p>Source B is highly useful to a historian studying German reactions to Versailles in 1919 because it captures raw, immediate outrage from Germany’s chief delegate on receiving the draft terms. Brockdorff-Rantzau’s furious rejection of sole guilt as "a lie" directly reflects widespread German hatred of Article 231, which Germans saw as a false moral stain used to justify £6.6 billion in reparations. His reference to civilians dying under the post-Armistice blockade is historically accurate and explains why Weimar politicians felt blackmailed into signing a "Diktat". In provenance, Brockdorff-Rantzau is clearly speaking defensively to win international sympathy and omits Germany’s own brutal 1918 Treaty of Brest-Litovsk against Russia; yet rather than ruining utility, this partisan tone proves how deeply the peace poisoned German attitudes from day one.</p><p>Source C is equally valuable because it reveals the contrasting Allied mindset immediately after signing on 28 June 1919. The editorial accurately highlights core military restrictions—shrinking the army to 100,000 volunteers, removing submarines, and demilitarising the Rhineland—and explains why weary British citizens mourning 750,000 empire dead viewed disarmament as vital protection against Prussian militarism rather than vindictive cruelty. Because it comes from a conservative London daily newspaper celebrating victory, its purpose is to reassure patriotic readers rather than examine German economic suffering or Lloyd George’s private March 1919 Fontainebleau warnings about future German resentment. Naturally, written in June 1919, it only reflects British optimism at that exact moment.</p><p>Taken together, Sources B and C are exceptionally useful because they expose the irreconcilable gulf at the heart of 1919 peacemaking: the very disarmament clauses that Source C praised as essential European security were experienced in Source B as humiliating victors’ justice, explaining why Versailles bred lasting inter-war tension.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"Territorial losses were the main reason Germans hated the Treaty of Versailles." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'Germans hated losing land like the Polish Corridor and Alsace-Lorraine. They also hated paying £6.6 billion in reparations, War Guilt, and having only 100,000 soldiers.',
        tier_l2: 'Territorial losses certainly angered Germans because Versailles stripped 13% of European land, returned Alsace-Lorraine to France, split East Prussia via the Polish Corridor, and banned Anschluss with Austria. However, Article 231 War Guilt and £6.6 billion reparations caused huge outrage because Germans felt blamed unfairly and feared economic ruin. Military restrictions—a 100,000 army, no air force or submarines, and a demilitarised Rhineland—also humiliated a proud military nation. Overall, War Guilt and the Diktat process were even more hated because they underpinned every other penalty.',
        tier_l4:
          '<p>Territorial losses were undoubtedly a bitter source of German hatred toward the Treaty of Versailles. Stripping away 13 per cent of Germany’s European land, 10 per cent of its population, and nearly half its iron production dealt both an economic and emotional blow. Returning Alsace-Lorraine to France and placing the coal-rich Saar under League control for fifteen years crippled western industry. Even more infuriating was the east, where the Polish Corridor severed East Prussia from mainland Germany and turned German-speaking Danzig into a League Free City, while a strict ban on Anschluss forbade union with Austria. Because Woodrow Wilson had promised national self-determination, placing six million German speakers under foreign rule convinced citizens that Versailles applied shameless double standards.</p><p>Yet for millions of Germans, Article 231 (War Guilt) and the linked £6.6 billion reparations bill provoked even deeper fury. Most Germans had been led by wartime propaganda to believe Germany fought a defensive war and that Russia and rival alliances shared blame. Being forced to sign sole responsibility for all wartime destruction stung national pride far more sharply than losing distant African colonies. Crucially, Article 231 provided the legal trigger for the 1921 reparations bill of £6.6 billion payable until 1984, threatening to bankrupt a war-weary republic already stripped of coalmines, railways, and merchant ships.</p><p>Military restrictions formed a third powerful grievance. Slashing the proud German army to 100,000 volunteers, abolishing conscription, outlawing tanks, submarines, and any air force, and leaving the Rhineland permanently demilitarised left Germany feeling exposed to heavily armed neighbours like France and Poland. Because the victorious Allies did not disarm in return, nationalist officers and veterans felt defenceless and humiliated, feeding violent right-wing hatred of the young Weimar Republic.</p><p>Most importantly, all three grievances were fused together by the process of the "Diktat" itself. Because German delegates were barred from Paris talks and threatened with renewed invasion while the British blockade continued, Germans rejected the entire 440-clause settlement as imposed victors’ justice rather than a negotiated peace.</p><p>Overall, while territorial losses—especially the Polish Corridor and the ban on Anschluss—created the most visible map grievances that extremists later exploited, they were not the sole or primary trigger of hatred in 1919. Article 231 War Guilt and £6.6 billion reparations were the deepest immediate source of outrage because War Guilt dishonoured the whole nation while legally fastening economic punishment onto future generations.</p>',
      },
    },
    four_corners: {
      prompt: 'Which term of the Treaty of Versailles did the most damage to lasting peace in Europe?',
      corners: [
        { label: 'Article 231 & £6.6bn', summary: 'National humiliation paired with crippling inter-generational debt.' },
        { label: 'Territorial Losses', summary: 'Polish Corridor, Danzig, and banned Anschluss split 6m Germans.' },
        { label: 'Military Cuts', summary: 'One-sided 100,000 cap and demilitarised Rhineland bred fury.' },
        { label: 'The Diktat Process', summary: 'Excluding Germany made every clause seem illegitimate.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 3 (KT 1.3): Reactions to Versailles & Wider Peace Settlements (1919–1923)
  // ==========================================================================
  {
    id: 'lesson_1_3',
    num: '03',
    ktNum: 1,
    prefix: 'KT 1.3',
    thematic_strand: 'Peacemaking & International Diplomacy',
    title: 'KT 1.3: Reactions to Versailles: German Outrage, Allied Disagreements & Wider Treaties (1919–1923)',
    enquiry: 'Why did the Treaty of Versailles and the wider peace settlements leave Europe bitterly divided?',
    datesBadge: '1919–1923',
    topicLabel: 'Part 1 (KT1): Peacemaking, 1918–1919',
    specification_anchor:
      '1.3 Reactions and satisfaction of the Allies and Germany; 1.4 Wider settlement: German outrage and impact on the Weimar Republic; Mixed Allied reactions: why Clemenceau, Lloyd George, and Wilson were each partly satisfied and partly dissatisfied; Other peace treaties (Saint-Germain, Trianon, Neuilly, Sèvres) and the creation of new European states.',
    learning_objective:
      'Explain German outrage and its impact on the Weimar Republic, analyse mixed Allied reactions among the Big Three, and examine the other peace treaties (Saint-Germain, Trianon, Neuilly, Sèvres).',
    banner_image: '/images/aqa_conflict_interwar/l03_banner_paris_treaties_1919.jpg',
    banner_caption:
      'Official ratification document of the Treaty of Saint-Germain-en-Laye (1919), which dismantled the Austro-Hungarian Empire alongside Versailles (CC BY-SA 4.0).',
    bridges: ['German Outrage', 'Ruhr & Weimar', 'Allied Splits', 'Wider Treaties', 'New States'],
    stages: [
      {
        stage: 1,
        date: '1919–1920',
        title: 'German Outrage & Blow to the Weimar Republic',
        tag: '🔥 GERMAN OUTRAGE',
        actor: 'Weimar Politicians, Nationalist Veterans & German Public',
        trigger: 'Dolchstoss Myth, smearing democratic ministers as "November Criminals".',
        desc: 'German outrage • Weimar Republic • Kapp Putsch • political assassinations',
        connective: 'Poisoned Germany’s brand-new democracy from birth and fuelled right-wing violence in the streets.',
        question: 'How did German outrage over Versailles damage the young Weimar Republic?',
        level_4:
          'German outrage smeared Weimar democrats as "November Criminals", sparking protests, the 1920 Kapp Putsch by angry Freikorps veterans, and hundreds of right-wing political assassinations.',
        image: '/images/aqa_conflict_interwar/l03_b1_german_protest_versailles_1919.jpg',
        image_alt: '1919 archival photograph of a mass crowd demonstrating outside the Berlin Reichstag building in protest against the Treaty of Versailles',
        caption:
          'Mass crowd gathering outside the Reichstag in Berlin in May 1919 to protest the harsh draft terms of the Treaty of Versailles (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1920 Kapp Putsch • "November Criminals"',
        vss_html:
          'Fierce <strong>German outrage</strong> destabilised the young <strong>Weimar Republic</strong>, fuelling the 1920 Kapp Putsch and nationalist violence.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> News of the signed treaty sparked an explosion of <strong>German outrage</strong> from left to right. Crowds packed streets outside the Berlin Reichstag waving black-bordered protest banners, while newspapers swore never to forget the shame of 28 June 1919. At Scapa Flow in Scotland, German naval officers deliberately sank their own interned High Seas Fleet rather than surrender it.',
          '<span class="para-ref">[1.2]</span> This fury dealt a lasting blow to the fragile <strong>Weimar Republic</strong>. Army generals and nationalists spread the false "stab in the back" myth, branding the democratic politicians who signed the armistice and Versailles as traitorous "November Criminals". In March 1920, right-wing Freikorps soldiers even marched into Berlin in the Kapp Putsch, while extremists murdered over three hundred moderate politicians.',
        ],
      },
      {
        stage: 2,
        date: '1923',
        title: 'Reparations Default, Ruhr Crisis & Hyperinflation',
        tag: '🏭 1923 RUHR CRISIS',
        actor: 'French/Belgian Troops, Ruhr Workers & German Savers',
        trigger: 'January 1923 Ruhr Occupation, when Germany fell behind on reparations.',
        desc: 'reparations crisis • French Ruhr occupation • passive resistance • hyperinflation',
        connective: 'Demonstrated how Versailles’s financial terms could push central Europe to the brink of collapse.',
        question: 'How did unpaid reparations trigger Germany’s 1923 Ruhr and hyperinflation crisis?',
        level_4:
          'When Germany fell behind on reparations in January 1923, French and Belgian troops occupied the industrial Ruhr; Weimar funded striking workers by printing banknotes, triggering devastating hyperinflation.',
        image: '/images/aqa_conflict_interwar/l03_b2_ruhr_occupation_1923.jpg',
        image_alt: '1923 archival photograph of armed French troops occupying the German industrial city of Dortmund in the Ruhr valley',
        caption:
          'French soldiers marching through the Ruhr industrial heartland in 1923 after Germany fell behind on Versailles reparations (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'THE 1923 VERSAILLES ECONOMIC SHOCKWAVE',
          steps: [
            { label: 'Default', sub1: 'Missed timber/coal', sub2: 'Jan 1923' },
            { label: 'Ruhr Seized', sub1: 'France & Belgium', sub2: 'Workers strike' },
            { label: 'Hyperinflation', sub1: 'Banknotes printed', sub2: 'Savings wiped out' },
          ],
        },
        vss_stat: 'Jan 1923 Ruhr • 200bn-Mark Bread',
        vss_html:
          'Unpaid reparations triggered the 1923 French Ruhr occupation, strikes, and <strong>hyperinflation</strong> that deepened hatred of Versailles.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Tensions over reparations erupted dramatically in January 1923. Struggling with post-war debts, Germany fell behind on coal and timber deliveries owed to France. Determined to enforce Versailles strictly, sixty thousand French and Belgian soldiers marched into the Ruhr—Germany’s richest industrial valley—to seize goods directly from factories and coalmines.',
          '<span class="para-ref">[2.2]</span> Unable to fight back with its tiny army, the Weimar government ordered Ruhr workers onto "passive resistance" strikes and printed trillions of paper marks to pay their wages. The German currency collapsed into ruinous hyperinflation: by November 1923 a loaf of bread cost 200 billion marks. Middle-class savings vanished overnight, convincing millions that Versailles was destroying their lives—and tempting Adolf Hitler into his failed Munich Putsch.',
        ],
      },
      {
        stage: 3,
        date: '1919–1920',
        title: 'Mixed Allied Reactions Among the Big Three',
        tag: '⚖️ MIXED ALLIED REACTIONS',
        actor: 'Clemenceau, Lloyd George, Wilson & the US Senate',
        trigger: 'US Senate Rejection (1919–20), refusing to ratify Versailles or join the League.',
        desc: 'mixed Allied reactions • partly satisfied • partly dissatisfied • US Senate rejection',
        connective: 'Left the wartime alliance fractured, with the USA retreating into isolation and Britain questioning French harshness.',
        question: 'Why were Clemenceau, Lloyd George, and Wilson each only partly satisfied?',
        level_4:
          'Each leader had mixed Allied reactions: Clemenceau gained Alsace-Lorraine yet lost an independent Rhineland; Lloyd George saved the Royal Navy yet feared a harsh peace; Wilson won his League yet the US Senate rejected Versailles.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Allied Verdict Scorecard (1919–20)',
          title: 'Why None of the Big Three Left Paris Fully Satisfied',
          default_index: 0,
          caption: 'Explore what pleased and frustrated each victorious leader when the Treaty of Versailles was signed.',
          steps: [
            {
              tab_label: '1. Clemenceau',
              date: 'Voted Out (Jan 1920)',
              badge: 'Too Soft?',
              color: '#b91c1c',
              title: 'France: Partly Satisfied, Deeply Anxious',
              prose:
                'Pleased to regain Alsace-Lorraine, Saar coal, and German disarmament, yet furious that Germany stayed united and the USA later dropped its security guarantee—voters rejected him in 1920.',
            },
            {
              tab_label: '2. Lloyd George',
              date: 'Hero’s Welcome',
              badge: 'Fears Next War',
              color: '#b45309',
              title: 'Britain: Public Relief, Private Doubt',
              prose:
                'Satisfied that Germany’s fleet and colonies were gone and British trade could recover, yet privately dissatisfied that millions of Germans under Polish rule threatened future peace.',
            },
            {
              tab_label: '3. Wilson',
              date: 'Senate Rejection',
              badge: 'Broken Dream',
              color: '#0284c7',
              title: 'USA: Won the League, Lost Congress',
              prose:
                'Proud to anchor the League Covenant inside Versailles, yet bitterly dissatisfied by European colonial grabs—and shattered when the Republican US Senate refused to ratify the treaty.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: '✓ PARTLY SATISFIED',
          rightHeader: '✗ PARTLY DISSATISFIED',
          leftItems: [
            { title: 'Clemenceau & UK', sub: 'Alsace, Navy, Colonies' },
            { title: 'Wilson’s League', sub: 'Covenant inside treaty' },
          ],
          rightItems: [
            { title: 'French Voters', sub: 'Felt Versailles too mild' },
            { title: 'US Senate Vote', sub: 'USA rejected treaty!' },
          ],
        },
        vss_stat: 'Clemenceau Voted Out • US Senate Rejects',
        vss_html:
          '<strong>Mixed Allied reactions</strong> meant Clemenceau, Lloyd George, and Wilson were each <strong>partly satisfied</strong> and <strong>partly dissatisfied</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Surprisingly, the treaty also produced <strong>mixed Allied reactions</strong>: Clemenceau, Lloyd George, and Wilson were each <strong>partly satisfied</strong> and <strong>partly dissatisfied</strong>. Georges Clemenceau celebrated regaining Alsace-Lorraine, Saar coal, and a tiny German army. Yet angry French voters felt he had been too soft for letting Germany remain united, and voted him out of office in January 1920.',
          '<span class="para-ref">[3.2]</span> David Lloyd George returned to London to cheering crowds, pleased that Germany’s navy was gone and Britain’s empire had grown—yet privately convinced harsh eastern borders would cause another war. Woodrow Wilson suffered the cruellest blow. Though proud his League sat in the treaty, he disliked Allied greed over colonies, and in 1919–20 the isolationist US Senate stunned Europe by refusing to ratify Versailles at all.',
        ],
      },
      {
        stage: 4,
        date: '1919–1920',
        title: 'The Other Peace Treaties: Saint-Germain, Trianon, Neuilly & Sèvres',
        tag: '🗺️ WIDER SETTLEMENT',
        actor: 'Austria, Hungary, Bulgaria & the Ottoman Empire',
        trigger: 'Four Sister Treaties, dismantling Germany’s defeated wartime allies.',
        desc: 'other peace treaties • Saint-Germain • Trianon • Neuilly • Sèvres',
        connective: 'Applied Versailles’s harsh template across central Europe, the Balkans, and the Middle East.',
        question: 'How did the other peace treaties punish Germany’s defeated wartime allies?',
        level_4:
          'Four other peace treaties broke up Germany’s allies: Saint-Germain (Austria) and Trianon (Hungary) dismantled Austria-Hungary, Neuilly trimmed Bulgaria, and Sèvres broke apart the Ottoman Empire until Turkey forced Lausanne in 1923.',
        image: '/images/aqa_conflict_interwar/l03_b4_masaryk_czechoslovakia_1918.jpg',
        image_alt: '1918 Czech historical illustration showing crowds taking the National Oath in Prague for Czechoslovak independence',
        caption:
          'Czech citizens proclaiming national independence in Prague (1918), symbolising the birth of new European states from the shattered Austro-Hungarian Empire (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'THE FOUR OTHER PARIS PEACE TREATIES',
          steps: [
            { label: 'St-Germain', sub1: 'Austria (1919)', sub2: 'Army 30k, no union' },
            { label: 'Trianon', sub1: 'Hungary (1920)', sub2: 'Lost 70% land' },
            { label: 'Neuilly/Sèvres', sub1: 'Bulgaria (1919)', sub2: 'Ottomans (1920)' },
          ],
        },
        vss_stat: '4 Sister Treaties • Empires Dismantled',
        vss_html:
          'The <strong>other peace treaties</strong>—<strong>Saint-Germain</strong>, <strong>Trianon</strong>, <strong>Neuilly</strong>, and <strong>Sèvres</strong>—dismantled Germany’s defeated wartime allies.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Versailles was only the first of five <strong>other peace treaties</strong> drafted in Paris suburbs to settle the wider war. The Treaty of <strong>Saint-Germain</strong> (September 1919) formally broke up the Austro-Hungarian Empire, shrinking Austria to a tiny landlocked state with a 30,000-man army and no union with Germany. The Treaty of <strong>Trianon</strong> (June 1920) stripped Hungary of over two-thirds of its territory and three million ethnic Hungarians.',
          '<span class="para-ref">[4.2]</span> In the Balkans, the Treaty of <strong>Neuilly</strong> (November 1919) cut Bulgaria’s army to 20,000 men and removed its Aegean coastline. Finally, the Treaty of <strong>Sèvres</strong> (August 1920) carved up the Ottoman Empire, handing Arab provinces to Britain and France as mandates. Outraged Turkish nationalists under Mustafa Kemal rebelled, forcing the Allies to replace Sèvres with the fairer Treaty of Lausanne in 1923.',
        ],
      },
      {
        stage: 5,
        date: '1919–1923',
        title: 'New European States & Unresolved Minority Flashpoints',
        tag: '🚩 NEW STATES & MINORITIES',
        actor: 'Poland, Czechoslovakia, Yugoslavia & Ethnic Minorities',
        trigger: 'Patchwork Borders, leaving millions of minorities inside fragile new states.',
        desc: 'new European states • Czechoslovakia • Yugoslavia • minority tensions',
        connective: 'Created vibrant democratic hopes alongside ethnic flashpoints—like the Sudetenland—that dictators later exploited.',
        question: 'Why did the creation of new European states still leave dangerous tensions?',
        level_4:
          'Although new European states like Poland, Czechoslovakia, and Yugoslavia fulfilled self-determination for millions, mixed populations left over three million Germans in Czechoslovakia’s Sudetenland and Hungarians abroad, breeding border disputes.',
        image: '/images/aqa_conflict_interwar/l04_b2_danzig_free_city_1920.jpg',
        image_alt: '1920 archival postage stamp overprinted Danzig on a German Germania issue marking the new Free City of Danzig',
        caption:
          'A 1920 postage stamp overprinted "Danzig" on a German stamp, symbolising the contested new post-war borders carved across central Europe (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '9 New States • 3m Sudeten Germans',
        vss_html:
          'Creating <strong>new European states</strong> like Poland and Czechoslovakia freed millions, yet left bitter ethnic minorities across fragile borders.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Out of the wreckage of four fallen empires, the Paris peacemakers confirmed the birth of <strong>new European states</strong>. Poland returned to the map after more than a century of partition, while Czechoslovakia and Yugoslavia emerged as ambitious new nations alongside Finland, Estonia, Latvia, and Lithuania. For millions of Poles, Czechs, and Slovaks, 1919 marked long-awaited freedom from imperial rule.',
          '<span class="para-ref">[5.2]</span> Yet Europe’s tangled ethnic map made neat borders impossible. To give Czechoslovakia defensible mountain frontiers and vital factories, peacemakers placed over three million German speakers inside its western Sudetenland border. Meanwhile, weak economies and tariff walls divided former Austro-Hungarian markets. These new states—sandwiched between a resentful Germany and Communist Russia—would become the exact flashpoints of the late 1930s.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'German Newspaper "Deutsche Zeitung" on the Signing of Versailles (28 June 1919)',
        type: 'text',
        quote:
          'Today in the Hall of Mirrors the disgraceful treaty is being signed. Do not forget it! The German people will, with unceasing labour, press forward to reconquer the place among the nations to which it is entitled. Then will come vengeance for the shame of 1919.',
        provenance: 'Front-page editorial in the German nationalist newspaper Deutsche Zeitung, 28 June 1919.',
        question_badge: 'Nationalist Outrage',
        question: 'What does Source A reveal about how German nationalists reacted to Versailles on the day it was signed?',
        model_answer:
          'Source A reveals immediate vows of "vengeance for the shame of 1919", showing that German nationalists refused to accept Versailles as permanent and pledged to overturn it from the very day of signing.',
        context:
          'Right-wing German newspapers and veteran groups immediately targeted Weimar democrats as traitors, creating fertile ground for extremist movements.',
        discussion_prompt:
          'How does Source A help explain why Hitler’s later promise to smash Versailles appealed to many conservative Germans?',
      },
      {
        letter: 'B',
        title: 'French Marshal Ferdinand Foch’s Famous Warning (June 1919)',
        type: 'text',
        quote:
          'This is not a peace. It is an armistice for twenty years. By refusing to separate the Rhineland permanently from Germany, our allies have left France exposed the moment Germany recovers her strength.',
        provenance: 'Adapted from remarks by Allied Supreme Commander Marshal Ferdinand Foch upon reading the final Treaty of Versailles, June 1919.',
        question_badge: 'French Dissatisfaction',
        question: 'Why did Marshal Foch fear in Source B that Versailles was too soft rather than too harsh?',
        model_answer:
          'Foch argued that leaving the Rhineland part of Germany meant France remained vulnerable once Germany rebuilt, predicting with uncanny accuracy that the peace would last only twenty years.',
        context:
          'Many French citizens agreed with Foch; they blamed Clemenceau for compromising with Wilson and Lloyd George and voted Clemenceau out of office in January 1920.',
        discussion_prompt:
          'How does Foch’s complaint prove that Germans were not the only Europeans dissatisfied with Versailles in 1919?',
      },
      {
        letter: 'C',
        title: 'US Senator Henry Cabot Lodge Opposes the Treaty of Versailles (August 1919)',
        type: 'text',
        quote:
          'I have loved but one flag and I cannot share that devotion with the mongrel banner invented for a League. We must not commit American soldiers to fight in endless European border quarrels decided by foreign statesmen in Geneva.',
        provenance: 'Adapted from a speech by Republican Senator Henry Cabot Lodge in the US Senate, 12 August 1919.',
        question_badge: 'American Isolationism',
        question: 'Why did Senator Lodge urge the US Senate to reject the Treaty of Versailles in Source C?',
        model_answer:
          'Lodge feared that joining Wilson’s League of Nations would drag American troops into future European border wars without the US Congress’s consent.',
        context:
          'Despite Woodrow Wilson’s exhausting nationwide speaking tour, the Republican-led Senate rejected the Treaty of Versailles in November 1919 and again in March 1920.',
        discussion_prompt:
          'How did the US Senate’s rejection weaken BOTH French security and the newly created League of Nations?',
      },
      {
        letter: 'D',
        title: 'A Hungarian Protest Poster Against the Treaty of Trianon (1920)',
        type: 'text',
        quote:
          'No! No! Never! Two-thirds of our historic homeland and three million Hungarian brothers and sisters have been torn away and handed to neighbouring states without their consent. Hungary cannot live dismembered.',
        provenance: 'Adapted from Hungarian civic protest leaflets circulated in Budapest following the Treaty of Trianon, June 1920.',
        question_badge: 'Wider Peace Treaties',
        question: 'How does Source D show that resentment of the Paris peace stretched far beyond Germany?',
        model_answer:
          'Source D demonstrates intense Hungarian outrage over the Treaty of Trianon stripping two-thirds of Hungary’s land and leaving three million ethnic Hungarians outside its borders.',
        context:
          'Revisionist anger over Trianon later pushed Hungary into alliance with Fascist Italy and Nazi Germany during the 1930s.',
        discussion_prompt:
          'Why do historians warn students never to focus solely on Versailles when explaining inter-war European instability?',
      },
      {
        letter: 'E',
        title: 'President Tomáš Masaryk Welcomes Czechoslovak Independence (1919)',
        type: 'text',
        quote:
          'After three centuries under Habsburg imperial rule, our people stand free as a democratic republic. We pledge to build a prosperous state where Czechs, Slovaks, and German-speaking citizens alike enjoy parliamentary rights.',
        provenance: 'Adapted from an address by President Tomáš Garrigue Masaryk to the new Czechoslovak National Assembly in Prague, 1919.',
        question_badge: 'New Successor States',
        question: 'How does Source E offer a much more positive view of the 1919 Paris settlement?',
        model_answer:
          'Source E shows that for formerly subject peoples like Czechs and Slovaks, the dismantling of Austria-Hungary brought genuine liberation and an opportunity to build parliamentary democracy.',
        context:
          'Czechoslovakia remained the only functioning parliamentary democracy in central Europe throughout the 1930s until its dismemberment at Munich in 1938.',
        discussion_prompt:
          'How does reading Source E alongside Sources A and D complicate any simple judgement that the Paris treaties were a total failure?',
      },
    ],
    vocab: [
      { term: 'Weimar Republic', definition: 'Germany’s post-war parliamentary democracy (1919–1933), unfairly blamed by nationalists for signing the Armistice and Versailles.' },
      { term: 'Kapp Putsch', definition: 'An attempted March 1920 right-wing coup in Berlin led by angry Freikorps veterans furious over Versailles army cuts.' },
      { term: 'Hyperinflation', definition: 'Extreme runaway price rises in Germany during 1923 caused by printing paper money during the French Ruhr occupation.' },
      { term: 'Isolationism', definition: 'The American policy of avoiding European alliances and wars, leading the US Senate to reject Versailles and the League.' },
      { term: 'Treaty of Saint-Germain', definition: 'The September 1919 peace treaty with Austria that dismantled Austria-Hungary and barred union with Germany.' },
      { term: 'Treaty of Trianon', definition: 'The June 1920 peace treaty with Hungary that stripped over two-thirds of Hungarian territory and three million Hungarians.' },
      { term: 'Treaty of Neuilly', definition: 'The November 1919 peace treaty with Bulgaria that cut its army to 20,000 men and removed its Aegean coastline.' },
      { term: 'Treaty of Sèvres', definition: 'The August 1920 treaty dismantling the Ottoman Empire, overturned by Turkish nationalists and replaced by Lausanne in 1923.' },
    ],
    vocab_cloze_text:
      'Outrage over Versailles destabilised the [Weimar Republic], sparking the 1920 [Kapp Putsch] and the 1923 Ruhr crisis that caused ruinous [Hyperinflation]. Abroad, American [Isolationism] blocked US ratification. Meanwhile, the [Treaty of Saint-Germain], [Treaty of Trianon], [Treaty of Neuilly], and [Treaty of Sèvres] dismantled Germany’s defeated wartime allies across Europe and the Middle East.',
    do_now: [],
    quiz: [
      { stage: 1, q: 'What did German naval officers at Scapa Flow do in June 1919 to protest Versailles?', options: ['They sank their own interned High Seas Fleet', 'They sailed back to Berlin', 'They joined the Royal Navy', 'They invaded Norway'], a: 'They sank their own interned High Seas Fleet', explanation: 'German officers scuttled their own warships at Scapa Flow rather than surrender them permanently.' },
      { stage: 1, q: 'What insulting nickname did German nationalists give the Weimar politicians who signed the Armistice and Versailles?', options: ['November Criminals', 'The Big Three', 'The Tiger Party', 'The Iron Guards'], a: 'November Criminals', explanation: 'Right-wing extremists smeared democratic ministers as "November Criminals" who had stabbed the army in the back.' },
      { stage: 1, q: 'Which right-wing revolt marched into Berlin in March 1920 over Versailles army cuts?', options: ['The Kapp Putsch', 'The Kiel Mutiny', 'The July Bomb Plot', 'The Saar Plebiscite'], a: 'The Kapp Putsch', explanation: 'Angry Freikorps veterans launched the March 1920 Kapp Putsch against the Weimar government.' },
      { stage: 1, q: 'Roughly how many moderate politicians were murdered by extremists in early Weimar Germany?', options: ['Over three hundred politicians', 'None at all', 'Exactly ten politicians', 'Fifty thousand politicians'], a: 'Over three hundred politicians', explanation: 'Political hatred over defeat and Versailles fuelled over 300 assassinations in early Weimar Germany.' },
      { stage: 2, q: 'Which soldiers marched into Germany’s Ruhr valley in January 1923?', options: ['Sixty thousand French and Belgian soldiers', 'British and American soldiers', 'Italian and Japanese soldiers', 'Polish and Austrian soldiers'], a: 'Sixty thousand French and Belgian soldiers', explanation: 'Sixty thousand French and Belgian troops occupied the Ruhr after Germany fell behind on reparations.' },
      { stage: 2, q: 'How did the Weimar government tell Ruhr workers to resist the 1923 occupation?', options: ['By staging passive resistance strikes', 'By launching an air force attack', 'By joining the French army', 'By moving factories to Austria'], a: 'By staging passive resistance strikes', explanation: 'Unable to fight militarily, Weimar ordered striking workers to halt production and printed money to pay them.' },
      { stage: 2, q: 'What economic catastrophe wiped out German middle-class savings by November 1923?', options: ['Hyperinflation', 'The Wall Street Crash', 'Free trade tariffs', 'The Gold Standard'], a: 'Hyperinflation', explanation: 'Printing paper marks drove a loaf of bread to 200 billion marks by November 1923.' },
      { stage: 2, q: 'Which failed extremist revolt did Adolf Hitler attempt during the height of the November 1923 crisis?', options: ['The Munich Putsch', 'The Kapp Putsch', 'The Spartacist Uprising', 'The Dollfuss Affair'], a: 'The Munich Putsch', explanation: 'Hitler tried to exploit Ruhr and hyperinflation anger by launching the failed November 1923 Munich Putsch.' },
      { stage: 3, q: 'Why did French voters remove Georges Clemenceau from office in January 1920?', options: ['They felt he had been too soft on Germany', 'They wanted to return Alsace-Lorraine', 'They hated the League of Nations completely', 'He refused to sign the Treaty of Versailles'], a: 'They felt he had been too soft on Germany', explanation: 'Many French voters wanted Germany broken apart and punished Clemenceau for compromising.' },
      { stage: 3, q: 'What happened when Woodrow Wilson took the Treaty of Versailles back to the US Senate?', options: ['The isolationist US Senate refused to ratify it', 'Congress approved it unanimously in one day', 'The USA annexed the Rhineland', 'Wilson became head of the League in Geneva'], a: 'The isolationist US Senate refused to ratify it', explanation: 'Republican senators feared being dragged into European wars and rejected Versailles and the League.' },
      { stage: 3, q: 'What pleased David Lloyd George most about the final Treaty of Versailles?', options: ['Germany’s fleet was gone and Britain’s empire grew', 'France annexed the entire Rhineland', 'All German colonies became independent', 'Reparations were cancelled completely'], a: 'Germany’s fleet was gone and Britain’s empire grew', explanation: 'Britain safeguarded naval supremacy and gained mandates, though Lloyd George feared harsh eastern borders.' },
      { stage: 3, q: 'Why did Woodrow Wilson feel partly dissatisfied despite winning his League Covenant?', options: ['He disliked Allied greed over colonies and harsh compromises', 'He wanted a bigger German navy', 'He opposed creating Poland', 'He wanted France to annex Berlin'], a: 'He disliked Allied greed over colonies and harsh compromises', explanation: 'Wilson saw his Fourteen Points watered down by European imperial demands before losing Congress at home.' },
      { stage: 4, q: 'Which September 1919 peace treaty formally dismantled Austria’s empire and banned union with Germany?', options: ['The Treaty of Saint-Germain', 'The Treaty of Trianon', 'The Treaty of Neuilly', 'The Treaty of Sèvres'], a: 'The Treaty of Saint-Germain', explanation: 'Saint-Germain shrank Austria to a small landlocked republic with a 30,000-man army.' },
      { stage: 4, q: 'Which June 1920 treaty stripped Hungary of over two-thirds of its territory?', options: ['The Treaty of Trianon', 'The Treaty of Versailles', 'The Treaty of Neuilly', 'The Treaty of Locarno'], a: 'The Treaty of Trianon', explanation: 'Trianon left over three million ethnic Hungarians living outside Hungary’s reduced borders.' },
      { stage: 4, q: 'Which country was punished by the November 1919 Treaty of Neuilly?', options: ['Bulgaria', 'Austria', 'Turkey', 'Poland'], a: 'Bulgaria', explanation: 'Neuilly cut Bulgaria’s army to 20,000 men and removed its access to the Aegean Sea.' },
      { stage: 4, q: 'Which 1923 treaty replaced the Treaty of Sèvres after Turkish nationalists under Mustafa Kemal rebelled?', options: ['The Treaty of Lausanne', 'The Treaty of Trianon', 'The Kellogg-Briand Pact', 'The Munich Agreement'], a: 'The Treaty of Lausanne', explanation: 'Turkish nationalist resistance forced the Allies to revise Sèvres into the fairer Treaty of Lausanne in 1923.' },
      { stage: 5, q: 'Which major central European state returned to the map in 1919 after over a century of partition?', options: ['Poland', 'Spain', 'Sweden', 'Switzerland'], a: 'Poland', explanation: 'Poland was restored from former German, Russian, and Austro-Hungarian lands.' },
      { stage: 5, q: 'Roughly how many German speakers were placed inside Czechoslovakia’s Sudetenland border in 1919?', options: ['Over three million German speakers', 'About ten thousand German speakers', 'Zero German speakers', 'Twenty million German speakers'], a: 'Over three million German speakers', explanation: 'Giving Czechoslovakia defensible mountain frontiers placed over three million Sudeten Germans inside its borders.' },
      { stage: 5, q: 'Which two ambitious multi-ethnic states were created out of the former Austro-Hungarian Empire?', options: ['Czechoslovakia and Yugoslavia', 'Belgium and Holland', 'Norway and Denmark', 'Greece and Portugal'], a: 'Czechoslovakia and Yugoslavia', explanation: 'Czechoslovakia and Yugoslavia emerged as new states alongside Poland and the Baltic republics.' },
      { stage: 5, q: 'What economic weakness troubled the newly created states of central Europe after 1919?', options: ['Weak economies and tariff walls divided former imperial markets', 'They held too many overseas colonies', 'They refused to build railways', 'They abolished all farming'], a: 'Weak economies and tariff walls divided former imperial markets', explanation: 'Breaking up Austria-Hungary erected new customs barriers across what had once been one integrated market.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'A',
        question: 'Source A opposes the Treaty of Versailles. How do you know? Explain your answer using Source A and your contextual knowledge. [4 marks]',
        tier_l1: 'Source A calls Versailles a disgraceful treaty and promises vengeance for the shame of 1919.',
        tier_l2: 'Source A opposes Versailles because the German nationalist newspaper calls it "the disgraceful treaty" and pledges "vengeance for the shame of 1919". From contextual knowledge, Germans hated being forced to sign a Diktat with Article 231 War Guilt and £6.6 billion reparations.',
        tier_l4:
          '<p>Source A fiercely opposes the Treaty of Versailles by branding it "the disgraceful treaty" and urging readers never to forget "the shame of 1919" while promising future "vengeance". Published in the German nationalist paper <em>Deutsche Zeitung</em> on the exact signing day (28 June 1919), it reflects immediate German fury at a Diktat imposed without negotiation. From contextual knowledge, this outrage—driven by Article 231 War Guilt, 13 per cent territorial losses, and the 100,000-man army cap—undermined the young Weimar Republic and inspired protests outside the Reichstag and the 1920 Kapp Putsch.</p>',
      },
      q3: {
        type: 'aqa_account_8',
        marks: 8,
        question: 'Write an account of how reactions to the Treaty of Versailles created political and economic crisis in Europe between 1919 and 1923. [8 marks]',
        tier_l1: 'Germans hated Versailles and tried the Kapp Putsch. In 1923 France marched into the Ruhr because reparations were not paid, which caused hyperinflation.',
        tier_l2: 'Outrage over Versailles immediately weakened Weimar Germany as nationalists blamed "November Criminals", sparking the 1920 Kapp Putsch and assassinations. Meanwhile, Allied unity broke down when the US Senate rejected Versailles and French voters ousted Clemenceau as too soft. These tensions climaxed in January 1923 when France and Belgium occupied the Ruhr over missed reparations, causing German passive resistance, 200-billion-mark hyperinflation, and Hitler’s Munich Putsch.',
        tier_l4:
          '<p>Reactions to the Treaty of Versailles rapidly destabilised both Germany and Allied unity between 1919 and 1923. First, inside Germany, intense fury at the "Diktat" poisoned the newborn Weimar Republic. Nationalist officers and newspapers like <em>Deutsche Zeitung</em> spread the false "stab in the back" myth, smearing democratic signatories as "November Criminals". German officers scuttled their interned fleet at Scapa Flow, while angry Freikorps veterans launched the March 1920 Kapp Putsch in Berlin and extremists assassinated over three hundred moderate politicians.</p><p>Second, mixed Allied reactions fractured the wartime coalition meant to enforce the peace. Because the isolationist US Senate rejected Versailles in 1919–20, America abandoned its security guarantee to France. Alarmed French voters ousted Georges Clemenceau in January 1920 for being too lenient, leaving Britain—which wanted German trade restored—increasingly split from France’s determination to collect every mark of the £6.6 billion reparations bill set in 1921.</p><p>These diverging reactions exploded into an international crisis in January 1923. When debt-ridden Germany fell behind on coal and timber deliveries, sixty thousand French and Belgian troops marched into the industrial Ruhr valley without British support. Unable to resist militarily, Weimar funded striking Ruhr workers by printing trillions of paper marks, triggering catastrophic hyperinflation that pushed bread to 200 billion marks by November 1923, wiped out middle-class savings, and emboldened Adolf Hitler’s failed Munich Putsch—proving how deeply Versailles had unsettled Europe.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"The main weakness of the 1919–1920 Paris peace settlement was that it failed to satisfy the victorious Allies." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'The Allies were not fully happy because Clemenceau lost his job and the US Senate rejected the treaty. However, Germany hated Versailles even more and the other treaties also upset Hungary and Austria.',
        tier_l2: 'Allied dissatisfaction was a major weakness because the US Senate rejected Versailles, depriving the League of America’s power, while France felt insecure without an independent Rhineland and Britain feared harsh borders would ruin trade. However, German outrage at the Diktat, Article 231, and £6.6 billion reparations was arguably a bigger danger, fuelling the Kapp Putsch and 1923 Ruhr crisis. In addition, the sister treaties of Saint-Germain, Trianon, Neuilly, and Sèvres left millions of ethnic minorities in new states like Czechoslovakia. Overall, the fatal flaw was combining Allied division with deep German and central European resentment.',
        tier_l4:
          '<p>Allied dissatisfaction was certainly a serious weakness of the 1919–1920 peace settlement because it destroyed the unity needed to enforce the treaties. None of the Big Three achieved everything they sought. In France, Marshal Foch dismissed Versailles as "an armistice for twenty years", and voters removed Clemenceau in January 1920 because Germany stayed united. In the United States, Senator Henry Cabot Lodge led an isolationist Senate to reject Versailles completely, stripping Europe of American economic backing and security guarantees. Meanwhile, British leaders like Lloyd George grew increasingly uncomfortable with French toughness, splitting London and Paris open during the 1923 Ruhr occupation.</p><p>However, the fierce outrage of the defeated nations—above all Germany—proved an even more explosive long-term threat. Germans across the political spectrum condemned Versailles as a humiliating Diktat built on the "lie" of Article 231 War Guilt. Combined with £6.6 billion reparations, a 100,000-man army cap, and the loss of 13 per cent of European land, German fury destabilised the Weimar Republic from birth. The Kapp Putsch (1920), over three hundred political assassinations, and the 1923 hyperinflation crisis demonstrated that millions of Germans would never accept 1919 borders as permanent.</p><p>A third major weakness lay in the wider sister treaties—Saint-Germain (Austria), Trianon (Hungary), Neuilly (Bulgaria), and Sèvres (Ottoman Empire). Although the settlement rightly liberated millions inside new European states such as Poland, Czechoslovakia, and Yugoslavia, tangled ethnic populations left explosive minority grievances everywhere. Trianon stripped over two-thirds of Hungary’s land and stranded three million Hungarians abroad; Saint-Germain placed over three million German speakers in Czechoslovakia’s Sudetenland; and Turkish nationalists under Mustafa Kemal violently overturned Sèvres by 1923, showing future aggressors that Paris treaties could be broken by force.</p><p>Crucially, these weaknesses fed directly into one another. Had the victorious Allies stayed united and backed by the United States, they might have peacefully revised harsh economic terms while deterring nationalist aggression. Conversely, had the treaties left Germany and Hungary less humiliated, Allied enforcement would not have been tested so relentlessly.</p><p>Overall, while Allied dissatisfaction—especially the US Senate’s withdrawal—fatally weakened the enforcement of peace, it was not the single main flaw on its own. The settlement’s deepest failure was creating a treaty harsh enough to guarantee relentless German and central European revisionism, yet leaving the victorious Allies too divided to either revise it fairly or defend it firmly.</p>',
      },
    },
    four_corners: {
      prompt: 'Which aftermath of the 1919–1920 treaties posed the greatest danger to peace in Europe?',
      corners: [
        { label: 'US Senate Rejection', summary: 'Pulled America out of Versailles and left the League crippled.' },
        { label: 'German Outrage', summary: 'Poisoned Weimar democracy and drove nationalist revenge.' },
        { label: '1923 Ruhr Crisis', summary: 'Split Britain and France while wrecking German savings.' },
        { label: 'Minority Borders', summary: 'Left 3m Sudeten Germans and Hungarians under foreign rule.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 4 (KT 1.4): Evaluating the Peacemakers: Fair, Flawed, or Inevitable? (1919)
  // ==========================================================================
  {
    id: 'lesson_1_4',
    num: '04',
    ktNum: 1,
    prefix: 'KT 1.4',
    thematic_strand: 'Peacemaking & International Diplomacy',
    title: 'KT 1.4: Evaluating the Peacemakers: Was the Treaty of Versailles Fair, Flawed, or Inevitable? (1919)',
    enquiry: 'Was the Treaty of Versailles a disastrous failure or the best workable peace possible in 1919?',
    datesBadge: '1919 Context',
    topicLabel: 'Part 1 (KT1): Peacemaking, 1918–1919',
    specification_anchor:
      '1.4 Evaluating the fairness and workability of Versailles: Debating how fair and workable the Treaty of Versailles was in the context of 1919 (John Maynard Keynes vs modern historians; comparison with Brest-Litovsk; time pressures and public passions).',
    learning_objective:
      'Evaluate how fair and workable the Treaty of Versailles was in the context of 1919 by weighing contemporary critics like John Maynard Keynes against the real pressures facing the peacemakers.',
    banner_image: '/images/aqa_conflict_interwar/l04_banner_paris_conference_table_1919.jpg',
    banner_caption:
      'Detail of Sir William Orpen’s painting of the Allied peacemakers in 1919, whose difficult choices remain one of history’s sharpest debates (Public Domain).',
    bridges: ['Keynes’s Attack', 'Brest-Litovsk Test', '1919 Pressures', 'Workable Peace?', 'Historians’ Verdict'],
    stages: [
      {
        stage: 1,
        date: '1919',
        title: 'The Case Against Versailles: Keynes & Economic Ruin',
        tag: '📉 THE CRITICS’ CASE',
        actor: 'John Maynard Keynes & Contemporary Critics',
        trigger: 'Keynes’s 1919 Book, condemning Versailles as a "Carthaginian Peace".',
        desc: 'debating • John Maynard Keynes • Carthaginian peace • economic ruin',
        connective: 'Shaped British and American guilt for two decades—making later appeasement seem reasonable.',
        question: 'Why did economist John Maynard Keynes argue Versailles was unfair and unworkable?',
        level_4:
          'John Maynard Keynes resigned from the British delegation in 1919 and argued Versailles was an unworkable "Carthaginian peace" whose £6.6 billion reparations and land losses would bankrupt Germany and drag all Europe into crisis.',
        image: '/images/aqa_conflict_interwar/ki_john_maynard_keynes.jpg',
        image_alt: 'Archival studio portrait photograph of British economist John Maynard Keynes',
        caption:
          'British Treasury adviser John Maynard Keynes, whose bestselling 1919 book branded the Treaty of Versailles economically disastrous (Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Keynes (1919) • "Carthaginian Peace"',
        vss_html:
          '<strong>Debating</strong> Versailles began in 1919 when John Maynard Keynes warned that crushing reparations made the treaty neither <strong>fair</strong> nor <strong>workable</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Historians and politicians began <strong>debating</strong> whether the <strong>Treaty of Versailles</strong> was <strong>fair</strong> or <strong>workable</strong> almost before the ink dried. Its most influential early critic was British Treasury adviser John Maynard Keynes, who resigned from the Paris delegation in disgust in June 1919. Months later he published <em>The Economic Consequences of the Peace</em>, a runaway bestseller across Britain and America.',
          '<span class="para-ref">[1.2]</span> Keynes condemned Versailles as a vindictive "Carthaginian peace" designed to crush a rival permanently. He argued that stripping Germany’s coalmines, iron ore, and ships while piling on reparations would ruin trade and starve central Europe. Crucially, Keynes’s book convinced many British statesmen that Versailles was unjust, fuelling guilt that later encouraged Appeasement.',
        ],
      },
      {
        stage: 2,
        date: 'Mar 1918 vs Jun 1919',
        title: 'The Brest-Litovsk Comparison (1918)',
        tag: '⚖️ BREST-LITOVSK TEST',
        actor: 'Imperial Germany & Soviet Russia (1918)',
        trigger: 'Treaty of Brest-Litovsk (March 1918), proving Germany imposed far harsher terms.',
        desc: 'Treaty of Brest-Litovsk • 34% Russian population • harsher German precedent',
        connective: 'Challenged German claims of unfairness by showing how ruthlessly Germany treated defeated Russia.',
        question: 'How does Brest-Litovsk challenge claims that Versailles was uniquely harsh?',
        level_4:
          'In March 1918 Germany forced Soviet Russia to sign the Treaty of Brest-Litovsk, taking 34% of Russia’s population, 32% of its farmland, and 54% of its industry—far harsher than Versailles’s 13% German land loss.',
        image: '/images/aqa_conflict_interwar/l01_b2_devastated_france_1918.jpg',
        image_alt: '1919 archival photograph of devastated war-torn ruins in western Europe showing the destruction that Allied leaders faced',
        caption:
          'War-torn European ruins in 1919: Allied defenders pointed to German wartime destruction and the brutal 1918 Treaty of Brest-Litovsk (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: '✗ BREST-LITOVSK (1918)',
          rightHeader: '✗ VERSAILLES (1919)',
          leftItems: [
            { title: '34% People Lost', sub: 'Imposed by Germany' },
            { title: '54% Industry Taken', sub: 'On defeated Russia' },
          ],
          rightItems: [
            { title: '10% People Lost', sub: '13% European land' },
            { title: 'Reich Stayed Intact', sub: 'Rebuilt by 1924–29' },
          ],
        },
        vss_stat: 'Brest-Litovsk: 54% Industry vs Versailles 13% Land',
        vss_html:
          'Compared with Germany’s brutal 1918 Treaty of Brest-Litovsk against Russia, defenders argued the <strong>Treaty of Versailles</strong> was far more restrained.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Defenders of the peacemakers point to a stark comparison: the Treaty of Brest-Litovsk, imposed by Germany on Russia in March 1918. Under Brest-Litovsk, Germany stripped away 34 per cent of Russia’s population and 32 per cent of its farmland. It also seized 54 per cent of Russia’s industry, 89 per cent of its coalmines, and a hefty gold indemnity.',
          '<span class="para-ref">[2.2]</span> Measured against Germany’s own peace terms, Versailles looks markedly more restrained. Germany kept 87 per cent of its European land and kept its industrial heartland in the Ruhr intact. It remained Europe’s most populous nation outside Russia. Allied leaders also noted that retreating German troops had deliberately flooded French coalmines and smashed Belgian factories in 1918.',
        ],
      },
      {
        stage: 3,
        date: 'Jan–Jun 1919',
        title: 'The Context of 1919: Impossible Pressures on the Peacemakers',
        tag: '⏳ CONTEXT OF 1919',
        actor: 'The Big Three & War-Torn European Electorates',
        trigger: 'Extreme 1919 Urgency, forcing decisions in months amid famine and revolution.',
        desc: 'context of 1919 • starving Europe • Bolshevik fear • democratic voters',
        connective: 'Reminds historians to judge the Big Three by 1919 realities rather than 1939 hindsight.',
        question: 'Why does the context of 1919 make the peacemakers’ choices easier to understand?',
        level_4:
          'In the context of 1919, the Big Three worked at breakneck speed amid famine, Spanish flu, revolutions, and grieving democratic electorates while empires had already collapsed on the ground.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Judging the Peacemakers in Context',
          title: 'Four Pressures Driving Decisions in the Context of 1919',
          default_index: 0,
          caption: 'Step through the real-world constraints of 1919 before passing judgement on the Treaty of Versailles.',
          steps: [
            {
              tab_label: '1. Time & Chaos',
              date: 'Only 5 Months',
              badge: 'Famine & Flu',
              color: '#b45309',
              title: 'Drafting Five Treaties in Extreme Urgency',
              prose:
                'With millions starving, Spanish flu raging, and Bolshevik revolts erupting in Hungary and Bavaria, the Big Three had months—not years—to restore order.',
            },
            {
              tab_label: '2. Angry Voters',
              date: 'Mass Democracies',
              badge: 'Public Passion',
              color: '#b91c1c',
              title: 'Grieving Electorates Demanded Punishment',
              prose:
                'Unlike monarchs at earlier peace congresses, Wilson, Clemenceau, and Lloyd George answered to millions of bereaved voters and fierce newspapers demanding justice.',
            },
            {
              tab_label: '3. Facts on Ground',
              date: 'Collapsed Empires',
              badge: 'Already Split',
              color: '#047857',
              title: 'New Nations Had Already Declared Independence',
              prose:
                'Poles, Czechs, and Yugoslavs had already seized territory in autumn 1918; peacemakers largely recognised realities already unfolding across central Europe.',
            },
            {
              tab_label: '4. Later Changes',
              date: '1924–1929',
              badge: 'Workable Peace?',
              color: '#0284c7',
              title: 'Versailles Was Revised Peacefully in the 1920s',
              prose:
                'Through the 1924 Dawes Plan, 1925 Locarno Treaties, and 1929 Young Plan, Europe actually cooperated peacefully until the 1929 Wall Street Crash.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'PRESSURES IN THE CONTEXT OF 1919',
          steps: [
            { label: 'Grief', sub1: 'Angry voters', sub2: '10m+ war dead' },
            { label: 'Chaos', sub1: 'Famine & flu', sub2: 'Bolshevik fear' },
            { label: 'Speed', sub1: '5 months only', sub2: '5 treaties made' },
          ],
        },
        vss_stat: 'Context of 1919 • Famine, Voters & Speed',
        vss_html:
          'In the <strong>context of 1919</strong>, famine, grieving voters, and collapsed empires left the Big Three with almost no easy choices.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Modern historians stress that Versailles must be judged strictly in the <strong>context of 1919</strong>, not with hindsight from 1939. Unlike nineteenth-century kings who bargained calmly in private, Wilson, Clemenceau, and Lloyd George led mass democracies. Millions of grieving families and loud newspapers demanded visible punishment for Germany after four years of trench horror.',
          '<span class="para-ref">[3.2]</span> Speed was equally critical. Across central Europe, food supplies had collapsed, Communist revolts had erupted in Berlin, Munich, and Budapest, and Poles, Czechs, and Yugoslavs were already fighting over borders on the ground. Working twelve-hour days for five frantic months, the peacemakers had to settle five treaties across three continents while preventing Europe from sliding into wider civil war.',
        ],
      },
      {
        stage: 4,
        date: '1924–1929',
        title: 'Was Versailles Workable? The 1920s Recovery Test',
        tag: '📈 1920S RECOVERY',
        actor: 'Gustav Stresemann, Aristide Briand & US Bankers',
        trigger: 'Dawes Plan (1924) & Locarno (1925), proving peaceful revision was possible.',
        desc: 'Dawes Plan • Locarno • Young Plan • German recovery • Great Depression shock',
        connective: 'Showed Versailles did not automatically cause World War II—until the 1929 Depression shattered trust.',
        question: 'What evidence from 1924–1929 suggests Versailles was actually workable?',
        level_4:
          'Between 1924 and 1929, the Dawes Plan, Locarno Treaties, Germany’s 1926 League entry, and the 1929 Young Plan cut reparations and restored German industry past 1913 levels, proving Versailles could be revised peacefully.',
        image: '/images/aqa_conflict_interwar/l07_b1_stresemann_league_1926.jpg',
        image_alt: 'Archival 1926 photograph of German Foreign Minister Gustav Stresemann addressing the League of Nations Assembly in Geneva',
        caption:
          'German Foreign Minister Gustav Stresemann addressing the League of Nations in 1926, demonstrating that peaceful recovery under revised Versailles terms was possible (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'WAS VERSAILLES WORKABLE IN THE 1920S?',
          steps: [
            { label: '1924 Dawes', sub1: 'US loans', sub2: 'Industry booms' },
            { label: '1925–26', sub1: 'Locarno Pact', sub2: 'Joins League' },
            { label: '1929 Crash', sub1: 'Depression hits', sub2: 'Peace breaks' },
          ],
        },
        vss_stat: '1924–29 Recovery • Broken by 1929 Crash',
        vss_html:
          'Germany’s 1924–29 recovery under Dawes, Locarno, and League entry showed Versailles was <strong>workable</strong> until the 1929 Crash struck.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Was the Treaty of Versailles genuinely unworkable? Events between 1924 and 1929 strongly challenge Keynes’s bleak prediction. Once the 1924 Dawes Plan brought American loans and lowered yearly payments, German industry surged past its 1913 output. By 1929, Germany had paid less than a quarter of the original reparations figure, and the Young Plan slashed the total bill to £2 billion.',
          '<span class="para-ref">[4.2]</span> Politically too, reconciliation blossomed under German Foreign Minister Gustav Stresemann. Germany voluntarily accepted its western borders at Locarno in 1925, joined the League of Nations Council in 1926, and saw Nazi support shrink to just twelve seats in 1928. Many historians therefore conclude that Versailles did not make war inevitable—rather, the 1929 Great Depression and Hitler’s later choices broke a workable peace.',
        ],
      },
      {
        stage: 5,
        date: '1919 Verdict',
        title: 'The Fatal Flaw: Too Harsh to Reconcile, Too Mild to Restrain',
        tag: '🏛️ HISTORICAL VERDICT',
        actor: 'Modern Historians (Margaret MacMillan & Sally Marks)',
        trigger: 'Middle-Ground Trap, uniting German resentment with unbroken German power.',
        desc: 'modern historical debate • fair vs flawed • enforcement failure • legacy',
        connective: 'Explains why Versailles left Europe balancing on a knife-edge that depended entirely on the new League of Nations.',
        question: 'Why do historians judge Versailles flawed yet not the only cause of war?',
        level_4:
          'Many historians argue Versailles was neither completely fair nor monstrous: its real flaw was sitting awkwardly in the middle—harsh enough to fuel German resentment yet leaving Germany intact and strong—while war ultimately depended on 1930s failures.',
        image: '/images/aqa_conflict_interwar/l02_b1_versailles_treaty_cover_1919.jpg',
        image_alt: 'Printed 1919 English cover of the Treaty of Versailles',
        caption:
          'The printed Treaty of Versailles (1919): historians still weigh its flaws against the extraordinary challenges of ending the First World War (Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Too Harsh to Heal • Too Mild to Cripple',
        vss_html:
          'Many historians conclude the <strong>Treaty of Versailles</strong> was deeply flawed in the middle, yet peace only failed when 1930s crises hit.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Modern historians such as Margaret MacMillan argue the Big Three made reasonable compromises under impossible 1919 pressures. Yet Versailles suffered one dangerous structural flaw. It was too harsh to win German forgiveness, yet too mild to destroy Germany’s industrial and population strength.',
          '<span class="para-ref">[5.2]</span> Germany stayed intact at the heart of Europe while nursing grievances over Article 231, Danzig, and disarmament. Lasting peace therefore depended on two pillars: steady economic growth and firm Allied enforcement. When the Great Depression struck ten years later, both pillars cracked. Everything now hinged on whether Woodrow Wilson’s new League of Nations could hold the world together.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'John Maynard Keynes, "The Economic Consequences of the Peace" (1919)',
        type: 'text',
        quote:
          'The Treaty includes no provisions for the economic rehabilitation of Europe—nothing to make the defeated Central Empires into good neighbours. If we aim deliberately at the impoverishment of Central Europe, vengeance, I dare predict, will not limp.',
        provenance: 'Extract from John Maynard Keynes, The Economic Consequences of the Peace, published in London, December 1919.',
        question_badge: 'Economic Critique',
        question: 'What warning does Keynes issue in Source A about the consequences of Versailles?',
        model_answer:
          'Keynes warns that by failing to rebuild Central Europe’s economy and deliberately impoverishing Germany, Versailles will inevitably provoke swift, violent German vengeance.',
        context:
          'Keynes’s book became hugely influential in Britain and the USA, convincing many voters and politicians in the 1920s and 1930s that Germany had genuine grievances.',
        discussion_prompt:
          'Why did Keynes’s economic critique carry far more weight in Britain than in France?',
      },
      {
        letter: 'B',
        title: 'Will Dyson Cartoon: "Peace and Future Cannon Fodder" (17 May 1919)',
        type: 'image',
        image: '/images/aqa_conflict_interwar/l04_src_b_dyson_cannon_fodder_1919.jpg',
        image_alt: 'May 1919 political cartoon by Will Dyson showing Clemenceau, Lloyd George, Wilson, and Orlando leaving the peace talks as Clemenceau remarks "Curious! I seem to hear a child weeping!" beside a crying child labelled "1940 CLASS"',
        caption:
          'Will Dyson, "Peace and Future Cannon Fodder" (Daily Herald, 17 May 1919): Clemenceau says "Curious! I seem to hear a child weeping!" while a crying child labelled "1940 CLASS" stands beside the discarded treaty (Public Domain).',
        provenance: 'Political cartoon by Australian-born artist Will Dyson published in the British socialist newspaper Daily Herald, 17 May 1919.',
        question_badge: 'AQA Visual Source Utility',
        question: 'Source B is critical of the Treaty of Versailles. How do you know?',
        model_answer:
          'Dyson shows Clemenceau ("The Tiger") and the Allied leaders walking coldly past a weeping naked child labelled "1940 CLASS", predicting that children born in 1919 will be sent to die as soldiers in another war around 1940.',
        context:
          'Published in the left-wing Daily Herald six weeks before signing, Dyson’s prophetic cartoon predicted the outbreak of the Second World War almost to the exact year.',
        discussion_prompt:
          'What makes Will Dyson’s May 1919 cartoon such a striking piece of evidence for evaluating contemporary reactions to Versailles?',
      },
      {
        letter: 'C',
        title: 'French Prime Minister Georges Clemenceau Defends Versailles (1920)',
        type: 'text',
        quote:
          'Critics forget who invaded whom in 1914. Our northern provinces were stripped of machinery and flooded with water by retreating German armies. Asking Germany to pay for rebuilding the homes and mines she deliberately wrecked is simple justice, not cruelty.',
        provenance: 'Adapted from memoirs and speeches by Georges Clemenceau defending the Paris settlement against British critics, 1920.',
        question_badge: 'French Defence',
        question: 'How does Source C challenge Keynes’s argument in Source A that Versailles was vindictive?',
        model_answer:
          'Clemenceau argues that reparations were fair justice rather than cruelty because German armies had invaded France and deliberately flooded mines and wrecked factories in 1918.',
        context:
          'Over 750,000 French homes and 20,000 factories were damaged or destroyed during the fighting in northern France.',
        discussion_prompt:
          'Whose argument feels more convincing in the immediate context of 1919–20—Keynes in Source A or Clemenceau in Source C?',
      },
      {
        letter: 'D',
        title: 'Terms of Germany’s Treaty of Brest-Litovsk Against Russia (March 1918)',
        type: 'text',
        quote:
          'Russia shall relinquish sovereignty over Poland, Lithuania, Courland, Livonia, Estonia, Ukraine, and Finland, surrendering one-third of her population, over half her industry, and nearly nine-tenths of her coal mines, alongside six billion marks in gold.',
        provenance: 'Summary of the main terms imposed by Imperial Germany on Soviet Russia at Brest-Litovsk, 3 March 1918.',
        question_badge: 'Comparative Evidence',
        question: 'How does Source D help historians evaluate whether Germany was treated unusually harshly at Versailles?',
        model_answer:
          'Source D shows Germany had stripped 34% of Russia’s population and 54% of its industry just fifteen months earlier, suggesting Versailles’s 13% land loss was far milder than Germany’s own peace terms.',
        context:
          'Allied leaders frequently cited Brest-Litovsk in 1919 when rejecting German complaints that Versailles violated Wilson’s principles.',
        discussion_prompt:
          'Does Germany’s harsh treatment of Russia in 1918 justify imposing harsh terms on Germany’s new democratic republic in 1919?',
      },
      {
        letter: 'E',
        title: 'Historian Margaret MacMillan on the Peacemakers of 1919 (2001)',
        type: 'text',
        quote:
          'The peacemakers did not have a blank slate. They worked amid collapsing empires, starving cities, and clashing democracies. Blaming Versailles alone for 1939 lets Hitler, the Great Depression, and the statesmen of the 1930s off far too lightly.',
        provenance: 'Adapted from historian Margaret MacMillan’s modern reassessment of the 1919 Paris Peace Conference (2001).',
        question_badge: 'Modern Historical Judgement',
        question: 'Why does Source E reject the claim that Versailles directly caused the Second World War?',
        model_answer:
          'Source E argues the peacemakers faced impossible 1919 chaos and that the 1929 Great Depression, Hitler’s aggression, and 1930s diplomatic failures—not Versailles alone—caused the Second World War.',
        context:
          'Modern scholarship has largely moved away from Keynes’s 1919 condemnation, noting that Europe recovered well in 1924–29 before the Wall Street Crash.',
        discussion_prompt:
          'How does Source E show that historical judgements on Versailles have changed since 1919?',
      },
    ],
    vocab: [
      { term: 'Carthaginian peace', definition: 'A term used by John Maynard Keynes to describe a brutal peace intended to crush a defeated enemy permanently.' },
      { term: 'Treaty of Brest-Litovsk', definition: 'The harsh March 1918 treaty imposed by Germany on defeated Russia, stripping 34% of its people and 54% of its industry.' },
      { term: 'John Maynard Keynes', definition: 'Influential British economist who resigned from the Paris Peace Conference and condemned Versailles in 1919.' },
      { term: 'Dawes Plan', definition: 'The 1924 American-backed agreement providing US loans and lower yearly reparations that sparked Weimar’s 1924–29 recovery.' },
      { term: 'Young Plan', definition: 'The 1929 revision slashing Germany’s total reparations bill from £6.6 billion down to £2 billion.' },
      { term: 'Context of 1919', definition: 'The immediate post-war climate of famine, grief, collapsed empires, and angry electorates shaping the peacemakers’ decisions.' },
      { term: 'Hindsight', definition: 'Judging past decisions unfairly using knowledge of later events—such as 1939—that leaders in 1919 could not foresee.' },
      { term: 'Workable peace', definition: 'A settlement capable of sustaining stability and peaceful revision over time rather than triggering immediate collapse.' },
    ],
    vocab_cloze_text:
      'Economist [John Maynard Keynes] condemned Versailles as a vengeful [Carthaginian peace], yet defenders compared it with Germany’s harsher [Treaty of Brest-Litovsk] of 1918. Judging the Big Three fairly requires understanding the [Context of 1919] without unfair [Hindsight]. Later revisions under the 1924 [Dawes Plan] and 1929 [Young Plan] suggested Versailles could have been a [Workable peace] until the Depression hit.',
    do_now: [],
    quiz: [
      { stage: 1, q: 'Which British Treasury adviser resigned from Paris and published a famous 1919 attack on Versailles?', options: ['John Maynard Keynes', 'David Lloyd George', 'Winston Churchill', 'Neville Chamberlain'], a: 'John Maynard Keynes', explanation: 'Keynes published The Economic Consequences of the Peace in December 1919 warning of economic ruin.' },
      { stage: 1, q: 'What harsh label did John Maynard Keynes give to the Treaty of Versailles?', options: ['A Carthaginian peace', 'A Golden Age peace', 'A Locarno peace', 'A Collective peace'], a: 'A Carthaginian peace', explanation: 'Keynes called Versailles a "Carthaginian peace" intended to destroy Germany’s economic vitality.' },
      { stage: 1, q: 'How did Keynes’s 1919 book influence British attitudes during the 1930s?', options: ['It fuelled British guilt that later encouraged Appeasement', 'It persuaded Britain to annex the Ruhr', 'It convinced Britain to declare war in 1920', 'It ended British trade with the USA'], a: 'It fuelled British guilt that later encouraged Appeasement', explanation: 'Keynes convinced many British leaders that Germany had been treated unfairly in 1919.' },
      { stage: 1, q: 'Why did Keynes claim Versailles would harm all of Europe, not just Germany?', options: ['Stripping coalmines and trade would starve central Europe', 'Germany controlled Britain’s Royal Navy', 'All Allied banks were based in Berlin', 'Keynes wanted Russia to pay reparations'], a: 'Stripping coalmines and trade would starve central Europe', explanation: 'Germany sat at the heart of European commerce, so impoverishing it hurt its trading neighbours too.' },
      { stage: 2, q: 'Which harsh March 1918 treaty had Imperial Germany forced upon defeated Soviet Russia?', options: ['The Treaty of Brest-Litovsk', 'The Treaty of Trianon', 'The Treaty of Sèvres', 'The Treaty of Neuilly'], a: 'The Treaty of Brest-Litovsk', explanation: 'Brest-Litovsk stripped Russia of massive land, people, and industry fifteen months before Versailles.' },
      { stage: 2, q: 'What percentage of Russia’s industrial capacity did Germany seize under Brest-Litovsk?', options: ['54 per cent', '13 per cent', '5 per cent', '10 per cent'], a: '54 per cent', explanation: 'Germany seized 54% of Russia’s industry, 34% of its population, and 89% of its coalmines.' },
      { stage: 2, q: 'What percentage of its European land did Germany retain after the Treaty of Versailles?', options: ['87 per cent', '25 per cent', '50 per cent', '10 per cent'], a: '87 per cent', explanation: 'Despite losing 13% of land, Germany kept 87% of its European territory and its Ruhr industrial core.' },
      { stage: 2, q: 'What deliberate destruction by retreating German armies in 1918 made Allies demand compensation?', options: ['Flooding French coalmines and smashing Belgian factories', 'Burning London shipyards', 'Bombing New York harbours', 'Destroying Swiss railways'], a: 'Flooding French coalmines and smashing Belgian factories', explanation: 'Deliberate sabotage of French mines and Belgian factories convinced Allies reparations were fair justice.' },
      { stage: 3, q: 'How long did the Big Three have to draft the Treaty of Versailles in 1919?', options: ['Five frantic months', 'Five calm years', 'Two weeks', 'Ten years'], a: 'Five frantic months', explanation: 'Working twelve-hour days from January to June 1919, the peacemakers faced intense urgency.' },
      { stage: 3, q: 'Why could Wilson, Clemenceau, and Lloyd George not simply ignore public calls for punishment?', options: ['They led mass democracies with grieving families and loud newspapers', 'They were absolute monarchs', 'The League of Nations forced harsh terms', 'Germany refused to hold elections'], a: 'They led mass democracies with grieving families and loud newspapers', explanation: 'Democratic voters mourning millions of dead pressured leaders to deliver visible justice.' },
      { stage: 3, q: 'Which political upheavals in Berlin, Munich, and Budapest added urgency to the 1919 talks?', options: ['Communist revolts', 'Monarchist coronations', 'Colonial rebellions in Canada', 'Swedish invasions'], a: 'Communist revolts', explanation: 'Bolshevik-inspired uprisings across central Europe frightened Allied leaders into settling borders rapidly.' },
      { stage: 3, q: 'Why did peacemakers have limited control over many borders in central Europe in 1919?', options: ['Poles, Czechs, and Yugoslavs were already seizing territory on the ground', 'Russia still controlled Vienna', 'The USA occupied all of Poland', 'Austria-Hungary refused to collapse'], a: 'Poles, Czechs, and Yugoslavs were already seizing territory on the ground', explanation: 'After four empires collapsed, new national groups had already proclaimed states before Paris opened.' },
      { stage: 4, q: 'Which 1924 American-backed plan lowered yearly reparations and sparked German industrial recovery?', options: ['The Dawes Plan', 'The Hoare-Laval Pact', 'The Schlieffen Plan', 'The Munich Agreement'], a: 'The Dawes Plan', explanation: 'US loans under the 1924 Dawes Plan helped German industrial output surpass 1913 levels.' },
      { stage: 4, q: 'Which 1929 plan slashed Germany’s total reparations bill from £6.6 billion to £2 billion?', options: ['The Young Plan', 'The Locarno Pact', 'The Kellogg-Briand Pact', 'The Lytton Report'], a: 'The Young Plan', explanation: 'The 1929 Young Plan reduced Germany’s overall reparations total dramatically before the Depression struck.' },
      { stage: 4, q: 'In which year did Weimar Germany join the League of Nations Council under Gustav Stresemann?', options: ['1926', '1919', '1933', '1938'], a: '1926', explanation: 'Following the 1925 Locarno Treaties, Germany was welcomed onto the League Council in 1926.' },
      { stage: 4, q: 'How many Reichstag seats did the Nazi Party hold during the calm recovery year of 1928?', options: ['Just twelve seats', 'Two hundred seats', 'Over three hundred seats', 'Zero seats because they did not exist'], a: 'Just twelve seats', explanation: 'During Weimar’s 1924–29 recovery, extremist support dwindled until the 1929 Great Depression struck.' },
      { stage: 5, q: 'What structural flaw in Versailles do many historians identify as sitting awkwardly in the middle?', options: ['Too harsh to win German forgiveness, yet too mild to destroy German power', 'Too generous to France and too mild to Russia', 'It gave Germany an enormous army', 'It dissolved Germany into fifty kingdoms'], a: 'Too harsh to win German forgiveness, yet too mild to destroy German power', explanation: 'Versailles infuriated Germans while leaving Germany Europe’s strongest industrial nation.' },
      { stage: 5, q: 'Which global economic shock ten years after 1919 shattered the fragile stability of the 1920s?', options: ['The Great Depression', 'The 1923 Ruhr strike', 'The 1918 Spanish flu', 'The 1921 Upper Silesia vote'], a: 'The Great Depression', explanation: 'The 1929 Great Depression ended US loans, revived German extremism, and wrecked international cooperation.' },
      { stage: 5, q: 'According to modern historians like Margaret MacMillan, how should the 1919 peacemakers be judged?', options: ['They made reasonable compromises under impossible 1919 pressures', 'They deliberately planned World War II', 'They had unlimited time and zero voter pressure', 'They gave Germany everything it demanded'], a: 'They made reasonable compromises under impossible 1919 pressures', explanation: 'Modern historians emphasise the extreme chaos of 1919 and note that 1930s failures—not Versailles alone—caused WWII.' },
      { stage: 5, q: 'Which two pillars did lasting European peace depend on after 1919?', options: ['Steady economic growth and firm Allied enforcement', 'German nuclear weapons and US isolationism', 'Restoring the Kaiser and abolishing Poland', 'Ending the League of Nations immediately'], a: 'Steady economic growth and firm Allied enforcement', explanation: 'When the 1929 Depression ruined economic growth and Allies split over enforcement, peace collapsed.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'B',
        question: 'Source B criticises the peacemakers at Versailles. How do you know? Explain your answer using Source B and your contextual knowledge. [4 marks]',
        tier_l1: 'Source B criticises the peacemakers because Clemenceau hears a child crying labelled 1940 class and the title talks about cannon fodder.',
        tier_l2: 'Source B criticises the peacemakers by depicting Clemenceau, Lloyd George, and Wilson walking smugly away from a discarded treaty while a weeping child labelled "1940 CLASS" stands nearby under the title "Peace and Future Cannon Fodder". From contextual knowledge, critics in May 1919 feared Versailles’s harsh terms would spark another war within twenty years.',
        tier_l4:
          '<p>Source B strongly criticises the peacemakers by warning that their treaty will condemn a new generation to slaughter. Will Dyson draws Clemenceau ("The Tiger") remarking "Curious! I seem to hear a child weeping!" as he, Lloyd George, and Wilson stride indifferently past a crying child labelled "1940 CLASS" next to the discarded peace treaty, titled "Peace and Future Cannon Fodder". Published in Britain’s socialist <em>Daily Herald</em> in May 1919, this reflects early fears—shared privately by Lloyd George in his March 1919 Fontainebleau Memorandum—that a harsh, humiliating peace would drive Germany into another European war within twenty years.</p>',
      },
      q2: {
        type: 'aqa_utility_12',
        marks: 12,
        sourceRefs: ['B', 'C'],
        question: 'How useful are Sources B and C to a historian studying debates over whether the Treaty of Versailles was fair? Explain your answer using Sources B and C and your contextual knowledge. [12 marks]',
        tier_l1: 'Source B is useful because it shows a British cartoonist thinking Versailles will cause another war. Source C is useful because Clemenceau explains why France needed reparations. Both are biased.',
        tier_l2: 'Source B is useful because Will Dyson’s May 1919 cartoon captures immediate British left-wing fears that Versailles was too harsh and would breed a new war by 1940, echoing John Maynard Keynes’s 1919 warnings. Its provenance in the socialist Daily Herald makes it strongly critical of Allied leaders, yet it authentically shows doubts existed even before signing. Source C is useful because Clemenceau’s 1920 defence accurately cites Germany’s 1914 invasion and deliberate 1918 flooding of French coalmines, explaining why French citizens viewed reparations as fair justice rather than cruelty. However, Clemenceau is defending his own record after French voters ousted him in 1920. Together, both sources reveal why "fairness" depended completely on national perspective.',
        tier_l4:
          '<p>Source B is highly useful to a historian examining contemporary criticisms of Versailles because it captures prophetic alarm even before the treaty was signed. Published in May 1919, Will Dyson’s cartoon condemns the Big Three as callously blind to future suffering by showing Clemenceau puzzled by a weeping "1940 CLASS" child beside the treaty. This accurately reflects growing British doubts—voiced privately in Lloyd George’s Fontainebleau Memorandum and publicly in John Maynard Keynes’s December 1919 book—that stripping 13 per cent of Germany’s land and imposing crushing reparations would trigger German vengeance rather than lasting peace. In provenance, Dyson wrote for the left-wing British <em>Daily Herald</em>, which opposed punitive diplomacy and sought to sway public opinion against the Big Three; while clearly polemical rather than neutral, its serious political warning proves critics foresaw Versailles’s dangers in 1919 without needing 1939 hindsight.</p><p>Source C offers an essential counterweight by revealing why French statesmen viewed the exact same settlement as fair justice. Clemenceau accurately recalls that Germany invaded France in 1914 and deliberately flooded north-eastern coalmines and wrecked factories during its 1918 retreat, leaving 750,000 French homes damaged and 1.4 million soldiers dead. From this French perspective, reparations were restitution rather than cruelty—especially compared with Germany’s own far harsher March 1918 Treaty of Brest-Litovsk against Russia. In provenance, Clemenceau is defending his legacy in 1920 against both British critics like Keynes and French voters who had just removed him for being too soft; he naturally omits how £6.6 billion reparations strained Weimar Germany, yet his testimony authentically preserves the moral urgency felt across devastated France.</p><p>Together, Sources B and C are extraordinarily useful because they expose the core dilemma of 1919: British critics judged fairness by long-term European stability, whereas French leaders judged fairness by immediate restitution for invasion—making any consensus over Versailles almost impossible.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"In the context of 1919, the Treaty of Versailles was the fairest and most workable peace the Big Three could achieve." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'The Big Three had a hard job in 1919 because voters were angry and Europe was ruined. However, Keynes and Will Dyson said Versailles was too harsh because of reparations and War Guilt.',
        tier_l2: 'There is a strong case that Versailles was workable in 1919 because the Big Three worked in five months amid famine, flu, and angry electorates, and Versailles was much milder than Germany’s 1918 Treaty of Brest-Litovsk. Moreover, Germany recovered well in 1924–29 under the Dawes Plan and Locarno. However, critics like Keynes argued £6.6 billion reparations, Article 231 War Guilt, and denying German self-determination in Danzig and Austria created lasting bitterness. Overall, Versailles was understandable in 1919, yet its double standards and Diktat process left serious flaws.',
        tier_l4:
          '<p>Judged strictly in the chaotic context of 1919, there is a compelling case that the Big Three produced as reasonable a compromise as democratic politics allowed. Wilson, Clemenceau, and Lloyd George did not negotiate in calm isolation; they worked twelve-hour days for five months while famine, Spanish flu, and Communist revolutions swept central Europe and grieving voters demanded visible justice after ten million military deaths. Compared with Imperial Germany’s own March 1918 Treaty of Brest-Litovsk—which stripped Russia of 34 per cent of its population and 54 per cent of its industry—Versailles’s 13 per cent territorial reduction left Germany intact as Europe’s largest industrial power. Furthermore, Germany’s rapid economic and diplomatic recovery between 1924 and 1929 under the Dawes Plan, Locarno Treaties, League entry, and Young Plan proves Versailles was workable and peacefully revisable until the 1929 Great Depression struck.</p><p>Yet powerful evidence still demonstrates that the peacemakers made avoidable, deeply damaging mistakes. As British Treasury adviser John Maynard Keynes warned in December 1919, imposing massive open-ended reparations (fixed at £6.6 billion in 1921) while stripping German coalmines and merchant shipping destabilised central Europe and triggered the 1923 Ruhr hyperinflation crisis. Politically, barring German delegates from Paris and imposing Article 231 War Guilt branded the entire treaty a humiliating "Diktat". Even if reparations could be lowered later, Article 231 poisoned Germany’s young Weimar Republic from birth and handed nationalists a ready-made grievance.</p><p>The settlement’s glaring double standards over self-determination and disarmament also undermined its moral fairness. While new states like Poland and Czechoslovakia rightly freed millions from collapsed empires, placing over three million German speakers inside Czechoslovakia’s Sudetenland, severing East Prussia via the Polish Corridor, and banning Anschluss with Austria contradicted Wilson’s Fourteen Points. Similarly, slashing Germany to a 100,000-man army while victorious nations stayed heavily armed gave German revisionists an argument that even British leaders later struggled to answer.</p><p>Ultimately, the deepest weakness lay in Versailles’s awkward middle position—highlighted by modern historians and contemporary critics like Will Dyson alike. Because Wilson and Lloyd George blocked Clemenceau’s plan to break Germany apart, yet agreed to humiliate Germany with War Guilt and disarmament, Versailles was too harsh to win German reconciliation yet too mild to restrain German power permanently.</p><p>Overall, I only partially agree with the statement. Given the desperate pressures of 1919 and the 1924–29 recovery, Versailles was far more understandable and workable than early critics like Keynes claimed—and did not make war in 1939 inevitable. Nevertheless, excluding Germany from talks, inserting Article 231 War Guilt, and applying self-determination selectively were genuine, avoidable flaws that left European peace perilously fragile once the Great Depression hit.</p>',
      },
    },
    four_corners: {
      prompt: 'What is the fairest historical verdict on the 1919 Treaty of Versailles?',
      corners: [
        { label: 'Best Possible in 1919', summary: 'Grieving voters, famine, and collapsed empires allowed little else.' },
        { label: 'Disastrously Harsh', summary: 'Keynes and Dyson were right—War Guilt and £6.6bn bred war.' },
        { label: 'Too Soft to Restrain', summary: 'Foch was right—Germany stayed united and rebuilt quickly.' },
        { label: 'Workable Until 1929', summary: 'Dawes and Locarno proved peace worked until the Crash.' },
      ],
    },
  },
];

module.exports = { KT1_LESSONS };
