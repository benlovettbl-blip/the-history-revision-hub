/**
 * Part 3 (KT3) Lesson Data (Lessons 9–12)
 * AQA GCSE (9–1) History Paper 1 Section A (8145/1A/D):
 * America, 1920–1973: Opportunity and inequality
 */

const KT3_LESSONS = [
  // ==========================================================================
  // LESSON 9 (KT 3.1): Post-War Affluence, Teenage Culture & McCarthyism (1945–1960)
  // ==========================================================================
  {
    id: 'aqa_america_opportunity_l09',
    num: '09',
    ktNum: 3,
    prefix: 'KT 3.1',
    thematic_strand: 'Suburban Affluence, Youth Culture & Cold War Paranoia',
    title: 'KT 3.1: Post-War Affluence, Teenage Culture & McCarthyism (1945–1960)',
    enquiry: 'Why did 1950s America combine booming consumer prosperity with anxious fears of youth rebellion and Communism?',
    datesBadge: '1945–1960',
    topicLabel: 'Part 3 (KT3): Post-war America, 1945–1973',
    specification_anchor:
      '3.1 Post-war affluence, teenage culture, and McCarthyism: post-war economic boom, consumer society, suburbs (Levittown), the ‘American Dream’, and teenage culture; McCarthyism and the Second Red Scare: fear of Communism, HUAC, Alger Hiss, the Rosenbergs, and Senator Joseph McCarthy.',
    learning_objective:
      'Explain how consumer spending, suburban Levittown homes, and teenage culture reshaped post-war society, and evaluate how fear of Communism fuelled HUAC investigations and McCarthyism.',
    banner_image: '/images/aqa_america_opportunity/l09_banner_levittown_1950s.jpg',
    banner_caption:
      'Aerial view of uniform suburban family homes and curving roads in Levittown, Pennsylvania during the 1950s housing boom (Public Domain).',
    cameo_image: '/images/aqa_america_opportunity/l09_cameo_1950s_television_family.jpg',
    cameo_caption:
      'Middle-class American family watching television together in 1958; by 1960, nearly ninety per cent of homes owned a television set (Public Domain).',
    bridges: ['Post-War Boom', 'Suburbs & Dream', 'Teenage Culture', 'Second Red Scare', 'McCarthyism Fall'],
    stages: [
      {
        stage: 1,
        date: '1945–1960',
        title: 'The Post-War Economic Boom & Consumer Society',
        tag: '📺 AFFLUENT CONSUMERISM',
        actor: 'Returning Veterans, Factory Earners & Television Advertisers',
        trigger: 'Wartime savings, GI Bill education grants, and cheap energy powered fifteen years of soaring consumer spending.',
        desc: 'post-war economic boom • consumer society • television • GI Bill',
        connective:
          'Created the world’s largest middle class while widening gaps for excluded rural and minority households.',
        question: 'What fuelled America’s post-war economic boom and new consumer society?',
        level_4:
          'Backed by $140 billion in wartime savings and the 1944 GI Bill’s college and mortgage loans, Americans drove a post-war economic boom and consumer society—buying sixty million cars and putting television sets in nearly ninety per cent of homes by 1960.',
        image: '/images/aqa_america_opportunity/l09_b1_1950s_supermarket.jpg',
        image_alt: 'Archival 1955 photograph of an American shopper pushing a trolley past stacked shelves inside a modern supermarket',
        caption: 'Brightly lit supermarket aisles in 1955 symbolising America’s post-war consumer society of frozen foods, packaged goods, and rising wages (LOC, Public Domain).',
        vss_stat: '87% TV Ownership • GI Bill Loans',
        vss_html:
          'Wartime savings and the GI Bill ignited a <strong>post-war economic boom</strong> and comfortable <strong>consumer society</strong> centred on televisions, cars, and supermarkets.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Unlike war-battered Europe, the United States emerged from 1945 richer than ever. Households held one hundred and forty billion dollars in unspent wartime savings. Congress also passed the 1944 GI Bill, paying college tuition and cheap mortgages for nearly eight million veterans. Together, this spending launched a booming <strong>post-war economic boom</strong> that doubled average incomes by 1960.',
          '<span class="para-ref">[1.2]</span> Rapidly, America became the world’s premier <strong>consumer society</strong>. Families stocked brightly lit supermarkets for frozen dinners and drove sixty million chrome-trimmed cars along new highways. Nearly ninety per cent of homes owned television sets by 1960. Still, affluence bypassed roughly one in four Americans, heavily concentrated on neglected farms and inner cities.',
        ],
      },
      {
        stage: 2,
        date: '1947–1960',
        title: 'Suburbs, Levittown & the ‘American Dream’',
        tag: '🏡 MASS-PRODUCED HOMES',
        actor: 'William Levitt, Suburban Middle-Class Families & Excluded Black Veterans',
        trigger: 'Assembly-line building turned farmland into identical affordable estates while racial covenants kept suburbs white.',
        desc: 'suburbs • Levittown • American Dream • segregation',
        connective:
          'Delivered spacious home ownership to white middle-class families while locking Black Americans into underfunded city centres.',
        question: 'How did Levittown suburbs show both prosperity and inequality?',
        level_4:
          'Builder William Levitt used assembly-line methods to construct seventeen thousand affordable homes in Levittown, embodying the ‘American Dream’ of a house, lawn, and car—yet strict "whites-only" covenants excluded Black veterans from buying.',
        image: '/images/aqa_america_opportunity/l09_ex_suburban_car_1950s.jpg',
        image_alt: '1950s colour photograph of spacious self-serve counters inside Bergs Supermarket serving car-owning suburban shoppers',
        caption: 'Self-service grocery counters in 1950 built for car-owning suburban households chasing the post-war American Dream (Public Domain).',
        vss_stat: '17,400 Levittown Homes • Whites-Only Covenants',
        vss_html:
          'Mass-built <strong>suburbs</strong> like <strong>Levittown</strong> sold the white middle-class <strong>American Dream</strong> while housing covenants shut Black families out.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Home ownership moved from luxury to expectation inside booming new <strong>suburbs</strong>. Borrowing Henry Ford’s assembly-line logic, builder William Levitt divided construction on New York’s Long Island into twenty-seven timed steps, finishing thirty houses a day. His flagship estate, <strong>Levittown</strong>, expanded to seventeen thousand four hundred identical Cape Cod homes priced at eight thousand dollars—with washing machines and manicured lawns included.',
          '<span class="para-ref">[2.2]</span> To white office clerks and factory veterans, this quiet neighbourhood embodied the <strong>American Dream</strong>: family safety, two cars, and good suburban schools. Yet federal mortgage rules reinforced residential segregation. Levittown deeds barred sales to Black families until the late 1960s, leaving millions of African American veterans excluded from suburban wealth and confined to neglected city districts.',
        ],
      },
      {
        stage: 3,
        date: '1950–1960',
        title: 'Teenage Culture, Rock ’n’ Roll & Generational Tension',
        tag: '🎸 TEENAGE REBELLION',
        actor: 'Elvis Presley, Little Richard, Chuck Berry & American High-Schoolers',
        trigger: 'Pocket money, cars, and Rhythm & Blues beats gave young people their own distinct identity for the first time.',
        desc: 'teenage culture • rock ’n’ roll • Elvis Presley • Little Richard',
        connective:
          'Challenged cautious parental values while borrowing heavily from African American rhythm and blues traditions.',
        question: 'Why did 1950s teenage culture excite youth yet alarm parents?',
        level_4:
          'Longer schooling and $10 billion in annual spending money fuelled a distinct teenage culture of drive-in cinemas, leather jackets, and rock ’n’ roll stars like Little Richard and Elvis Presley, shocking elders who feared youth delinquency.',
        image: '/images/aqa_america_opportunity/l09_b3_1950s_teenagers.jpg',
        image_alt: '1957 promotional publicity portrait of pioneering Black rock ’n’ roll singer Little Richard wearing a wide-collared suit',
        caption: 'Pioneering rock ’n’ roll star Little Richard in 1957; his high-energy music fused Black rhythm and blues into mainstream 1950s teenage culture (Public Domain).',
        vss_stat: '$10bn Youth Spending • Rock ’n’ Roll',
        vss_html:
          'Longer schooling and independent spending powered a rebellious 1950s <strong>teenage culture</strong> driven by <strong>rock ’n’ roll</strong> and car freedoms.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Prosperity also invented modern <strong>teenage culture</strong>. Because fewer fifteen-year-olds needed full-time jobs to support parents, more teenagers stayed in high school until eighteen and held around ten billion dollars a year in combined pocket money. Equipped with transistor radios and family cars, youths gathered at milk bars, bowling alleys, and drive-in cinemas away from adult supervision.',
          '<span class="para-ref">[3.2]</span> Nothing divided generations more sharply than rock ’n’ roll music. Blending Black rhythm and blues with country guitar, African American innovators like Chuck Berry and Little Richard—alongside white superstar Elvis Presley—electrified white and Black teenagers alike. While films like James Dean’s <em>Rebel Without a Cause</em> (1955) mirrored teenage angst, shocked pastors and parents condemned the dancing as immoral and feared rising youth crime.',
        ],
      },
      {
        stage: 4,
        date: '1947–1953',
        title: 'The Second Red Scare: Communism, HUAC, Hiss & the Rosenbergs',
        tag: '🕵️ SPY PANIC & HUAC',
        actor: 'HUAC Investigators, Hollywood Blacklist Victims, Alger Hiss & the Rosenbergs',
        trigger: 'Soviet atomic tests, China turning Communist, and dramatic spy trials turned Cold War rivalry into domestic panic.',
        desc: 'Second Red Scare • Communism • HUAC • Alger Hiss • Rosenbergs',
        connective:
          'Purged suspected leftists from Hollywood, universities, and federal offices while proving fertile ground for Joseph McCarthy.',
        question: 'Why did fear of Communism produce HUAC hunts and high-profile spy trials by 1953?',
        level_4:
          'Soviet expansion, the 1949 atomic bomb, and China’s revolution sparked a Second Red Scare; HUAC jailed ten Hollywood writers and blacklisted hundreds, ex-official Alger Hiss was jailed for perjury, and Julius and Ethel Rosenberg were executed in 1953.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive Cold War Panic',
          title: 'How the Second Red Scare Escalated (1947–1954)',
          default_index: 0,
          caption: 'Follow the four linked shocks that turned Cold War anxiety into a domestic witch-hunt.',
          so_what: 'Genuine espionage cases like Klaus Fuchs and Julius Rosenberg convinced millions of voters that traitors lurked everywhere, empowering Joseph McCarthy.',
          steps: [
            {
              tab_label: '1. Global Shocks',
              date: '1949–1950',
              badge: 'Soviet A-Bomb',
              color: '#dc2626',
              title: 'Loss of China & Nuclear Monopoly',
              prose: 'Within months in 1949, Stalin tested an atomic bomb and Mao’s Communists won China, followed by the 1950 Korean War, convincing Americans that traitors had leaked secrets.',
            },
            {
              tab_label: '2. HUAC & Hollywood',
              date: '1947 Onwards',
              badge: 'Blacklists',
              color: '#b45309',
              title: 'House Un-American Activities Committee',
              prose: 'HUAC grilled actors and screenwriters on Communist links; the "Hollywood Ten" went to prison for refusing to name colleagues, and over three hundred artists were blacklisted.',
            },
            {
              tab_label: '3. Alger Hiss',
              date: '1948–1950',
              badge: 'Pumpkin Papers',
              color: '#0284c7',
              title: 'State Official Convicted',
              prose: 'Former communist Whittaker Chambers accused respected diplomat Alger Hiss of spying; hidden microfilms sealed Hiss’s 1950 perjury conviction, boosting Congressman Richard Nixon’s fame.',
            },
            {
              tab_label: '4. The Rosenbergs',
              date: '1951–1953',
              badge: 'Electric Chair',
              color: '#7c3aed',
              title: 'Atomic Spy Trial & Execution',
              prose: 'Arrested for passing atomic bomb sketches to Moscow, Julius and Ethel Rosenberg were executed in June 1953 despite global clemency pleas—later files proved Julius’s role while Ethel’s remains contested.',
            },
          ],
        },
        vss_stat: 'Hollywood Ten Jailed • 1953 Executions',
        vss_html:
          'Cold War fear of <strong>Communism</strong> sparked the <strong>Second Red Scare</strong>, driving <strong>HUAC</strong> blacklists alongside the trials of <strong>Alger Hiss</strong> and the <strong>Rosenbergs</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Beneath suburban optimism lurked acute fear of <strong>Communism</strong>. Soviet troops held Eastern Europe, Moscow tested an atomic bomb in 1949, and Mao’s Communists won China. Panic swept Washington in a <strong>Second Red Scare</strong>. President Truman ordered strict federal loyalty checks. Meanwhile, Congress’s House Un-American Activities Committee (<strong>HUAC</strong>) jailed the "Hollywood Ten" writers and blacklisted hundreds of film artists.',
          '<span class="para-ref">[4.2]</span> Two sensational spy trials deepened terror. In 1950, State Department official <strong>Alger Hiss</strong> went to prison for perjury after microfilms hid inside a Maryland pumpkin linked him to Soviet agents. Worse still, Jewish couple Julius and Ethel <strong>Rosenberg</strong> were convicted of leaking atomic secrets to Moscow. Their June 1953 execution showed how fiercely Cold War panic shaped justice.',
        ],
      },
      {
        stage: 5,
        date: '1950–1954',
        title: 'Senator Joseph McCarthy & the Collapse of McCarthyism',
        tag: '📋 TELEVISED WITCH-HUNT',
        actor: 'Senator Joseph McCarthy, Senator Margaret Chase Smith & Journalist Edward R. Murrow',
        trigger: 'McCarthy’s unverified lists terrified politicians until televised 1954 hearings exposed his bullying publicly.',
        desc: 'Joseph McCarthy • McCarthyism • Second Red Scare • Army hearings',
        connective:
          'Ended McCarthy’s personal career in disgrace, yet left anti-communist suspicion entrenched across US politics.',
        question: 'How did Senator Joseph McCarthy rise—and why fall by 1954?',
        level_4:
          'Wisconsin Senator Joseph McCarthy sparked McCarthyism by waving a claimed list of 205 State Department Communists in 1950, ruining careers without proof until 1954 televised Army hearings and Edward R. Murrow exposed his bullying.',
        image: '/images/aqa_america_opportunity/l09_b4_mccarthy_hearings_1954.jpg',
        image_alt: 'Senator Joseph McCarthy seated beside counsel Roy Cohn listening during the 1954 Army-McCarthy congressional hearings in Washington',
        caption: 'Senator Joseph McCarthy (right) and aide Roy Cohn at the 1954 Army-McCarthy hearings, where live television exposed his reckless accusations (LOC, Public Domain).',
        vss_stat: '205 Claimed Spies • 1954 Senate Censure',
        vss_html:
          '<strong>Joseph McCarthy</strong>’s smear tactics defined <strong>McCarthyism</strong> until live 1954 television hearings broke his grip on Washington.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Exploiting this fear, Wisconsin Senator <strong>Joseph McCarthy</strong> addressed a women’s club in February 1950. He waved a paper claiming to list two hundred and five secret Communists inside the State Department. Though his figures kept changing without proving a real spy ring, <strong>McCarthyism</strong> silenced terrified politicians. Thousands of teachers, librarians, and diplomats lost careers.',
          '<span class="para-ref">[5.2]</span> Brave figures like Republican Senator Margaret Chase Smith warned against smear politics as early as 1950. McCarthy finally overreached in spring 1954 by accusing the US Army itself of hiding spies. Twenty million homes watched the live televised hearings and Edward R. Murrow’s sharp broadcasts expose an unshaven bully. Censured by the Senate in December 1954, McCarthy faded in disgrace.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Homebuyer & Covenant Clauses in Levittown, Long Island (1948–1951)',
        type: 'text',
        quote:
          'Every house sits neatly on its curved lane with built-in washing machine, green lawn, and easy GI mortgage payments under sixty dollars monthly. Yet clause twenty-five of our lease still states plainly that no dwelling may be used or occupied by any person other than members of the Caucasian race.',
        provenance: 'Adapted from Levittown sales brochures and original restrictive deed covenants, New York, 1948–1951.',
        question_badge: 'Historical Paradox',
        question: 'What contradiction about the 1950s ‘American Dream’ does Source A expose?',
        model_answer:
          'Source A exposes how Levittown offered generous modern comfort and affordable home ownership to white veterans while deliberately barring African American families through explicit racial lease clauses.',
        context:
          'When the first Black family moved into Levittown, Pennsylvania in 1957, angry white mobs stoned their house until state police intervened.',
        discussion_prompt:
          'Why did federal housing agencies quietly support white-only suburban restrictions like Source A for nearly two decades after 1945?',
      },
      {
        letter: 'B',
        title: 'Actor Ronald Reagan Testifying Before HUAC (October 1947)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l09_src_b_huac_hearings.jpg',
        image_alt: 'Future president and film star Ronald Reagan leaning toward desk microphones while testifying before the House Un-American Activities Committee in 1947',
        caption: 'Screen Actors Guild president Ronald Reagan testifying before HUAC in October 1947 during hearings into alleged Communist influence in Hollywood (LOC, Public Domain).',
        provenance: 'Congressional press photograph of Screen Actors Guild leader Ronald Reagan testifying to HUAC, Washington DC, October 1947.',
        question_badge: 'Source Inference',
        question: 'What does Source B reveal about the reach and seriousness of HUAC’s anti-Communist hunt?',
        model_answer:
          'Source B shows even famous Hollywood figures compelled before federal microphones in Washington, demonstrating how Cold War suspicion turned American entertainment into an ideological battleground.',
        context:
          'While friendly witnesses like Reagan cooperated, ten screenwriters and directors—the "Hollywood Ten"—refused to answer HUAC’s political questions and were jailed for contempt.',
        discussion_prompt:
          'Why did Congress spend weeks investigating Hollywood screenwriters when atomic secrets lay inside military laboratories?',
      },
      {
        letter: 'C',
        title: 'A 1956 Newspaper Editorial Condemning Rock ’n’ Roll and Teenage Culture',
        type: 'text',
        quote:
          'Night after night our high-schoolers abandon tidy family parlours to cruise burger stands in loud motor cars, playing jungle rhythms by wild electric singers. Unless parents and town councils curb this reckless teenage independence, respect for church and authority will vanish.',
        provenance: 'Adapted from conservative small-town newspaper letters criticizing rock ’n’ roll and youth freedom, 1956.',
        question_badge: 'Social Attitudes',
        question: 'Why did many older Americans react so anxiously to 1950s teenage culture as shown in Source C?',
        model_answer:
          'Conservative adults feared cars, spending money, and cross-racial rock ’n’ roll gave teenagers independent social spaces outside parental, religious, and racial boundaries.',
        context:
          'High-school graduation rates climbed past sixty per cent by 1960, making teenagers a recognised demographic group targeted directly by clothes, soda, and record firms.',
        discussion_prompt:
          'Notice the phrase "jungle rhythms" in Source C: what does that language reveal about racial prejudice inside white parental opposition to rock ’n’ roll?',
      },
      {
        letter: 'D',
        title: 'Julius and Ethel Rosenberg Inside a Prison Van (1951)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l09_src_d_rosenberg_rally_1953.jpg',
        image_alt: 'Julius and Ethel Rosenberg sitting separated by a wire mesh screen inside a US Marshal prison vehicle after their espionage conviction',
        caption: 'Julius and Ethel Rosenberg inside a prison van after their 1951 conviction for passing atomic secrets to the USSR; both were executed in 1953 (LOC, Public Domain).',
        provenance: 'Press photograph of Julius and Ethel Rosenberg following their federal espionage trial in New York, 1951.',
        question_badge: 'Cold War Context',
        question: 'Why did the case shown in Source D intensify anti-Communist panic across the United States?',
        model_answer:
          'Convicting an ordinary American couple of leaking atomic secrets to Stalin convinced frightened citizens that domestic traitors existed inside everyday neighbourhoods, hardening support for harsh purges and McCarthyism.',
        context:
          'Despite appeals from Albert Einstein and Pope Pius XII, President Eisenhower refused clemency, making the Rosenbergs the only US civilians executed for Cold War espionage.',
        discussion_prompt:
          'Why did the execution of Ethel Rosenberg remain far more controversial among historians than that of her husband Julius?',
      },
      {
        letter: 'E',
        title: 'Senator Margaret Chase Smith’s "Declaration of Conscience" (June 1950)',
        type: 'text',
        quote:
          'Those of us who shout loudest about Americanism in making character assassinations are all too frequently those who ignore the basic principles of Americanism: the right to criticize, the right to hold unpopular beliefs, and the right of independent thought.',
        provenance: 'Excerpt from Republican Senator Margaret Chase Smith’s Senate speech rebuking McCarthy’s smear tactics, 1 June 1950.',
        question_badge: 'Author’s Purpose',
        question: 'Why was Margaret Chase Smith’s warning in Source E remarkable at the height of McCarthyism?',
        model_answer:
          'Source E shows a lone Republican Senator risking political backlash inside her own party to defend constitutional free speech and warn that McCarthy’s reckless accusations damaged democracy itself.',
        context:
          'Only six fellow Republican senators signed Margaret Chase Smith’s declaration in 1950; most colleagues waited four years until McCarthy attacked the Army before censuring him.',
        discussion_prompt:
          'Why did almost every other senator stay silent about McCarthy between 1950 and early 1954?',
      },
    ],
    vocab: [
      { term: 'Consumer society', definition: 'Post-war culture built around buying cars, televisions, fridges, and household goods using rising wages and credit.' },
      { term: 'Levittown', definition: 'Giant post-war housing estate built using assembly-line methods, symbolising affordable white middle-class suburban life.' },
      { term: 'American Dream', definition: 'Belief that hard work guaranteed every family upward mobility, home ownership, cars, and comfortable living.' },
      { term: 'Teenage culture', definition: 'Distinct 1950s youth identity shaped by high schools, pocket money, cars, rock ’n’ roll, and drive-in cinemas.' },
      { term: 'Second Red Scare', definition: 'Fierce post-1947 anti-Communist panic triggered by Soviet expansion, spy trials, and nuclear rivalry.' },
      { term: 'HUAC', definition: 'House Un-American Activities Committee, a congressional body hunting suspected Communists in Hollywood, unions, and government.' },
      { term: 'Alger Hiss', definition: 'Former US diplomat jailed for perjury in 1950 over hidden microfilms, deepening fears of Soviet spies inside Washington.' },
      { term: 'McCarthyism', definition: 'Reckless anti-Communist smear campaign led by Senator Joseph McCarthy (1950–1954), accusing citizens without solid evidence.' },
    ],
    vocab_cloze_text:
      'During the 1950s [Consumer society], assembly-built suburbs like [Levittown] packaged the [American Dream] while youths created a rebellious [Teenage culture]. Yet Cold War fears triggered a [Second Red Scare], driving [HUAC] probes, the conviction of [Alger Hiss], and Senator Joseph McCarthy’s reckless [McCarthyism].',
    do_now: [
      { stage: 1, question: 'How did the March 1941 Lend-Lease Act help end the Great Depression?', answer: '$50bn of Allied war orders revived US factories', explanation: 'Britain and the USSR bought massive quantities of tanks, ships, and food.' },
      { stage: 1, question: 'Roughly how low did US unemployment fall by 1944 during full wartime production?', answer: 'Around 1.2 per cent', explanation: 'Seventeen million civilian jobs wiped out leftover 1930s unemployment.' },
      { stage: 2, question: 'What hourly wage gap did female "Rosie the Riveter" factory workers face?', answer: 'Around 60 per cent of male hourly pay', explanation: 'Women mastered skilled heavy work yet faced lower pay and 1945 layoffs.' },
      { stage: 2, question: 'Which 1941 presidential order banned discrimination in defence industries?', answer: 'Executive Order 8802', explanation: 'A. Philip Randolph’s threat of a Washington march forced FDR to act.' },
      { stage: 3, question: 'What did the "Double V" campaign launched in 1942 demand?', answer: 'Victory over fascism abroad and racism at home', explanation: 'Black newspapers linked the war against Nazism to ending Jim Crow.' },
      { stage: 3, question: 'Why did eighty-five million Americans pack cinemas weekly during the 1930s?', answer: 'Cheap 25-cent escapism from Depression gloom', explanation: 'Musicals, cartoons, and swing radio offered brief emotional relief.' },
      { stage: 4, question: 'Name two New Deal Alphabet Agencies that hired millions of jobless workers.', answer: 'The CCC and the WPA', explanation: 'Combined they employed over eleven million youths, builders, and artists.' },
      { stage: 4, question: 'Which 1935 law introduced America’s first national old-age pensions?', answer: 'The Social Security Act', explanation: 'Guided by Frances Perkins, though farm and domestic workers were excluded.' },
      { stage: 5, question: 'How did the Supreme Court challenge FDR’s First New Deal in 1935–1936?', answer: 'Struck down the NRA and AAA as unconstitutional', explanation: 'Judges argued federal agencies exceeded powers over state commerce.' },
      { stage: 5, question: 'What tragedy in 1943 showed sharp racial tension inside northern wartime boomtowns?', answer: 'The Detroit race riots (killing 34 people)', explanation: 'Severe housing competition sparked violent clashes in crowded industrial cities.' },
    ],
    quiz: [
      { stage: 1, q: 'How did the 1944 GI Bill help spark America’s post-war economic boom?', options: ['College tuition and cheap mortgages for eight million veterans', 'Raised tariffs on all suburban homes', 'Closed down television factories', 'Paid farmers to leave land empty'], a: 'College tuition and cheap mortgages for eight million veterans', explanation: 'Trained graduates and veteran homeowners poured money into suburbs and goods.' },
      { stage: 1, q: 'Roughly what proportion of American households owned a television set by 1960?', options: ['Nearly ninety per cent', 'Twenty per cent', 'Thirty-five per cent', 'Five per cent'], a: 'Nearly ninety per cent', explanation: 'Television adverts fuelled consumer desires across almost every living room.' },
      { stage: 1, q: 'What serious inequality lay hidden beneath 1950s consumer affluence?', options: ['Roughly one in four Americans remained poor', 'Cars cost more than houses', 'Suburban supermarkets banned frozen food', 'Only generals earned regular wages'], a: 'Roughly one in four Americans remained poor', explanation: 'Prosperity bypassed millions on neglected farms and inner cities.' },
      { stage: 1, q: 'How much in unspent wartime savings did US households hold by 1945?', options: ['Over $140 billion', '$500 million', '$2 billion', 'Nothing due to inflation'], a: 'Over $140 billion', explanation: 'Years of wartime rationing left savings ready to flood shops once peace returned.' },
      { stage: 2, q: 'How did builder William Levitt make suburban houses in Levittown affordable?', options: ['Applied Henry Ford’s assembly-line division of labour to finish thirty houses a day', 'Built homes from recycled tin Hooverville scraps', 'Made buyers assemble roofs themselves without pay', 'Used forced prison gangs'], a: 'Applied Henry Ford’s assembly-line division of labour to finish thirty houses a day', explanation: 'Standardised construction built 17,400 Long Island homes rapidly for $8,000 each.' },
      { stage: 2, q: 'How did Levittown’s sales deeds enforce racial inequality?', options: ['Barred sales to Black families', 'Black buyers received double mortgages', 'Suburbs banned European immigrants', 'Only farmers could buy suburban plots'], a: 'Barred sales to Black families', explanation: 'Whites-only deeds excluded Black veterans from accumulating suburban home wealth.' },
      { stage: 2, q: 'What did the 1950s ‘American Dream’ promise middle-class families?', options: ['A modern suburban home, manicured lawn, family car, and modern appliances', 'Joining the Communist Party peacefully', 'Moving back to Depression wheat farms', 'Sharing tiny city tenements forever'], a: 'A modern suburban home, manicured lawn, family car, and modern appliances', explanation: 'Magazine adverts presented nuclear family suburban life as the ideal standard.' },
      { stage: 2, q: 'How many identical Cape Cod homes did William Levitt build across Levittown on Long Island?', options: ['Seventeen thousand four hundred homes', 'Five hundred homes', 'Fifty homes', 'One million homes'], a: 'Seventeen thousand four hundred homes', explanation: 'Assembly-line building turned farmland into sprawling middle-class suburbs.' },
      { stage: 3, q: 'Roughly how much combined pocket money did American teenagers spend annually by the late 1950s?', options: ['Around $10 billion', '$50 million', '$100,000', 'Nothing, as all worked unpaid'], a: 'Around $10 billion', explanation: 'Rising allowances turned teenagers into a powerful consumer market for records and cars.' },
      { stage: 3, q: 'Which musical style electrified 1950s teenage culture by blending Black rhythm and blues with country guitar?', options: ['Rock ’n’ roll', 'Silent cinema scores', 'Classical opera', 'Medieval chants'], a: 'Rock ’n’ roll', explanation: 'Stars like Little Richard, Chuck Berry, and Elvis Presley drew fierce adult criticism.' },
      { stage: 3, q: 'Which 1955 film starring James Dean symbolised teenage frustration with older parents?', options: ['Rebel Without a Cause', 'The Grapes of Wrath', 'Snow White', 'The Jazz Singer'], a: 'Rebel Without a Cause', explanation: 'James Dean captured generational alienation in suburban America.' },
      { stage: 3, q: 'Why did shocked pastors and parents condemn 1950s teenage culture?', options: ['Condemned dancing as immoral and feared youth crime', 'Tickets cost five hundred dollars each', 'Radios were banned in suburbs', 'Only older adults liked Little Richard'], a: 'Condemned dancing as immoral and feared youth crime', explanation: 'Youth culture challenged traditional authority and suburban conformity.' },
      { stage: 4, q: 'Which 1949 global shocks suddenly intensified America’s Second Red Scare?', options: ['The Soviet atomic bomb test and Mao’s Communist victory in China', 'The Wall Street Crash and Dust Bowl', 'Prohibition ending in Texas', 'The birth of the TVA'], a: 'The Soviet atomic bomb test and Mao’s Communist victory in China', explanation: 'Losing the nuclear monopoly fed fears of hidden traitors inside Washington.' },
      { stage: 4, q: 'What did HUAC do to suspected left-wing film artists from 1947?', options: ['Jailed the Hollywood Ten and blacklisted hundreds', 'Gave them Oscars for anti-Soviet films', 'Made them Levittown mayors', 'Sent them to run CCC camps'], a: 'Jailed the Hollywood Ten and blacklisted hundreds', explanation: 'Over three hundred film workers lost their careers to studio blacklists.' },
      { stage: 4, q: 'Why did the 1950 trial of diplomat Alger Hiss shock the public?', options: ['Jailed for perjury over hidden Soviet microfilms', 'He confessed to robbing Ford Motor banks', 'He built Levittown without permits', 'He ran HUAC alongside McCarthy'], a: 'Jailed for perjury over hidden Soviet microfilms', explanation: 'Hiss’s conviction convinced conservatives that elite officials hid secrets.' },
      { stage: 4, q: 'What happened to Julius and Ethel Rosenberg in June 1953?', options: ['Executed in the electric chair after conviction for passing atomic secrets to Moscow', 'Elected to the US Senate', 'Cleared completely by HUAC', 'Sent to manage the TVA'], a: 'Executed in the electric chair after conviction for passing atomic secrets to Moscow', explanation: 'They became the only civilians executed for espionage during the Cold War.' },
      { stage: 5, q: 'How did Senator Joseph McCarthy launch his anti-Communist crusade in February 1950?', options: ['Waved paper claiming he held a list of 205 secret Communists inside the State Department', 'Arrested President Truman personally', 'Shut down Hollywood radio stations', 'Published New Deal tax returns'], a: 'Waved paper claiming he held a list of 205 secret Communists inside the State Department', explanation: 'Though his figures constantly changed, dramatic claims kept him in headlines.' },
      { stage: 5, q: 'Who bravely challenged McCarthyism inside the US Senate as early as June 1950?', options: ['Republican Senator Margaret Chase Smith in her "Declaration of Conscience"', 'Roy Cohn', 'Al Capone', 'Herbert Hoover'], a: 'Republican Senator Margaret Chase Smith in her "Declaration of Conscience"', explanation: 'She warned against turning Washington into a forum of smear and hate.' },
      { stage: 5, q: 'Which event in spring 1954 finally destroyed Senator McCarthy’s public reputation?', options: ['Live televised Army-McCarthy hearings showing his bullying tactics in twenty million homes', 'His landslide defeat in Levittown', 'The arrest of Elvis Presley', 'Repeal of the GI Bill'], a: 'Live televised Army-McCarthy hearings showing his bullying tactics in twenty million homes', explanation: 'Live cameras exposed his reckless accusations and bullying.' },
      { stage: 5, q: 'What action did the US Senate take against Joseph McCarthy in December 1954?', options: ['Censured by the Senate', 'Made him Secretary of State', 'Extended HUAC power forever', 'Pardoned Julius Rosenberg'], a: 'Censured by the Senate', explanation: 'Isolated after formal censure, McCarthy faded rapidly in disgrace.' },
    ],
    exam_practice: {
      q4: {
        question: 'Describe two features of America’s post-war economic boom or suburban consumer society (1945–1960). [4 marks]',
        feature1_model:
          'One feature was surging consumer ownership backed by $140 billion in wartime savings and the GI Bill, raising television ownership to nearly ninety per cent of homes by 1960.',
        feature2_model:
          'A second feature was mass-built suburbs like Levittown, where assembly-line building created seventeen thousand affordable homes for white veterans—though restrictive covenants excluded Black buyers.',
      },
      q5: {
        question: 'In what ways were the lives of Americans affected by post-war affluence and the Second Red Scare between 1945 and 1960? Explain your answer. [8 marks]',
        tier_l1:
          'Americans got richer and bought TVs, cars, and Levittown homes, and teenagers danced to rock ’n’ roll. Meanwhile, McCarthy accused people of being Communists and HUAC made blacklists.',
        tier_l2:
          'Post-war affluence lifted average incomes, built Levittown suburbs, and let teenagers spend $10 billion a year on rock ’n’ roll and drive-in cinemas. Yet this prosperity excluded poor inner-city and Black families banned by housing covenants, while HUAC blacklists, the 1953 Rosenberg executions, and McCarthyism frightened teachers, actors, and diplomats out of voicing critical views.',
        tier_l4:
          '<p>For millions of white suburban households, the post-war boom delivered unprecedented comfort and freedom. Backed by the GI Bill’s cheap mortgages and $140 billion in wartime savings, families moved into assembly-built Levittown homes, filled kitchens with appliances, and spent three hours nightly watching television. Simultaneously, longer schooling and ten billion dollars in spending money created a distinct teenage culture centred on cars and rock ’n’ roll stars like Little Richard and Elvis Presley, even as conservative parents fretted over rebellion.</p><p>Yet sharp inequalities and Cold War fear ran beneath this shiny surface. Roughly one in four Americans still lived in poverty, and whites-only Levittown covenants locked Black veterans out of suburban wealth. Politically, Soviet nuclear tests and China’s Communist victory sparked a paralysing Second Red Scare. HUAC blacklisted over three hundred Hollywood artists, Alger Hiss was jailed, the Rosenbergs were executed in 1953, and Senator Joseph McCarthy ruined thousands of careers until televised 1954 hearings exposed his bullying—leaving caution and conformity entrenched long after his censure.</p>',
      },
      q6: {
        question: 'Which of the following was the more important reason why McCarthyism gained such power in America (1947–1954): • fear of Communism and spy cases (Soviet bomb, Alger Hiss, the Rosenbergs) • the methods and personality of Senator Joseph McCarthy? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['fear of Communism and spy cases (Soviet bomb, Alger Hiss, the Rosenbergs)', 'the methods and personality of Senator Joseph McCarthy'],
        tier_l1:
          'People were scared because Russia got the atomic bomb and Hiss and the Rosenbergs were convicted as spies. Then McCarthy waved a list of 205 Communists on TV.',
        tier_l2:
          'International Cold War shocks like the 1949 Soviet atomic bomb and Mao’s victory in China, plus genuine spy trials of Alger Hiss and Julius and Ethel Rosenberg, terrified voters before McCarthy ever spoke. However, Joseph McCarthy’s aggressive headlines, shifting numbers, and bullying attacks scared politicians into silence until the 1954 Army hearings.',
        tier_l4:
          '<p>International Cold War shocks and dramatic domestic spy trials laid the essential foundation for the Second Red Scare before Joseph McCarthy rose to fame. Within months in 1949, Moscow exploded an atomic bomb and Communists won China’s civil war, followed closely by the Korean War in 1950. When respected diplomat Alger Hiss was jailed for perjury and Julius and Ethel Rosenberg were sentenced to death for leaking atomic secrets, millions of ordinary citizens genuinely believed hidden Soviet traitors had infiltrated America, backing Truman’s loyalty boards and HUAC’s Hollywood purges.</p><p>Yet Senator Joseph McCarthy’s ruthless political methods turned broad anti-Communist anxiety into an intensely personal witch-hunt from February 1950. By waving a fabricated list of two hundred and five State Department spies, shifting figures smoothly when challenged, and accusing respected opponents of treason, McCarthy intimidated almost every fellow senator—only Margaret Chase Smith spoke early—into silence out of fear of being smeared next.</p><p>Overall, international Cold War shocks and real spy cases were the more fundamental cause of McCarthyism’s rise. McCarthy invented neither fear nor HUAC blacklists; he surfed an existing wave of genuine nuclear and espionage panic. Indeed, the moment televised 1954 hearings showed his personal bullying without convincing proof—just as Korean combat ended—his Senate power collapsed completely, confirming that deeper Cold War fear rather than one senator’s personality had powered the panic.</p>',
      },
    },
    four_corners: {
      prompt: 'Which side of 1950s America shaped daily experience most powerfully?',
      corners: [
        { label: 'Levittown & TV Boom', summary: '87% TV homes and 17,400 mass-built suburban houses.' },
        { label: 'Segregated Suburbs', summary: '1 in 4 stayed poor; white-only deeds barred Black veterans.' },
        { label: 'Rock ’n’ Roll Youth', summary: '$10bn teenage spending and Little Richard shocked parents.' },
        { label: 'HUAC & McCarthyism', summary: '300+ Hollywood blacklists and 1953 Rosenberg executions.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 10 (KT 3.2): The Civil Rights Movement (1954–1965)
  // ==========================================================================
  {
    id: 'aqa_america_opportunity_l10',
    num: '10',
    ktNum: 3,
    prefix: 'KT 3.2',
    thematic_strand: 'Non-Violent Direct Action & Federal Legislation',
    title: 'KT 3.2: The Civil Rights Movement: Boycotts, Direct Action & Federal Laws (1954–1965)',
    enquiry: 'How did non-violent grassroots campaigns force federal lawmakers to dismantle southern Jim Crow laws by 1965?',
    datesBadge: '1954–1965',
    topicLabel: 'Part 3 (KT3): Post-war America, 1945–1973',
    specification_anchor:
      '3.2 The Civil Rights Movement, 1954–1965: Brown v. Board of Education (1954), Emmett Till (1955), Montgomery Bus Boycott (Rosa Parks), and Little Rock (1957); direct action and federal law: Sit-Ins, Freedom Rides, March on Washington (Martin Luther King Jr.), Civil Rights Act (1964), and Voting Rights Act (1965).',
    learning_objective:
      'Trace the progression of the Civil Rights Movement from Brown v. Board and Montgomery through Sit-Ins, Freedom Rides, Birmingham, and Selma to the Civil Rights Act (1964) and Voting Rights Act (1965).',
    banner_image: '/images/aqa_america_opportunity/l10_banner_march_washington_1963.jpg',
    banner_caption:
      'Dr Martin Luther King Jr. alongside civil rights leaders during the historic March on Washington for Jobs and Freedom, August 1963 (NARA, Public Domain).',
    cameo_image: '/images/aqa_america_opportunity/l10_cameo_rosa_parks_bus_1956.jpg',
    cameo_caption:
      'Rosa Parks seated near the front of a newly desegregated Montgomery bus in December 1956 after the 381-day boycott defeated Alabama segregation (Public Domain).',
    bridges: ['Brown & Emmett Till', 'Boycott & Little Rock', 'Sit-Ins & Rides', '1963 March', '1964–65 Laws'],
    stages: [
      {
        stage: 1,
        date: '1954–1955',
        title: 'Brown v. Board of Education (1954) & Emmett Till (1955)',
        tag: '⚖️ LEGAL & MORAL SPARK',
        actor: 'Thurgood Marshall, Linda Brown, Mamie Till-Mobley & Mississippi Jury',
        trigger: 'Supreme Court victory desegregated schools on paper, while Emmett Till’s brutal lynching shocked millions into action.',
        desc: 'Brown v. Board of Education • Emmett Till • Thurgood Marshall • NAACP',
        connective:
          'Shattered the legal myth of "separate but equal" and ignited urgent grassroots determination across the South.',
        question: 'Why were Brown v. Board (1954) and Emmett Till turning points?',
        level_4:
          'Thurgood Marshall’s NAACP victory in Brown v. Board of Education (1954) banned segregated schools, though southern states resisted fiercely; in 1955, an all-white jury’s acquittal of fourteen-year-old Emmett Till’s killers shocked the nation.',
        image: '/images/aqa_america_opportunity/l10_b1_brown_v_board_1954.jpg',
        image_alt: 'Archival May 1955 Supreme Court implementation decree enforcing Brown v. Board of Education school desegregation across US states',
        caption: 'Supreme Court 1955 judgment ordering compliance with Brown v. Board of Education; fierce white southern resistance meant change required mass protest (NARA, Public Domain).',
        vss_stat: '1954 Court Victory • 1955 Till Acquittal',
        vss_html:
          '<strong>Brown v. Board of Education</strong> ended "separate but equal" legally, while the murder of <strong>Emmett Till</strong> exposed the cruelty of white supremacy.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Legal struggle cracked southern Jim Crow first. Argued brilliantly by NAACP lawyer Thurgood Marshall on behalf of Kansas schoolgirl Linda Brown, the Supreme Court’s unanimous May 1954 <strong>Brown v. Board of Education</strong> ruling declared segregated schools unconstitutional. Yet southern politicians vowed "massive resistance", white Citizens’ Councils harassed Black parents, and two years later almost no Deep South classrooms had integrated.',
          '<span class="para-ref">[1.2]</span> Then came unbearable grief in August 1955. Visiting relatives in Money, Mississippi, fourteen-year-old Chicago boy <strong>Emmett Till</strong> was abducted and murdered by two white men for allegedly speaking casually to a white shopkeeper. His mother, Mamie Till-Mobley, insisted on an open-casket funeral in Chicago so the world could witness racism’s brutality. When an all-white Mississippi jury acquitted Till’s confessed killers in sixty-seven minutes, outrage steeled a generation to act.',
        ],
      },
      {
        stage: 2,
        date: '1955–1957',
        title: 'Montgomery Bus Boycott (Rosa Parks) & Little Rock (1957)',
        tag: '🚌 GRASSROOTS & FEDERAL TROOPS',
        actor: 'Rosa Parks, Jo Ann Robinson, Martin Luther King Jr. & the Little Rock Nine',
        trigger: 'A 381-day bus boycott and nine courageous Arkansas teenagers forced federal courts and President Eisenhower to back desegregation.',
        desc: 'Montgomery Bus Boycott • Rosa Parks • Little Rock • Martin Luther King Jr.',
        connective:
          'Proved non-violent mass pressure could beat southern councils and compelled federal troops to enforce court orders.',
        question: 'How did the Montgomery Bus Boycott and Little Rock challenge segregation?',
        level_4:
          'Rosa Parks’s 1955 arrest launched the 381-day Montgomery Bus Boycott led by Martin Luther King Jr. until courts banned bus segregation; in 1957, Governor Faubus blocked nine Black teenagers at Little Rock Central High, forcing Eisenhower to send paratroopers.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive Grassroots Strategy',
          title: 'How Non-Violent Direct Action Defeated Jim Crow (1955–1963)',
          default_index: 0,
          caption: 'Step through the four disciplined protest campaigns that put racist violence on national television.',
          so_what: 'By meeting white mobs and police dogs calmly without hitting back, campaigners won northern sympathy and made federal inaction impossible.',
          steps: [
            {
              tab_label: '1. Montgomery',
              date: '1955–1956',
              badge: '381-Day Boycott',
              color: '#0284c7',
              title: 'Rosa Parks & Bus Desegregation',
              prose: 'After Jo Ann Robinson’s Women’s Political Council launched leaflets following Rosa Parks’s arrest, forty thousand Black riders carpooled or walked for 381 days until the Supreme Court outlawed segregated buses.',
            },
            {
              tab_label: '2. Little Rock',
              date: 'Sept 1957',
              badge: '101st Airborne',
              color: '#b45309',
              title: 'The Little Rock Nine',
              prose: 'When Arkansas Governor Orval Faubus deployed state troops to bar nine Black pupils from Central High School, shocking TV footage forced reluctant President Eisenhower to send 1,000 US paratroopers to escort them.',
            },
            {
              tab_label: '3. Sit-Ins',
              date: 'Feb 1960',
              badge: '70,000 Students',
              color: '#059669',
              title: 'Greensboro & Youth Direct Action',
              prose: 'Four Black freshmen sat calmly at a whites-only Woolworth lunch counter in Greensboro; within months seventy thousand students joined Sit-Ins via SNCC, desegregating counters across over a hundred towns.',
            },
            {
              tab_label: '4. Freedom Rides',
              date: 'May 1961',
              badge: 'Anniston Firebomb',
              color: '#dc2626',
              title: 'Testing Federal Bus Orders',
              prose: 'CORE’s mixed-race Freedom Riders rode interstate buses south to enforce Supreme Court rules; Klan mobs firebombed their bus in Anniston, forcing Bobby Kennedy to enforce federal desegregation.',
            },
          ],
        },
        vss_stat: '381-Day Boycott • 1,000 Troops at Little Rock',
        vss_html:
          '<strong>Rosa Parks</strong> sparked the victorious <strong>Montgomery Bus Boycott</strong>, while <strong>Little Rock</strong> forced US paratroopers to protect nine Black pupils.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Three months after Emmett Till’s trial, NAACP activist <strong>Rosa Parks</strong> refused to yield her Montgomery bus seat on 1 December 1955. Jo Ann Robinson’s Women’s Political Council printed leaflets overnight to rally support. Led by young minister <strong>Martin Luther King Jr.</strong>, forty thousand Black residents ran carpools and walked for 381 days. The <strong>Montgomery Bus Boycott</strong> triumphed when the Supreme Court outlawed bus segregation.',
          '<span class="para-ref">[2.2]</span> School integration demanded similar bravery in 1957 at <strong>Little Rock</strong>, Arkansas. Nine Black teenagers arrived at Central High School, but Governor Orval Faubus blocked them with state troops while mobs screamed outside. Watching shocking scenes on global television, President Eisenhower sent one thousand 101st Airborne paratroopers to guard the Little Rock Nine into class.',
        ],
      },
      {
        stage: 3,
        date: '1960–1962',
        title: 'Direct Action Escalates: Sit-Ins & Freedom Rides',
        tag: '✊ STUDENT DIRECT ACTION',
        actor: 'SNCC Students, Diane Nash, CORE Freedom Riders & Southern Mobs',
        trigger: 'Youths moved beyond courtroom delays by sitting patiently at segregated counters and riding interstate buses.',
        desc: 'Sit-Ins • Freedom Rides • SNCC • CORE',
        connective:
          'Spread non-violent confrontation across dozens of cities and pressured President Kennedy’s administration to act.',
        question: 'How did Sit-Ins and Freedom Rides put fresh pressure on southern segregation?',
        level_4:
          'Starting in Greensboro in 1960, seventy thousand students joined non-violent Sit-Ins that desegregated lunch counters in over one hundred cities; in 1961, CORE Freedom Riders braved Klan firebombs in Alabama until Washington enforced integrated interstate travel.',
        image: '/images/aqa_america_opportunity/l10_b3_sit_in_or_freedom_bus.jpg',
        image_alt: 'Archival May 1961 photograph of white onlookers surrounding a burnt-out Freedom Riders Greyhound bus pouring smoke near Anniston, Alabama',
        caption: 'Greyhound bus firebombed by a racist mob near Anniston, Alabama in May 1961 during the Freedom Rides, exposing violent resistance to federal law (Public Domain).',
        vss_stat: '70,000 Sit-In Students • 1961 Bus Attacks',
        vss_html:
          'Disciplined youth <strong>Sit-Ins</strong> and Diane Nash’s brave <strong>Freedom Rides</strong> forced segregationist violence onto national front pages.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Impatient with slow courtrooms, Black college students seized the initiative in February 1960. In Greensboro, four freshmen sat politely at a whites-only Woolworth lunch counter asking for coffee. White thugs poured ketchup on their heads and stubbed out cigarettes, yet they never hit back. Rapidly, seventy thousand students joined <strong>Sit-Ins</strong> across southern states, integrating counters in over a hundred cities via SNCC.',
          '<span class="para-ref">[3.2]</span> In May 1961, CORE launched <strong>Freedom Rides</strong>, sending mixed-race volunteers on southern buses to test federal court orders. Near Anniston, Alabama, a Klan mob firebombed a bus, yet student organiser Diane Nash led replacements onward until Robert Kennedy sent federal marshals.',
        ],
      },
      {
        stage: 4,
        date: '1963',
        title: 'Birmingham & the March on Washington',
        tag: '🕊️ I HAVE A DREAM',
        actor: 'Martin Luther King Jr., Birmingham Children, Eugene "Bull" Connor & 250,000 Marchers',
        trigger: 'Police dogs turning on Birmingham pupils shocked TV viewers, building unstoppable support for the March on Washington.',
        desc: 'March on Washington • Martin Luther King Jr. • Birmingham • I Have a Dream',
        connective:
          'Turned northern public opinion decisively behind federal civil rights legislation.',
        question: 'Why were Birmingham and the 1963 March on Washington decisive?',
        level_4:
          'In spring 1963, Birmingham police chief Bull Connor turned fire hoses and dogs on non-violent child marchers on live TV; that August, 250,000 people joined the March on Washington where Martin Luther King Jr. delivered "I Have a Dream".',
        image: '/images/aqa_america_opportunity/l10_ex_march_washington_crowd.jpg',
        image_alt: 'Panoramic 1963 photograph of civil rights leaders and a vast peaceful crowd gathered before the Reflecting Pool at the Lincoln Memorial',
        caption: 'Over 250,000 peaceful marchers filling the Mall at the Lincoln Memorial for the August 1963 March on Washington for Jobs and Freedom (NARA, Public Domain).',
        vss_stat: '250,000 Marchers • Birmingham TV Shock',
        vss_html:
          'After police dogs horrified viewers in Birmingham, 250,000 joined <strong>Martin Luther King Jr.</strong> at the 1963 <strong>March on Washington</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> In spring 1963, <strong>Martin Luther King Jr.</strong> targeted heavily segregated Birmingham, Alabama. When police chief Bull Connor jailed adults, over a thousand schoolchildren joined May’s Children’s Crusade. Connor blasted youngsters with water cannons and unleashed police dogs before rolling cameras. Horrified northern viewers backed President Kennedy’s call for a civil rights bill.',
          '<span class="para-ref">[4.2]</span> To press Congress forward, A. Philip Randolph and Bayard Rustin arranged the August 1963 <strong>March on Washington</strong>. Two hundred and fifty thousand Black and white citizens gathered before the Lincoln Memorial. There, <strong>Martin Luther King Jr.</strong> delivered his immortal "I Have a Dream" speech, calling America to honour equal citizenship.',
        ],
      },
      {
        stage: 5,
        date: '1964–1965',
        title: 'Selma, the Civil Rights Act (1964) & Voting Rights Act (1965)',
        tag: '📜 JIM CROW DISMANTLED',
        actor: 'Lyndon B. Johnson, Fannie Lou Hamer, John Lewis & Selma Marchers',
        trigger: 'Johnson’s legislative drive plus Bloody Sunday at Selma crushed legal segregation and southern literacy-test barriers.',
        desc: 'Civil Rights Act • Voting Rights Act • Selma • Fannie Lou Hamer',
        connective:
          'Ended formal Jim Crow laws across the South, even as deeper poverty and northern ghetto segregation stayed unresolved.',
        question: 'What did the 1964 Civil Rights Act and 1965 Voting Rights Act achieve?',
        level_4:
          'Signed by Lyndon B. Johnson in July 1964, the Civil Rights Act banned segregation in public places and workplaces; after violent beatings during 1965 Selma marches, the Voting Rights Act banned literacy tests and tripled Black voter registration in the South.',
        image: '/images/aqa_america_opportunity/atlas/aqa_america_era_3_civil_rights_urban_unrest_1945_1973.svg',
        image_alt: 'Cartographic Era Atlas of 1945–1973 America mapping Little Rock, Montgomery, Greensboro, Birmingham, Selma civil rights sites alongside northern urban unrest',
        caption: 'Era Atlas plotting key 1954–1965 southern Civil Rights campaigns alongside late-1960s northern urban unrest across the United States (Compiled from Natural Earth PD).',
        vss_stat: '1964 Segregation Ban • 1965 Voting Surge',
        vss_html:
          'The <strong>Civil Rights Act</strong> (1964) outlawed public segregation and the <strong>Voting Rights Act</strong> (1965) dismantled southern voting barriers.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Following Kennedy’s November 1963 assassination, President Lyndon B. Johnson threw his political skill behind passing the landmark <strong>Civil Rights Act</strong> in July 1964. The law outlawed segregation across hotels, restaurants, parks, and schools, banned workplace racial and gender discrimination, and empowered federal courts to strip grants from racist local councils.',
          '<span class="para-ref">[5.2]</span> Yet across Mississippi and Alabama, terror and crooked "literacy tests" still blocked Black citizens—including sharecropper Fannie Lou Hamer, who was beaten savagely for registering—from voting. In March 1965, state troopers clubbed peaceful Selma-to-Montgomery marchers including John Lewis on Edmund Pettus Bridge ("Bloody Sunday"). Shamed on national screens, Congress passed the August 1965 <strong>Voting Rights Act</strong>, ending literacy tests and sending federal registrars south. Within three years, Black voter registration in Mississippi leaped from seven to nearly sixty per cent—ending legal Jim Crow, though poverty lingered.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: '101st Airborne Soldiers Escorting the Little Rock Nine (September 1957)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l10_src_a_little_rock_1957.jpg',
        image_alt: 'Armed US Army 101st Airborne paratroopers marching behind Black teenagers walking up the steps of Little Rock Central High School in 1957',
        caption: 'Armed 101st Airborne troops escorting the Little Rock Nine into Central High School in September 1957 after Governor Faubus blocked court orders (NARA, Public Domain).',
        provenance: 'Official photograph of US Army escort for Black students at Central High School, Little Rock, Arkansas, September 1957.',
        question_badge: 'Role of Federal Power',
        question: 'What does Source A show about the difficulty of enforcing Brown v. Board of Education in the South?',
        model_answer:
          'Source A proves that southern white resistance to school integration was so hostile that nine teenagers needed armed federal paratroopers just to walk safely up their school steps.',
        context:
          'Eight of the nine pupils finished the year despite daily spitting, stair-shoves, and Governor Faubus closing all Little Rock high schools the following autumn rather than integrate.',
        discussion_prompt:
          'Why did televised scenes like Source A force President Eisenhower to intervene even though he privately doubted laws could quickly change hearts?',
      },
      {
        letter: 'B',
        title: 'Jo Ann Robinson’s Montgomery Bus Boycott Call to Action (December 1955)',
        type: 'text',
        quote:
          'Another Negro woman has been arrested and thrown into jail because she refused to get up out of her seat on the bus for a white person. Until these abuses stop, don’t ride the buses to work, to town, or anywhere on Monday. If you work, take a cab, share a ride, or walk.',
        provenance: 'Adapted from leaflets mimeographed overnight by Women’s Political Council leader Jo Ann Robinson, Montgomery, Alabama, 2 December 1955.',
        question_badge: 'Organisational Craft',
        question: 'How does Source B challenge the myth that the Montgomery Bus Boycott happened purely by spontaneous accident?',
        model_answer:
          'Source B shows careful advance planning and grassroots organisation by Black female educators like Jo Ann Robinson, who printed and spread clear boycott instructions overnight following Rosa Parks’s arrest.',
        context:
          'Roughly seventy-five per cent of Montgomery’s bus passengers were Black commuters, meaning the 381-day boycott pushed the bus firm near bankruptcy before the Supreme Court intervened.',
        discussion_prompt:
          'Why do textbook summaries often overlook local female organisers like Jo Ann Robinson while remembering only Martin Luther King Jr.?',
      },
      {
        letter: 'C',
        title: 'Selma-to-Montgomery Voting Rights Marchers (March 1965)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l10_src_c_selma_march_1965.jpg',
        image_alt: 'Long column of Black and white civil rights marchers carrying Stars and Stripes flags along an Alabama highway between Selma and Montgomery in 1965',
        caption: 'Civil rights marchers carrying US flags along the 54-mile Selma-to-Montgomery highway in March 1965, demanding protection against southern voter barriers (LOC, Public Domain).',
        provenance: 'Documentary photograph by Peter Pettus during the third Selma-to-Montgomery voting rights march, Alabama, March 1965.',
        question_badge: 'Protest Strategy',
        question: 'Why did civil rights marchers in Source C carry the American Stars and Stripes prominently?',
        model_answer:
          'Carrying US flags showed loyal patriotism and presented civil rights activists as peaceful defenders of constitutional voting democracy against lawless southern state violence.',
        context:
          'Following the brutal "Bloody Sunday" assault on 7 March 1965, twenty-five thousand marchers completed the trek to Montgomery under federal guard, paving the way for the Voting Rights Act.',
        discussion_prompt:
          'Why did televised brutality on Edmund Pettus Bridge prove politically impossible for southern Democrats in Washington to defend?',
      },
      {
        letter: 'D',
        title: 'Fannie Lou Hamer’s Testimony on Mississippi Voter Registration (1964)',
        type: 'text',
        quote:
          'Because I walked into Indianola courthouse in August 1962 to register to vote, my plantation boss turned my family off our cabin that very night. Later in Winona jail, officers forced prisoners to beat me until my flesh turned hard as bone—all because I wanted to become a first-class citizen.',
        provenance: 'Adapted from Mississippi sharecropper Fannie Lou Hamer’s televised testimony to the Democratic National Convention Credentials Committee, August 1964.',
        question_badge: 'Barriers to Rights',
        question: 'According to Source D, why did the 1964 Civil Rights Act alone fail to bring full equality across the Deep South?',
        model_answer:
          'Source D reveals that racist landlords evicted Black workers and local police savagely beat applicants simply for trying to register to vote, proving why a specific federal Voting Rights Act was needed in 1965.',
        context:
          'President Johnson briefly called an impromptu TV press conference to cut Hamer’s harrowing live testimony off evening screens—yet nightly news broadcasts aired it anyway.',
        discussion_prompt:
          'How did ordinary sharecroppers like Fannie Lou Hamer bring strengths to the movement that northern lawyers could not match alone?',
      },
      {
        letter: 'E',
        title: 'LBJ Signing the 1964 Civil Rights Act with Martin Luther King Jr. (2 July 1964)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l10_src_e_civil_rights_act_1964.jpg',
        image_alt: 'President Lyndon B. Johnson shaking hands and passing a ceremonial pen to Dr Martin Luther King Jr. at the signing of the 1964 Civil Rights Act',
        caption: 'President Lyndon B. Johnson passing a signing pen to Dr Martin Luther King Jr. at the White House on 2 July 1964 after passing the Civil Rights Act (LBJ Library, Public Domain).',
        provenance: 'White House photograph by Cecil Stoughton of the Civil Rights Act signing ceremony, 2 July 1964.',
        question_badge: 'Leadership & Federal Action',
        question: 'What does Source E suggest was essential to passing the 1964 Civil Rights Act?',
        model_answer:
          'Source E symbolises the vital partnership between Martin Luther King Jr.’s sustained grassroots moral pressure from the streets and President Johnson’s decisive legislative power inside Washington.',
        context:
          'While signing the landmark bill, Johnson reportedly warned an aide that handing Black citizens equal legal status might cost the Democratic Party the white South for a generation.',
        discussion_prompt:
          'Why did passing federal laws in Washington in 1964 and 1965 still leave many young Black citizens in northern cities deeply frustrated?',
      },
    ],
    vocab: [
      { term: 'Brown v. Board of Education', definition: 'Landmark 1954 Supreme Court ruling won by Thurgood Marshall declaring segregated public schools unconstitutional.' },
      { term: 'Emmett Till', definition: 'Fourteen-year-old Black boy murdered in Mississippi in 1955 whose killers’ quick acquittal outraged millions.' },
      { term: 'Montgomery Bus Boycott', definition: 'Successful 381-day boycott of segregated city buses led by Martin Luther King Jr. after Rosa Parks’s arrest.' },
      { term: 'Little Rock', definition: '1957 Arkansas school crisis where federal paratroopers had to escort nine Black teenagers past Governor Faubus’s blockades.' },
      { term: 'Sit-Ins', definition: 'Non-violent 1960 student protests sitting peacefully at segregated whites-only lunch counters until served or arrested.' },
      { term: 'Freedom Rides', definition: '1961 integrated bus journeys organised by CORE to challenge illegal segregation on southern interstate buses.' },
      { term: 'Civil Rights Act', definition: 'Landmark July 1964 federal law banning Jim Crow segregation across public facilities, schools, and workplaces.' },
      { term: 'Voting Rights Act', definition: 'August 1965 law passed after Selma outlawing racist literacy tests and sending federal voting registrars south.' },
    ],
    vocab_cloze_text:
      'Following the 1954 [Brown v. Board of Education] ruling and the tragedy of [Emmett Till], Rosa Parks ignited the [Montgomery Bus Boycott] while federal troops guarded pupils at [Little Rock]. Youth-led [Sit-Ins] and daring [Freedom Rides] pushed Washington to pass the 1964 [Civil Rights Act] and 1965 [Voting Rights Act].',
    do_now: [
      { stage: 1, question: 'What mass-built post-war housing estate symbolised the 1950s suburban American Dream?', answer: 'Levittown', explanation: 'Built rapidly using assembly-line steps, though whites-only deeds barred Black buyers.' },
      { stage: 1, question: 'How did the 1944 GI Bill drive post-war consumer prosperity?', answer: 'Funded college and cheap mortgages for 8m veterans', explanation: 'Veterans bought suburban homes, cars, and household goods.' },
      { stage: 2, question: 'Name two musical pioneers who shaped 1950s rock ’n’ roll.', answer: 'Little Richard and Chuck Berry (or Elvis Presley)', explanation: 'Teenagers spent $10bn yearly on records, cars, and drive-ins.' },
      { stage: 2, question: 'What did HUAC investigate inside Hollywood in 1947?', answer: 'Suspected Communist influence in films', explanation: 'The Hollywood Ten went to prison and over 300 artists were blacklisted.' },
      { stage: 3, question: 'Why were Julius and Ethel Rosenberg executed in June 1953?', answer: 'Convicted of passing atomic bomb secrets to the USSR', explanation: 'Their trial intensified fears of hidden domestic spies.' },
      { stage: 3, question: 'What finally caused Senator Joseph McCarthy’s downfall in 1954?', answer: 'Live televised Army-McCarthy hearings and Senate censure', explanation: 'Twenty million viewers saw McCarthy bully witnesses without proof.' },
      { stage: 4, question: 'How did A. Philip Randolph win Executive Order 8802 in June 1941?', answer: 'Threatened a 100,000-strong march on Washington', explanation: 'FDR banned racial discrimination in wartime defence plants.' },
      { stage: 4, question: 'What did the "Double V" campaign mean for Black soldiers and workers in WWII?', answer: 'Victory over fascism abroad and racism at home', explanation: 'Returning veterans became decisive leaders in 1950s civil rights.' },
      { stage: 5, question: 'Which 1935 law protected trade union membership during the New Deal?', answer: 'The Wagner Act', explanation: 'Guaranteed workers’ right to join unions and bargain collectively.' },
      { stage: 5, question: 'Who led FDR’s "Black Cabinet" inside the National Youth Administration?', answer: 'Mary McLeod Bethune', explanation: 'She expanded training and literacy access for Black youths.' },
    ],
    quiz: [
      { stage: 1, q: 'Who argued the NAACP case to win the 1954 Brown v. Board of Education ruling?', options: ['Thurgood Marshall', 'Martin Luther King Jr.', 'Stokely Carmichael', 'Orval Faubus'], a: 'Thurgood Marshall', explanation: 'Marshall later became America’s first African American Supreme Court justice.' },
      { stage: 1, q: 'What did the 1954 Brown v. Board of Education judgment declare?', options: ['Segregated public schools were "inherently unequal" and unconstitutional', 'Segregated buses were legal everywhere', 'Only high schools needed to integrate', 'Federal troops could never enter southern states'], a: 'Segregated public schools were "inherently unequal" and unconstitutional', explanation: 'It overturned the 1896 Plessy "separate but equal" doctrine in education.' },
      { stage: 1, q: 'Why did Mamie Till-Mobley insist on an open-casket funeral for her fourteen-year-old son Emmett Till in 1955?', options: ['So the nation could confront the reality of racial violence after Mississippi acquitted his killers', 'To hide the crime from reporters', 'Because Chicago law banned closed coffins', 'To win white Citizens’ Council support'], a: 'So the nation could confront the reality of racial violence after Mississippi acquitted his killers', explanation: 'Jet magazine photos of Emmett Till shook millions of Black Americans into activism.' },
      { stage: 1, q: 'How did white southern politicians respond immediately to Brown v. Board?', options: ['Vowed "massive resistance", firing Black teachers and forming Citizens’ Councils to delay integration', 'Integrated every school within six months', 'Elected Thurgood Marshall governor', 'Closed private academies permanently'], a: 'Vowed "massive resistance", firing Black teachers and forming Citizens’ Councils to delay integration', explanation: 'Almost zero Deep South districts integrated until later grassroots pressure.' },
      { stage: 2, q: 'Why was Rosa Parks arrested in Montgomery on 1 December 1955?', options: ['Refused to yield her bus seat', 'Led an armed attack on City Hall', 'Drove without a licence', 'Broke into Central High School'], a: 'Refused to yield her bus seat', explanation: 'Her calm refusal sparked the planned 381-day Montgomery Bus Boycott.' },
      { stage: 2, q: 'How did forty thousand Black residents sustain the Montgomery Bus Boycott?', options: ['Ran carpools and walked for 381 days', 'Bought out every bus firm overnight', 'Refused to leave their houses all year', 'Relied on Senator McCarthy for loans'], a: 'Ran carpools and walked for 381 days', explanation: 'Boycotters walked or shared cars until the Supreme Court outlawed bus segregation.' },
      { stage: 2, q: 'Why did President Eisenhower send 101st Airborne paratroopers to Little Rock in 1957?', options: ['Orval Faubus used state troops to block Black teenagers', 'Arkansas miners went on strike', 'Soviet agents landed in Little Rock', 'Supreme Court judges visited for a speech'], a: 'Orval Faubus used state troops to block Black teenagers', explanation: 'Federal troops guarded nine Black pupils safely into Central High School.' },
      { stage: 2, q: 'Who helped print leaflets overnight to launch the Montgomery Bus Boycott?', options: ['Jo Ann Robinson of the Women’s Political Council', 'Ethel Rosenberg', 'Betty Friedan', 'Margaret Chase Smith'], a: 'Jo Ann Robinson of the Women’s Political Council', explanation: 'Black female organisers built the essential backbone of the Montgomery protest.' },
      { stage: 3, q: 'In which southern town did four Black freshmen launch February 1960 lunch-counter Sit-Ins?', options: ['Greensboro', 'Detroit', 'Watts', 'Levittown'], a: 'Greensboro', explanation: 'Within weeks, Sit-Ins spread across dozens of southern towns.' },
      { stage: 3, q: 'Which student civil rights organisation grew out of the 1960 Sit-Ins?', options: ['SNCC (Student Nonviolent Coordinating Committee)', 'The Liberty League', 'The Blue Eagles', 'HUAC'], a: 'SNCC (Student Nonviolent Coordinating Committee)', explanation: 'Youth leaders like Diane Nash and John Lewis organised grassroots voter drives.' },
      { stage: 3, q: 'What happened to the CORE Freedom Riders’ bus near Anniston, Alabama in May 1961?', options: ['A racist mob slashed tyres and firebombed the bus before beating escaping riders', 'White residents cheered and handed out water', 'Local police escorted them safely for miles', 'Drivers turned round in Washington DC'], a: 'A racist mob slashed tyres and firebombed the bus before beating escaping riders', explanation: 'Shocking photographs pushed Robert Kennedy to enforce interstate bus integration.' },
      { stage: 3, q: 'Roughly how many students participated in Sit-Ins across southern cities during 1960?', options: ['Seventy thousand students', 'Five hundred students', 'Two million students', 'Only four students'], a: 'Seventy thousand students', explanation: 'Student discipline integrated public counters in over one hundred towns.' },
      { stage: 4, q: 'Why did television footage from Birmingham in May 1963 shock the nation?', options: ['Bull Connor blasted youngsters with water cannons and police dogs', 'Strikers occupied General Motors factories', 'Senators fought inside Congress', 'Birmingham buses ran on time'], a: 'Bull Connor blasted youngsters with water cannons and police dogs', explanation: 'Vivid pictures convinced President Kennedy to demand a tough civil rights bill.' },
      { stage: 4, q: 'How many people gathered for the August 1963 March on Washington?', options: ['Around two hundred and fifty thousand citizens', 'Five thousand citizens', 'Two million citizens', 'Only southern politicians'], a: 'Around two hundred and fifty thousand citizens', explanation: 'It stood as the largest peaceful civil rights demonstration in US history.' },
      { stage: 4, q: 'Which famous speech did Martin Luther King Jr. deliver at the Lincoln Memorial in August 1963?', options: ['"I Have a Dream"', '"Share Our Wealth"', '"Fireside Chat"', '"Declaration of Conscience"'], a: '"I Have a Dream"', explanation: 'His televised words framed racial equality as central to America’s founding promise.' },
      { stage: 4, q: 'Who helped plan and coordinate the logistics of the 1963 March on Washington alongside A. Philip Randolph?', options: ['Bayard Rustin', 'Alger Hiss', 'Huey Long', 'Orval Faubus'], a: 'Bayard Rustin', explanation: 'Rustin’s non-violent planning ensured quarter-million marchers gathered peacefully.' },
      { stage: 5, q: 'What did President Johnson’s July 1964 Civil Rights Act ban?', options: ['Racial segregation in public restaurants, hotels, parks, schools, and workplace discrimination', 'All trade unions in northern cities', 'Teenage rock ’n’ roll concerts', 'State income taxes'], a: 'Racial segregation in public restaurants, hotels, parks, schools, and workplace discrimination', explanation: 'Title VII of the 1964 Act outlawed both racial and sex discrimination in jobs.' },
      { stage: 5, q: 'What tragic attack on Edmund Pettus Bridge in March 1965 became known as "Bloody Sunday"?', options: ['Alabama state troopers clubbed and tear-gassed peaceful Selma voting marchers on live TV', 'A bridge collapsed during wartime truck convoys', 'Ku Klux Klansmen burned Chicago banks', 'Students set fire to Hoovervilles'], a: 'Alabama state troopers clubbed and tear-gassed peaceful Selma voting marchers on live TV', explanation: 'John Lewis suffered a fractured skull; public revulsion sped up the Voting Rights Act.' },
      { stage: 5, q: 'How did the August 1965 Voting Rights Act break white southern control of elections?', options: ['Outlawed rigged literacy tests and sent federal registrars to enrol Black voters', 'Made voting optional only for homeowners', 'Cut the voting age to fourteen', 'Allowed only Democrats to register'], a: 'Outlawed rigged literacy tests and sent federal registrars to enrol Black voters', explanation: 'Black voter registration in Mississippi leaped from 7% to nearly 60% by 1968.' },
      { stage: 5, q: 'What problem remained unresolved across southern and northern cities even after 1965 laws?', options: ['Legal Jim Crow ended, though poverty lingered', 'The 1964 Civil Rights Act was repealed in 1966', 'Brown v. Board applied only to colleges', 'Martin Luther King Jr. retired in 1965'], a: 'Legal Jim Crow ended, though poverty lingered', explanation: 'De facto northern segregation and poverty soon triggered sharper militant protests.' },
    ],
    exam_practice: {
      interpretations: {
        interp_a: {
          author: 'A Civil Rights Biographer Writing on Federal Leaders (1998)',
          provenance: 'Adapted from a 1998 study of federal civil rights policy drawing on White House tapes and Congressional records.',
          text: 'Legal change between 1954 and 1965 depended above all on Washington leadership. Thurgood Marshall’s Supreme Court victory in Brown, Eisenhower sending troops to Little Rock, and Lyndon B. Johnson’s unmatched mastery of Congress broke southern blockades to pass the 1964 Civil Rights and 1965 Voting Rights Acts.',
        },
        interp_b: {
          author: 'Modern Grassroots Movement Historian (2021)',
          provenance: 'Adapted from a 2021 study of southern black activism drawing on SNCC records, church archives, and oral histories.',
          text: 'Presidents acted only when ordinary African Americans forced their hand. From Rosa Parks and Montgomery’s bus riders to Greensboro students, Freedom Riders, Birmingham schoolchildren, and beaten Selma marchers, disciplined grassroots courage exposed white terror on television and left Washington no choice but to pass new laws.',
        },
      },
      q1: {
        question: 'How does Interpretation B differ from Interpretation A about why Civil Rights changed between 1954 and 1965? Explain your answer based on what it says in Interpretations A and B. [4 marks]',
        tier_l1:
          'Interpretation A says presidents and judges like Eisenhower, LBJ, and the Supreme Court made change happen. Interpretation B says ordinary Black protesters forced presidents to act.',
        tier_l2:
          'Interpretation A argues civil rights gains "depended above all on Washington leadership", crediting Supreme Court judges, Eisenhower’s troops, and LBJ’s congressional skill. Conversely, Interpretation B insists federal leaders only acted when "ordinary African Americans forced their hand" through boycotts, sit-ins, and televised sacrifices.',
        tier_l4:
          '<p>Interpretation A attributes civil rights breakthroughs primarily to top-down leadership inside Washington, claiming change "depended above all" on Thurgood Marshall’s court victory, Eisenhower sending troops to Little Rock, and President Johnson’s skill in passing the 1964 and 1965 Acts. By contrast, Interpretation B flips that cause completely, arguing that presidents acted "only when ordinary African Americans forced their hand". Rather than crediting politicians first, Interpretation B highlights disciplined grassroots protests—from Montgomery riders to Selma marchers—for exposing southern terror on television.</p>',
      },
      q2: {
        question: 'Why might the authors of Interpretations A and B have a different interpretation about why Civil Rights changed between 1954 and 1965? Explain your answer using Interpretations A and B and your contextual knowledge. [4 marks]',
        tier_l1:
          'Interpretation A looks at White House tapes and Congress files, so it focuses on presidents. Interpretation B reads SNCC and church oral histories, so it focuses on ordinary protesters.',
        tier_l2:
          'Writing a study of federal policy using White House tapes and Congressional archives, the author of Interpretation A naturally highlights presidential decisions and lawmaking. Conversely, the 2021 grassroots historian drew on SNCC minutes, church archives, and ordinary activists’ oral histories, bringing local organisers like students and boycotters to the centre.',
        tier_l4:
          '<p>The authors reach opposing verdicts mainly because of their contrasting historical focus and source archives. Working as a federal policy specialist in 1998 from White House recordings and Congressional transcripts, the writer of Interpretation A examined top-level negotiations—naturally highlighting Eisenhower and Johnson’s powers. By contrast, the 2021 social historian researched SNCC records, local church files, and oral testimonies from everyday activists, shifting attention away from the Oval Office toward the ordinary citizens who filled southern streets.</p>',
      },
      q3: {
        question: 'Which interpretation gives the more convincing opinion about what drove Civil Rights progress between 1954 and 1965? Explain your answer based on your contextual knowledge and what it says in Interpretations A and B. [8 marks]',
        tier_l1:
          'Interpretation B is more convincing because Eisenhower did not want to get involved until Little Rock mobs happened, and Johnson passed the 1965 law right after Bloody Sunday at Selma.',
        tier_l2:
          'Interpretation A is right that federal laws like the 1964 Civil Rights Act and 1965 Voting Rights Act needed Washington’s power—without Eisenhower’s 101st Airborne or LBJ’s skill, southern governors blocked change. However, Interpretation B is more convincing overall because Washington moved slowly until grassroots activists in Montgomery, Greensboro, Birmingham, and Selma made federal delay impossible.',
        tier_l4:
          '<p>Interpretation A makes an important point: local protests alone could not overturn state laws without federal authority. Thurgood Marshall’s Supreme Court ruling in 1954 gave protesters moral legitimacy, Eisenhower’s 101st Airborne broke Faubus’s blockade at Little Rock, and Lyndon B. Johnson’s masterful pressure on Congress finally secured the 1964 Civil Rights Act and 1965 Voting Rights Act over fierce southern filibusters. Yet Interpretation A exaggerates presidential initiative—Eisenhower acted reluctantly in 1957 only after violent television footage embarrassed America abroad, and Kennedy initially urged Freedom Riders to "cool off".</p><p>Interpretation B is therefore far more convincing as the primary driving force. For two years after Brown v. Board, Washington did almost nothing while white Citizens’ Councils defied integration and Emmett Till’s killers walked free. Progress moved only when Rosa Parks, Jo Ann Robinson, and forty thousand Montgomery riders maintained a 381-day boycott, seventy thousand students staged Sit-Ins, Freedom Riders endured Anniston firebombs, Birmingham children braved Bull Connor’s police dogs, and Selma marchers suffered Bloody Sunday. Those grassroots sacrifices compelled Kennedy and Johnson to turn protest demands into binding federal law.</p>',
      },
      q4: {
        question: 'Describe two ways in which non-violent direct action challenged segregation between 1955 and 1965. [4 marks]',
        feature1_model:
          'One way was economic boycotts like the 1955–1956 Montgomery Bus Boycott, where forty thousand Black residents walked or carpooled for 381 days after Rosa Parks’s arrest until courts ended bus segregation.',
        feature2_model:
          'A second way was student Sit-Ins and 1961 Freedom Rides, where peaceful protesters braved arrests and Anniston firebombs to desegregate lunch counters and force federal bus integration.',
      },
      q6: {
        question: 'Which of the following was the more important turning point in winning Civil Rights by 1965: • the Montgomery Bus Boycott and Little Rock (1955–1957) • direct action protests and the March on Washington (1960–1965)? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['the Montgomery Bus Boycott and Little Rock (1955–1957)', 'direct action protests and the March on Washington (1960–1965)'],
        tier_l1:
          'Montgomery and Little Rock started the movement and got Black kids into Central High. Later, direct action protests like Sit-Ins, Birmingham, the March on Washington, and Selma led directly to the 1964 and 1965 laws.',
        tier_l2:
          'Montgomery and Little Rock proved peaceful organisation worked and forced Eisenhower to deploy paratroopers for the first time since Reconstruction. However, 1960–1965 direct action protests—from Sit-Ins, Freedom Rides, and Birmingham’s televised marches to the 250,000-strong March on Washington and Selma—forced Congress to pass the 1964 Civil Rights Act and 1965 Voting Rights Act.',
        tier_l4:
          '<p>The Montgomery Bus Boycott and Little Rock crisis laid crucial early foundations between 1955 and 1957. Inspired by Rosa Parks and organised by Jo Ann Robinson and Martin Luther King Jr., Montgomery’s 381-day boycott proved disciplined economic pressure could defeat segregation and launched King onto the national stage. Two years later, Governor Faubus’s defiance at Little Rock Central High School forced a reluctant President Eisenhower to dispatch one thousand paratroopers—establishing the principle that federal troops would uphold court desegregation orders.</p><p>Nevertheless, the 1960–1965 wave of direct action protests and the March on Washington delivered sweeping legal transformation across the whole South. Following Sit-Ins and 1961 Freedom Rides, Bull Connor turned water cannons and police dogs on marching children in Birmingham, winning broad northern support for federal action. Three months later, a quarter of a million citizens heard King’s "I Have a Dream" at the March on Washington, helping Lyndon B. Johnson pass the July 1964 Civil Rights Act banning public and workplace segregation—before televised beatings at Selma directly spurred the August 1965 Voting Rights Act, jumping Mississippi Black registration from seven to nearly sixty per cent.</p><p>Overall, while Montgomery and Little Rock showed how victory could be won locally, direct action protests and the March on Washington were the more decisive turning point because they directly shattered nationwide Jim Crow and voter exclusion through binding federal laws.</p>',
      },
    },
    four_corners: {
      prompt: 'Which non-violent campaign put the greatest pressure on Washington to end Jim Crow?',
      corners: [
        { label: 'Montgomery Boycott', summary: '381-day boycott won Supreme Court bus integration.' },
        { label: 'Sit-Ins & Rides', summary: '70,000 youths integrated counters and interstate buses.' },
        { label: 'Birmingham & 1963 March', summary: 'Police dogs on TV + 250,000 marchers secured 1964 Act.' },
        { label: 'Selma & 1965 Voting', summary: 'Bloody Sunday forced outlawing of rigged literacy tests.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 11 (KT 3.3): Malcolm X, Black Power & Urban Unrest (1965–1970)
  // ==========================================================================
  {
    id: 'aqa_america_opportunity_l11',
    num: '11',
    ktNum: 3,
    prefix: 'KT 3.3',
    thematic_strand: 'Militant Radicalism, Northern Deprivation & Cultural Pride',
    title: 'KT 3.3: Malcolm X, Black Power & Urban Unrest (1965–1970)',
    enquiry: 'Why did younger activists embrace Black Power and why did northern cities erupt from 1965 to 1968?',
    datesBadge: '1965–1970',
    topicLabel: 'Part 3 (KT3): Post-war America, 1945–1973',
    specification_anchor:
      '3.3 Malcolm X, Black Power, and urban unrest, 1965–1970: Malcolm X, the Nation of Islam (Black Muslims), and criticism of non-violence; Black Power, Stokely Carmichael, the Black Panthers, the 1968 Mexico Olympics, and urban riots (Watts and the Kerner Report).',
    learning_objective:
      'Compare Malcolm X and the Nation of Islam with King’s non-violence, evaluate the causes and Kerner Report findings on 1965–1968 urban riots, and assess the impact of Stokely Carmichael, the Black Panthers, and the 1968 Mexico Olympics.',
    banner_image: '/images/aqa_america_opportunity/l11_banner_mexico_olympics_1968.jpg',
    banner_caption:
      'Tommie Smith and John Carlos raising black-gloved fists on the 1968 Mexico Olympics 200-metre podium beside supportive Australian silver medallist Peter Norman (Public Domain).',
    cameo_image: '/images/aqa_america_opportunity/l11_cameo_malcolm_x_1964.jpg',
    cameo_caption:
      'Malcolm X addressing reporters in March 1964 after breaking with the Nation of Islam to call for Black self-defence and political independence (NYWTS/LOC, Public Domain).',
    bridges: ['Malcolm X & NOI', 'Urban Riots', 'Stokely & Power', 'Black Panthers', '1968 Olympics'],
    stages: [
      {
        stage: 1,
        date: '1952–1965',
        title: 'Malcolm X, the Nation of Islam & Criticism of Non-Violence',
        tag: '🗣️ BALLOT OR THE BULLET',
        actor: 'Malcolm X, Elijah Muhammad & Northern Urban Youth',
        trigger: 'Malcolm X argued King’s patient non-violence asked brutalised Black citizens to accept humiliation while northern ghettos burned.',
        desc: 'Malcolm X • Nation of Islam • Black Muslims • non-violence',
        connective:
          'Gave northern urban African Americans fierce pride and inspired the shift toward Black Power after his 1965 murder.',
        question: 'Why did Malcolm X and the Nation of Islam reject King’s non-violence?',
        level_4:
          'Leading spokesperson for the Nation of Islam (Black Muslims), Malcolm X dismissed non-violence as humiliating when police attacked peaceful protesters, urging Black pride, self-reliance, and self-defence "by any means necessary" until his 1965 assassination.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive Movement Split',
          title: 'Two Rival Paths to Equality: Non-Violence vs Malcolm X & Black Power',
          default_index: 0,
          caption: 'Compare the goals, methods, and geographic appeal of integrationists and Black nationalists.',
          so_what: 'Civil Rights laws had ended southern segregation by 1965, yet failed to fix northern unemployment, bad housing, or police brutality.',
          steps: [
            {
              tab_label: '1. Geography',
              date: 'North vs South',
              badge: 'Ghetto Poverty',
              color: '#0284c7',
              title: 'Southern Laws vs Northern Cities',
              prose: 'Southern laws already barred Black voters, so King targeted legal Jim Crow; in Chicago, New York, and Los Angeles, Black residents already voted yet faced slum housing and joblessness.',
            },
            {
              tab_label: '2. Strategy',
              date: 'Turn the Cheek?',
              badge: 'Self-Defence',
              color: '#dc2626',
              title: 'Non-Violence vs Armed Self-Defence',
              prose: 'King preached Christian non-violence to win white consciences; Malcolm X declared it foolish to stay peaceful when attacked, advocating self-defence "by any means necessary".',
            },
            {
              tab_label: '3. Integration',
              date: 'Separatism',
              badge: 'Black Pride',
              color: '#b45309',
              title: 'Shared America vs Black Independence',
              prose: 'While King sought multiracial integration, the Nation of Islam preached Black separatism, self-owned shops, and shedding "slave names" for an "X".',
            },
            {
              tab_label: '4. Legacy',
              date: '1964–1965 Shift',
              badge: 'Assassination',
              color: '#7c3aed',
              title: 'Malcolm X’s Evolution & Murder',
              prose: 'After leaving the Nation of Islam and visiting Mecca in 1964, Malcolm X grew open to multiracial allies—before rivals assassinated him in Harlem in February 1965.',
            },
          ],
        },
        vss_stat: 'Self-Defence • 1965 Harlem Assassination',
        vss_html:
          '<strong>Malcolm X</strong> and the <strong>Nation of Islam</strong> (<strong>Black Muslims</strong>) rejected strict <strong>non-violence</strong>, urging Black pride and self-defence.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> While Martin Luther King Jr. focused on southern laws, northern ghetto poverty sparked a sharper voice. Born Malcolm Little, <strong>Malcolm X</strong> shed his "slave name" in prison and joined the <strong>Nation of Islam</strong>. Known popularly as the <strong>Black Muslims</strong>, Elijah Muhammad’s movement rejected integration, built Black-owned shops, and preached deep pride.',
          '<span class="para-ref">[1.2]</span> Gifted with fierce oratory, Malcolm X led criticism of <strong>non-violence</strong>. He argued telling beaten protesters to love attackers left families defenceless against Klan bombs and police clubs, urging freedom "by any means necessary". After breaking with the Nation of Islam in 1964 to seek wider alliances, he was tragically assassinated in Harlem in February 1965.',
        ],
      },
      {
        stage: 2,
        date: '1965–1968',
        title: 'Urban Riots: Watts (1965), Detroit (1967) & the Kerner Report',
        tag: '🔥 BURNING CITIES',
        actor: 'Watts Residents, Detroit Workers, National Guard & Kerner Commission',
        trigger: 'White police confrontations in segregated northern ghettos exploded into four summers of deadly urban rioting.',
        desc: 'urban riots • Watts • Detroit • Kerner Report',
        connective:
          'Revealed an economic powder keg outside the South, prompting a landmark federal report blaming white racism.',
        question: 'What sparked urban riots—and what did the 1968 Kerner Report warn?',
        level_4:
          'Just days after the 1965 Voting Rights Act, police hostility ignited six days of Watts urban riots in Los Angeles killing thirty-four people; by 1967 Detroit and Newark erupted too, leading the 1968 Kerner Report to blame systemic white racism and poverty.',
        image: '/images/aqa_america_opportunity/l11_b3_watts_unrest_1965.jpg',
        image_alt: 'Aerial 1965 photograph of thick black smoke pouring above burning commercial blocks in the Watts district of Los Angeles',
        caption: 'Smoke rising across the Watts neighbourhood of Los Angeles during six days of August 1965 urban riots triggered by policing conflict and ghetto poverty (Public Domain).',
        vss_stat: 'Watts (34 Dead) • Detroit (43 Dead)',
        vss_html:
          'Explosive <strong>urban riots</strong> in <strong>Watts</strong> and Detroit shocked America until the 1968 <strong>Kerner Report</strong> warned of "two societies, separate and unequal".',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Five days after the 1965 Voting Rights Act passed, Los Angeles erupted. Inside the segregated <strong>Watts</strong> district, youth unemployment passed thirty per cent and police tension ran high. An arrest sparked six days of <strong>urban riots</strong>. Fourteen thousand National Guardsmen patrolled burning streets as thirty-four people died.',
          '<span class="para-ref">[2.2]</span> Over one hundred and fifty cities saw riots between 1965 and 1968, notably Detroit in 1967 where forty-three perished. President Johnson’s 1968 <strong>Kerner Report</strong> issued a blunt verdict. Rejecting claims of outside agitators, it blamed white racism, slum housing, and harsh policing for creating "two societies, one black, one white—separate and unequal".',
        ],
      },
      {
        stage: 3,
        date: '1966–1968',
        title: 'Stokely Carmichael & the Rise of ‘Black Power’',
        tag: '✊ BLACK POWER RISE',
        actor: 'Stokely Carmichael, James Meredith & Militant SNCC Organisers',
        trigger: 'After James Meredith was shot on a Mississippi march, SNCC leader Stokely Carmichael urged "Black Power" over patience.',
        desc: 'Black Power • Stokely Carmichael • SNCC',
        connective:
          'Transformed cultural pride and pushed white allies out of militant civil rights leadership.',
        question: 'How did Stokely Carmichael redefine civil rights through ‘Black Power’ in 1966?',
        level_4:
          'During June 1966’s Meredith March, SNCC chair Stokely Carmichael rejected slow integration, rallying crowds behind "Black Power"—urging African Americans to control their own schools, politics, and businesses while celebrating "Black is Beautiful" pride.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive Ideology Breakdown',
          title: 'What Did ‘Black Power’ Mean in Practice (1966–1970)?',
          default_index: 0,
          caption: 'Explore the four connected pillars championed by Stokely Carmichael and Black Power activists.',
          so_what: 'Even as white voters grew frightened by militant rhetoric, Black Power built enduring cultural confidence and political office-holding.',
          steps: [
            {
              tab_label: '1. Politics',
              date: 'Own Decisions',
              badge: 'Independent Voice',
              color: '#0284c7',
              title: 'Black Voters & Black Mayors',
              prose: 'Carmichael urged Black communities to elect their own independent representatives rather than begging liberal white northern politicians for favours.',
            },
            {
              tab_label: '2. Economics',
              date: 'Local Control',
              badge: 'Black Businesses',
              color: '#059669',
              title: 'Controlling Neighbourhood Wealth',
              prose: 'Activists demanded Black ownership of inner-city shops, banks, and schools so profits stayed inside Black neighbourhoods instead of draining to white landlords.',
            },
            {
              tab_label: '3. Culture',
              date: 'Pride & Identity',
              badge: 'Black is Beautiful',
              color: '#b45309',
              title: 'Celebrating African Heritage',
              prose: 'Millions embraced natural Afro hairstyles, African clothing, James Brown’s "Say It Loud—I’m Black and I’m Proud", and the push for Black Studies inside universities.',
            },
            {
              tab_label: '4. Pushback',
              date: 'White Backlash',
              badge: 'Split Movement',
              color: '#dc2626',
              title: 'Alienating Moderate Allies',
              prose: 'Alarmed by armed rhetoric, many northern white liberals withdrew financial support from SNCC and CORE, widening splits with King’s older SCLC.',
            },
          ],
        },
        vss_stat: '1966 Meredith March • "Black Is Beautiful"',
        vss_html:
          'SNCC leader <strong>Stokely Carmichael</strong> launched <strong>Black Power</strong> in 1966, championing Black political control, pride, and independence.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Frustration boiled over onto national roads in June 1966. Activist James Meredith was shot while walking alone across Mississippi to encourage Black voters, so leaders finished his march. At a rally in Greenwood, young SNCC chairman <strong>Stokely Carmichael</strong> rejected begging for white sympathy and led thunderous chants for <strong>Black Power</strong>.',
          '<span class="para-ref">[3.2]</span> To Carmichael, <strong>Black Power</strong> meant African Americans controlling their own schools, businesses, and independent politics. Soon SNCC and CORE expelled white leaders. Cultural pride soared behind "Black is Beautiful", Afro hairstyles, and Black History courses. Yet alarmed white voters hardened sharply against further civil rights concessions.',
        ],
      },
      {
        stage: 4,
        date: '1966–1970',
        title: 'The Black Panthers: Self-Defence & Community Survival',
        tag: '🐆 TEN-POINT PROGRAMME',
        actor: 'Huey Newton, Bobby Seale, Eldridge Cleaver & Fred Hampton',
        trigger: 'Oakland youths formed armed street patrols alongside free breakfast kitchens, drawing fierce FBI COINTELPRO raids.',
        desc: 'Black Panthers • Huey Newton • Bobby Seale • Ten-Point Programme',
        connective:
          'Combined practical community welfare with armed deterrence until deadly police raids shattered their leadership.',
        question: 'Why did Black Panthers win city support yet face police raids?',
        level_4:
          'Founded in Oakland in 1966 by Huey Newton and Bobby Seale, the Black Panthers patrolled police legally with shotguns while feeding twenty thousand children free breakfasts; alarmed authorities and FBI COINTELPRO raids killed leaders like Fred Hampton.',
        image: '/images/aqa_america_opportunity/l11_b1_malcolm_x_mlk_1964.jpg',
        image_alt: '1969 AP Wirephoto collage showing four Black Panther Party leaders Eldridge Cleaver, Bobby Seale, Huey Newton, and Chicago chairman Fred Hampton',
        caption: '1969 news wirephoto profiling Black Panther Party leaders Eldridge Cleaver, Bobby Seale, Huey Newton, and Fred Hampton before Hampton was shot dead in a Chicago raid (Public Domain).',
        vss_stat: '20,000 Free Breakfasts • FBI Crackdown',
        vss_html:
          'The <strong>Black Panthers</strong> combined armed anti-brutality patrols with free children’s breakfasts before police raids and FBI infiltration broke them.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> In October 1966, Oakland students Huey Newton and Bobby Seale formed the <strong>Black Panthers</strong>. Wearing black berets, Panthers legally carried lawbooks and shotguns to patrol police cars and halt street brutality. Their Ten-Point Programme demanded full employment, decent housing, Black jury trials, and release from military conscription.',
          '<span class="para-ref">[4.2]</span> Beyond gun-patrol headlines, the <strong>Black Panthers</strong> ran vital neighbourhood "survival programmes". They fed free hot breakfasts to twenty thousand schoolchildren daily, ran free health clinics, and tested for sickle-cell anaemia. Alarmed, FBI director Hoover launched covert COINTELPRO spying. Violent police raids—killing Chicago leader Fred Hampton in 1969—shattered the party.',
        ],
      },
      {
        stage: 5,
        date: '1968–1970',
        title: 'The 1968 Mexico Olympics & Shifting Legacy',
        tag: '🥇 PODIUM SALUTE',
        actor: 'Tommie Smith, John Carlos, Peter Norman & Poor People’s Marchers',
        trigger: 'Martin Luther King Jr.’s murder and silent Black Power salutes at the Mexico Games broadcast unresolved inequality globally.',
        desc: '1968 Mexico Olympics • Tommie Smith • John Carlos • urban riots',
        connective:
          'Left civil rights deeply transformed legally by 1970 yet still divided over northern poverty and policing.',
        question: 'Why did the 1968 Mexico Olympics protest echo around the world?',
        level_4:
          'Months after Martin Luther King Jr.’s 1968 assassination sparked riots in over one hundred cities, US sprinters Tommie Smith and John Carlos raised black-gloved fists and wore bare socks at the 1968 Mexico Olympics podium to protest poverty and racism worldwide.',
        image: '/images/aqa_america_opportunity/l11_src_d_poor_peoples_campaign_1968.jpg',
        image_alt: 'Large June 1968 Poor People’s Campaign solidarity crowd gathered in Lafayette Park across from the White House after King’s death',
        caption: 'Demonstrators at the 1968 Poor People’s Campaign in Washington DC, carrying forward King’s final economic justice push weeks after his assassination (LOC, Public Domain).',
        vss_stat: '1968 Podium Protest • King Assassinated',
        vss_html:
          'Following Martin Luther King Jr.’s 1968 murder, Tommie Smith and John Carlos’s <strong>1968 Mexico Olympics</strong> protest broadcast Black Power to millions worldwide.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Tragedy struck in April 1968 when Martin Luther King Jr. was assassinated in Memphis while backing striking dustmen. Riots swept over a hundred cities, yet Congress passed the 1968 Fair Housing Act days later. Meanwhile, King’s allies carried forward his Poor People’s Campaign, even as grieving youths doubted non-violence.',
          '<span class="para-ref">[5.2]</span> Six months later came an unforgettable image at the <strong>1968 Mexico Olympics</strong>. Sprinters Tommie Smith and John Carlos stood barefoot on the medal podium for Black poverty. Both bowed their heads during the anthem and raised black-gloved fists while silver medallist Peter Norman wore a human-rights badge, beaming Black Power worldwide.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Malcolm X Speaks on "The Ballot or the Bullet" (April 1964)',
        type: 'text',
        quote:
          'It is criminal to teach a man not to defend himself when he is the constant victim of brutal attacks. We are non-violent with people who are non-violent with us. If the government cannot enforce the law to protect our homes and churches in Alabama or Harlem, we have the natural right to defend ourselves.',
        provenance: 'Adapted from Malcolm X’s speech "The Ballot or the Bullet", delivered in Cleveland, Ohio, 3 April 1964.',
        question_badge: 'Line of Argument',
        question: 'How does Source A explain Malcolm X’s disagreement with strict non-violence?',
        model_answer:
          'Source A argues that while Black citizens should remain peaceful toward peaceful neighbours, demanding strict non-violence against racist bombs and police violence leaves victims defenceless when the federal government fails to protect them.',
        context:
          'Shortly after making this speech in 1964, Malcolm X broke from Elijah Muhammad’s Nation of Islam, undertook his pilgrimage to Mecca, and began seeking united civil rights action.',
        discussion_prompt:
          'Why did arguments like Source A sound far more convincing to young Black residents in Harlem or Watts than to churchgoers in Montgomery?',
      },
      {
        letter: 'B',
        title: 'Black Panther Party Rally at Hunter College, New York (1970)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l11_b4_black_panthers_rally.jpg',
        image_alt: 'Large indoor rally at Hunter College in New York showing Black Panther members raising clenched fists beneath banners in 1970',
        caption: 'Supporters raising Black Power salutes at a 1970 Panther 21 defence rally in New York during intense police and FBI crackdowns (Public Domain).',
        provenance: 'Documentary photograph of a Black Panther rally at Hunter College, New York, 1970.',
        question_badge: 'Source Inference',
        question: 'What does Source B suggest about the Black Panthers’ appeal and relationship with the authorities by 1970?',
        model_answer:
          'Source B shows strong disciplined urban backing for the Panthers alongside raised clenched fists, yet its context—protesting mass arrests—also reveals how fiercely police and the FBI targeted party members.',
        context:
          'The "Panther 21" arrested in New York in 1969 spent two years awaiting trial before a jury acquitted every defendant of all 156 charges in under two hours.',
        discussion_prompt:
          'Why did militant imagery like berets and raised fists make white suburban voters fear the Black Panthers even while the party ran free breakfast kitchens?',
      },
      {
        letter: 'C',
        title: 'Aftermath of the Detroit Urban Riot on Twelfth Street (July 1967)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l11_src_c_detroit_1967.jpg',
        image_alt: 'Street in Detroit after July 1967 rioting lined with gutted brick buildings, shattered shop windows, and collapsed rubble',
        caption: 'Burned-out commercial blocks on Twelfth Street in Detroit after five days of July 1967 urban riots left forty-three dead and thousands arrested (Public Domain).',
        provenance: 'Press photograph showing commercial damage in Detroit, Michigan following July 1967 unrest.',
        question_badge: 'Urban Crisis',
        question: 'What does Source C reveal about the scale and consequences of the 1965–1967 northern urban riots?',
        model_answer:
          'Source C shows entire city blocks reduced to gutted ruins—proving that deep anger over policing, slums, and joblessness in northern cities destroyed neighbourhoods and shattered white political goodwill.',
        context:
          'Detroit’s 1967 riot broke out after police raided an unlicensed neighbourhood welcoming party for two returning Black soldiers.',
        discussion_prompt:
          'Why did devastating images like Source C cause many white suburban voters to demand "law and order" rather than higher anti-poverty spending?',
      },
      {
        letter: 'D',
        title: 'Conclusions of the National Advisory Commission on Civil Disorders (Kerner Report, 1968)',
        type: 'text',
        quote:
          'This is our basic conclusion: our nation is moving toward two societies, one black, one white—separate and unequal. White racism is essentially responsible for the explosive mixture accumulating in our cities: pervasive discrimination in employment, education, and housing, plus aggressive policing inside impoverished ghettos.',
        provenance: 'Excerpt from the Report of the National Advisory Commission on Civil Disorders (the Kerner Report), February 1968.',
        question_badge: 'Reliability & Provenance',
        question: 'Why was the verdict in Source D so remarkable given who produced the Kerner Report?',
        model_answer:
          'Appointed by President Johnson and made up largely of moderate white politicians, the Kerner Commission was expected to blame agitators—yet honestly blamed systemic white racism, slums, and policing for the riots.',
        context:
          'Johnson ignored most of the Kerner Report’s costly housing and job recommendations because rising Cold War defence spending and conservative backlash blocked new funding.',
        discussion_prompt:
          'Why was President Johnson reluctant to adopt the Kerner Report’s bold urban spending plans in 1968?',
      },
      {
        letter: 'E',
        title: 'The Black Panther Newspaper Featuring Huey Newton & Bobby Seale (1969)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l11_ex_black_panthers_breakfast.jpg',
        image_alt: 'Front page of The Black Panther newspaper showing co-founders Huey P. Newton and Bobby Seale with headlines publicising their platform',
        caption: 'Issue of "The Black Panther" community newspaper featuring co-founders Huey Newton and Bobby Seale, promoting both self-defence and community survival projects (NMAAHC, CC0/PD).',
        provenance: 'Front cover of "The Black Panther" newspaper published by the Black Panther Party, late 1960s (Smithsonian NMAAHC).',
        question_badge: 'Historical Nuance',
        question: 'How does Source E help historians look beyond newspaper headlines about Panther gunfights?',
        model_answer:
          'Source E shows the Black Panthers running an organised political newspaper to publicise their Ten-Point Programme—demanding jobs, housing, education, and free community programmes like breakfasts for twenty thousand children.',
        context:
          'At its peak in 1969–1970, "The Black Panther" newspaper sold over one hundred thousand copies a week across urban chapters nationwide.',
        discussion_prompt:
          'Why do you think school textbooks often mention Panther shotguns first while leaving their breakfast and health clinics in smaller print?',
      },
    ],
    vocab: [
      { term: 'Malcolm X', definition: 'Charismatic Black nationalist leader who criticized non-violence and urged Black pride and self-defence before his 1965 murder.' },
      { term: 'Nation of Islam', definition: 'Religious Black nationalist movement (Black Muslims) led by Elijah Muhammad advocating self-reliance and separation.' },
      { term: 'Watts', definition: 'Los Angeles district where six days of August 1965 urban riots left thirty-four people dead after a police arrest clash.' },
      { term: 'Kerner Report', definition: 'Landmark 1968 federal report concluding white racism, ghetto slums, and policing caused urban riots and warning of "two unequal societies".' },
      { term: 'Black Power', definition: 'Militant slogan popularised in 1966 calling for Black political control, economic self-help, and pride in African identity.' },
      { term: 'Stokely Carmichael', definition: 'Young SNCC chairman who rallied crowds with "Black Power" during June 1966’s Meredith March through Mississippi.' },
      { term: 'Black Panthers', definition: 'Oakland militant party formed by Huey Newton and Bobby Seale combining armed police patrols with free children’s breakfasts.' },
      { term: '1968 Mexico Olympics', definition: 'Global sporting stage where US sprinters Tommie Smith and John Carlos raised black-gloved fists for Black Power and human rights.' },
    ],
    vocab_cloze_text:
      'Rejecting strict non-violence, [Malcolm X] and the [Nation of Islam] built urban Black pride before devastating riots struck [Watts] and Detroit. While the [Kerner Report] blamed white racism, [Stokely Carmichael] championed [Black Power], the [Black Panthers] guarded Oakland streets and served breakfasts, and two sprinters stunned the [1968 Mexico Olympics].',
    do_now: [
      { stage: 1, question: 'What did the May 1954 Supreme Court ruling in Brown v. Board of Education decide?', answer: 'Segregated public schools were unconstitutional', explanation: 'Thurgood Marshall’s victory ended "separate but equal" legally.' },
      { stage: 1, question: 'Why did the 1955 acquittal of Emmett Till’s murderers anger millions?', answer: 'An all-white Mississippi jury freed confessed killers in 67 minutes', explanation: 'His open-casket Chicago funeral ignited fierce determination for action.' },
      { stage: 2, question: 'How did 40,000 Black residents win the 1955–1956 Montgomery Bus Boycott?', answer: 'Walked or carpooled for 381 days after Rosa Parks’s arrest', explanation: 'Economic pressure and a Supreme Court order ended bus segregation.' },
      { stage: 2, question: 'Why did President Eisenhower send 1,000 US paratroopers to Little Rock in 1957?', answer: 'To escort nine Black pupils past mobs and Governor Faubus', explanation: 'Arkansas defied federal school integration courts on live television.' },
      { stage: 3, question: 'What did the 1960 Greensboro Sit-Ins and 1961 Freedom Rides challenge?', answer: 'Whites-only lunch counters and segregated southern buses', explanation: 'Seventy thousand youths joined SNCC and CORE non-violent protests.' },
      { stage: 3, question: 'How many citizens gathered at the August 1963 March on Washington?', answer: 'Around two hundred and fifty thousand marchers', explanation: 'Martin Luther King Jr. delivered "I Have a Dream" at the Lincoln Memorial.' },
      { stage: 4, question: 'What landmark bans were written into the July 1964 Civil Rights Act?', answer: 'Outlawed public, school, and job racial segregation', explanation: 'Signed by President Lyndon B. Johnson after Birmingham and Washington marches.' },
      { stage: 4, question: 'Which 1965 Alabama protest triggered the August 1965 Voting Rights Act?', answer: 'Selma’s "Bloody Sunday" march on Edmund Pettus Bridge', explanation: 'The Act outlawed literacy tests and sent federal registrars south.' },
      { stage: 5, question: 'How did William Levitt’s Levittown exclude Black veterans in the 1950s?', answer: 'Whites-only lease covenants banned Black buyers', explanation: 'Suburban wealth remained heavily segregated despite GI Bill growth.' },
      { stage: 5, question: 'What brought Senator Joseph McCarthy’s smear campaign down in 1954?', answer: 'Live televised Army-McCarthy hearings and Senate censure', explanation: 'Viewers recoiled from his unsubstantiated bullying.' },
    ],
    quiz: [
      { stage: 1, q: 'Why did Malcolm X replace his surname "Little" with an "X"?', options: ['Shed his "slave name" in prison', 'Because he hated sports', 'To hide from HUAC tax agents', 'To join Martin Luther King Jr.’s SCLC'], a: 'Shed his "slave name" in prison', explanation: 'Shedding slave surnames became a hallmark of Nation of Islam pride.' },
      { stage: 1, q: 'Why did Malcolm X criticize strict non-violence?', options: ['Left families defenceless against Klan bombs and police clubs', 'He thought southern buses were already integrated', 'He opposed voting rights in New York', 'He backed Herbert Hoover’s rugged individualism'], a: 'Left families defenceless against Klan bombs and police clubs', explanation: 'Malcolm X urged freedom "by any means necessary" when communities faced violence.' },
      { stage: 1, q: 'What did Malcolm X pursue after breaking with the Nation of Islam in 1964?', options: ['Sought wider alliances beyond the Nation of Islam', 'Stopped supporting civil rights altogether', 'Joined the Republican Liberty League', 'Praised southern Jim Crow governors'], a: 'Sought wider alliances beyond the Nation of Islam', explanation: 'He sought broader human-rights alliances before his tragic 1965 murder.' },
      { stage: 1, q: 'What happened to Malcolm X in February 1965?', options: ['Assassinated in Harlem in February 1965', 'Appointed to the Supreme Court by LBJ', 'Moved permanently to California', 'Elected mayor of Chicago'], a: 'Assassinated in Harlem in February 1965', explanation: 'His New York assassination deeply shaped militant Black Power youth.' },
      { stage: 2, q: 'What sparked the August 1965 Watts urban riots in Los Angeles?', options: ['Police arrest amid unemployment and tension', 'Governor Faubus closing high schools', 'The death of Al Capone', 'Supreme Court bans on radios'], a: 'Police arrest amid unemployment and tension', explanation: 'Thirty-four people died over six days just five days after the Voting Rights Act passed.' },
      { stage: 2, q: 'Which northern industrial city saw the deadliest single 1967 riot with forty-three deaths?', options: ['Detroit, Michigan', 'Seattle, Washington', 'Topeka, Kansas', 'Montgomery, Alabama'], a: 'Detroit, Michigan', explanation: 'Tanks patrolled burned streets on Twelfth Street during five days of chaos.' },
      { stage: 2, q: 'What was the shocking main conclusion of the 1968 Kerner Report?', options: ['White racism, slum housing, and harsh policing divided America', 'Foreign Soviet spies started every urban riot', 'African Americans had achieved full equality everywhere', 'Black Panthers alone caused the Detroit fires'], a: 'White racism, slum housing, and harsh policing divided America', explanation: 'The bipartisan commission squarely blamed systemic racism rather than agitators.' },
      { stage: 2, q: 'What famous warning did the 1968 Kerner Report give about America’s racial divide?', options: ['Two societies, one black, one white—separate and unequal', 'All urban ghettos had disappeared', 'Sent paratroopers to arrest mayors', 'Repealed the 1964 Civil Rights Act'], a: 'Two societies, one black, one white—separate and unequal', explanation: 'It exposed deep urban poverty outside the Jim Crow South.' },
      { stage: 3, q: 'During which June 1966 Mississippi protest did Stokely Carmichael launch the "Black Power" slogan?', options: ['The Meredith March Against Fear', 'The Montgomery Bus Boycott', 'The Bonus Army March', 'The 1963 March on Washington'], a: 'The Meredith March Against Fear', explanation: 'After James Meredith was shot, Carmichael’s "Black Power" chants electrified younger crowds.' },
      { stage: 3, q: 'What did Stokely Carmichael mean by "Black Power"?', options: ['African Americans controlling their own schools, businesses, and politics', 'Returning to southern plantations', 'Joining white suburban councils silently', 'Banning African American newspapers'], a: 'African Americans controlling their own schools, businesses, and politics', explanation: 'He urged Black communities to build self-determination rather than beg for white sympathy.' },
      { stage: 3, q: 'How did SNCC and CORE change their leadership under Black Power after 1966?', options: ['Expelled white leaders from SNCC and CORE', 'Merged into the Ku Klux Klan', 'Stopped registering Black voters altogether', 'Moved headquarters to London'], a: 'Expelled white leaders from SNCC and CORE', explanation: 'This shift alienated many white liberal allies.' },
      { stage: 3, q: 'What cultural slogan reflected growing pride in Afro hair, African dress, and Black history?', options: ['"Black is Beautiful"', '"Rugged Individualism"', '"Share Our Wealth"', '"Double V"'], a: '"Black is Beautiful"', explanation: 'Cultural pride reshaped university curricula, fashion, and music nationwide.' },
      { stage: 4, q: 'Who co-founded the Black Panther Party in Oakland, California in October 1966?', options: ['Huey Newton and Bobby Seale', 'Martin Luther King Jr. and Rosa Parks', 'Thurgood Marshall and John Lewis', 'Tommie Smith and John Carlos'], a: 'Huey Newton and Bobby Seale', explanation: 'They formed the Black Panther Party to monitor Oakland police brutality.' },
      { stage: 4, q: 'Which practical community "survival programme" did the Black Panthers famously run for poor city families?', options: ['Free hot breakfasts for twenty thousand children plus neighbourhood health clinics', 'Cheap Levittown mortgage loans', 'Hollywood cinema tickets', 'TVA rural dams'], a: 'Free hot breakfasts for twenty thousand children plus neighbourhood health clinics', explanation: 'Community services built grassroots respect alongside armed patrol headlines.' },
      { stage: 4, q: 'How did FBI director J. Edgar Hoover try to destroy the Black Panthers by 1969?', options: ['Covert COINTELPRO spying and violent police raids', 'Hired Huey Newton to lead police training', 'Funded Panther breakfast kitchens', 'Asked Congress to drop surveillance'], a: 'Covert COINTELPRO spying and violent police raids', explanation: 'Raids killing leaders like Fred Hampton shattered the party leadership.' },
      { stage: 4, q: 'Why did Black Panthers carry lawbooks and loaded shotguns on Oakland streets?', options: ['Patrol police cars and halt street brutality', 'Planned an immediate war against Canada', 'Police invited them as deputy sheriffs', 'Sold weapons at lunch counters'], a: 'Patrol police cars and halt street brutality', explanation: 'Californian open-carry laws allowed Panthers to monitor police arrests legally.' },
      { stage: 5, q: 'Why did Tommie Smith and John Carlos stand barefoot raising black-gloved fists in 1968?', options: ['For Black poverty and raised fists', 'Because their running shoes broke in the final', 'To celebrate Levittown mortgages', 'In protest against Australian rules'], a: 'For Black poverty and raised fists', explanation: 'Their silent Mexico podium protest beamed Black Power worldwide.' },
      { stage: 5, q: 'How did white Australian silver medallist Peter Norman show solidarity at the 1968 Mexico Olympics?', options: ['Wore an Olympic Project for Human Rights badge on the podium beside Smith and Carlos', 'Walked off the stadium track', 'Reported them to FBI agents', 'Refused his silver medal'], a: 'Wore an Olympic Project for Human Rights badge on the podium beside Smith and Carlos', explanation: 'Norman backed their protest and later endured sporting ostracism in Australia too.' },
      { stage: 5, q: 'What event in April 1968 sparked riots across more than one hundred US cities?', options: ['The assassination of Martin Luther King Jr. in Memphis', 'The conviction of Alger Hiss', 'Passage of the 1964 Civil Rights Act', 'Rosa Parks’s bus arrest'], a: 'The assassination of Martin Luther King Jr. in Memphis', explanation: 'Yet Congress quickly passed the 1968 Fair Housing Act days later.' },
      { stage: 5, q: 'Which federal law did Congress pass days after Martin Luther King Jr.’s April 1968 murder?', options: ['The 1968 Fair Housing Act', 'Built free skyscrapers in Detroit', 'Abolished the Supreme Court', 'Banned all student protests'], a: 'The 1968 Fair Housing Act', explanation: 'Even amid urban grief, Congress outlawed racial housing discrimination.' },
    ],
    exam_practice: {
      q4: {
        question: 'Describe two ways in which the Black Power movement (1965–1970) differed from Martin Luther King Jr.’s non-violent campaigns. [4 marks]',
        feature1_model:
          'One difference was attitude toward self-defence: whereas King urged non-violence, Malcolm X and the Black Panthers backed armed self-defence against racist attacks and police brutality.',
        feature2_model:
          'A second difference was goals and leadership: Stokely Carmichael urged Black Power independence—expelling white organisers from SNCC to control Black politics, businesses, and pride—rather than multiracial integration.',
      },
      q5: {
        question: 'In what ways were the lives of African Americans affected by the rise of Black Power and urban unrest between 1965 and 1970? Explain your answer. [8 marks]',
        tier_l1:
          'Riots burned parts of Watts and Detroit so people got hurt and lost shops. Also the Black Panthers fed children free breakfasts and athletes protested at the 1968 Olympics.',
        tier_l2:
          'Urban unrest and Black Power brought both acute hardship and fierce new pride. Watts (1965) and Detroit (1967) riots killed dozens, ruined neighbourhoods, and hardened white backlash; yet Stokely Carmichael’s Black Power slogan sparked "Black is Beautiful" cultural confidence, the Black Panthers fed twenty thousand children free breakfasts, and the 1968 Mexico Olympics broadcast equality worldwide.',
        tier_l4:
          '<p>Between 1965 and 1970, urban unrest damaged inner-city neighbourhoods while exposing northern inequality nationwide. In Watts (1965) and Detroit (1967), anger over over-thirty-per-cent youth unemployment, slum housing, and harsh policing exploded into riots killing thirty-four and forty-three people respectively and gutting local businesses. Although the 1968 Kerner Report honestly blamed systemic white racism, frightening television scenes alienated conservative white voters and stalled ambitious federal urban aid—leaving many ghettos poorer still after King’s 1968 assassination.</p><p>Yet Black Power simultaneously transformed African American confidence and community organisation. Inspired by Malcolm X and Stokely Carmichael, millions embraced "Black is Beautiful" cultural pride, won Black Studies courses, and pursued independent local politics. In Oakland and Chicago, the Black Panthers paired armed police patrols with free clinics and breakfasts for twenty thousand children before FBI COINTELPRO raids decimated them. Meanwhile, Tommie Smith and John Carlos’s black-gloved salute at the 1968 Mexico Olympics carried Black pride and unfinished grievance to a global audience.</p>',
      },
      q6: {
        question: 'Which of the following was the more important reason why militant Black Power grew after 1965: • frustration with northern poverty, policing, and the limits of 1964–1965 laws • the leadership and ideas of Malcolm X, Stokely Carmichael, and the Black Panthers? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['frustration with northern poverty, policing, and the limits of 1964–1965 laws', 'the leadership and ideas of Malcolm X, Stokely Carmichael, and the Black Panthers'],
        tier_l1:
          'Black people in northern cities still had bad housing, joblessness, and rough policing even after the 1964 and 1965 laws. Also Malcolm X, Stokely Carmichael, and the Black Panthers inspired them to fight back.',
        tier_l2:
          'Frustration with northern slum housing, over-thirty-per-cent youth unemployment, and brutal policing sparked riots in Watts in 1965 and Detroit in 1967 because southern civil rights laws barely helped northern ghettos. Meanwhile, Malcolm X’s speeches, Stokely Carmichael’s 1966 Black Power call, and the Black Panthers’ Ten-Point Programme gave that anger proud political direction.',
        tier_l4:
          '<p>Deep social frustration across northern and western cities provided the explosive fuel for militancy after 1965. Although the 1964 Civil Rights Act and 1965 Voting Rights Act dismantled southern Jim Crow, African Americans in Los Angeles, Detroit, and Harlem already held the vote yet remained trapped in segregated slums, underfunded schools, over-thirty-per-cent youth unemployment, and hostile policing. Just five days after Johnson signed the Voting Rights Act, despair ignited the Watts riot—and as the 1968 Kerner Report later admitted, systemic white racism created an urban powder keg that King’s southern non-violence struggled to relieve.</p><p>Nevertheless, dynamic leaders turned raw urban anger into an organised ideology of Black Power. Malcolm X and the Nation of Islam taught northern audiences to take pride in African heritage and defend themselves rather than bow to beatings. After Malcolm’s 1965 murder, Stokely Carmichael seized the 1966 Meredith March to define Black Power as independent political and economic control, while Huey Newton and Bobby Seale’s Black Panthers built street patrols, free breakfasts, and a Ten-Point Programme mirrored globally by Smith and Carlos at the 1968 Mexico Olympics.</p><p>Overall, frustration with northern poverty, policing, and the limits of 1964–1965 laws was the more fundamental root cause of Black Power’s rise. Leaders like Carmichael and Newton gave bold voice and structure to that grievance, yet it was the undeniable reality of unaddressed slum poverty and police brutality—proved across more than one hundred and fifty urban riots—that made millions reject patient southern gradualism.</p>',
      },
    },
    four_corners: {
      prompt: 'What defined the Black Power era (1965–1970) most deeply?',
      corners: [
        { label: 'Malcolm X’s Critique', summary: 'Nation of Islam & self-defence challenged non-violence.' },
        { label: 'Watts & Kerner Report', summary: '150+ urban riots exposed "two unequal societies".' },
        { label: 'Black Power & Panthers', summary: 'Cultural pride, self-rule, patrols & 20,000 breakfasts.' },
        { label: '1968 Mexico Olympics', summary: 'Smith & Carlos beamed Black Power to the whole world.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 12 (KT 3.4): New Frontier, Great Society & Second-Wave Feminism (1960–1973)
  // ==========================================================================
  {
    id: 'aqa_america_opportunity_l12',
    num: '12',
    ktNum: 3,
    prefix: 'KT 3.4',
    thematic_strand: 'Liberal Reform, Welfare Expansion & Women’s Liberation',
    title: 'KT 3.4: New Frontier, Great Society & the Women’s Movement (1960–1973)',
    enquiry: 'How far did JFK, LBJ, and second-wave feminism transform equality in America by 1973?',
    datesBadge: '1960–1973',
    topicLabel: 'Part 3 (KT3): Post-war America, 1945–1973',
    specification_anchor:
      '3.4 A changing society: New Frontier, Great Society, and feminism, 1960–1973: John F. Kennedy’s ‘New Frontier’ and Lyndon B. Johnson’s ‘Great Society’ (Medicare, Medicaid, War on Poverty); second-wave feminism and the women’s movement: Betty Friedan, NOW, Equal Pay Act (1963), Equal Rights Amendment, and Roe v. Wade (1973).',
    learning_objective:
      'Assess the achievements and limits of John F. Kennedy’s ‘New Frontier’ and Lyndon B. Johnson’s ‘Great Society’ (Medicare, Medicaid, War on Poverty), and evaluate how Betty Friedan, NOW, the Equal Pay Act, ERA campaign, and Roe v. Wade reshaped women’s lives up to 1973.',
    banner_image: '/images/aqa_america_opportunity/l12_banner_womens_strike_1970.jpg',
    banner_caption:
      'Thousands of women marching down Fifth Avenue in New York during the Women’s Strike for Equality on 26 August 1970 demanding equal pay, childcare, and rights (LOC, Public Domain).',
    cameo_image: '/images/aqa_america_opportunity/l12_cameo_lbj_medicare_1965.jpg',
    cameo_caption:
      'President Lyndon B. Johnson signing the 1965 Medicare Act beside former President Harry S. Truman, extending federal health cover to older Americans (LBJ Library, Public Domain).',
    bridges: ['JFK New Frontier', 'LBJ Great Society', 'Welfare & Limits', 'Friedan & NOW', 'ERA & Roe v. Wade'],
    stages: [
      {
        stage: 1,
        date: '1961–1963',
        title: 'John F. Kennedy’s ‘New Frontier’',
        tag: '🚀 VISION & DEADLOCK',
        actor: 'John F. Kennedy, Peace Corps Volunteers & Conservative Congress',
        trigger: 'Youthful optimism raised minimum wages and launched the Peace Corps, yet conservative lawmakers blocked health and civil rights bills.',
        desc: 'John F. Kennedy • New Frontier • Peace Corps • minimum wage',
        connective:
          'Set an inspiring agenda for overcoming poverty and inequality that only Lyndon Johnson’s legislative mastery later enacted.',
        question: 'What did John F. Kennedy’s ‘New Frontier’ achieve—and why were many bills blocked?',
        level_4:
          'John F. Kennedy’s "New Frontier" raised the minimum wage, funded slum clearance, created the Peace Corps, and sparked the Apollo space race; however, southern Democrats and Republicans blocked his Medicare and education bills until his 1963 assassination.',
        image: '/images/aqa_america_opportunity/l12_ex_jfk_new_frontier_1961.jpg',
        image_alt: 'President John F. Kennedy shaking hands with young Peace Corps volunteers on the White House lawn in August 1961',
        caption: 'President John F. Kennedy greeting Peace Corps volunteers at the White House in August 1961, embodying the youthful idealism of his New Frontier (JFK Library, Public Domain).',
        vss_stat: '$1.25 Min Wage • Conservative Blockade',
        vss_html:
          '<strong>John F. Kennedy</strong>’s <strong>New Frontier</strong> lifted minimum wages and launched the Peace Corps, though Congress blocked wider healthcare and school bills.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Elected in 1960 as America’s youngest president, <strong>John F. Kennedy</strong> summoned citizens to a bold <strong>New Frontier</strong> tackling poverty and outdated schools. Kennedy raised the federal minimum wage from $1.00 to $1.25 an hour and boosted Social Security. He also funded urban slum clearance and created the 1961 Peace Corps for overseas volunteers.',
          '<span class="para-ref">[1.2]</span> Yet <strong>John F. Kennedy</strong>’s domestic agenda collided with a conservative Congress. Southern Democrats and Republicans feared federal meddling in segregated schools and state budgets. They blocked his elderly health insurance, school grant, and civil rights bills. When Kennedy was assassinated in Dallas in November 1963, most New Frontier reforms stayed stalled.',
        ],
      },
      {
        stage: 2,
        date: '1964–1968',
        title: 'Lyndon B. Johnson’s ‘Great Society’: War on Poverty, Medicare & Medicaid',
        tag: '🏥 HEALTHCARE & POVERTY',
        actor: 'Lyndon B. Johnson, Uninsured Elderly Citizens & Appalachian Families',
        trigger: 'Sweeping 1964 landslide votes allowed LBJ to enact the boldest federal welfare expansion since FDR’s New Deal.',
        desc: 'Lyndon B. Johnson • Great Society • War on Poverty • Medicare • Medicaid',
        connective:
          'Lifted millions out of medical ruin and cut American poverty nearly in half within a single decade.',
        question: 'How did Lyndon Johnson’s ‘Great Society’ and Medicare reshape aid?',
        level_4:
          'Winning a huge 1964 landslide, Lyndon B. Johnson launched the Great Society and War on Poverty: 1965 laws created Medicare (health insurance for over-65s) and Medicaid (medical cover for the poor), cutting overall US poverty from 22% to 12%.',
        image: '/images/aqa_america_opportunity/l12_b1_lbj_war_on_poverty_1964.jpg',
        image_alt: 'President Lyndon B. Johnson speaking with unemployed coal miner Tom Fletcher on his wooden porch in Inez, Kentucky in May 1964',
        caption: 'President Lyndon B. Johnson visiting unemployed Kentucky miner Tom Fletcher in May 1964 to build backing for his War on Poverty (LBJ Library, Public Domain).',
        vss_stat: 'Poverty Halved (22% → 12%) • 1965 Medicare',
        vss_html:
          '<strong>Lyndon B. Johnson</strong>’s <strong>Great Society</strong> launched the <strong>War on Poverty</strong> alongside <strong>Medicare</strong> and <strong>Medicaid</strong>, nearly halving poverty by 1973.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Winning a landslide election in 1964, Texan President <strong>Lyndon B. Johnson</strong> vowed to build a <strong>Great Society</strong> free of poverty and racial injustice. Touring poor Appalachian porches like Tom Fletcher’s in Kentucky, Johnson declared a <strong>War on Poverty</strong>. His 1964 Economic Opportunity Act funded Job Corps skills and community action grants.',
          '<span class="para-ref">[2.2]</span> In July 1965, Johnson secured two landmark healthcare laws. <strong>Medicare</strong> gave hospital insurance to every American aged sixty-five and over, while <strong>Medicaid</strong> funded medical care for the poorest families and disabled citizens. Rescuing millions from medical ruin, the <strong>Great Society</strong> helped cut overall poverty from twenty-two per cent in 1960 to twelve per cent by 1973.',
        ],
      },
      {
        stage: 3,
        date: '1965–1970',
        title: 'Head Start, Education & Limits of the Great Society',
        tag: '📚 SCHOOLS & BUDGET STRAIN',
        actor: 'Head Start Pupils, Public Schools & Conservative Critics',
        trigger: 'Major pre-school and university grants expanded opportunity before overseas war costs and conservative critiques slowed funding.',
        desc: 'Great Society • Head Start • War on Poverty • limits',
        connective:
          'Showed how domestic social programmes expanded education dramatically while still sparking fierce debates over welfare costs.',
        question: 'What did Great Society school reforms win—and why slow after 1966?',
        level_4:
          'Johnson’s 1965 Education Act sent $1 billion to poor schools, Head Start prepared deprived toddlers, and Pell grants widened university entry; however, rising overseas military costs squeezed anti-poverty budgets and conservatives claimed welfare created dependency.',
        image: '/images/aqa_america_opportunity/l12_b2_head_start_classroom.jpg',
        image_alt: 'Young children seated at a brightly lit 1965 Head Start pre-school table during an early-learning programme ceremony',
        caption: 'Early-childhood pupils in a 1965 Head Start classroom; Great Society education grants funded books, meals, and pre-school support in poor districts (Public Domain).',
        vss_stat: '$1bn School Aid • Head Start Pre-School',
        vss_html:
          '<strong>Great Society</strong> laws launched Head Start and $1 billion in school aid, yet overseas defence costs and conservative opposition curbed late-1960s funding.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Alongside healthcare, Johnson poured federal money into schooling. The 1965 Education Act sent one billion dollars toward books and teachers in poor districts, stripping funds from schools resisting integration. Meanwhile, Project Head Start gave deprived four-year-olds meals, health checks, and early reading before school.',
          '<span class="para-ref">[3.2]</span> Yet the <strong>War on Poverty</strong> soon hit sharp financial limits. Rising overseas defence bills after 1966 drained billions away from Job Corps and urban housing schemes. Simultaneously, conservative Republicans claimed expensive Great Society aid bred welfare dependency. Under President Richard Nixon after 1969, anti-poverty ambitions narrowed sharply.',
        ],
      },
      {
        stage: 4,
        date: '1963–1970',
        title: 'Second-Wave Feminism: Betty Friedan, Equal Pay Act & NOW',
        tag: '♀️ FEMINISM REAWAKENED',
        actor: 'Betty Friedan, Eleanor Roosevelt’s Commission & NOW Organisers',
        trigger: 'Millions of college-educated suburban wives chafed against kitchen conformity and widespread workplace pay discrimination.',
        desc: 'second-wave feminism • women’s movement • Betty Friedan • NOW • Equal Pay Act',
        connective:
          'Turned quiet suburban frustration into a national women’s movement fighting workplace and legal discrimination.',
        question: 'How did Betty Friedan, Equal Pay, and NOW launch feminism?',
        level_4:
          'In 1963, Congress passed the Equal Pay Act while Betty Friedan’s "The Feminine Mystique" exposed suburban boredom as "the problem that has no name"; in 1966 she co-founded NOW to fight job discrimination and win childcare and equality.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive Women’s Liberation Engine',
          title: 'How Second-Wave Feminism Transformed Women’s Rights (1963–1973)',
          default_index: 0,
          caption: 'Step through the four milestones from 1963’s workplace debates to 1973’s Supreme Court ruling.',
          so_what: 'While women won historic legal rights in pay, education, and bodily autonomy, fierce conservative resistance stalled the Equal Rights Amendment.',
          steps: [
            {
              tab_label: '1. 1963 Pay & Book',
              date: 'Catalyst Year',
              badge: '59 Cents / $1',
              color: '#0284c7',
              title: 'Equal Pay Act & Betty Friedan',
              prose: 'Working women earned just 59 cents for every male dollar. In 1963, JFK signed the Equal Pay Act while Betty Friedan’s bestselling book named suburban housewives’ quiet unhappiness.',
            },
            {
              tab_label: '2. 1964 & 1966 NOW',
              date: 'Organisation',
              badge: 'Legal Pressure',
              color: '#7c3aed',
              title: 'Title VII & Founding of NOW',
              prose: 'When federal officials ignored sex discrimination under Title VII of the 1964 Civil Rights Act, Betty Friedan and Pauli Murray founded NOW in 1966 to file lawsuits and lobby Congress.',
            },
            {
              tab_label: '3. Protest & Liberation',
              date: '1968–1972',
              badge: '1970 Strike',
              color: '#059669',
              title: 'Women’s Liberation & Title IX',
              prose: 'Younger activists challenged Miss America beauty pageants and marched fifty thousand strong on Fifth Avenue in 1970; in 1972, Title IX banned sex bias across federally funded university courses and sport.',
            },
            {
              tab_label: '4. ERA & Roe (1973)',
              date: '1972–1973',
              badge: 'Court & Stop-ERA',
              color: '#dc2626',
              title: 'Equal Rights Amendment & Roe v. Wade',
              prose: 'Congress approved the Equal Rights Amendment in 1972 before Phyllis Schlafly’s conservative campaign halted state ratification, while Roe v. Wade (1973) established constitutional abortion rights.',
            },
          ],
        },
        vss_stat: '59c Per Male Dollar • NOW (1966)',
        vss_html:
          '<strong>Betty Friedan</strong>’s book, the 1963 <strong>Equal Pay Act</strong>, and founding <strong>NOW</strong> sparked <strong>second-wave feminism</strong> and the 1960s <strong>women’s movement</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> During the 1950s, working women earned just fifty-nine cents for every male dollar. In 1963, two events ignited <strong>second-wave feminism</strong>. Kennedy signed the <strong>Equal Pay Act</strong> requiring equal pay for identical jobs, though executives remained exempt. Meanwhile, <strong>Betty Friedan</strong>’s book <em>The Feminine Mystique</em> named educated suburban housewives’ quiet unhappiness as "the problem that has no name".',
          '<span class="para-ref">[4.2]</span> Officials soon laughed off enforcing the 1964 Civil Rights Act’s sex-equality rules. Outraged, Friedan and lawyer Pauli Murray co-founded "National Organization for Women" (<strong>NOW</strong>) in 1966. Growing past forty thousand members, <strong>NOW</strong> sued discriminatory employers, marched beside younger Women’s Liberation groups, and built a nationwide <strong>women’s movement</strong>.',
        ],
      },
      {
        stage: 5,
        date: '1970–1973',
        title: 'The Equal Rights Amendment, Roe v. Wade (1973) & Limits',
        tag: '⚖️ ERA CLASH & ROE V. WADE',
        actor: 'NOW Marchers, Phyllis Schlafly, Norma McCorvey & Supreme Court Justices',
        trigger: 'Sweeping legal triumphs in Congress and the Supreme Court provoked conservative counter-mobilisation over family and morality.',
        desc: 'Equal Rights Amendment • Roe v. Wade • women’s movement • second-wave feminism',
        connective:
          'Remade women’s educational, career, and reproductive freedoms by 1973 while opening enduring national debates.',
        question: 'How far did Title IX, the ERA, and Roe v. Wade widen rights?',
        level_4:
          'Congress passed the Equal Rights Amendment in 1972 and Title IX barred college sex bias, though Phyllis Schlafly’s STOP ERA campaign stalled ratification; in January 1973, the Supreme Court’s Roe v. Wade ruling legalised first-trimester abortion nationwide.',
        image: '/images/aqa_america_opportunity/l12_b4_era_feminism_march.jpg',
        image_alt: 'Demonstrators in 1972 holding placards reading The Equal Rights Amendment Is For Everyone during a California women’s equality march',
        caption: 'Marchers in 1972 demanding ratification of the Equal Rights Amendment, which passed Congress smoothly before conservative opponents blocked final state approval (CC BY-SA 4.0).',
        vss_stat: '1972 ERA & Title IX • 1973 Roe v. Wade',
        vss_html:
          'Even as Phyllis Schlafly and STOP ERA stalled the <strong>Equal Rights Amendment</strong>, Title IX and 1973’s <strong>Roe v. Wade</strong> advanced the <strong>Women’s Liberation Movement</strong>.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> By the early 1970s, the <strong>women’s movement</strong> reshaped law and campuses. Fifty thousand marched down Fifth Avenue in August 1970, and 1972’s Title IX barred sex bias in universities. Congress also passed the <strong>Equal Rights Amendment</strong> (ERA). Yet Phyllis Schlafly’s STOP ERA campaign warned it threatened family protections, leaving it three states short.',
          '<span class="para-ref">[5.2]</span> Reproductive rights brought an equally decisive battle in January 1973. Ruling seven-to-two in <strong>Roe v. Wade</strong>, the Supreme Court struck down state bans to protect early-pregnancy abortion. Between 1920’s flappers and 1973’s courtrooms, women and minorities expanded legal freedom dramatically, yet wage gaps and fierce debates meant equality stayed unfinished.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'JFK Signing the Equal Pay Act (10 June 1963)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l12_src_a_equal_pay_act_1963.jpg',
        image_alt: 'President John F. Kennedy surrounded by Esther Peterson and female trade union leaders while signing the 1963 Equal Pay Act at the White House',
        caption: 'President Kennedy signing the Equal Pay Act on 10 June 1963 beside Women’s Bureau director Esther Peterson; though a breakthrough, managers and professionals remained exempt (JFK Library, Public Domain).',
        provenance: 'White House photograph by Abbie Rowe of President Kennedy signing the Equal Pay Act, 10 June 1963.',
        question_badge: 'Achievement & Limits',
        question: 'What does Source A show about both progress and limits for working women in 1963?',
        model_answer:
          'Source A captures a landmark federal promise of equal pay for identical factory or office jobs—guided by female labour leaders like Esther Peterson—yet gaps remained because executive, professional, and farm jobs stayed exempt.',
        context:
          'Average full-time female earnings still stood at just fifty-nine cents for every male dollar in 1963, and employers regularly bypassed the law by relabelling identical roles with separate job titles.',
        discussion_prompt:
          'Why did female campaigners realize after Source A that changing single pay laws was not enough without tackling hiring barriers and childcare?',
      },
      {
        letter: 'B',
        title: 'Betty Friedan Describes "The Problem That Has No Name" (1963)',
        type: 'text',
        quote:
          'As she made the beds, shopped for groceries, matched slipcover material, ate peanut butter sandwiches with her children, lay beside her husband at night—she was afraid to ask even of herself the silent question: "Is this all?" For over fifteen years women were told the suburban housewife was the dream image of the young American woman.',
        provenance: 'Excerpt from Betty Friedan, "The Feminine Mystique", New York, 1963.',
        question_badge: 'Social Impact',
        question: 'Why did Source B ignite such a powerful reaction among millions of American women in 1963?',
        model_answer:
          'Friedan articulated the hidden boredom and lost ambition felt by educated suburban wives trapped inside domestic conformity, helping white middle-class women realise their frustration was shared rather than a personal failing.',
        context:
          '"The Feminine Mystique" sold over three million copies in paperback, though Black and working-class women later pointed out they had always worked outside the home out of economic necessity.',
        discussion_prompt:
          'How did the suburban "American Dream" of Levittown in 1955 look very different to a working mother versus the middle-class housewife described in Source B?',
      },
      {
        letter: 'C',
        title: 'Women’s Strike for Equality Protest Poster (1971)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l12_ex_womens_strike_poster_1971.jpg',
        image_alt: '1971 Women’s Strike for Equality poster showing a white raised clenched fist inside the female symbol against a blue background',
        caption: 'Poster for the August 1971 Women’s Strike for Equality march; the raised fist inside the Venus symbol united NOW reformers and younger Women’s Liberation activists (LOC, Public Domain).',
        provenance: 'Screenprint protest poster commemorating the 26 August Women’s Strike for Equality, New York, 1971.',
        question_badge: 'Movement Tactics',
        question: 'How does Source C show the women’s movement borrowing tactics and symbols from 1960s civil rights protests?',
        model_answer:
          'Source C adopts the raised clenched fist of Black Power inside the female symbol and calls a mass street "strike", showing feminists moving from quiet books to assertive public protest.',
        context:
          'Scheduled for 26 August to mark the anniversary of women winning the federal vote in 1920, annual equality strikes drew tens of thousands across major cities.',
        discussion_prompt:
          'Why did younger Women’s Liberation activists sometimes clash with Betty Friedan’s more cautious legal approach in NOW?',
      },
      {
        letter: 'D',
        title: 'Lyndon B. Johnson Outlines the "Great Society" (May 1964)',
        type: 'text',
        quote:
          'The Great Society rests on abundance and liberty for all. It demands an end to poverty and racial injustice, to which we are totally committed in our time. It is a place where every child can find knowledge to enrich his mind and where cities serve not only the needs of commerce but the desire for beauty.',
        provenance: 'Excerpt from President Lyndon B. Johnson’s commencement address at the University of Michigan, 22 May 1964.',
        question_badge: 'Author’s Purpose',
        question: 'What was Lyndon B. Johnson trying to persuade young Americans to support in Source D?',
        model_answer:
          'Speaking to graduating students, Johnson wanted to rally broad idealistic support for sweeping federal laws tackling poverty, racial injustice, school funding, and urban decay beyond narrow partisan politics.',
        context:
          'Within eighteen months of this speech, Johnson steered Medicare, Medicaid, the Civil Rights Act, the Voting Rights Act, Head Start, and the Education Act through Congress.',
        discussion_prompt:
          'What real-world obstacle after 1966 prevented Johnson from turning every promise in Source D into reality?',
      },
      {
        letter: 'E',
        title: 'United States Supreme Court Building, Washington DC (Site of Roe v. Wade, 1973)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l12_src_e_supreme_court_1973.jpg',
        image_alt: 'Neoclassical marble portico and columns of the United States Supreme Court building in Washington DC inscribed Equal Justice Under Law',
        caption: 'The US Supreme Court building in Washington DC, where justices ruled 7–2 in Roe v. Wade (January 1973) protecting early-pregnancy abortion rights nationwide (LOC, Public Domain).',
        provenance: 'Architectural photograph of the United States Supreme Court building, Washington DC (Library of Congress).',
        question_badge: 'Constitutional Turning Point',
        question: 'Why was the Supreme Court’s January 1973 Roe v. Wade ruling such a fiercely debated milestone?',
        model_answer:
          'Roe v. Wade used constitutional privacy rights to strike down strict state abortion bans across America—hailed by feminists as vital bodily autonomy yet opposed strongly by conservative religious groups.',
        context:
          'Alongside the stalled Equal Rights Amendment battle, Roe v. Wade mobilised an enduring conservative "New Right" counter-movement across the 1970s.',
        discussion_prompt:
          'Looking back across 1920 to 1973, why did Supreme Court rulings like Brown (1954) and Roe (1973) so often reshape American equality faster than Congress?',
      },
    ],
    vocab: [
      { term: 'New Frontier', definition: 'John F. Kennedy’s 1961 domestic agenda raising minimum wages and launching the Peace Corps, though blocked by Congress on healthcare.' },
      { term: 'Great Society', definition: 'Lyndon B. Johnson’s ambitious 1964–1968 legislative programme expanding federal welfare, education, healthcare, and civil rights.' },
      { term: 'Medicare', definition: '1965 federal Great Society scheme providing hospital and medical insurance for all Americans aged sixty-five and over.' },
      { term: 'Medicaid', definition: '1965 federal programme funding healthcare for low-income families, blind, and disabled citizens across states.' },
      { term: 'War on Poverty', definition: 'LBJ’s 1964 drive funding Job Corps, Head Start pre-schools, and community grants that helped halve US poverty by 1973.' },
      { term: 'Betty Friedan', definition: 'Author of 1963’s "The Feminine Mystique" and first president of NOW, igniting modern second-wave feminism.' },
      { term: 'Equal Rights Amendment', definition: 'Proposed constitutional amendment passed by Congress in 1972 banning sex discrimination, later blocked by STOP ERA.' },
      { term: 'Roe v. Wade', definition: 'Landmark January 1973 Supreme Court decision legalising early-pregnancy abortion nationwide under privacy rights.' },
    ],
    vocab_cloze_text:
      'John F. Kennedy’s [New Frontier] inspired reforms enacted under Lyndon Johnson’s [Great Society], whose [War on Poverty], [Medicare], and [Medicaid] cut national poverty sharply. Meanwhile, [Betty Friedan] helped ignite second-wave feminism, marching for the [Equal Rights Amendment] before the Supreme Court ruled in [Roe v. Wade] in 1973.',
    do_now: [
      { stage: 1, question: 'Why did Malcolm X criticize Martin Luther King Jr.’s strategy of strict non-violence?', answer: 'Argued passive protesters stayed defenceless against attacks', explanation: 'The Nation of Islam preached Black pride and self-defence.' },
      { stage: 1, question: 'What ignited the deadly August 1965 Watts urban riots in Los Angeles?', answer: 'A police arrest clash amid ghetto poverty and joblessness', explanation: 'Thirty-four died days after the Voting Rights Act passed.' },
      { stage: 2, question: 'What blunt warning did the 1968 Kerner Report issue about American cities?', answer: 'America was splitting into "two societies—separate and unequal"', explanation: 'It blamed white racism, slum housing, and harsh policing.' },
      { stage: 2, question: 'Who popularised the "Black Power" slogan during June 1966’s Meredith March?', answer: 'Stokely Carmichael', explanation: 'SNCC later barred white leaders to focus on Black self-rule.' },
      { stage: 3, question: 'Apart from armed patrols, what vital community services did the Black Panthers run?', answer: 'Free breakfasts for 20,000 children and clinics', explanation: 'FBI COINTELPRO raids later broke the party’s leadership.' },
      { stage: 3, question: 'How did Tommie Smith and John Carlos protest at the 1968 Mexico Olympics?', answer: 'Raised black-gloved fists in black socks on the podium', explanation: 'Australian silver medallist Peter Norman wore a solidarity badge beside them.' },
      { stage: 4, question: 'Which two federal Civil Rights laws were signed by Lyndon Johnson in 1964 and 1965?', answer: 'The Civil Rights Act (1964) and Voting Rights Act (1965)', explanation: 'They outlawed public segregation and southern literacy tests.' },
      { stage: 4, question: 'How did Senator Joseph McCarthy’s 1950–1954 campaign affect free debate?', answer: 'Ruined thousands of careers with unproven Communist smears', explanation: 'Live 1954 Army hearings finally led to his Senate censure.' },
      { stage: 5, question: 'How did the Second World War affect female factory workers in 1941–1945?', answer: 'Six million entered heavy war work at lower pay before 1945 layoffs', explanation: 'Wartime work inspired long-term demand for workplace equality.' },
      { stage: 5, question: 'Who fought alongside Frances Perkins in the 1930s to pioneer US social welfare?', answer: 'FDR’s New Deal Social Security Act (1935)', explanation: 'Laid the baseline upon which LBJ built Medicare and Medicaid.' },
    ],
    quiz: [
      { stage: 1, q: 'What did John F. Kennedy’s "New Frontier" raise in 1961 to assist low-paid workers?', options: ['The federal minimum wage from $1.00 to $1.25 an hour', 'High import tariffs on cars', 'Tuition costs for all colleges', 'Suburban taxes on Levittown'], a: 'The federal minimum wage from $1.00 to $1.25 an hour', explanation: 'He also expanded Social Security, urban renewal, and created the Peace Corps.' },
      { stage: 1, q: 'What international volunteer programme did John F. Kennedy create in 1961?', options: ['The Peace Corps', 'The CCC', 'The TVA', 'The Liberty League'], a: 'The Peace Corps', explanation: 'Young graduates taught, farmed, and built clinics in developing countries.' },
      { stage: 1, q: 'Why did many key New Frontier bills on healthcare and civil rights stall between 1961 and 1963?', options: ['A coalition of conservative Republicans and southern Democrats blocked them in Congress', 'Kennedy vetoed his own bills', 'The Supreme Court abolished Congress', 'Americans had zero poverty left'], a: 'A coalition of conservative Republicans and southern Democrats blocked them in Congress', explanation: 'Conservative lawmakers feared federal interference in local states and hospitals.' },
      { stage: 1, q: 'What happened to most of John F. Kennedy’s New Frontier bills by November 1963?', options: ['Conservative opposition kept most New Frontier reforms stalled', 'All civil rights bills were dropped forever', 'Social Security ended immediately', 'Congress banned Medicare permanently'], a: 'Conservative opposition kept most New Frontier reforms stalled', explanation: 'Southern Democrats and Republicans blocked school and health bills until 1964.' },
      { stage: 2, q: 'What did Lyndon B. Johnson’s 1965 Medicare Act provide?', options: ['Federal hospital and medical insurance for Americans aged sixty-five and over', 'Free cars for retired farmers', 'Pensions exclusively for Congressmen', 'Private loans for stockbrokers'], a: 'Federal hospital and medical insurance for Americans aged sixty-five and over', explanation: 'Medicare shielded millions of elderly citizens from bankrupting hospital bills.' },
      { stage: 2, q: 'Who was helped specifically by Johnson’s 1965 Medicaid programme?', options: ['Poorest families and disabled citizens', 'Only retired senators', 'Millionaire industrialists', 'Wall Street bankers'], a: 'Poorest families and disabled citizens', explanation: 'Together Medicare and Medicaid filled glaring gaps left since the 1935 New Deal.' },
      { stage: 2, q: 'By roughly how much did the share of Americans living below the poverty line drop between 1960 and 1973?', options: ['Nearly halved, from around 22 per cent down to 12 per cent', 'Increased to 40 per cent', 'Stayed unchanged at 30 per cent', 'Dropped to zero per cent'], a: 'Nearly halved, from around 22 per cent down to 12 per cent', explanation: 'Great Society healthcare, food, and pension expansion dramatically reduced poverty.' },
      { stage: 2, q: 'What did the 1964 Economic Opportunity Act fund at the start of the War on Poverty?', options: ['Job Corps skills and community action grants', 'The Bonus Army', 'The NRA Blue Eagle', 'HUAC hearings'], a: 'Job Corps skills and community action grants', explanation: 'It offered poor youths vocational skills alongside community grants.' },
      { stage: 3, q: 'Who did Project Head Start assist beginning in 1965?', options: ['Deprived four-year-olds with early reading, nutritious meals, and medical check-ups before school', 'Retired coal miners in Appalachia', 'Hollywood actors under HUAC bans', 'Automobile assemblers in Detroit'], a: 'Deprived four-year-olds with early reading, nutritious meals, and medical check-ups before school', explanation: 'Head Start aimed to close learning gaps before disadvantaged children started primary school.' },
      { stage: 3, q: 'How did the 1965 Education Act enforce school desegregation?', options: ['Stripped funds from schools resisting integration', 'Closed every private college', 'Sent US soldiers to teach history', 'Banned all school libraries'], a: 'Stripped funds from schools resisting integration', explanation: 'Sending a billion dollars conditionally finally unlocked southern school boards.' },
      { stage: 3, q: 'What drained billions away from War on Poverty schemes after 1966?', options: ['Rising overseas defence bills after 1966', 'Bank failures on Wall Street', 'Collapse of all American television stations', 'Prohibition returning in Washington'], a: 'Rising overseas defence bills after 1966', explanation: 'Competing military budgets and Republican critiques limited Great Society expansion.' },
      { stage: 3, q: 'Why did conservative Republicans attack LBJ’s Great Society welfare programmes?', options: ['Claimed expensive aid bred welfare dependency', 'Complained too little tax money was spent', 'Wanted Medicare extended to Europe', 'Insisted Head Start cost nothing'], a: 'Claimed expensive aid bred welfare dependency', explanation: 'Debates over big government vs individual self-reliance narrowed programmes under Nixon.' },
      { stage: 4, q: 'What did Betty Friedan’s 1963 bestseller "The Feminine Mystique" expose?', options: ['Educated suburban housewives’ quiet unhappiness', 'Low crop prices across Oklahoma dust farms', 'Factory hazards in West Virginia coal mines', 'Soviet spy rings inside New York'], a: 'Educated suburban housewives’ quiet unhappiness', explanation: 'Friedan named suburban domestic emptiness "the problem that has no name".' },
      { stage: 4, q: 'What crucial limit weakened the 1963 Equal Pay Act signed by JFK?', options: ['Executives remained exempt from the law', 'It cut male factory pay by half', 'It applied only to California', 'It banned women from clerical jobs'], a: 'Executives remained exempt from the law', explanation: 'Exempting managers left overall female wages far behind men.' },
      { stage: 4, q: 'How did NOW campaign against workplace discrimination after 1966?', options: ['Sued discriminatory employers and marched', 'Opposed the Equal Rights Amendment', 'Backed HUAC Hollywood blacklists', 'Closed women’s colleges'], a: 'Sued discriminatory employers and marched', explanation: 'NOW grew past forty thousand members fighting institutional bias.' },
      { stage: 4, q: 'How much did working women earn on average per male dollar during the 1950s?', options: ['Fifty-nine cents for every male dollar', 'Ninety-five cents per dollar', 'Double male wages', 'Nothing before 1966'], a: 'Fifty-nine cents for every male dollar', explanation: 'Wide gender pay gaps fuelled demands for the 1963 Equal Pay Act.' },
      { stage: 5, q: 'How many women marched down Fifth Avenue in New York during the August 1970 Women’s Strike for Equality?', options: ['Around fifty thousand marchers', 'Five hundred marchers', 'Two million marchers', 'None, as police banned it'], a: 'Around fifty thousand marchers', explanation: 'The march demanded equal employment, free childcare, and reproductive rights.' },
      { stage: 5, q: 'What did 1972’s Title IX ban across American education?', options: ['Barred sex bias in universities', 'Banned women from high-school athletics', 'Ended Equal Pay lawsuits', 'Closed public pre-schools'], a: 'Barred sex bias in universities', explanation: 'Title IX transformed university admissions and women’s sports nationwide.' },
      { stage: 5, q: 'Who led the conservative STOP ERA campaign against the Equal Rights Amendment?', options: ['Phyllis Schlafly', 'Betty Friedan', 'Rosa Parks', 'Frances Perkins'], a: 'Phyllis Schlafly', explanation: 'Schlafly warned the ERA threatened family protections, leaving it three states short.' },
      { stage: 5, q: 'What landmark decision did the Supreme Court make in Roe v. Wade in January 1973?', options: ['Struck down state bans to protect early-pregnancy abortion', 'Ratified the Equal Rights Amendment automatically', 'Outlawed equal pay lawsuits', 'Ended Medicaid for mothers'], a: 'Struck down state bans to protect early-pregnancy abortion', explanation: 'The 7–2 decision secured bodily autonomy for feminists while sparking fierce debate.' },
    ],
    exam_practice: {
      interpretations: {
        interp_a: {
          author: 'A Great Society Supporter & Former Adviser (1995)',
          provenance: 'Adapted from a 1995 memoir by a former Johnson administration welfare official reflecting on 1960s reforms.',
          text: 'Lyndon Johnson’s Great Society stands as the finest compassion in modern American governance. Medicare protected millions of elderly people from financial ruin, Medicaid healed poor children, Head Start transformed classrooms, and poverty was nearly cut in half within a decade.',
        },
        interp_b: {
          author: 'Conservative Economic Commentator (2015)',
          provenance: 'Adapted from a 2015 critique of 1960s federal spending written for a conservative Washington policy institute.',
          text: 'Well-meaning though Johnson’s War on Poverty sounded, billions poured into Great Society agencies swelled Washington bureaucracy, raised taxes, and trapped many inner-city families in state dependency. When soaring overseas military bills collided with domestic programmes after 1966, inflation jumped and promises stayed unfulfilled.',
        },
      },
      q1: {
        question: 'How does Interpretation B differ from Interpretation A about Lyndon B. Johnson’s Great Society? Explain your answer based on what it says in Interpretations A and B. [4 marks]',
        tier_l1:
          'Interpretation A says the Great Society cut poverty in half and helped old people with Medicare. Interpretation B says it wasted billions, raised taxes, and trapped people on welfare.',
        tier_l2:
          'Interpretation A celebrates the Great Society for cutting poverty nearly in half through Medicare, Medicaid, and Head Start. Conversely, Interpretation B argues Johnson’s War on Poverty bloated bureaucracy, trapped families in "state dependency", pushed up inflation when overseas military costs rose, and left promises unfulfilled.',
        tier_l4:
          '<p>Interpretation A hails Lyndon Johnson’s Great Society as "the finest compassion in modern American governance", stressing positive social results: Medicare saved elderly citizens from ruin, Medicaid treated poor children, Head Start transformed schools, and poverty dropped by nearly half. In complete contrast, Interpretation B condemns the programme as damaging and incomplete. Rather than lifting families independently, Interpretation B claims federal spending bloated bureaucracy, created "state dependency", fuelled inflation alongside overseas military costs after 1966, and left promises broken.</p>',
      },
      q2: {
        question: 'Why might the authors of Interpretations A and B have a different interpretation about Lyndon B. Johnson’s Great Society? Explain your answer using Interpretations A and B and your contextual knowledge. [4 marks]',
        tier_l1:
          'Interpretation A was written by a former Johnson adviser defending his own work. Interpretation B was written in 2015 by a conservative writer who opposes big government.',
        tier_l2:
          'Having worked inside Johnson’s administration, the former welfare official in Interpretation A had a personal motive to defend the achievements of Medicare and Head Start. Conversely, writing in 2015 for a conservative Washington institute, the commentator in Interpretation B judged spending through free-market scepticism toward federal welfare.',
        tier_l4:
          '<p>The two authors disagree because of their opposing political standpoints and personal stakes. Writing a 1995 memoir as a former official in Johnson’s welfare team, the author of Interpretation A had a clear personal interest in defending his administration’s legacy and highlighting measurable successes like Medicare. By contrast, the author of Interpretation B wrote in 2015 for a conservative Washington policy institute grounded in laissez-faire beliefs, leading him to emphasise bureaucracy, taxes, inflation, and late-1960s budget strain over social gains.</p>',
      },
      q3: {
        question: 'Which interpretation gives the more convincing opinion about the success of the Great Society (1964–1973)? Explain your answer based on your contextual knowledge and what it says in Interpretations A and B. [8 marks]',
        tier_l1:
          'Interpretation A is more convincing because Medicare and Medicaid really saved old and poor people and poverty fell from 22% to 12%, even though military bills hurt funding after 1966.',
        tier_l2:
          'Interpretation B rightly notes that overseas defence costs drained War on Poverty budgets after 1966 and left deep inner-city ghetto problems unresolved, as the 1968 Kerner Report confirmed. Yet Interpretation A is more convincing overall because the data clearly show poverty almost halved from 22% to 12% by 1973, while Medicare, Medicaid, and Head Start became permanent national pillars.',
        tier_l4:
          '<p>Interpretation B raises valid criticisms of the Great Society’s late-1960s limits. From 1966 onward, rising overseas military costs drained billions away from Job Corps and urban housing schemes, while inner-city unemployment still fuelled the Watts and Detroit riots documented in the 1968 Kerner Report. Moreover, surging federal budgets contributed to growing inflation by the early 1970s. However, claiming the War on Poverty merely "trapped" citizens in dependency ignores dramatic real-world gains.</p><p>Interpretation A is therefore far more convincing overall when tested against historical figures. Under Lyndon Johnson, Americans living below the poverty line plunged from twenty-two per cent in 1960 to twelve per cent by 1973—a drop unmatched before or since. Millions of elderly citizens avoided medical bankruptcy thanks to 1965’s Medicare Act, Medicaid covered vulnerable children, the 1965 Education Act sent $1 billion to poor schools, and Head Start helped millions of preschoolers. Crucially, even conservative presidents elected after 1969 left Medicare, Medicaid, and Head Start intact, confirming Interpretation A’s verdict of lasting social success.</p>',
      },
      q4: {
        question: 'Describe two achievements of the women’s movement in America between 1963 and 1973. [4 marks]',
        feature1_model:
          'One achievement was founding NOW (1966) after Betty Friedan’s "The Feminine Mystique", winning workplace discrimination cases and helping secure Title IX (1972) opening university courses and sport to women.',
        feature2_model:
          'A second achievement was legislative and legal breakthroughs: Congress passed the 1963 Equal Pay Act and 1972 Equal Rights Amendment, while the 1973 Roe v. Wade ruling legalised early abortion.',
      },
      q6: {
        question: 'Which of the following was the more important reason why women’s lives changed in America (1963–1973): • federal laws and court rulings (Equal Pay Act, Title IX, Roe v. Wade) • campaigning groups and writers (Betty Friedan, NOW, the Women’s Liberation Movement)? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['federal laws and court rulings (Equal Pay Act, Title IX, Roe v. Wade)', 'campaigning groups and writers (Betty Friedan, NOW, the Women’s Liberation Movement)'],
        tier_l1:
          'Laws like the Equal Pay Act, Title IX, and Roe v. Wade gave women legal equality in jobs, colleges, and abortion. Meanwhile, Betty Friedan’s book and NOW marches pushed lawmakers to pass them.',
        tier_l2:
          'Federal laws and court rulings delivered concrete breakthroughs—the 1963 Equal Pay Act banned unequal rates for identical work, Title IX opened universities in 1972, and Roe v. Wade secured early abortion rights in 1973. Yet Betty Friedan’s 1963 "The Feminine Mystique", NOW’s 40,000 members, and the 1970 Fifth Avenue march forced politicians and courts to act.',
        tier_l4:
          '<p>Federal laws and Supreme Court rulings provided the concrete legal breakthroughs that transformed women’s rights across workplaces, campuses, and medicine. JFK’s 1963 Equal Pay Act established the principle of equal pay for identical tasks, while Title VII of the 1964 Civil Rights Act outlawed sex discrimination in hiring. In 1972, Title IX unlocked university scholarships and athletics, and in January 1973 the Supreme Court’s 7–2 decision in Roe v. Wade struck down state bans to protect early-pregnancy abortion nationwide—even as Phyllis Schlafly’s STOP ERA campaign blocked final state approval of the Equal Rights Amendment.</p><p>However, federal lawmakers rarely acted without relentless pressure from writers and feminist organisers. Betty Friedan’s 1963 bestseller <em>The Feminine Mystique</em> shattered the suburban myth by naming housewives’ frustration, selling over three million copies. When government officials ignored Title VII complaints, Friedan and Pauli Murray created NOW in 1966, growing to forty thousand members filing lawsuits, while fifty thousand demonstrators marched down Fifth Avenue in 1970 demanding childcare and pay equality.</p><p>Overall, campaigning groups and writers were the more fundamental driver of change between 1963 and 1973. Just as civil rights protesters forced Washington to pass the 1964 Act, Friedan, NOW, and grassroots Women’s Liberation marchers shifted public consciousness first—compelling courts and Congress to turn feminist demands into the Equal Pay Act enforcement, Title IX, and Roe v. Wade.</p>',
      },
    },
    four_corners: {
      prompt: 'Which 1960–1973 development changed American society most enduringly?',
      corners: [
        { label: 'JFK’s New Frontier', summary: 'Raised minimum wage and inspired reform before stalled bills.' },
        { label: 'Medicare & War on Poverty', summary: 'LBJ’s Great Society cut US poverty from 22% to 12%.' },
        { label: 'Friedan, NOW & Title IX', summary: 'Challenged suburban limits and opened jobs and campuses.' },
        { label: 'Roe v. Wade vs STOP ERA', summary: 'Secured 1973 abortion rights while ERA sparked backlash.' },
      ],
    },
  },
];

module.exports = { KT3_LESSONS };
