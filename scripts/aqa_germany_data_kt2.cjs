/**
 * Part 2 (KT2) Lesson Data (Lessons 5–8)
 * AQA GCSE (9–1) History Paper 1 Section A (8145/1A/B):
 * Germany, 1890–1945: Democracy and dictatorship
 */

const KT2_LESSONS = [
  // ==========================================================================
  // LESSON 5 (KT 2.1): Wall Street Crash, Mass Unemployment & Collapse of Weimar Governments (1929–1932)
  // ==========================================================================
  {
    id: 'lesson_2_1',
    num: '05',
    ktNum: 2,
    prefix: 'KT 2.1',
    thematic_strand: 'Economic Crisis & Democratic Collapse',
    title: 'KT 2.1: Wall Street Crash, Mass Unemployment & Collapse of Weimar Governments (1929–1932)',
    enquiry: 'How did the Wall Street Crash and Great Depression destroy faith in Weimar democracy?',
    datesBadge: '1929–1932',
    topicLabel: 'Part 2 (KT2): Germany and the Depression, 1929–1934',
    specification_anchor:
      '2.1 The impact of the Wall Street Crash and Great Depression: US loan recalls, bank failures, mass unemployment reaching 6 million, and homelessness; failure of Weimar governments (Müller, Brüning, Papen, Schleicher) to deal with the Depression and reliance on Article 48.',
    learning_objective:
      'Trace how US loan recalls after the 1929 Wall Street Crash caused bank failures, 6 million unemployed, and homelessness, and explain why Weimar governments under Müller, Brüning, Papen, and Schleicher failed.',
    banner_image: '/images/aqa_germany/l05_banner_berlin_bank_run_1931.jpg',
    banner_caption:
      'Anxious depositors crowding outside the Berlin Sparkasse savings bank during the July 1931 German banking crisis (Bundesarchiv CC BY-SA 3.0 DE).',
    bridges: ['US Crash', 'Bank Ruin', '6m Jobless', 'Hunger Chancellor', 'Article 48 Rule'],
    stages: [
      {
        stage: 1,
        date: 'October 1929',
        title: 'The Wall Street Crash & US Loan Recalls',
        tag: '📉 WALL STREET CRASH',
        actor: 'Wall Street Banks, German Industry & Workers',
        trigger: 'US Loan Recalls (Oct 1929), pulling billions out of German factories.',
        desc: 'Wall Street Crash • Great Depression • US loan recalls • export collapse',
        connective:
          'Triggered an immediate domino collapse across Germany’s loan-dependent economy.',
        question: 'Why did the October 1929 Wall Street Crash hit Germany harder than most nations?',
        level_4:
          'Because Weimar’s recovery relied on short-term Dawes Plan loans, the Wall Street Crash triggered instant US loan recalls and collapsing export orders, plunging Germany into the Great Depression.',
        image: '/images/aqa_germany/l05_b1_wall_street_crash_1929.jpg',
        image_alt:
          'Archival October 1929 press photograph showing huge worried crowds gathered outside the New York Stock Exchange on Wall Street during the stock market crash',
        caption:
          'Panicked crowds gathering outside the New York Stock Exchange in October 1929 as the Wall Street Crash triggered global depression (Public Domain).',
        vss_stat: 'Oct 1929 Crash • 90-Day US Loans Recalled',
        vss_html:
          'The October 1929 <strong>Wall Street Crash</strong> sparked the <strong>Great Depression</strong> as frantic <strong>US loan recalls</strong> drained money from German industry.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Three weeks after Gustav Stresemann died, his warning about "dancing on a volcano" came brutally true. In October 1929, share prices collapsed in New York during the <strong>Wall Street Crash</strong>, launching the worldwide <strong>Great Depression</strong>. Panicked American banks needed cash immediately to survive, giving German firms and councils just ninety days to repay short-term Dawes Plan loans.',
          '<span class="para-ref">[1.2]</span> Because Germany’s recovery had depended so heavily on foreign capital, these sudden <strong>US loan recalls</strong> devastated German trade faster than almost any other European country. Global demand for German steel, machinery, and chemicals dried up overnight as rival nations raised tariff walls. Between 1929 and 1932, German industrial production plunged by more than forty per cent.',
        ],
      },
      {
        stage: 2,
        date: '1930–1932',
        title: 'Bank Failures, 6 Million Unemployed & Homelessness',
        tag: '🏚️ MASS UNEMPLOYMENT & POVERTY',
        actor: 'Unemployed Workers, Homeless Families & Small Savers',
        trigger: '6 Million Unemployed (1932), leaving one in three German workers jobless.',
        desc: 'bank failures • mass unemployment reaching 6 million • homelessness • soup kitchens',
        connective:
          'Turned respectable working and middle-class families into desperate voters searching for radical promises.',
        question: 'How did bank failures and mass unemployment affect German families by 1932?',
        level_4:
          'Major bank failures in 1931 wiped out savings again, while mass unemployment reached 6 million by early 1932, driving evicted families into shantytown homelessness and breadlines.',
        image: '/images/aqa_germany/l05_b2_unemployment_queue_berlin_1930.jpg',
        image_alt:
          'Archival 1930 photograph of a long line of unemployed German men standing in dark overcoats waiting outside a Berlin municipal labour exchange',
        caption:
          'Unemployed German men queuing outside a Berlin municipal labour exchange in 1930 as joblessness spiralled toward six million (Public Domain).',
        vss_stat: '6 Million Unemployed (1932) • 1931 Bank Failures',
        vss_html:
          '<strong>Bank failures</strong> in 1931 deepened misery as <strong>mass unemployment reaching 6 million</strong> caused eviction, breadlines, and widespread <strong>homelessness</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Economic panic escalated into major <strong>bank failures</strong> in July 1931 when the giant Danat Bank collapsed. Terrified savers queued down Berlin streets to pull out their money, forcing thousands of small workshops and shops into bankruptcy. Having already lost their savings in 1923 hyperinflation, middle-class Germans watched their remaining security vanish a second time.',
          '<span class="para-ref">[2.2]</span> Factories shut gates nationwide, driving <strong>mass unemployment reaching 6 million</strong> by early 1932—nearly one in three working Germans. Countless others suffered short-time shifts and steep wage cuts. Unable to pay rent, evicted families suffered bitter <strong>homelessness</strong>, sleeping in parks or makeshift shantytowns on city edges while waiting hours at charity soup kitchens. Despair bred fury against democratic politicians.',
        ],
      },
      {
        stage: 3,
        date: 'March 1930–May 1932',
        title: 'Collapse of Müller & Brüning’s "Hunger" Rule',
        tag: '🏛️ FAILURE OF MÜLLER & BRÜNING',
        actor: 'Chancellor Hermann Müller, Chancellor Heinrich Brüning & SPD',
        trigger: 'Grand Coalition Split (Mar 1930), ending working parliamentary majorities.',
        desc: 'Weimar governments • Müller • Brüning • benefit cuts • "Hunger Chancellor"',
        connective:
          'Left Germany without a functioning parliamentary majority and taught voters that democracy could not feed them.',
        question: 'Why did the governments of Müller and Brüning fail to solve the Depression?',
        level_4:
          'Hermann Müller’s coalition collapsed in March 1930 over unemployment benefit funding, while Heinrich Brüning raised taxes and cut benefits by decree—earning hatred as the "Hunger Chancellor" without lowering joblessness.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive Domino Chain',
          title: 'Four Falling Weimar Governments (1930–1933)',
          default_index: 0,
          caption: 'Step through all four Depression-era Chancellors to see how parliamentary democracy gave way to presidential decree rule.',
          steps: [
            {
              tab_label: '1. Müller (SPD)',
              date: 'Mar 1930 Collapse',
              badge: 'Last Majority Cabinet',
              color: '#0284c7',
              title: 'Hermann Müller’s Grand Coalition Splits',
              prose:
                'When unemployment soared, the SPD demanded higher employer contributions to protect jobless benefits, while business-backed parties demanded cuts; Müller resigned in March 1930.',
            },
            {
              tab_label: '2. Brüning',
              date: '1930–May 1932',
              badge: '"Hunger Chancellor"',
              color: '#b45309',
              title: 'Heinrich Brüning Cuts Benefits via Article 48',
              prose:
                'Lacking a Reichstag majority, Centre Party Chancellor Brüning raised taxes, slashed wages and dole payments, and relied on Hindenburg’s Article 48 decrees—deepening poverty.',
            },
            {
              tab_label: '3. Von Papen',
              date: 'May–Nov 1932',
              badge: 'Cabinet of Barons',
              color: '#dc2626',
              title: 'Franz von Papen Fails to Win Support',
              prose:
                'Aristocrat Franz von Papen led an unelected right-wing cabinet with almost zero Reichstag backing, lifting the SA ban and calling fresh elections that doubled Nazi strength.',
            },
            {
              tab_label: '4. Schleicher',
              date: 'Dec 1932–Jan 1933',
              badge: '57-Day Stalemate',
              color: '#7c3aed',
              title: 'Kurt von Schleicher’s Failed Split Scheme',
              prose:
                'Army general Schleicher tried unsuccessfully to split the Nazi Party and win union backing; denied emergency powers by Hindenburg, he resigned in late January 1933.',
            },
          ],
        },
        vss_img: '/images/aqa_germany/ki_heinrich_bruning.jpg',
        vss_stat: 'Mar 1930 Coalition Split • 66 Decrees (1932)',
        vss_html:
          '<strong>Weimar governments</strong> failed under <strong>Müller</strong> (split over benefits) and <strong>Brüning</strong>, whose tax hikes and benefit cuts branded him the "Hunger Chancellor".',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Germany’s <strong>Weimar governments</strong> proved tragically unable to deal with the Depression. In March 1930, SPD Chancellor Hermann <strong>Müller</strong> led the last cabinet backed by a Reichstag majority. When soaring unemployment emptied the insurance fund, SPD deputies wanted higher employer payments while right-wing partners demanded benefit cuts. Unable to compromise, Müller resigned.',
          '<span class="para-ref">[3.2]</span> President Hindenburg appointed Centre Party leader Heinrich <strong>Brüning</strong> as Chancellor without a parliamentary majority. Terrified of triggering a second 1923 hyperinflation, Brüning pushed harsh spending cuts. He raised taxes, cut civil servants’ pay, and slashed unemployment benefits. These cuts shrank spending further, worsening joblessness and earning him hatred as the "Hunger Chancellor".',
        ],
      },
      {
        stage: 4,
        date: '1930–1932',
        title: 'Growing Reliance on Article 48 Decrees',
        tag: '⚖️ BYPASSING PARLIAMENT',
        actor: 'President Paul von Hindenburg, Brüning & Franz von Papen',
        trigger: 'Presidential Decree Rule, turning Weimar into an authoritarian system by 1932.',
        desc: 'reliance on Article 48 • Reichstag bypassed • Papen • Schleicher',
        connective:
          'Habituated Germans to unelected rule from above even before Adolf Hitler reached office.',
        question: 'How did reliance on Article 48 weaken democracy from 1930 to 1932?',
        level_4:
          'Unable to pass budgets in parliament, Brüning, Papen, and Schleicher governed through Hindenburg’s Article 48 decrees—rising from 5 in 1930 to 66 in 1932—sidelining the Reichstag completely.',
        image: '/images/aqa_germany/l05_b4_papen_schleicher_cabinet_1932.jpg',
        image_alt:
          'Archival 1932 photograph of Chancellor Franz von Papen and General Kurt von Schleicher seated alongside aristocratic ministers of the conservative Cabinet of Barons',
        caption:
          'Chancellor Franz von Papen (centre) and General Kurt von Schleicher with their unelected conservative "Cabinet of Barons" in 1932 (Public Domain).',
        vss_stat: '5 Decrees (1930) → 66 Decrees (1932)',
        vss_html:
          'Successive Chancellors—<strong>Brüning</strong>, <strong>Papen</strong>, and <strong>Schleicher</strong>—turned to heavy <strong>reliance on Article 48</strong>, reducing the Reichstag to just 13 days in 1932.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> When the Reichstag rejected Brüning’s harsh budget in July 1930, he turned directly to President Hindenburg’s emergency powers. Between 1930 and 1932, Germany slipped from democracy into presidential rule through heavy <strong>reliance on Article 48</strong>. Emergency decrees jumped from five in 1930 to forty-four in 1931 and sixty-six in 1932. Meanwhile, laws passed by parliament fell from ninety-eight to five.',
          '<span class="para-ref">[4.2]</span> By 1932, the Reichstag met on only thirteen days all year. Hindenburg sacked Brüning in May 1932 and turned to unelected aristocratic insiders. First came Franz von <strong>Papen</strong>’s "Cabinet of Barons", followed by army general Kurt von <strong>Schleicher</strong>. Neither man enjoyed real popular support, leaving Weimar democracy hollowed out from within.',
        ],
      },
      {
        stage: 5,
        date: '1930–1932',
        title: 'Political Polarisation & Rise of Extremists',
        tag: '⚡ POLARISATION & EXTREMISM',
        actor: 'Desperate Voters, NSDAP & KPD',
        trigger: 'Collapse of Moderate Parties, sending millions toward Nazis and Communists.',
        desc: 'political polarisation • collapse of moderate parties • street battles • extremist surge',
        connective:
          'Prepared the ground for Hitler’s mass electoral breakthroughs and street violence.',
        question: 'Why did the failure of Weimar governments push voters toward extreme parties?',
        level_4:
          'As moderate parties failed to stop 6 million unemployed and ruled through hated Article 48 cuts, desperate voters abandoned the centre for the Communist KPD or the Nazi Party’s bold promises.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Statistical Shift Tracker',
          title: 'How Unemployment Fuelled Extremist Votes (1928–1932)',
          default_index: 0,
          caption: 'Track the parallel rise in German unemployment and extremist Reichstag seats across three decisive years.',
          steps: [
            {
              tab_label: '1928 Calm',
              date: 'May 1928',
              badge: '1.3m Jobless • 12 Nazi Seats',
              color: '#059669',
              title: 'Before the Crash: Extremists on the Margins',
              prose:
                'During Stresemann’s calm years, unemployment averaged 1.3 million; moderate pro-democracy parties dominated, the Nazis held just 12 seats (2.6%), and the KPD held 54 seats.',
            },
            {
              tab_label: '1930 Shock',
              date: 'Sept 1930',
              badge: '3.1m Jobless • 107 Nazi Seats',
              color: '#b45309',
              title: 'First Depression Breakthrough',
              prose:
                'After Brüning called snap elections in September 1930 with 3.1 million unemployed, the Nazis stunned Germany by jumping from 12 to 107 seats (18.3%), while the KPD rose to 77 seats.',
            },
            {
              tab_label: 'July 1932 Peak',
              date: 'July 1932',
              badge: '6.0m Jobless • 230 Nazi Seats',
              color: '#dc2626',
              title: 'Anti-Democratic Majority in Parliament',
              prose:
                'With unemployment peaking near 6 million, the Nazis won 230 seats (37.3%) to become the largest party, while the KPD won 89—meaning anti-democratic parties now held over half the Reichstag.',
            },
            {
              tab_label: 'Result',
              date: 'Late 1932',
              badge: 'Deadlock',
              color: '#7c3aed',
              title: 'Parliamentary Government Paralysed',
              prose:
                'Because Nazis and Communists hated each other yet both wanted to destroy Weimar, no democratic coalition could command a majority, trapping Hindenburg in backstairs intrigue.',
            },
          ],
        },
        vss_img: '/images/aqa_germany/l05_src_b_unemployed_sa_kitchen_1932.jpg',
        vss_stat: '12 → 107 → 230 Nazi Seats (1928–1932)',
        vss_html:
          'Faced with failing <strong>Weimar governments</strong> and <strong>6 million</strong> jobless, millions abandoned moderate parties for the Nazis and Communists.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> As four successive Weimar cabinets failed to reopen factories or restore lost savings, public trust in moderate democratic parties disintegrated. Middle-class shopkeepers, indebted farmers, and starving city workers concluded that parliamentary debating clubs cared nothing for ordinary suffering. Street fighting erupted weekly between Nazi SA stormtroopers and communist Red Front fighters, turning German towns into battlegrounds.',
          '<span class="para-ref">[5.2]</span> Election results tracked the unemployment graph almost line for line. Brüning gambled on snap elections in September 1930, and Nazi seats leapt from twelve to one hundred and seven. The Communists rose to seventy-seven seats. By July 1932, with six million jobless, anti-democratic Nazis and Communists held over half the Reichstag, paralysing Germany’s republic.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'A British Journalist Describes Berlin’s Homeless in Winter 1931',
        type: 'text',
        quote:
          'Along the canals and railway arches of Berlin, whole families huddle inside cardboard shacks built from packing crates. Respectable clerks in frayed collars queue silently beside factory hands for a single ladle of watery pea soup.',
        provenance:
          'Adapted from eyewitness dispatches by foreign correspondents in Berlin during the winter of 1931–32.',
        question_badge: 'Social Impact',
        question: 'What does Source A show about how the Great Depression affected different social classes in Germany?',
        model_answer:
          'Source A demonstrates that unemployment and homelessness struck both working-class factory hands and formerly respectable white-collar clerks, spreading fear and desperation across class boundaries.',
        context:
          'By 1932, roughly forty per cent of factory workers and half of all young men aged 16–30 were unemployed.',
        discussion_prompt:
          'Why did the sight of respectable white-collar clerks in soup queues terrify middle-class German voters?',
      },
      {
        letter: 'B',
        title: 'Unemployed SA Men at a Berlin Nazi Soup Kitchen (1932)',
        type: 'image',
        image: '/images/aqa_germany/l05_src_b_unemployed_sa_kitchen_1932.jpg',
        image_alt:
          'Archival 1932 photograph of uniformed Nazi SA stormtroopers seated at long wooden tables eating hot soup inside a Berlin party welfare shelter',
        caption:
          'Unemployed young men eating inside a Nazi SA soup kitchen and hostel in Berlin in 1932, showing how extremists exploited Depression poverty (Public Domain).',
        provenance: 'Archival Berlin photograph showing an NSDAP SA welfare kitchen, 1932.',
        question_badge: 'Political Exploitation',
        question: 'How does Source B help explain why unemployed young men joined Nazi organisations during the Depression?',
        model_answer:
          'Source B shows that the Nazi Party provided practical warmth, hot meals, uniforms, and comradeship in SA hostels when Weimar governments were slashing unemployment benefits.',
        context:
          'By 1932, SA membership had surged past 400,000 men, many recruited directly from unemployed youths and war veterans.',
        discussion_prompt:
          'Why did offering soup and a uniform win stronger loyalty than Weimar parliamentary speeches?',
      },
      {
        letter: 'C',
        title: 'Reichstag Laws vs Article 48 Presidential Decrees (1930–1932)',
        type: 'text',
        quote:
          '1930: 98 Reichstag laws passed, 5 Presidential decrees (Reichstag sat 94 days). 1931: 34 Reichstag laws passed, 44 Presidential decrees (42 days). 1932: 5 Reichstag laws passed, 66 Presidential decrees (13 days).',
        provenance:
          'Compiled from official Reichstag parliamentary sessional records (1930–1932).',
        question_badge: 'Statistical Evidence',
        question: 'What clear constitutional shift between 1930 and 1932 is proven by the data in Source C?',
        model_answer:
          'Source C proves that parliamentary law-making almost vanished between 1930 and 1932—dropping from 98 laws to just 5—while reliance on President Hindenburg’s Article 48 decrees jumped from 5 to 66.',
        context:
          'Historians call the 1930–33 cabinets of Brüning, Papen, and Schleicher "presidential governments" because they depended strictly on Hindenburg rather than Reichstag votes.',
        discussion_prompt:
          'Could Germany still be called a working democracy by the end of 1932?',
      },
      {
        letter: 'D',
        title: 'General Kurt von Schleicher Leaving the Dissolved Reichstag (Sept 1932)',
        type: 'image',
        image: '/images/aqa_germany/l05_src_d_schleicher_reichstag_1932.jpg',
        image_alt:
          'Archival September 1932 photograph of General Kurt von Schleicher in civilian dark coat and hat walking past guards outside the Berlin Reichstag after its dissolution',
        caption:
          'General Kurt von Schleicher leaving the Reichstag in September 1932 after yet another parliamentary deadlock forced fresh elections (Public Domain).',
        provenance: 'BnF Gallica press photograph taken outside the Reichstag, Berlin, September 1932.',
        question_badge: 'Elite Intrigue',
        question: 'What does General Schleicher’s prominence in Source D reveal about who really held power in Weimar by late 1932?',
        model_answer:
          'Source D reflects how unelected army generals and conservative insiders around President Hindenburg had replaced elected parliamentary leaders as the real powerbrokers behind dissolving the Reichstag.',
        context:
          'Schleicher convinced Hindenburg to sack both Brüning and Papen before becoming Germany’s final Weimar Chancellor himself for just 57 days.',
        discussion_prompt:
          'Why did repeatedly dissolving the Reichstag in 1930 and 1932 weaken moderate parties rather than strengthen them?',
      },
      {
        letter: 'E',
        title: 'An Unemployed Ruhr Miner Criticises Chancellor Brüning (1931)',
        type: 'text',
        quote:
          'Herr Brüning tells us we must tighten our belts to keep the mark safe. What belt is left to tighten when my dole money is cut again, my rent is unpaid, and the mines sit silent? If democracy means starvation, men will listen to anyone promising bread.',
        provenance:
          'Adapted from working-class testimonies collected in the Ruhr coal belt during Brüning’s 1931 emergency benefit cuts.',
        question_badge: 'Popular Anger',
        question: 'How does Source E explain why Chancellor Brüning became hated as the "Hunger Chancellor"?',
        model_answer:
          'Source E shows that Brüning’s policy of cutting unemployment benefits and raising taxes to prevent inflation left jobless families unable to pay rent or buy food, pushing desperate voters toward extremists promising bread.',
        context:
          'Brüning prioritised ending reparations and balancing the state budget rather than borrowing money to fund job-creation schemes.',
        discussion_prompt:
          'Why did fear of repeating the 1923 hyperinflation stop Brüning from printing or borrowing money to create jobs?',
      },
    ],
    vocab: [
      { term: 'Wall Street Crash', definition: 'The October 1929 collapse of the New York stock market that triggered US loan recalls and the global Great Depression.' },
      { term: 'Great Depression', definition: 'The severe worldwide economic slump of 1929–33 that devastated German trade, factories, and living standards.' },
      { term: 'US loan recalls', definition: 'Demands by panicked American banks after October 1929 for German businesses and cities to repay Dawes loans immediately.' },
      { term: 'Bank failures', definition: 'The collapse of major German financial institutions such as the Danat Bank in July 1931, wiping out deposits and credit.' },
      { term: 'Mass unemployment', definition: 'Joblessness soaring to six million Germans by early 1932—roughly one in three workers—accompanied by severe poverty.' },
      { term: 'Hunger Chancellor', definition: 'The bitter public nickname for Chancellor Heinrich Brüning (1930–32) after he raised taxes and cut unemployment benefits.' },
      { term: 'Presidential decree', definition: 'Emergency laws issued by President Hindenburg under Article 48 without requiring a majority vote in the Reichstag.' },
      { term: 'Political polarisation', definition: 'The rapid shift of desperate voters away from moderate centre parties toward anti-democratic extremes (Nazis and Communists).' },
    ],
    vocab_cloze_text:
      'The October 1929 [Wall Street Crash] triggered the global [Great Depression] as frantic [US loan recalls] battered German industry. Major [Bank failures] in 1931 deepened [Mass unemployment] to six million. Unable to pass laws, the hated [Hunger Chancellor] Brüning ruled by [Presidential decree] under Article 48, accelerating [Political polarisation] toward the Nazis and Communists.',
    do_now: [
      { stage: 1, question: 'Which new currency introduced by Gustav Stresemann in November 1923 ended hyperinflation?', answer: 'The Rentenmark', explanation: 'Tightly controlled and backed by German land and industry, the Rentenmark restored price stability.' },
      { stage: 2, question: 'Which 1924 agreement brought 800 million gold marks in US loans into Germany?', answer: 'The Dawes Plan', explanation: 'American credit revived German factories yet created dangerous dependence on Wall Street.' },
      { stage: 3, question: 'What did Germany voluntarily accept in the 1925 Locarno Pact?', answer: 'Its western borders with France and Belgium', explanation: 'Locarno built European trust and helped Germany join the League of Nations in 1926.' },
      { stage: 4, question: 'Which famous modernist German architecture and design school was founded by Walter Gropius?', answer: 'The Bauhaus', explanation: 'Bauhaus pioneered clean glass, steel, and concrete designs that thrilled modernists and angered traditionalists.' },
      { stage: 5, question: 'How many Reichstag seats did the Nazi Party hold in May 1928 before the Great Depression?', answer: 'Only 12 seats (2.6% of the vote)', explanation: 'During Stresemann’s calm years, extremists remained tiny fringes.' },
    ],
    quiz: [
      { stage: 1, q: 'In which month and year did the Wall Street Crash strike the United States?', options: ['October 1929', 'November 1923', 'January 1933', 'September 1926'], a: 'October 1929', explanation: 'The New York stock market crashed in late October 1929, weeks after Stresemann’s death.' },
      { stage: 1, q: 'Why did the Wall Street Crash damage Germany faster than almost any other European state?', options: ['German industry depended heavily on short-term American loans under the Dawes Plan', 'Germany had no factories left in 1929', 'Germany had already banned all foreign trade', 'Britain invaded the Ruhr in 1929'], a: 'German industry depended heavily on short-term American loans under the Dawes Plan', explanation: 'Panicked US banks recalled 90-day loans immediately, draining capital out of German firms.' },
      { stage: 1, q: 'By roughly how much did German industrial production fall between 1929 and 1932?', options: ['By more than forty per cent', 'By only two per cent', 'It doubled during the Depression', 'It stayed completely unchanged'], a: 'By more than forty per cent', explanation: 'Collapsing export orders and recalled credit shut factories across Germany.' },
      { stage: 1, q: 'What happened to international trade during the Great Depression?', options: ['Countries raised tariff walls, causing German export orders for steel and machinery to collapse', 'All countries removed tariffs permanently', 'America doubled its purchases of German goods', 'Reparations were cancelled in October 1929'], a: 'Countries raised tariff walls, causing German export orders for steel and machinery to collapse', explanation: 'Protectionist tariffs strangled Germany’s export-driven factories.' },
      { stage: 2, q: 'What major financial shock struck Germany in July 1931?', options: ['Major bank failures including the collapse of the giant Danat Bank', 'The launch of the Rentenmark', 'A second French occupation of the Ruhr', 'The signing of the Young Plan'], a: 'Major bank failures including the collapse of the giant Danat Bank', explanation: 'Bank runs wiped out credit and destroyed thousands of small businesses and savings.' },
      { stage: 2, q: 'How high did official German unemployment rise by early 1932?', options: ['Around 500,000', 'Around 1.5 million', 'Around 6 million (one in three workers)', 'Around 15 million'], a: 'Around 6 million (one in three workers)', explanation: 'Six million registered unemployed—plus millions more unregistered—created catastrophic misery.' },
      { stage: 2, q: 'How did mass unemployment affect housing for thousands of German families by 1932?', options: ['Evicted families faced widespread homelessness in parks and makeshift shantytowns', 'The government gave every jobless family a free house', 'Rents were abolished nationwide', 'Homelessness disappeared completely'], a: 'Evicted families faced widespread homelessness in parks and makeshift shantytowns', explanation: 'Unable to pay rent after benefits were cut, families crowded into shacks on city edges.' },
      { stage: 2, q: 'Why did the 1931 banking crisis hit middle-class German trust in Weimar especially hard?', options: ['Many middle-class savers lost their financial security for the second time in eight years after 1923', 'Middle-class citizens were barred from voting', 'Banks only existed in Bavaria', 'Only industrialists held bank accounts'], a: 'Many middle-class savers lost their financial security for the second time in eight years after 1923', explanation: 'Suffering ruin in both 1923 and 1931 convinced many middle-class voters democracy could not protect them.' },
      { stage: 3, q: 'Why did Chancellor Hermann Müller’s Grand Coalition collapse in March 1930?', options: ['Partners split bitterly over whether to raise employer contributions or cut unemployment benefits', 'Müller was arrested in the Munich Putsch', 'Hitler won an outright majority in March 1930', 'France ordered Müller to resign'], a: 'Partners split bitterly over whether to raise employer contributions or cut unemployment benefits', explanation: 'Müller’s resignation ended the last Weimar cabinet supported by a working Reichstag majority.' },
      { stage: 3, q: 'Why did Chancellor Heinrich Brüning avoid borrowing or printing money to create jobs in 1930–32?', options: ['He feared triggering a return of 1923 hyperinflation and wanted to balance the budget', 'He wanted unemployment to reach ten million', 'He planned to join the Communist Party', 'He lacked access to the Reichsbank'], a: 'He feared triggering a return of 1923 hyperinflation and wanted to balance the budget', explanation: 'Brüning’s deflationary cuts deepened the slump by reducing consumer spending.' },
      { stage: 3, q: 'What bitter nickname did angry German voters give Chancellor Heinrich Brüning?', options: ['The "Hunger Chancellor"', 'The "Iron Chancellor"', 'The "Kaiser’s Friend"', 'The "Rentenmark King"'], a: 'The "Hunger Chancellor"', explanation: 'Raising taxes while slashing unemployment pay made Brüning deeply unpopular across all classes.' },
      { stage: 3, q: 'Which political party did Chancellor Heinrich Brüning belong to?', options: ['The Catholic Centre Party', 'The Nazi Party', 'The German Communist Party', 'The Social Democratic Party'], a: 'The Catholic Centre Party', explanation: 'Brüning was a conservative Centre Party leader chosen directly by President Hindenburg.' },
      { stage: 4, q: 'How did the number of Article 48 presidential decrees change between 1930 and 1932?', options: ['It jumped from 5 decrees in 1930 to 66 decrees in 1932', 'It dropped from 66 down to zero', 'Article 48 was abolished in 1930', 'Only one decree was ever issued'], a: 'It jumped from 5 decrees in 1930 to 66 decrees in 1932', explanation: 'Heavy reliance on Article 48 replaced parliamentary debate with presidential decree rule.' },
      { stage: 4, q: 'On how few days did the German Reichstag actually meet during the whole of 1932?', options: ['Only 13 days', 'Over 250 days', 'Every single weekday', '120 days'], a: 'Only 13 days', explanation: 'By 1932, the elected parliament had been almost completely sidelined by Hindenburg’s decrees.' },
      { stage: 4, q: 'What nickname was given to Franz von Papen’s unelected aristocratic government in 1932?', options: ['The "Cabinet of Barons"', 'The "Weimar Coalition"', 'The "Workers’ Council"', 'The "People’s Front"'], a: 'The "Cabinet of Barons"', explanation: 'Papen’s aristocratic cabinet had almost no Reichstag support and depended solely on Hindenburg.' },
      { stage: 4, q: 'Who replaced Franz von Papen as Germany’s final Weimar Chancellor in December 1932?', options: ['General Kurt von Schleicher', 'Gustav Stresemann', 'Friedrich Ebert', 'Ernst Röhm'], a: 'General Kurt von Schleicher', explanation: 'Schleicher lasted just 57 days before failing to win a majority and resigning in January 1933.' },
      { stage: 5, q: 'How many Reichstag seats did the Nazi Party win in the snap election of September 1930?', options: ['107 seats (up from 12 in 1928)', '12 seats', '288 seats', 'Zero seats'], a: '107 seats (up from 12 in 1928)', explanation: 'Brüning’s gamble on snap elections backfired catastrophically, making the Nazis the second largest party.' },
      { stage: 5, q: 'Which two anti-democratic extremist parties together won over half the Reichstag in July 1932?', options: ['The Nazi Party (230 seats) and the German Communist Party KPD (89 seats)', 'The SPD and Centre Party', 'The Bauhaus and Navy League', 'The Freikorps and Locarno League'], a: 'The Nazi Party (230 seats) and the German Communist Party KPD (89 seats)', explanation: 'With anti-democratic extremes holding a majority, normal parliamentary coalitions became impossible.' },
      { stage: 5, q: 'How did the Great Depression affect street violence across German towns in 1930–32?', options: ['Regular bloody street clashes broke out between Nazi SA stormtroopers and Communist fighters', 'All political militias disbanded peacefully', 'Only peaceful marches took place', 'The British army patrolled Berlin streets'], a: 'Regular bloody street clashes broke out between Nazi SA stormtroopers and Communist fighters', explanation: 'Violent clashes created an atmosphere of chaos that made many voters crave strong order.' },
      { stage: 5, q: 'Why did the failure of Müller, Brüning, Papen, and Schleicher make Hitler’s rise much easier?', options: ['It convinced millions of voters and elites that Weimar democracy had already failed and could not govern', 'All four Chancellors joined the Nazi Party', 'They banned the KPD in 1929', 'They abolished the presidency in 1931'], a: 'It convinced millions of voters and elites that Weimar democracy had already failed and could not govern', explanation: 'Reliance on Article 48 and endless failed cabinets destroyed public belief in parliamentary democracy.' },
    ],
    exam_practice: {
      q4: {
        question: 'Describe two ways in which the Great Depression affected German people between 1929 and 1932. [4 marks]',
        feature1_model:
          'First, sudden US loan recalls and collapsing exports drove mass unemployment up to six million by early 1932—leaving roughly one in three German workers jobless and reliant on charity soup kitchens.',
        feature2_model:
          'Second, major bank failures such as the July 1931 Danat Bank collapse wiped out savings again while benefit cuts left evicted families facing severe homelessness in makeshift city shantytowns.',
      },
      q5: {
        question: 'In what ways was German politics affected by the Great Depression between 1929 and 1932? [8 marks]',
        tier_l1:
          'German politics got much worse because governments fell apart and people stopped voting for normal parties. The Nazis and Communists got lots more seats.',
        tier_l2:
          'First, the Great Depression destroyed working parliamentary government: Hermann Müller’s Grand Coalition split in March 1930 over unemployment benefits, forcing Brüning, Papen, and Schleicher to rely heavily on President Hindenburg’s Article 48 decrees (rising from 5 in 1930 to 66 in 1932). Second, desperation caused sharp political polarisation as voters abandoned moderate parties, boosting Nazi seats from 12 in 1928 to 107 in 1930 and 230 in July 1932 alongside 89 Communist seats.',
        tier_l4:
          '<p>The Great Depression transformed German politics structurally by replacing parliamentary government with authoritarian presidential rule. In March 1930, SPD Chancellor Hermann Müller’s Grand Coalition—the last cabinet with a working Reichstag majority—collapsed over how to fund soaring unemployment benefits. Thereafter, Chancellors Heinrich Brüning, Franz von Papen, and Kurt von Schleicher ruled without parliamentary backing through President Hindenburg’s Article 48 emergency decrees, which surged from 5 in 1930 to 66 in 1932 while the Reichstag sat on just 13 days.</p><p>Simultaneously, economic misery drove explosive political polarisation among voters. Angered by Brüning’s hated "Hunger Chancellor" tax hikes and benefit cuts, millions deserted moderate democratic parties for anti-democratic extremes promising decisive action. Nazi Reichstag seats leapt from just 12 in 1928 to 107 in 1930 and 230 in July 1932, while the Communist KPD rose to 89 seats—giving anti-democratic forces an absolute majority that paralysed parliament and brought constant street violence.</p>',
      },
      q6: {
        question: 'Which of the following was the more important reason why Weimar democracy lost public support between 1929 and 1932: • economic hardship and mass unemployment • the failure of Weimar governments and reliance on Article 48? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['economic hardship and mass unemployment', 'the failure of Weimar governments and reliance on Article 48'],
        tier_l1:
          'Economic hardship made six million people lose their jobs and become homeless. Weimar governments also failed by cutting benefits and using Article 48 instead of parliament.',
        tier_l2:
          'Economic hardship after the October 1929 Wall Street Crash and US loan recalls caused 1931 bank failures, six million unemployed by 1932, and widespread homelessness, devastating both working-class and middle-class lives. Meanwhile, the failure of Müller, Brüning, Papen, and Schleicher—shown by Brüning’s hated benefit cuts and Article 48 decrees jumping to 66 in 1932—convinced citizens that Weimar politicians were helpless.',
        tier_l4:
          '<p>Economic hardship and mass unemployment formed the primary shock that shattered German trust in Weimar democracy. Because Weimar’s 1924–29 recovery depended on short-term Dawes Plan credit, US loan recalls after the October 1929 Wall Street Crash cut industrial production by forty per cent, triggered the July 1931 Danat Bank collapse, and drove registered unemployment to six million by early 1932. Experiencing soup kitchens, eviction, and a second wipe-out of savings within a decade left millions desperate for radical alternatives.</p><p>The failure of successive Weimar governments and their growing reliance on Article 48 directly translated that economic suffering into political rejection of democracy. Müller’s Grand Coalition fractured in March 1930 over benefit cuts, after which Brüning alienated voters as the "Hunger Chancellor" by raising taxes and cutting dole payments to avoid inflation. As Brüning, Papen, and Schleicher bypassed the Reichstag via 66 Article 48 decrees in 1932, citizens saw a paralysed, unelected elite rather than accountable democracy.</p><p>Overall, economic hardship and mass unemployment was the more important root cause because Weimar democracy had functioned steadily during the 1924–29 recovery when Nazi votes sat at just 2.6 per cent. It was the sudden catastrophe of six million jobless that broke Müller’s coalition, forced Brüning onto Article 48, and drove desperate voters straight into the hands of extremists.</p>',
      },
    },
    four_corners: {
      prompt: 'What did the most damage to Weimar democracy between 1929 and 1932?',
      corners: [
        { label: 'US Loan Recalls', summary: 'Exposed how fragile Weimar’s "Golden Age" prosperity really was.' },
        { label: '6 Million Jobless', summary: 'Mass poverty and homelessness pushed voters toward extremes.' },
        { label: 'Brüning’s Cuts', summary: 'Tax hikes and dole cuts earned hatred as "Hunger Chancellor".' },
        { label: 'Article 48 Rule', summary: '66 decrees in 1932 taught Germans parliament no longer mattered.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 6 (KT 2.2): Appeal of Hitler, Propaganda, SA Violence & Fear of Communism
  // ==========================================================================
  {
    id: 'lesson_2_2',
    num: '06',
    ktNum: 2,
    prefix: 'KT 2.2',
    thematic_strand: 'Economic Crisis & Democratic Collapse',
    title: 'KT 2.2: Appeal of Hitler, Nazi Propaganda, SA Violence & Fear of Communism (1929–1932)',
    enquiry: 'Why did millions of Germans from different social groups vote for Adolf Hitler by 1932?',
    datesBadge: '1929–1932',
    topicLabel: 'Part 2 (KT2): Germany and the Depression, 1929–1934',
    specification_anchor:
      '2.2 The growth in support for the Nazi Party and Communism: appeal of Adolf Hitler and the Nazi Party: 25-Point Programme, propaganda under Goebbels, and role of the SA; why different social groups (middle classes, farmers, industrialists, unemployed workers) backed the Nazis; growth of the German Communist Party (KPD) and fear of Communism.',
    learning_objective:
      'Analyse Hitler’s personal appeal, the 25-Point Programme, Goebbels’s propaganda, and SA violence, explain why different social groups backed the Nazis, and assess how growth of the KPD and fear of Communism boosted Nazi support.',
    banner_image: '/images/aqa_germany/l06_banner_potsdam_hitler_rally_1932.jpg',
    banner_caption:
      'Adolf Hitler and Nazi officials walking past massed ranks of supporters during a staged rally in October 1932 (Public Domain).',
    bridges: ['Hitler’s Appeal', 'Goebbels Media', 'SA Force', 'Social Groups', 'Fear of KPD'],
    stages: [
      {
        stage: 1,
        date: '1920–1932',
        title: 'Appeal of Adolf Hitler & the 25-Point Programme',
        tag: '🎙️ HITLER & 25-POINT PROGRAMME',
        actor: 'Adolf Hitler & NSDAP Strategists',
        trigger: 'Charismatic Oratory & Flexible Promises, tailoring Hitler’s message to every crisis.',
        desc: 'appeal of Adolf Hitler • Nazi Party • 25-Point Programme • "Work and Bread"',
        connective:
          'Presented Hitler as a strong, decisive saviour standing above squabbling Weimar politicians.',
        question: 'What made Adolf Hitler and the 25-Point Programme appealing to angry voters?',
        level_4:
          'The appeal of Adolf Hitler rested on passionate speeches promising strong leadership and simple scapegoats, backed by the 25-Point Programme’s vows to scrap Versailles, destroy communism, and deliver "Work and Bread".',
        image: '/images/aqa_germany/l06_b1_25_point_programme_1920.jpg',
        image_alt:
          'Original 1920 printed Munich leaflet listing the 25-Point Programme of the National Socialist German Workers’ Party in bold Gothic German print',
        caption:
          'Printed leaflet of the Nazi Party’s 1920 25-Point Programme, blending fierce nationalism, antisemitism, and promises of welfare and jobs (Public Domain).',
        vss_stat: '25-Point Programme • 1932 "Hitler Over Germany"',
        vss_html:
          'The <strong>appeal of Adolf Hitler</strong> and the <strong>Nazi Party</strong> combined fiery speeches with the <strong>25-Point Programme</strong> promising jobs and tearing up Versailles.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Amidst the misery of the Great Depression, the personal <strong>appeal of Adolf Hitler</strong> became the <strong>Nazi Party</strong>’s sharpest weapon. Unlike stiff Berlin ministers, Hitler spoke with fierce emotion as an ordinary First World War veteran. He offered simple scapegoats—Versailles, Weimar politicians, communists, and Jews—while promising national revival.',
          '<span class="para-ref">[1.2]</span> The party’s 1920 <strong>25-Point Programme</strong> blended nationalism with social pledges. It vowed to scrap Versailles, rebuild the army, deny Jews citizenship, aid shopkeepers, and guarantee pensions. Whenever specific points worried wealthy donors, such as seizing land without pay, Hitler softened them in 1928. His flexible message promised "Work and Bread" to almost everyone.',
        ],
      },
      {
        stage: 2,
        date: '1929–1932',
        title: 'Modern Propaganda Under Joseph Goebbels',
        tag: '📢 GOEBBELS’S PROPAGANDA MACHINE',
        actor: 'Joseph Goebbels & Regional Gauleiters',
        trigger: '"Hitler Over Germany" Aeroplane Tour, reaching millions via posters, film, and radio.',
        desc: 'propaganda under Goebbels • posters and rallies • "Hitler Over Germany" • targeted slogans',
        connective:
          'Tailored contrasting messages to different audiences while projecting modern energy and inevitability.',
        question: 'How did Joseph Goebbels modernise Nazi propaganda after 1929?',
        level_4:
          'Propaganda under Goebbels used striking posters, gramophone records, loudspeakers, films, and the 1932 "Hitler Over Germany" aeroplane tour to tailor simple, repetitive slogans to every region and social class.',
        image: '/images/aqa_germany/l06_b2_hitler_goebbels_lustgarten_1932.jpg',
        image_alt:
          'Archival 1932 photograph of Adolf Hitler speaking dramatically into radio microphones at a mass outdoor rally in Berlin beside propaganda chief Joseph Goebbels',
        caption:
          'Adolf Hitler speaking through amplified microphones beside propaganda chief Joseph Goebbels during the 1932 election campaign (Public Domain).',
        vss_stat: '50 Cities in 15 Days • 13.7m Votes (July 1932)',
        vss_html:
          'Modern <strong>propaganda under Goebbels</strong> used posters, loudspeakers, cinema, and chartered aeroplanes ("Hitler Over Germany") to tailor slogans to every voter.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Turning Hitler’s message into millions of ballots was the work of <strong>propaganda under Goebbels</strong>. Appointed Nazi propaganda chief in 1929, Joseph Goebbels knew desperate voters ignored dense manifestos and followed bold symbols. His local branches flooded towns with dramatic swastika posters, cheap newspapers, loudspeakers, and cinema newsreels.',
          '<span class="para-ref">[2.2]</span> Goebbels kept Nazi promises vague so each audience heard what it wanted. Workers heard promises of jobs, towns heard family values, and villages heard farm debt relief. During the 1932 presidential race, Goebbels chartered a plane for the "Hitler Over Germany" tour. Flying Hitler to fifty cities in fifteen days projected unstoppable modern energy.',
        ],
      },
      {
        stage: 3,
        date: '1930–1932',
        title: 'The Role of the SA (Stormtroopers)',
        tag: '🥾 SA DISCIPLINE & VIOLENCE',
        actor: 'Ernst Röhm & 400,000 Brownshirt SA Stormtroopers',
        trigger: '400,000 Uniformed SA Men, projecting disciplined order while beating up rivals.',
        desc: 'role of the SA • Ernst Röhm • intimidating opponents • projecting order',
        connective:
          'Frightened political opponents off the streets while impressing anxious middle-class voters seeking order.',
        question: 'How did the SA help the Nazis win support and silence rivals?',
        level_4:
          'Growing to 400,000 uniformed brownshirts by 1932, the SA impressed anxious conservatives with disciplined parades and soup kitchens while violently disrupting Communist and SPD rallies and intimidating voters.',
        image: '/images/aqa_germany/l06_b3_sa_parade_berlin_1932.jpg',
        image_alt:
          'Archival 1932 photograph of long columns of uniformed Nazi SA stormtroopers marching in tight rows down a street in Berlin-Spandau past watching crowds',
        caption:
          'Uniformed SA stormtroopers marching in disciplined columns through Berlin-Spandau in 1932, projecting strength while intimidating political rivals (Public Domain).',
        vss_stat: '400,000 SA Members (1932) • Street Intimidation',
        vss_html:
          'The <strong>role of the SA</strong> combined disciplined uniformed marches that impressed conservatives with brutal street violence against Communist and socialist rivals.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Equally vital to the Nazi surge was the double-edged <strong>role of the SA</strong>, or Stormtroopers, led by Ernst Röhm. By 1932, four hundred thousand brownshirts filled its ranks. Recruiting unemployed youths and veterans, the SA gave out free uniforms, hostel beds, and soup. Marching in crisp formations with brass bands, the SA projected strength and order.',
          '<span class="para-ref">[3.2]</span> At the same time, SA stormtroopers waged ruthless street terror against political enemies. Armed with truncheons and knuckledusters, they smashed Communist and SPD meetings, ripped down posters, and beat voters. In July 1932 alone, street clashes killed nearly one hundred Germans. Yet many middle-class voters still praised the SA for fighting communist gangs.',
        ],
      },
      {
        stage: 4,
        date: '1930–1932',
        title: 'Why Different Social Groups Backed the Nazis',
        tag: '👥 CROSS-CLASS NAZI COALITION',
        actor: 'Middle Classes, Farmers, Industrialists & Unemployed Workers',
        trigger: 'Broad Catch-All Appeal, drawing votes across regions, ages, and classes.',
        desc: 'social groups • middle classes • farmers • industrialists • unemployed workers',
        connective:
          'Drew support across middle classes, farmers, industrialists, and unemployed workers to build a broad Nazi coalition.',
        question: 'Why did different social groups back the Nazis by 1932?',
        level_4:
          'Middle classes sought protection for savings and traditional values, indebted farmers wanted debt relief and food tariffs, wealthy industrialists feared communism and trade unions, and some unemployed workers trusted promises of "Work and Bread".',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Voter Coalition Breakdown',
          title: 'Who Voted Nazi in 1930–1932 — and Why?',
          default_index: 0,
          caption: 'Step through the four key social groups to see what drew each group toward Adolf Hitler’s Nazi Party.',
          steps: [
            {
              tab_label: '1. Middle Classes',
              date: 'Strongest Base',
              badge: 'Shopkeepers & Clerks',
              color: '#b45309',
              title: 'The Middle Classes (Mittelstand)',
              prose:
                'Hit twice by 1923 hyperinflation and 1931 bank failures, small shopkeepers, clerks, and white-collar staff backed Hitler to protect savings, curb big department stores, and restore traditional moral order.',
            },
            {
              tab_label: '2. Farmers',
              date: 'Rural North & East',
              badge: 'Protestant Heartland',
              color: '#059669',
              title: 'Indebted Protestant Farmers',
              prose:
                'Battered by falling crop prices since 1927 and bank foreclosures, Protestant farmers backed Hitler’s "Blood and Soil" praise of rural life, promise of higher food prices, and pledge to cancel farm debts.',
            },
            {
              tab_label: '3. Industrialists',
              date: 'Party Funding',
              badge: 'Business Elites',
              color: '#0284c7',
              title: 'Wealthy Industrialists (Thyssen, Krupp Circle)',
              prose:
                'Steel and coal tycoons feared a Communist takeover and powerful trade unions; financing the Nazis promised crushed unions, lower wages, and future rearmament contracts.',
            },
            {
              tab_label: '4. Unemployed',
              date: 'Mixed Support',
              badge: '"Work and Bread"',
              color: '#dc2626',
              title: 'Unemployed Workers & Youth',
              prose:
                'While most organised union workers stayed loyal to the SPD or switched to the KPD, millions of non-unionised, rural, and young unemployed workers responded to Nazi "Work and Bread" slogans and SA hostels.',
            },
          ],
        },
        vss_img: '/images/aqa_germany/l06_src_c_nazi_election_poster_1932.jpg',
        vss_stat: '37.3% Vote (July 1932) • Cross-Class Reach',
        vss_html:
          'Diverse <strong>social groups</strong>—<strong>middle classes</strong>, <strong>farmers</strong>, <strong>industrialists</strong>, and some <strong>unemployed workers</strong>—<strong>backed</strong> the Nazis for distinct reasons.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Unlike rivals tied to one class or church, different <strong>social groups</strong> <strong>backed</strong> the Nazis by 1932. Their core support came from Protestant <strong>middle classes</strong>—shopkeepers, teachers, and clerks fearing poverty and hating Berlin cabaret. Indebted northern <strong>farmers</strong> also swung heavily to Hitler. He praised rural life as "Blood and Soil" and promised tariffs to raise crop prices.',
          '<span class="para-ref">[4.2]</span> Wealthy <strong>industrialists</strong> such as Fritz Thyssen donated funds because Hitler promised to crush unions and protect private factories. Most unionised urban workers stayed loyal to the SPD or KPD. Still, many non-unionised and young <strong>unemployed workers</strong> trusted Nazi pledges of "Work and Bread". Only devout Catholics and committed Marxists resisted the Nazi tide effectively.',
        ],
      },
      {
        stage: 5,
        date: '1929–1932',
        title: 'Growth of the KPD & Fear of Communism',
        tag: '☭ THE KPD & FEAR OF COMMUNISM',
        actor: 'Ernst Thälmann, KPD, SPD & Conservative Property Owners',
        trigger: '5.9 Million KPD Votes (Nov 1932), terrifying conservative elites into backing Hitler.',
        desc: 'German Communist Party (KPD) • fear of Communism • SPD–KPD split • anti-Bolshevik appeal',
        connective:
          'Split left-wing opposition in half while driving fearful middle-class and wealthy Germans straight toward Hitler.',
        question: 'How did the growth of the KPD and fear of Communism help the Nazis?',
        level_4:
          'As the German Communist Party (KPD) surged to 100 seats by November 1932, intense fear of Communism drove property owners and business elites to Hitler while bitter KPD hostility to the SPD blocked a united left.',
        image: '/images/aqa_germany/l06_b5_kpd_liebknecht_haus_march.jpg',
        image_alt:
          'Archival 1932 photograph of uniformed Nazi SA stormtroopers marching under Berlin police escort past Karl-Liebknecht-Haus, the headquarters of the German Communist Party (KPD)',
        caption:
          'SA stormtroopers marching past Berlin’s Karl-Liebknecht-Haus, headquarters of the German Communist Party (KPD), highlighting bitter left–right street tension (Public Domain).',
        vss_stat: '100 KPD Seats (Nov 1932) • Divided Left',
        vss_html:
          'The surge of the <strong>German Communist Party (KPD)</strong> to 100 seats intensified <strong>fear of Communism</strong> among elites and prevented a united SPD–KPD alliance.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> The Nazis were not the only extremist party growing during the Depression. Led by Ernst Thälmann, the <strong>German Communist Party</strong> (<strong>KPD</strong>) drew millions of bitter jobless factory workers and miners. KPD seats climbed from fifty-four in 1928 to eighty-nine in July 1932 and one hundred by November. Calling for revolution, the KPD vowed to seize private land and factories.',
          '<span class="para-ref">[5.2]</span> This surging red tide created deep <strong>fear of Communism</strong> across middle-class homes, farms, churches, and boardrooms—all recalling Russia’s violent 1917 revolution. Hitler exploited this panic brilliantly, posing as Germany’s sole shield against Bolshevism. Ordered by Moscow to call moderate SPD socialists "social fascists", the KPD refused to unite with the SPD, fatally splitting democratic resistance.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Nazi Election Poster: "Our Last Hope: Hitler" (1932)',
        type: 'image',
        image: '/images/aqa_germany/l06_src_a_nazi_poster_our_last_hope_1932.jpg',
        image_alt:
          'Original 1932 Nazi election campaign poster by Hans Schweitzer showing gaunt, exhausted unemployed German men and women staring despairingly beneath bold text Unsere letzte Hoffnung: Hitler',
        caption:
          '1932 Nazi election poster "Unsere letzte Hoffnung: Hitler" ("Our Last Hope: Hitler"), targeting exhausted unemployed families with an emotional rescue appeal (Public Domain).',
        provenance: 'NSDAP Reich Propaganda Office election poster designed by Hans Schweitzer (Mjölnir), 1932.',
        question_badge: 'Propaganda Analysis',
        question: 'What visual techniques does Goebbels’s team use in Source A to win over unemployed voters in 1932?',
        model_answer:
          'Source A depicts hollow-cheeked, exhausted ordinary men and women staring hopelessly forward, then offers Hitler’s name alone in stark bold lettering as their single simple lifeline—avoiding complex policies.',
        context:
          'Goebbels deliberately kept posters like Source A short and emotional so passers-by grasped the message in two seconds.',
        discussion_prompt:
          'Why does Source A say nothing at all about the Nazis’ racial ideology or foreign wars?',
      },
      {
        letter: 'B',
        title: 'A North German Farmer Explains His Vote for Hitler (1932)',
        type: 'text',
        quote:
          'Three years of falling milk and rye prices have pushed my family farm to the edge of auction. The Berlin politicians only care for city bankers, and the Communists want to steal our land. Hitler promises to protect German farmers and cancel unfair debts.',
        provenance:
          'Adapted from rural voter accounts recorded in Schleswig-Holstein during the July 1932 election campaign.',
        question_badge: 'Social Group Motive',
        question: 'According to Source B, what twin pressures pushed northern German farmers toward the Nazi Party?',
        model_answer:
          'Source B shows farmers were pushed both by economic desperation—falling crop prices and looming farm auctions—and by sharp fear that Communists would confiscate their private land.',
        context:
          'In rural Protestant Schleswig-Holstein, the Nazi Party won over fifty-one per cent of the vote in July 1932—its highest regional score anywhere in Germany.',
        discussion_prompt:
          'Why did Catholic farmers in southern Bavaria resist Nazi propaganda much more strongly than Protestant farmers in the north?',
      },
      {
        letter: 'C',
        title: 'Nazi Election Poster: "Work, Freedom and Bread!" (1932)',
        type: 'image',
        image: '/images/aqa_germany/l06_src_c_nazi_election_poster_1932.jpg',
        image_alt:
          '1932 Prussian Nazi election poster depicting a muscular hand smashing a Marxist banner beneath the slogan Arbeit, Freiheit und Brot (Work, Freedom and Bread)',
        caption:
          '1932 Nazi election poster in Prussia promising "Work, Freedom and Bread" while attacking Marxist parties (Public Domain).',
        provenance: 'NSDAP campaign poster issued during the 1932 Prussian and Reichstag elections.',
        question_badge: 'Slogan & Audience',
        question: 'How does Source C combine positive economic promises with anti-Communist fear to attract broad support?',
        model_answer:
          'Source C pairs the universal survival slogan "Work, Freedom and Bread" with aggressive anti-Marxist imagery, appealing simultaneously to jobless workers seeking employment and conservatives fearing Communism.',
        context:
          'During 1932, the Nazis ran four separate nationwide election campaigns, exhausting rivals financially while saturating streets with posters.',
        discussion_prompt:
          'How did wealthy industrialists’ donations make Goebbels’s constant 1932 poster campaigns possible?',
      },
      {
        letter: 'D',
        title: 'A Communist Worker’s Leaflet Attacking the SPD (1932)',
        type: 'text',
        quote:
          'Workers! Do not trust the Social Democrats—those "social fascists" who backed Brüning’s cuts and sent Freikorps against us in 1919! Only a Communist workers’ state can sweep away capitalism and fascism together.',
        provenance:
          'Adapted from German Communist Party (KPD) election leaflets distributed in Berlin industrial districts in 1932.',
        question_badge: 'Opposition Weakness',
        question: 'What fatal weakness in anti-Nazi opposition is exposed by Source D?',
        model_answer:
          'Source D exposes the bitter hatred between the KPD and SPD; because the Communists called the SPD "social fascists" and recalled 1919 bloodshed, the two left-wing parties refused to unite even though together they rivalled the Nazis.',
        context:
          'In November 1932, the SPD (121 seats) and KPD (100 seats) held 221 combined seats—more than the Nazis’ 196—yet never formed a joint anti-Nazi front.',
        discussion_prompt:
          'Could a united SPD–KPD front have stopped Adolf Hitler from becoming Chancellor in 1932–33?',
      },
      {
        letter: 'E',
        title: 'A Berlin Shopkeeper Recalls Seeing an SA Parade (1932)',
        type: 'text',
        quote:
          'Last Sunday a Communist gang smashed windows down our street while police stood outnumbered. This morning three hundred brownshirts marched past in crisp rows, boots striking in unison. Whatever their rough ways, they looked like men who could restore order.',
        provenance:
          'Adapted from middle-class Berlin diary observations recorded during the street clashes of summer 1932.',
        question_badge: 'Middle-Class Perception',
        question: 'Why did middle-class observers like the author of Source E tolerate or even welcome SA street presence?',
        model_answer:
          'Terrified of Communist unrest and perceiving Weimar police as weak, anxious middle-class shopkeepers interpreted disciplined uniformed SA marches as a reassuring symbol of order rather than a threat to democracy.',
        context:
          'In June 1932, Chancellor Franz von Papen lifted Brüning’s short-lived ban on the SA, unleashing weeks of violent street battles.',
        discussion_prompt:
          'Why did the same SA men appear like "defenders of order" to a shopkeeper yet like "brutal thugs" to a trade unionist?',
      },
    ],
    vocab: [
      { term: '25-Point Programme', definition: 'The Nazi Party’s 1920 manifesto combining extreme nationalism, scrapping Versailles, antisemitism, and promises of welfare and jobs.' },
      { term: 'Joseph Goebbels', definition: 'The Nazi propaganda chief from 1929 who pioneered modern poster, film, radio, and aeroplane campaigns.' },
      { term: 'SA (Sturmabteilung)', definition: 'The Nazi Party’s brown-shirted paramilitary force, reaching 400,000 men by 1932, which staged rallies and attacked opponents.' },
      { term: 'Mittelstand', definition: 'Germany’s traditional lower-middle class of small shopkeepers, artisans, and clerks who formed the core of Nazi voters.' },
      { term: 'Industrialists', definition: 'Wealthy factory, steel, and coal owners such as Fritz Thyssen who funded the Nazis to block Communism and crush unions.' },
      { term: 'German Communist Party', definition: 'The revolutionary Marxist KPD led by Ernst Thälmann, rising to 100 Reichstag seats by November 1932.' },
      { term: 'Fear of Communism', definition: 'Deep middle-class, rural, and business terror of a Russian-style revolution seizing private property and churches.' },
      { term: 'Hitler Over Germany', definition: 'Goebbels’s pioneering 1932 election tour flying Adolf Hitler by aeroplane to fifty cities in fifteen days.' },
    ],
    vocab_cloze_text:
      'Blending nationalism with jobs in the [25-Point Programme], [Joseph Goebbels] ran modern campaigns including the [Hitler Over Germany] aeroplane tour, while the brown-shirted [SA (Sturmabteilung)] projected order and beat rivals. Battered [Mittelstand] shopkeepers and wealthy [Industrialists] backed Hitler as the rising [German Communist Party] sparked deep [Fear of Communism] across Germany.',
    do_now: [
      { stage: 1, question: 'Why did the October 1929 Wall Street Crash hit Germany’s economy almost immediately?', answer: 'US banks recalled short-term Dawes Plan loans within 90 days', explanation: 'German factories and councils lost vital American credit overnight.' },
      { stage: 2, question: 'Approximately how many Germans were registered unemployed by early 1932?', answer: 'Six million (around one in three workers)', explanation: 'Mass unemployment caused severe poverty, breadlines, and homelessness.' },
      { stage: 3, question: 'Why did Chancellor Hermann Müller’s Grand Coalition resign in March 1930?', answer: 'Coalition parties split over cutting or funding unemployment benefits', explanation: 'Müller’s resignation ended the last Weimar government backed by a Reichstag majority.' },
      { stage: 4, question: 'Which Chancellor became known as the "Hunger Chancellor" for raising taxes and cutting benefits?', answer: 'Heinrich Brüning', explanation: 'Brüning cut spending via Article 48 decrees to avoid hyperinflation, deepening hardship.' },
      { stage: 5, question: 'How many emergency decrees did President Hindenburg issue under Article 48 in 1932?', answer: '66 decrees (while the Reichstag passed only 5 laws)', explanation: 'By 1932, presidential decree rule had sidelined Germany’s parliament.' },
    ],
    quiz: [
      { stage: 1, q: 'How did Adolf Hitler present himself in Depression-era speeches to stand out from Weimar ministers?', options: ['As a passionate ordinary war veteran offering strong decisive leadership above squabbling parties', 'As a loyal supporter of the Treaty of Versailles', 'As a retired Prussian aristocrat defending the Kaiser', 'As a cautious banker backing Brüning’s cuts'], a: 'As a passionate ordinary war veteran offering strong decisive leadership above squabbling parties', explanation: 'Hitler’s emotional oratory contrasted sharply with stiff, cautious Weimar politicians.' },
      { stage: 1, q: 'Which famous 1920 document set out the Nazi Party’s core nationalist and social demands?', options: ['The 25-Point Programme', 'The Locarno Pact', 'The Weimar Constitution', 'The Dawes Plan'], a: 'The 25-Point Programme', explanation: 'The 25-Point Programme vowed to scrap Versailles, bar Jews from citizenship, and provide jobs and pensions.' },
      { stage: 1, q: 'Why did Hitler quietly soften socialist points in the 25-Point Programme around 1928?', options: ['To reassure wealthy industrialists and landowners that he would protect private property', 'To merge with the Communist Party', 'Because Stresemann ordered him to', 'To join the League of Nations'], a: 'To reassure wealthy industrialists and landowners that he would protect private property', explanation: 'Clarifying that land confiscation targeted only Jewish speculators unlocked conservative and business donations.' },
      { stage: 1, q: 'What simple three-word survival slogan did Nazi campaigns repeat across Depression-hit Germany?', options: ['"Work and Bread"', '"Peace at Locarno"', '"Votes for Junkers"', '"Back to 1871"'], a: '"Work and Bread"', explanation: 'Short slogans like "Work and Bread" resonated instantly with hungry, anxious voters.' },
      { stage: 2, q: 'Who directed the Nazi Party’s modern propaganda machine from 1929 onwards?', options: ['Joseph Goebbels', 'Heinrich Himmler', 'Hjalmar Schacht', 'Ernst Thälmann'], a: 'Joseph Goebbels', explanation: 'Goebbels mastered posters, loudspeakers, cinema, newspapers, and visual choreography.' },
      { stage: 2, q: 'What made the 1932 "Hitler Over Germany" campaign innovative in European politics?', options: ['Goebbels chartered an aeroplane to fly Hitler to fifty German cities in fifteen days', 'Hitler broadcast live on television', 'The Nazis distributed free cars to every voter', 'Hitler spoke exclusively inside the Reichstag'], a: 'Goebbels chartered an aeroplane to fly Hitler to fifty German cities in fifteen days', explanation: 'Flying from rally to rally projected modern speed, dynamism, and unstoppable momentum.' },
      { stage: 2, q: 'Why did Goebbels keep Nazi propaganda slogans deliberately broad and flexible?', options: ['So different classes and regions could hear tailored promises without noticing contradictions', 'Because the Nazis had no printing presses', 'Because radio was illegal before 1933', 'To follow Brüning’s instructions'], a: 'So different classes and regions could hear tailored promises without noticing contradictions', explanation: 'Vague promises of renewal allowed industrialists, farmers, and workers to project their own hopes onto Hitler.' },
      { stage: 2, q: 'How many millions of German voters backed the Nazi Party at its free-election peak in July 1932?', options: ['Around 13.7 million voters (37.3%)', 'Under one million voters', 'Over thirty million voters', 'Exactly five million voters'], a: 'Around 13.7 million voters (37.3%)', explanation: 'With 13.7 million votes and 230 seats, the NSDAP became Germany’s largest party.' },
      { stage: 3, q: 'Roughly how large had the brown-shirted SA grown by 1932?', options: ['Around 400,000 members', 'Around 5,000 members', 'Around 20,000 members', 'Over five million members'], a: 'Around 400,000 members', explanation: 'Unemployed young men poured into the SA for free uniforms, hot meals, and purpose.' },
      { stage: 3, q: 'Who led the Nazi SA stormtroopers during the early 1930s?', options: ['Ernst Röhm', 'Franz von Papen', 'August Bebel', 'Gustav Stresemann'], a: 'Ernst Röhm', explanation: 'Former army captain Ernst Röhm built the SA into a massive street-fighting army.' },
      { stage: 3, q: 'How did the SA help attract anxious middle-class voters despite its brutal street violence?', options: ['Disciplined uniformed marches made the Nazis look strong enough to crush Communist chaos', 'The SA defended Communist meetings', 'The SA disbanded voluntarily in 1931', 'The SA wore democratic Weimar sashes'], a: 'Disciplined uniformed marches made the Nazis look strong enough to crush Communist chaos', explanation: 'To fearful conservatives, uniformed SA parades projected order amidst street turmoil.' },
      { stage: 3, q: 'What violent role did the SA play during the 1932 election campaigns?', options: ['Breaking up Communist and SPD rallies, tearing down posters, and intimidating opponents', 'Protecting Reichstag deputies peacefully', 'Enforcing League of Nations treaties', 'Collecting reparations for France'], a: 'Breaking up Communist and SPD rallies, tearing down posters, and intimidating opponents', explanation: 'Brutal SA attacks disrupted rival campaigns and killed dozens of political opponents.' },
      { stage: 4, q: 'Which social group formed the single strongest electoral core of Nazi voters by 1932?', options: ['Protestant middle classes (shopkeepers, clerks, teachers) and northern farmers', 'Devout Catholic Centre Party voters', 'Organised socialist steelworkers in Berlin', 'Jewish business owners'], a: 'Protestant middle classes (shopkeepers, clerks, teachers) and northern farmers', explanation: 'Protestant Mittelstand and rural farmers swung dramatically toward Hitler in 1930–32.' },
      { stage: 4, q: 'Why did wealthy industrialists like Fritz Thyssen give financial backing to the Nazi Party?', options: ['They feared a Communist revolution and wanted Hitler to smash powerful trade unions', 'Hitler promised to nationalise all steel mills', 'They wanted Germany to pay higher reparations', 'They backed the SPD’s welfare state'], a: 'They feared a Communist revolution and wanted Hitler to smash powerful trade unions', explanation: 'Business donors saw the Nazis as a useful bulwark against Marxism and union wage demands.' },
      { stage: 4, q: 'Why did German farmers support the Nazis strongly in rural Protestant areas?', options: ['Falling crop prices since 1927 left farms indebted, and Nazis promised debt relief and tariffs', 'Hitler promised to ban tractors', 'The Nazis vowed to collectivise all farms', 'Farmers wanted cheaper foreign food imports'], a: 'Falling crop prices since 1927 left farms indebted, and Nazis promised debt relief and tariffs', explanation: 'Nazi "Blood and Soil" propaganda flattered rural traditions and promised higher food prices.' },
      { stage: 4, q: 'Which two groups of German voters resisted Nazi electoral appeals most strongly in 1932?', options: ['Committed Catholic voters (Centre Party) and organised working-class SPD/KPD voters', 'Protestant farmers in Schleswig-Holstein', 'Unemployed former army officers', 'Wealthy nationalist newspaper owners'], a: 'Committed Catholic voters (Centre Party) and organised working-class SPD/KPD voters', explanation: 'Strong Catholic church ties and socialist union loyalties kept Nazi votes far lower in those communities.' },
      { stage: 5, q: 'Who led the German Communist Party (KPD) during the Great Depression?', options: ['Ernst Thälmann', 'Friedrich Ebert', 'Wolfgang Kapp', 'Walter Gropius'], a: 'Ernst Thälmann', explanation: 'Thälmann led the KPD to 100 Reichstag seats by November 1932 before the Nazis arrested him in 1933.' },
      { stage: 5, q: 'How many Reichstag seats did the KPD win in November 1932?', options: ['100 seats (nearly six million votes)', '12 seats', '230 seats', 'Zero seats'], a: '100 seats (nearly six million votes)', explanation: 'Rising KPD strength alarmed conservative property owners and industrialists across Germany.' },
      { stage: 5, q: 'Why did the growth of the KPD indirectly boost support for Adolf Hitler?', options: ['Fear of a Russian-style Communist takeover drove property owners, farmers, and bosses to Hitler', 'The KPD told its members to vote Nazi', 'The KPD joined Hitler’s coalition cabinet', 'Communists funded Goebbels’s aeroplane tour'], a: 'Fear of a Russian-style Communist takeover drove property owners, farmers, and bosses to Hitler', explanation: 'Anti-Communism united diverse conservative groups behind Hitler as a perceived protector.' },
      { stage: 5, q: 'Why did the SPD and KPD fail to unite to stop the Nazis in 1932 despite holding 221 combined seats?', options: ['Ordered by Moscow, the KPD branded the SPD "social fascists" and remembered the 1919 Spartacist bloodshed', 'Both parties had already been banned in 1930', 'The SPD supported Adolf Hitler for Chancellor', 'Neither party sat in the Reichstag'], a: 'Ordered by Moscow, the KPD branded the SPD "social fascists" and remembered the 1919 Spartacist bloodshed', explanation: 'Bitter mutual distrust left the German left fatally divided against fascism.' },
    ],
    exam_practice: {
      interpretations: {
        topic: 'why the Nazi Party won millions of votes between 1929 and 1932',
        interp_a: {
          author: 'Former Nazi Propaganda Official (1936)',
          provenance: 'Adapted from a 1936 Nazi Party celebratory booklet recounting the 1930–32 election campaigns.',
          text: 'Our triumph in 1932 came from the unmatched genius of Adolf Hitler’s voice and Dr Goebbels’s modern propaganda. Flying across Germany by aeroplane, Hitler spoke straight to the heart of every German, uniting workers, farmers, and businessmen behind our 25-Point Programme.',
        },
        interp_b: {
          author: 'Modern Economic Historian (2019)',
          provenance: 'Adapted from an academic study of Weimar voting patterns published in 2019.',
          text: 'Nazi propaganda alone could not have won power—in 1928, using the same leader and programme, the Nazis won only 2.6 per cent of votes. It was the catastrophe of six million unemployed after 1929, combined with middle-class terror of the growing Communist KPD, that drove desperate protest voters into Hitler’s arms.',
        },
      },
      q1: {
        question: 'How does Interpretation B differ from Interpretation A about why Nazi support grew between 1929 and 1932? Explain your answer based on what it says in Interpretations A and B. [4 marks]',
        tier_l1:
          'Interpretation A says Hitler’s speeches and Goebbels’s propaganda won votes. Interpretation B says unemployment and fear of Communism were the real reasons.',
        tier_l2:
          'Interpretation A attributes Nazi electoral success strictly to "the unmatched genius of Adolf Hitler’s voice and Dr Goebbels’s modern propaganda", claiming Hitler united every class behind the 25-Point Programme. By contrast, Interpretation B argues that "propaganda alone could not have won power", insisting that six million unemployed after 1929 and middle-class fear of the Communist KPD drove desperate protest votes.',
        tier_l4:
          '<p>Interpretation A explains Nazi growth as an active triumph of leadership and media skill, praising Hitler’s speeches, Goebbels’s aeroplane campaigns, and the unifying pull of the 25-Point Programme. By contrast, Interpretation B rejects propaganda as the primary cause—pointing out the same leader won only 2.6 per cent in 1928—and instead argues that Great Depression unemployment of six million and terror of the surging Communist KPD pushed desperate protest voters to Hitler.</p>',
      },
      q2: {
        question: 'Why might the authors of Interpretations A and B have a different interpretation about why Nazi support grew between 1929 and 1932? Explain your answer using Interpretations A and B and your contextual knowledge. [4 marks]',
        tier_l1:
          'Author A was a Nazi official writing propaganda in 1936 to praise Hitler, whereas Author B is a modern historian studying voting statistics in 2019.',
        tier_l2:
          'Interpretation A was written by a Nazi propaganda official in 1936 under Hitler’s dictatorship, so its deliberate purpose was to glorify Hitler’s genius and claim all Germans enthusiastically united behind Nazism. By contrast, Interpretation B was written by an independent economic historian in 2019 analysing long-term election and unemployment statistics without any political pressure to flatter Hitler.',
        tier_l4:
          '<p>The authors reach opposing verdicts because of their sharply different positions, dates, and purposes. Written in 1936 inside the Nazi dictatorship by a party propaganda official, Interpretation A aimed to build the "Hitler Myth" by exaggerating Hitler’s personal charisma and pretending all classes voluntarily united behind the 25-Point Programme. Conversely, Interpretation B was written in 2019 by an independent economic historian able to compare 1928 and 1932 voting data alongside unemployment figures, revealing how economic crisis and anti-Communist panic drove protest votes.</p>',
      },
      q3: {
        question: 'Which interpretation gives the more convincing opinion about why Nazi support grew between 1929 and 1932? Explain your answer based on your contextual knowledge and what it says in Interpretations A and B. [8 marks]',
        tier_l1:
          'Interpretation B is more convincing because the Nazis only had 12 seats in 1928 before the Depression, so unemployment and fear of Communism mattered most.',
        tier_l2:
          'Interpretation A has some truth because Hitler’s passionate speeches and Goebbels’s "Hitler Over Germany" tour reached millions cleanly. However, Interpretation B is far more convincing because Nazi seats only surged from 12 in 1928 to 107 in 1930 and 230 in July 1932 once unemployment hit six million and KPD votes rose to 100 seats—and Interpretation A exaggerates unity since most Catholic and unionised workers still rejected the Nazis.',
        tier_l4:
          '<p>Interpretation A highlights a genuine factor in how the Nazis turned crisis into votes. Once Goebbels took charge of propaganda in 1929, posters like "Our Last Hope: Hitler" and the 1932 "Hitler Over Germany" flight tour to fifty cities projected dynamic leadership, while 400,000 SA men projected order. Yet Interpretation A heavily exaggerates Nazi unity: most devout Catholic Centre voters and unionised SPD/KPD factory workers never backed Hitler, even at his July 1932 peak of 37.3 per cent.</p><p>Interpretation B is therefore much more convincing because it identifies the indispensable triggers proved by Weimar election figures. In May 1928, Hitler already possessed his oratory and 25-Point Programme yet won a tiny 12 seats (2.6%). Only when US loan recalls drove unemployment to six million and the Communist KPD climbed to 89–100 seats—terrifying Protestant middle-class shopkeepers, indebted farmers, and industrialists like Thyssen—did Goebbels’s propaganda gain a receptive mass audience. Without the Depression and anti-Communist fear highlighted in B, Nazi propaganda would have remained marginal.</p>',
      },
      q4: {
        question: 'Describe two ways in which the SA helped the Nazi Party gain support between 1929 and 1932. [4 marks]',
        feature1_model:
          'First, by growing to 400,000 uniformed stormtroopers who ran hostels and soup kitchens and marched in crisp columns, the SA projected disciplined strength and order that reassured anxious middle-class voters.',
        feature2_model:
          'Second, the SA violently disrupted rival Communist (KPD) and SPD rallies, tore down opponents’ posters, and intimidated voters at polling stations, weakening democratic resistance during election campaigns.',
      },
      q6: {
        question: 'Which of the following was the more important reason why support for the Nazi Party grew between 1929 and 1932: • Nazi propaganda under Goebbels • fear of Communism and the KPD? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['Nazi propaganda under Goebbels', 'fear of Communism and the KPD'],
        tier_l1:
          'Goebbels’s propaganda made posters and flew Hitler across Germany to promise Work and Bread. Fear of Communism also scared businessmen and farmers into voting Nazi.',
        tier_l2:
          'Nazi propaganda under Joseph Goebbels turned Hitler into a modern saviour via bold posters like "Our Last Hope: Hitler", newspapers, and the 1932 "Hitler Over Germany" aeroplane tour, tailoring promises to each region. Meanwhile, fear of Communism grew rapidly as the KPD climbed to 100 Reichstag seats by November 1932, pushing terrified middle-class savers, northern farmers, and industrialists like Fritz Thyssen to fund and vote Nazi.',
        tier_l4:
          '<p>Nazi propaganda under Joseph Goebbels was essential in converting Depression misery into 13.7 million Nazi votes by July 1932. Replacing dense policies with emotional posters ("Work, Freedom and Bread"), loudspeakers, cinema, and the 1932 "Hitler Over Germany" aeroplane tour across fifty cities, Goebbels tailored flexible messages to every class—promising debt relief to farmers, moral order to shopkeepers, and jobs to unemployed youths—while keeping Hitler’s image dynamic and unstoppable.</p><p>Fear of Communism and the rising German Communist Party (KPD), however, provided the decisive political magnet that united conservative property owners and wealthy elites behind Hitler. As the KPD surged from 54 seats in 1928 to 89 in July 1932 and 100 in November 1932, terrifying memories of Russia’s 1917 revolution drove Protestant farmers, Mittelstand shopkeepers, and steel tycoons such as Fritz Thyssen to view Hitler and his 400,000 SA men as Germany’s only barrier against Bolshevism. Crucially, KPD hostility to the SPD ("social fascists") also split left-wing opposition.</p><p>Overall, fear of Communism was the more important underlying driver because it supplied both the wealthy industrialist funding that paid for Goebbels’s expensive campaigns AND the deep cross-class panic that made middle-class and rural voters overlook Nazi violence. Goebbels’s propaganda brilliantly amplified and harvested that fear, turning anti-Communism into the Nazis’ strongest electoral weapon.</p>',
      },
    },
    four_corners: {
      prompt: 'Which factor mattered most in lifting the Nazi Party from 12 seats in 1928 to 230 seats in July 1932?',
      corners: [
        { label: 'Fear of Communism', summary: 'Rising KPD (100 seats) drove farmers, Mittelstand, and bosses to Hitler.' },
        { label: 'Goebbels Propaganda', summary: 'Posters, tailored promises, and "Hitler Over Germany" flights.' },
        { label: 'Hitler’s Charisma', summary: 'Passionate speeches offering simple scapegoats and strong leadership.' },
        { label: 'SA Order & Force', summary: '400,000 brownshirts smashed rivals while impressing anxious citizens.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 7 (KT 2.3): Backstairs Intrigue — Hindenburg, Papen, Schleicher & Jan 1933
  // ==========================================================================
  {
    id: 'lesson_2_3',
    num: '07',
    ktNum: 2,
    prefix: 'KT 2.3',
    thematic_strand: 'Economic Crisis & Democratic Collapse',
    title: 'KT 2.3: Backstairs Intrigue: Von Papen, Hindenburg & Hitler’s Appointment as Chancellor (Jan 1933)',
    enquiry: 'Why was Adolf Hitler appointed Chancellor in January 1933 when Nazi votes were actually falling?',
    datesBadge: '1930–Jan 1933',
    topicLabel: 'Part 2 (KT2): Germany and the Depression, 1929–1934',
    specification_anchor:
      '2.3 How Hitler became Chancellor in January 1933: electoral breakthroughs of 1930 and 1932 and political deadlock in the Reichstag; backstairs intrigue: roles of President Hindenburg, Franz von Papen, and Kurt von Schleicher.',
    learning_objective:
      'Explain how the 1930 and 1932 electoral breakthroughs created political deadlock in the Reichstag, and evaluate the backstairs intrigue of President Hindenburg, Franz von Papen, and Kurt von Schleicher that put Hitler in power.',
    banner_image: '/images/aqa_germany/l07_banner_brandenburg_gate_30jan1933.jpg',
    banner_caption:
      'Nazi torchlight procession marching through the Brandenburg Gate in Berlin on the night of 30 January 1933 celebrating Hitler’s appointment as Chancellor (CC BY 4.0).',
    bridges: ['1930–32 Surge', 'Reichstag Deadlock', 'Papen Fails', 'Schleicher Split', '30 Jan Deal'],
    stages: [
      {
        stage: 1,
        date: '1930–July 1932',
        title: 'Electoral Breakthroughs of 1930 & 1932',
        tag: '📊 ELECTORAL BREAKTHROUGHS',
        actor: 'Adolf Hitler, President Hindenburg & German Voters',
        trigger: '230 Nazi Seats (July 1932), making Hitler leader of Germany’s largest party.',
        desc: 'electoral breakthroughs of 1930 and 1932 • Presidential Election (1932) • largest party',
        connective:
          'Made it impossible for conservative elites to ignore Hitler any longer, even though he still lacked an overall majority.',
        question: 'What did the electoral breakthroughs of 1930 and 1932 achieve for Hitler?',
        level_4:
          'The electoral breakthroughs of 1930 (107 seats) and July 1932 (230 seats, 37.3%) plus 13 million votes in the 1932 presidential race made Hitler leader of Germany’s largest party—yet never gave him a majority.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: '1932 Election Rollercoaster',
          title: 'Five Crucial Turning Points From March 1932 to January 1933',
          default_index: 0,
          caption: 'Follow the rapid twists of 1932–33 to see why Hitler became Chancellor even after losing two million votes.',
          steps: [
            {
              tab_label: 'Apr 1932',
              date: 'Presidential Vote',
              badge: 'Hindenburg 53% vs Hitler 37%',
              color: '#0284c7',
              title: 'Hitler Loses to Hindenburg Yet Gains 13.4m Votes',
              prose:
                'Although eighty-four-year-old Hindenburg won re-election with 19.3 million votes, Hitler’s 13.4 million proved he was the sole mass challenger to the republic.',
            },
            {
              tab_label: 'July 1932',
              date: 'Reichstag Peak',
              badge: '230 Nazi Seats (37.3%)',
              color: '#dc2626',
              title: 'Nazis Become Largest Party—Hindenburg Refuses Hitler',
              prose:
                'Hitler demanded the Chancellorship after winning 230 seats, but aristocratic President Hindenburg despised the "Bohemian corporal" and refused to appoint him.',
            },
            {
              tab_label: 'Nov 1932',
              date: 'Nazi Setback',
              badge: '196 Seats (−2m Votes)',
              color: '#059669',
              title: 'Nazi Support Drops & Party Runs Out of Money',
              prose:
                'Exhausted by constant elections, the Nazis lost two million votes and 34 seats in November 1932, plunging the party into debt and internal despair.',
            },
            {
              tab_label: 'Jan 1933',
              date: 'Backstairs Deal',
              badge: 'Hitler Appointed Chancellor',
              color: '#b45309',
              title: 'Papen Rescues Hitler in Secret Talks',
              prose:
                'Just as Nazi momentum faded, Franz von Papen struck a secret deal in Cologne and persuaded Hindenburg on 30 January 1933 that conservatives could "box Hitler in".',
            },
          ],
        },
        vss_img: '/images/aqa_germany/l06_banner_potsdam_hitler_rally_1932.jpg',
        vss_stat: '107 (1930) → 230 (July 1932) → 196 (Nov 1932)',
        vss_html:
          'The <strong>electoral breakthroughs of 1930 and 1932</strong> made the Nazis Germany’s largest party (230 seats), creating total <strong>political deadlock in the Reichstag</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Germany’s political earthquake began with dramatic <strong>electoral breakthroughs</strong> in 1930 and 1932. Nazi seats leapt from twelve in 1928 to one hundred and seven in September 1930. In spring 1932, Hitler challenged eighty-four-year-old <strong>President Hindenburg</strong> for the presidency. Hindenburg won nineteen million votes, yet Hitler’s thirteen million proved his massive national reach.',
          '<span class="para-ref">[1.2]</span> In July 1932, the Nazis reached their free-election peak, winning 230 seats (37.3 per cent). Easily the largest party in the <strong>Reichstag</strong>, Hitler immediately demanded the Chancellorship. Yet aristocratic Hindenburg despised Hitler as an uncouth "Bohemian corporal" and feared a Nazi dictatorship. Refusing Hitler’s demand, Hindenburg kept his favourite, Franz von Papen, in office.',
        ],
      },
      {
        stage: 2,
        date: 'July–November 1932',
        title: 'Political Deadlock in the Reichstag & Nazi Setback',
        tag: '🔒 REICHSTAG DEADLOCK',
        actor: 'Franz von Papen, Reichstag Deputies & Nazi Party',
        trigger: '512–42 No-Confidence Vote, proving Papen could not govern parliament.',
        desc: 'political deadlock in the Reichstag • Franz von Papen • November 1932 Nazi drop',
        connective:
          'Showed both that conservative elites could not govern without Hitler AND that Nazi election momentum was fading.',
        question: 'Why did political deadlock grip the Reichstag despite November 1932 losses?',
        level_4:
          'Franz von Papen lost a crushing 512–42 Reichstag vote of no confidence; fresh November 1932 elections cut the Nazis to 196 seats and left them broke, yet anti-democratic parties still blocked any democratic majority.',
        image: '/images/aqa_germany/l07_b2_franz_von_papen_portrait.jpg',
        image_alt:
          'Archival Bundesarchiv studio portrait photograph of conservative aristocratic politician Franz von Papen in formal suit and spectacles',
        caption:
          'Conservative politician Franz von Papen, whose failure in parliament and personal jealousy of Schleicher triggered the backstairs deal with Hitler (Bundesarchiv CC BY-SA 3.0 DE).',
        vss_stat: '512–42 Vote Against Papen • Nazis Drop to 196',
        vss_html:
          '<strong>Franz von Papen</strong> suffered a 512–42 defeat amid <strong>political deadlock in the Reichstag</strong>; even after Nazi seats fell to 196 in Nov 1932, no majority existed.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Keeping <strong>Franz von Papen</strong> in office deepened total <strong>political deadlock</strong> in the Reichstag. Papen’s aristocratic "Cabinet of Barons" held almost zero parliamentary backing. In September 1932, deputies passed a humiliating vote of no confidence against Papen by 512 votes to 42. Hindenburg had to dissolve parliament for fresh November elections.',
          '<span class="para-ref">[2.2]</span> Crucially, the November 1932 election dealt Hitler a sharp setback. Tired of endless voting and alarmed by SA violence, voters gave the Nazis two million fewer votes—dropping them from 230 seats to 196. Bankrupt and divided, Goebbels wrote grimly that party prospects looked dark. Yet Nazis and Communists still held over half the Reichstag, keeping deadlock unbroken.',
        ],
      },
      {
        stage: 3,
        date: 'December 1932–January 1933',
        title: 'Kurt von Schleicher’s Failed Chancellorship',
        tag: '♟️ SCHLEICHER’S GAMBLE FAILS',
        actor: 'General Kurt von Schleicher, Gregor Strasser & President Hindenburg',
        trigger: '57-Day Failure, leaving Hindenburg searching urgently for a new Chancellor.',
        desc: 'Kurt von Schleicher • failed Nazi split • Hindenburg’s refusal • backstairs intrigue',
        connective:
          'Enraged ousted rival Franz von Papen into plotting secretly with Hitler to topple Schleicher.',
        question: 'Why did Kurt von Schleicher’s government collapse in January 1933?',
        level_4:
          'Appointed in December 1932, Kurt von Schleicher failed to split the Nazis via Gregor Strasser or win trade union backing; when Hindenburg refused him emergency dictatorship powers, Schleicher resigned on 28 January 1933.',
        image: '/images/aqa_germany/ki_paul_von_hindenburg.jpg',
        image_alt:
          'Archival autochrome portrait photograph of aged German Reich President Field Marshal Paul von Hindenburg in dark formal coat',
        caption:
          'Eighty-five-year-old Reich President Paul von Hindenburg, whose refusal of Schleicher’s plans and trust in Papen’s intrigue handed Hitler the Chancellorship (Public Domain).',
        vss_stat: 'Dec 1932–28 Jan 1933 • 57 Days in Office',
        vss_html:
          'Army schemer <strong>Kurt von Schleicher</strong> failed to split the Nazis or win Reichstag backing; denied emergency powers by <strong>President Hindenburg</strong>, he resigned.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> In late November 1932, army general <strong>Kurt von Schleicher</strong> issued a stark warning to <strong>President Hindenburg</strong>. Keeping unpopular Papen risked civil war between the SA and Communists—and the small army could not fight both. Reluctantly, Hindenburg sacked Papen and appointed Schleicher Chancellor on 2 December 1932.',
          '<span class="para-ref">[3.2]</span> Schleicher tried to split Hitler’s party by offering trade unions job schemes and inviting Nazi organiser Gregor Strasser to become Vice-Chancellor. Furious, Hitler forced Strasser out of the party. Meanwhile, Prussian landowners panicked over Schleicher’s talk of redistributing bankrupt eastern estates. Denied emergency military powers by Hindenburg, Schleicher resigned on 28 January 1933.',
        ],
      },
      {
        stage: 4,
        date: '4–29 January 1933',
        title: 'Backstairs Intrigue: Papen’s Fatal Deal to "Box Hitler In"',
        tag: '🤝 BACKSTAIRS INTRIGUE',
        actor: 'Franz von Papen, Oskar von Hindenburg, Industrialists & Adolf Hitler',
        trigger: 'Cologne Secret Meeting (4 Jan 1933), uniting Papen and Hitler against Schleicher.',
        desc: 'backstairs intrigue • Franz von Papen • Oskar von Hindenburg • "box Hitler in"',
        connective:
          'Rescued a cash-strapped Nazi Party from decline and handed Hitler the keys to the German state.',
        question: 'Why did Franz von Papen and conservative elites agree to make Hitler Chancellor?',
        level_4:
          'Determined to take revenge on Schleicher and secure a mass right-wing majority, Franz von Papen held secret backstairs intrigue talks with Hitler, assuring President Hindenburg that conservatives would control him in cabinet.',
        image: '/images/aqa_germany/l07_b4_first_hitler_cabinet_30jan1933.jpg',
        image_alt:
          'Archival 30 January 1933 photograph of Adolf Hitler’s first cabinet in Berlin showing Hitler seated alongside conservative Vice-Chancellor Franz von Papen and nationalist ministers',
        caption:
          'Adolf Hitler’s first cabinet on 30 January 1933: only three of twelve ministers were Nazis, convincing Vice-Chancellor Franz von Papen that conservatives had trapped Hitler (Public Domain).',
        vss_stat: 'Only 3 Nazis in 12-Man Cabinet • Fatal Miscalculation',
        vss_html:
          'Through secret <strong>backstairs intrigue</strong>, <strong>Franz von Papen</strong> persuaded <strong>President Hindenburg</strong> to make Hitler <strong>Chancellor</strong> in <strong>January 1933</strong>, claiming conservatives could control him.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> What handed Hitler power was not an election landslide, but ruthless <strong>backstairs intrigue</strong> among conservative insiders. Humiliated by Schleicher’s betrayal, <strong>Franz von Papen</strong> met Hitler secretly at banker Kurt von Schröder’s house in Cologne on 4 January 1933. Wealthy bankers agreed to clear Nazi campaign debts while Papen proposed a joint right-wing government with Hitler as Chancellor and himself as Vice-Chancellor.',
          '<span class="para-ref">[4.2]</span> Together with Hindenburg’s influential son Oskar and nationalist media baron Alfred Hugenberg, Papen wore down the ageing President’s doubts. Papen boasted arrogantly that conservatives had "hired" Hitler and would push him into a corner within two months "until he squeaks". Only three of the twelve cabinet ministers would be Nazis, and Papen would attend every meeting with Hindenburg. Convinced Hitler was safely boxed in, Hindenburg gave in.',
        ],
      },
      {
        stage: 5,
        date: '30 January 1933',
        title: 'Hitler Appointed Chancellor (30 January 1933)',
        tag: '🔥 30 JANUARY 1933',
        actor: 'Adolf Hitler, Hermann Göring, Wilhelm Frick & SA Crowds',
        trigger: 'Legal Appointment (30 Jan 1933), giving Nazis control of police and interior posts.',
        desc: 'Chancellor in January 1933 • key police ministries • Brandenburg Gate parade • fatal mistake',
        connective:
          'Placed the police of Prussia and the authority of the Reich Chancellorship directly in Nazi hands.',
        question: 'Why did the terms of Hitler’s January 1933 appointment fail to contain him?',
        level_4:
          'Although Nazis held only three cabinet posts on 30 January 1933, Hitler became Chancellor while Wilhelm Frick and Hermann Göring controlled the national and Prussian police—giving Nazis lethal state power.',
        image: '/images/aqa_germany/l07_b5_torchlight_parade_30jan1933.jpg',
        image_alt:
          'Archival night photograph of thousands of uniformed Nazi SA stormtroopers carrying blazing torches through the Brandenburg Gate in Berlin on 30 January 1933',
        caption:
          'Blazing SA torchlight parade marching through the Brandenburg Gate on the evening of 30 January 1933 after Hitler’s appointment as Chancellor (Public Domain).',
        vss_stat: '30 Jan 1933 • Prussian Police Under Göring',
        vss_html:
          'Appointed <strong>Chancellor</strong> in <strong>January 1933</strong>, Hitler placed Frick and Göring over the police, shattering Papen’s illusion that elites could control him.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Shortly before midday on 30 <strong>January 1933</strong>, Hindenburg swore Adolf Hitler in as <strong>Chancellor</strong> strictly under the Weimar Constitution. That evening, tens of thousands of triumphant SA and SS men marched beneath blazing torches through Berlin’s Brandenburg Gate. Cheering past Hitler’s Chancellery window, they proclaimed a thousand-year Reich.',
          '<span class="para-ref">[5.2]</span> Papen’s boast about "boxing Hitler in" proved a historic miscalculation. Nazis held only three cabinet seats, yet they gripped the decisive levers of force. Hitler led the Chancellery, Wilhelm Frick became Interior Minister, and Hermann Göring ran Prussia’s police across two-thirds of Germany. Within hours, Hitler called fresh March elections to dismantle democracy completely.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Reichstag Election Results: The 1930–1932 Deadlock',
        type: 'text',
        quote:
          'May 1928: NSDAP 12 seats, SPD 153, KPD 54. Sept 1930: NSDAP 107, SPD 143, KPD 77. July 1932: NSDAP 230, SPD 133, KPD 89. Nov 1932: NSDAP 196, SPD 121, KPD 100 (Total seats: 584–608).',
        provenance:
          'Official German Reichstag electoral returns, 1928–1932.',
        question_badge: 'Electoral Evidence',
        question: 'What crucial myth about Hitler’s rise to power is disproved by the November 1932 figures in Source A?',
        model_answer:
          'Source A disproves the myth that Hitler won an outright electoral majority; the Nazis never passed 37.3%, actually lost 34 seats in November 1932, and only gained the Chancellorship through elite backstairs deals.',
        context:
          'Even in the semi-free March 1933 election after the Reichstag Fire, the Nazis still failed to win an outright 50% majority on their own.',
        discussion_prompt:
          'If Nazi votes were already falling in November 1932, why did Hitler still look indispensable to conservative elites?',
      },
      {
        letter: 'B',
        title: 'British Cartoon: "The Temporary Triangle" (Punch, Feb 1933)',
        type: 'image',
        image: '/images/aqa_germany/l07_src_b_papen_hitler_punch_cartoon_1933.jpg',
        image_alt:
          'February 1933 Punch magazine cartoon titled The Temporary Triangle by Bernard Partridge showing Hindenburg and Franz von Papen hoisting a grinning Adolf Hitler high on their shoulders',
        caption:
          'Bernard Partridge, "The Temporary Triangle" (Punch, 8 February 1933), depicting President Hindenburg and Franz von Papen hoisting Adolf Hitler into power on their shoulders (Public Domain).',
        provenance: 'British political cartoon published in Punch magazine, 8 February 1933.',
        question_badge: 'Cartoon Forensics',
        question: 'How does the cartoonist in Source B explain Hitler’s appointment as Chancellor in January 1933?',
        model_answer:
          'Source B portrays Hitler as lifted into power directly on the shoulders of President Hindenburg and Vice-Chancellor Papen, mocking the conservative elites’ foolish belief that this arrangement would stay "temporary" and under their control.',
        context:
          'Foreign observers immediately saw the irony that aristocratic conservatives who despised Hitler had just handed him the Chancellorship.',
        discussion_prompt:
          'Why did the cartoonist title Source B "The Temporary Triangle"—and who did he suspect would be thrown off first?',
      },
      {
        letter: 'C',
        title: 'Franz von Papen’s Infamous Boast About Controlling Hitler (Jan 1933)',
        type: 'text',
        quote:
          'You are completely mistaken! We have hired him for our purposes. Within two months we will have pushed Hitler so far into a corner that he will squeak.',
        provenance:
          'Adapted from Vice-Chancellor Franz von Papen’s reply to a worried conservative acquaintance shortly after 30 January 1933.',
        question_badge: 'Elite Hubris',
        question: 'What dangerous miscalculation by Germany’s conservative elites is revealed in Source C?',
        model_answer:
          'Source C exposes the supreme arrogance of Papen and conservative insiders, who believed Hitler was merely a controllable front-man whose mass support they could use to crush democracy and then discard.',
        context:
          'Within eighteen months, Nazi SS squads murdered two of Papen’s own close assistants during the Night of the Long Knives, forcing Papen to resign as Vice-Chancellor.',
        discussion_prompt:
          'Why did wealthy aristocratic conservatives underestimate Adolf Hitler so catastrophically in January 1933?',
      },
      {
        letter: 'D',
        title: 'Day of Potsdam: Hitler Bowing Before President Hindenburg (March 1933)',
        type: 'image',
        image: '/images/aqa_germany/l07_src_d_potsdam_hitler_hindenburg_1933.jpg',
        image_alt:
          'Archival 21 March 1933 photograph of Chancellor Adolf Hitler in formal civilian tailcoat bowing respectfully to shake hands with uniformed President Paul von Hindenburg outside Potsdam Garrison Church',
        caption:
          'Chancellor Adolf Hitler wearing a modest formal suit bowing humbly to Field Marshal Hindenburg at the Garrison Church in Potsdam on 21 March 1933 (Bundesarchiv CC BY-SA 3.0 DE).',
        provenance: 'Staged official press photograph taken during the "Day of Potsdam", 21 March 1933.',
        question_badge: 'Political Theatre',
        question: 'Why did Goebbels stage the deferential gesture shown in Source D two months after Hitler became Chancellor?',
        model_answer:
          'Dressing Hitler in a civilian tailcoat bowing humbly to aged Imperial hero Hindenburg reassured conservative nationalists, army officers, and middle-class Germans that the new Chancellor respected Prussian tradition.',
        context:
          'Just two days after this humble ceremony at Potsdam, Hitler pushed the Enabling Act through the Reichstag to end democracy.',
        discussion_prompt:
          'How does contrasting Source D with the blazing SA parade on 30 January show the two faces of Nazi strategy?',
      },
      {
        letter: 'E',
        title: 'Industrialists’ Petition Urging Hindenburg to Appoint Hitler (Nov 1932)',
        type: 'text',
        quote:
          'We recognise in the national movement a promising beginning to a time which can overcome class conflict and create the foundation for economic recovery. Transferring responsible leadership of a presidential cabinet to the leader of the largest national group will eliminate the weaknesses of parliamentary government.',
        provenance:
          'Adapted from the Industrielleneingabe petition signed by nineteen leading German bankers, industrialists, and landowners to President Hindenburg (19 November 1932).',
        question_badge: 'Elite Pressure',
        question: 'How does Source E show that wealthy business leaders actively pushed Hindenburg to appoint Hitler?',
        model_answer:
          'Source E shows prominent bankers and industrialists lobbying Hindenburg directly in November 1932 to hand leadership to Hitler so he could replace parliamentary democracy and crush class conflict.',
        context:
          'Signatories included banker Hjalmar Schacht and industrialist Fritz Thyssen, illustrating how conservative elites preferred authoritarian Nazi rule over left-wing democracy.',
        discussion_prompt:
          'Who bears greater responsibility for 30 January 1933: the millions of ordinary voters of 1932, or the small circle of elites around Hindenburg?',
      },
    ],
    vocab: [
      { term: 'Electoral breakthrough', definition: 'The sudden leap in Nazi Reichstag seats from 12 in 1928 to 107 in 1930 and 230 in July 1932.' },
      { term: 'Political deadlock', definition: 'The paralysis of the Reichstag in 1932 when anti-democratic Nazis and Communists blocked any working government majority.' },
      { term: 'Backstairs intrigue', definition: 'Secret, behind-the-scenes political scheming by conservative insiders—Papen, Schleicher, and Hindenburg’s circle—that handed Hitler power.' },
      { term: 'Franz von Papen', definition: 'Conservative aristocrat, 1932 Chancellor, and Vice-Chancellor in 1933 who struck the secret deal convincing Hindenburg to appoint Hitler.' },
      { term: 'Kurt von Schleicher', definition: 'Scheming army general and Germany’s final Weimar Chancellor (Dec 1932–Jan 1933) whose failed bid to split the Nazis triggered Papen’s plot.' },
      { term: 'Paul von Hindenburg', definition: 'Elderly Imperial war hero and Reich President (1925–34) who held Article 48 powers and reluctantly appointed Hitler Chancellor.' },
      { term: 'November 1932 setback', definition: 'The election in which the Nazis lost two million votes (falling from 230 to 196 seats), leaving the party broke before Papen rescued them.' },
      { term: 'Prussian police', definition: 'The huge regional police force covering two-thirds of Germany placed directly under Nazi minister Hermann Göring on 30 January 1933.' },
    ],
    vocab_cloze_text:
      'After the Nazi [Electoral breakthrough] of 230 seats in July 1932 created [Political deadlock], the [November 1932 setback] left the party losing votes and cash. Yet when [Kurt von Schleicher] failed to govern, [Franz von Papen] used secret [Backstairs intrigue] to persuade President [Paul von Hindenburg] to make Hitler Chancellor, handing Göring control of the [Prussian police].',
    do_now: [
      { stage: 1, question: 'What 1920 document listed the Nazi Party’s core nationalist and social demands?', answer: 'The 25-Point Programme', explanation: 'It vowed to tear up Versailles, deny Jews citizenship, and deliver jobs and welfare.' },
      { stage: 2, question: 'Who pioneered the 1932 "Hitler Over Germany" aeroplane campaign?', answer: 'Joseph Goebbels', explanation: 'Goebbels flew Hitler to fifty German cities in fifteen days to project dynamic leadership.' },
      { stage: 3, question: 'Roughly how many men served in the Nazi brownshirt SA by 1932?', answer: 'Around 400,000 men', explanation: 'Led by Ernst Röhm, the SA projected order to conservatives while attacking left-wing rivals.' },
      { stage: 4, question: 'Why did many northern German farmers vote heavily for the Nazis by 1932?', answer: 'Falling crop prices and debt led them to trust Nazi promises of tariffs and debt relief', explanation: 'Farmers also feared the Communist KPD would confiscate private family land.' },
      { stage: 5, question: 'Why did the SPD and KPD fail to form a united anti-Nazi alliance in 1932?', answer: 'The KPD branded the SPD "social fascists" and recalled the 1919 Spartacist bloodshed', explanation: 'Dividing the German left left democratic resistance fractured despite holding 221 combined seats.' },
    ],
    quiz: [
      { stage: 1, q: 'How many seats did the Nazi Party win at its free-election peak in July 1932?', options: ['230 seats (37.3%)', '107 seats (18.3%)', '12 seats (2.6%)', '350 seats (60%)'], a: '230 seats (37.3%)', explanation: 'Winning 230 seats made the Nazis Germany’s largest party, though still short of an outright majority.' },
      { stage: 1, q: 'Who defeated Adolf Hitler in the April 1932 German Presidential Election?', options: ['Field Marshal Paul von Hindenburg (19.3 million votes to Hitler’s 13.4 million)', 'Gustav Stresemann', 'Franz von Papen', 'Ernst Thälmann'], a: 'Field Marshal Paul von Hindenburg (19.3 million votes to Hitler’s 13.4 million)', explanation: 'Even moderate SPD voters backed elderly conservative Hindenburg as the lesser evil to stop Hitler.' },
      { stage: 1, q: 'Why did President Hindenburg initially refuse to appoint Hitler Chancellor in August 1932?', options: ['Aristocratic Hindenburg despised Hitler as a "Bohemian corporal" and distrusted Nazi extremism', 'Hitler refused to take the job', 'The SPD held an outright majority', 'Britain forbade Hitler’s appointment'], a: 'Aristocratic Hindenburg despised Hitler as a "Bohemian corporal" and distrusted Nazi extremism', explanation: 'Prussian aristocrat Hindenburg looked down on Hitler’s low rank and street violence.' },
      { stage: 1, q: 'Did the Nazi Party ever win more than 50% of votes in a free German election?', options: ['No—their highest free-election share was 37.3% in July 1932', 'Yes—they won 68% in 1930', 'Yes—they won 55% in November 1932', 'Yes—they won 80% in 1928'], a: 'No—their highest free-election share was 37.3% in July 1932', explanation: 'Hitler never won a free democratic majority; elite intrigue bridged the gap to power.' },
      { stage: 2, q: 'What humiliating vote suffered by Chancellor Franz von Papen in September 1932 proved Reichstag deadlock?', options: ['A 512–42 vote of no confidence', 'A narrow 250–245 victory', 'An uncontested praise motion', 'A ban on the Centre Party'], a: 'A 512–42 vote of no confidence', explanation: 'Papen’s aristocratic Cabinet of Barons had virtually no support inside parliament.' },
      { stage: 2, q: 'What happened to Nazi electoral support in the November 1932 Reichstag election?', options: ['The Nazis lost two million votes and dropped from 230 seats down to 196', 'The Nazis surged to 300 seats', 'The Nazis won zero seats', 'The election was cancelled'], a: 'The Nazis lost two million votes and dropped from 230 seats down to 196', explanation: 'Voter fatigue, SA violence, and slight economic stabilisation caused a sharp Nazi dip.' },
      { stage: 2, q: 'What internal crisis struck the Nazi Party immediately after the November 1932 election?', options: ['The party was nearly bankrupt and leaders like Goebbels feared momentum was dying', 'Hitler resigned as party leader', 'The SA merged with the Communist KPD', 'Hindenburg banned the party'], a: 'The party was nearly bankrupt and leaders like Goebbels feared momentum was dying', explanation: 'Running four costly national campaigns in 1932 had emptied Nazi coffers.' },
      { stage: 2, q: 'Why did the November 1932 drop in Nazi votes still fail to restore stable Weimar democracy?', options: ['Nazis (196) and Communists (100) still blocked any moderate pro-democracy majority in the Reichstag', 'Hindenburg resigned immediately', 'The SPD disbanded voluntarily', 'France occupied Berlin'], a: 'Nazis (196) and Communists (100) still blocked any moderate pro-democracy majority in the Reichstag', explanation: 'With anti-democratic parties holding nearly half the seats, parliament remained deadlocked.' },
      { stage: 3, q: 'Why did President Hindenburg replace Franz von Papen with General Kurt von Schleicher in December 1932?', options: ['Schleicher warned that keeping unpopular Papen risked civil war the small army could not win', 'Papen joined the Communist Party', 'Schleicher had won 200 Reichstag seats', 'Hitler demanded Schleicher be appointed'], a: 'Schleicher warned that keeping unpopular Papen risked civil war the small army could not win', explanation: 'Hindenburg reluctantly appointed Schleicher hoping an army general could calm the crisis.' },
      { stage: 3, q: 'Which prominent Nazi official did Schleicher try to recruit as Vice-Chancellor to split the Nazi Party?', options: ['Gregor Strasser', 'Joseph Goebbels', 'Heinrich Himmler', 'Hermann Göring'], a: 'Gregor Strasser', explanation: 'Hitler swiftly isolated Strasser and forced him out of the party, crushing Schleicher’s plan.' },
      { stage: 3, q: 'Why did wealthy Prussian landowners turn fiercely against Chancellor Schleicher in January 1933?', options: ['Schleicher hinted at investigating and redistributing bankrupt eastern aristocratic estates', 'Schleicher abolished the army', 'Schleicher gave land to France', 'Schleicher lowered bread prices to zero'], a: 'Schleicher hinted at investigating and redistributing bankrupt eastern aristocratic estates', explanation: 'Alarmed Junkers lobbied their fellow estate owner Hindenburg to dismiss Schleicher.' },
      { stage: 3, q: 'Why did Kurt von Schleicher resign as Chancellor on 28 January 1933?', options: ['He had no Reichstag majority and Hindenburg refused him emergency military dictatorship powers', 'He was elected President', 'He defeated Hitler in an election', 'He signed a pact with the KPD'], a: 'He had no Reichstag majority and Hindenburg refused him emergency military dictatorship powers', explanation: 'Schleicher’s 57-day Chancellorship ended in failure, opening the door for Papen’s deal.' },
      { stage: 4, q: 'Where did Franz von Papen meet Adolf Hitler secretly on 4 January 1933 to plot Schleicher’s downfall?', options: ['At banker Kurt von Schröder’s house in Cologne', 'Inside the Reichstag chamber', 'At Landsberg Prison', 'In Geneva at the League of Nations'], a: 'At banker Kurt von Schröder’s house in Cologne', explanation: 'Bankers cleared Nazi debts while Papen proposed making Hitler Chancellor with himself as Vice-Chancellor.' },
      { stage: 4, q: 'What role did Franz von Papen take inside Adolf Hitler’s January 1933 government?', options: ['Vice-Chancellor', 'Head of the Gestapo', 'Reich President', 'Leader of the SA'], a: 'Vice-Chancellor', explanation: 'Papen insisted on being Vice-Chancellor and attending Hitler’s meetings with Hindenburg to keep him in check.' },
      { stage: 4, q: 'How many Nazis sat in Adolf Hitler’s twelve-man cabinet on 30 January 1933?', options: ['Only three Nazis out of twelve ministers', 'All twelve ministers were Nazis', 'Ten Nazis and two Communists', 'Zero Nazis besides Hitler'], a: 'Only three Nazis out of twelve ministers', explanation: 'The nine-to-three conservative majority lulled Papen and Hindenburg into believing Hitler was safely boxed in.' },
      { stage: 4, q: 'Who inside Hindenburg’s own household helped Papen persuade the elderly President to appoint Hitler?', options: ['Hindenburg’s son Oskar von Hindenburg', 'Gustav Stresemann', 'Rosa Luxemburg', 'Heinrich Brüning'], a: 'Hindenburg’s son Oskar von Hindenburg', explanation: 'Oskar von Hindenburg met Hitler privately in late January and shifted behind Papen’s coalition plan.' },
      { stage: 5, q: 'On what exact date was Adolf Hitler sworn in as Chancellor of Germany?', options: ['30 January 1933', '9 November 1923', '23 March 1933', '2 August 1934'], a: '30 January 1933', explanation: 'Hindenburg legally appointed Hitler Chancellor on 30 January 1933 under the Weimar Constitution.' },
      { stage: 5, q: 'Which two Nazis joined Hitler inside his first cabinet and controlled Germany’s vital police forces?', options: ['Wilhelm Frick (Interior Minister) and Hermann Göring (Prussian police)', 'Joseph Goebbels and Albert Speer', 'Heinrich Himmler and Reinhard Heydrich', 'Ernst Röhm and Rudolf Hess'], a: 'Wilhelm Frick (Interior Minister) and Hermann Göring (Prussian police)', explanation: 'Controlling the police of Prussia—two-thirds of Germany—gave the Nazis immediate coercive power.' },
      { stage: 5, q: 'What boastful prediction by Franz von Papen quickly proved catastrophically wrong?', options: ['That conservatives had "hired" Hitler and would push him into a corner "until he squeaks" within two months', 'That Hitler would resign within one week', 'That the SPD would join Hitler’s cabinet', 'That France would pay German debts'], a: 'That conservatives had "hired" Hitler and would push him into a corner "until he squeaks" within two months', explanation: 'Within two months Hitler had passed the Enabling Act and sidelined Papen completely.' },
      { stage: 5, q: 'What immediate political step did Hitler demand within 24 hours of becoming Chancellor?', options: ['Dissolving the Reichstag for fresh March 1933 elections using state police and media', 'Abolishing the German army', 'Cancelling all elections permanently on 31 January', 'Arresting President Hindenburg'], a: 'Dissolving the Reichstag for fresh March 1933 elections using state police and media', explanation: 'Hitler wanted a fresh election fought with Nazi control of state radio and Prussian police.' },
    ],
    exam_practice: {
      q4: {
        question: 'Describe two ways in which Franz von Papen helped Adolf Hitler become Chancellor in January 1933. [4 marks]',
        feature1_model:
          'First, after being ousted by Schleicher, Papen met Hitler secretly at banker Kurt von Schröder’s house in Cologne on 4 January 1933, helping clear Nazi campaign debts and forging a joint right-wing coalition plan.',
        feature2_model:
          'Second, alongside Oskar von Hindenburg, Papen convinced reluctant President Hindenburg to appoint Hitler Chancellor by promising conservatives would "box Hitler in" with nine non-Nazi ministers out of twelve and Papen as Vice-Chancellor.',
      },
      q5: {
        question: 'In what ways did political events in 1932 weaken Weimar democracy and open the door for Adolf Hitler? [8 marks]',
        tier_l1:
          'In 1932 the Nazis won 230 seats and governments kept falling. Papen and Schleicher argued with each other and Hindenburg ended up choosing Hitler.',
        tier_l2:
          'First, the July 1932 electoral breakthrough gave the Nazis 230 seats alongside 89 Communist seats, paralysing the Reichstag so Franz von Papen suffered a 512–42 no-confidence defeat. Second, after November 1932 left the Nazis with 196 seats and Schleicher failed in just 57 days to split the party or win a majority, conservative backstairs intrigue persuaded President Hindenburg that only a Hitler–Papen coalition could govern.',
        tier_l4:
          '<p>During 1932, repeated elections destroyed the last shreds of parliamentary government in Weimar Germany. Hitler’s 13.4 million presidential votes in April and the Nazis’ leap to 230 Reichstag seats (37.3 per cent) in July 1932 made the NSDAP Germany’s largest party, while rising KPD seats locked anti-democratic forces into an absolute majority. Consequently, Chancellor Franz von Papen lost a humiliating 512–42 vote of no confidence in September, forcing another divisive election in November 1932.</p><p>Crucially, 1932 also pushed conservative elites into fatal backstairs intrigue. Even though the Nazis lost two million votes (falling to 196 seats) in November 1932 and ran short of money, General Kurt von Schleicher’s 57-day Chancellorship collapsed when he failed to split the Nazis via Gregor Strasser and alarmed Prussian landowners. Desperate to crush Schleicher and gain a mass right-wing base, Papen engineered the January 1933 Cologne deal and convinced Hindenburg to appoint Hitler Chancellor on 30 January 1933—wrongly assuming a 9–3 conservative cabinet could control him.</p>',
      },
      q6: {
        question: 'Which of the following was the more important reason why Adolf Hitler became Chancellor in January 1933: • the electoral breakthroughs of 1930 and 1932 • backstairs intrigue by Hindenburg, Papen, and Schleicher? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['the electoral breakthroughs of 1930 and 1932', 'backstairs intrigue by Hindenburg, Papen, and Schleicher'],
        tier_l1:
          'The 1930 and 1932 elections made the Nazis the biggest party with 230 seats. Backstairs intrigue by Papen and Hindenburg actually gave Hitler the job in January 1933.',
        tier_l2:
          'The electoral breakthroughs of 1930 (107 seats) and July 1932 (230 seats) transformed Hitler from a fringe extremist into leader of Germany’s largest party and created Reichstag deadlock. However, Hitler never won a majority and lost two million votes in November 1932; it was backstairs intrigue—Schleicher’s failed scheming and Papen’s January 1933 deal persuading Hindenburg to "box Hitler in"—that actually appointed him Chancellor.',
        tier_l4:
          '<p>The electoral breakthroughs of 1930 and 1932 were indispensable because they made Adolf Hitler impossible for Germany’s ruling elites to ignore. Jumping from 12 seats in 1928 to 107 in 1930 and 230 seats (37.3 per cent) in July 1932—alongside 13.4 million presidential votes—Hitler became the only right-wing politician commanding genuine mass popular backing. Together with 89–100 Communist seats, Nazi parliamentary strength also created complete Reichstag deadlock, defeating Papen 512–42 and blocking every moderate alternative.</p><p>Nevertheless, backstairs intrigue by Hindenburg, Papen, and Schleicher was the decisive trigger that actually handed Hitler power. Hitler never won a free electoral majority, and by November 1932 Nazi support was falling (down two million votes to 196 seats) while the party faced bankruptcy. Only because Schleicher ousted Papen and then failed in 57 days—provoking Papen’s vengeful 4 January 1933 Cologne plot and arrogant promise to President Hindenburg that nine conservative ministers would "box Hitler in"—was Hitler rescued and sworn in on 30 January 1933.</p><p>Overall, backstairs intrigue was the more immediately decisive cause of January 1933. While the 1930–32 electoral breakthroughs brought Hitler to the Chancellery door, his vote had already peaked and begun retreating; it took the fatal miscalculation of conservative elites around Hindenburg to unlock the door and invite him inside.</p>',
      },
    },
    four_corners: {
      prompt: 'Who made the biggest fatal blunder leading to Hitler’s appointment on 30 January 1933?',
      corners: [
        { label: 'Franz von Papen', summary: 'Plotted with Hitler at Cologne boasting elites would make him "squeak".' },
        { label: 'President Hindenburg', summary: 'Ignored his own misgivings and handed Hitler the Chancellorship.' },
        { label: 'Kurt von Schleicher', summary: 'Ousted Brüning and Papen yet failed to build any working majority.' },
        { label: 'Divided Left (SPD/KPD)', summary: 'Refused to unite despite holding 221 seats in November 1932.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 8 (KT 2.4): Establishing Dictatorship — Reichstag Fire, Enabling Act, Long Knives & Führer (1933–1934)
  // ==========================================================================
  {
    id: 'lesson_2_4',
    num: '08',
    ktNum: 2,
    prefix: 'KT 2.4',
    thematic_strand: 'Economic Crisis & Democratic Collapse',
    title: 'KT 2.4: Establishing Dictatorship: Reichstag Fire, Enabling Act, Night of the Long Knives & Führer (1933–1934)',
    enquiry: 'How did Adolf Hitler transform a fragile coalition into an absolute dictatorship in just eighteen months?',
    datesBadge: 'Feb 1933–Aug 1934',
    topicLabel: 'Part 2 (KT2): Germany and the Depression, 1929–1934',
    specification_anchor:
      '2.4 The elimination of democracy and establishment of dictatorship, 1933–1934: The Reichstag Fire (February 1933) and the Reichstag Fire Decree; The Enabling Act (March 1933), banning of trade unions and political parties (Gleichschaltung); Night of the Long Knives (June 1934), death of Hindenburg, and the Army Oath to the Führer.',
    learning_objective:
      'Trace the rapid elimination of democracy from the Reichstag Fire Decree and Enabling Act through Gleichschaltung, the Night of the Long Knives (June 1934), the death of Hindenburg, and the Army Oath to the Führer.',
    banner_image: '/images/aqa_germany/l08_banner_reichstag_fire_chamber_1933.jpg',
    banner_caption:
      'Berlin police inspecting the gutted, flooded plenary chamber of the Reichstag on 28 February 1933 the morning after the fire (Public Domain).',
    bridges: ['Reichstag Fire', 'Enabling Act', 'Gleichschaltung', 'Long Knives', 'Führer Oath'],
    stages: [
      {
        stage: 1,
        date: '27–28 February 1933',
        title: 'The Reichstag Fire & Reichstag Fire Decree',
        tag: '🔥 REICHSTAG FIRE DECREE',
        actor: 'Marinus van der Lubbe, Hitler, Göring & President Hindenburg',
        trigger: 'Reichstag Fire Decree (28 Feb 1933), suspending all Weimar civil freedoms.',
        desc: 'Reichstag Fire (February 1933) • Reichstag Fire Decree • KPD arrests • March 1933 election',
        connective:
          'Gave the Nazis legal emergency powers to jail thousands of Communists and rig the March 1933 election.',
        question: 'How did the February 1933 Reichstag Fire help Hitler attack his opponents?',
        level_4:
          'Blaming a Communist plot after Dutchman Marinus van der Lubbe was caught at the burning Reichstag, Hitler persuaded Hindenburg to sign the Reichstag Fire Decree suspending free speech and allowing mass arrests of 4,000 Communists.',
        image: '/images/aqa_germany/l08_b1_reichstag_fire_flames_1933.jpg',
        image_alt:
          'Archival night photograph of flames and thick smoke pouring from the dome of the Berlin Reichstag building on 27 February 1933',
        caption:
          'Flames erupting from the Berlin Reichstag dome on 27 February 1933—the emergency Hitler immediately exploited to suspend German civil rights (Public Domain).',
        vss_stat: '27 Feb 1933 Fire • 4,000+ Opponents Jailed',
        vss_html:
          'Exploiting <strong>the Reichstag Fire (February 1933)</strong>, Hitler won the <strong>Reichstag Fire Decree</strong> suspending civil liberties and arresting 4,000 Communists.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Six days before the crucial March 1933 elections, flames engulfed Germany’s parliament building in <strong>the Reichstag Fire</strong> on 27 February 1933. Police arrested a lone Dutch council communist, Marinus van der Lubbe, inside the ruins. Without waiting for evidence, Hitler and Göring claimed the blaze was the signal for a nationwide Communist uprising.',
          '<span class="para-ref">[1.2]</span> The next morning, Hitler persuaded alarmed President Hindenburg to sign the <strong>Reichstag Fire Decree</strong> under Article 48. It suspended free speech, press, assembly, and privacy indefinitely. Göring’s Prussian police and 50,000 SA auxiliary officers jailed over four thousand Communists and banned rival papers. Even under terror, Nazis won just 43.9 per cent on 5 March, needing nationalist allies.',
        ],
      },
      {
        stage: 2,
        date: '23 March 1933',
        title: 'The Enabling Act (March 1933)',
        tag: '⚖️ DEATH OF PARLIAMENT',
        actor: 'Adolf Hitler, SA/SS Guards, Centre Party & SPD Deputies',
        trigger: 'Enabling Act (444–94), allowing Hitler to pass laws without the Reichstag.',
        desc: 'Enabling Act (March 1933) • elimination of democracy • Kroll Opera House • legal dictatorship',
        connective:
          'Handed Hitler four years of total law-making power, formally ending Weimar parliamentary democracy.',
        question: 'How did Hitler secure the passing of the Enabling Act in March 1933?',
        level_4:
          'Barred Communists from voting, surrounded the Kroll Opera House with armed SA and SS guards, and promised Catholic rights to win over the Centre Party—passing the Enabling Act 444–94 despite brave SPD opposition.',
        image: '/images/aqa_germany/l08_b2_kroll_opera_enabling_act_1933.jpg',
        image_alt:
          'Archival 23 March 1933 photograph inside the Kroll Opera House in Berlin showing Adolf Hitler addressing deputies beneath a giant swastika banner during the Enabling Act debate',
        caption:
          'Adolf Hitler addressing deputies beneath a giant swastika inside Berlin’s Kroll Opera House on 23 March 1933 to pass the Enabling Act (Public Domain).',
        vss_stat: '444–94 Vote • Only 94 SPD Deputies Voted No',
        vss_html:
          'Intimidating deputies at the Kroll Opera House, Hitler passed <strong>the Enabling Act (March 1933)</strong>, completing the legal <strong>elimination of democracy</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Determined to govern without Hindenburg’s decrees or Reichstag votes, Hitler introduced <strong>the Enabling Act</strong> on 23 March 1933 inside Berlin’s Kroll Opera House. Because changing the constitution required a two-thirds majority, Hitler first barred all eighty-one elected Communist deputies from entering, jailing or hiding them. Outside and down the aisles, armed SA and SS men chanted threats: "Full powers—or else fire and murder!"',
          '<span class="para-ref">[2.2]</span> Hitler won over the Catholic Centre Party by falsely promising to protect church schools and religious freedom. Only ninety-four brave Social Democrat (SPD) deputies, led by Otto Wels, defied the stormtroopers to vote against the bill. Passing by 444 votes to 94, the Enabling Act let Hitler pass any law for four years without parliament—achieving the legal <strong>elimination of democracy</strong>.',
        ],
      },
      {
        stage: 3,
        date: 'April–July 1933',
        title: 'Gleichschaltung: Banning Trade Unions & Political Parties',
        tag: '⛓️ GLEICHSCHALTUNG',
        actor: 'Robert Ley, Nazi Gauleiters, Trade Unions & Rival Parties',
        trigger: 'One-Party State (14 July 1933), outlawing every political party except the Nazis.',
        desc: 'banning of trade unions and political parties • Gleichschaltung • German Labour Front • Dachau',
        connective:
          'Brought German local governments, courts, workplaces, and politics under total Nazi coordination.',
        question: 'How did Gleichschaltung turn Germany into a one-party state by July 1933?',
        level_4:
          'Using Enabling Act powers for Gleichschaltung ("coordination"), Hitler abolished state parliaments, banned trade unions in May 1933 (replacing them with the DAF), and outlawed all rival political parties in July 1933.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Four Pillars of Gleichschaltung',
          title: 'How the Nazis Coordinated Every Layer of Germany (Spring–Summer 1933)',
          default_index: 0,
          caption: 'Step through the rapid legal blows that eliminated every democratic institution within six months of January 1933.',
          steps: [
            {
              tab_label: '1. Camps & Police',
              date: 'March 1933',
              badge: 'Dachau Opens',
              color: '#dc2626',
              title: 'First Concentration Camp at Dachau',
              prose:
                'Heinrich Himmler opened Dachau near Munich in March 1933 to detain political prisoners—Communists, socialists, and unionists—outside normal court scrutiny.',
            },
            {
              tab_label: '2. State Governments',
              date: 'March–April 1933',
              badge: 'Federal Power Gone',
              color: '#b45309',
              title: 'Nazi Reich Governors Replace State Parliaments',
              prose:
                'Hitler abolished Germany’s independent state governments (Länder) and installed loyal Nazi governors to enforce Berlin’s commands nationwide.',
            },
            {
              tab_label: '3. Trade Unions',
              date: '2 May 1933',
              badge: 'Unions Smashed',
              color: '#7c3aed',
              title: 'Banning of Trade Unions & Creation of the DAF',
              prose:
                'The day after declaring May Day a holiday, SA squads raided union offices, seized funds, jailed leaders, and forced workers into the Nazi German Labour Front (DAF) with strikes outlawed.',
            },
            {
              tab_label: '4. Political Parties',
              date: '14 July 1933',
              badge: 'One-Party Dictatorship',
              color: '#0284c7',
              title: 'Banning of All Rival Political Parties',
              prose:
                'After banning the SPD in June and pressuring nationalist and Centre parties to dissolve, the Law Against the Formation of New Parties made the NSDAP Germany’s sole legal party.',
            },
          ],
        },
        vss_img: '/images/aqa_germany/l08_src_a_reichstag_fire_decree_1933.jpg',
        vss_stat: '2 May 1933 Unions Banned • 14 July One-Party State',
        vss_html:
          'Under <strong>Gleichschaltung</strong>, Hitler oversaw the <strong>banning of trade unions and political parties</strong> by July 1933, establishing a one-party <strong>dictatorship</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Armed with the Enabling Act, Hitler launched <strong>Gleichschaltung</strong>—"bringing into line" every German institution. In spring 1933, Nazi Reich Governors took over regional state parliaments and purged Jewish and democratic civil servants. Meanwhile, Heinrich Himmler opened Germany’s first concentration camp at Dachau near Munich for political prisoners.',
          '<span class="para-ref">[3.2]</span> Next came the swift banning of <strong>trade unions</strong> and <strong>political parties</strong>. On 2 May 1933—one day after May Day celebrations—SA squads stormed union offices, seized funds, and banned strikes. Workers entered Robert Ley’s Nazi German Labour Front (DAF). In June, the SPD was outlawed; conservative parties dissolved; and on 14 July 1933 a decree made the NSDAP Germany’s sole legal party.',
        ],
      },
      {
        stage: 4,
        date: '30 June 1934',
        title: 'The Night of the Long Knives (June 1934)',
        tag: '🗡️ NIGHT OF THE LONG KNIVES',
        actor: 'Adolf Hitler, Ernst Röhm, Heinrich Himmler’s SS & German Army',
        trigger: 'Purge of Ernst Röhm & SA Leaders, winning total German Army loyalty.',
        desc: 'Night of the Long Knives (June 1934) • Ernst Röhm • SS supremacy • German Army backing',
        connective:
          'Eliminated Hitler’s last internal party rival and secured the gratitude of German Army generals.',
        question: 'Why did Hitler order the Night of the Long Knives in June 1934?',
        level_4:
          'Fearing Ernst Röhm’s 3-million-strong SA wanted a "second revolution" to swallow the regular German Army, Hitler used the SS in the Night of the Long Knives (June 1934) to murder Röhm and rivals, securing army backing.',
        image: '/images/aqa_germany/l08_b4_hitler_rohm_nuremberg_1933.jpg',
        image_alt:
          'Archival 1933 photograph of Adolf Hitler standing beside SA Chief of Staff Ernst Röhm at the Nuremberg Party Rally less than a year before Röhm’s execution',
        caption:
          'Adolf Hitler and SA Chief of Staff Ernst Röhm together at Nuremberg in 1933—ten months before Hitler had Röhm executed in the Night of the Long Knives (Bundesarchiv CC BY-SA 3.0 DE).',
        vss_stat: '30 June 1934 • ~85–200 Killed incl. Röhm & Schleicher',
        vss_html:
          'In the <strong>Night of the Long Knives (June 1934)</strong>, Hitler’s SS executed Ernst Röhm and rivals, neutralising the SA to win over the German Army.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> By spring 1934, Hitler faced one remaining obstacle: his own stormtroopers. SA chief Ernst Röhm commanded over three million impatient men demanding a "second revolution" to absorb the regular German Army. Conservative generals and President Hindenburg warned Hitler bluntly. Unless he reined in the SA, the army would declare martial law.',
          '<span class="para-ref">[4.2]</span> Needing the professional army for future wars—and urged on by SS chief Himmler and Göring—Hitler chose the generals. In the <strong>Night of the Long Knives</strong> on 30 June 1934, Hitler’s SS arrested Röhm at Bad Wiessee and shot him. Over three days, SS squads murdered at least eighty-five people, including Schleicher, Strasser, and Papen’s aides. The SA was tamed and the SS rose supreme.',
        ],
      },
      {
        stage: 5,
        date: '2 August 1934',
        title: 'Death of Hindenburg & the Army Oath to the Führer',
        tag: '👑 ABSOLUTE FÜHRER',
        actor: 'Adolf Hitler, German Armed Forces & German Citizens',
        trigger: 'Personal Army Oath (2 Aug 1934), sealing Hitler’s absolute dictatorship.',
        desc: 'death of Hindenburg • Führer • Army Oath to the Führer • absolute dictatorship',
        connective:
          'Removed the final constitutional check on Hitler and bound every German soldier personally to obey him.',
        question: 'How did the death of Hindenburg complete Hitler’s dictatorship in August 1934?',
        level_4:
          'Upon the death of Hindenburg on 2 August 1934, Hitler merged President and Chancellor to become supreme Führer and required every soldier to swear the personal Army Oath to the Führer.',
        image: '/images/aqa_germany/l08_b5_hindenburg_funeral_1934.jpg',
        image_alt:
          'Archival August 1934 photograph showing Adolf Hitler walking alongside senior German army generals past mounted honour guards at President Hindenburg’s funeral at Tannenberg',
        caption:
          'Adolf Hitler walking alongside German army commanders at President Hindenburg’s funeral in August 1934, days after soldiers swore their personal oath to the Führer (Public Domain).',
        vss_stat: '2 Aug 1934 Führer • 89.9% Plebiscite Approval',
        vss_html:
          'After the <strong>death of Hindenburg</strong> in August 1934, Hitler declared himself <strong>Führer</strong> and bound soldiers via the personal <strong>Army Oath</strong>, sealing his <strong>dictatorship</strong>.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> One month after the Night of the Long Knives, the final constitutional barrier fell with the <strong>death of Hindenburg</strong> on 2 August 1934. Within hours, Hitler merged President and Chancellor into one supreme title: <strong>Führer</strong> and Reich Chancellor. No institution remained anywhere in Germany with legal power to dismiss him.',
          '<span class="para-ref">[5.2]</span> That afternoon, grateful army commanders ordered every German soldier to swear a solemn personal <strong>Army Oath</strong>. Soldiers swore unconditional obedience not to Germany’s constitution, but directly to Adolf Hitler as <strong>Führer</strong>. In a tightly managed August plebiscite, nearly ninety per cent of voters endorsed the merger. In eighteen ruthless months, Weimar democracy vanished into total <strong>dictatorship</strong>.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'The Reichstag Fire Decree (Reichsgesetzblatt, 28 February 1933)',
        type: 'image',
        image: '/images/aqa_germany/l08_src_a_reichstag_fire_decree_1933.jpg',
        image_alt:
          'Original 28 February 1933 Reichsgesetzblatt official legal gazette printing the Decree of the Reich President for the Protection of People and State',
        caption:
          'Front page of the Reichsgesetzblatt publishing the Reichstag Fire Decree of 28 February 1933, suspending Weimar civil freedoms indefinitely (Public Domain).',
        provenance: 'Official Reichsgesetzblatt statutory promulgation, Berlin, 28 February 1933.',
        question_badge: 'Legal Weapon',
        question: 'Why was the decree printed in Source A arguably even more important for Nazi terror than the Enabling Act?',
        model_answer:
          'Source A permanently suspended fundamental constitutional liberties—free speech, press, assembly, and protection against arrest without trial—giving the Nazis legal cover for concentration camps and police terror until 1945.',
        context:
          'The Reichstag Fire Decree remained in continuous force throughout all twelve years of the Third Reich.',
        discussion_prompt:
          'Why did the Nazis care about publishing decrees like Source A in the official law gazette rather than just seizing power openly?',
      },
      {
        letter: 'B',
        title: 'SPD Leader Otto Wels Defies the Enabling Act (23 March 1933)',
        type: 'text',
        quote:
          'You can take our freedom and our lives, but you cannot take our honour. We German Social Democrats pledge ourselves in this historic hour to the principles of humanity and justice, of freedom and socialism. No Enabling Act gives you the power to destroy ideas that are eternal.',
        provenance:
          'Adapted from SPD Chairman Otto Wels’s speech inside the Kroll Opera House, 23 March 1933.',
        question_badge: 'Democratic Courage',
        question: 'What does Source B reveal about both the courage of SPD deputies and the atmosphere inside the Kroll Opera House?',
        model_answer:
          'Otto Wels’s warning that the Nazis "can take our freedom and our lives" reveals the intense physical threat from armed SA/SS guards inside the chamber, highlighting the extraordinary bravery of the 94 SPD deputies who still voted no.',
        context:
          'Weeks after this speech, the SPD was banned and Wels fled into exile in Prague while thousands of socialists were sent to Dachau.',
        discussion_prompt:
          'Why did the Catholic Centre Party choose to vote for the Enabling Act while the SPD voted against it?',
      },
      {
        letter: 'C',
        title: 'Marinus van der Lubbe at the Leipzig Reichstag Fire Trial (1933)',
        type: 'image',
        image: '/images/aqa_germany/l08_src_c_van_der_lubbe_trial_1933.jpg',
        image_alt:
          'Archival September 1933 courtroom photograph of Dutch bricklayer Marinus van der Lubbe standing flanked by uniformed German police officers during the Reichstag Fire trial in Leipzig',
        caption:
          'Marinus van der Lubbe standing under police guard at the 1933 Leipzig trial; judges acquitted four accused senior Communists, angering Hitler into creating Nazi People’s Courts (Public Domain).',
        provenance: 'Archival press photograph from the Leipzig Supreme Court trial, autumn 1933.',
        question_badge: 'Judicial Turning Point',
        question: 'Why did the verdict of the trial shown in Source C push Hitler to reshape Germany’s legal system?',
        model_answer:
          'Although van der Lubbe was convicted and executed, independent Supreme Court judges acquitted four senior Communists for lack of proof—infuriating Hitler into establishing loyal Nazi People’s Courts for treason.',
        context:
          'Most modern historians conclude van der Lubbe acted alone, though Hitler instantly exploited the blaze as a golden political gift.',
        discussion_prompt:
          'Did it matter politically whether the Nazis actually started the Reichstag Fire or simply exploited it?',
      },
      {
        letter: 'D',
        title: 'Hitler Justifies the Night of the Long Knives to the Reichstag (July 1934)',
        type: 'text',
        quote:
          'If anyone reproaches me and asks why I did not resort to the regular courts of justice, then all I can say is this: in this hour I was responsible for the fate of the German people, and thereby I became the Supreme Judge of the German people.',
        provenance:
          'Adapted from Adolf Hitler’s speech to the Nazi Reichstag on 13 July 1934 justifying the June 1934 purge.',
        question_badge: 'Dictatorial Lawlessness',
        question: 'How does Source D mark a chilling new stage in Hitler’s dictatorship by July 1934?',
        model_answer:
          'By openly admitting murder without trial and calling himself "the Supreme Judge of the German people", Hitler publicly placed his own personal will above German law—and was applauded by conservatives relieved the SA had been crushed.',
        context:
          'President Hindenburg even sent Hitler a telegram thanking him for his "determined action" in crushing treason.',
        discussion_prompt:
          'Why did ordinary Germans and army officers largely accept Hitler executing citizens without trial in June 1934?',
      },
      {
        letter: 'E',
        title: 'The German Armed Forces Personal Oath to the Führer (2 August 1934)',
        type: 'text',
        quote:
          'I swear by God this sacred oath, that I will render unconditional obedience to Adolf Hitler, the Führer of the German Reich and people, Supreme Commander of the Armed Forces, and will be ready as a brave soldier to risk my life at any time for this oath.',
        provenance:
          'Official wording of the Wehrmacht military oath sworn across Germany from 2 August 1934.',
        question_badge: 'Absolute Power',
        question: 'Why was the change in wording in Source E so crucial for securing Hitler’s control over Germany until 1945?',
        model_answer:
          'Unlike the Weimar oath sworn to the democratic constitution, Source E bound every officer and soldier by a sacred personal vow of "unconditional obedience" to Hitler himself, making military opposition feel like personal treason.',
        context:
          'Even in 1943–44 when Germany was clearly losing the Second World War, many conservative generals hesitated to join anti-Hitler plots because of this sacred oath.',
        discussion_prompt:
          'Which did more to lock Hitler’s power permanently in place: the March 1933 Enabling Act or the August 1934 Army Oath?',
      },
    ],
    vocab: [
      { term: 'Reichstag Fire Decree', definition: 'The 28 February 1933 emergency order suspending free speech, press, and assembly and allowing arrest without trial.' },
      { term: 'Enabling Act', definition: 'The March 1933 law passed 444–94 letting Hitler make laws for four years without consulting the Reichstag.' },
      { term: 'Gleichschaltung', definition: 'The Nazi policy of "coordination" bringing state parliaments, courts, unions, and parties under total Nazi control.' },
      { term: 'German Labour Front', definition: 'The Nazi state workers’ organisation (DAF) led by Robert Ley that replaced banned trade unions in May 1933.' },
      { term: 'One-party state', definition: 'The political dictatorship created on 14 July 1933 when all political parties except the Nazi Party were outlawed.' },
      { term: 'Night of the Long Knives', definition: 'The bloody 30 June 1934 SS purge in which Hitler executed SA leader Ernst Röhm and political rivals to win army loyalty.' },
      { term: 'Führer', definition: 'The supreme title meaning "Leader" assumed by Hitler on 2 August 1934 by merging the offices of President and Chancellor.' },
      { term: 'Army Oath', definition: 'The sacred vow of unconditional personal obedience to Adolf Hitler sworn by every German soldier from 2 August 1934.' },
    ],
    vocab_cloze_text:
      'Using the [Reichstag Fire Decree] to jail Communists, Hitler forced through the [Enabling Act] in March 1933. Under [Gleichschaltung], banned trade unions were replaced by the [German Labour Front] and rival parties were outlawed to build a [One-party state]. Finally, the [Night of the Long Knives] tamed the SA before Hindenburg’s death made Hitler supreme [Führer], sealed by the personal [Army Oath].',
    do_now: [
      { stage: 1, question: 'What happened to Nazi Reichstag seats between July 1932 and November 1932?', answer: 'They dropped from 230 seats down to 196 seats', explanation: 'The Nazis lost two million votes and faced bankruptcy before Papen’s deal rescued them.' },
      { stage: 2, question: 'Who served as Germany’s final Weimar Chancellor for 57 days before resigning in late January 1933?', answer: 'General Kurt von Schleicher', explanation: 'Schleicher failed to split the Nazis via Gregor Strasser or win a Reichstag majority.' },
      { stage: 3, question: 'Where did Franz von Papen meet Adolf Hitler secretly on 4 January 1933?', answer: 'At banker Kurt von Schröder’s house in Cologne', explanation: 'Secret backstairs intrigue cleared Nazi debts and planned a Hitler–Papen government.' },
      { stage: 4, question: 'How many Nazis sat in Adolf Hitler’s initial twelve-man cabinet on 30 January 1933?', answer: 'Only three Nazis out of twelve ministers', explanation: 'Papen boasted arrogantly that nine conservative ministers would "box Hitler in".' },
      { stage: 5, question: 'Which vital security force did Nazi minister Hermann Göring take control of on 30 January 1933?', answer: 'The Prussian police', explanation: 'Controlling Prussia’s police gave the Nazis armed authority over two-thirds of Germany.' },
    ],
    quiz: [
      { stage: 1, q: 'Who was arrested inside the burning Reichstag building on the night of 27 February 1933?', options: ['Dutch council communist Marinus van der Lubbe', 'SPD leader Otto Wels', 'SA leader Ernst Röhm', 'General Kurt von Schleicher'], a: 'Dutch council communist Marinus van der Lubbe', explanation: 'Hitler instantly blamed a nationwide Communist conspiracy to extract emergency powers from Hindenburg.' },
      { stage: 1, q: 'What sweeping powers did the Reichstag Fire Decree of 28 February 1933 grant Hitler’s government?', options: ['Suspension of free speech, press, assembly, and authority to arrest opponents without trial', 'Permission to abolish the German Army', 'Merging Germany with Austria immediately', 'Banning the Catholic Church immediately'], a: 'Suspension of free speech, press, assembly, and authority to arrest opponents without trial', explanation: 'Issued under Article 48, the decree let Nazis jail 4,000 Communists before the March election.' },
      { stage: 1, q: 'What share of votes did the Nazi Party win in the 5 March 1933 Reichstag election despite police terror?', options: ['43.9% (still short of an outright 50% majority alone)', '95%', '18%', '2.6%'], a: '43.9% (still short of an outright 50% majority alone)', explanation: 'Even with Communist leaders jailed and radio dominated by Nazis, Hitler still needed DNVP allies for 52%.' },
      { stage: 1, q: 'How did Hermann Göring strengthen Nazi street force in Prussia during February 1933?', options: ['He swore in 50,000 SA and SS stormtroopers as official auxiliary police officers', 'He disbanded the SA completely', 'He invited SPD volunteers into the police', 'He handed Berlin policing to Britain'], a: 'He swore in 50,000 SA and SS stormtroopers as official auxiliary police officers', explanation: 'Turning brownshirts into legal police allowed them to beat and arrest rivals with impunity.' },
      { stage: 2, q: 'Where did Reichstag deputies meet on 23 March 1933 to vote on the Enabling Act?', options: ['The Kroll Opera House in Berlin', 'The National Theatre in Weimar', 'The Munich Beer Hall', 'The Palace of Versailles'], a: 'The Kroll Opera House in Berlin', explanation: 'Because the Reichstag chamber was gutted by fire, deputies met in the SA-ringed Kroll Opera House.' },
      { stage: 2, q: 'What did the March 1933 Enabling Act empower Adolf Hitler to do?', options: ['Pass any law for four years without needing Reichstag approval or President Hindenburg’s signature', 'Serve strictly as Vice-Chancellor under Papen', 'Hold new elections every six months', 'Restore Kaiser Wilhelm II'], a: 'Pass any law for four years without needing Reichstag approval or President Hindenburg’s signature', explanation: 'The Enabling Act legally destroyed parliamentary democracy and formed the bedrock of Nazi dictatorship.' },
      { stage: 2, q: 'Which political party bravely voted against the Enabling Act despite armed SA guards inside the hall?', options: ['The Social Democratic Party (SPD — 94 votes against)', 'The Catholic Centre Party', 'The Nationalist DNVP', 'The German Communist Party (already barred)'], a: 'The Social Democratic Party (SPD — 94 votes against)', explanation: 'Otto Wels and 93 SPD colleagues cast the sole 94 votes against Hitler’s Enabling Act.' },
      { stage: 2, q: 'How did Hitler persuade the Catholic Centre Party to vote for the Enabling Act?', options: ['By promising falsely to protect Catholic schools, churches, and religious freedoms', 'By appointing a Catholic priest as Vice-Chancellor', 'By threatening to join the Communists', 'By promising to cancel the Army Oath'], a: 'By promising falsely to protect Catholic schools, churches, and religious freedoms', explanation: 'Centre deputies trusted Hitler’s temporary promises, helping deliver the required two-thirds majority (444–94).' },
      { stage: 3, q: 'What does the German term "Gleichschaltung" mean?', options: ['"Coordination" or bringing every institution of German society into line under Nazi control', '"Stab in the back"', '"Self-sufficiency"', '"World policy"'], a: '"Coordination" or bringing every institution of German society into line under Nazi control', explanation: 'Gleichschaltung nazified state governments, courts, unions, clubs, and political life in 1933.' },
      { stage: 3, q: 'When Hitler banned independent trade unions on 2 May 1933, what Nazi organisation replaced them?', options: ['The German Labour Front (DAF) led by Robert Ley', 'The League of German Maidens', 'The Confessional Church', 'The Reichsbank'], a: 'The German Labour Front (DAF) led by Robert Ley', explanation: 'The DAF outlawed strikes and collective wage bargaining while placing workers under Nazi supervision.' },
      { stage: 3, q: 'Where did Heinrich Himmler open Germany’s first Nazi concentration camp in March 1933?', options: ['Dachau (near Munich)', 'Auschwitz', 'Kiel', 'Weimar'], a: 'Dachau (near Munich)', explanation: 'Dachau initially held thousands of German political prisoners—Communists, socialists, and unionists.' },
      { stage: 3, q: 'What did the Law Against the Formation of New Parties of 14 July 1933 establish?', options: ['A permanent one-party dictatorship with the Nazi Party as Germany’s sole legal political party', 'A two-party coalition with the SPD', 'Fresh free elections every autumn', 'Independent regional parliaments'], a: 'A permanent one-party dictatorship with the Nazi Party as Germany’s sole legal political party', explanation: 'Within six months of January 1933, every rival German political party had been banned or dissolved.' },
      { stage: 4, q: 'Why did SA leader Ernst Röhm pose a growing danger to Hitler by spring 1934?', options: ['Röhm’s three-million-man SA wanted a radical "second revolution" and to absorb the regular German Army', 'Röhm wanted to restore the Weimar Constitution', 'Röhm secretly joined the British navy', 'Röhm refused to wear a Nazi uniform'], a: 'Röhm’s three-million-man SA wanted a radical "second revolution" and to absorb the regular German Army', explanation: 'Army generals threatened martial law unless Hitler curbed Röhm’s rival paramilitary force.' },
      { stage: 4, q: 'Which Nazi organisation carried out the arrests and executions during the Night of the Long Knives (30 June 1934)?', options: ['Heinrich Himmler’s SS', 'The Hitler Youth', 'The Reich Labour Service', 'The German Labour Front'], a: 'Heinrich Himmler’s SS', explanation: 'Executing the SA leadership elevated Himmler’s black-uniformed SS into an independent elite power.' },
      { stage: 4, q: 'Besides Ernst Röhm and SA officers, which old political rivals did Hitler have murdered during the June 1934 purge?', options: ['Former Chancellor Kurt von Schleicher, Gregor Strasser, and aides of Franz von Papen', 'President Hindenburg and Gustav Stresemann', 'Joseph Goebbels and Hermann Göring', 'Kaiser Wilhelm II'], a: 'Former Chancellor Kurt von Schleicher, Gregor Strasser, and aides of Franz von Papen', explanation: 'Hitler used the purge to settle old scores and warn conservatives like Papen into silent obedience.' },
      { stage: 4, q: 'What crucial support did Hitler secure by sacrificing Ernst Röhm in the Night of the Long Knives?', options: ['The firm loyalty and backing of the German Army generals and President Hindenburg', 'An alliance with the Soviet Union', 'Support from the banned SPD', 'Peace with the League of Nations'], a: 'The firm loyalty and backing of the German Army generals and President Hindenburg', explanation: 'Generals were delighted to see the rival SA broken and quickly backed Hitler’s rise to Führer.' },
      { stage: 5, q: 'What event on 2 August 1934 removed the last constitutional check on Adolf Hitler?', options: ['The death of President Paul von Hindenburg at age eighty-six', 'The burning of the Kroll Opera House', 'The signing of the Young Plan', 'The invasion of Poland'], a: 'The death of President Paul von Hindenburg at age eighty-six', explanation: 'Until his death, Hindenburg remained Head of State and Commander-in-Chief with power to dismiss Hitler.' },
      { stage: 5, q: 'How did Hitler reorganise Germany’s highest political offices hours after Hindenburg died?', options: ['He merged President and Chancellor into one supreme office: Führer and Reich Chancellor', 'He called a free presidential election', 'He handed the presidency to Franz von Papen', 'He restored Kaiser Wilhelm II’s son'], a: 'He merged President and Chancellor into one supreme office: Führer and Reich Chancellor', explanation: 'Combining both roles placed executive, legislative, and supreme military power solely in Hitler’s hands.' },
      { stage: 5, q: 'To whom did every German soldier swear the new Army Oath on 2 August 1934?', options: ['Unconditional personal obedience to Adolf Hitler himself as Führer', 'Loyalty to the Weimar Constitution', 'Loyalty to the elected Reichstag', 'Obedience to Ernst Röhm'], a: 'Unconditional personal obedience to Adolf Hitler himself as Führer', explanation: 'Binding soldiers by a sacred personal vow to Hitler locked military loyalty firmly to the dictator.' },
      { stage: 5, q: 'Roughly what percentage of German voters approved Hitler’s merger of offices in the August 1934 plebiscite?', options: ['Nearly ninety per cent (89.9%)', 'Around thirty-seven per cent', 'Under twenty per cent', 'Exactly fifty per cent'], a: 'Nearly ninety per cent (89.9%)', explanation: 'Backed by total propaganda and fear of the police state, 38 million voters ticked "Ja" in August 1934.' },
    ],
    exam_practice: {
      interpretations: {
        topic: 'how Adolf Hitler established his dictatorship between February 1933 and August 1934',
        interp_a: {
          author: 'Modern Political Historian (2017)',
          provenance: 'Adapted from a university history textbook on the collapse of the Weimar Republic (2017).',
          text: 'Hitler’s dictatorship was built above all through clever legal decrees disguised as constitutional acts. The Reichstag Fire Decree suspended rights legally under Article 48, and the Enabling Act of March 1933 gave Hitler lawful power to ban unions, abolish rival parties, and create a one-party state without provoking an army coup.',
        },
        interp_b: {
          author: 'Modern Military Historian (2020)',
          provenance: 'Adapted from a scholarly study of Nazi terror and the German armed forces published in 2020.',
          text: 'Legal paperwork was only a mask for raw physical terror and ruthless violence. Without 50,000 SA auxiliary police jailing Communists, armed stormtroopers menacing deputies at the Kroll Opera House, Dachau camp, and the bloody murders of the Night of the Long Knives in June 1934, Hitler could never have broken opposition or won the Army Oath.',
        },
      },
      q1: {
        question: 'How does Interpretation B differ from Interpretation A about how Hitler established his dictatorship in 1933–1934? Explain your answer based on what it says in Interpretations A and B. [4 marks]',
        tier_l1:
          'Interpretation A says Hitler used clever laws like the Enabling Act. Interpretation B says laws were just a mask for SA and SS violence and murder.',
        tier_l2:
          'Interpretation A emphasises "clever legal decrees disguised as constitutional acts" such as the Reichstag Fire Decree and Enabling Act to ban unions and parties peacefully. By contrast, Interpretation B argues that legal paperwork was "only a mask for raw physical terror", stressing SA police arrests, threats at the Kroll Opera House, Dachau, and the Night of the Long Knives.',
        tier_l4:
          '<p>Interpretation A argues that Hitler consolidated power primarily through a legalistic strategy—using Article 48’s Reichstag Fire Decree and the Enabling Act to dismantle unions and rival parties lawfully without triggering military resistance. By contrast, Interpretation B contends that legality was merely "a mask for raw physical terror", highlighting SA auxiliary arrests, armed intimidation inside the Kroll Opera House, Dachau concentration camp, and the murders of the Night of the Long Knives as the real drivers of dictatorship.</p>',
      },
      q2: {
        question: 'Why might the authors of Interpretations A and B have a different interpretation about how Hitler established his dictatorship in 1933–1934? Explain your answer using Interpretations A and B and your contextual knowledge. [4 marks]',
        tier_l1:
          'Author A is a political historian focusing on laws and the constitution, whereas Author B is a military historian focusing on terror, police, and the army.',
        tier_l2:
          'The two modern historians differ because they focus on distinct academic specialisms and evidence sets. Author A, writing a political textbook on Weimar’s collapse, studies constitutional decrees like Article 48 and the Enabling Act to explain why conservative elites accepted Hitler. Author B, a military historian studying terror and the army, concentrates on armed force, the SA, the SS purge of 1934, and the Wehrmacht oath.',
        tier_l4:
          '<p>Although both authors are modern academic historians writing with full archival access, they reach different emphases because of their differing research focus and chosen historical lenses. As a political historian examining Weimar’s constitutional collapse, Author A concentrates on statutory mechanisms—the Reichstag Fire Decree and Enabling Act—that reassured law-abiding civil servants and prevented an army revolt. Conversely, as a military historian researching force and the armed forces, Author B foregrounds armed violence—SA intimidation, Dachau, and the June 1934 purge—as the decisive engine behind Nazi control.</p>',
      },
      q3: {
        question: 'Which interpretation gives the more convincing opinion about how Hitler established his dictatorship in 1933–1934? Explain your answer based on your contextual knowledge and what it says in Interpretations A and B. [8 marks]',
        tier_l1:
          'Both are partly right because Hitler needed laws AND violence, but Interpretation B is more convincing because the Enabling Act only passed when armed SA men threatened deputies.',
        tier_l2:
          'Interpretation A rightly highlights how legal tools like the Reichstag Fire Decree, March 1933 Enabling Act, and July 1933 party ban reassured conservative civil servants and judges. However, Interpretation B is more convincing overall because every "legal" step depended on naked violence: Göring’s 50,000 SA auxiliary police jailed 4,000 Communists, armed brownshirts surrounded the Kroll Opera House during the Enabling Act vote, and Hitler openly broke all law by murdering Ernst Röhm and rivals in June 1934.',
        tier_l4:
          '<p>Interpretation A rightly explains why Germany’s conservative bureaucracy, judges, and middle classes accepted Nazi dictatorship so smoothly. Issuing the Reichstag Fire Decree under Article 48, securing a 444–94 two-thirds Enabling Act vote, and passing formal Gleichschaltung laws in May–July 1933 gave Nazi rule a comforting veneer of legality that discouraged resistance and reassured President Hindenburg.</p><p>However, Interpretation B offers the more convincing overall judgement because every legal milestone rested directly on prior physical terror. The Enabling Act only passed because 50,000 SA auxiliary police had already arrested 4,000 Communists—barring 81 KPD deputies from voting—while armed SA/SS guards chanted death threats inside the Kroll Opera House. Moreover, when legal methods could not tame Ernst Röhm’s three-million-man SA, Hitler abandoned legality altogether in the bloody Night of the Long Knives (30 June 1934), murdering over 85 people without trial to secure army support and the August 1934 Army Oath. Legality was the disguise; terror was the decisive engine.</p>',
      },
      q4: {
        question: 'Describe two ways in which Hitler eliminated political opposition between March and July 1933. [4 marks]',
        feature1_model:
          'First, after passing the March 1933 Enabling Act, SA squads raided and banned independent trade unions on 2 May 1933, confiscating their funds, outlawing strikes, and forcing workers into the Nazi German Labour Front (DAF).',
        feature2_model:
          'Second, the Nazis banned the Social Democratic Party (SPD) in June, pressured other parties to dissolve, and passed the Law Against the Formation of New Parties on 14 July 1933 making the NSDAP Germany’s sole legal party.',
      },
      q6: {
        question: 'Which of the following was the more important step in establishing Hitler’s dictatorship between 1933 and 1934: • the Enabling Act (March 1933) • the Night of the Long Knives (June 1934)? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['the Enabling Act (March 1933)', 'the Night of the Long Knives (June 1934)'],
        tier_l1:
          'The Enabling Act let Hitler pass any law without parliament so he banned unions and other parties. The Night of the Long Knives killed Ernst Röhm so the army backed Hitler.',
        tier_l2:
          'The Enabling Act (23 March 1933) passed 444–94 and gave Hitler four years of total law-making power without the Reichstag, enabling Gleichschaltung—banning trade unions in May 1933 and rival political parties in July 1933. Meanwhile, the Night of the Long Knives (30 June 1934) eliminated Ernst Röhm’s rival three-million-man SA, elevated Himmler’s SS, and won the German Army’s loyalty ahead of the August 1934 Army Oath.',
        tier_l4:
          '<p>The Enabling Act of 23 March 1933 was the legal cornerstone that destroyed Weimar democracy. Passed by 444 votes to 94 after Communists were barred and Centre Party deputies won over, it freed Hitler from needing Reichstag approval or President Hindenburg’s Article 48 decrees for four years. Armed with this blanket authority, Hitler swiftly executed Gleichschaltung: abolishing state parliaments, banning independent trade unions on 2 May 1933 in favour of the DAF, and outlawing all rival political parties by 14 July 1933 to construct a one-party state.</p><p>The Night of the Long Knives on 30 June 1934, however, resolved the single remaining threat capable of toppling Hitler—an army coup provoked by his own SA. Ernst Röhm’s three million stormtroopers demanded a radical "second revolution" to absorb the regular German Army. By sending Himmler’s SS to murder Röhm, former Chancellor Schleicher, and dozens of rivals without trial, Hitler proved he stood above the law, tamed the SA, elevated the SS, and secured the gratitude of army generals—paving the way directly for the August 1934 merger of President and Chancellor and the personal Army Oath to the Führer.</p><p>Overall, the Enabling Act was the more important foundational step because it destroyed every democratic rival and gave Hitler total control of the German state machinery within months of taking office. Without the Enabling Act’s one-party power base, Hitler could never have openly executed senior citizens in June 1934 and declared himself "Supreme Judge" without facing immediate impeachment or arrest.</p>',
      },
    },
    four_corners: {
      prompt: 'Which single milestone between 1933 and 1934 truly locked Hitler’s dictatorship beyond reversal?',
      corners: [
        { label: 'Reichstag Fire Decree', summary: 'Suspended civil rights permanently and jailed 4,000 Communists.' },
        { label: 'Enabling Act (Mar 1933)', summary: 'Gave Hitler total law-making power to ban unions and all rival parties.' },
        { label: 'Long Knives (Jun 1934)', summary: 'Crushed Röhm’s SA, elevated the SS, and won army generals’ backing.' },
        { label: 'Army Oath (Aug 1934)', summary: 'Merged President + Chancellor and bound every soldier to the Führer.' },
      ],
    },
  },
];

module.exports = { KT2_LESSONS };
