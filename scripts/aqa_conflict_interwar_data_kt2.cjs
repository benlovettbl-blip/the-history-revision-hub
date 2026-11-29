/**
 * Part 2 (KT2) Lesson Data (Lessons 5–8)
 * AQA GCSE (9–1) History Paper 1 Section B (8145/1B/B):
 * Conflict and Tension: The Inter-War Years, 1918–1939
 */

const KT2_LESSONS = [
  // ==========================================================================
  // LESSON 5 (KT 2.1): Formation, Covenant, Structure & Weaknesses of the League (1920)
  // ==========================================================================
  {
    id: 'lesson_2_1',
    num: '05',
    ktNum: 2,
    prefix: 'KT 2.1',
    thematic_strand: 'The League of Nations & Collective Security',
    title: 'KT 2.1: Formation, Covenant, Structure & Weaknesses of the League of Nations (1920)',
    enquiry: 'Was the League of Nations fatally flawed in its membership and structure from the day it opened?',
    datesBadge: '1920',
    topicLabel: 'Part 2 (KT2): The League of Nations & International Peace, 1920–1936',
    specification_anchor:
      '2.1 Formation, structure, and early membership of the League: Covenant aims (collective security, disarmament, improving living conditions, upholding Versailles); Structure and powers (Assembly, Council, Permanent Court of International Justice, Secretariat, moral condemnation, economic sanctions); Structural weaknesses (absence of the USA, USSR, and Germany, unanimity rule, lack of a standing army).',
    learning_objective:
      'Explain the League’s Covenant aims, institutional structure and powers, and why missing great powers, the unanimity rule, and the lack of a standing army created deep structural weaknesses.',
    banner_image: '/images/aqa_conflict_interwar/l05_banner_league_assembly_geneva_1920.jpg',
    banner_caption:
      'The Geneva conference hall of the League of Nations in 1920, where forty-two founding member states launched history’s first permanent peacekeeping parliament (Public Domain).',
    bridges: ['Covenant Aims', 'League Structure', 'Enforcement Tools', 'Missing Powers', 'Structural Flaws'],
    stages: [
      {
        stage: 1,
        date: 'Jan 1920',
        title: 'Birth of the League & the Covenant Aims',
        tag: '🕊️ THE COVENANT',
        actor: '42 Founding Member States in Geneva',
        trigger: 'League Covenant (Jan 1920), pledging collective security to prevent future wars.',
        desc: 'Covenant aims • collective security • disarmament • improving living conditions • upholding Versailles',
        connective: 'Set ambitious global goals for peace and human welfare while tying the League tightly to the 1919 treaties.',
        question: 'What four core aims did the League of Nations Covenant set out in 1920?',
        level_4:
          'Opened in Geneva in January 1920, the League Covenant set four aims: preventing aggression through collective security, encouraging disarmament, improving living conditions worldwide, and upholding Versailles.',
        image: '/images/aqa_conflict_interwar/l05_b2_palais_wilson_geneva.jpg',
        image_alt: 'Archival exterior view of the Palais Wilson in Geneva beside Lake Geneva, the first headquarters of the League of Nations',
        caption:
          'Palais Wilson on Lake Geneva, the original headquarters of the League of Nations named in honour of Woodrow Wilson (CC BY-SA 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'THE FOUR COVENANT AIMS (JAN 1920)',
          steps: [
            { label: 'Security', sub1: 'Collective action', sub2: 'Stop aggression' },
            { label: 'Disarm', sub1: 'Cut weapons', sub2: 'Uphold Versailles' },
            { label: 'Welfare', sub1: 'Jobs & health', sub2: 'Improve lives' },
          ],
        },
        vss_stat: 'Jan 1920 • 42 Founding Members in Geneva',
        vss_html:
          'The League <strong>Covenant</strong> pledged <strong>collective security</strong>, <strong>disarmament</strong>, <strong>improving living conditions</strong>, and <strong>upholding Versailles</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> In January 1920, diplomats from forty-two founding nations gathered beside Lake Geneva in neutral Switzerland to open the League of Nations. Written into the Treaty of Versailles as its founding charter, the League <strong>Covenant</strong> promised a bold new approach to world affairs. Instead of secret alliances, nations vowed to settle quarrels openly through law and negotiation.',
          '<span class="para-ref">[1.2]</span> The Covenant rested on four ambitious goals. First, members promised <strong>collective security</strong>—standing together so an attack on one state meant an attack on all. Second, it urged worldwide <strong>disarmament</strong> to shrink dangerous armies. Third, it committed nations to <strong>improving living conditions</strong> by fighting disease, poverty, and slavery. Fourth, it tasked the League with <strong>upholding Versailles</strong> and the wider Paris borders.',
        ],
      },
      {
        stage: 2,
        date: '1920',
        title: 'Assembly, Council, Court & Secretariat',
        tag: '🏛️ STRUCTURE & BODIES',
        actor: 'League Assembly, Executive Council, Judges & Civil Servants',
        trigger: 'Four Core Bodies, balancing democratic debate with great-power control.',
        desc: 'Assembly • Council • Permanent Court of International Justice • Secretariat',
        connective: 'Shared League work across the Assembly, Council, Permanent Court in The Hague, and Secretariat.',
        question: 'How did the main bodies inside the League of Nations share responsibilities?',
        level_4:
          'The Assembly met yearly with one vote per nation, the smaller Council (led by Britain, France, Italy, and Japan) handled emergencies, the Permanent Court judged legal disputes in The Hague, and the Secretariat ran daily administration.',
        image: '/images/aqa_conflict_interwar/l05_b3_peace_palace_hague.jpg',
        image_alt: 'Photograph of the Peace Palace in The Hague, seat of the League’s Permanent Court of International Justice',
        caption:
          'The Peace Palace in The Hague, home of the Permanent Court of International Justice established by the League of Nations (CC BY-SA 3.0).',
        vss_mode: 'photo',
        vss_stat: 'Assembly • Council • Hague Court • Secretariat',
        vss_html:
          'The League ran through its <strong>Assembly</strong>, great-power <strong>Council</strong>, <strong>Permanent Court of International Justice</strong>, and <strong>Secretariat</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> The League was organised around four central institutions. The <strong>Assembly</strong> functioned as the world parliament, where every member state held one equal vote on budgets and new members—though it met only once a year in September. Urgent crises were handled by the smaller <strong>Council</strong>, which met several times a year and was led by four permanent great powers: Britain, France, Italy, and Japan.',
          '<span class="para-ref">[2.2]</span> Alongside them sat the <strong>Permanent Court of International Justice</strong> at the Peace Palace in The Hague. Its fifteen expert judges settled legal border disputes, though they could not force nations to obey verdicts. Behind the scenes, an underfunded civil service called the <strong>Secretariat</strong> translated documents, kept records, and coordinated specialist humanitarian commissions.',
        ],
      },
      {
        stage: 3,
        date: '1920',
        title: 'Powers of Enforcement: Moral Pressure & Sanctions',
        tag: '⚖️ POWERS & LIMITS',
        actor: 'League Council & Member Governments',
        trigger: 'Article 16 Sanctions, relying on moral shame and trade bans rather than troops.',
        desc: 'moral condemnation • economic sanctions • lack of a standing army',
        connective: 'Worked only when rival governments cared about world opinion and feared trade boycotts.',
        question: 'What powers could the League use to stop an aggressor, and what was missing?',
        level_4:
          'Under Article 16, the League could issue moral condemnation and impose economic sanctions to cut off an aggressor’s trade, yet it lacked a standing army of its own to enforce decisions by force.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Article 16 Enforcement Ladder',
          title: 'How the League Tried to Stop Aggression Without Its Own Army',
          default_index: 0,
          caption: 'Step through the League’s three-stage deterrent ladder to see why powerful dictators later ignored it.',
          steps: [
            {
              tab_label: '1. Mitigation',
              date: 'Step 1: Talks',
              badge: 'Arbitration',
              color: '#0284c7',
              title: 'Diplomatic Talks & Court Arbitration',
              prose:
                'First, disputing states were expected to submit quarrels to the Council or the Permanent Court of International Justice and wait three months before fighting.',
            },
            {
              tab_label: '2. Condemnation',
              date: 'Step 2: Shame',
              badge: 'Moral Pressure',
              color: '#b45309',
              title: 'Public Moral Condemnation',
              prose:
                'If a state still attacked, the League issued formal moral condemnation—hoping public global disapproval would embarrass the aggressor into withdrawing.',
            },
            {
              tab_label: '3. Sanctions',
              date: 'Step 3: Trade Ban',
              badge: 'No Standing Army',
              color: '#b91c1c',
              title: 'Economic Sanctions (With Zero League Troops)',
              prose:
                'Finally, members could ban trade with the aggressor. Without a standing army—and with the wealthy USA still free to trade—sanctions rarely stopped determined great powers.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'THE LEAGUE’S THREE-STEP DETERRENT',
          steps: [
            { label: 'Condemn', sub1: 'Moral shame', sub2: 'World opinion' },
            { label: 'Sanctions', sub1: 'Trade boycott', sub2: 'Article 16' },
            { label: 'No Army', sub1: 'Voluntary force', sub2: 'Weak deterrent' },
          ],
        },
        vss_stat: 'Moral Condemnation • Sanctions • No Army',
        vss_html:
          'The League relied on <strong>moral condemnation</strong> and <strong>economic sanctions</strong> despite its lack of a <strong>standing army</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> To deter aggression, Article 16 of the Covenant gave the League a staged ladder of powers. First, the Council could bring warring nations to Geneva for mediation or issue public <strong>moral condemnation</strong>, warning an aggressor that world opinion stood against it. For small European states dependent on goodwill, diplomatic shame could be persuasive.',
          '<span class="para-ref">[3.2]</span> If words failed, members were meant to impose <strong>economic sanctions</strong>—cutting off trade, loans, and raw materials to starve an aggressor’s war machine. Crucially, however, the League had no <strong>standing army</strong> of its own. Military force depended entirely on Britain and France volunteering their own troops—something war-weary voters refused to risk for distant disputes.',
        ],
      },
      {
        stage: 4,
        date: '1920–1926',
        title: 'Missing Great Powers: USA, USSR & Germany',
        tag: '🚫 ABSENT GIANTS',
        actor: 'United States, Soviet Russia & Weimar Germany',
        trigger: 'Absence of the USA, leaving Britain and France to carry the League alone.',
        desc: 'absence of the USA • USSR • Germany • Anglo-French self-interest',
        connective: 'Drained the League of global financial muscle and painted it as a biased Anglo-French club.',
        question: 'Why did the absence of the USA, USSR, and Germany weaken the League from birth?',
        level_4:
          'The absence of the USA robbed the League of the world’s richest economy and crippled economic sanctions, while excluding Germany (until 1926) and Communist USSR (until 1934) made it look like a biased victors’ club.',
        image: '/images/aqa_conflict_interwar/ki_woodrow_wilson.jpg',
        image_alt: '1919 studio portrait of US President Woodrow Wilson, architect of the League whose own Senate refused to join',
        caption:
          'President Woodrow Wilson (1919): despite designing the League of Nations, he could not persuade the US Senate to let America join (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: '✗ MISSING GIANTS (1920)',
          rightHeader: '✗ RESULTING IMPACT',
          leftItems: [
            { title: 'USA Never Joined', sub: 'Senate isolationism' },
            { title: 'Germany & USSR', sub: 'Excluded at start' },
          ],
          rightItems: [
            { title: 'Weak Sanctions', sub: 'US still traded freely' },
            { title: 'UK/France Split', sub: 'Put own empires first' },
          ],
        },
        vss_stat: 'USA Never Joined • Germany (1926) • USSR (1934)',
        vss_html:
          'The <strong>absence of the USA</strong>, <strong>USSR</strong>, and <strong>Germany</strong> crippled sanctions and left war-weary Britain and France in charge.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> The League’s deepest birth defect was who sat outside its doors. Most devastating was the <strong>absence of the USA</strong>. Even though President Wilson had designed the League, the Republican US Senate voted against joining in 1919–20. Without the world’s wealthiest industrial giant, League economic sanctions lost their bite, because sanctioned aggressors could simply keep trading with American businesses.',
          '<span class="para-ref">[4.2]</span> Two other European giants were barred at the start. Defeated <strong>Germany</strong> was excluded until 1926, reinforcing resentment that Geneva was a "victors’ club". Meanwhile, Western leaders refused to admit the Communist <strong>USSR</strong> until 1934. That left exhausted Britain and France to lead the League—two rivals who disagreed constantly over whether to rebuild or restrain Germany.',
        ],
      },
      {
        stage: 5,
        date: '1920',
        title: 'The Unanimity Rule & Paralysing Structural Weaknesses',
        tag: '⚙️ STRUCTURAL FLAWS',
        actor: 'League Council & Assembly Delegates',
        trigger: 'Unanimity Rule & Council Veto, allowing a single vote to block decisive action.',
        desc: 'structural weaknesses • unanimity rule • permanent veto • slow decisions',
        connective: 'Meant the League was built for polite peacetime debate rather than fast resistance against ruthless dictators.',
        question: 'How did the unanimity rule and voting structure paralyse the League?',
        level_4:
          'Because the Assembly met only once a year and decisions in both Assembly and Council required the unanimity rule—plus permanent Council vetoes—a single nation could stall or block emergency action.',
        image: '/images/aqa_conflict_interwar/atlas/aqa_conflict_interwar_era_2_league_crises_1920_1936.svg',
        image_alt: 'Reference map showing Geneva League headquarters alongside 1920s disputes and the 1930s Manchurian and Abyssinian crises',
        caption:
          'Reference Map: Geneva headquarters and the global sweep of League disputes from Aaland and Corfu to Manchuria and Abyssinia (Hub GIS Studio).',
        vss_mode: 'photo',
        vss_stat: 'Unanimity Rule • Permanent Council Veto',
        vss_html:
          'Deep <strong>structural weaknesses</strong>—especially the <strong>unanimity rule</strong> and Council vetoes—made rapid crisis action almost impossible.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Beyond missing members, built-in <strong>structural weaknesses</strong> slowed the League to a crawl. Both the Assembly and the Council operated under the <strong>unanimity rule</strong>, meaning major decisions required every single voting member to agree. On top of that, each permanent Council member—Britain, France, Italy, and Japan—held a veto that could block resolutions threatening its own interests.',
          '<span class="para-ref">[5.2]</span> Because the Assembly met just once a year and the underfunded Secretariat could not mount rapid investigations, determined aggressors could seize territory long before Geneva agreed a response. Even worse, Britain and France frequently prioritised their own empires and economies over collective security. Yet during the calmer 1920s, hopes remained high that patient cooperation could still make Wilson’s dream work.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Articles 10 & 16 of the Covenant of the League of Nations (1920)',
        type: 'text',
        quote:
          'Article 10: The Members of the League undertake to respect and preserve against external aggression the territorial integrity of all Members. Article 16: Should any Member resort to war, it shall be deemed to have committed an act of war against all other Members, who undertake immediately to sever all trade and financial relations.',
        provenance: 'Official text of Articles 10 and 16 of the Covenant of the League of Nations, effective 10 January 1920.',
        question_badge: 'Founding Charter',
        question: 'How did Articles 10 and 16 aim to make collective security work in theory?',
        model_answer:
          'Article 10 pledged all members to protect each other’s borders, while Article 16 promised immediate, united economic sanctions cutting off trade and finance against any member that went to war.',
        context:
          'Article 10 was the exact clause US Senator Henry Cabot Lodge attacked most fiercely, claiming it could drag American soldiers into foreign wars without Congress approving.',
        discussion_prompt:
          'Why was there such a huge gap between the tough wording of Article 16 on paper and how Britain and France actually behaved in crises?',
      },
      {
        letter: 'B',
        title: 'Punch Cartoon: "The Gap in the Bridge" (10 December 1919)',
        type: 'image',
        image: '/images/aqa_conflict_interwar/l05_src_b_gap_in_the_bridge_1919.jpg',
        image_alt: 'December 1919 Punch cartoon titled The Gap in the Bridge showing a stone bridge labelled Belgium, France, England, Italy missing its central keystone while Uncle Sam reclines smoking beside a block marked KEYSTONE USA',
        caption:
          'Leonard Raven-Hill, "The Gap in the Bridge" (Punch, 10 December 1919): Uncle Sam smokes casually beside the "KEYSTONE USA" while the League bridge lacks its central arch stone (Public Domain).',
        provenance: 'Political cartoon by Leonard Raven-Hill published in the British satirical magazine Punch, 10 December 1919.',
        question_badge: 'AQA Visual Source Utility',
        question: 'Source B suggests the League of Nations will collapse without the United States. How do you know?',
        model_answer:
          'Raven-Hill draws the League as a stone bridge built by Belgium, France, England, and Italy that cannot stand safely because its central arch stone—labelled "KEYSTONE USA"—sits unused beside a relaxed, smoking Uncle Sam, even though a sign notes the bridge was designed by the US President.',
        context:
          'Published weeks after the US Senate first rejected the Treaty of Versailles in November 1919, this iconic cartoon captured European shock at American withdrawal.',
        discussion_prompt:
          'Why is the image of a missing "keystone" such an effective metaphor for the USA’s absence from the League of Nations?',
      },
      {
        letter: 'C',
        title: 'British Foreign Secretary Lord Balfour Opens the League (1920)',
        type: 'text',
        quote:
          'Cynics say we have no divisions of infantry and no battleships under a Geneva flag. They forget that the League’s true weapon is the united conscience of civilised nations. No government dare defy the moral judgement of the whole world.',
        provenance: 'Adapted from a speech by British statesman Arthur Balfour defending the League of Nations, 1920.',
        question_badge: 'Early Optimism',
        question: 'What strength did supporters like Lord Balfour believe would make the League succeed despite having no army?',
        model_answer:
          'Balfour argued that united "moral condemnation" from global public opinion would shame any government out of aggression without needing League armies or battleships.',
        context:
          'In 1920, following the horror of WWI, many liberal politicians genuinely hoped public opinion and open diplomacy would deter aggression.',
        discussion_prompt:
          'Why did Balfour’s faith in "moral judgement" work against small democracies in the 1920s but fail against dictators in the 1930s?',
      },
      {
        letter: 'D',
        title: 'Punch Cartoon: "The Child Who Wanted to Play by Himself" (1919)',
        type: 'image',
        image: '/images/aqa_conflict_interwar/l05_src_d_us_senate_league_cartoon_1919.jpg',
        image_alt: '1919 Punch cartoon showing President Wilson dragging a reluctant small child wearing a USA hat toward the Temple of Peace where other nations are gathered',
        caption:
          '"The Child Who Wanted to Play by Himself" (Punch, London, 1919): President Wilson urges a reluctant child wearing a "U.S.A." hat to enter the Temple of Peace (Public Domain).',
        provenance: 'Political cartoon published in the British satirical magazine Punch, 1919.',
        question_badge: 'Satirical Commentary',
        question: 'How does Source D portray American reluctance to join the League of Nations?',
        model_answer:
          'Source D mocks US isolationism by depicting the USA as a sulky, stubborn child refusing to join other nations inside the "Temple of Peace" despite President Wilson’s embarrassed promises.',
        context:
          'British commentators felt deeply let down because Wilson had insisted on shaping Versailles around his League before America walked away.',
        discussion_prompt:
          'Compare Sources B and D: how do both 1919 British cartoons reflect different emotions—fear versus mockery—about US withdrawal?',
      },
      {
        letter: 'E',
        title: 'A French Diplomat Explains France’s Doubts About Geneva (1920)',
        type: 'text',
        quote:
          'With America gone across the Atlantic and Britain cutting her army to save pounds, who will actually stop Germany if she rearms? Fine speeches in Geneva will not stop German divisions crossing the Rhine.',
        provenance: 'Adapted from private correspondence by a senior French Foreign Ministry official in Paris, spring 1920.',
        question_badge: 'Allied Divisions',
        question: 'Why did French officials lose faith in the League’s structure as early as 1920 according to Source E?',
        model_answer:
          'With the USA absent and Britain reducing its army, French diplomats doubted that Geneva speeches or sanctions could defend France’s Rhineland frontier against a future resurgent Germany.',
        context:
          'Because France distrusted the League’s lack of a standing army, Paris signed separate military alliances with Poland (1921) and Czechoslovakia (1924)—bypassing Geneva.',
        discussion_prompt:
          'How did Britain’s and France’s differing priorities inside the Council weaken the League right from 1920?',
      },
    ],
    vocab: [
      { term: 'Covenant', definition: 'The founding constitution of twenty-six articles setting out the aims, rules, and powers of the League of Nations.' },
      { term: 'Collective security', definition: 'The principle that all League members would unite diplomatically, economically, or militarily to deter an attack on any single state.' },
      { term: 'Assembly', definition: 'The annual parliament of the League of Nations where every member state held one equal vote.' },
      { term: 'Council', definition: 'The smaller executive committee of the League, led by permanent members Britain, France, Italy, and Japan, handling urgent crises.' },
      { term: 'Secretariat', definition: 'The League’s permanent civil service in Geneva responsible for administration, translation, and supporting commissions.' },
      { term: 'Moral condemnation', definition: 'Public formal disapproval issued by the League to shame an aggressive nation in front of world opinion.' },
      { term: 'Economic sanctions', definition: 'Coordinated bans on trade, loans, and supplies imposed under Article 16 to pressure an aggressor to back down.' },
      { term: 'Unanimity rule', definition: 'The voting rule requiring every member in the Assembly or Council to agree, allowing a single vote to block action.' },
    ],
    vocab_cloze_text:
      'Signed in 1920, the League [Covenant] championed [Collective security] through an annual [Assembly], an executive [Council], and an administrative [Secretariat]. Without its own army, Geneva relied on [Moral condemnation] and [Economic sanctions], yet missing great powers and the paralysing [Unanimity rule] made fast crisis action extraordinarily difficult.',
    do_now: [],
    quiz: [
      { stage: 1, q: 'In which neutral European city was the headquarters of the League of Nations located?', options: ['Geneva in Switzerland', 'Paris in France', 'London in Britain', 'Vienna in Austria'], a: 'Geneva in Switzerland', explanation: 'Forty-two founding nations opened the League of Nations in neutral Geneva in January 1920.' },
      { stage: 1, q: 'What was the name of the founding charter setting out the League’s rules and aims?', options: ['The Covenant', 'The Fourteen Points', 'The Locarno Pact', 'The Lytton Report'], a: 'The Covenant', explanation: 'The 26-article League Covenant formed the opening section of the Treaty of Versailles.' },
      { stage: 1, q: 'What did the League aim of "collective security" mean?', options: ['Members standing together so an attack on one meant an attack on all', 'Building a giant secret alliance against France', 'Allowing every nation to double its army', 'Closing all international borders'], a: 'Members standing together so an attack on one meant an attack on all', explanation: 'Collective security aimed to deter aggression through united international action.' },
      { stage: 1, q: 'Besides stopping war and encouraging disarmament, what social aim was written into the Covenant?', options: ['Improving living conditions by fighting disease, poverty, and slavery', 'Expanding European empires in Africa', 'Abolishing all trade unions', 'Banning foreign travel'], a: 'Improving living conditions by fighting disease, poverty, and slavery', explanation: 'The League set up humanitarian commissions to tackle refugees, disease, slavery, and labour conditions.' },
      { stage: 2, q: 'How often did the League of Nations Assembly meet each year?', options: ['Only once a year in September', 'Every single week', 'Once every five years', 'Every day in Paris'], a: 'Only once a year in September', explanation: 'Meeting only once a year made the Assembly far too slow for sudden international crises.' },
      { stage: 2, q: 'Which four countries were the original permanent members of the League Council in 1920?', options: ['Britain, France, Italy, and Japan', 'USA, USSR, Germany, and Spain', 'Poland, Sweden, Greece, and Brazil', 'Britain, USA, Germany, and China'], a: 'Britain, France, Italy, and Japan', explanation: 'The four victorious Allied powers Britain, France, Italy, and Japan held permanent Council seats.' },
      { stage: 2, q: 'Where was the League’s Permanent Court of International Justice based?', options: ['The Peace Palace in The Hague', 'The Hall of Mirrors in Versailles', 'The Reichstag in Berlin', 'Downing Street in London'], a: 'The Peace Palace in The Hague', explanation: 'Fifteen judges at The Hague resolved legal border disputes, though they could not enforce rulings.' },
      { stage: 2, q: 'What was the role of the League’s Secretariat?', options: ['Translating documents, keeping records, and coordinating commissions', 'Commanding the League’s standing army', 'Collecting German reparations by force', 'Casting tie-breaking votes in the Council'], a: 'Translating documents, keeping records, and coordinating commissions', explanation: 'The small, underfunded Secretariat served as the League’s permanent civil service.' },
      { stage: 3, q: 'Which Article of the Covenant authorised economic sanctions against an aggressor?', options: ['Article 16', 'Article 231', 'Article 48', 'Article 1'], a: 'Article 16', explanation: 'Article 16 empowered members to sever trade and finance with any state resorting to war.' },
      { stage: 3, q: 'What was the League’s first non-violent weapon intended to shame an aggressive government?', options: ['Moral condemnation', 'Naval blockade', 'Air bombardment', 'Secret assassination'], a: 'Moral condemnation', explanation: 'The Council issued formal moral condemnation hoping world opinion would force aggressors to stop.' },
      { stage: 3, q: 'What vital military force did the League of Nations completely lack?', options: ['A standing army of its own', 'A diplomatic postal service', 'A legal courtroom', 'An Assembly meeting room'], a: 'A standing army of its own', explanation: 'The League had no troops of its own and depended on Britain and France volunteering forces.' },
      { stage: 3, q: 'Why were Britain and France reluctant to supply soldiers to enforce League rulings?', options: ['War-weary voters refused to risk troops for distant disputes', 'Neither country owned any warships or soldiers', 'The USA forbade Britain from having an army', 'Switzerland banned all military alliances'], a: 'War-weary voters refused to risk troops for distant disputes', explanation: 'Exhausted by WWI losses and economic debts, British and French voters hated risking new wars.' },
      { stage: 4, q: 'Which major world power’s absence dealt the heaviest blow to League economic sanctions?', options: ['The USA', 'Sweden', 'Belgium', 'Austria'], a: 'The USA', explanation: 'Because the USA never joined, sanctioned nations could simply keep trading with wealthy US firms.' },
      { stage: 4, q: 'Until which year was defeated Germany excluded from joining the League of Nations?', options: ['1926', '1920', '1938', '1931'], a: '1926', explanation: 'Germany was kept out until 1926 after the Locarno Treaties, feeding claims of a "victors’ club".' },
      { stage: 4, q: 'Until which year was the Communist USSR excluded from the League of Nations?', options: ['1934', '1921', '1926', '1939'], a: '1934', explanation: 'Western distrust of Communism kept the USSR out until 1934—after Hitler came to power.' },
      { stage: 4, q: 'Which two war-weary European powers were left carrying the main burden of leading the League?', options: ['Britain and France', 'Italy and Germany', 'Spain and Portugal', 'Poland and Greece'], a: 'Britain and France', explanation: 'With the USA, Germany, and USSR absent in 1920, exhausted Britain and France led the League.' },
      { stage: 5, q: 'What did the League’s "unanimity rule" require for major decisions in the Assembly and Council?', options: ['Every single voting member had to agree', 'Only Britain and France had to vote', 'A simple majority of 51 per cent', 'Approval from the US Senate'], a: 'Every single voting member had to agree', explanation: 'Requiring unanimous agreement allowed any single state to delay or block decisive action.' },
      { stage: 5, q: 'What special voting power did permanent Council members like Britain, France, Italy, and Japan hold?', options: ['A veto that could block resolutions threatening their interests', 'Ten votes each in the Assembly', 'Control over the Peace Palace judges', 'The right to expel the Secretariat'], a: 'A veto that could block resolutions threatening their interests', explanation: 'Permanent Council vetoes later prevented strong action when Japan and Italy became aggressors.' },
      { stage: 5, q: 'How did the Assembly’s schedule slow the League during sudden international crises?', options: ['It met only once a year, letting aggressors seize land rapidly', 'It met secretly in New York', 'It required ten years to print minutes', 'It refused to discuss border disputes'], a: 'It met only once a year, letting aggressors seize land rapidly', explanation: 'Slow annual sessions and an underfunded Secretariat left Geneva trailing behind fast-moving crises.' },
      { stage: 5, q: 'What constant temptation undermined Britain and France’s commitment to collective security?', options: ['Prioritising their own empires and economies over League duties', 'Handing all colonies to Geneva', 'Uniting with Soviet Russia in 1920', 'Abolishing the Permanent Court'], a: 'Prioritising their own empires and economies over League duties', explanation: 'Self-interest repeatedly trumped collective security whenever sanctions threatened British or French trade.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'B',
        question: 'Source B suggests the League of Nations was dangerously weak without the USA. How do you know? Explain your answer using Source B and your contextual knowledge. [4 marks]',
        tier_l1: 'Source B shows a bridge with a big gap in the middle and Uncle Sam sitting next to the keystone labelled USA.',
        tier_l2: 'Source B shows the League as a stone bridge built by Belgium, France, England, and Italy with a huge empty gap in the centre, while Uncle Sam lounges smoking beside the unused "KEYSTONE USA". From contextual knowledge, the Republican US Senate rejected the Treaty of Versailles in 1919–20, depriving the League of America’s economic power.',
        tier_l4:
          '<p>Source B clearly suggests the League of Nations was fatally weakened by America’s absence through its central bridge metaphor. Drawn by Leonard Raven-Hill in <em>Punch</em> in December 1919, the cartoon shows the League bridge supported by Belgium, France, England, and Italy sagging over a gap because its vital middle arch stone—"KEYSTONE USA"—sits idle beside a relaxed, smoking Uncle Sam, even though the signpost highlights that the bridge was designed by the US President. From contextual knowledge, the US Senate’s rejection of Versailles in 1919–20 robbed the League of the world’s wealthiest industrial economy, crippling Article 16 economic sanctions from the very start.</p>',
      },
      q3: {
        type: 'aqa_account_8',
        marks: 8,
        question: 'Write an account of how the League of Nations’ membership and structure created weaknesses in international peacekeeping from 1920. [8 marks]',
        tier_l1: 'The League started in 1920 without the USA, Germany, or the USSR. It also had no army and needed everyone to agree, so it was weak.',
        tier_l2: 'From January 1920, the League’s missing great powers undermined collective security: the US Senate rejected membership, crippling Article 16 economic sanctions, while excluding Germany (until 1926) and the USSR (until 1934) made Geneva seem like an Anglo-French victors’ club. Structurally, the Assembly met only once a year, decisions required the unanimity rule, permanent Council members held vetoes, and the League possessed no standing army—leaving enforcement dependent on war-weary Britain and France.',
        tier_l4:
          '<p>When the League of Nations opened in Geneva in January 1920, its lofty Covenant aims of collective security and disarmament were immediately undermined by who stood outside its doors. First, the Republican US Senate’s refusal to ratify Versailles caused the catastrophic absence of the USA. Without the world’s richest economy, Article 16 economic sanctions lost their teeth because any sanctioned aggressor could simply keep trading with American firms. Simultaneously, barring defeated Germany until 1926 and Communist Soviet Russia until 1934 allowed critics to dismiss the League as a biased "victors’ club" designed merely to uphold Versailles.</p><p>Second, leaving exhausted Britain and France as the dominant Council leaders created immediate diplomatic paralysis. Both nations were burdened by war debts, war-weary voters, and competing priorities: France wanted strict security against Germany, while Britain prioritised rebuilding European trade and defending its global empire.</p><p>Third, these membership flaws were magnified by built-in structural weaknesses. Because the League possessed no standing army of its own, it relied heavily on moral condemnation and voluntary sanctions. Worse still, the Assembly met just once a year, major votes required the paralysing unanimity rule, and permanent Council members—Britain, France, Italy, and Japan—each wielded a veto. Consequently, while Geneva could mediate minor disputes in the calm 1920s, its membership gaps and slow decision-making left it dangerously fragile whenever a great power later chose aggression.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"The absence of the USA was the main weakness of the League of Nations when it was set up in 1920." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'The USA not joining was a huge weakness because it was the richest country. However, the League also had no army, needed unanimous votes, and left out Germany and the USSR.',
        tier_l2: 'The absence of the USA was a massive blow in 1920 because American trade made Article 16 economic sanctions ineffective and left Britain and France carrying the League alone—as Punch’s "Gap in the Bridge" cartoon showed. However, structural weaknesses such as the lack of a standing army, the unanimity rule, permanent Council vetoes, and an Assembly meeting only once a year also paralysed Geneva. Furthermore, excluding Germany and the USSR and tying the League to Versailles bred deep resentment. Overall, US absence was the single biggest blow because it worsened every other weakness.',
        tier_l4:
          '<p>The absence of the United States was undeniably an enormous blow to the League of Nations from the moment it opened in January 1920. As Leonard Raven-Hill’s December 1919 <em>Punch</em> cartoon "The Gap in the Bridge" captured so vividly, Woodrow Wilson had designed the League, yet the isolationist US Senate refused to let America become its central keystone. Economically, the USA was the world’s wealthiest industrial and financial power; without American participation, Article 16 economic sanctions were fatally compromised because aggressors could simply continue buying oil, steel, and weapons from US companies. Diplomatically, America’s exit also stripped away the neutral heavyweight that might have mediated between cautious Britain and anxious France.</p><p>However, built-in structural weaknesses inside the League’s own Covenant were equally damaging. Most critically, the League possessed no standing army of its own, forcing it to rely on moral condemnation—which impressed democracies far more than ruthless dictators—and voluntary national troops that war-weary voters hated risking. Decision-making was also painstakingly slow: the Assembly met only once a year in September, the underfunded Secretariat struggled to manage crises, and the unanimity rule meant a single dissenting nation could block decisive action. Giving permanent Council seats and vetoes to Britain, France, Italy, and Japan meant any major aggressor on the Council could obstruct resolutions against itself.</p><p>A third major weakness lay in the League’s wider membership exclusions and its controversial link to Versailles. Barring defeated Germany until 1926 and Communist Soviet Russia until 1934 left two of Europe’s largest states outside collective security, reinforcing nationalist claims that Geneva was merely an Anglo-French "victors’ club" enforcing an unfair 1919 settlement. Even inside the Council, Britain and France pursued conflicting national interests—Britain prioritising empire and trade recovery, France prioritising military encirclement of Germany.</p><p>Crucially, these flaws interacted directly. The absence of the USA made the lack of a standing army and Anglo-French rivalry far more dangerous, because Britain and France were too financially exhausted after 1918 to police the globe alone. Conversely, even if the USA had joined, the unanimity rule and absence of an independent military force would still have hindered rapid intervention.</p><p>Overall, I largely agree with the statement. While structural flaws—especially the lack of a standing army and the unanimity rule—built paralysis into Geneva’s machinery, the absence of the USA was the single most damaging weakness of 1920 because it hollow-shelled economic sanctions, demoralised supporters from day one, and left war-weary Britain and France bearing a global burden they lacked the will to enforce.</p>',
      },
    },
    four_corners: {
      prompt: 'Which birth weakness hurt the League of Nations most severely from 1920?',
      corners: [
        { label: 'Absence of the USA', summary: 'Ruined economic sanctions and removed the world’s richest power.' },
        { label: 'No Standing Army', summary: 'Forced Geneva to rely on moral shame and voluntary troops.' },
        { label: 'Unanimity & Veto', summary: 'Allowed one stubborn country to paralyse emergency action.' },
        { label: 'Exclusion of Reich/USSR', summary: 'Made Geneva look like a biased Anglo-French victors’ club.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 6 (KT 2.2): Early 1920s Successes, Failures & Commissions (1920–1925)
  // ==========================================================================
  {
    id: 'lesson_2_2',
    num: '06',
    ktNum: 2,
    prefix: 'KT 2.2',
    thematic_strand: 'The League of Nations & Collective Security',
    title: 'KT 2.2: Early 1920s Successes & Failures: Aaland Islands, Upper Silesia, Corfu, Bulgaria & Commissions (1920–1925)',
    enquiry: 'How successful was the League of Nations in keeping peace and improving lives during the early 1920s?',
    datesBadge: '1920–1925',
    topicLabel: 'Part 2 (KT2): The League of Nations & International Peace, 1920–1936',
    specification_anchor:
      '2.2 The League in the 1920s: successes and failures: Successes: Aaland Islands (1921), Upper Silesia (1921), Bulgaria (1925), and humanitarian commissions (refugees, health, slavery, ILO); Failures: Vilna (1920) and Corfu (1923).',
    learning_objective:
      'Evaluate the League’s early 1920s record across territorial successes (Aaland Islands, Upper Silesia, Bulgaria), failures (Vilna, Corfu), and humanitarian commissions (refugees, health, slavery, ILO).',
    banner_image: '/images/aqa_conflict_interwar/l06_banner_upper_silesia_plebiscite_1921.jpg',
    banner_caption:
      '1921 partition proposals following the League-supervised Upper Silesia plebiscite, showing how Geneva divided disputed industrial borders peacefully (CC BY 4.0).',
    bridges: ['Aaland & Silesia', 'Vilna Failure', 'Corfu Bully', 'Bulgaria Success', 'Humanitarian Work'],
    stages: [
      {
        stage: 1,
        date: '1921',
        title: 'Border Successes: Aaland Islands & Upper Silesia',
        tag: '✅ 1921 SUCCESSES',
        actor: 'Sweden, Finland, Germany, Poland & League Arbitrators',
        trigger: 'Peaceful Rulings (1921), proving small and medium nations could accept League verdicts.',
        desc: 'Aaland Islands (1921) • Upper Silesia (1921) • plebiscite • peaceful arbitration',
        connective: 'Gave early supporters real proof that calm mediation could settle tense post-war border rows.',
        question: 'How did the League resolve Aaland Islands and Upper Silesia in 1921?',
        level_4:
          'In 1921 the League awarded the Aaland Islands to Finland with Swedish minority protections—which Sweden accepted—and partitioned Upper Silesia between Germany and Poland after a supervised plebiscite.',
        image: '/images/aqa_conflict_interwar/l05_b3_peace_palace_hague.jpg',
        image_alt: 'Archival view of the Peace Palace in The Hague representing League international arbitration',
        caption:
          'International arbitration championed by the League helped resolve both the Aaland Islands and Upper Silesia disputes peacefully in 1921 (CC BY-SA 3.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: '1921 LEAGUE BORDER SUCCESSES',
          steps: [
            { label: 'Aaland 1921', sub1: 'Sweden vs Finland', sub2: 'Finland keeps + rights' },
            { label: 'Silesia 1921', sub1: 'Germany vs Poland', sub2: 'League plebiscite' },
            { label: 'Accepted', sub1: 'Rail & water shared', sub2: 'Zero warfare' },
          ],
        },
        vss_stat: '1921 • Aaland Islands & Upper Silesia Solved',
        vss_html:
          'Early League successes resolved the <strong>Aaland Islands (1921)</strong> and partitioned <strong>Upper Silesia (1921)</strong> peacefully.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> During its opening years, the League scored genuine peacekeeping triumphs when rival nations agreed to respect arbitration. In 1921, Sweden and Finland came close to fighting over the strategic <strong>Aaland Islands</strong> in the Baltic Sea. Both countries invited the League to decide. Geneva awarded the islands to Finland on condition that Swedish-speaking islanders kept their language and no forts were built—and Sweden accepted the verdict.',
          '<span class="para-ref">[1.2]</span> That same year, the League tackled <strong>Upper Silesia</strong>, a vital coal-and-steel borderland disputed between Germany and Poland. British and French troops oversaw a peaceful plebiscite in 1921. The League then split the region along voting lines: rural areas went to Germany and industrial towns to Poland, with shared rail and water safeguards. Both sides accepted the border for eighteen years.',
        ],
      },
      {
        stage: 2,
        date: '1920',
        title: 'First Failure: The Polish Seizure of Vilna',
        tag: '❌ VILNA (1920)',
        actor: 'Poland, Lithuania, France & Britain',
        trigger: 'Polish Occupation of Vilna (1920), ignored by France to keep a Polish ally.',
        desc: 'Vilna (1920) • Polish seizure • Anglo-French inaction • double standards',
        connective: 'Exposed right away that Britain and France would overlook aggression by a useful strategic ally.',
        question: 'Why did the League fail to reverse Poland’s seizure of Vilna in 1920?',
        level_4:
          'When a Polish army seized Lithuania’s capital Vilna in 1920, the League protested but took no action because France wanted Poland as an eastern ally against Germany and Britain refused to send troops alone.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: '1920s Disputes Scorecard',
          title: 'Why Did Some 1920s Disputes Succeed While Others Failed?',
          default_index: 0,
          caption: 'Compare the five classic 1920s League disputes to spot the clear pattern behind Geneva’s mixed record.',
          steps: [
            {
              tab_label: '1. Vilna (1920)',
              date: 'Failure ❌',
              badge: 'French Ally',
              color: '#b91c1c',
              title: 'Poland Kept Lithuania’s Capital Vilna',
              prose:
                'Polish troops seized Vilna; France refused to punish its Polish ally against Germany and Britain would not act alone, leaving Poland in possession.',
            },
            {
              tab_label: '2. Aaland & Silesia',
              date: 'Success ✅',
              badge: 'Mutual Consent',
              color: '#047857',
              title: 'Sweden/Finland & Germany/Poland (1921)',
              prose:
                'When smaller or exhausted states accepted League mediation and plebiscites, fair compromises prevented bloodshed and lasted.',
            },
            {
              tab_label: '3. Corfu (1923)',
              date: 'Failure ❌',
              badge: 'Great Power Bully',
              color: '#b91c1c',
              title: 'Mussolini Bombarded Greek Corfu',
              prose:
                'Italy ignored the League, bypassed Geneva via the Conference of Ambassadors, and forced innocent Greece to pay 50 million lire.',
            },
            {
              tab_label: '4. Bulgaria (1925)',
              date: 'Success ✅',
              badge: 'Small State Obeyed',
              color: '#047857',
              title: 'Greece Ordered Out of Bulgaria',
              prose:
                'When Greek troops invaded Bulgaria, the League swiftly threatened sanctions—forcing Greece to pull back, though Greeks bitterly noted the double standard after Corfu.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: '✓ 1920S SUCCESSES',
          rightHeader: '✗ 1920S FAILURES',
          leftItems: [
            { title: 'Aaland & Silesia', sub: '1921 peaceful rulings' },
            { title: 'Bulgaria (1925)', sub: 'Greece pulled back' },
          ],
          rightItems: [
            { title: 'Vilna (1920)', sub: 'France shielded Poland' },
            { title: 'Corfu (1923)', sub: 'Mussolini bullied League' },
          ],
        },
        vss_stat: '1920 Vilna • Strategic Self-Interest Won',
        vss_html:
          'At <strong>Vilna (1920)</strong>, the League failed to stop Polish aggression because France shielded its eastern ally against Germany.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Yet whenever major Allied interests clashed with justice, the League stumbled badly. In October 1920, a Polish army marched into <strong>Vilna</strong>—the historic capital of newly independent Lithuania, though home to a large Polish population. Lithuania appealed urgently to Geneva under Article 10, expecting collective security to reverse an illegal invasion.',
          '<span class="para-ref">[2.2]</span> Although the League protested and ordered Poland to withdraw, Warsaw simply refused. France had no desire to punish Poland, viewing a strong Polish army as a vital eastern ally to contain Germany and Soviet Russia. Unwilling to send British troops alone to eastern Europe, London backed down too. Poland kept Vilna until 1939—the League’s first warning that self-interest could override the Covenant.',
        ],
      },
      {
        stage: 3,
        date: 'Aug–Sep 1923',
        title: 'The Corfu Incident: Mussolini Bullies Geneva',
        tag: '⚓ CORFU (1923)',
        actor: 'Benito Mussolini, Greece & Conference of Ambassadors',
        trigger: 'Corfu Bombardment (1923), showing a great-power dictator could bypass the League.',
        desc: 'Corfu (1923) • Benito Mussolini • Conference of Ambassadors • 50 million lire',
        connective: 'Taught ruthless leaders a dangerous lesson: threaten force and Britain and France would cave in.',
        question: 'Why was the 1923 Corfu Crisis such a damaging failure for the League?',
        level_4:
          'When Italian dictator Mussolini bombarded and occupied Greek Corfu in 1923 after an Italian general’s murder, Britain and France bypassed the League via the Conference of Ambassadors and forced Greece to apologise and pay 50 million lire.',
        image: '/images/aqa_conflict_interwar/l06_b3_corfu_italian_occupation_1923.jpg',
        image_alt: '1923 Italian illustrated magazine cover by Achille Beltrame depicting Italian troops disembarking onto the Greek island of Corfu',
        caption:
          'Achille Beltrame’s September 1923 Italian illustration depicting Italian troops landing on the Greek island of Corfu during Mussolini’s confrontation with the League (Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Aug 1923 Corfu • 50m Lire Paid to Italy',
        vss_html:
          'In <strong>Corfu (1923)</strong>, Mussolini bombarded Greece and bypassed Geneva, exposing how great powers could bully smaller states.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> An even sharper humiliation struck at <strong>Corfu</strong> in August 1923. When an Italian general mapping the Greek-Albanian border was murdered on Greek soil, Italy’s new Fascist dictator Benito Mussolini blamed Greece without proof. Demanding huge compensation, Mussolini ordered Italian warships to bombard and occupy the Greek island of Corfu, killing fifteen civilians—many of them refugees.',
          '<span class="para-ref">[3.2]</span> Greece appealed to Geneva, and the League Council initially condemned Italy’s aggression. Yet Mussolini furious threatened to walk out of the League and instead leaned on the Conference of Ambassadors—a separate panel of Allied diplomats in Paris. Eager not to alienate Italy while France was busy occupying the Ruhr, Britain and France sided with Mussolini, forcing Greece to apologise and pay fifty million lire before Italy left.',
        ],
      },
      {
        stage: 4,
        date: 'Oct 1925',
        title: 'The Bulgarian Crisis: Swift Success—With Double Standards',
        tag: '🛡️ BULGARIA (1925)',
        actor: 'Greece, Bulgaria & League Council',
        trigger: 'October 1925 Border Clash, swiftly halted by League observers and threat of sanctions.',
        desc: 'Bulgaria (1925) • swift ceasefire • sanctions threat • double standards',
        connective: 'Proved the League could halt war in days—yet only when the aggressor was a small country.',
        question: 'Why did the League succeed in Bulgaria in 1925, yet still face criticism?',
        level_4:
          'When Greek troops invaded Bulgaria in October 1925 after border sentries were shot, the League swiftly ordered a ceasefire, sent observers, and fined Greece—yet Greeks bitterly complained of double standards compared with Italy at Corfu.',
        image: '/images/aqa_conflict_interwar/ki_aristide_briand.jpg',
        image_alt: 'Archival 1926 portrait photograph of French Foreign Minister Aristide Briand who chaired the League Council during the 1925 Bulgaria crisis',
        caption:
          'French statesman Aristide Briand (1926), who helped steer the League Council’s rapid ceasefire intervention in Bulgaria in October 1925 (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'THE 1925 BULGARIAN CRISIS RESPONSE',
          steps: [
            { label: 'Invasion', sub1: 'Greece crosses', sub2: 'Oct 1925' },
            { label: 'Fast Order', sub1: 'League telegraphs', sub2: 'Sanctions threat' },
            { label: 'Pullback', sub1: 'Greece pays fine', sub2: 'Double standard!' },
          ],
        },
        vss_stat: 'Oct 1925 Bulgaria • Halted in Days',
        vss_html:
          'In <strong>Bulgaria (1925)</strong>, the League swiftly forced invading Greece back—yet exposed double standards after Corfu.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Two years later, Geneva won back prestige during the border clash with <strong>Bulgaria</strong> in October 1925. After Greek sentries were killed on the frontier, Greek forces invaded Bulgarian territory. Bulgaria instantly wired the League and ordered its own soldiers to offer only token resistance so international peacekeepers could intervene.',
          '<span class="para-ref">[4.2]</span> Acting with rare speed, the League Council telegraphed both capitals ordering an immediate ceasefire, dispatched neutral military observers within days, and threatened economic sanctions if Greece failed to withdraw. Greece obeyed, pulled out its army, and paid £45,000 in compensation. Yet Athens protested bitterly: the League appeared tough against small states like Greece, yet timid toward great powers like Mussolini’s Italy.',
        ],
      },
      {
        stage: 5,
        date: '1920–1929',
        title: 'Unsung Triumphs: Humanitarian Commissions & the ILO',
        tag: '🌍 HUMANITARIAN WORK',
        actor: 'Fridtjof Nansen, Dame Rachel Crowdy & the ILO',
        trigger: 'Nansen Passports & Health/Slavery Campaigns, saving millions of ordinary lives.',
        desc: 'humanitarian commissions • refugees • health • slavery • ILO',
        connective: 'Delivered lasting global achievements that outlived the League’s later political collapse.',
        question: 'What did the League’s humanitarian commissions and ILO achieve?',
        level_4:
          'The League’s humanitarian commissions freed 200,000 enslaved people in Sierra Leone, repatriated 400,000 prisoners and aided refugees via Nansen Passports, fought malaria and leprosy via the Health Committee, and improved working hours through the ILO.',
        image: '/images/aqa_conflict_interwar/l06_b5_nansen_passport_refugees.jpg',
        image_alt: 'Archival specimen of an official League of Nations Nansen Passport issued to stateless inter-war refugees',
        caption:
          'An official League of Nations "Nansen Passport", created by Fridtjof Nansen to allow hundreds of thousands of stateless refugees to travel and rebuild lives (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '400k Prisoners • 200k Freed • Nansen Passports',
        vss_html:
          '<strong>Humanitarian commissions</strong> achieved lasting gains for <strong>refugees</strong>, global <strong>health</strong>, ending <strong>slavery</strong>, and workers’ rights via the <strong>ILO</strong>.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Even critics agreed that the League’s <strong>humanitarian commissions</strong> achieved extraordinary everyday good. Led by Norwegian explorer Fridtjof Nansen, the <strong>refugees</strong> committee returned over 400,000 stranded prisoners of war home. Nansen also invented the famous "Nansen Passport" so stateless refugees from Russia and Turkey could cross borders legally. Meanwhile, Dame Rachel Crowdy headed the Social Questions committee curbing illegal opium and human trafficking.',
          '<span class="para-ref">[5.2]</span> Across global <strong>health</strong>, League doctors vaccinated millions against typhus, tracked global epidemics, and worked to stamp out malaria and leprosy. The Slavery Commission helped abolish <strong>slavery</strong> for 200,000 people in Sierra Leone and cut death rates on the Tanganyika railway from fifty per cent to four per cent. Finally, the International Labour Organisation (<strong>ILO</strong>) banned poisonous white lead in paint and campaigned for eight-hour working days.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Fridtjof Nansen Appeals to the League Assembly for Refugees (1922)',
        type: 'text',
        quote:
          'More than a million men, women, and children stand without homeland, papers, or bread across Europe and Asia Minor. Give them an international certificate of identity bearing the League’s seal so they may find work and dignity again.',
        provenance: 'Adapted from a speech by League High Commissioner for Refugees Fridtjof Nansen to the Assembly in Geneva, 1922.',
        question_badge: 'Humanitarian Testimony',
        question: 'How does Source A demonstrate the practical humanitarian work of the League of Nations?',
        model_answer:
          'Source A shows Nansen rallying nations to create the "Nansen Passport"—an international identity document enabling over a million stateless refugees to cross borders legally and find work.',
        context:
          'Fridtjof Nansen won the 1922 Nobel Peace Prize for repatriating 400,000 prisoners of war and assisting stateless Russian, Armenian, and Greek refugees.',
        discussion_prompt:
          'Why do historians argue that the League’s humanitarian commissions were far more successful than its political peacekeeping?',
      },
      {
        letter: 'B',
        title: 'Elmer Bushnell Cartoon: Uncle Sam Sitting on His "Bag of Troubles" (October 1919)',
        type: 'image',
        image: '/images/aqa_conflict_interwar/l06_src_b_league_cartoon_1920s.jpg',
        image_alt: 'October 1919 cartoon by Elmer Andrews Bushnell showing Uncle Sam happily reading a World Series baseball scorecard while sitting on a bursting U.S. Bag of Troubles puffing out League of Nations, Peace Treaty, Unrest, Strikes, and Politics',
        caption:
          'Elmer Andrews Bushnell (October 1919): Uncle Sam happily reads a World’s Series baseball scorecard while ignoring his bursting "U.S. Bag of Troubles" labelled "League of Nations", "Peace Treaty", and "Strikes" (Public Domain).',
        provenance: 'American syndicated political cartoon by Elmer Andrews Bushnell (1872–1939), published October 1919.',
        question_badge: 'AQA Visual Source Utility',
        question: 'Source B suggests ordinary Americans turned their backs on the League of Nations. How do you know?',
        model_answer:
          'Bushnell draws Uncle Sam grinning at a baseball "World’s Series Score Card" while casually sitting on a bursting "U.S. Bag of Troubles" that includes clouds labelled "League of Nations" and "Peace Treaty", showing domestic distractions and isolationism outweighed European diplomacy.',
        context:
          'With domestic strikes and rising living costs ("H.C.L.") gripping America in autumn 1919, most US voters preferred returning to "normalcy" rather than policing European borders like Vilna or Corfu.',
        discussion_prompt:
          'How does Source B help explain why Britain and France were left handling 1920s crises like Vilna and Corfu without American support?',
      },
      {
        letter: 'C',
        title: 'Greek Foreign Ministry Statement After the Bulgarian Crisis (November 1925)',
        type: 'text',
        quote:
          'Greece has obeyed the League’s order to withdraw from Bulgaria and pay compensation. Yet our people ask a bitter question: why did Geneva show such fierce speed against a small state like Greece, when two years ago it forced us to pay fifty million lire to Mussolini’s Italy after Corfu was shelled?',
        provenance: 'Adapted from Greek diplomatic commentary published in Athens after the settlement of the Bulgarian border dispute, November 1925.',
        question_badge: 'Double Standards Evidence',
        question: 'What sharp criticism of the League’s 1920s peacekeeping record does Source C make?',
        model_answer:
          'Source C exposes the League’s double standards: Geneva swiftly punished small Greece for invading Bulgaria in 1925, yet bowed to great-power dictator Mussolini when Italy bombarded Greek Corfu in 1923.',
        context:
          'The contrast between Corfu (1923) and Bulgaria (1925) revealed that collective security depended on whether an aggressor sat on the permanent Council.',
        discussion_prompt:
          'Does Source C prove the League’s 1925 intervention in Bulgaria was not a true triumph?',
      },
      {
        letter: 'D',
        title: 'Dame Rachel Crowdy Reports on the League’s Social Work (1928)',
        type: 'text',
        quote:
          'When we began investigating trafficking in women and children and illegal narcotics, governments scoffed that Geneva was meddling. Today, forty nations exchange police data, close licensed brothels, and restrict opium shipments because public sunlight shames traffickers.',
        provenance: 'Adapted from a report by Dame Rachel Crowdy, Chief of the League’s Social Questions and Opium Traffic Section (1919–1931).',
        question_badge: 'Female Leadership Voice',
        question: 'How does Source D illustrate the quieter achievements of the League’s Secretariat and commissions?',
        model_answer:
          'Source D shows Dame Rachel Crowdy—the League’s highest-ranking female official—using international investigation and cross-border cooperation among forty governments to tackle trafficking and illegal drug networks.',
        context:
          'Dame Rachel Crowdy was the only woman to head a section of the League Secretariat, pioneering modern international public-health and anti-trafficking standards.',
        discussion_prompt:
          'Why were governments far more willing to cooperate with the League on health, slavery, and trafficking than on disarmament?',
      },
      {
        letter: 'E',
        title: 'Benito Mussolini Defies Geneva Over Corfu (September 1923)',
        type: 'text',
        quote:
          'Italy’s honour is not a petty case to be debated by tiny republics in Geneva. If the League dares meddle in our dispute with Greece, Italy will leave the Council at once. This matter belongs strictly to the Great Powers in Paris.',
        provenance: 'Adapted from statements issued by Italian dictator Benito Mussolini during the Corfu Crisis, September 1923.',
        question_badge: 'Dictator Defiance',
        question: 'How did Mussolini’s tactics in Source E expose the League’s vulnerability to great-power intimidation?',
        model_answer:
          'By threatening to quit the League and insisting the Paris Conference of Ambassadors handle Corfu, Mussolini intimidated Britain and France into sidelining Geneva completely.',
        context:
          'Mussolini’s triumph at Corfu in 1923 emboldened him twelve years later when he invaded Abyssinia in 1935.',
        discussion_prompt:
          'Looking at Source E, why was the Corfu Crisis a dark omen for the 1930s even though the 1920s seemed peaceful?',
      },
    ],
    vocab: [
      { term: 'Aaland Islands', definition: 'Baltic islands disputed by Sweden and Finland; peacefully awarded to Finland by the League in 1921.' },
      { term: 'Upper Silesia', definition: 'Industrial German-Polish borderland peacefully partitioned by the League following a 1921 plebiscite.' },
      { term: 'Vilna', definition: 'Lithuania’s historic capital seized by Polish troops in 1920 while the League failed to force Poland out.' },
      { term: 'Corfu Incident', definition: 'August 1923 crisis in which Mussolini bombarded Greek Corfu and bypassed Geneva to extract 50 million lire.' },
      { term: 'Bulgarian Crisis', definition: 'October 1925 border conflict swiftly ended when the League ordered invading Greek troops out of Bulgaria.' },
      { term: 'Nansen Passport', definition: 'Internationally recognised travel identity document invented by Fridtjof Nansen for stateless inter-war refugees.' },
      { term: 'ILO', definition: 'International Labour Organisation—the League agency campaigning for eight-hour days, safer workplaces, and banning white lead paint.' },
      { term: 'Conference of Ambassadors', definition: 'A separate panel of Allied diplomats in Paris used by Britain, France, and Italy to bypass the League during Corfu (1923).' },
    ],
    vocab_cloze_text:
      'In 1921 the League peacefully resolved the [Aaland Islands] and partitioned [Upper Silesia], and later halted Greece during the 1925 [Bulgarian Crisis]. Yet inaction over Poland’s seizure of [Vilna] and Mussolini’s 1923 [Corfu Incident]—settled via the [Conference of Ambassadors]—exposed double standards. Meanwhile, the [Nansen Passport] and the [ILO] delivered lasting humanitarian gains.',
    do_now: [],
    quiz: [
      { stage: 1, q: 'Which two Nordic countries asked the League to settle ownership of the Aaland Islands in 1921?', options: ['Sweden and Finland', 'Norway and Denmark', 'Poland and Lithuania', 'Greece and Bulgaria'], a: 'Sweden and Finland', explanation: 'The League awarded the islands to Finland with Swedish language rights, and Sweden peacefully accepted.' },
      { stage: 1, q: 'How did the League decide how to divide industrial Upper Silesia in 1921?', options: ['By holding a supervised plebiscite and splitting areas along voting lines', 'By handing the entire region to France', 'By giving it all to Italy', 'By banning coal mining permanently'], a: 'By holding a supervised plebiscite and splitting areas along voting lines', explanation: 'Rural districts went mainly to Germany and industrial areas to Poland with shared utility safeguards.' },
      { stage: 1, q: 'What crucial condition protected islanders when Finland was awarded the Aaland Islands?', options: ['Swedish speakers kept their language and no forts could be built', 'Finland paid £6.6 billion to Sweden', 'British troops occupied the islands permanently', 'All Swedish speakers were deported'], a: 'Swedish speakers kept their language and no forts could be built', explanation: 'Demilitarisation and cultural autonomy satisfied both Stockholm and Helsinki.' },
      { stage: 1, q: 'For roughly how many years did the 1921 Upper Silesia border settlement hold peacefully?', options: ['Eighteen years', 'Six months', 'Two years', 'Fifty years'], a: 'Eighteen years', explanation: 'Both Germany and Poland accepted the League’s Upper Silesia settlement until 1939.' },
      { stage: 2, q: 'Which country’s troops seized Lithuania’s historic capital Vilna in October 1920?', options: ['Poland', 'Sweden', 'Italy', 'Hungary'], a: 'Poland', explanation: 'Polish forces occupied Vilna and ignored League requests to withdraw.' },
      { stage: 2, q: 'Why did France refuse to support League action against Poland over Vilna?', options: ['France wanted a strong Poland as an eastern ally against Germany', 'France had no diplomats in Geneva', 'Poland controlled the Suez Canal', 'Lithuania was allied with Germany'], a: 'France wanted a strong Poland as an eastern ally against Germany', explanation: 'Strategic French self-interest overrode collective security in Vilna.' },
      { stage: 2, q: 'Why did Britain also refuse to enforce the League’s verdict in Vilna in 1920?', options: ['London was unwilling to send British troops alone to eastern Europe', 'Britain backed Lithuania with tanks', 'The USA ordered Britain to invade Poland', 'Vilna was inside British territory'], a: 'London was unwilling to send British troops alone to eastern Europe', explanation: 'Without French support, Britain refused to risk soldiers in eastern Europe.' },
      { stage: 2, q: 'Until which year did Poland remain in control of Vilna despite League protests?', options: ['1939', '1921', '1925', '1931'], a: '1939', explanation: 'Poland kept Vilna throughout the entire inter-war era, marking the League’s first political failure.' },
      { stage: 3, q: 'Which Italian dictator ordered the bombardment and occupation of Greek Corfu in August 1923?', options: ['Benito Mussolini', 'Adolf Hitler', 'Georges Clemenceau', 'Aristide Briand'], a: 'Benito Mussolini', explanation: 'Mussolini blamed Greece without proof for an Italian general’s murder and shelled Corfu.' },
      { stage: 3, q: 'Which separate Paris body did Mussolini use to bypass the League of Nations during the Corfu Crisis?', options: ['The Conference of Ambassadors', 'The Permanent Court in The Hague', 'The International Labour Organisation', 'The US Senate'], a: 'The Conference of Ambassadors', explanation: 'Mussolini pressured Britain and France through the Conference of Ambassadors to overrule Geneva.' },
      { stage: 3, q: 'What humiliating penalty was Greece forced to pay Mussolini to end the 1923 Corfu occupation?', options: ['An apology and fifty million lire', 'Handing Athens to Italy', 'Disbanding the Greek army', 'Joining the Soviet Union'], a: 'An apology and fifty million lire', explanation: 'Britain and France caved in to Mussolini while France was distracted by the 1923 Ruhr crisis.' },
      { stage: 3, q: 'Why were Britain and France especially reluctant to confront Mussolini over Corfu in 1923?', options: ['France was busy occupying the Ruhr and wanted Italian goodwill', 'Italy controlled the British Royal Navy', 'Corfu belonged to France', 'The USA threatened to defend Italy'], a: 'France was busy occupying the Ruhr and wanted Italian goodwill', explanation: 'France’s Ruhr occupation left Paris unwilling to alienate Mussolini over a small Greek island.' },
      { stage: 4, q: 'Which country invaded Bulgaria in October 1925 after a fatal border shooting?', options: ['Greece', 'Italy', 'Poland', 'Japan'], a: 'Greece', explanation: 'Greek troops crossed into Bulgaria before Geneva intervened swiftly.' },
      { stage: 4, q: 'How did the League swiftly stop the October 1925 Bulgarian border conflict?', options: ['Ordered a ceasefire, sent observers, and threatened economic sanctions', 'Bombed Athens with League planes', 'Invited the USA to annex Bulgaria', 'Gave Bulgarian territory to Greece'], a: 'Ordered a ceasefire, sent observers, and threatened economic sanctions', explanation: 'Rapid League diplomacy forced Greece to withdraw and pay £45,000 compensation.' },
      { stage: 4, q: 'Why did Greece protest bitterly despite obeying the League over Bulgaria in 1925?', options: ['The League appeared tough against small states yet timid toward great powers', 'Bulgaria had never joined the League', 'The League awarded Bulgaria to Italy', 'No observers visited the frontier'], a: 'The League appeared tough against small states yet timid toward great powers', explanation: 'The League acted firmly against small Greece yet bowed to great-power Italy two years earlier.' },
      { stage: 4, q: 'What clever tactical instruction did Bulgaria give its own soldiers in October 1925?', options: ['Offer only token resistance so international peacekeepers could intervene', 'March straight into Athens', 'Destroy all railways into Geneva', 'Ask Mussolini to invade Greece'], a: 'Offer only token resistance so international peacekeepers could intervene', explanation: 'Bulgaria’s restraint made Greek aggression unmistakable and enabled rapid League mediation.' },
      { stage: 5, q: 'Who led the League’s Refugees Committee and invented the famous Nansen Passport?', options: ['Fridtjof Nansen', 'Lord Victor Lytton', 'Woodrow Wilson', 'John Maynard Keynes'], a: 'Fridtjof Nansen', explanation: 'Norwegian explorer Fridtjof Nansen repatriated 400,000 prisoners of war and aided stateless refugees.' },
      { stage: 5, q: 'Who was the highest-ranking female official in the League Secretariat tackling trafficking and opium?', options: ['Dame Rachel Crowdy', 'Eleanor Rathbone', 'Marie Juchacz', 'Rosa Luxemburg'], a: 'Dame Rachel Crowdy', explanation: 'Dame Rachel Crowdy led the Social Questions and Opium Traffic Section from 1919 to 1931.' },
      { stage: 5, q: 'Roughly how many enslaved people were freed in Sierra Leone through the League’s Slavery Commission?', options: ['200,000 people', '2,000 people', '500 people', '5 million people'], a: '200,000 people', explanation: 'The Slavery Commission abolished slavery for 200,000 people in Sierra Leone and cut African railway deaths.' },
      { stage: 5, q: 'Which League agency banned poisonous white lead in paint and campaigned for eight-hour working days?', options: ['The International Labour Organisation (ILO)', 'The Conference of Ambassadors', 'The Permanent Court of Justice', 'The League Council'], a: 'The International Labour Organisation (ILO)', explanation: 'The ILO brought governments, bosses, and unions together to improve workplace safety worldwide.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'B',
        question: 'Source B suggests the United States preferred domestic distractions over joining the League of Nations. How do you know? Explain your answer using Source B and your contextual knowledge. [4 marks]',
        tier_l1: 'Source B shows Uncle Sam reading a baseball scorecard instead of worrying about the League of Nations puffing out of his bag.',
        tier_l2: 'Source B shows Uncle Sam happily reading a "World’s Series Score Card" while ignoring a bursting "U.S. Bag of Troubles" puffing out clouds labelled "League of Nations", "Peace Treaty", and "Strikes". From contextual knowledge, post-war American isolationism and domestic strikes led the US Senate to reject the League in 1919–20.',
        tier_l4:
          '<p>Source B clearly portrays the United States turning away from international commitments toward domestic distractions. Drawn by American cartoonist Elmer Bushnell in October 1919, it depicts Uncle Sam grinning happily over a "World’s Series Score Card" while sitting carelessly on a bursting "U.S. Bag of Troubles" releasing clouds marked "League of Nations", "Peace Treaty", "Strikes", and "Unrest". From contextual knowledge, war-weary Americans in 1919–20 prioritised domestic recovery over European border disputes; the Republican-led US Senate rejected Versailles, leaving Britain and France alone to police early 1920s crises like Vilna (1920) and Corfu (1923).</p>',
      },
      q2: {
        type: 'aqa_utility_12',
        marks: 12,
        sourceRefs: ['C', 'E'],
        question: 'How useful are Sources C and E to a historian studying the peacekeeping record of the League of Nations in the early 1920s? Explain your answer using Sources C and E and your contextual knowledge. [12 marks]',
        tier_l1: 'Source C is useful because Greece complains about Corfu and Bulgaria. Source E is useful because Mussolini threatens to leave the League. Both are biased.',
        tier_l2: 'Source C is useful because this November 1925 Greek commentary accurately exposes the League’s double standards: Geneva acted fast to stop Greece invading Bulgaria in 1925, yet had forced Greece to pay 50 million lire to Italy over Corfu in 1923. As a Greek source, it is angry and omits the League’s fair 1921 successes in the Aaland Islands and Upper Silesia, yet its frustration is genuine. Source E is useful because Mussolini’s September 1923 defiance shows exactly how a permanent Council member could intimidate Britain and France into using the Conference of Ambassadors. Together, they prove the League worked mainly on small powers.',
        tier_l4:
          '<p>Source C is highly useful to a historian assessing the League’s early 1920s peacekeeping because it captures a crucial structural pattern directly from a state that experienced both sides of Geneva’s justice. Accurately citing the October 1925 Bulgarian crisis—where the League swiftly ordered a ceasefire, dispatched observers, and fined Greece £45,000—the Greek statement sharply contrasts this firmness with August 1923, when Britain and France forced Greece to pay Mussolini fifty million lire over Corfu. In provenance, a Greek diplomatic commentary from November 1925 is understandably aggrieved and seeks to defend national pride; it naturally ignores the League’s impartial 1921 triumphs in the Aaland Islands and Upper Silesia as well as its humanitarian commissions. Nonetheless, its exposure of double standards aligns closely with Poland’s unpunished 1920 seizure of Vilna.</p><p>Source E is equally valuable because it reveals the exact mechanism by which great powers undermined Geneva in the 1920s. Mussolini’s defiant September 1923 declaration—sneering at "tiny republics in Geneva", threatening to walk out of the Council, and insisting on shifting the dispute to the Paris Conference of Ambassadors—explains why collective security broke down over Corfu. From contextual knowledge, France was preoccupied with occupying the Ruhr in 1923 and unwilling to alienate Italy, proving Mussolini read Anglo-French self-interest accurately. In provenance, Mussolini’s boastful rhetoric is designed to project Fascist strength to Italian audiences rather than present an objective diplomatic record, yet that very aggression makes it vital evidence for how dictators learned Geneva could be bullied.</p><p>Taken together, Sources C and E are extremely useful because they look beneath surface 1920s calm to show that even before the 1930s crises, the League only enforced collective security reliably against smaller states while retreating before permanent Council powers.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"The League of Nations was a success in the early 1920s (1920–1925)." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'The League had some successes like the Aaland Islands, Upper Silesia, Bulgaria, and helping refugees. However, it failed in Vilna and Corfu because big countries did what they wanted.',
        tier_l2: 'There is strong evidence that the League succeeded in 1920–25: it peacefully resolved the Aaland Islands (1921), partitioned Upper Silesia (1921), and halted Greece’s invasion of Bulgaria (1925). Its humanitarian commissions also returned 400,000 prisoners via Nansen Passports, freed 200,000 slaves in Sierra Leone, fought disease, and improved labour rights through the ILO. However, failures at Vilna (1920) and Corfu (1923) exposed fatal double standards whenever a major power or key ally was involved. Overall, the League was a major humanitarian success, but only a partial peacekeeping success.',
        tier_l4:
          '<p>Judged across its full Covenant remit, there is substantial evidence that the League of Nations achieved genuine successes between 1920 and 1925. In territorial peacekeeping, Geneva proved that calm international arbitration could prevent small European disputes from escalating into war. In 1921, Sweden accepted the League’s ruling awarding the Aaland Islands to Finland with cultural safeguards, while British and French troops supervised a peaceful plebiscite that partitioned Upper Silesia between Germany and Poland—a settlement that lasted eighteen years. Similarly, in October 1925, the League telegraphed a rapid ceasefire, dispatched observers within days, and forced invading Greek troops out of Bulgaria with a £45,000 fine.</p><p>Even more impressive—and far less contested—were the triumphs of the League’s humanitarian commissions. Under Norwegian explorer Fridtjof Nansen, the Refugees Committee repatriated 400,000 prisoners of war and created the Nansen Passport so stateless families could rebuild lives. Dame Rachel Crowdy’s Social Questions team rallied forty nations against human trafficking and illegal opium; the Health Committee vaccinated millions against typhus and fought malaria and leprosy; the Slavery Commission freed 200,000 people in Sierra Leone and slashed Tanganyika railway deaths from 50 per cent to 4 per cent; and the ILO banned toxic white lead paint while promoting eight-hour working days.</p><p>Yet in its core mission of deterring great-power aggression, the early 1920s already revealed glaring, ominous failures. In October 1920, Polish forces seized Lithuania’s capital Vilna and simply ignored Geneva; because France wanted Poland as an eastern shield against Germany and Britain refused to act alone, Poland kept Vilna until 1939. Worse still was the August 1923 Corfu Incident. After Mussolini’s warships bombarded Greek Corfu and killed fifteen civilians, Italy threatened to quit the League and pressured Britain and France through the Paris Conference of Ambassadors to make Greece apologise and pay fifty million lire.</p><p>These failures exposed a dangerous double standard that undermined even the League’s successes. As Athens protested in November 1925, Geneva acted swiftly and firmly against small countries like Greece, Sweden, and Bulgaria, yet collapsed whenever a permanent Council power like Mussolini’s Italy—or a valued French ally like Poland—defied the Covenant.</p><p>Overall, I only partially agree with the statement. Between 1920 and 1925, the League was an undeniable triumph in humanitarian cooperation and an effective mediator of minor border disputes. However, because Vilna and Corfu proved that Anglo-French self-interest already trumped collective security against powerful aggressors, its peacekeeping success rested on dangerously shallow foundations.</p>',
      },
    },
    four_corners: {
      prompt: 'Which event best sums up the League of Nations’ true strength in the early 1920s?',
      corners: [
        { label: 'Humanitarian Work', summary: 'Nansen Passports, ILO, Health, and freeing 200,000 slaves.' },
        { label: 'Aaland & Silesia (1921)', summary: 'Proved peaceful arbitration and plebiscites could work.' },
        { label: 'Corfu Incident (1923)', summary: 'Proved a great-power dictator could bully and bypass Geneva.' },
        { label: 'Bulgaria (1925)', summary: 'Swift triumph—yet exposed double standards after Corfu.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 7 (KT 2.3): Diplomacy Outside the League & the Great Depression (1925–1933)
  // ==========================================================================
  {
    id: 'lesson_2_3',
    num: '07',
    ktNum: 2,
    prefix: 'KT 2.3',
    thematic_strand: 'The League of Nations & Collective Security',
    title: 'KT 2.3: Diplomacy Outside the League: Locarno, Kellogg-Briand & the Great Depression (1925–1933)',
    enquiry: 'Why did the hopeful diplomacy of the late 1920s collapse so quickly after the 1929 Great Depression?',
    datesBadge: '1925–1933',
    topicLabel: 'Part 2 (KT2): The League of Nations & International Peace, 1920–1936',
    specification_anchor:
      '2.2–2.3 Diplomacy outside the League & the Depression: Diplomacy outside the League (Locarno Treaties 1925, Kellogg-Briand Pact 1928); Impact of the Great Depression on international cooperation and aggression (economic nationalism, rearmament, rise of extremists, failure of the World Disarmament Conference).',
    learning_objective:
      'Analyse why diplomacy outside the League (Locarno Treaties 1925 and Kellogg-Briand Pact 1928) boosted optimism yet sidelined Geneva, and explain how the Great Depression shattered international cooperation and fuelled aggression.',
    banner_image: '/images/aqa_conflict_interwar/l07_banner_locarno_1925.jpg',
    banner_caption:
      'Gustav Stresemann, Austen Chamberlain, and Aristide Briand negotiating the Locarno Treaties in October 1925—the high point of late-1920s European diplomacy (Public Domain).',
    bridges: ['Locarno 1925', 'Kellogg-Briand', 'Bypassing League', '1929 Crash', 'Rise of Aggression'],
    stages: [
      {
        stage: 1,
        date: 'Oct 1925',
        title: 'The Locarno Treaties & the "Spirit of Locarno"',
        tag: '🤝 LOCARNO (1925)',
        actor: 'Gustav Stresemann, Aristide Briand & Austen Chamberlain',
        trigger: 'Locarno Treaties (1925), voluntarily confirming Germany’s western borders.',
        desc: 'diplomacy outside the League • Locarno Treaties 1925 • western borders • eastern silence',
        connective: 'Created warm European reconciliation while quietly leaving Germany’s eastern borders open to future challenge.',
        question: 'What did the 1925 Locarno Treaties achieve, and what dangerous gap remained?',
        level_4:
          'Negotiated as diplomacy outside the League, the Locarno Treaties 1925 saw Germany voluntarily accept its western borders with France and Belgium and paved the way for 1926 League entry—yet gave no guarantee for Germany’s eastern borders with Poland or Czechoslovakia.',
        image: '/images/aqa_conflict_interwar/l07_b1_stresemann_league_1926.jpg',
        image_alt: 'Archival 1926 photograph of German Foreign Minister Gustav Stresemann speaking before the League of Nations Assembly in Geneva',
        caption:
          'Gustav Stresemann addressing the League Assembly in September 1926 after the Locarno Treaties welcomed Germany back into European diplomacy (Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Oct 1925 Locarno • 1926 German League Seat',
        vss_html:
          'Negotiated via <strong>diplomacy outside the League</strong>, the <strong>Locarno Treaties 1925</strong> guaranteed western borders but left eastern borders unprotected.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> By 1925, European tension appeared to melt away—yet the biggest breakthroughs came from <strong>diplomacy outside the League</strong> rather than inside Geneva. In October 1925, Germany’s Gustav Stresemann, France’s Aristide Briand, and Britain’s Austen Chamberlain met at the Swiss lakeside resort of Locarno. Under the <strong>Locarno Treaties 1925</strong>, Germany voluntarily accepted its western Versailles borders with France and Belgium and promised to keep the Rhineland demilitarised.',
          '<span class="para-ref">[1.2]</span> Europe hailed the "Locarno Spirit", awarding Stresemann, Briand, and Chamberlain Nobel Peace Prizes and welcoming Germany onto the League Council in September 1926. Yet Locarno hid a dangerous flaw. Stresemann carefully refused to guarantee Germany’s eastern borders with Poland and Czechoslovakia—quietly signalling that Berlin still hoped to revise the Polish Corridor and Danzig later.',
        ],
      },
      {
        stage: 2,
        date: 'Aug 1928',
        title: 'The Kellogg-Briand Pact: Noble Promise, Zero Teeth',
        tag: '✍️ KELLOGG-BRIAND (1928)',
        actor: '65 Signatory Nations Including USA, Britain, France & Germany',
        trigger: 'Kellogg-Briand Pact (1928), renouncing war as national policy with zero enforcement.',
        desc: 'Kellogg-Briand Pact 1928 • 65 nations • renounced war • no enforcement',
        connective: 'Raised public hopes of permanent peace while creating no penalties if any nation broke its word.',
        question: 'Why did the 1928 Kellogg-Briand Pact prove symbolic rather than effective?',
        level_4:
          'Signed by 65 nations including the USA, the Kellogg-Briand Pact 1928 pledged never to use war to settle disputes, yet contained zero sanctions or enforcement machinery to punish any state that broke it.',
        image: '/images/aqa_conflict_interwar/l07_b2_kellogg_briand_1928.jpg',
        image_alt: 'Archival August 1928 photograph showing foreign ministers gathered in Paris to sign the Kellogg-Briand Pact outlawing war',
        caption:
          'Diplomats signing the Kellogg-Briand Pact in Paris in August 1928, promising to renounce war without creating any enforcement mechanism (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'pact',
          leftTitle: '65 NATIONS',
          leftRole: 'USA, UK, France, Germany',
          leftNeed: 'Renounced war (1928)',
          leftGive: 'High public optimism',
          rightTitle: 'NO ENFORCEMENT',
          rightRole: 'Outside the League',
          rightNeed: 'Zero sanctions clause',
          rightGive: 'Allowed "self-defence"',
          centerLabel: '1928',
          bottomNote: 'GOODWILL ONLY — ZERO PENALTIES FOR AGGRESSORS',
        },
        vss_stat: 'Aug 1928 • 65 Nations • Zero Sanctions',
        vss_html:
          'Sixty-five nations signed the <strong>Kellogg-Briand Pact 1928</strong> renouncing war, yet it had zero enforcement powers.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Optimism climbed even higher in August 1928 with the <strong>Kellogg-Briand Pact 1928</strong>, proposed by French Foreign Minister Aristide Briand and US Secretary of State Frank Kellogg. Sixty-five countries—including Germany, Japan, Italy, and the non-League United States—solemnly signed a treaty renouncing war as an instrument of national policy and promising to resolve every dispute peacefully.',
          '<span class="para-ref">[2.2]</span> Newspapers celebrated the pact as the dawn of a warless age, yet shrewd diplomats recognised its emptiness. Signed completely outside the League of Nations, the Kellogg-Briand Pact contained no sanctions, no military penalties, and a huge loophole permitting "self-defence". Worse still, bypassing Geneva on both Locarno and Kellogg-Briand subtly taught nations that real diplomacy happened in private great-power clubs, not inside the League.',
        ],
      },
      {
        stage: 3,
        date: 'Oct 1929–1932',
        title: 'The Wall Street Crash & Impact of the Great Depression',
        tag: '📉 GREAT DEPRESSION',
        actor: 'US Banks, European Factories & Global Workers',
        trigger: 'October 1929 Wall Street Crash, spreading mass unemployment and trade wars globally.',
        desc: 'Great Depression • US loan recalls • trade tariffs • economic nationalism',
        connective: 'Destroyed the 1920s prosperity on which international goodwill had quietly depended.',
        question: 'How did the 1929 Great Depression shatter international cooperation?',
        level_4:
          'After the October 1929 Wall Street Crash, US banks recalled foreign loans, world trade plunged by over half, and countries erected tariff walls—replacing international cooperation with selfish economic nationalism.',
        image: '/images/aqa_conflict_interwar/l07_b4_wall_street_crash_1929.jpg',
        image_alt: 'Archival October 1929 photograph of anxious crowds gathering outside the New York Stock Exchange on Wall Street during the crash',
        caption:
          'Anxious crowds packing Wall Street outside the New York Stock Exchange in October 1929 as the Great Depression began (Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Oct 1929 Crash • World Trade Halved',
        vss_html:
          'The <strong>Great Depression</strong> recalled US loans, slashed world trade, and replaced <strong>international cooperation</strong> with selfish tariff walls.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Weeks after Gustav Stresemann died in October 1929, the New York stock market collapsed in the Wall Street Crash, triggering the global <strong>Great Depression</strong>. Panicked American banks instantly demanded repayment of the short-term Dawes Plan loans that had funded European recovery. Factories closed from Berlin to Tokyo, banks failed, and tens of millions of workers lost their livelihoods.',
          '<span class="para-ref">[3.2]</span> Economic panic destroyed <strong>international cooperation</strong> overnight. Instead of working together, desperate governments threw up high import tariffs to shield their own farms and factories—causing world trade to shrink by more than half. Britain and France slashed defence budgets and grew terrified of imposing League economic sanctions that might cost their own remaining export jobs.',
        ],
      },
      {
        stage: 4,
        date: '1930–1933',
        title: 'Depression Drives Extremism & Military Aggression',
        tag: '🔥 RISE OF AGGRESSION',
        actor: 'Nazi Germany, Imperial Japan & Fascist Italy',
        trigger: 'Mass Despair, propelling extremists and militarists toward conquest.',
        desc: 'aggression • Japanese silk collapse • German unemployment • territorial expansion',
        connective: 'Turned economic misery directly into violent empire-building across Asia and Europe.',
        question: 'Why did the Great Depression fuel aggression in Japan, Italy, and Germany?',
        level_4:
          'Depression despair drove voters and generals toward aggression: Japan’s silk export collapse pushed army leaders to eye Manchuria’s resources, Mussolini sought colonial glory to distract from poverty, and six million jobless Germans propelled Hitler to power in 1933.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'How Depression Bred Aggression (1929–33)',
          title: 'Tracing the Economic Domino Effect Across Four Powers',
          default_index: 0,
          caption: 'See how the exact same global slump simultaneously strengthened aggressors and paralysed the peacemakers.',
          steps: [
            {
              tab_label: '1. Japan',
              date: 'Silk Collapse',
              badge: 'Manchuria (1931)',
              color: '#b91c1c',
              title: 'Japan: Tariffs & Army Conquest',
              prose:
                'US tariffs wrecked Japan’s vital silk exports; ambitious Japanese army generals argued conquering resource-rich Manchuria was the only way to feed Japan’s economy.',
            },
            {
              tab_label: '2. Germany',
              date: '6m Jobless',
              badge: 'Hitler (Jan 1933)',
              color: '#b91c1c',
              title: 'Germany: Weimar Collapse & Hitler',
              prose:
                'US loan recalls threw six million Germans out of work, destroying moderate Weimar parties and helping Adolf Hitler become Chancellor in January 1933 promising to smash Versailles.',
            },
            {
              tab_label: '3. Italy',
              date: 'Poverty & Pride',
              badge: 'Abyssinia (1935)',
              color: '#b45309',
              title: 'Italy: Empire as Distraction',
              prose:
                'Economic hardship at home encouraged Benito Mussolini to build weapons and plan a glorious African empire in Abyssinia to distract Italian workers.',
            },
            {
              tab_label: '4. UK & France',
              date: 'Defence Cuts',
              badge: 'Sanctions Fear',
              color: '#0284c7',
              title: 'Britain & France: Too Poor to Police',
              prose:
                'Facing mass unemployment at home, London and Paris cut military spending and hated risking League trade sanctions that might destroy British and French jobs.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'HOW THE DEPRESSION FUELLED AGGRESSION',
          steps: [
            { label: '1929 Crash', sub1: 'Loans recalled', sub2: 'Trade walls up' },
            { label: 'Extremists', sub1: 'Japan army', sub2: 'Hitler (1933)' },
            { label: 'Aggression', sub1: 'Seek land/coal', sub2: 'UK/Fr too weak' },
          ],
        },
        vss_stat: 'Japan, Germany & Italy Turn to Conquest',
        vss_html:
          'Depression misery fuelled violent <strong>aggression</strong> in Japan, Italy, and Nazi Germany while leaving Britain and France unwilling to enforce sanctions.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Across Europe and Asia, economic despair directly fuelled military <strong>aggression</strong>. In Japan, American tariffs destroyed vital silk exports, leaving factory workers hungry; ambitious Japanese army commanders argued that only seizing coal-rich, fertile land in neighbouring China could save Japan. In Italy, Mussolini boosted arms spending and dreamed of African conquest to distract citizens from falling wages.',
          '<span class="para-ref">[4.2]</span> In Germany, recalled American credit pushed unemployment to six million by 1932, shattering Weimar democracy and opening the door for Adolf Hitler to become Chancellor in January 1933. Hitler openly vowed to tear up the Treaty of Versailles, rearm Germany, and conquer new territory. At the exact moment dictators grew bolder, depression-struck democracies grew weaker and more inward-looking.',
        ],
      },
      {
        stage: 5,
        date: '1932–1933',
        title: 'Failure of the World Disarmament Conference',
        tag: '💣 DISARMAMENT FAILS',
        actor: '60 Nations at Geneva, France & Nazi Germany',
        trigger: 'Hitler’s October 1933 Walkout, ending the League’s last hope of disarmament.',
        desc: 'World Disarmament Conference • French fear • German equality demand • 1933 walkout',
        connective: 'Ended the Covenant’s dream of disarmament and opened the 1930s European arms race.',
        question: 'Why did the League’s 1932–1933 World Disarmament Conference end in total failure?',
        level_4:
          'Opening late in 1932 amid Depression suspicion, the Disarmament Conference collapsed because France refused to disarm without security guarantees, Germany demanded equal weapons, and Hitler walked out of both the conference and the League in October 1933.',
        image: '/images/aqa_conflict_interwar/l05_b2_palais_wilson_geneva.jpg',
        image_alt: 'League of Nations headquarters at Palais Wilson in Geneva where disarmament hopes collapsed in 1933',
        caption:
          'Geneva’s Palais Wilson: by October 1933, Hitler’s walkout from the Disarmament Conference and the League shattered the Covenant’s disarmament dream (CC BY-SA 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'gauge',
          percent: 15,
          statText: '1933',
          gaugeLabel: 'WALKOUT',
          ringColor: '#b91c1c',
          fromTitle: 'DISARMAMENT DEADLOCK (1932–33)',
          fromSub: 'France fears Germany; Germany wants equality',
          toTitle: 'HITLER QUITS GENEVA (OCT 1933)',
          toSub: 'Disarmament dies; 1930s arms race begins',
        },
        vss_stat: '1932–33 Geneva Talks • Hitler Walks Out',
        vss_html:
          'At the 1932–33 World Disarmament Conference, French fears and Hitler’s October 1933 walkout killed <strong>disarmament</strong> completely.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> The League’s Covenant had promised global disarmament in 1920, yet it took twelve years of bickering before the World Disarmament Conference finally opened in Geneva in February 1932. By then, Depression fear and Japan’s recent attack on Manchuria had poisoned the room. Delegates passed polite resolutions banning chemical warfare and bombing civilians, yet refused to scrap their own tanks or warships.',
          '<span class="para-ref">[5.2]</span> The fatal deadlock pitted Germany against France. Germany demanded that either rival nations cut their armies to its 100,000-man Versailles level or let Germany rearm equally. Terrified of a resurgent neighbour, France flatly refused to disarm. In October 1933, Chancellor Adolf Hitler seized the excuse to storm out of both the Disarmament Conference and the League itself—turning the 1930s into an unstoppable arms race.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Gustav Stresemann Addresses the League Assembly in Geneva (September 1926)',
        type: 'text',
        quote:
          'Today Germany enters the League of Nations not as a reluctant outcast, but as a willing partner in European peace. Through Locarno we have proved that old enemies can choose cooperation over force.',
        provenance: 'Adapted from German Foreign Minister Gustav Stresemann’s speech in Geneva upon Germany’s admission to the League, 10 September 1926.',
        question_badge: 'Spirit of Locarno',
        question: 'How does Source A reflect the optimistic international atmosphere of the mid-1920s?',
        model_answer:
          'Source A captures genuine reconciliation as Stresemann pledges Germany as a "willing partner in European peace", illustrating how the 1925 Locarno Treaties briefly ended Germany’s post-Versailles isolation.',
        context:
          'Stresemann’s warm partnership with French Foreign Minister Aristide Briand won both statesmen the 1926 Nobel Peace Prize.',
        discussion_prompt:
          'Why did Stresemann’s private letters admit he still hoped to revise Germany’s eastern borders with Poland even while making this peaceful speech?',
      },
      {
        letter: 'B',
        title: 'Text of the Kellogg-Briand Pact (27 August 1928)',
        type: 'text',
        quote:
          'Article I: The High Contracting Parties solemnly declare in the names of their respective peoples that they condemn recourse to war for the solution of international controversies, and renounce it as an instrument of national policy in their relations with one another.',
        provenance: 'Official text of Article I of the General Treaty for Renunciation of War (Kellogg-Briand Pact), signed in Paris, 27 August 1928.',
        question_badge: 'Symbolic Diplomacy',
        question: 'Why did many historians later describe Source B as well-meaning but dangerously naive?',
        model_answer:
          'Although 65 nations signed Article I renouncing war, the pact contained zero sanctions, no enforcement mechanism, and failed to prevent signatories Japan, Italy, and Germany from launching invasions within a decade.',
        context:
          'One US Senator sarcastically dismissed the Kellogg-Briand Pact in 1928 as "an international kiss" because nothing forced countries to keep their promise.',
        discussion_prompt:
          'Why did signing major treaties like Locarno and Kellogg-Briand outside Geneva weaken the League’s long-term authority?',
      },
      {
        letter: 'C',
        title: 'A British Trade Unionist on the Great Depression (1931)',
        type: 'text',
        quote:
          'Three million British families are on the dole and our shipyards stand silent. Ministers tell us to worry about faraway borders, yet hungry men in Glasgow and Jarrow will not support trade bans that shut our last factories.',
        provenance: 'Adapted from a speech at a British labour meeting in northern England during the peak of the Great Depression, 1931.',
        question_badge: 'Domestic Economic Pressure',
        question: 'How does Source C explain why the Great Depression paralysed British support for League sanctions?',
        model_answer:
          'With three million British unemployed and closed shipyards, Source C shows working-class voters and ministers dreaded imposing League economic sanctions that would destroy remaining export jobs.',
        context:
          'British unemployment peaked near three million in 1932, pushing the National Government to cut defence spending and avoid foreign entanglements.',
        discussion_prompt:
          'How did economic suffering inside democratic Britain indirectly help aggressive dictatorships abroad?',
      },
      {
        letter: 'D',
        title: 'Photograph of the World Disarmament Conference in Geneva (February 1932)',
        type: 'image',
        image: '/images/aqa_conflict_interwar/l07_src_d_disarmament_conference_1932.jpg',
        image_alt: 'February 1932 archival photograph showing hundreds of international delegates seated inside the vast hall of the World Disarmament Conference in Geneva',
        caption:
          'Delegates from sixty nations opening the World Disarmament Conference in Geneva in February 1932—twelve years after the League Covenant promised disarmament (Public Domain).',
        provenance: 'Official archival photograph of the opening session of the World Disarmament Conference, Geneva, February 1932.',
        question_badge: 'Visual Evidence',
        question: 'What impression of international cooperation does Source D give, and why did reality soon contradict it?',
        model_answer:
          'Source D displays an impressive assembly of sixty nations seeking disarmament, yet in reality Depression suspicion, French security fears, and Hitler’s October 1933 walkout doomed the talks to complete failure.',
        context:
          'Millions of ordinary citizens worldwide sent peace petitions with over eight million signatures to Geneva in February 1932, only to watch governments deadlock.',
        discussion_prompt:
          'Why was 1932 the worst possible year to finally attempt global disarmament?',
      },
      {
        letter: 'E',
        title: 'German Foreign Ministry Statement Leaving the League (October 1933)',
        type: 'text',
        quote:
          'While Germany faithfully disarmed under Versailles, heavily armed neighbours refuse to reduce their forces or grant us equal rights. Germany cannot remain in a Disarmament Conference or League that treats her as a second-class nation.',
        provenance: 'Adapted from Nazi Germany’s official announcement withdrawing from the World Disarmament Conference and League of Nations, 14 October 1933.',
        question_badge: 'Propaganda & Pretext',
        question: 'How did Hitler exploit genuine Allied disarmament failures in Source E to justify rearmament?',
        model_answer:
          'Hitler cleverly cited the Allies’ real failure to disarm to portray Germany’s exit from Geneva as a fair protest against "second-class" treatment, masking his secret plans for massive rearmament.',
        context:
          'Nine months after becoming Chancellor, Hitler held a domestic plebiscite in November 1933 where 95 per cent of voters backed leaving the League.',
        discussion_prompt:
          'Why did British public opinion initially feel some sympathy for the argument Hitler used in Source E?',
      },
    ],
    vocab: [
      { term: 'Locarno Treaties', definition: 'October 1925 agreements signed outside the League in which Germany accepted its western borders and entered the League in 1926.' },
      { term: 'Kellogg-Briand Pact', definition: 'August 1928 treaty signed by 65 nations renouncing war as national policy, yet containing zero enforcement powers.' },
      { term: 'Great Depression', definition: 'Global economic slump triggered by the October 1929 Wall Street Crash, causing mass unemployment, tariffs, and extremism.' },
      { term: 'Economic nationalism', definition: 'Selfish Depression-era policy of raising import tariffs and protecting domestic jobs at the expense of international trade.' },
      { term: 'Wall Street Crash', definition: 'The October 1929 collapse of the US stock market that led American banks to recall vital loans from Europe.' },
      { term: 'World Disarmament Conference', definition: 'Long-delayed 1932–33 Geneva talks that collapsed over French security fears and Hitler’s October 1933 walkout.' },
      { term: 'Tariffs', definition: 'Taxes placed on imported foreign goods that slashed global trade in half during the early 1930s.' },
      { term: 'Spirit of Locarno', definition: 'The brief wave of late-1920s European optimism sparked by Franco-German cooperation between Briand and Stresemann.' },
    ],
    vocab_cloze_text:
      'Optimism surged after the 1925 [Locarno Treaties] created the [Spirit of Locarno] and 65 nations signed the 1928 [Kellogg-Briand Pact]. Yet the October 1929 [Wall Street Crash] unleashed the [Great Depression], replacing cooperation with high [Tariffs] and [Economic nationalism]. By October 1933, Hitler’s walkout doomed the [World Disarmament Conference] permanently.',
    do_now: [],
    quiz: [
      { stage: 1, q: 'Which three statesmen negotiated the Locarno Treaties in October 1925?', options: ['Stresemann, Briand, and Austen Chamberlain', 'Hitler, Mussolini, and Stalin', 'Wilson, Clemenceau, and Lloyd George', 'Chamberlain, Daladier, and Beneš'], a: 'Stresemann, Briand, and Austen Chamberlain', explanation: 'German, French, and British foreign ministers forged the 1925 Locarno reconciliation.' },
      { stage: 1, q: 'Which borders did Germany voluntarily accept under the Locarno Treaties of 1925?', options: ['Its western borders with France and Belgium', 'Its eastern border with Poland', 'Austria’s border with Hungary', 'Japan’s border in Manchuria'], a: 'Its western borders with France and Belgium', explanation: 'Germany accepted its western borders and a demilitarised Rhineland while avoiding eastern guarantees.' },
      { stage: 1, q: 'What major diplomatic reward did Germany gain in September 1926 after Locarno?', options: ['Welcoming Germany onto the League Council', 'Return of Alsace-Lorraine', 'Cancellation of the Versailles army cap', 'Ownership of Danzig'], a: 'Welcoming Germany onto the League Council', explanation: 'Locarno ended Germany’s post-war pariah status and brought it onto the League Council.' },
      { stage: 1, q: 'What dangerous omission did Gustav Stresemann deliberately leave out of the Locarno Treaties?', options: ['Any guarantee of Germany’s eastern borders with Poland and Czechoslovakia', 'Any mention of France', 'Any agreement on the Rhineland', 'Any involvement by Britain'], a: 'Any guarantee of Germany’s eastern borders with Poland and Czechoslovakia', explanation: 'Refusing to guarantee eastern borders left Poland and Czechoslovakia vulnerable to later German revision.' },
      { stage: 2, q: 'How many nations signed the Kellogg-Briand Pact in August 1928?', options: ['Sixty-five nations', 'Only three nations', 'Ten nations', 'Twelve nations'], a: 'Sixty-five nations', explanation: 'Sixty-five countries, including the USA, Germany, Japan, and Italy, signed the 1928 pact.' },
      { stage: 2, q: 'What solemn promise did signatories make in the 1928 Kellogg-Briand Pact?', options: ['To renounce war as an instrument of national policy', 'To scrap all armies by 1930', 'To join the British Empire', 'To share the Ruhr coalfields'], a: 'To renounce war as an instrument of national policy', explanation: 'Signatories pledged to settle every dispute peacefully rather than resort to war.' },
      { stage: 2, q: 'What fatal flaw made the Kellogg-Briand Pact largely symbolic?', options: ['It contained zero sanctions or enforcement penalties and allowed self-defence', 'Germany refused to sign it', 'The USA refused to sign it', 'It was written secretly in Russian'], a: 'It contained zero sanctions or enforcement penalties and allowed self-defence', explanation: 'Without enforcement powers, aggressors broke the pact freely during the 1930s.' },
      { stage: 2, q: 'How did both Locarno and Kellogg-Briand subtly weaken the League of Nations?', options: ['They were negotiated outside Geneva, suggesting real diplomacy bypassed the League', 'They abolished the League Assembly', 'They expelled Britain from the Council', 'They ended humanitarian commissions'], a: 'They were negotiated outside Geneva, suggesting real diplomacy bypassed the League', explanation: 'Solving big deals outside Geneva implied major powers did not trust League machinery.' },
      { stage: 3, q: 'Which October 1929 financial disaster triggered the global Great Depression?', options: ['The Wall Street Crash', 'The Ruhr Occupation', 'The Mukden Incident', 'The Young Plan'], a: 'The Wall Street Crash', explanation: 'The collapse of the New York stock market sent shockwaves across Europe and Asia.' },
      { stage: 3, q: 'What immediate action by panicked American banks crippled European economies after October 1929?', options: ['They recalled short-term Dawes Plan loans', 'They lent billions more to Berlin', 'They joined the League of Nations', 'They abolished import tariffs'], a: 'They recalled short-term Dawes Plan loans', explanation: 'Calling back US loans shut German factories and triggered widespread European bank failures.' },
      { stage: 3, q: 'How did desperate governments respond to the Depression, shrinking world trade by over half?', options: ['By raising high import tariffs to shield domestic jobs', 'By launching global free trade', 'By doubling League funding', 'By cancelling all armies'], a: 'By raising high import tariffs to shield domestic jobs', explanation: 'Economic nationalism and tariff walls destroyed the 1920s spirit of international cooperation.' },
      { stage: 3, q: 'Why did the Depression make Britain and France even more reluctant to impose League sanctions?', options: ['They feared trade bans would cost their own remaining export jobs', 'They had full employment in 1931', 'The USA paid all British debts', 'Sanctions were banned by Locarno'], a: 'They feared trade bans would cost their own remaining export jobs', explanation: 'Facing mass unemployment at home, democracies hated sacrificing trade to enforce Article 16.' },
      { stage: 4, q: 'How did US tariffs during the Great Depression push Japanese army leaders toward aggression?', options: ['American tariffs destroyed vital silk exports, pushing officers toward China', 'Japan lost its seat on the Council in 1929', 'China invaded Tokyo in 1930', 'Japan joined the Soviet Union'], a: 'American tariffs destroyed vital silk exports, pushing officers toward China', explanation: 'Collapsing silk trade convinced Japanese militarists that conquering Manchuria was vital for survival.' },
      { stage: 4, q: 'Roughly how many Germans were unemployed by 1932, helping propel Adolf Hitler to power?', options: ['Six million Germans', 'One hundred thousand Germans', 'Half a million Germans', 'Twenty million Germans'], a: 'Six million Germans', explanation: 'Six million jobless Germans shattered moderate Weimar parties and brought Hitler to office in January 1933.' },
      { stage: 4, q: 'How did the Great Depression influence Benito Mussolini’s foreign policy in Italy?', options: ['Hardship encouraged him to boost arms and dream of African conquest', 'He resigned and restored democracy', 'He handed Italy’s fleet to Geneva', 'He cancelled all colonial ambitions'], a: 'Hardship encouraged him to boost arms and dream of African conquest', explanation: 'Mussolini used rearmament and empire-building in Abyssinia to distract citizens from poverty.' },
      { stage: 4, q: 'How did the Great Depression simultaneously weaken the democratic powers defending peace?', options: ['Depression-struck democracies grew weaker and more inward-looking', 'They doubled their armies in 1930', 'They invaded Germany immediately', 'They forced the USA into the League'], a: 'Depression-struck democracies grew weaker and more inward-looking', explanation: 'Economic cuts left Britain and France militarily weak and politically cautious just as dictators grew bold.' },
      { stage: 5, q: 'In which year did the League’s long-delayed World Disarmament Conference finally open in Geneva?', options: ['February 1932', 'January 1920', 'October 1925', 'September 1938'], a: 'February 1932', explanation: 'Twelve years after the Covenant promised disarmament, sixty nations met in Geneva in February 1932.' },
      { stage: 5, q: 'What deadlock paralysed the World Disarmament Conference in 1932–1933?', options: ['Germany demanded equal armaments while France refused to disarm without security', 'Britain demanded submarines for Austria', 'The USA ordered France to invade Italy', 'Sweden refused to attend Geneva'], a: 'Germany demanded equal armaments while France refused to disarm without security', explanation: 'France feared German revival and would not cut its army to Germany’s 100,000-man Versailles cap.' },
      { stage: 5, q: 'What dramatic step did Adolf Hitler take in October 1933 regarding Geneva?', options: ['He walked out of both the Disarmament Conference and the League of Nations', 'He signed a permanent disarmament pledge', 'He handed the Rhineland to France', 'He invited Stalin to Berlin'], a: 'He walked out of both the Disarmament Conference and the League of Nations', explanation: 'Hitler exploited Allied refusal to disarm as a pretext to leave Geneva and rearm rapidly.' },
      { stage: 5, q: 'What major trend across Europe followed the collapse of the World Disarmament Conference?', options: ['An unstoppable 1930s arms race', 'Complete European disarmament', 'Immediate American entry into the League', 'The end of Fascism in Italy'], a: 'An unstoppable 1930s arms race', explanation: 'Once Germany left the conference and began rearming, European powers abandoned disarmament completely.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'E',
        question: 'Source E opposes the League of Nations’ handling of disarmament. How do you know? Explain your answer using Source E and your contextual knowledge. [4 marks]',
        tier_l1: 'Source E says heavily armed neighbours refuse to disarm and complains Germany is treated like a second-class nation.',
        tier_l2: 'Source E opposes the League by arguing that while Germany disarmed under Versailles, armed neighbours refused equal rights, leaving Germany treated as a "second-class nation". From contextual knowledge, Hitler used France’s refusal to cut its army as a pretext to quit the World Disarmament Conference and League in October 1933.',
        tier_l4:
          '<p>Source E clearly opposes the League’s disarmament process by accusing Geneva of double standards. Issued by Nazi Germany in October 1933, the statement stresses that Germany had disarmed under Versailles while "heavily armed neighbours" refused to reduce their weapons or grant equal rights, justifying Germany’s exit from a League that treats it as "a second-class nation". From contextual knowledge, France feared a resurgent Germany and refused to cut forces at the 1932–33 World Disarmament Conference; Hitler skilfully exploited this genuine Allied hypocrisy to walk out of Geneva and begin secret rearmament.</p>',
      },
      q3: {
        type: 'aqa_account_8',
        marks: 8,
        question: 'Write an account of how the Great Depression damaged international cooperation and peacekeeping between 1929 and 1933. [8 marks]',
        tier_l1: 'After the 1929 Wall Street Crash, countries put up tariffs and lost jobs. Hitler came to power in 1933 and Japan invaded Manchuria, while disarmament failed.',
        tier_l2: 'When Wall Street crashed in October 1929, US banks recalled Dawes Plan loans, collapsing world trade by half and replacing the "Spirit of Locarno" with selfish tariffs. Mass unemployment then fuelled extremism—Japan’s silk collapse pushed generals toward Manchuria (1931), while six million German jobless brought Hitler to power in January 1933. Meanwhile, struggling Britain and France cut defence spending and feared trade sanctions, leaving the 1932–33 World Disarmament Conference deadlocked until Hitler quit Geneva in October 1933.',
        tier_l4:
          '<p>The October 1929 Wall Street Crash shattered the fragile late-1920s optimism built by the Locarno Treaties (1925) and Kellogg-Briand Pact (1928) in three interconnected phases. First, the financial shock instantly broke economic cooperation. As panicked American banks recalled short-term Dawes Plan loans, factories shuttered from Germany to Japan. Rather than cooperating through Geneva, desperate governments erected steep import tariffs—shrinking global trade by over half and replacing international goodwill with harsh economic nationalism.</p><p>Second, mass unemployment directly radicalised politics and promoted military aggression. In Japan, US tariffs devastated silk exports, persuading army commanders that conquering coal-rich Manchuria was vital for survival. In Germany, six million unemployed destroyed moderate Weimar coalitions and propelled Adolf Hitler into the Chancellorship in January 1933 on promises to tear up Versailles, while Mussolini turned toward arms spending and empire to distract Italian workers from falling wages.</p><p>Third, the Depression simultaneously crippled the peacemakers meant to deter these threats. Burdened by nearly three million unemployed at home, Britain and France slashed defence budgets and dreaded enforcing Article 16 economic sanctions that might cost vital export jobs. Amid this poisoned climate, the long-delayed 1932–33 World Disarmament Conference collapsed completely when France refused to cut its army and Hitler seized the deadlock in October 1933 to storm out of both the conference and the League—turning the 1930s into an escalating arms race.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"The Great Depression was the main reason international cooperation collapsed by 1933." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'The Great Depression was very important because it caused unemployment, tariffs, and Hitler’s rise. However, the League was already weak without the USA and Locarno never protected eastern Europe.',
        tier_l2: 'The Great Depression clearly shattered 1920s cooperation by recalling US loans, halving global trade via tariffs, pushing Japan toward Manchuria, and bringing Hitler to power in 1933 while leaving Britain and France too poor to impose sanctions. However, pre-existing flaws in 1920s diplomacy also mattered: Locarno left eastern borders unguaranteed, Kellogg-Briand lacked any enforcement, and bypassing Geneva weakened the League. In addition, deep Versailles grievances and French fear of Germany blocked the 1932–33 Disarmament Conference. Overall, the Great Depression was the decisive catalyst that turned hidden 1920s flaws into open collapse.',
        tier_l4:
          '<p>The Great Depression of 1929–33 was undeniably the decisive shock that destroyed late-1920s international goodwill. Between 1924 and 1929, US loans under the Dawes Plan had underpinned reconciliation, allowing Stresemann and Briand to forge the 1925 Locarno Treaties and bring Germany into the League in 1926. Once Wall Street crashed in October 1929, panicked American banks recalled credit and governments threw up import tariffs that shrank global trade by more than half. Economic despair directly fuelled aggression: devastated silk exports pushed Japanese generals to seize Manchuria in 1931, while six million jobless Germans helped install Adolf Hitler as Chancellor in January 1933. Equally fatally, mass unemployment in Britain and France forced defence cuts and made democracies terrified of losing export jobs through League economic sanctions.</p><p>Yet the Depression did not wreck a rock-solid system; it exposed deep cracks already built into 1920s diplomacy. Even at the peak of the "Locarno Spirit", Gustav Stresemann had deliberately refused to guarantee Germany’s eastern borders with Poland and Czechoslovakia, leaving central Europe quietly vulnerable. Likewise, the 1928 Kellogg-Briand Pact—signed by sixty-five states—contained zero enforcement machinery and a gaping "self-defence" loophole. Negotiating both major treaties outside Geneva subtly signalled that great powers did not trust the League’s own Covenant.</p><p>Unresolved Versailles grievances and the League’s original 1920 structural flaws formed a third crucial cause. Because the USA never joined, the League possessed no standing army, and permanent Council members held vetoes, Geneva relied on voluntary goodwill. Meanwhile, Allied failure to disarm since 1919 created the exact French-German deadlock that wrecked the 1932–33 World Disarmament Conference: fearful France refused to cut its army without security guarantees, handing Hitler an easy propaganda pretext to quit Geneva in October 1933.</p><p>Crucially, these factors interacted dynamically. Underlying Versailles bitterness, US absence, and weak 1920s pacts were already present in 1928—yet European peace was actually improving until the Wall Street Crash hit. It was the Great Depression that simultaneously radicalised Japan and Germany, killed economic cooperation, and drained Britain and France of the confidence to enforce collective security.</p><p>Overall, I strongly agree with the statement. Although structural League weaknesses and hollow 1920s agreements ensured peace always stood on thin ice, the Great Depression was the main reason international cooperation collapsed by 1933 because it shattered prosperity, propelled aggressors into power, and paralysed the democratic powers at the exact same moment.</p>',
      },
    },
    four_corners: {
      prompt: 'What did the most to shatter international optimism between 1925 and 1933?',
      corners: [
        { label: 'Great Depression (1929)', summary: 'Tariffs, 6m German jobless, Japanese crisis, and UK/Fr cuts.' },
        { label: 'Empty 1920s Pacts', summary: 'Locarno left eastern borders open; Kellogg-Briand had no teeth.' },
        { label: 'Disarmament Failure', summary: 'France feared cutting forces; Hitler quit Geneva in Oct 1933.' },
        { label: 'Bypassing the League', summary: 'Great powers solved deals privately instead of strengthening Geneva.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 8 (KT 2.4): Collapse of Collective Security: Manchuria & Abyssinia (1931–1936)
  // ==========================================================================
  {
    id: 'lesson_2_4',
    num: '08',
    ktNum: 2,
    prefix: 'KT 2.4',
    thematic_strand: 'The League of Nations & Collective Security',
    title: 'KT 2.4: Collapse of Collective Security: Manchurian Crisis (1931–33) & Abyssinian Crisis (1935–36)',
    enquiry: 'Why did the Manchurian and Abyssinian Crises destroy the League of Nations as a peacekeeping body?',
    datesBadge: '1931–1936',
    topicLabel: 'Part 2 (KT2): The League of Nations & International Peace, 1920–1936',
    specification_anchor:
      '2.3–2.4 Manchurian & Abyssinian Crises: Mukden Incident (1931), Japanese invasion of Manchuria, the Lytton Report (1932), and Japan leaving the League (1933); Mussolini’s invasion of Abyssinia (1935), Haile Selassie’s appeal, and failure to close the Suez Canal or ban oil; The Hoare-Laval Pact (December 1935), Rome-Berlin Axis (1936), and why the League failed as a peacekeeping body.',
    learning_objective:
      'Trace how the Manchurian Crisis (Mukden Incident, Lytton Report, Japan leaving) and the Abyssinian Crisis (Mussolini’s invasion, Haile Selassie’s appeal, Suez/oil failure, Hoare-Laval Pact, Rome-Berlin Axis) destroyed the League as a peacekeeping body.',
    banner_image: '/images/aqa_conflict_interwar/l08_banner_japanese_troops_mukden_1931.jpg',
    banner_caption:
      'Japanese Kwantung Army troops entering Shenyang (Mukden) in September 1931 after staging the Mukden Incident to invade Chinese Manchuria (Public Domain).',
    bridges: ['Mukden 1931', 'Lytton & Exit', 'Abyssinia 1935', 'Hoare-Laval Betrayal', 'League Destroyed'],
    stages: [
      {
        stage: 1,
        date: 'Sep 1931–Feb 1932',
        title: 'The Mukden Incident & Japanese Invasion of Manchuria',
        tag: '🚂 MANCHURIA (1931)',
        actor: 'Japanese Kwantung Army, China & League Council',
        trigger: 'Mukden Incident (Sep 1931), staging a railway blast to seize Chinese Manchuria.',
        desc: 'Mukden Incident (1931) • Japanese invasion of Manchuria • Manchukuo • Chinese appeal',
        connective: 'Presented the League with its first major test against a permanent Council member committing barefaced conquest.',
        question: 'How did the 1931 Mukden Incident spark the Manchurian Crisis?',
        level_4:
          'Hit hard by Depression tariffs, Japan’s Kwantung Army staged a minor railway explosion in the September 1931 Mukden Incident as a pretext for the Japanese invasion of Manchuria, creating puppet state Manchukuo while China begged Geneva for help.',
        image: '/images/aqa_conflict_interwar/l08_b2_lytton_commission_manchuria_1932.jpg',
        image_alt: '1932 Japanese propaganda poster celebrating the newly proclaimed puppet state of Manchukuo in occupied Chinese Manchuria',
        caption:
          'A 1932 Japanese propaganda poster celebrating the puppet state of Manchukuo, established in defiance of China and the League of Nations (CC BY-SA 4.0).',
        vss_mode: 'photo',
        vss_stat: 'Sep 1931 Mukden • Manchukuo Puppet State',
        vss_html:
          'After staging the <strong>Mukden Incident (1931)</strong>, the <strong>Japanese invasion of Manchuria</strong> set up puppet Manchukuo and tested the League.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> In September 1931, collective security faced its first great-power test in north-east China. Struggling with Depression tariffs and eager for coal, iron, and farmland, officers of Japan’s Kwantung Army secretly blew up a short stretch of the Japanese-owned South Manchuria Railway. Blaming Chinese saboteurs in what became the <strong>Mukden Incident (1931)</strong>, Japanese commanders launched a full-scale <strong>Japanese invasion of Manchuria</strong> without even waiting for Tokyo’s civilian ministers.',
          '<span class="para-ref">[1.2]</span> By February 1932, Japanese troops had conquered the entire province and set up a puppet state called Manchukuo under deposed Chinese emperor Pu Yi. China appealed urgently to Geneva under Article 16. Yet Japan was a permanent Council member thousands of miles away—and Depression-hit Britain and France dreaded losing Asian trade or fighting a distant Pacific war.',
        ],
      },
      {
        stage: 2,
        date: 'Oct 1932–Mar 1933',
        title: 'The Lytton Report & Japan Leaving the League',
        tag: '📄 LYTTON REPORT (1932)',
        actor: 'Lord Victor Lytton, Yosuke Matsuoka & League Assembly',
        trigger: 'Lytton Report (Oct 1932), arriving a full year late with zero sanctions attached.',
        desc: 'Lytton Report (1932) • 12-month delay • Japan leaving the League (1933) • zero sanctions',
        connective: 'Proved to watching European dictators that Geneva moved slowly, refused sanctions, and could not stop conquest.',
        question: 'Why did the 1932 Lytton Report fail to stop Japanese aggression in Manchuria?',
        level_4:
          'Taking a full year to report, the October 1932 Lytton Report condemned Japanese aggression yet triggered zero economic sanctions or military action; Japan simply defied the 42–1 Assembly vote by leaving the League in March 1933.',
        image: '/images/aqa_conflict_interwar/l08_b3_matsuoka_league_walkout_1933.jpg',
        image_alt: 'Archival February 1933 Tokyo newspaper photograph showing Japanese delegate Yosuke Matsuoka walking out of the League of Nations Assembly',
        caption:
          'Japanese chief delegate Yosuke Matsuoka walking out of the League Assembly in 1933 after Geneva approved the Lytton Report (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'THE MANCHURIAN FAILURE (1931–33)',
          steps: [
            { label: 'Mukden 1931', sub1: 'Japan invades', sub2: 'China appeals' },
            { label: 'Lytton 1932', sub1: '12-month delay', sub2: 'Condemns Japan' },
            { label: 'Exit 1933', sub1: 'Zero sanctions', sub2: 'Japan quits!' },
          ],
        },
        vss_stat: '12-Month Delay • 42–1 Vote • Japan Walks Out',
        vss_html:
          'After a year’s delay, the <strong>Lytton Report (1932)</strong> brought zero sanctions, leading to <strong>Japan leaving the League (1933)</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Instead of imposing immediate sanctions, the League sent British nobleman Lord Victor Lytton to travel by ship to Manchuria to investigate. Taking a whole year, the <strong>Lytton Report (1932)</strong> finally concluded in October 1932 that Japan had acted illegally and should return Manchuria to China. In February 1933, the League Assembly voted 42 to 1 to approve Lytton’s verdict.',
          '<span class="para-ref">[2.2]</span> Yet moral condemnation meant nothing without force. Because the USA was absent and Britain feared risking its Asian colonies like Singapore and Hong Kong, Geneva imposed zero economic sanctions and sent no ships. Japanese delegate Yosuke Matsuoka simply smiled, marched out of the chamber, and announced <strong>Japan leaving the League (1933)</strong>. Days later, Japanese troops pushed deeper into China while Hitler and Mussolini watched closely.',
        ],
      },
      {
        stage: 3,
        date: 'Oct 1935–Jun 1936',
        title: 'Mussolini’s Invasion of Abyssinia & Haile Selassie’s Appeal',
        tag: '🦁 ABYSSINIA (1935)',
        actor: 'Benito Mussolini, Emperor Haile Selassie I & Ethiopian Defenders',
        trigger: 'October 1935 Invasion of Abyssinia, testing the League right on Europe’s doorstep.',
        desc: 'Mussolini • invasion of Abyssinia (1935) • Haile Selassie • appeal • Suez Canal • ban oil',
        connective: 'Removed every geographic excuse Britain and France had used in distant Manchuria.',
        question: 'Why did refusing to close Suez or ban oil doom Abyssinia?',
        level_4:
          'When Mussolini launched the invasion of Abyssinia in October 1935 using planes and poison gas, Emperor Haile Selassie’s appeal begged for help—yet Britain and France refused to close the Suez Canal or ban oil for fear of war with Italy.',
        image: '/images/aqa_conflict_interwar/l08_b4_italian_troops_abyssinia_1935.jpg',
        image_alt: 'Archival 1935 photograph of Ethiopian defenders preparing to resist Benito Mussolini’s Italian invasion of Abyssinia',
        caption:
          'Ethiopian defenders mobilising in 1935 to defend their independent nation against Mussolini’s mechanised invasion (CC BY 4.0).',
        vss_mode: 'photo',
        vss_stat: 'Oct 1935 Invasion • No Oil Ban • Suez Open',
        vss_html:
          'Facing <strong>Mussolini</strong>’s <strong>invasion of Abyssinia (1935)</strong> and <strong>Haile Selassie</strong>’s <strong>appeal</strong>, Britain and France refused to close the <strong>Suez Canal</strong> or <strong>ban oil</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Encouraged by Geneva’s weakness over Manchuria, <strong>Mussolini</strong> used a December 1934 border clash at Walwal to launch the <strong>invasion of Abyssinia (1935)</strong>. Abyssinia (modern Ethiopia) was Africa’s oldest independent League member. Seeking a glorious empire and revenge for Italy’s 1896 defeat at Adowa, Mussolini sent modern bombers, tanks, and illegal mustard gas against lightly armed Ethiopian defenders.',
          '<span class="para-ref">[3.2]</span> Emperor <strong>Haile Selassie</strong> issued a dignified <strong>appeal</strong> to the League Assembly in Geneva, warning world leaders: "It is us today. It will be you tomorrow." Unlike distant Manchuria, Britain and France held decisive weapons right beside Italy. Yet they refused to close the <strong>Suez Canal</strong> to Italian troopships or <strong>ban oil</strong> exports, fearing war with Mussolini.',
        ],
      },
      {
        stage: 4,
        date: 'Dec 1935–Nov 1936',
        title: 'The Hoare-Laval Pact & Birth of the Rome-Berlin Axis',
        tag: '🕵️ HOARE-LAVAL BETRAYAL',
        actor: 'Samuel Hoare, Pierre Laval, Mussolini & Adolf Hitler',
        trigger: 'Hoare-Laval Pact (Dec 1935), secretly offering Mussolini two-thirds of Abyssinia.',
        desc: 'Hoare-Laval Pact (December 1935) • secret betrayal • Rome-Berlin Axis (1936)',
        connective: 'Exposed Anglo-French hypocrisy to the entire world and still drove Mussolini straight into Hitler’s camp.',
        question: 'How did the Hoare-Laval Pact destroy the League and backfire?',
        level_4:
          'Leaked in December 1935, the secret Hoare-Laval Pact showed Britain and France scheming to hand Mussolini two-thirds of Abyssinia behind the League’s back—shattering Geneva’s credibility while Mussolini still conquered all Abyssinia and signed the 1936 Rome-Berlin Axis.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'How Abyssinia Killed the League (1935–36)',
          title: 'Five Fatal Steps From Stresa Front to Rome-Berlin Axis',
          default_index: 0,
          caption: 'Follow how Britain and France tried to keep Mussolini as an ally against Hitler—and lost BOTH the League and Italy.',
          steps: [
            {
              tab_label: '1. Stresa (Apr 35)',
              date: 'Anti-Hitler Deal',
              badge: 'Wrong Signal',
              color: '#0284c7',
              title: 'Britain & France Court Mussolini at Stresa',
              prose:
                'Worried about Hitler’s rearmament, Britain and France signed the Stresa Front with Italy—never warning Mussolini off Abyssinia.',
            },
            {
              tab_label: '2. Half-Sanctions',
              date: 'Oct–Nov 1935',
              badge: 'No Oil / Suez Open',
              color: '#b45309',
              title: 'Weak Sanctions Leave Italy’s War Machine Running',
              prose:
                'The League banned arms and rubber sales to Italy yet kept the Suez Canal open and refused to ban oil, coal, or steel.',
            },
            {
              tab_label: '3. Hoare-Laval',
              date: 'December 1935',
              badge: 'Secret Betrayal',
              color: '#b91c1c',
              title: 'Secret Plan to Give Mussolini Two-Thirds of Ethiopia',
              prose:
                'British and French ministers Samuel Hoare and Pierre Laval secretly offered Mussolini Ethiopia’s best land—provoking outrage when French papers leaked it.',
            },
            {
              tab_label: '4. Axis (1936)',
              date: 'May–Nov 1936',
              badge: 'Total Backfire',
              color: '#991b1b',
              title: 'Addis Ababa Falls & Mussolini Joins Hitler',
              prose:
                'While Geneva hesitated, Hitler marched into the Rhineland (March 1936); Mussolini took Addis Ababa (May) and signed the Rome-Berlin Axis with Hitler in autumn 1936.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'pact',
          leftTitle: 'HOARE & LAVAL',
          leftRole: 'UK & France (Dec 1935)',
          leftNeed: 'Keep Italy vs Hitler',
          leftGive: 'Offer 2/3 Abyssinia',
          rightTitle: 'MUSSOLINI',
          rightRole: 'Fascist Italy',
          rightNeed: 'Conquers all Ethiopia',
          rightGive: 'Joins Hitler (1936)',
          centerLabel: 'LEAK',
          bottomNote: 'BACKFIRED: LEAGUE CREDIBILITY DEAD + ROME-BERLIN AXIS BORN',
        },
        vss_stat: 'Dec 1935 Hoare-Laval • 1936 Rome-Berlin Axis',
        vss_html:
          'The secret <strong>Hoare-Laval Pact (December 1935)</strong> betrayed Geneva, yet Italy still conquered Ethiopia and formed the <strong>Rome-Berlin Axis (1936)</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Worse than half-hearted sanctions was outright betrayal. Britain and France dreaded losing Italy as an anti-Hitler partner from the April 1935 Stresa Front. British Foreign Secretary Samuel Hoare and French Prime Minister Pierre Laval therefore drafted the secret <strong>Hoare-Laval Pact (December 1935)</strong>. Behind the League’s back, they offered Mussolini two-thirds of Abyssinia’s richest land to halt the war.',
          '<span class="para-ref">[4.2]</span> When French journalists leaked the secret deal, public fury across Britain and France forced both Hoare and Laval to resign. Yet the damage was permanent. Mussolini took Addis Ababa in May 1936 and formed the <strong>Rome-Berlin Axis (1936)</strong> with Hitler. Meanwhile, Hitler exploited the Abyssinian distraction to march into the Rhineland in March 1936.',
        ],
      },
      {
        stage: 5,
        date: '1936 Verdict',
        title: 'Why the League Failed as a Peacekeeping Body',
        tag: '⚖️ COLLAPSE OF GENEVA',
        actor: 'Britain, France, Dictators & Watching Small Nations',
        trigger: 'Death of Collective Security (1936), forcing nations to rearm or appease.',
        desc: 'peacekeeping body • self-interest • absence of USA • Great Depression • dictators',
        connective: 'Ended the era of collective security and cleared the road directly toward Appeasement and World War II.',
        question: 'Why did the League of Nations ultimately fail as a peacekeeping body by 1936?',
        level_4:
          'By 1936 the League had failed as a peacekeeping body because missing great powers (especially the USA), zero standing army, Great Depression poverty, Anglo-French self-interest (Hoare-Laval), and ruthless dictators combined to kill collective security.',
        image: '/images/aqa_conflict_interwar/l05_banner_league_assembly_geneva_1920.jpg',
        image_alt: 'Archival Geneva League of Nations hall symbolising the institution whose peacekeeping authority collapsed after 1936',
        caption:
          'After Manchuria and Abyssinia, the League of Nations ceased to function as a serious peacekeeping body as Europe turned to rearmament and Appeasement (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          leftHeader: '✗ STRUCTURAL ROOTS',
          rightHeader: '✗ 1930S FATAL BLOWS',
          leftItems: [
            { title: 'No USA / No Army', sub: 'Weak sanctions & veto' },
            { title: 'Self-Interest', sub: 'Hoare-Laval betrayal' },
          ],
          rightItems: [
            { title: 'Great Depression', sub: 'Tariffs & defence cuts' },
            { title: 'Ruthless Dictators', sub: 'Japan, Italy, Germany' },
          ],
        },
        vss_stat: '1936 • Collective Security Dead',
        vss_html:
          'Self-interest, Depression, missing powers, and dictators destroyed the League as a <strong>peacekeeping body</strong> by 1936.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> By summer 1936, the League of Nations was finished as a credible <strong>peacekeeping body</strong>. In July 1936, Geneva quietly lifted its toothless sanctions against Italy, and smaller countries like Belgium and Switzerland scrambled back into neutrality rather than trusting Article 16. Though the League’s health and refugee committees continued helpful work, nobody ever turned to Geneva again during the Rhineland, Austrian, Czech, or Polish crises.',
          '<span class="para-ref">[5.2]</span> Historians see the collapse as an interlocking chain. The League’s structural flaws—missing the USA, lacking a standing army, and slow unanimity—might have been survived in calm times. Yet when the Great Depression fuelled ruthless aggression in Japan, Italy, and Germany, Britain and France repeatedly put national self-interest above collective security. With Geneva broken, Europe’s democracies were left facing Hitler alone.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Summary of the Lytton Report on Manchuria (October 1932)',
        type: 'text',
        quote:
          'The military operations of the Japanese troops during the night of 18 September 1931 cannot be regarded as measures of legitimate self-defence. The new state of Manchukuo was not created by a genuine independence movement, and Japanese forces must withdraw.',
        provenance: 'Adapted from the official findings of the League of Nations Lytton Commission published in Geneva, October 1932.',
        question_badge: 'Official Inquiry',
        question: 'How does Source A show both the fairness and the limitation of the League’s response to Manchuria?',
        model_answer:
          'Source A proves the Lytton Commission reached an honest, clear verdict exposing Japan’s invasion as illegal, yet it took twelve months to publish and carried zero sanctions or troops to force Japan out.',
        context:
          'Japan ignored the report completely, walked out of the League in March 1933, and kept Manchukuo until 1945.',
        discussion_prompt:
          'Why did taking a whole year to publish Source A practically guarantee that Japan would keep Manchuria?',
      },
      {
        letter: 'B',
        title: 'Photograph of Emperor Haile Selassie Addressing the League Assembly (30 June 1936)',
        type: 'image',
        image: '/images/aqa_conflict_interwar/l08_src_b_haile_selassie_geneva_1936.jpg',
        image_alt: 'Iconic 30 June 1936 archival photograph of Emperor Haile Selassie I of Ethiopia standing solemnly at the podium addressing the League of Nations Assembly in Geneva',
        caption:
          'Emperor Haile Selassie I of Ethiopia addressing the League of Nations Assembly in Geneva on 30 June 1936 to plead for collective security against Italian invasion (Public Domain).',
        provenance: 'Archival press photograph of Emperor Haile Selassie I speaking to the League Assembly, Geneva, 30 June 1936.',
        question_badge: 'African Eyewitness Voice',
        question: 'Why did Emperor Haile Selassie’s personal appearance in Source B become the defining symbol of the League’s moral collapse?',
        model_answer:
          'Standing with dignity before European delegates in Geneva after his country was bombed with poison gas, Haile Selassie exposed the League’s betrayal of collective security when Britain and France lifted sanctions days later.',
        context:
          'Italian journalists jeered from the gallery as Haile Selassie spoke in Amharic, warning Europe: "God and history will remember your judgement. It is us today. It will be you tomorrow."',
        discussion_prompt:
          'How did Haile Selassie’s prophecy—"It is us today. It will be you tomorrow"—prove devastatingly accurate between 1936 and 1939?',
      },
      {
        letter: 'C',
        title: 'Emperor Haile Selassie’s Speech to the League Assembly (30 June 1936)',
        type: 'text',
        quote:
          'I ask the fifty-two nations who gave the Ethiopian people a promise that they would not recognise aggression: what measures do you intend to take? Apart from the Kingdom of the Lord there is not on this earth any nation that is superior to any other. It is us today. It will be you tomorrow.',
        provenance: 'Extract from Emperor Haile Selassie I’s address to the League of Nations Assembly in Geneva, 30 June 1936.',
        question_badge: 'Moral & Political Appeal',
        question: 'What principle of international equality does Haile Selassie challenge the League to uphold in Source C?',
        model_answer:
          'Haile Selassie challenges European double standards by insisting no nation is superior to another and reminding 52 League members of their Covenant promise to stop aggression—warning that betraying Ethiopia puts Europe next.',
        context:
          'Despite loud applause in Geneva, Britain and France voted in July 1936 to abandon all sanctions against Italy.',
        discussion_prompt:
          'Why did British and French leaders treat an African member state of the League so differently from how they spoke about European security?',
      },
      {
        letter: 'D',
        title: 'Mounted Ethiopian Defenders During the Italo-Ethiopian War (1936)',
        type: 'image',
        image: '/images/aqa_conflict_interwar/l08_src_d_abyssinia_manchuria_cartoon.jpg',
        image_alt: '1936 archival photograph showing ranks of mounted Ethiopian cavalry soldiers in uniform preparing to defend their country against Fascist Italy',
        caption:
          'Mounted Ethiopian soldiers defending Abyssinia in 1936 against Italian aircraft, artillery, and illegal chemical weapons (Public Domain).',
        provenance: 'Archival press photograph of Ethiopian defenders during the Second Italo-Ethiopian War, 1936.',
        question_badge: 'Multi-Perspective Evidence',
        question: 'How does Source D counter the stereotype that Abyssinia fell passively without resistance?',
        model_answer:
          'Source D shows organised, uniformed Ethiopian cavalry rallying to defend their sovereignty, proving Ethiopia fell not from lack of courage but because League members refused to ban Italian oil or close the Suez Canal while Mussolini used bombers and mustard gas.',
        context:
          'Ethiopian patriots continued guerrilla resistance against Italian occupation throughout 1936–41 until Ethiopian and Allied forces liberated Addis Ababa.',
        discussion_prompt:
          'Why is it essential for historians of the Abyssinian Crisis to include Ethiopian voices and evidence alongside European diplomats?',
      },
      {
        letter: 'E',
        title: 'British Foreign Secretary Sir Samuel Hoare Defends the Hoare-Laval Pact (December 1935)',
        type: 'text',
        quote:
          'Not a single ship, machine, or soldier has been moved by any other League member to prepare for war with Italy. If Britain alone imposes an oil ban or shuts the Suez Canal, we risk fighting Mussolini single-handed while Hitler rearms on the Rhine.',
        provenance: 'Adapted from Sir Samuel Hoare’s resignation speech to the House of Commons defending his negotiations with Pierre Laval, 19 December 1935.',
        question_badge: 'Realpolitik vs Idealism',
        question: 'How does Source E explain why British ministers felt trapped into making the Hoare-Laval Pact?',
        model_answer:
          'Hoare argues no other League country was prepared to fight Italy, so enforcing an oil ban or closing Suez risked dragging Britain into a solo Mediterranean war just as Hitler’s rearmament threatened Europe.',
        context:
          'Although public anger forced Hoare to resign, his argument shows why British leaders prioritised deterring Nazi Germany over saving collective security in Africa.',
        discussion_prompt:
          'Compare Sources C and E: was British policy over Abyssinia cowardly betrayal or realistic crisis management?',
      },
    ],
    vocab: [
      { term: 'Mukden Incident', definition: 'September 1931 staged railway explosion used by Japan’s Kwantung Army as a pretext to invade Chinese Manchuria.' },
      { term: 'Manchukuo', definition: 'The Japanese puppet state set up in conquered Chinese Manchuria in February 1932 under deposed emperor Pu Yi.' },
      { term: 'Lytton Report', definition: 'October 1932 League inquiry that took a year to condemn Japan’s invasion of Manchuria, yet led to zero sanctions.' },
      { term: 'Abyssinia', definition: 'Historical name for Ethiopia—an independent African League member invaded by Mussolini’s Italy in October 1935.' },
      { term: 'Haile Selassie', definition: 'Emperor of Ethiopia whose famous June 1936 speech to the League Assembly warned "It is us today. It will be you tomorrow."' },
      { term: 'Suez Canal', definition: 'Vital British-French controlled shipping route to East Africa left open to Italian troopships throughout the Abyssinian Crisis.' },
      { term: 'Hoare-Laval Pact', definition: 'Leaked December 1935 secret Anglo-French deal offering Mussolini two-thirds of Abyssinia behind the League’s back.' },
      { term: 'Rome-Berlin Axis', definition: 'The autumn 1936 political alliance forged between Fascist Italy and Nazi Germany after Abyssinia alienated Mussolini from Britain and France.' },
    ],
    vocab_cloze_text:
      'In Asia, Japan staged the 1931 [Mukden Incident] to create puppet [Manchukuo]; the year-late [Lytton Report] brought zero sanctions. Worse followed when Mussolini invaded [Abyssinia] in 1935. Despite Emperor [Haile Selassie]’s appeal, Britain and France left the [Suez Canal] open and plotted the secret [Hoare-Laval Pact], destroying Geneva’s authority as Mussolini joined Hitler in the 1936 [Rome-Berlin Axis].',
    do_now: [],
    quiz: [
      { stage: 1, q: 'What staged September 1931 event gave Japan’s Kwantung Army its pretext to invade Manchuria?', options: ['The Mukden Incident', 'The Walwal Clash', 'The Corfu Bombardment', 'The Dollfuss Affair'], a: 'The Mukden Incident', explanation: 'Japanese officers blew up a stretch of the South Manchuria Railway and blamed Chinese saboteurs.' },
      { stage: 1, q: 'What name did Japan give the puppet state it established in conquered Manchuria in 1932?', options: ['Manchukuo', 'Abyssinia', 'Silesia', 'Sudetenland'], a: 'Manchukuo', explanation: 'Japan installed deposed Chinese emperor Pu Yi as puppet ruler of Manchukuo.' },
      { stage: 1, q: 'Why did Japanese army commanders target Chinese Manchuria in 1931?', options: ['For its rich coal, iron, and farmland during the Great Depression', 'Because China had invaded Tokyo', 'Because the League asked Japan to occupy it', 'To block the Suez Canal'], a: 'For its rich coal, iron, and farmland during the Great Depression', explanation: 'Hit hard by Depression tariffs, Japanese militarists coveted Manchuria’s raw materials and land.' },
      { stage: 1, q: 'Why were Britain and France reluctant to intervene militarily in Manchuria?', options: ['It was thousands of miles away and they feared losing Asian trade or fighting Japan', 'Japan was not a member of the League', 'China refused to appeal to Geneva', 'Britain had no navy in 1931'], a: 'It was thousands of miles away and they feared losing Asian trade or fighting Japan', explanation: 'Depression-hit democracies would not risk ships or colonial bases like Singapore for distant Manchuria.' },
      { stage: 2, q: 'Who chaired the League commission that investigated the Japanese invasion of Manchuria?', options: ['Lord Victor Lytton', 'Fridtjof Nansen', 'Samuel Hoare', 'Gustav Stresemann'], a: 'Lord Victor Lytton', explanation: 'British nobleman Lord Lytton sailed to Manchuria and published his report in October 1932.' },
      { stage: 2, q: 'How long did the League take to publish the Lytton Report after the Mukden Incident?', options: ['A whole year', 'One week', 'Three days', 'Five years'], a: 'A whole year', explanation: 'The twelve-month delay let Japan tighten total military control over Manchukuo.' },
      { stage: 2, q: 'How did the League Assembly vote on the Lytton Report condemning Japan in February 1933?', options: ['42 to 1 in favour of condemning Japan', 'Unanimously in favour of Japan', '20 to 20 tied', 'It refused to hold a vote'], a: '42 to 1 in favour of condemning Japan', explanation: 'Only Japan voted against the Lytton Report, yet Geneva still imposed zero sanctions.' },
      { stage: 2, q: 'How did Japanese chief delegate Yosuke Matsuoka respond to the February 1933 vote?', options: ['He walked out and announced Japan leaving the League in March 1933', 'He ordered Japanese troops out of Manchuria', 'He paid China £6.6 billion', 'He invited British troops to Tokyo'], a: 'He walked out and announced Japan leaving the League in March 1933', explanation: 'Japan simply quit the League and expanded further into China, exposing Geneva’s impotence.' },
      { stage: 3, q: 'Which border clash in December 1934 did Mussolini exploit to prepare his invasion of Abyssinia?', options: ['The Walwal clash', 'The Mukden Incident', 'The Vilna clash', 'The Saar vote'], a: 'The Walwal clash', explanation: 'Mussolini used a skirmish at the desert oasis of Walwal to demand territory before invading in October 1935.' },
      { stage: 3, q: 'What illegal weapons did Mussolini’s forces deploy against Ethiopian defenders in 1935–36?', options: ['Mustard gas alongside modern bombers and tanks', 'Submarines in the Baltic Sea', 'Nuclear missiles', 'Trench mines in France'], a: 'Mustard gas alongside modern bombers and tanks', explanation: 'Italy violated international law by spraying mustard gas on Ethiopian troops and villages.' },
      { stage: 3, q: 'Who delivered the famous June 1936 Geneva appeal warning "It is us today. It will be you tomorrow"?', options: ['Emperor Haile Selassie I of Ethiopia', 'Lord Victor Lytton', 'Austrian Chancellor Schuschnigg', 'Czech President Edvard Beneš'], a: 'Emperor Haile Selassie I of Ethiopia', explanation: 'Haile Selassie spoke personally to the League Assembly pleading for collective security.' },
      { stage: 3, q: 'Which two decisive measures did Britain and France refuse to take against Italy in 1935?', options: ['Closing the Suez Canal and banning oil exports', 'Issuing moral condemnation and banning arms', 'Writing a protest letter', 'Calling an Assembly meeting'], a: 'Closing the Suez Canal and banning oil exports', explanation: 'Leaving Suez open and omitting oil let Italian troopships and bombers conquer Ethiopia freely.' },
      { stage: 4, q: 'What did the leaked December 1935 Hoare-Laval Pact secretly offer Benito Mussolini?', options: ['Two-thirds of Abyssinia’s richest land in return for stopping the war', 'British control of Rome', 'Full closure of the Suez Canal', 'Immediate war against Germany'], a: 'Two-thirds of Abyssinia’s richest land in return for stopping the war', explanation: 'Samuel Hoare and Pierre Laval secretly tried to buy Mussolini off behind the League’s back.' },
      { stage: 4, q: 'Why did Britain and France want so badly to keep Mussolini as a partner in 1935?', options: ['They dreaded losing Italy as an anti-Hitler partner from the Stresa Front', 'Italy owned the Suez Canal', 'Mussolini promised to join the British Empire', 'Italy was richer than the USA'], a: 'They dreaded losing Italy as an anti-Hitler partner from the Stresa Front', explanation: 'Fear of Nazi rearmament made London and Paris sacrifice Ethiopia to try to keep Italy friendly.' },
      { stage: 4, q: 'Which March 1936 aggressive step did Adolf Hitler take while the League was distracted by Abyssinia?', options: ['He marched into the Rhineland', 'He invaded Poland', 'He annexed Czechoslovakia', 'He signed the Nazi-Soviet Pact'], a: 'He marched into the Rhineland', explanation: 'Hitler exploited Anglo-French paralysis over Abyssinia to remilitarise the Rhineland unopposed.' },
      { stage: 4, q: 'Which alliance did Mussolini sign with Hitler in autumn 1936 after conquering Addis Ababa?', options: ['The Rome-Berlin Axis', 'The Triple Entente', 'The Locarno Treaties', 'The Kellogg-Briand Pact'], a: 'The Rome-Berlin Axis', explanation: 'Anglo-French half-sanctions failed to save Ethiopia AND still pushed Mussolini into alliance with Hitler.' },
      { stage: 5, q: 'What did the League quietly do to its weak sanctions against Italy in July 1936?', options: ['It lifted them completely', 'It doubled them to include oil', 'It closed the Suez Canal', 'It sent a League army to Rome'], a: 'It lifted them completely', explanation: 'Abandoning sanctions in July 1936 signalled the death of the League as a peacekeeping body.' },
      { stage: 5, q: 'How did smaller European states like Belgium and Switzerland react after the League failed in 1936?', options: ['They scrambled back into neutrality rather than trusting Article 16', 'They merged into a single League army', 'They declared war on Italy', 'They handed their borders to Geneva'], a: 'They scrambled back into neutrality rather than trusting Article 16', explanation: 'Small states saw Ethiopia betrayed and concluded Geneva could never protect them.' },
      { stage: 5, q: 'Which part of the League’s work continued usefully even after its peacekeeping collapsed in 1936?', options: ['Its humanitarian health and refugee committees', 'Its standing army', 'Its enforcement of Versailles', 'Its control of Manchuria'], a: 'Its humanitarian health and refugee committees', explanation: 'While political peacekeeping died in 1936, League agencies kept tackling health and refugee needs.' },
      { stage: 5, q: 'What stark diplomatic reality faced Europe’s democracies after Geneva broke down in 1936?', options: ['Europe’s democracies were left facing Hitler alone', 'Immediate invasion of Germany', 'Total disarmament', 'Joining the Soviet Union'], a: 'Europe’s democracies were left facing Hitler alone', explanation: 'With collective security dead, Britain and France faced Hitler directly without Geneva’s support.' },
    ],
    exam_practice: {
      q1: {
        type: 'aqa_source_know_4',
        marks: 4,
        sourceRef: 'C',
        question: 'Source C criticises the League of Nations for failing to protect Ethiopia. How do you know? Explain your answer using Source C and your contextual knowledge. [4 marks]',
        tier_l1: 'Source C asks the fifty-two nations what they will do and warns "It is us today. It will be you tomorrow."',
        tier_l2: 'Source C criticises the League because Emperor Haile Selassie reminds 52 nations of their broken promise not to recognise aggression and warns "It is us today. It will be you tomorrow." From contextual knowledge, Britain and France refused to close the Suez Canal or ban oil against Mussolini and secretly plotted the December 1935 Hoare-Laval Pact.',
        tier_l4:
          '<p>Source C powerfully indicts the League of Nations for abandoning collective security. Speaking to the Geneva Assembly on 30 June 1936, Emperor Haile Selassie confronts "the fifty-two nations who gave the Ethiopian people a promise" and challenges European double standards by insisting no nation is superior to another before warning, "It is us today. It will be you tomorrow." From contextual knowledge, despite Italy bombing Ethiopia with illegal mustard gas, Britain and France had refused to close the Suez Canal or ban oil exports, plotted the secret December 1935 Hoare-Laval Pact, and quietly lifted sanctions days after Selassie’s plea.</p>',
      },
      q2: {
        type: 'aqa_utility_12',
        marks: 12,
        sourceRefs: ['C', 'E'],
        question: 'How useful are Sources C and E to a historian studying why the League of Nations failed during the Abyssinian Crisis (1935–1936)? Explain your answer using Sources C and E and your contextual knowledge. [12 marks]',
        tier_l1: 'Source C is useful because Haile Selassie shows how Ethiopia was betrayed. Source E is useful because Samuel Hoare explains why Britain made the Hoare-Laval Pact. Both are biased.',
        tier_l2: 'Source C is useful because Emperor Haile Selassie’s June 1936 Geneva speech captures the moral collapse of collective security and warns accurately that betraying Ethiopia endangered Europe next. Its provenance as Ethiopia’s exiled emperor means he speaks emotionally to shame League delegates rather than explain British fear of Hitler, yet it exposes Anglo-French hypocrisy vividly. Source E is useful because Sir Samuel Hoare’s December 1935 parliamentary speech reveals the exact strategic fear behind the Hoare-Laval Pact: Britain feared fighting Mussolini solo over an oil ban or Suez closure while Hitler rearmed. Because Hoare is defending his career after resigning, he exaggerates British helplessness, yet his testimony proves self-interest killed the League. Together, they show moral betrayal colliding with European fear.',
        tier_l4:
          '<p>Source C is exceptionally useful to a historian investigating the League’s failure over Abyssinia because it exposes the collapse of Article 16 from the perspective of the African victim state itself. Haile Selassie accurately reminds the fifty-two League members of their Covenant pledge to oppose aggression and indicts the colonial double standard whereby European diplomats sacrificed an independent African member. His famous warning—"It is us today. It will be you tomorrow"—was grounded directly in the geopolitical reality of June 1936, three months after Hitler had already exploited the Abyssinian distraction to remilitarise the Rhineland. In provenance, Selassie spoke as a defeated monarch addressing Geneva to rouse world conscience; he naturally focuses on moral betrayal rather than Britain’s military weakness, yet his dignified testimony captures exactly why small nations worldwide lost all faith in the League.</p><p>Source E provides the indispensable British counterpoint explaining *why* Geneva’s leading power refused to act decisively. Sir Samuel Hoare accurately points out that no other League state had mobilised ships or troops for war with Italy, and reveals Britain’s overriding strategic fear: imposing an oil embargo or shutting the Suez Canal risked triggering a solo Mediterranean war against Mussolini just as Nazi Germany was rapidly rearming along the Rhine. From contextual knowledge, this fear drove Britain and France—partners with Italy in the April 1935 Stresa Front—into secretly offering Mussolini two-thirds of Abyssinia in the Hoare-Laval Pact. In provenance, Hoare delivered this speech to the House of Commons on 19 December 1935 while resigning in disgrace after the leak; his clear purpose is self-justification, downplaying how an oil ban backed by Suez closure might have halted Italy swiftly without war.</p><p>Taken together, Sources C and E are remarkably useful because they illuminate both halves of the League’s fatal crisis: Source E reveals how Anglo-French self-interest and fear of Hitler sabotaged sanctions from within, while Source C demonstrates how that betrayal destroyed collective security’s moral authority forever.</p>',
      },
      q4: {
        type: 'aqa_essay_16_spag',
        marks: 20,
        question: '"The Abyssinian Crisis (1935–1936) was more damaging to the League of Nations than the Manchurian Crisis (1931–1933)." How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
        tier_l1: 'Abyssinia was very damaging because it was close to Europe and Britain and France made the Hoare-Laval Pact. However, Manchuria happened first and showed Japan could leave the League without punishment.',
        tier_l2: 'The Abyssinian Crisis was devastating because it occurred right on Europe’s doorstep where Britain and France controlled the Suez Canal, yet they refused to ban oil and secretly plotted the Hoare-Laval Pact—destroying Geneva’s authority and driving Mussolini into the 1936 Rome-Berlin Axis. However, the Manchurian Crisis (1931–33) struck first, exposing a year-long Lytton Report delay, zero sanctions, and Japan leaving the League in 1933—which directly encouraged Mussolini and Hitler. Meanwhile, deeper weaknesses like US absence and the Great Depression underpinned both failures. Overall, Manchuria gravely wounded the League, but Abyssinia delivered the fatal blow.',
        tier_l4:
          '<p>There is a compelling historical case that the Abyssinian Crisis of 1935–1936 delivered the fatal blow that destroyed the League of Nations as a peacekeeping body. Unlike distant Asia, Mussolini’s October 1935 invasion of Ethiopia took place right beside Britain and France’s Mediterranean power base. London and Paris held decisive, non-military levers—closing the British-controlled Suez Canal to Italian troopships and adding oil and coal to League sanctions—yet refused both out of fear of pushing Italy toward war or away from the anti-Hitler Stresa Front. Worse still, the leaked December 1935 Hoare-Laval Pact caught Britain and France red-handed scheming to hand Mussolini two-thirds of Abyssinia behind Geneva’s back. That blatant hypocrisy shattered moral authority forever: despite Emperor Haile Selassie’s June 1936 appeal, sanctions were dropped in July, Hitler exploited the crisis to remilitarise the Rhineland in March 1936, and Mussolini still forged the Rome-Berlin Axis with Hitler.</p><p>However, the Manchurian Crisis of 1931–1933 cannot be dismissed as minor, because it set the deadly precedent that made Abyssinia possible. After staging the September 1931 Mukden Incident, Japan’s Kwantung Army overran Manchuria and erected puppet Manchukuo while Geneva took a full year to publish the October 1932 Lytton Report. Even when the Assembly voted 42 to 1 condemning Japan in February 1933, Depression-hit democracies imposed zero sanctions, letting Yosuke Matsuoka walk out and announce Japan leaving the League in March 1933. Watching from Europe, both Mussolini and Hitler learned a vital lesson: the League was slow, toothless, and terrified of confronting a determined great power.</p><p>Furthermore, both crises were symptoms of deeper underlying weaknesses present since 1920 and intensified by 1929. Without the USA, economic sanctions—whether over Manchurian steel or Italian oil—always risked failure because US firms could keep trading. Without a standing army, and crippled by Great Depression defence cuts and unemployment, Britain and France lacked the military and political appetite to enforce Article 16 anywhere.</p><p>Comparing the two crises directly reveals a clear progression: after Manchuria in 1933, defenders could still argue East Asia was too far away and hope Geneva would stand firm closer to home. Abyssinia destroyed that last excuse completely. After July 1936, small states fled back to neutrality and no government ever asked the League to stop Hitler during Austria, Munich, or Poland.</p><p>Overall, I strongly agree with the statement. While the Manchurian Crisis inflicted the first deep wound by proving a great power could defy the Lytton Report and quit unpunished, the Abyssinian Crisis—and especially the Hoare-Laval betrayal—was far more damaging because it exposed Anglo-French cynicism on Europe’s own doorstep, forged the Rome-Berlin Axis, and killed collective security permanently.</p>',
      },
    },
    four_corners: {
      prompt: 'What delivered the decisive death-blow to the League of Nations as a peacekeeper?',
      corners: [
        { label: 'Hoare-Laval Pact (1935)', summary: 'Caught Britain and France secretly betraying Ethiopia.' },
        { label: 'Manchuria Precedent (1931–33)', summary: 'First proved a great power could conquer land and walk out.' },
        { label: 'No Suez Closure / Oil Ban', summary: 'Refusing available levers let Mussolini win in Ethiopia.' },
        { label: 'Absence of USA & Depression', summary: 'Underlying flaws guaranteed sanctions would always fail.' },
      ],
    },
  },
];

module.exports = { KT2_LESSONS };
