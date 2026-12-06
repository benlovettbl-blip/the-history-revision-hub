/**
 * Part 2 (KT2) Lesson Data (Lessons 5–8)
 * AQA GCSE (9–1) History Paper 1 Section A (8145/1A/D):
 * America, 1920–1973: Opportunity and inequality
 */

const KT2_LESSONS = [
  // ==========================================================================
  // LESSON 5 (KT 2.1): The Wall Street Crash & Great Depression (1929–1932)
  // ==========================================================================
  {
    id: 'aqa_america_opportunity_l05',
    num: '05',
    ktNum: 2,
    prefix: 'KT 2.1',
    thematic_strand: 'Economic Collapse, Social Crisis & Political Shift',
    title: 'KT 2.1: The Wall Street Crash (1929) & the Great Depression (1929–1932)',
    enquiry: 'Why did the 1929 Wall Street Crash spiral into the Great Depression and sweep Herbert Hoover from office?',
    datesBadge: '1929–1932',
    topicLabel: 'Part 2 (KT2): Bust — Americans’ Experiences of the Depression and New Deal, 1929–1945',
    specification_anchor:
      '2.1 The Wall Street Crash and the Great Depression: causes and impact of the Wall Street Crash (1929): speculation, Black Tuesday, bank failures, and mass unemployment; experiences of the Depression: farmers, Dust Bowl, Hoovervilles, breadlines, and the Bonus Army (1932); Herbert Hoover’s response (‘rugged individualism’) and Franklin D. Roosevelt’s victory in the 1932 election.',
    learning_objective:
      'Explain how reckless stock market speculation triggered the 1929 Wall Street Crash, trace how bank failures and mass unemployment devastated urban and farming families, and evaluate why Herbert Hoover lost the 1932 election to Franklin D. Roosevelt.',
    banner_image: '/images/aqa_america_opportunity/l05_banner_wall_street_crash_1929.jpg',
    banner_caption:
      'Crowds gathering outside the New York Stock Exchange on Wall Street as share prices collapsed in October 1929 (Library of Congress, Public Domain).',
    cameo_image: '/images/aqa_america_opportunity/l05_cameo_jobless_apple_seller.jpg',
    cameo_caption:
      'Unemployed American worker waiting along a street wall during the Great Depression, when one in four workers lost their livelihoods (FSA, Public Domain).',
    bridges: ['Margin Bubble', 'Black Tuesday', 'Hoovervilles', 'Dust Bowl', 'Bonus Army & 1932'],
    stages: [
      {
        stage: 1,
        date: '1927–1929',
        title: 'Speculation, Margin Debt & Hidden Economic Cracks',
        tag: '📉 BRITTLE BOOM',
        actor: 'Wall Street Investors, Brokers & Unregulated Banks',
        trigger: 'Buying on the margin left twenty billion dollars of share value balanced on borrowed credit.',
        desc: 'speculation • buying on the margin • overproduction • Wall Street Crash',
        connective:
          'Left stock prices dangerously inflated far above real company profits and factory orders.',
        question: 'Why did stock market speculation make the American economy fragile by 1929?',
        level_4:
          'Heavy speculation saw investors buy shares "on the margin" using just ten per cent cash and ninety per cent borrowed money, inflating share prices even as unsold goods piled up and rural poverty slowed factory orders.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive Financial Collapse',
          title: 'How Reckless Speculation Built the 1929 Crash',
          default_index: 0,
          caption: 'Follow the four structural faults beneath Wall Street’s late-1920s stock surge.',
          so_what: 'Once frightened investors rushed to sell, margin loans could not be repaid, pulling banks and factories down together.',
          steps: [
            {
              tab_label: '1. Overproduction',
              date: 'Slowing Demand',
              badge: '42% Poor',
              color: '#b45309',
              title: 'Factories Outran Customer Wages',
              prose: 'By 1928, wealthy buyers already owned cars and radios, while forty-two per cent of families lived in poverty and could not afford new factory goods.',
            },
            {
              tab_label: '2. Speculation',
              date: 'Share Mania',
              badge: '1.5m Investors',
              color: '#0284c7',
              title: 'Gambling for Quick Stock Gains',
              prose: 'Millions bought shares not for long-term dividends, but expecting prices to keep climbing forever so they could sell for instant profit.',
            },
            {
              tab_label: '3. Margin Loans',
              date: '10% Deposit',
              badge: '90% Borrowed',
              color: '#dc2626',
              title: 'Buying Shares on the Margin',
              prose: 'Brokers let speculators pay only ten per cent cash upfront and borrow the remaining ninety per cent from banks using the shares themselves as security.',
            },
            {
              tab_label: '4. Tariffs & Debt',
              date: 'Export Freeze',
              badge: 'Weak Trade',
              color: '#4f46e5',
              title: 'Choked Foreign Markets',
              prose: 'High US tariffs blocked European countries from selling goods to America, leaving foreign nations short of dollars to buy surplus American crops and cars.',
            },
          ],
        },
        vss_stat: '10% Cash Down • 1.5m Speculators',
        vss_html:
          'Rampant <strong>speculation</strong> and buying "on the margin" masked agricultural overproduction and unsold goods before the <strong>1929 Wall Street Crash</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Beneath the glitter of 1929 lay dangerous financial <strong>speculation</strong>. Over one and a half million Americans chased easy fortunes on New York’s Wall Street stock market, driving share values four times higher between 1924 and 1929. Rather than saving gradually, small investors embraced "buying on the margin", paying just ten per cent cash down and borrowing the remaining ninety per cent from brokers.',
          '<span class="para-ref">[1.2]</span> This credit pyramid rested on fragile foundations. Because forty-two per cent of households lived below the poverty line, families stopped buying new cars and radios once wealthier homes were full. Warehouses overflowed while high US tariffs blocked exports to Europe. Even as industrial production dipped in summer 1929, banks kept lending recklessly for share purchases before the <strong>Wall Street Crash</strong>.',
        ],
      },
      {
        stage: 2,
        date: 'Oct 1929 – 1931',
        title: 'Black Tuesday, Bank Failures & Mass Unemployment',
        tag: '🏦 BANK RUN CASCADE',
        actor: 'Panicked Shareholders, Small Depositors & Closed Factories',
        trigger: 'Sixteen million shares dumped on Black Tuesday wiped out fortunes and triggered nationwide bank runs.',
        desc: 'Black Tuesday • bank failures • mass unemployment',
        connective:
          'Shattered credit across America, starving businesses of loans and throwing millions out of work.',
        question: 'How did Black Tuesday spark bank failures and mass unemployment?',
        level_4:
          'Panic selling culminated on Black Tuesday (29 October 1929) when sixteen million shares were dumped; investors defaulted on margin loans, causing over five thousand bank failures that wiped out family savings and triggered mass unemployment.',
        image: '/images/aqa_america_opportunity/l05_b2_bank_run_depression.jpg',
        image_alt: 'Large anxious crowd packing the pavement outside the closed American Union Bank during a Depression bank run',
        caption: 'Depositors crowding outside the American Union Bank as bank failures swept away uninsured life savings across US cities (Public Domain).',
        vss_stat: '16.4m Shares Sold • 5,000+ Banks Closed',
        vss_html:
          '<strong>Black Tuesday</strong> sparked a wave of <strong>bank failures</strong> that erased family savings and unleashed <strong>mass unemployment</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> In late October 1929, nervous investors began selling, and confidence snapped. On Thursday 24 October, nearly thirteen million shares changed hands as prices plunged. Despite big bankers stepping in briefly, panic climaxed on <strong>Black Tuesday</strong>, 29 October 1929, when sixteen million shares were dumped at rock-bottom prices. Within weeks, thirty billion dollars in paper wealth vanished into thin air.',
          '<span class="para-ref">[2.2]</span> The crash swiftly wrecked ordinary households who had never owned a single share. Because brokers demanded immediate repayment, ruined investors defaulted, dragging down local banks that had gambled deposits on Wall Street. Over five thousand <strong>bank failures</strong> wiped out nine million savings accounts by 1932. Without credit or buyers, factories closed, driving <strong>mass unemployment</strong> up to thirteen million people, roughly one quarter of the workforce.',
        ],
      },
      {
        stage: 3,
        date: '1930–1933',
        title: 'Breadlines, Hoovervilles & Urban Despair',
        tag: '🍞 URBAN POVERTY',
        actor: 'Unemployed Industrial Workers, Soup Kitchens & Homeless Families',
        trigger: 'Zero national unemployment insurance forced sacked workers onto charity breadlines and into shanty towns.',
        desc: 'Hoovervilles • breadlines • mass unemployment • soup kitchens',
        connective:
          'Made federal inaction visible in every major American city and bred bitter anger against the President.',
        question: 'What hardships hit jobless families in breadlines and Hoovervilles?',
        level_4:
          'Without federal dole payments, jobless families relied on charity breadlines for soup and bread, sold apples on street corners, and built scrap-wood shanty towns nicknamed Hoovervilles after the President they blamed.',
        image: '/images/aqa_america_opportunity/l05_b3_hooverville_1933.jpg',
        image_alt: 'Dense settlement of makeshift tin and scrap-lumber shacks on muddy ground along Seattle waterfront in 1933',
        caption: 'Makeshift tin and scrap-wood shacks in Seattle’s Hooverville (1933), where evicted workers sheltered without running water (Public Domain).',
        vss_stat: '13m Jobless • Zero Federal Dole',
        vss_html:
          'Left without unemployment benefits, sacked city workers queued in <strong>breadlines</strong> and built scrap-wood <strong>Hoovervilles</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> With no national unemployment insurance, job losses plunged city families into immediate destitution. Tens of thousands queued daily in freezing <strong>breadlines</strong> outside church halls and charities for watery soup and stale loaves. Proud men stood on city corners hawking five-cent apples or shoe shines, while desperate children scavenged coal along railway tracks to heat dark tenements.',
          '<span class="para-ref">[3.2]</span> Once savings ran out, landlords evicted families onto the street. Homeless Americans hammered together shelters from packing crates, rusty tin, and flattened cardboard in city parks and dumps, mocking the President by naming these shanty towns <strong>Hoovervilles</strong>. In Chicago and New York, municipal relief funds ran completely dry, leaving two million homeless drifters riding freight trains nationwide in search of seasonal labour.',
        ],
      },
      {
        stage: 4,
        date: '1931–1935',
        title: 'Farmers, Foreclosures & the Dust Bowl',
        tag: '🌪️ PRAIRIE ECOLOGICAL DISASTER',
        actor: 'Midwest Grain Farmers, Bankrupted Sharecroppers & Oakie Migrants',
        trigger: 'Wheat fell to thirty cents a bushel and cotton tumbled below five cents a pound, while deep ploughing stripped prairie grass.',
        desc: 'farmers • Dust Bowl • foreclosures • Okies',
        connective:
          'Severe drought across Oklahoma, Kansas, and Texas created black blizzards across the Dust Bowl, forcing 2.5 million Okies west to California.',
        question: 'Why did falling crop prices and the Dust Bowl ruin rural farmers?',
        level_4:
          'Already weakened in the 1920s, farmers saw wheat and cotton prices collapse below harvest costs while over-ploughed plains suffered severe drought, creating the Dust Bowl that buried crops and displaced 2.5 million people.',
        image: '/images/aqa_america_opportunity/l05_ex_dust_bowl_farm_abandoned.jpg',
        image_alt: 'Archival FSA photograph of a young boy hurrying past wind-drifted sand and half-buried fence posts on a devastated Oklahoma farm',
        caption: 'Wind-drifted topsoil burying fences on a Dust Bowl farm in Cimarron County, Oklahoma, photographed by Arthur Rothstein (FSA, Public Domain).',
        vss_stat: '2.5m Displaced • 1930s Great Plains Drought',
        vss_html:
          'Collapsing food prices and towering prairie dust storms turned the Great Plains into a ruined <strong>Dust Bowl</strong>, devastating <strong>farmers</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> In the countryside, <strong>farmers</strong> faced catastrophe atop their earlier 1920s debts. As hungry city shoppers bought less food, wheat sank to thirty cents a bushel and cotton tumbled below five cents a pound—less than it cost to harvest. Some midwestern dairy growers tipped milk onto roads in despair while armed neighbours stopped bailiffs at farm foreclosure auctions.',
          '<span class="para-ref">[4.2]</span> From 1931, nature turned merciless across Oklahoma, Kansas, Texas, and Colorado. Years of deep tractor ploughing had stripped away native prairie grass that anchored dry soil. When fierce drought struck, scorching winds whipped topsoil into suffocating "black blizzards" across the <strong>Dust Bowl</strong>. Buried beneath sand dunes, roughly 2.5 million ruined rural people—many nicknamed "Okies"—packed broken cars and trekked west to California.',
        ],
      },
      {
        stage: 5,
        date: '1932',
        title: 'Herbert Hoover, the Bonus Army & the 1932 Election',
        tag: '🎖️ ANACOSTIA FLATS & LANDSLIDE',
        actor: 'Herbert Hoover, General Douglas MacArthur, Bonus Veterans & Franklin D. Roosevelt',
        trigger: 'Hoover’s reliance on rugged individualism and the violent eviction of the Bonus Army doomed him in 1932.',
        desc: 'Herbert Hoover • rugged individualism • Bonus Army • Franklin D. Roosevelt • 1932 election',
        connective:
          'Persuaded voters across 42 states to reject Republican inaction and elect Franklin D. Roosevelt.',
        question: 'Why did Hoover and the Bonus Army bring Roosevelt’s 1932 win?',
        level_4:
          'Herbert Hoover trusted "rugged individualism" and charity over direct relief, then ordered tanks and tear gas to clear twenty thousand peaceful Bonus Army veterans in 1932, handing Franklin D. Roosevelt a sweeping landslide election win.',
        image: '/images/aqa_america_opportunity/l05_b4_bonus_army_1932.jpg',
        image_alt: 'Archival 1932 news photographs showing Bonus Army First World War veterans marching on Washington and their Anacostia Flats shanty camp ablaze',
        caption: 'First World War veterans of the Bonus Army marching in Washington before US troops cleared and burned their camp in July 1932 (LOC, Public Domain).',
        vss_stat: '20,000 Veterans • 42 States for FDR',
        vss_html:
          '<strong>Herbert Hoover</strong>’s faith in <strong>rugged individualism</strong> and his attack on the <strong>Bonus Army</strong> handed <strong>Franklin D. Roosevelt</strong> the <strong>1932 election</strong>.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Republican President <strong>Herbert Hoover</strong> struggled to break free from conservative beliefs. He feared direct federal handouts would sap character and weaken initiative. Therefore he championed <strong>rugged individualism</strong>, urging churches and mayors to manage relief while the late Reconstruction Finance Corporation lent money mainly to banks. Even his 1930 Hawley-Smoot Tariff backfired by choking overseas trade.',
          '<span class="para-ref">[5.2]</span> Any remaining public sympathy died in July 1932. Twenty thousand First World War veterans—the <strong>Bonus Army</strong>—camped peacefully in Washington demanding early payment of wartime bonuses promised for 1945. When the Senate refused, Hoover sent General MacArthur’s soldiers with bayonets, cavalry, and tear gas to torch their shacks. Four months later, Democrat <strong>Franklin D. Roosevelt</strong> promised a "New Deal" and crushed Hoover in the <strong>1932 election</strong>, carrying forty-two states into a bruised and waiting winter.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'New York Times Reporter Recalls Black Tuesday (1929)',
        type: 'text',
        quote:
          'At ten o’clock the gong rang and a roar went up that sounded like surf breaking on rocks. Brokers pushed, shouted, and tore order slips until ticker machines fell two hours behind reality. Outside on Broad Street, thousands stood silently staring up at stone skyscrapers as fortunes vanished.',
        provenance: 'Adapted from contemporary press dispatches printed in New York following the crash of 29 October 1929.',
        question_badge: 'Source Inference',
        question: 'What does Source A reveal about the speed and shock of the crash on Black Tuesday?',
        model_answer:
          'Source A reveals overwhelming panic on the trading floor, where selling happened so fast that ticker machines fell two hours behind while stunned crowds gathered outside in disbelief.',
        context:
          'By mid-November 1929, leading industrial shares had lost nearly half their September peak value, wiping out both wealthy speculators and middle-class savers.',
        discussion_prompt:
          'Why did a collapse inside one Manhattan building rapidly cost millions of factory workers their jobs thousands of miles away?',
      },
      {
        letter: 'B',
        title: 'Unemployed Men Queuing at Al Capone’s Chicago Soup Kitchen (1931)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l05_src_b_breadline_1931.jpg',
        image_alt: 'Line of men in dark coats and caps waiting outside a Chicago storefront bearing a painted banner reading Free Soup Coffee and Doughnuts for the Unemployed',
        caption: 'Unemployed Chicago men queueing outside a soup kitchen funded by gangster Al Capone in 1931 while official relief funds ran dry (Public Domain).',
        provenance: 'Press photograph of a Chicago storefront breadline sponsored by Al Capone, February 1931.',
        question_badge: 'Historical Irony & Context',
        question: 'How does Source B highlight the failure of government relief before 1933?',
        model_answer:
          'Source B shows neatly dressed, out-of-work citizens forced to queue for basic soup and doughnuts funded by an infamous gangster because city charities and federal aid had run out.',
        context:
          'With federal unemployment relief non-existent under Hoover, cities like Chicago owed teachers months of back pay and relied heavily on private soup kitchens.',
        discussion_prompt:
          'What does it suggest about public faith in Washington when Al Capone fed hungry Chicagoans while the federal government refused direct dole payments?',
      },
      {
        letter: 'C',
        title: 'Black Blizzard Approaching Stratford, Texas (1935)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l05_src_c_dust_bowl_1935.jpg',
        image_alt: 'Towering black wall of swirling dust cloud rolling low over wooden houses and small shops in Stratford, Texas in April 1935',
        caption: 'A monumental dust cloud engulfing houses in Stratford, Texas in April 1935 during the peak of the Dust Bowl crisis (NOAA, Public Domain).',
        provenance: 'Documentary photograph taken during a severe Dust Bowl storm in Stratford, Texas, April 1935.',
        question_badge: 'Environmental & Social Impact',
        question: 'What does Source C show about the obstacles facing Great Plains farmers during the 1930s?',
        model_answer:
          'Source C shows an immense dark wall of loose topsoil rolling over entire towns, illustrating how drought and erosion destroyed harvests, choked livestock, and drove farm families off the land.',
        context:
          'Over one hundred million acres across Oklahoma, Texas, Kansas, and Colorado lost much of their fertile topsoil during the Dust Bowl decade.',
        discussion_prompt:
          'Why had modern tractors and heavy wartime ploughing in the 1910s and 1920s accidentally made this ecological disaster far worse?',
      },
      {
        letter: 'D',
        title: 'Franklin D. Roosevelt Campaigning by Train in Raleigh (1932)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l05_ex_fdr_campaign_1932.jpg',
        image_alt: 'Franklin D. Roosevelt smiling and gripping the railing of a train observation car surrounded by crowds at Raleigh, North Carolina in 1932',
        caption: 'Franklin D. Roosevelt greeting crowds from the rear platform of his campaign train in 1932 while promising active relief for "the forgotten man" (Public Domain).',
        provenance: 'Campaign photograph of Democratic presidential nominee Franklin D. Roosevelt, Raleigh, North Carolina, 1932.',
        question_badge: 'Political Appeal',
        question: 'Why did images and appearances like Source D help FDR defeat Herbert Hoover in the 1932 election?',
        model_answer:
          'Source D portrays Roosevelt as energetic, approachable, and connected directly with ordinary voters across the country, contrasting sharply with Hoover’s cold image after the Bonus Army eviction.',
        context:
          'Roosevelt travelled twenty-five thousand miles by train during the 1932 campaign, winning 22.8 million popular votes against Hoover’s 15.7 million.',
        discussion_prompt:
          'Why was FDR’s visible energy on the campaign trail especially striking given that polio had left him unable to walk unaided?',
      },
      {
        letter: 'E',
        title: 'Bonus Army Veteran Describes the Eviction at Anacostia Flats (1932)',
        type: 'text',
        quote:
          'We fought in France so our country would stand tall, yet when we brought our wives and children peacefully to ask Congress for our earned bonus, soldiers threw tear-gas bombs into our tents and watched our wooden shacks burn to ash.',
        provenance: 'Adapted from a veteran’s eyewitness letter following the clearance of the Bonus Expeditionary Force camp, July 1932.',
        question_badge: 'Cause & Consequence',
        question: 'How does Source E explain the political damage suffered by President Hoover in summer 1932?',
        model_answer:
          'Source E shows patriotic war veterans and their families violently tear-gassed and burned out of their camp by US troops, turning voters nationwide against Hoover’s administration.',
        context:
          'Newsreel footage of tanks and troops clearing uniformed veterans shocked cinema audiences nationwide just four months before the November presidential vote.',
        discussion_prompt:
          'Why did the eviction of the Bonus Army carry far greater symbolic weight than many larger industrial strikes of the era?',
      },
    ],
    vocab: [
      { term: 'Wall Street Crash', definition: 'The sudden collapse of American share prices in October 1929 that wiped billions off stock values and triggered the Great Depression.' },
      { term: 'Speculation', definition: 'Buying shares with borrowed money in hopes of quick resale profits rather than long-term business growth.' },
      { term: 'Buying on the margin', definition: 'Paying only a small cash deposit—around ten per cent—for shares while borrowing the rest from stockbrokers.' },
      { term: 'Black Tuesday', definition: 'Tuesday 29 October 1929, when panicked investors dumped sixteen million shares and shattered confidence on Wall Street.' },
      { term: 'Bank failures', definition: 'The collapse of over five thousand US banks between 1929 and 1932 after borrowers defaulted, wiping out uninsured savings.' },
      { term: 'Hoovervilles', definition: 'Scrap-wood and tin shanty towns built by evicted families, sarcastically named after President Herbert Hoover.' },
      { term: 'Dust Bowl', definition: 'Severe 1930s drought and wind erosion across the Great Plains caused by over-ploughing, forcing millions to migrate west.' },
      { term: 'Rugged individualism', definition: 'Herbert Hoover’s belief that people and charities should solve hardship locally without direct federal government handouts.' },
    ],
    vocab_cloze_text:
      'Before the 1929 [Wall Street Crash], reckless [Speculation] saw investors [Buying on the margin] with borrowed cash. Panic erupted on [Black Tuesday], triggering thousands of [Bank failures] and leaving jobless citizens living in shanty [Hoovervilles]. Across the plains, severe drought created the [Dust Bowl], yet Herbert Hoover clung to [Rugged individualism] and lost the 1932 vote.',
    do_now: [
      { stage: 1, question: 'Which car industrialist cut Model T prices to $295 via the moving assembly line?', answer: 'Henry Ford', explanation: 'Ford’s Detroit assembly lines drove the 1920s motor industry boom.' },
      { stage: 1, question: 'What credit method allowed families to pay for goods in monthly instalments?', answer: 'Hire purchase', explanation: 'Eight out of ten radios and six out of ten cars were bought on credit.' },
      { stage: 2, question: 'What nickname described bold young urban women who wore short skirts and smoked in jazz clubs?', answer: 'Flappers', explanation: 'Flappers symbolised urban social freedom, though rural women saw far less change.' },
      { stage: 2, question: 'Which 1927 motion picture with sound introduced the era of cinema "talkies"?', answer: 'The Jazz Singer', explanation: 'Al Jolson’s film revolutionised Hollywood audiences across the country.' },
      { stage: 3, question: 'Which Constitutional amendment banned the manufacture, sale, and transport of alcohol?', answer: 'The 18th Amendment', explanation: 'Enforced by the 1919 Volstead Act, Prohibition took effect in January 1920.' },
      { stage: 3, question: 'Name the Chicago gang leader jailed for tax evasion after the 1929 St Valentine’s Day Massacre.', answer: 'Al Capone', explanation: 'Capone made huge fortunes from bootlegging and bribed police and judges.' },
      { stage: 4, question: 'Which two Italian anarchists were executed in 1927 despite flawed murder-trial evidence?', answer: 'Sacco and Vanzetti', explanation: 'Nicola Sacco and Bartolomeo Vanzetti became symbols of 1920s anti-immigrant bias.' },
      { stage: 4, question: 'Name the 1924 law that capped immigration at two per cent of each nationality’s 1890 population.', answer: 'The National Origins Act', explanation: 'Shifting the baseline to 1890 deliberately squeezed southern and eastern Europeans.' },
      { stage: 5, question: 'Which old staple industries suffered falling wages throughout the 1920s?', answer: 'Coal mining, cotton textiles, and railways', explanation: 'Electricity, oil, rayon, and lorries eroded demand for traditional industries.' },
      { stage: 5, question: 'Roughly what percentage of US families lived below the poverty line even in 1929?', answer: 'Forty-two per cent', explanation: 'Deep inequality meant many families could not afford new factory goods once credit stalled.' },
    ],
    quiz: [
      { stage: 1, q: 'What did "buying on the margin" mean on Wall Street in the late 1920s?', options: ['Buying shares only after saving full cash', 'Paying roughly ten per cent deposit and borrowing the rest to buy shares', 'Trading farm crops directly for rail bonds', 'Paying extra taxes on foreign imports'], a: 'Paying roughly ten per cent deposit and borrowing the rest to buy shares', explanation: 'Margin buying created enormous debt that collapsed as soon as share prices fell.' },
      { stage: 1, q: 'How many Americans were actively speculating in the stock market by 1929?', options: ['Around fifty thousand', 'Over one and a half million', 'Fifty million', 'Only licensed New York bankers'], a: 'Over one and a half million', explanation: 'Ordinary savers and banks alike poured cash into speculative shares.' },
      { stage: 1, q: 'Why did factory orders begin slowing down before October 1929?', options: ['High poverty left forty-two per cent of households unable to buy more consumer goods', 'Ford closed every Detroit plant in 1927', 'Electricity stopped working across eastern cities', 'Workers banned hire purchase'], a: 'High poverty left forty-two per cent of households unable to buy more consumer goods', explanation: 'Unequal wealth meant domestic demand dried up once richer consumers were saturated.' },
      { stage: 1, q: 'Why did high US tariffs worsen America’s export troubles in 1929?', options: ['High US tariffs blocked exports to Europe', 'Tariffs forced US wheat prices upward in Europe', 'Tariffs stopped all coastal shipping', 'European buyers preferred horses to tractors'], a: 'High US tariffs blocked exports to Europe', explanation: 'Trade barriers invited retaliation and choked European purchases of US crops.' },
      { stage: 2, q: 'What happened on "Black Tuesday", 29 October 1929?', options: ['FDR closed every bank for four days', 'Panicked investors dumped sixteen million shares at collapsing prices', 'Al Capone opened Chicago’s first soup kitchen', 'The Bonus Army arrived in Washington'], a: 'Panicked investors dumped sixteen million shares at collapsing prices', explanation: 'Black Tuesday marked the catastrophic peak of the Wall Street Crash.' },
      { stage: 2, q: 'Why did the stock market crash trigger widespread bank failures between 1929 and 1932?', options: ['Ruined investors defaulted and dragged down local banks', 'Congress banned paper banknotes in 1930', 'Only foreign banks operated in America', 'Farmers refused to accept bank cheques'], a: 'Ruined investors defaulted and dragged down local banks', explanation: 'Unpaid margin debts and panicked runs destroyed over five thousand banks.' },
      { stage: 2, q: 'Roughly how many workers were unemployed at the worst point of the Great Depression by 1933?', options: ['Two million', 'Four million', 'Thirteen million', 'Forty million'], a: 'Thirteen million', explanation: 'Around twenty-five per cent of the entire American workforce lost their jobs.' },
      { stage: 2, q: 'How many family savings accounts were wiped out by five thousand bank failures by 1932?', options: ['Nine million savings accounts', 'One hundred thousand accounts', 'Half a million accounts', 'None until 1935'], a: 'Nine million savings accounts', explanation: 'Before FDR’s banking reforms, closed local banks meant families lost life savings.' },
      { stage: 3, q: 'Why were city shanty towns sarcastically nicknamed "Hoovervilles"?', options: ['Hoover personally designed affordable wood cottages', 'Evicted families mocked the President with shanty towns', 'They were built inside government parks in Indiana', 'Hoover lived in one before 1928'], a: 'Evicted families mocked the President with shanty towns', explanation: 'Tin and cardboard shacks reflected bitter anger at Hoover’s perceived coldness.' },
      { stage: 3, q: 'How did unemployed city workers try to survive without federal dole money?', options: ['Through charity breadlines, apple selling, and municipal soup kitchens', 'By receiving automatic weekly government cheques', 'By buying cheap Wall Street shares', 'Through compulsory farm grants'], a: 'Through charity breadlines, apple selling, and municipal soup kitchens', explanation: 'Private charities and city relief budgets were quickly overwhelmed by millions of jobless families.' },
      { stage: 3, q: 'Roughly how many homeless Americans rode freight trains across the country searching for work?', options: ['Around two million', 'Around twenty thousand', 'Nearly thirty million', 'None after 1930'], a: 'Around two million', explanation: 'Hobo camps sprang up beside railway yards as drifters crossed states seeking odd jobs.' },
      { stage: 3, q: 'What happened to city relief budgets in places like Chicago and New York by 1932?', options: ['Municipal relief funds ran completely dry', 'City mayors doubled weekly welfare payouts', 'Federal troops handed out free groceries daily', 'Unemployment dropped below three per cent'], a: 'Municipal relief funds ran completely dry', explanation: 'Local charities and city halls lacked the tax base to cope with national collapse.' },
      { stage: 4, q: 'Which states suffered most fiercely from the 1930s Dust Bowl?', options: ['Maine and Vermont', 'Oklahoma, Kansas, Texas, and Colorado', 'Florida and Hawaii', 'New York and Rhode Island'], a: 'Oklahoma, Kansas, Texas, and Colorado', explanation: 'Severe drought and stripped prairie soil turned southern Great Plains farmland into dust.' },
      { stage: 4, q: 'What human farming practice helped cause the Dust Bowl alongside drought?', options: ['Deep tractor ploughing stripped away natural prairie grass that held soil in place', 'Irrigation canals flooded too many towns', 'Farmers refused to grow wheat after 1919', 'Cattle eating forest trees in Oregon'], a: 'Deep tractor ploughing stripped away natural prairie grass that held soil in place', explanation: 'Removing hardy prairie grass exposed dry topsoil to fierce plains winds.' },
      { stage: 4, q: 'Where did roughly 2.5 million displaced "Okies" flee from the Dust Bowl?', options: ['Over 2.5 million Okies trekked west to California', 'To attend the 1932 Olympic Games', 'Because California promised free gold mines', 'To join Wall Street stockbrokers'], a: 'Over 2.5 million Okies trekked west to California', explanation: 'Dust Bowl migrants packed broken cars and travelled west along highways seeking farm work.' },
      { stage: 4, q: 'How did some desperate midwestern dairy farmers react when food prices fell below harvest costs?', options: ['Tipped milk onto roads in despair', 'Milk was banned under the 18th Amendment', 'Started working on Detroit car lines', 'Gave cows away to banks'], a: 'Tipped milk onto roads in despair', explanation: 'Desperate farmers tried to protest plunging crop and dairy prices.' },
      { stage: 5, q: 'How did President Herbert Hoover apply "rugged individualism" during the crisis?', options: ['Building massive federal hydro dams everywhere', 'Urged churches and mayors to manage relief', 'Paying every veteran an immediate cash bonus', 'Nationalising Wall Street banks'], a: 'Urged churches and mayors to manage relief', explanation: 'Hoover feared federal dole handouts would weaken initiative and balanced budgets.' },
      { stage: 5, q: 'Who formed the Bonus Army that camped in Washington DC in summer 1932?', options: ['Twenty thousand unemployed First World War veterans demanding early bonus pay', 'Unemployed Wall Street stockbrokers', ' striking Detroit car engineers', 'Ku Klux Klan delegates'], a: 'Twenty thousand unemployed First World War veterans demanding early bonus pay', explanation: 'Destitute war veterans asked Congress for early payment of service certificates due in 1945.' },
      { stage: 5, q: 'How did the Bonus Army protest end in July 1932?', options: ['Hoover ordered General MacArthur’s troops to evict veterans with tanks, tear gas, and fire', 'Congress paid every veteran double cash bonuses immediately', 'The veterans voted to stay until 1936', 'Hoover joined their march to Wall Street'], a: 'Hoover ordered General MacArthur’s troops to evict veterans with tanks, tear gas, and fire', explanation: 'Troops burning veterans’ shacks destroyed Hoover’s remaining public reputation.' },
      { stage: 5, q: 'What was the outcome of the November 1932 presidential election?', options: ['Franklin D. Roosevelt won a landslide victory, carrying forty-two of forty-eight states', 'Herbert Hoover narrowly kept the White House', 'The Supreme Court cancelled voting', 'Huey Long won thirty states'], a: 'Franklin D. Roosevelt won a landslide victory, carrying forty-two of forty-eight states', explanation: 'Voters decisively rejected Republican inaction in favour of FDR’s promised New Deal.' },
    ],
    exam_practice: {
      interpretations: {
        interp_a: {
          author: 'President Herbert Hoover, Campaign Speech (October 1932)',
          provenance: 'Adapted from Herbert Hoover’s radio address during the 1932 presidential campaign defending Republican principles.',
          text: 'Our American system rests upon rugged individualism and self-reliance rather than turning citizens into dependants of Washington bureaucrats. Direct federal handouts will destroy our national budget and weaken personal initiative, whereas private charities and steady bank credit will restore natural prosperity.',
        },
        interp_b: {
          author: 'Modern Economic Historian (2018)',
          provenance: 'Adapted from a 2018 academic study of the Great Depression, drawing on unemployment surveys, farm records, and Washington relief archives.',
          text: 'Hoover’s reliance on rugged individualism failed completely in the face of national collapse. With five thousand banks closed, city charities empty, and thirteen million unemployed, local relief could never cope—and sending troops against the Bonus Army confirmed his fatal detachment from ordinary suffering.',
        },
      },
      q1: {
        question: 'How does Interpretation B differ from Interpretation A about Herbert Hoover’s response to the Great Depression? Explain your answer based on what it says in Interpretations A and B. [4 marks]',
        tier_l1:
          'Interpretation A says charities and banks should fix the Depression without government handouts. Interpretation B says Hoover’s approach failed completely because charities ran dry.',
        tier_l2:
          'Interpretation A defends "rugged individualism", warning that direct federal handouts would harm "personal initiative" and the budget while private charities restored prosperity. Conversely, Interpretation B insists Hoover’s policy "failed completely" because bank closures and thirteen million jobless overwhelmed charities.',
        tier_l4:
          '<p>Interpretation A argues that avoiding federal relief was essential, claiming that "rugged individualism" preserved national finances and character while "private charities and steady bank credit" would solve hardship naturally. In sharp contrast, Interpretation B contends that Hoover’s approach "failed completely" when faced with a national crisis. Rather than local efforts succeeding, Interpretation B states that empty charities and thirteen million unemployed overwhelmed local aid, and adds that evicting the Bonus Army proved Hoover’s "fatal detachment" from ordinary citizens.</p>',
      },
      q2: {
        question: 'Why might the authors of Interpretations A and B have a different interpretation about Herbert Hoover’s response to the Great Depression? Explain your answer using Interpretations A and B and your contextual knowledge. [4 marks]',
        tier_l1:
          'Interpretation A was a speech by Hoover himself in 1932 trying to win re-election. Interpretation B was written in 2018 by a historian with economic evidence.',
        tier_l2:
          'President Hoover delivered Interpretation A during the October 1932 election campaign to defend his own record against Franklin D. Roosevelt and justify opposing federal dole payments. Conversely, the modern historian wrote Interpretation B in 2018 with hindsight and unemployment statistics showing how badly local relief collapsed.',
        tier_l4:
          '<p>The two authors differ because of their opposing roles, dates, and purposes. Speaking on radio during the October 1932 election campaign, Herbert Hoover had an urgent political motive to defend his conservative record, win votes against Franklin D. Roosevelt, and warn voters away from federal intervention. By contrast, the modern economic historian wrote Interpretation B in 2018 without political pressure, using hindsight, bank-closure figures, and relief archives to judge the real-world failure of Hoover’s policies.</p>',
      },
      q3: {
        question: 'Which interpretation gives the more convincing opinion about Herbert Hoover’s response to the Great Depression? Explain your answer based on your contextual knowledge and what it says in Interpretations A and B. [8 marks]',
        tier_l1:
          'Interpretation B is more convincing because millions lived in Hoovervilles, stood in breadlines, and the army drove out the Bonus Army veterans.',
        tier_l2:
          'Interpretation A reflects Hoover’s genuine Republican principles and later efforts like the 1932 Reconstruction Finance Corporation. However, Interpretation B is far more convincing because over five thousand banks failed, charities in cities like Chicago ran dry, millions built Hoovervilles, and evicting the Bonus Army ruined Hoover before his 42-state defeat.',
        tier_l4:
          '<p>Interpretation A accurately captures the Republican beliefs that shaped Hoover’s early response, and it is true that Hoover did take limited action—eventually creating the Reconstruction Finance Corporation in 1932 to lend money to banks and railways. However, its claim that private charity and bank credit could restore prosperity ignores the sheer scale of the collapse: by 1930, Hoover’s own Hawley-Smoot Tariff worsened export decline, and loans to big firms rarely trickled down to hungry families.</p><p>Interpretation B is therefore far more convincing when tested against Depression evidence. Across America, five thousand bank failures wiped out nine million savings accounts, leaving local relief funds exhausted in cities like Chicago and forcing thirteen million unemployed workers into charity breadlines and tin-scrap Hoovervilles. Meanwhile, Dust Bowl storms ruined plains farmers. Finally, Hoover’s decision in July 1932 to clear twenty thousand peaceful Bonus Army veterans from Washington using tanks and tear gas devastated public trust. Interpretation B explains far better why voters swept Hoover out across forty-two states in November 1932.</p>',
      },
      q4: {
        question: 'Describe two problems faced by unemployed Americans or farmers during the Great Depression (1929–1932). [4 marks]',
        feature1_model:
          'One problem was homelessness and extreme urban hunger. With thirteen million unemployed and zero federal insurance, evicted families lived in scrap-metal Hoovervilles and queued daily in charity breadlines.',
        feature2_model:
          'A second problem was agricultural ruin in the Dust Bowl. Drought and collapsing grain prices bankrupted prairie farmers, forcing two and a half million "Okies" to abandon ruined land.',
      },
      q6: {
        question: 'Which of the following was the more important reason why Herbert Hoover lost the 1932 presidential election: • his belief in ‘rugged individualism’ • the Bonus Army crisis of 1932? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['his belief in ‘rugged individualism’', 'the Bonus Army crisis of 1932'],
        tier_l1:
          'Hoover believed in rugged individualism so he did not give federal relief money while people starved in Hoovervilles. Also he sent troops to burn down the Bonus Army camp.',
        tier_l2:
          'Hoover’s belief in rugged individualism left thirteen million unemployed reliant on bankrupt charities and living in Hoovervilles. Meanwhile, sending General MacArthur’s soldiers with tear gas and bayonets against twenty thousand Bonus Army war veterans in July 1932 created shocking newsreels that ruined his public image.',
        tier_l4:
          '<p>Herbert Hoover’s stubborn faith in ‘rugged individualism’ alienated millions of voters across three agonising winters of collapse. Because Hoover insisted that direct federal welfare would sap self-reliance, Washington left thirteen million unemployed workers without national dole payments while five thousand bank failures wiped out life savings. Even when local charities went broke and shanty towns earned the bitter nickname ‘Hoovervilles’, his 1932 Reconstruction Finance Corporation prioritised rescuing banks rather than hungry families, making Franklin D. Roosevelt’s promise of a New Deal irresistible.</p><p>At the same time, the Bonus Army crisis of July 1932 delivered a dramatic visual shock just months before polling day. When twenty thousand impoverished First World War veterans camped peacefully in Washington seeking early bonus payouts, Hoover rejected their plea and ordered General MacArthur’s troops to scatter them using cavalry, bayonets, and tear gas. Newsreels showing burning veteran shacks horrified families who already doubted the President’s compassion.</p><p>Overall, Hoover’s belief in ‘rugged individualism’ was the more decisive cause of his landslide defeat across forty-two states. Whereas the Bonus Army incident crystallised public anger dramatically in Washington, it was three years of sustained unemployment, breadlines, Dust Bowl poverty, and refusal to fund direct relief that had already turned the nation decisively against Republican rule long before July 1932.</p>',
      },
    },
    four_corners: {
      prompt: 'Which crisis did most to destroy public confidence between 1929 and 1932?',
      corners: [
        { label: 'Bank Failures', summary: '5,000+ closures erased 9 million savings accounts.' },
        { label: 'Breadlines & Hoovervilles', summary: '13 million jobless with zero federal insurance.' },
        { label: 'Dust Bowl & Farms', summary: 'Drought and low prices displaced 2.5 million people.' },
        { label: 'Bonus Army Eviction', summary: 'Troops tear-gassed war veterans in July 1932.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 6 (KT 2.2): FDR & the New Deal (1933–1938)
  // ==========================================================================
  {
    id: 'aqa_america_opportunity_l06',
    num: '06',
    ktNum: 2,
    prefix: 'KT 2.2',
    thematic_strand: 'Executive Leadership, Relief & Welfare Reform',
    title: 'KT 2.2: Franklin D. Roosevelt, the Hundred Days & the Alphabet Agencies (1933–1938)',
    enquiry: 'How did Franklin D. Roosevelt’s New Deal transform the role of the US government between 1933 and 1938?',
    datesBadge: '1933–1938',
    topicLabel: 'Part 2 (KT2): Bust — Americans’ Experiences of the Depression and New Deal, 1929–1945',
    specification_anchor:
      '2.2 Franklin D. Roosevelt and the New Deal: FDR’s Hundred Days, Emergency Banking Act, Fireside Chats, and the Second New Deal (Wagner Act and Social Security Act); Alphabet Agencies: CCC, AAA, NRA, TVA, and WPA.',
    learning_objective:
      'Explain how FDR restored confidence through the Emergency Banking Act and Fireside Chats, compare the Alphabet Agencies of the First and Second New Deal, and assess how the Social Security Act changed American welfare.',
    banner_image: '/images/aqa_america_opportunity/l06_banner_fdr_inauguration_1933.jpg',
    banner_caption:
      'Outgoing President Herbert Hoover and incoming President Franklin D. Roosevelt riding together to the Capitol for FDR’s March 1933 inauguration (LOC, Public Domain).',
    cameo_image: '/images/aqa_america_opportunity/l06_cameo_nra_blue_eagle.jpg',
    cameo_caption:
      'The Blue Eagle emblem of the National Recovery Administration (NRA), stamped onto bags and shop windows to show compliance with fair-wage codes (Public Domain).',
    bridges: ['Hundred Days', 'Relief & CCC', 'AAA, NRA & TVA', 'Second New Deal', 'Social Security'],
    stages: [
      {
        stage: 1,
        date: 'March – June 1933',
        title: 'The Hundred Days, Banking Reform & Fireside Chats',
        tag: '📻 HUNDRED DAYS ACTION',
        actor: 'Franklin D. Roosevelt, Brain Trust Advisers & Savers',
        trigger: 'Four-day bank holiday and warm Fireside Chats persuaded savers to put money back into reopened banks.',
        desc: 'Franklin D. Roosevelt • Hundred Days • Emergency Banking Act • Fireside Chats',
        connective:
          'Halted banking panic immediately and built broad public trust for fifteen sweeping relief laws.',
        question: 'How did Roosevelt calm banking panic during the Hundred Days?',
        level_4:
          'FDR closed banks for inspection under the Emergency Banking Act, insured deposits, and broadcast warm Fireside Chats on radio, persuading savers to redeposit $1 billion and allowing Congress to pass fifteen Hundred Days laws.',
        image: '/images/aqa_america_opportunity/l06_b1_fdr_fireside_chat.jpg',
        image_alt: 'Official 1933 White House portrait of newly inaugurated President Franklin D. Roosevelt',
        caption: 'President Franklin D. Roosevelt in 1933, whose reassuring radio Fireside Chats spoke directly to sixty million anxious listeners (LOC, Public Domain).',
        vss_stat: '15 Major Laws • $1bn Redeposited',
        vss_html:
          'During his <strong>Hundred Days</strong>, <strong>Franklin D. Roosevelt</strong> passed the <strong>Emergency Banking Act</strong> and used <strong>Fireside Chats</strong> to restore public faith.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Sworn in on 4 March 1933, <strong>Franklin D. Roosevelt</strong> told anxious Americans that "the only thing we have to fear is fear itself". Calling Congress into emergency session, he launched his dramatic <strong>Hundred Days</strong> of rapid lawmaking, pushing through fifteen major recovery bills with help from academic advisers nicknamed the "Brain Trust".',
          '<span class="para-ref">[1.2]</span> His first target was banking collapse. Roosevelt ordered a four-day national bank holiday and passed the <strong>Emergency Banking Act</strong>, allowing only honest, financially sound banks to reopen with government backing. On Sunday 12 March, he delivered the first of his calm radio <strong>Fireside Chats</strong>, explaining in plain language why savings were now safe. Next morning, citizens queued to redeposit over a billion dollars rather than withdraw cash.',
        ],
      },
      {
        stage: 2,
        date: '1933–1934',
        title: 'Immediate Relief: The CCC, FERA & CWA',
        tag: '🌲 CONSERVATION WORK',
        actor: 'Harry Hopkins, Unemployed Young Men & Relief Workers',
        trigger: 'Creating direct federal jobs and grants broke sharply with Republican reliance on local charity.',
        desc: 'Alphabet Agencies • CCC • FERA • relief',
        connective:
          'Put cash quickly into struggling families’ pockets while planting forests and building rural infrastructure.',
        question: 'How did Alphabet Agencies like FERA and the CCC aid relief?',
        level_4:
          'The Civilian Conservation Corps (CCC) put three million young men into forest and flood-control camps sending wages home, while Harry Hopkins’s FERA gave $500 million to states for urgent soup kitchens and winter relief jobs.',
        image: '/images/aqa_america_opportunity/l06_b2_ccc_workers.jpg',
        image_alt: 'Archival 1934 photograph of young Civilian Conservation Corps workers paving a brick road through woodland',
        caption: 'Young recruits in the Civilian Conservation Corps (CCC) paving rural roads in 1934; most of their $30 monthly pay went straight home to families (Public Domain).',
        vss_stat: '3m CCC Recruits • 2bn Trees Planted',
        vss_html:
          'Early <strong>Alphabet Agencies</strong> like the <strong>CCC</strong> employed millions of young men outdoors while federal grants rescued empty city relief funds.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Alongside saving banks, Roosevelt created relief bureaus nicknamed <strong>Alphabet Agencies</strong> after their three-letter initials. Harry Hopkins led the Federal Emergency Relief Administration (FERA). It rushed five hundred million dollars straight to states so soup kitchens stayed open and starving households received urgent clothes, blankets, and fuel.',
          '<span class="para-ref">[2.2]</span> Roosevelt’s favourite agency, the <strong>CCC</strong> (Civilian Conservation Corps), targeted jobless unmarried men aged eighteen to twenty-five. Army officers ran disciplined rural work camps across forests and national parks. Nearly three million recruits planted two billion trees and dug firebreaks. Workers kept five dollars monthly and mailed twenty-five dollars straight home to feed desperate families.',
        ],
      },
      {
        stage: 3,
        date: '1933–1936',
        title: 'Recovery for Farms, Factories & Valleys: AAA, NRA & TVA',
        tag: '⚡ VALLEY & INDUSTRIAL RECOVERY',
        actor: 'Plains Farmers, Tennessee River Residents & Factory Owners',
        trigger: 'Federal planning set farm limits, industrial minimum wages, and built hydroelectric dams across seven poor states.',
        desc: 'AAA • NRA • TVA • Dust Bowl • Alphabet Agencies',
        connective:
          'Stabilised crop prices and factory pay while bringing cheap electricity to the impoverished rural South.',
        question: 'How did the AAA, NRA, and TVA aim to rebuild farms, factories, and poor regions?',
        level_4:
          'The AAA paid farmers to cut surplus output so prices doubled, the NRA set minimum wages and shorter hours under its Blue Eagle sign, and the TVA built dams that brought electricity, flood control, and jobs to seven southern states.',
        image: '/images/aqa_america_opportunity/atlas/aqa_america_era_2_depression_dust_bowl_new_deal_1929_1945.svg',
        image_alt: 'Cartographic Era Atlas of Depression America showing the Great Plains Dust Bowl, Okie migration routes west, and the Tennessee Valley Authority dams',
        caption: 'Era Atlas mapping the 1930s Dust Bowl, westward Okie migration corridors, and Tennessee Valley Authority (TVA) dam projects (Compiled from Natural Earth PD).',
        vss_stat: '7 States Powered • Farm Incomes Doubled',
        vss_html:
          'The <strong>AAA</strong> raised farm prices, the <strong>NRA</strong> backed fair wages, and the <strong>TVA</strong> electrified seven southern states.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> To cure farm overproduction, the Agricultural Adjustment Administration (<strong>AAA</strong>) paid farmers subsidies to plough up cotton and cull six million piglets. Higher prices doubled farm incomes by 1936, though evicted sharecroppers suffered badly. Meanwhile, the National Recovery Administration (<strong>NRA</strong>) used its "Blue Eagle" badge to promote minimum wages, shorter hours, and an end to child labour.',
          '<span class="para-ref">[3.2]</span> Most ambitious of all, the Tennessee Valley Authority (<strong>TVA</strong>) tackled poverty across seven flooded southern states. Constructing twenty-one giant hydroelectric dams stopped destructive floods and reforested eroded hills. Just as important, TVA turbines brought cheap electric light into wooden farmhouses for the very first time.',
        ],
      },
      {
        stage: 4,
        date: '1935',
        title: 'The Second New Deal: WPA & the Wagner Act',
        tag: '🛠️ MASS PUBLIC WORKS',
        actor: 'Harry Hopkins, Senator Robert Wagner, Builders, Artists & Union Organisers',
        trigger: 'Persistent unemployment and Supreme Court rulings pushed FDR into a bolder Second New Deal in 1935.',
        desc: 'Second New Deal • WPA • Wagner Act',
        connective:
          'Funded eight million public-works jobs and guaranteed workers the legal right to join independent trade unions.',
        question: 'Why did the 1935 Second New Deal widen federal work and trade union protections?',
        level_4:
          'Because millions remained jobless in 1935, FDR launched the Second New Deal: the Works Progress Administration (WPA) hired eight million people to build roads, schools, and murals, while the Wagner Act protected trade unions legally.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive New Deal Blueprint',
          title: 'The First vs Second New Deal: Relief, Recovery & Reform',
          default_index: 0,
          caption: 'Explore how FDR’s 1933 rescue plans evolved into lasting 1935 structural reforms.',
          so_what: 'Together the First and Second New Deal shifted America permanently away from laissez-faire government.',
          steps: [
            {
              tab_label: '1. Relief (1933)',
              date: 'Immediate Rescue',
              badge: 'Banks & Food',
              color: '#dc2626',
              title: 'Stop Starvation & Banking Panic',
              prose: 'The Emergency Banking Act, FERA grants, and CCC camps saved banks and put urgent wages and meals into jobless homes within weeks.',
            },
            {
              tab_label: '2. Recovery (1933)',
              date: 'Rebuild Prices',
              badge: 'AAA, NRA, TVA',
              color: '#0284c7',
              title: 'Restart Farms & Regional Industry',
              prose: 'The AAA raised farm prices, the NRA pushed fair industrial codes, and the TVA transformed seven Tennessee Valley states with dams and electricity.',
            },
            {
              tab_label: '3. Jobs (1935)',
              date: 'Second New Deal',
              badge: '8m WPA Workers',
              color: '#059669',
              title: 'Create Skilled Public Works',
              prose: 'Under the Second New Deal, the WPA employed eight million builders, teachers, photographers, and artists to build hospitals, schools, and runways.',
            },
            {
              tab_label: '4. Reform (1935)',
              date: 'Permanent Law',
              badge: 'Wagner & Security',
              color: '#7c3aed',
              title: 'Guard Unions & Old Age Forever',
              prose: 'The Wagner Act protected collective bargaining, while the Social Security Act created America’s first national pension and unemployment safety net.',
            },
          ],
        },
        vss_stat: '8m WPA Hires • Legal Union Rights',
        vss_html:
          'The 1935 <strong>Second New Deal</strong> created eight million <strong>WPA</strong> jobs and passed the <strong>Wagner Act</strong> defending trade unions.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> By 1935, critics warned that recovery remained too slow, with ten million still unemployed and judges blocking early laws. In response, Roosevelt launched a bolder <strong>Second New Deal</strong> focused on lasting social justice. Its centrepiece jobs programme, the Works Progress Administration (<strong>WPA</strong>), hired over eight million people between 1935 and 1943.',
          '<span class="para-ref">[4.2]</span> WPA crews built thousands of schools, hospitals, bridges, and airstrips, while federal arts projects employed actors, writers, and photographers like Dorothea Lange to document American life. Equally vital, the 1935 <strong>Wagner Act</strong> guaranteed workers the federal right to join trade unions and bargain collectively, stopping employers from sacking union organisers.',
        ],
      },
      {
        stage: 5,
        date: '1935–1938',
        title: 'The Social Security Act & Long-Term Reform',
        tag: '🛡️ NATIONAL SAFETY NET',
        actor: 'Labour Minister Frances Perkins, Elderly Citizens & Disabled Workers',
        trigger: 'America passed its first federal system of pensions, unemployment insurance, and child disability aid.',
        desc: 'Social Security Act • Frances Perkins • Second New Deal',
        connective:
          'Established a lasting welfare baseline in the United States, even though farm and domestic workers were excluded.',
        question: 'How did the 1935 Social Security Act change welfare despite limits?',
        level_4:
          'Championed by Labour Minister Frances Perkins, the 1935 Social Security Act introduced America’s first federal old-age pensions, unemployment insurance, and disability aid—transforming welfare permanently, despite initially excluding agricultural and domestic workers.',
        image: '/images/aqa_america_opportunity/l06_ex_wpa_road_workers.jpg',
        image_alt: 'Row of uniformed Depression-era public relief crewmen digging drainage ditches beside a grassy bank',
        caption: 'Public relief crewmen clearing drainage ditches under federal emergency schemes that put work wages ahead of empty charity (DPLA, Public Domain).',
        vss_stat: 'First US Pensions • Frances Perkins',
        vss_html:
          'The 1935 <strong>Social Security Act</strong> built America’s first national pension and unemployment net, reshaping citizens’ expectations of federal government.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Before 1935, the United States had no national pension or unemployment scheme. Guided by Frances Perkins—the first female Cabinet minister in US history—Roosevelt signed the landmark <strong>Social Security Act</strong> in August 1935. Small payroll taxes split between workers and employers funded this new safety net. It guaranteed retirement pensions over sixty-five alongside unemployment insurance and aid for disabled citizens.',
          '<span class="para-ref">[5.2]</span> Crucial gaps remained to win southern politicians’ votes. Farm labourers and domestic maids—roles held by most Black and many female workers—were excluded from pensions at first. Even so, the <strong>Second New Deal</strong> broke decisively with laissez-faire neglect. Millions of citizens now expected Washington, not charity, to shield them from old age and hardship.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Construction of Norris Dam under the Tennessee Valley Authority (1935)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l06_src_a_tva_norris_dam.jpg',
        image_alt: 'Concrete towers, cranes, and spillways under construction across a wooded Tennessee valley during building of Norris Dam',
        caption: 'Building the Norris Dam in Tennessee under the TVA (1935), delivering flood control, jobs, and rural hydroelectricity (TVA, Public Domain).',
        provenance: 'Official Tennessee Valley Authority progress photograph of Norris Dam construction, Tennessee, 1935.',
        question_badge: 'Impact Evidence',
        question: 'What does Source A reveal about how the New Deal aimed to solve long-term regional poverty?',
        model_answer:
          'Source A shows monumental federal engineering at Norris Dam, proving the TVA tackled poverty permanently by employing builders, taming floods, and wiring impoverished southern farms with cheap hydroelectricity.',
        context:
          'Before the TVA arrived in 1933, barely two per cent of farms across the Tennessee River valley had electric lighting.',
        discussion_prompt:
          'Why did private power companies attack the TVA as "socialism" even while southern farmers praised its dams?',
      },
      {
        letter: 'B',
        title: 'FDR’s First Fireside Chat on the Banking Crisis (12 March 1933)',
        type: 'text',
        quote:
          'I want to talk for a few minutes with the people of the United States about banking. We had a bad banking situation. After all, there is an element in the readjustment of our financial system more important than currency, more important than gold, and that is the confidence of the people.',
        provenance: 'Excerpt from President Franklin D. Roosevelt’s first nationwide radio Fireside Chat, 12 March 1933.',
        question_badge: 'Author’s Purpose',
        question: 'Why did Roosevelt speak in such simple, conversational words in Source B?',
        model_answer:
          'Roosevelt used plain, reassuring language as if sitting in listeners’ living rooms to stop panic runs, build personal trust, and persuade savers to return money when banks reopened.',
        context:
          'Around sixty million Americans tuned in to hear FDR’s first Fireside Chat, making radio the White House’s strongest link to ordinary voters.',
        discussion_prompt:
          'How did Roosevelt’s tone in Source B contrast with Herbert Hoover’s handling of public confidence?',
      },
      {
        letter: 'C',
        title: 'Works Progress Administration Poster: "Work Pays America" (1936)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l06_src_c_wpa_poster.jpg',
        image_alt: 'Bold 1930s graphic silkscreen poster reading Work Pays America Prosperity with silhouettes of builders, factory gears, and farms',
        caption: 'WPA poster celebrating public-works employment; Roosevelt insisted federal agencies pay real wages for useful work rather than charity handouts (LOC, Public Domain).',
        provenance: 'Federal Art Project silkscreen poster promoting the Works Progress Administration, 1936.',
        question_badge: 'Propaganda & Purpose',
        question: 'What message was Source C designed to communicate about New Deal relief?',
        model_answer:
          'Source C promotes the dignity of earned wages over charity dole, portraying WPA construction workers and farmers as builders actively driving national prosperity forward.',
        context:
          'Critics derided WPA jobs as "boondoggling" (wasteful leaf-raking), prompting the agency to advertise its schools, roads, and airports heavily.',
        discussion_prompt:
          'Why did Harry Hopkins refuse to give WPA cash as a pure handout when construction tools and materials cost more money?',
      },
      {
        letter: 'D',
        title: 'Letter from a Young Civilian Conservation Corps Recruit (1934)',
        type: 'text',
        quote:
          'Dear Ma, we got up at six again to plant pine seedlings along the ridge. The food here is thick and plentiful, I have gained twelve pounds since April, and the Army paymaster already mailed twenty-five dollars straight to Pa’s door.',
        provenance: 'Adapted from a 1934 letter written by a nineteen-year-old CCC enrollee stationed in Michigan.',
        question_badge: 'Social Impact',
        question: 'According to Source D, how did the CCC benefit both young men and their households?',
        model_answer:
          'Source D shows the CCC rescued malnourished youths with healthy food and purposeful outdoor work while sending most of their monthly wages straight home to relieve family poverty.',
        context:
          'Although almost three million young men served in the CCC, Black recruits were housed in segregated camps and women were largely excluded.',
        discussion_prompt:
          'Why was the CCC more popular even among conservative taxpayers than simple unemployment cheques?',
      },
      {
        letter: 'E',
        title: 'FDR Signing the Social Security Act with Frances Perkins (August 1935)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l06_src_e_social_security_poster.jpg',
        image_alt: 'President Franklin D. Roosevelt seated at a desk signing the 1935 Social Security Act while Labor Secretary Frances Perkins stands immediately behind him',
        caption: 'FDR signing the Social Security Act in August 1935 flanked by Labor Secretary Frances Perkins, architect of America’s first pension law (LOC, Public Domain).',
        provenance: 'Official photograph of the Social Security Act signing ceremony at the White House, 14 August 1935.',
        question_badge: 'Historical Significance',
        question: 'Why was the event shown in Source E a turning point in American social policy?',
        model_answer:
          'Source E marks the birth of federal welfare in America: for the first time, Washington accepted permanent legal responsibility for old-age pensions, unemployment insurance, and disability aid.',
        context:
          'Frances Perkins refused FDR’s offer to join his Cabinet in 1933 unless he promised to support minimum wages, banning child labour, and old-age pensions.',
        discussion_prompt:
          'Why did southern Democratic votes force Perkins and Roosevelt to exclude farm workers and maids from this 1935 law?',
      },
    ],
    vocab: [
      { term: 'Hundred Days', definition: 'FDR’s explosive first three months in office from March 1933, when Congress passed fifteen major laws to halt panic.' },
      { term: 'Emergency Banking Act', definition: 'March 1933 law shutting all banks for four days so sound banks could reopen with federal backing and insurance.' },
      { term: 'Fireside Chats', definition: 'Warm, plain-English radio broadcasts by FDR into millions of homes explaining New Deal reforms and rebuilding trust.' },
      { term: 'Alphabet Agencies', definition: 'Federal New Deal bodies created from 1933 known by initials—such as CCC, AAA, NRA, TVA, and WPA.' },
      { term: 'TVA', definition: 'Tennessee Valley Authority: agency building twenty-one dams across seven southern states to tame floods and supply cheap electricity.' },
      { term: 'WPA', definition: 'Works Progress Administration: 1935 Second New Deal agency hiring eight million workers to build schools, roads, and public art.' },
      { term: 'Wagner Act', definition: 'Landmark 1935 law protecting workers’ rights to join trade unions and bargain collectively with employers.' },
      { term: 'Social Security Act', definition: '1935 reform establishing America’s first federal old-age pensions, unemployment insurance, and disability support.' },
    ],
    vocab_cloze_text:
      'In his dramatic [Hundred Days], FDR passed the [Emergency Banking Act] and used warm radio [Fireside Chats] to restore savings confidence. Federal [Alphabet Agencies] ranged from the southern [TVA] dam programme to the 1935 [WPA] construction drive. Alongside the union-protecting [Wagner Act], the landmark [Social Security Act] gave America national pensions.',
    do_now: [
      { stage: 1, question: 'What happened on Wall Street on Black Tuesday, 29 October 1929?', answer: 'Panicked selling of 16 million shares', explanation: 'Speculation collapsed, wiping billions off share prices.' },
      { stage: 1, question: 'How did buying shares "on the margin" leave investors exposed?', answer: 'Only 10% cash paid, 90% borrowed', explanation: 'When share values fell, borrowers defaulted and pulled banks under.' },
      { stage: 2, question: 'Why did over five thousand US banks fail between 1929 and 1932?', answer: 'Unpaid speculator loans and panicked bank runs', explanation: 'Nine million savers lost uninsured deposits.' },
      { stage: 2, question: 'What were city shanty towns built from scrap tin and wood nicknamed?', answer: 'Hoovervilles', explanation: 'Jobless Americans blamed President Hoover for ignoring direct relief.' },
      { stage: 3, question: 'Which ecological crisis buried farms on the Great Plains during the 1930s?', answer: 'The Dust Bowl', explanation: 'Severe drought and stripped prairie soil created black dust blizzards.' },
      { stage: 3, question: 'How did Herbert Hoover defend his refusal to grant direct federal dole payments?', answer: 'Rugged individualism', explanation: 'He believed local charities and hard work should solve hardship.' },
      { stage: 4, question: 'What happened to the twenty thousand Bonus Army veterans in July 1932?', answer: 'US troops evicted them with tear gas and fire', explanation: 'MacArthur’s cavalry operation devastated Hoover’s popularity.' },
      { stage: 4, question: 'How many states did Franklin D. Roosevelt carry in the 1932 election?', answer: 'Forty-two out of forty-eight states', explanation: 'Voters backed FDR’s pledge of a "New Deal".' },
      { stage: 5, question: 'Which 1920s Constitutional amendment did FDR promise to help repeal?', answer: 'Prohibition (the 18th Amendment)', explanation: 'Repeal in 1933 raised tax revenue and undercut bootlegging.' },
      { stage: 5, question: 'Which major racial movement saw Black southerners seek work in northern cities?', answer: 'The Great Migration', explanation: 'Cities like Chicago, Detroit, and New York grew rapidly despite housing bias.' },
    ],
    quiz: [
      { stage: 1, q: 'What was FDR’s immediate aim in passing the March 1933 Emergency Banking Act?', options: ['Ordered a four-day bank holiday so sound banks could reopen', 'To abolish all paper currency', 'To ban every private bank in Chicago', 'To lend federal taxes to Wall Street speculators'], a: 'Ordered a four-day bank holiday so sound banks could reopen', explanation: 'Inspecting banks halted panic runs and restored over $1 billion in deposits.' },
      { stage: 1, q: 'What were FDR’s "Fireside Chats"?', options: ['Secret meetings with Supreme Court judges', 'Calm radio talks explaining why savings were safe', 'Weekly rallies led by Huey Long', 'Newspaper columns written by Herbert Hoover'], a: 'Calm radio talks explaining why savings were safe', explanation: 'Warm radio addresses reassured nervous savers across sixty million listeners.' },
      { stage: 1, q: 'How many major pieces of legislation did Congress pass during FDR’s Hundred Days?', options: ['Two laws', 'Fifteen major laws', 'Fifty-five laws', 'None until 1935'], a: 'Fifteen major laws', explanation: 'The emergency spring session launched banking, relief, farm, and industrial agencies.' },
      { stage: 1, q: 'Which group of university experts helped FDR design his early New Deal programme?', options: ['The Brain Trust', 'The Bonus Army', 'The Liberty League', 'The Blue Eagles'], a: 'The Brain Trust', explanation: 'Columbia and Harvard economists drafted bold solutions for banking and agriculture.' },
      { stage: 2, q: 'Who were hired by the Civilian Conservation Corps (CCC)?', options: ['Unemployed unmarried young men aged 18–25 for forest and conservation work', 'Retired Wall Street stockbrokers', 'Married mothers working in factories', 'Supreme Court lawyers'], a: 'Unemployed unmarried young men aged 18–25 for forest and conservation work', explanation: 'Nearly three million young men planted two billion trees and mailed wages home.' },
      { stage: 2, q: 'How much of a CCC recruit’s $30 monthly pay was automatically sent home to his family?', options: ['$5', '$15', '$25', 'Nothing'], a: '$25', explanation: 'Automatic family allotments spread youth wages across struggling households.' },
      { stage: 2, q: 'What did Harry Hopkins’s FERA agency provide in 1933?', options: ['$500 million in emergency federal cash to states for soup kitchens and relief', 'Free tractors for Wall Street banks', 'Pensions exclusively for army generals', 'Lower tariffs on European coal'], a: '$500 million in emergency federal cash to states for soup kitchens and relief', explanation: 'FERA broke the deadlock of bankrupt city charities.' },
      { stage: 2, q: 'Why were agencies like the CCC, AAA, and WPA nicknamed "Alphabet Agencies"?', options: ['After their three-letter initials', 'They taught reading to adult farmers', 'Only college graduates could join them', 'FDR named them after radio stations'], a: 'After their three-letter initials', explanation: 'Americans quickly learned dozens of acronyms from AAA to TVA.' },
      { stage: 3, q: 'How did the Agricultural Adjustment Administration (AAA) push farm prices back up?', options: ['Paid farmers subsidies to plough up cotton', 'By doubling food taxes in cities', 'By forcing farmers to plant twice as much wheat', 'By banning grocery supermarkets'], a: 'Paid farmers subsidies to plough up cotton', explanation: 'Cutting surplus supply doubled farm incomes, though some evicted tenants suffered.' },
      { stage: 3, q: 'What symbol did companies display when following the NRA’s fair-wage and hour rules?', options: ['The Blue Eagle', 'The Red Star', 'The Liberty Bell', 'The Golden Wheat Sheaf'], a: 'The Blue Eagle', explanation: 'Shoppers were urged to buy only from businesses displaying the NRA Blue Eagle.' },
      { stage: 3, q: 'How did the Tennessee Valley Authority (TVA) change life across seven southern states?', options: ['Twenty-one dams stopped floods and brought cheap electric light', 'Cleared every farm in Tennessee for parking', 'Closed all cotton textile factories', 'Forced residents to move to California'], a: 'Twenty-one dams stopped floods and brought cheap electric light', explanation: 'The TVA brought modern electric power and jobs to one of America’s poorest regions.' },
      { stage: 3, q: 'Which workers suffered badly when the AAA paid plantation owners to leave cotton fields unplanted?', options: ['Evicted sharecroppers suffered badly', 'Detroit car designers', 'Wall Street stockbrokers', 'Hollywood actors'], a: 'Evicted sharecroppers suffered badly', explanation: 'Many landlords pocketed government cheques while turning tenant families off the land.' },
      { stage: 4, q: 'How many Americans were employed by the WPA between 1935 and 1943?', options: ['Around eight hundred thousand', 'Over eight million', 'Two hundred thousand', 'Twenty-five million'], a: 'Over eight million', explanation: 'The WPA was the largest employment agency of the Second New Deal.' },
      { stage: 4, q: 'Apart from manual builders, whom did the WPA employ?', options: ['Writers, musicians, actors, teachers, and documentary photographers', 'Wall Street brokers', 'Foreign ambassadors', 'Private bank owners'], a: 'Writers, musicians, actors, teachers, and documentary photographers', explanation: 'Federal arts, theatre, and writer projects preserved cultural livelihoods.' },
      { stage: 4, q: 'What key protection did the 1935 Wagner Act give American workers?', options: ['The legal right to join independent trade unions and bargain collectively', 'Automatic four-week paid foreign holidays', 'Free Ford cars for factory staff', 'Banning all machinery in factories'], a: 'The legal right to join independent trade unions and bargain collectively', explanation: 'The Wagner Act banned company blacklists and sparked huge union growth.' },
      { stage: 4, q: 'Why did Roosevelt launch the "Second New Deal" in 1935?', options: ['Ten million still unemployed and judges blocking laws', 'The Great Depression had already ended completely', 'Hoover urged him to cut public works', 'Europe ordered America to abolish banks'], a: 'Ten million still unemployed and judges blocking laws', explanation: 'Pressure from Huey Long and court setbacks pushed FDR toward permanent reform.' },
      { stage: 5, q: 'Who became America’s first female Cabinet minister and guided the Social Security Act?', options: ['Frances Perkins', 'Eleanor Roosevelt', 'Bessie Smith', 'Betty Friedan'], a: 'Frances Perkins', explanation: 'As "Secretary of Labor", Perkins championed pensions, minimum wages, and child-labour bans.' },
      { stage: 5, q: 'What two major protections did the 1935 Social Security Act introduce?', options: ['Old-age retirement pensions and unemployment insurance', 'Free university places and paid cars', 'Higher farm tariffs and military bonuses', 'Free housing in Levittown'], a: 'Old-age retirement pensions and unemployment insurance', explanation: 'Payroll contributions funded America’s first national welfare safety net.' },
      { stage: 5, q: 'Which huge groups of workers were excluded from the original 1935 Social Security Act?', options: ['Farm labourers and domestic servants', 'Steelworkers and motor engineers', 'Bank managers and judges', 'New York politicians'], a: 'Farm labourers and domestic servants', explanation: 'Southern lawmakers forced exclusions that left most Black and many female workers uncovered.' },
      { stage: 5, q: 'How did the New Deal permanently alter Americans’ expectations of government by 1938?', options: ['Expected Washington to shield citizens from hardship', 'Americans returned completely to Hoover’s laissez-faire system', 'States abolished federal taxes altogether', 'Unions became illegal across America'], a: 'Expected Washington to shield citizens from hardship', explanation: 'FDR shifted the balance of federal responsibility for old age and poverty.' },
    ],
    exam_practice: {
      q4: {
        question: 'Describe two ways in which FDR tried to help unemployed Americans during the First and Second New Deal. [4 marks]',
        feature1_model:
          'One way was through the Civilian Conservation Corps (CCC), which housed nearly three million jobless young men in forest camps and sent twenty-five dollars monthly back to their families.',
        feature2_model:
          'A second way was the 1935 Works Progress Administration (WPA), which employed over eight million men and women building schools, roads, airports, and federal arts projects.',
      },
      q5: {
        question: 'In what ways were the lives of Americans affected by FDR’s Alphabet Agencies between 1933 and 1938? Explain your answer. [8 marks]',
        tier_l1:
          'The CCC gave young men jobs planting trees, the WPA built schools and roads, and the TVA brought electricity to poor farms in the South.',
        tier_l2:
          'Alphabet Agencies touched daily life across cities and rural regions. Unemployed youths joined CCC forest camps and eight million worked on WPA schools, roads, and arts projects, while the TVA gave southern valleys dams and electricity. However, farm agencies like the AAA sometimes forced Black and white sharecroppers off rented land.',
        tier_l4:
          '<p>For millions of unemployed urban workers and struggling young people, FDR’s Alphabet Agencies replaced despair with earned wages and dignity. Through FERA grants, starving city soup kitchens stayed open, while nearly three million young men entered Civilian Conservation Corps camps, planting two billion trees and mailing twenty-five dollars monthly home. From 1935, the Works Progress Administration went further by hiring eight million people—including builders, teachers, and photographers—to construct hospitals, roads, and public murals across America.</p><p>In rural regions, however, experiences varied sharply by region and social status. Across seven impoverished states along the Tennessee River, the TVA transformed daily life by taming destructive floods and bringing electric lighting to remote farms for the first time. Similarly, the AAA doubled crop prices for many commercial farm owners by reducing surpluses. Yet thousands of landless sharecroppers—disproportionately African Americans—experienced hardship rather than recovery when landlords pocketed AAA subsidy cheques, ploughed under fields, and evicted tenant families onto the roads.</p>',
      },
      q6: {
        question: 'Which of the following was the more important achievement of FDR’s New Deal: • restoring confidence in banks and creating relief jobs (Hundred Days & Alphabet Agencies) • passing permanent social reforms (the Wagner Act and Social Security Act)? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['restoring confidence in banks and creating relief jobs (Hundred Days & Alphabet Agencies)', 'passing permanent social reforms (the Wagner Act and Social Security Act)'],
        tier_l1:
          'FDR fixed the banks in his Hundred Days and made jobs with the CCC, TVA, and WPA so families could eat. The Wagner Act helped unions and Social Security gave pensions.',
        tier_l2:
          'Restoring banks and creating relief jobs ended immediate panic in 1933: the Emergency Banking Act and Fireside Chats drew $1 billion back into banks, while the CCC and WPA put millions to work. Meanwhile, the 1935 Wagner Act and Social Security Act created lasting union bargaining rights and America’s first national pension system.',
        tier_l4:
          '<p>Restoring confidence in banks and launching immediate relief jobs saved the United States from complete collapse in 1933. Under the Emergency Banking Act and his calm radio Fireside Chats, Roosevelt halted panic runs and coaxed one billion dollars back into sound banks within days. Immediately afterwards, Alphabet Agencies broke sharply with Hoover’s inaction: FERA saved local soup kitchens, the CCC employed nearly three million young men, the TVA electrified seven poor southern states, and the WPA eventually put eight million Americans back to work building infrastructure.</p><p>By contrast, the Second New Deal’s 1935 reforms reshaped American society for generations after the Depression ended. The Wagner Act gave industrial workers federal protection to organise trade unions and negotiate higher wages, sparking surging union membership across steel and car plants. Simultaneously, Frances Perkins’s Social Security Act built America’s first national framework for retirement pensions, unemployment insurance, and disability aid, permanently ending pure laissez-faire neglect.</p><p>Overall, while banking rescue and Alphabet jobs were indispensable first aid that prevented social breakdown in 1933, passing the Wagner Act and Social Security Act proved the more enduring achievement. Emergency relief agencies ended once the Second World War arrived, whereas Social Security and legal union rights permanently redefined what every American citizen could expect from federal government—even if farm and domestic exclusions took decades longer to repair.</p>',
      },
    },
    four_corners: {
      prompt: 'Which part of FDR’s New Deal made the biggest breakthrough for ordinary Americans?',
      corners: [
        { label: 'Banks & Fireside Chats', summary: 'Ended financial panic and brought $1bn back into banks.' },
        { label: 'CCC & WPA Jobs', summary: 'Employed 11 million+ youths, builders, and artists.' },
        { label: 'TVA Valley Power', summary: '21 dams tamed floods and wired seven poor southern states.' },
        { label: 'Social Security & Wagner', summary: 'Created America’s first national pensions and union rights.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 7 (KT 2.3): Effectiveness & Opposition to the New Deal (1933–1939)
  // ==========================================================================
  {
    id: 'aqa_america_opportunity_l07',
    num: '07',
    ktNum: 2,
    prefix: 'KT 2.3',
    thematic_strand: 'Social Limits, Political Opposition & Constitutional Conflict',
    title: 'KT 2.3: Effectiveness & Opposition to the New Deal (1933–1939)',
    enquiry: 'Who benefited most from the New Deal, and why did it face fierce opposition by 1937?',
    datesBadge: '1933–1939',
    topicLabel: 'Part 2 (KT2): Bust — Americans’ Experiences of the Depression and New Deal, 1929–1945',
    specification_anchor:
      '2.3 Effectiveness and opposition to the New Deal: effectiveness of the New Deal for industrial workers, women, African Americans, and Indigenous Americans; critics and opposition: Huey Long (‘Share Our Wealth’), Father Coughlin, Republicans, business leaders, and the Supreme Court.',
    learning_objective:
      'Evaluate how effectively the New Deal helped industrial workers, women, African Americans, and Indigenous Americans, and explain why critics from left, right, and the Supreme Court attacked Roosevelt.',
    banner_image: '/images/aqa_america_opportunity/l07_banner_migrant_mother_1936.jpg',
    banner_caption:
      'Dorothea Lange’s 1936 photograph "Migrant Mother" showing Florence Owens Thompson with her children in Nipomo, California, exposing the limits of early farm recovery (FSA/LOC, Public Domain).',
    cameo_image: '/images/aqa_america_opportunity/l07_cameo_flint_sit_down_strike.jpg',
    cameo_caption:
      'Car workers guarding an occupied General Motors window during the 1937 Flint sit-down strike, testing the Wagner Act’s new union protections (Public Domain).',
    bridges: ['Workers & Migrants', 'Women & Black Gains', 'Indigenous Reforms', 'Left & Right Critics', 'Supreme Court'],
    stages: [
      {
        stage: 1,
        date: '1935–1939',
        title: 'Industrial Workers, Union Gains & Ongoing Hardship',
        tag: '🏭 FACTORY FLOOR STRUGGLES',
        actor: 'John L. Lewis, Car Workers, Migrant Families & Police Strikebreakers',
        trigger: 'The Wagner Act tripled union membership, though violent clashes and the 1937 "Roosevelt Recession" persisted.',
        desc: 'industrial workers • Wagner Act • unions • Roosevelt Recession',
        connective:
          'Gave organised factory workers stronger bargaining power, even as millions stayed jobless until wartime.',
        question: 'How effective was the New Deal for industrial workers and displaced families?',
        level_4:
          'The Wagner Act helped union membership triple to nine million and enabled victories like the 1937 General Motors strike, yet employers still resisted violently—killing ten strikers in Chicago—and unemployment climbed back to 10.5 million in 1937.',
        image: '/images/aqa_america_opportunity/l07_ex_okie_migrants_highway.jpg',
        image_alt: 'Archival FSA photograph by Dorothea Lange showing a stranded Missouri migrant father, mother, and children beside a broken-down car on a California road',
        caption: 'Migrant family from Missouri stranded on a California road in 1937, photographed by Dorothea Lange ("Broke, baby sick, and car trouble!") (FSA/LOC, Public Domain).',
        vss_stat: '9m Union Members • 1937 GM Victory',
        vss_html:
          '<strong>Industrial workers</strong> tripled union ranks under the Wagner Act, yet violent strikes and the 1937 downturn showed New Deal limits.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> For <strong>industrial workers</strong>, the New Deal delivered historic union power alongside stubborn insecurity. Backed by the 1935 Wagner Act, John L. Lewis built the "Congress of Industrial Organizations" (CIO) across steel, rubber, and car plants. Total union membership tripled to nine million by 1939. In 1937, General Motors workers staged a forty-four-day sit-down strike in Flint, winning recognition and higher pay.',
          '<span class="para-ref">[1.2]</span> Yet victory remained bitter and incomplete. Armed company guards still broke picket lines, notably during Chicago’s 1937 Memorial Day Massacre where police shot ten unarmed steel strikers dead. Worse, FDR trimmed relief spending in 1937 to balance the budget. The resulting "Roosevelt Recession" left nearly ten million workers still jobless when European war erupted in 1939.',
        ],
      },
      {
        stage: 2,
        date: '1933–1940',
        title: 'Mixed Results for Women & African Americans',
        tag: '⚖️ UNEQUAL SAFETY NETS',
        actor: 'Frances Perkins, Eleanor Roosevelt, Mary McLeod Bethune & Black Workers',
        trigger: 'Female and Black advisers entered Washington, yet New Deal agencies tolerated lower wages and southern segregation.',
        desc: 'women • African Americans • Mary McLeod Bethune • Frances Perkins',
        connective:
          'Opened important federal jobs and political influence while failing to dismantle racial discrimination or gender pay gaps.',
        question: 'Why did the New Deal bring only limited progress for women and African Americans?',
        level_4:
          'Women gained Cabinet leadership under Frances Perkins and WPA training, while Mary McLeod Bethune helped Black youths win NYA grants; however, NRA codes allowed lower female pay and Social Security excluded most Black farm and domestic workers.',
        image: '/images/aqa_america_opportunity/l07_b1_nya_black_youths.jpg',
        image_alt: 'Gordon Parks 1943 photograph of a young Black female welding student wearing goggles in a National Youth Administration class at Bethune-Cookman College',
        caption: 'A welding student trained by the National Youth Administration at Bethune-Cookman College, guided by Mary McLeod Bethune (FSA/OWI, Public Domain).',
        vss_stat: 'Black Cabinet • Excluded Farm/Maid Pay',
        vss_html:
          '<strong>Women</strong> and <strong>African Americans</strong> gained historic federal advocates and WPA aid, yet faced pay discrimination and southern segregation.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> For <strong>women</strong>, the New Deal brought symbolic breakthroughs alongside traditional prejudice. Labour Minister Frances Perkins and First Lady Eleanor Roosevelt fought tirelessly for equal working rules. WPA sewing, teaching, and nursing schemes also hired hundreds of thousands of women. Yet NRA industrial codes still set lower wages for female workers, while councils barred married women to favour male breadwinners.',
          '<span class="para-ref">[2.2]</span> For <strong>African Americans</strong>, the picture was similarly divided. Educator Mary McLeod Bethune led Roosevelt’s informal "Black Cabinet", winning WPA literacy projects and NYA training for over a million Black workers. Most northern Black voters switched to Democratic loyalty. Still, needing southern Democratic votes in Congress, FDR refused an anti-lynching law and left farmhands and maids out of Social Security.',
        ],
      },
      {
        stage: 3,
        date: '1934–1940',
        title: 'Indigenous Americans & the Indian New Deal',
        tag: '🪶 TRIBAL SELF-GOVERNMENT',
        actor: 'John Collier, Zitkala-Ša & Indigenous Tribal Councils',
        trigger: 'Ending forced land allotment allowed tribes to rebuild self-rule and protect remaining reservations.',
        desc: 'Indigenous Americans • "Indian Reorganization Act" • John Collier',
        connective:
          'Stopped sixty years of reservation land losses while still leaving widespread poverty and federal oversight.',
        question: 'How did the 1934 "Indian Reorganization Act" change life for Indigenous Americans?',
        level_4:
          'Led by John Collier, the 1934 "Indian Reorganization Act" ended the destructive Dawes land sell-offs, recognised tribal self-government and religious freedom, and brought seventy-five thousand Indigenous CCC jobs, though severe poverty and forced assimilation scars persisted.',
        image: '/images/aqa_america_opportunity/l07_b3_indigenous_new_deal.jpg',
        image_alt: 'July 1940 cover of the federal Office of Indian Affairs journal Indians at Work depicting a Pueblo silversmith crafting jewellery',
        caption: 'Cover of the federal "Indians at Work" magazine (1940), reflecting New Deal support for Indigenous crafts, land preservation, and tribal self-rule (Public Domain).',
        vss_stat: 'Land Loss Halted • 75,000 CCC Jobs',
        vss_html:
          'Commissioner John Collier’s reforms halted reservation sell-offs for <strong>Indigenous Americans</strong> and funded tribal councils, though poverty remained deep.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> <strong>Indigenous Americans</strong> experienced an important reversal of decades of destructive assimilation policy. Roosevelt’s Indian Affairs Commissioner John Collier backed activists like Dakota writer Zitkala-Ša. He closed distant boarding schools in favour of reservation day schools. Special Indigenous CCC crews also gave seventy-five thousand workers forestry and soil-conservation wages.',
          '<span class="para-ref">[3.2]</span> Collier’s centrepiece 1934 law, the "Indian Reorganization Act", abolished the 1887 Dawes system that had stripped ninety million tribal acres. It returned unclaimed lands to collective ownership, funded loans, and backed tribal constitutions and sacred ceremonies. Even so, over seventy tribes rejected federal rules from Washington, and reservations remained America’s poorest areas.',
        ],
      },
      {
        stage: 4,
        date: '1934–1936',
        title: 'Critics from Left & Right: Long, Coughlin & Business Leaders',
        tag: '🎙️ FIERCE POLITICAL OPPOSITION',
        actor: 'Huey Long, Father Charles Coughlin, Republicans & the Liberty League',
        trigger: 'Left-wing populists claimed the New Deal did too little for the poor, while conservatives called it creeping socialism.',
        desc: 'Huey Long • Share Our Wealth • Father Coughlin • Republicans • business leaders',
        connective:
          'Squeezed Roosevelt from opposite political wings and forced him to design bolder Second New Deal reforms.',
        question: 'Why did Huey Long, Father Coughlin, and business leaders oppose FDR?',
        level_4:
          'Louisiana’s Huey Long argued FDR was too timid and pitched "Share Our Wealth" to cap fortunes and fund poor families, while radio priest Father Coughlin urged money nationalisation; conversely, Republicans and business leaders accused FDR of socialism.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive Political Spectrum',
          title: 'Critics of the New Deal: Left-Wing Populists vs Right-Wing Conservatives',
          default_index: 0,
          caption: 'Compare the four loudest movements challenging Roosevelt’s New Deal between 1934 and 1936.',
          so_what: 'Left-wing pressure pushed FDR toward the Second New Deal in 1935, while right-wing opposition failed to halt his 1936 re-election landslide.',
          steps: [
            {
              tab_label: '1. Huey Long (Left)',
              date: 'Share Our Wealth',
              badge: '4.5m Supporters',
              color: '#dc2626',
              title: 'Senator Huey Long of Louisiana',
              prose: 'Calling FDR too cautious, Long proposed taxing millionaires heavily to guarantee every family a $2,500 yearly income, car, radio, and college place until his 1935 assassination.',
            },
            {
              tab_label: '2. Coughlin (Left)',
              date: 'Radio Priest',
              badge: '30m Listeners',
              color: '#b45309',
              title: 'Father Charles Coughlin',
              prose: 'Originally an FDR supporter, Michigan priest Coughlin accused Roosevelt of bowing to bankers, demanding bank nationalisation before drifting into ugly anti-Semitism.',
            },
            {
              tab_label: '3. Business (Right)',
              date: 'Liberty League',
              badge: 'Corporate Cash',
              color: '#0284c7',
              title: 'Conservative Business Leaders',
              prose: 'Wealthy industrialists formed the American Liberty League in 1934, condemning high taxes, union laws, and the TVA as anti-business socialism.',
            },
            {
              tab_label: '4. Republicans',
              date: '1936 Election',
              badge: 'Balanced Budgets',
              color: '#4f46e5',
              title: 'The Republican Party',
              prose: 'Republicans attacked deficit spending, WPA waste, and presidential power as unconstitutional interference in free enterprise and individual self-reliance.',
            },
          ],
        },
        vss_stat: '4.5m Share Our Wealth • Liberty League',
        vss_html:
          '<strong>Huey Long</strong>’s <strong>Share Our Wealth</strong> and <strong>Father Coughlin</strong> attacked FDR for doing too little, while <strong>Republicans</strong> and <strong>business leaders</strong> cried socialism.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Roosevelt faced blistering opposition from the left for failing to end inequality. Dynamic Louisiana Senator <strong>Huey Long</strong> launched <strong>Share Our Wealth</strong> in 1934, rallying over four million followers behind a radical tax plan. He proposed capping fortunes above five million dollars to fund a home, car, radio, and income for every poor family. Meanwhile, Detroit radio priest <strong>Father Coughlin</strong> attacked Roosevelt before thirty million listeners as soft on bankers.',
          '<span class="para-ref">[4.2]</span> From the opposite flank, <strong>Republicans</strong> and wealthy <strong>business leaders</strong> hated the New Deal as wasteful socialism. Giant firms like DuPont and General Motors financed the American Liberty League, attacking the TVA, union laws, and rising national debt. Yet ordinary voters backed FDR overwhelmingly in 1936, handing him forty-six of forty-eight states.',
        ],
      },
      {
        stage: 5,
        date: '1935–1937',
        title: 'The Supreme Court Showdown',
        tag: '🏛️ NINE OLD MEN',
        actor: 'Conservative Supreme Court Justices & Franklin D. Roosevelt',
        trigger: 'Judges struck down the NRA and AAA as unconstitutional, provoking FDR’s backfired "court-packing" plan.',
        desc: 'Supreme Court • NRA • AAA • court-packing',
        connective:
          'Capped the expansion of New Deal agencies after Congress defeated FDR’s attempt to add extra judges.',
        question: 'Why did the Supreme Court clash with FDR between 1935 and 1937?',
        level_4:
          'Conservative Supreme Court justices struck down eleven New Deal laws—including the NRA and AAA—for exceeding federal power; FDR’s 1937 bill to pack the Court with six loyal judges failed in Congress, though justices later upheld Social Security.',
        image: '/images/aqa_america_opportunity/l07_b5_supreme_court_1937.jpg',
        image_alt: 'Archival 1937 Washington photograph showing the marble columns and bench inside the United States Supreme Court chamber',
        caption: 'Inside the US Supreme Court chamber in 1937, where conservative justices struck down the NRA and AAA before resisting FDR’s plan to enlarge the bench (LOC, Public Domain).',
        vss_stat: '11 Laws Struck Down • 1937 Court Battle',
        vss_html:
          'The conservative <strong>Supreme Court</strong> annulled the NRA and AAA, sparking FDR’s damaging 1937 clash over judicial power.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Roosevelt’s toughest opponent was not Congress, but the nine elderly judges of the US <strong>Supreme Court</strong>. Conservative Republicans appointed before 1933 dominated the bench and struck down eleven New Deal measures between 1935 and 1936. In 1935 they killed the NRA for seizing state trade powers, and in 1936 annulled the AAA farm tax.',
          '<span class="para-ref">[5.2]</span> Furious after his 1936 election landslide, Roosevelt tried to outmanoeuvre the "Nine Old Men" in February 1937. He asked Congress to add up to six extra, younger justices to his side. Both Republicans and moderate Democrats rejected this "court-packing" plan as a threat to constitutional checks. Judges then spared Social Security, though the clash split FDR’s Congress support.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'A Flint Sit-Down Striker Describes Occupying the Car Plant (1937)',
        type: 'text',
        quote:
          'We locked the factory doors on New Year’s Eve so management could not bring in strike-breakers. Our wives passed hot soup through the high windows while the National Guard kept peace outside, and after forty-four days General Motors finally signed with our union.',
        provenance: 'Adapted from a United Auto Workers striker’s oral testimony on the Flint Fisher Body sit-down strike, Michigan, 1937.',
        question_badge: 'Worker Experience',
        question: 'How does Source A illustrate the changing balance of power for industrial workers during the New Deal?',
        model_answer:
          'Source A shows car workers using bold sit-down tactics backed by community solidarity and non-hostile state officials to force giant General Motors into union recognition under the Wagner Act.',
        context:
          'Governor Frank Murphy refused to order troops to shoot the unarmed Flint strikers, helping secure a landmark CIO contract in February 1937.',
        discussion_prompt:
          'Why was Governor Murphy’s refusal to send strike-breaking troops so different from how 1920s or 1932 strikes had ended?',
      },
      {
        letter: 'B',
        title: 'Sharecropper Family in Crittenden County, Arkansas (1936)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l07_src_b_sharecroppers_1936.jpg',
        image_alt: 'Arthur Rothstein 1936 FSA photograph of an African American sharecropper mother and young children inside a bare timber cabin in Arkansas',
        caption: 'An African American sharecropper mother and children in Arkansas (1936), among thousands left unprotected by AAA evictions and Social Security exclusions (FSA/LOC, Public Domain).',
        provenance: 'Documentary photograph by Resettlement Administration photographer Arthur Rothstein, Arkansas, 1936.',
        question_badge: 'Limits of Recovery',
        question: 'How does Source B qualify claims that the New Deal cured rural poverty for all Americans?',
        model_answer:
          'Source B depicts severe deprivation inside a rural sharecropper cabin in 1936, proving that AAA crop cuts and farm-labourer exclusions from Social Security left many southern Black families in deep poverty.',
        context:
          'When southern landlords took AAA payments to reduce cotton acreage, thousands of tenant farmers and sharecroppers were turned out of cabins like this.',
        discussion_prompt:
          'Why did President Roosevelt avoid challenging Jim Crow exclusions even when photographers like Rothstein documented this poverty?',
      },
      {
        letter: 'C',
        title: 'American Liberty League Pamphlet Attacking the New Deal (1935)',
        type: 'text',
        quote:
          'Bureaucrats in Washington now tell the farmer how much cotton to plough, tell the shopkeeper what wages he must pay, and tax honest business profits to bribe voters with relief schemes. Free enterprise cannot survive under such unchecked presidential rule.',
        provenance: 'Adapted from conservative business arguments distributed by the American Liberty League, 1935.',
        question_badge: 'Author’s Purpose',
        question: 'Why did the business leaders behind Source C oppose the New Deal so fiercely?',
        model_answer:
          'Wealthy industrialists resented federal wage rules, pro-union legislation, and higher taxes on business profits, framing government regulation as a threat to free enterprise and personal liberty.',
        context:
          'Founded in 1934 by Republican politicians and DuPont executives, the Liberty League spent huge sums backing FDR’s opponents—yet failed to stop his 1936 landslide.',
        discussion_prompt:
          'Why did millions of ordinary voters ignore warning pamphlets like Source C in the 1936 presidential election?',
      },
      {
        letter: 'D',
        title: 'Senator Huey Long Speaking on National Radio (1935)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l07_src_d_huey_long_speaking.jpg',
        image_alt: 'Louisiana Senator Huey Long gesturing passionately at an NBC microphone while delivering a radio speech in 1935',
        caption: 'Louisiana Senator Huey Long broadcasting his Share Our Wealth message in 1935, warning that FDR had left big wealth intact (Public Domain).',
        provenance: 'Press photograph of Senator Huey P. Long broadcasting over national radio networks, 1935.',
        question_badge: 'Political Threat',
        question: 'Why did a populist critic like Huey Long in Source D worry Franklin D. Roosevelt more than conservative critics?',
        model_answer:
          'Long appealed directly to impoverished working-class voters across the country with bold promises of capped wealth and family incomes, threatening to split Roosevelt’s democratic base in 1936.',
        context:
          'Before Long’s assassination in September 1935, over twenty-seven thousand local Share Our Wealth clubs had sprung up nationwide.',
        discussion_prompt:
          'How can we see Huey Long’s pressure reflected inside the tax and pension policies of Roosevelt’s 1935 Second New Deal?',
      },
      {
        letter: 'E',
        title: 'Mary McLeod Bethune Reflects on the Black Cabinet (1938)',
        type: 'text',
        quote:
          'For the first time in our nation’s memory, doors to federal agencies opened to Black youth seeking skills and teachers seeking classrooms. We have far to march before segregation falls, yet our children stand inside the federal house where none stood before.',
        provenance: 'Adapted from an address by National Youth Administration director Mary McLeod Bethune in Washington DC, 1938.',
        question_badge: 'Balanced Judgement',
        question: 'According to Source E, why did many African Americans back FDR despite Jim Crow continuing?',
        model_answer:
          'Source E explains that although segregation remained unbroken, New Deal training and relief agencies brought historic practical help and a first voice inside federal departments under advisers like Bethune.',
        context:
          'In 1936, around seventy-five per cent of northern Black voters backed the Democratic Party, reversing loyalty held toward Lincoln’s Republican Party since the 1860s.',
        discussion_prompt:
          'Does Source E agree with or contradict the harsh reality captured in Source B?',
      },
    ],
    vocab: [
      { term: 'Industrial workers', definition: 'Manual employees in mass-production factories whose trade union numbers tripled to nine million under the Wagner Act.' },
      { term: 'Sit-down strike', definition: 'A tactic used effectively in Flint in 1937 where strikers stayed inside a factory to stop strike-breakers replacing them.' },
      { term: 'Black Cabinet', definition: 'Informal group of African American advisers led by Mary McLeod Bethune pushing New Deal bodies to aid Black families.' },
      { term: 'Indigenous Americans', definition: 'Native American peoples whose reservation land loss was halted by John Collier’s 1934 "Indian Reorganization Act".' },
      { term: 'Huey Long', definition: 'Flamboyant Louisiana Senator who challenged FDR from the left with his populist Share Our Wealth plan until 1935.' },
      { term: 'Share Our Wealth', definition: 'Huey Long’s 1934 scheme proposing steep wealth taxes to fund a home, car, and basic income for every family.' },
      { term: 'Father Coughlin', definition: 'Michigan radio priest reaching thirty million listeners who accused FDR of protecting Wall Street bankers.' },
      { term: 'Supreme Court', definition: 'America’s highest court, which struck down eleven New Deal laws including the NRA and AAA in 1935–1936.' },
    ],
    vocab_cloze_text:
      'Under the Wagner Act, [Industrial workers] launched tactics like the Flint [Sit-down strike] to win union recognition. Inside Washington, Mary McLeod Bethune’s [Black Cabinet] pressed for relief, while John Collier protected [Indigenous Americans] from land loss. Meanwhile, [Huey Long] pushed [Share Our Wealth], [Father Coughlin] thundered on radio, and the conservative [Supreme Court] killed eleven New Deal laws.',
    do_now: [
      { stage: 1, question: 'What did FDR’s March 1933 Emergency Banking Act do to stop financial panic?', answer: 'Closed banks for 4 days and reopened sound ones', explanation: 'Government inspection restored depositor trust and brought $1 billion back.' },
      { stage: 1, question: 'Why were FDR’s evening radio addresses called "Fireside Chats"?', answer: 'Warm, plain-English talks reaching 60m homes', explanation: 'They made families feel the President spoke directly to them.' },
      { stage: 2, question: 'How did the Civilian Conservation Corps (CCC) aid young men and parents?', answer: 'Forest work camps sending $25 a month home', explanation: 'Nearly three million young men planted trees and fought soil erosion.' },
      { stage: 2, question: 'Which Alphabet Agency built twenty-one dams across seven impoverished southern states?', answer: 'The Tennessee Valley Authority (TVA)', explanation: 'TVA dams controlled floods and brought cheap electricity.' },
      { stage: 3, question: 'How did the Agricultural Adjustment Administration (AAA) try to raise crop prices?', answer: 'Paid farmers to cut crop surpluses', explanation: 'Slashing supply doubled farm incomes, though some tenants were evicted.' },
      { stage: 3, question: 'Name the agency that employed eight million builders, teachers, and artists from 1935.', answer: 'Works Progress Administration (WPA)', explanation: 'Harry Hopkins’s WPA was the giant public-works engine of the Second New Deal.' },
      { stage: 4, question: 'Which 1935 law protected workers’ rights to join trade unions?', answer: 'The Wagner Act', explanation: 'It banned company intimidation and backed collective bargaining.' },
      { stage: 4, question: 'Who was the female Minister of Labour who championed the 1935 Social Security Act?', answer: 'Frances Perkins', explanation: 'She was the first woman in a US presidential Cabinet.' },
      { stage: 5, question: 'Who ran for President against FDR in 1932 and lost forty-two states?', answer: 'Herbert Hoover', explanation: 'Voters rejected rugged individualism after years of breadlines and the Bonus Army eviction.' },
      { stage: 5, question: 'What catastrophic climate event devastated Oklahoma and Kansas farms in the 1930s?', answer: 'The Dust Bowl', explanation: 'Drought and stripped topsoil sent 2.5 million displaced migrants west.' },
    ],
    quiz: [
      { stage: 1, q: 'Roughly how high did American trade union membership climb by 1939 following the Wagner Act?', options: ['Two million', 'Nine million', 'Thirty million', 'Five hundred thousand'], a: 'Nine million', explanation: 'Union membership roughly tripled across mass-production factories.' },
      { stage: 1, q: 'How long did General Motors workers stage their 1937 sit-down strike in Flint?', options: ['Forty-four-day sit-down strike winning recognition', 'Two-hour walkout before police stopped it', 'Congress bought General Motors', 'Strikers left after one day'], a: 'Forty-four-day sit-down strike winning recognition', explanation: 'Occupying the plant stopped scabs from entering until GM recognised the union.' },
      { stage: 1, q: 'What happened during the 1937 "Roosevelt Recession"?', options: ['FDR trimmed relief spending, leaving ten million jobless', 'All American banks closed permanently', 'Farm prices reached record highs', 'Prohibition was brought back'], a: 'FDR trimmed relief spending, leaving ten million jobless', explanation: 'Premature budget cuts exposed how fragile economic recovery still remained.' },
      { stage: 1, q: 'What tragedy in Chicago during 1937 proved industrial conflict remained violent?', options: ['Police shot dead ten unarmed steel strikers in the Memorial Day Massacre', 'A skyscraper collapsed during WPA repairs', 'Al Capone returned to lead bootleggers', 'Hoovervilles burned across Illinois'], a: 'Police shot dead ten unarmed steel strikers in the Memorial Day Massacre', explanation: 'Smaller steel firms still resisted union recognition fiercely.' },
      { stage: 2, q: 'Who led Roosevelt’s informal "Black Cabinet" to press for Black access to New Deal relief?', options: ['Mary McLeod Bethune', 'Frances Perkins', 'Rosa Parks', 'Dorothea Lange'], a: 'Mary McLeod Bethune', explanation: 'She directed Black affairs inside the National Youth Administration.' },
      { stage: 2, q: 'Why did New Deal reforms leave most Black southern workers outside Social Security?', options: ['Farmhands and maids were left out', 'Black citizens refused to fill out pension forms', 'Only factory owners received pensions', 'Social Security applied solely to New York'], a: 'Farmhands and maids were left out', explanation: 'Southern Democrats forced exclusions that left millions of Black workers uncovered.' },
      { stage: 2, q: 'How did NRA factory codes treat many female workers?', options: ['Often permitted lower minimum wages for women than men doing similar work', 'Guaranteed equal executive pay across every firm', 'Banned men from all sewing workshops', 'Required every factory to hire 70% women'], a: 'Often permitted lower minimum wages for women than men doing similar work', explanation: 'Prevailing assumptions still treated men as primary breadwinners.' },
      { stage: 2, q: 'How did most northern Black voters react politically to New Deal relief in 1936?', options: ['Switched to Democratic loyalty', 'Refused to vote in federal elections', 'Joined the Liberty League', 'Backed Herbert Hoover’s return'], a: 'Switched to Democratic loyalty', explanation: 'Despite racial limits, relief jobs and Bethune’s advocacy forged lasting Democratic ties.' },
      { stage: 3, q: 'Who served as FDR’s reforming Commissioner of Indian Affairs from 1933?', options: ['John Collier', 'Harry Hopkins', 'Andrew Mellon', 'Douglas MacArthur'], a: 'John Collier', explanation: 'Collier championed cultural preservation and tribal self-rule.' },
      { stage: 3, q: 'What crucial change did the 1934 "Indian Reorganization Act" bring to Indigenous tribes?', options: ['Abolished the Dawes system and backed tribal constitutions', 'Gave every family a free Ford car in Detroit', 'Moved all tribes into urban skyscrapers', 'Banned reservation schools permanently'], a: 'Abolished the Dawes system and backed tribal constitutions', explanation: 'The Act stopped sixty years of steady reservation land losses.' },
      { stage: 3, q: 'Roughly how many Indigenous Americans gained paid conservation jobs through special New Deal CCC projects?', options: ['Seventy-five thousand', 'Five hundred', 'Ten million', 'None until 1945'], a: 'Seventy-five thousand', explanation: 'Indigenous CCC camps paid vital wages on reservation infrastructure.' },
      { stage: 3, q: 'Why did some tribes still criticise the 1934 "Indian Reorganization Act"?', options: ['Over seventy tribes rejected federal rules and poverty remained', 'It abolished tribal crafts completely', 'It doubled income taxes on reservations', 'It restored General Custer’s army forts'], a: 'Over seventy tribes rejected federal rules and poverty remained', explanation: 'Reservations remained America’s poorest communities despite land protections.' },
      { stage: 4, q: 'What did Senator Huey Long’s "Share Our Wealth" movement propose?', options: ['Tax fortunes above five million to fund every family', 'Cutting corporate taxes to zero', 'Returning to laissez-faire economics', 'Privatising the Tennessee Valley dams'], a: 'Tax fortunes above five million to fund every family', explanation: 'Long’s left-wing populism drew four million followers until his 1935 murder.' },
      { stage: 4, q: 'How did Father Charles Coughlin reach roughly thirty million Americans each week?', options: ['As a Detroit radio priest attacking bankers', 'By publishing Hollywood comic strips', 'Inside Supreme Court rulings', 'As head of the WPA'], a: 'As a Detroit radio priest attacking bankers', explanation: 'Coughlin accused Roosevelt on radio of being too soft on Wall Street banks.' },
      { stage: 4, q: 'Why did wealthy business leaders fund the American Liberty League in 1934?', options: ['Attacked the TVA, union laws, and national debt as socialism', 'To help Huey Long pass wealth taxes', 'To fund CCC tree planting', 'To increase Social Security pensions'], a: 'Attacked the TVA, union laws, and national debt as socialism', explanation: 'Wealthy owners feared regulation weakened free enterprise and corporate profit.' },
      { stage: 4, q: 'How convincingly did Roosevelt defeat opposition in the 1936 presidential election?', options: ['Won forty-six of forty-eight states', 'Won by just twelve thousand votes', 'Lost half of the northern industrial states', 'Resigned before November'], a: 'Won forty-six of forty-eight states', explanation: 'Working-class, farm, and minority voters handed FDR an overwhelming mandate.' },
      { stage: 5, q: 'Which two major First New Deal agencies were struck down by the Supreme Court in 1935–1936?', options: ['The NRA and the AAA', 'The Social Security Act and FBI', 'The Ford Motor Company and Sears', 'Congress and the US Army'], a: 'The NRA and the AAA', explanation: 'Conservative justices ruled both breached constitutional limits on federal commerce and taxing powers.' },
      { stage: 5, q: 'How did FDR try to overcome Supreme Court opposition in February 1937?', options: ['Proposed adding up to six extra, younger justices to outvote conservative judges', 'Abolished the Supreme Court building', 'Arrested the nine justices under the Volstead Act', 'Handed judicial power to the WPA'], a: 'Proposed adding up to six extra, younger justices to outvote conservative judges', explanation: 'Critics condemned the "court-packing" bill as tampering with constitutional independence.' },
      { stage: 5, q: 'What happened to FDR’s 1937 "court-packing" bill in Congress?', options: ['Rejected by Congress after both Republicans and Democrats opposed meddling with the Court', 'Passed unanimously within three days', 'Signed by Herbert Hoover', 'Turned into the 22nd Amendment'], a: 'Rejected by Congress after both Republicans and Democrats opposed meddling with the Court', explanation: 'The misstep damaged FDR’s political authority for the rest of his second term.' },
      { stage: 5, q: 'What major reform did Supreme Court judges uphold anyway after the 1937 clash?', options: ['Judges spared Social Security', 'Judges closed the CCC immediately', 'Judges resigned to join the WPA', 'Every Alphabet Agency ended'], a: 'Judges spared Social Security', explanation: 'Preserving core Second New Deal reforms secured pensions even after FDR’s defeat.' },
    ],
    exam_practice: {
      interpretations: {
        interp_a: {
          author: 'A Republican Critic Speaking in Congress (1936)',
          provenance: 'Adapted from a 1936 Congressional debate by a conservative midwestern Republican criticizing Roosevelt’s spending.',
          text: 'The New Deal has piled billions onto our national debt while stifling private businesses under reckless taxes and bureaucracy. Instead of allowing enterprise to recover naturally, Washington wastes taxpayers’ dollars on leaf-raking schemes and strips the states of their rightful constitutional freedom.',
        },
        interp_b: {
          author: 'Modern Social Historian (2019)',
          provenance: 'Adapted from a 2019 academic study evaluating the social legacy of the New Deal using labour, census, and oral history archives.',
          text: 'Although the New Deal never eliminated unemployment before 1939 and tolerated racial exclusions, it rescued American democracy during its darkest hour. By empowering unions, feeding desperate households, conserving rural land, and establishing Social Security, Roosevelt gave marginalised millions renewed hope and federal protection.',
        },
      },
      q1: {
        question: 'How does Interpretation B differ from Interpretation A about the effectiveness of the New Deal? Explain your answer based on what it says in Interpretations A and B. [4 marks]',
        tier_l1:
          'Interpretation A says the New Deal wasted money and hurt business. Interpretation B says it saved democracy and gave millions hope and Social Security.',
        tier_l2:
          'Interpretation A attacks the New Deal for wasting taxes on "leaf-raking schemes", hurting private business, and violating states’ constitutional freedom. By contrast, Interpretation B credits it with rescuing democracy, empowering unions, feeding households, and creating Social Security despite leaving unemployment and racial gaps unresolved.',
        tier_l4:
          '<p>Interpretation A portrays the New Deal as wasteful and harmful, claiming it piled up debt, hurt "private businesses under reckless taxes", squandered money on "leaf-raking schemes", and attacked states’ constitutional freedom. Conversely, Interpretation B views the New Deal far more positively overall. Even while admitting it "never eliminated unemployment before 1939 and tolerated racial exclusions", Interpretation B concludes that Roosevelt "rescued American democracy" by empowering unions, feeding families, and building Social Security.</p>',
      },
      q2: {
        question: 'Why might the authors of Interpretations A and B have a different interpretation about the effectiveness of the New Deal? Explain your answer using Interpretations A and B and your contextual knowledge. [4 marks]',
        tier_l1:
          'Interpretation A is from a Republican politician in 1936 attacking FDR before the election. Interpretation B is from a historian in 2019 looking back at the full record.',
        tier_l2:
          'Writing during the 1936 election year, the Republican Congressman in Interpretation A opposed big government and aimed to rally voters against Roosevelt’s spending. Conversely, the 2019 social historian wrote with full historical hindsight, weighing both economic gaps and long-term social achievements from archives.',
        tier_l4:
          '<p>The authors disagree because of their contrasting dates, political motives, and sources of evidence. Speaking in Congress in 1936 during a fiercely fought election year, the Republican critic in Interpretation A had a partisan incentive to condemn deficit spending and appeal to conservative voters and business leaders. By contrast, the modern social historian in Interpretation B wrote in 2019 with decades of hindsight, balancing census figures on ongoing unemployment against oral histories and Social Security’s lasting survival.</p>',
      },
      q3: {
        question: 'Which interpretation gives the more convincing opinion about the effectiveness of the New Deal? Explain your answer based on your contextual knowledge and what it says in Interpretations A and B. [8 marks]',
        tier_l1:
          'Interpretation B is more convincing because the New Deal employed millions through the CCC and WPA, helped unions through the Wagner Act, and created pensions, even though ten million remained jobless in 1937.',
        tier_l2:
          'Interpretation A identifies real flaws—the Supreme Court did strike down eleven New Deal laws including the NRA and AAA, and unemployment rebounded past ten million in the 1937 Roosevelt Recession. However, Interpretation B is far more balanced and convincing because it weighs those racial and economic limits against vital successes: the Wagner Act tripled union membership, Social Security survived permanently, and the TVA and WPA rebuilt communities.',
        tier_l4:
          '<p>Interpretation A captures legitimate conservative complaints from the 1930s. National debt did rise sharply as federal agencies spent billions, and critics correctly noticed that the New Deal did not cure the Depression quickly—the 1937 Roosevelt Recession pushed unemployment back past ten million until war orders arrived. Moreover, the conservative Supreme Court agreed that early laws like the NRA and AAA overstepped federal constitutional powers. Yet dismissing WPA schools, hospitals, and dams simply as "leaf-raking" ignores lasting achievements.</p><p>Interpretation B offers the far more convincing assessment because it balances clear successes against honest shortcomings. On one hand, Roosevelt never ended racial segregation, refused anti-lynching laws, and excluded domestic and farm workers—especially African Americans—from 1935 Social Security pensions. On the other hand, the New Deal genuinely saved millions from starvation, tripled union ranks to nine million through the Wagner Act, protected Indigenous tribal lands via the 1934 "Indian Reorganization Act", and kept faith in peaceful democracy alive while dictatorships rose abroad. Interpretation B’s nuanced judgement fits the full evidence best.</p>',
      },
      q4: {
        question: 'Describe two ways in which the New Deal helped or failed African Americans and Indigenous Americans. [4 marks]',
        feature1_model:
          'For African Americans, Mary McLeod Bethune’s Black Cabinet secured WPA literacy and NYA training jobs for over a million Black workers, yet Social Security excluded domestic and agricultural jobs.',
        feature2_model:
          'For Indigenous Americans, John Collier’s 1934 "Indian Reorganization Act" ended forced reservation land sell-offs and created seventy-five thousand CCC jobs, though reservation poverty persisted.',
      },
      q5: {
        question: 'In what ways were the lives of different groups of Americans affected by opposition to and limits within the New Deal? Explain your answer. [8 marks]',
        tier_l1:
          'The Supreme Court stopped the NRA and AAA, leaving farmers without early help. Also African Americans missed out on Social Security pensions and southern CCC camps were segregated.',
        tier_l2:
          'Different groups felt New Deal limits and opposition unevenly. Sharecroppers suffered when the Supreme Court struck down the AAA and landowners kept subsidies; African Americans were barred from anti-lynching laws and 1935 pensions for farm and domestic work; while industrial strikers still faced violent clashes like Chicago’s 1937 Memorial Day Massacre despite the Wagner Act.',
        tier_l4:
          '<p>Because Roosevelt compromised with conservative Democrats and faced fierce judicial hurdles, New Deal benefits varied starkly between social groups. For industrial workers, the Wagner Act tripled union membership and powered victories such as the 1937 Flint sit-down strike; yet violent resistance by steel bosses in Chicago and budget cuts during the 1937 Roosevelt Recession kept nearly ten million jobless until war. Meanwhile, when the conservative Supreme Court struck down eleven laws including the NRA and AAA in 1935–1936, workers and commercial farmers lost early wage codes and subsidies until new laws replaced them.</p><p>Disadvantaged minorities experienced sharper boundaries still. While Frances Perkins and Mary McLeod Bethune won jobs for women and over a million Black citizens through WPA and NYA schemes, NRA codes frequently set lower female wages, CCC camps remained segregated, and southern lawmakers ensured that domestic servants and agricultural labourers were left outside the 1935 Social Security Act. Similarly, although John Collier’s 1934 reforms halted reservation land sell-offs for Indigenous Americans, federal rule-making still provoked anger from over seventy tribes and left deep rural poverty untouched.</p>',
      },
    },
    four_corners: {
      prompt: 'Who posed the sharpest challenge or limit to FDR’s New Deal?',
      corners: [
        { label: 'Huey Long (Left)', summary: '4.5m Share Our Wealth fans pushed FDR leftwards.' },
        { label: 'Liberty League (Right)', summary: 'Business elites and Republicans cried socialism.' },
        { label: 'The Supreme Court', summary: 'Annulled 11 laws and defeated FDR’s 1937 bill.' },
        { label: 'Racial & Gender Gaps', summary: 'Jim Crow, farm exclusions, and lower female pay persisted.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 8 (KT 2.4): 1930s Popular Culture & Impact of WWII (1930–1945)
  // ==========================================================================
  {
    id: 'aqa_america_opportunity_l08',
    num: '08',
    ktNum: 2,
    prefix: 'KT 2.4',
    thematic_strand: 'Cultural Escapism, Wartime Economy & Social Mobilisation',
    title: 'KT 2.4: 1930s Popular Culture & the Impact of the Second World War (1930–1945)',
    enquiry: 'Why did the Second World War end the Depression and reshape life for women and Black Americans?',
    datesBadge: '1930–1945',
    topicLabel: 'Part 2 (KT2): Bust — Americans’ Experiences of the Depression and New Deal, 1929–1945',
    specification_anchor:
      '2.4 Popular culture in the 1930s and the impact of the Second World War: popular culture and escapism in the 1930s: cinema, comics, jazz and swing music, and radio; impact of the Second World War: Lend-Lease, economic recovery, wartime production, and opportunities and tensions for women and African Americans (‘Double V’).',
    learning_objective:
      'Explain how cinema, comics, radio, and swing music offered 1930s escapism, analyse how Lend-Lease and wartime production produced full economic recovery, and evaluate wartime gains and tensions for women and African Americans.',
    banner_image: '/images/aqa_america_opportunity/l08_banner_rosie_riveter_1942.jpg',
    banner_caption:
      'J. Howard Miller’s 1942 Westinghouse factory poster "We Can Do It!", later celebrated as an emblem of female wartime industrial workers ("Rosie the Riveter") (NARA, Public Domain).',
    cameo_image: '/images/aqa_america_opportunity/l08_cameo_wpa_theatre_poster.jpg',
    cameo_caption:
      'Poster for the WPA Federal Theatre Project’s 1936 musical "Bassa Moona", highlighting New Deal support for Black actors and Depression-era arts (LOC, Public Domain).',
    bridges: ['Cinema & Comics', 'Radio & Swing', 'Lend-Lease Boom', 'Women War Work', 'Double V Struggle'],
    stages: [
      {
        stage: 1,
        date: '1930–1939',
        title: '1930s Popular Culture & Escapism: Cinema & Comics',
        tag: '🎬 SILVER SCREEN ESCAPE',
        actor: 'Hollywood Studios, Comic Creators Siegel & Shuster, and Movie Audiences',
        trigger: 'Cheap twenty-five-cent cinema tickets and ten-cent Superman comics offered colourful escape from Depression gloom.',
        desc: 'popular culture • escapism • cinema • comics',
        connective:
          'Lifted spirits across hard-hit towns while giving millions shared heroes, humour, and fantasy worlds.',
        question: 'Why did cinema and comics flourish as 1930s escapism during the Great Depression?',
        level_4:
          'Even at the height of hardship, eighty-five million Americans visited cinema halls weekly for twenty-five cents to forget worries in musicals, gangster tales, and Snow White, while comics introduced Depression-fighting heroes like Superman in 1938.',
        image: '/images/aqa_america_opportunity/l08_b1_1930s_swing_or_cinema.jpg',
        image_alt: 'Busy illuminated cinema marquee at night showing crowds entering the Rialto Theater in 1940 for a feature screening',
        caption: 'Glowing cinema marquee drawing evening crowds in 1940; affordable 25-cent double bills made movie theatres the heart of 1930s escapism (FSA/LOC, Public Domain).',
        vss_stat: '85m Weekly Cinema Visits • 1938 Superman',
        vss_html:
          'Despite mass hardship, 1930s <strong>popular culture</strong> thrived as <strong>cinema</strong> tickets and superhero <strong>comics</strong> offered cheap <strong>escapism</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Even in the bleakest Depression winters, 1930s <strong>popular culture</strong> boomed through affordable <strong>escapism</strong>. For twenty-five cents, roughly eighty-five million Americans packed glittering <strong>cinema</strong> halls weekly for two films, cartoons, and air-conditioned comfort. Hollywood fed hunger for bright fantasy through musicals, Disney’s colour feature <em>Snow White</em> (1937), and <em>The Wizard of Oz</em> (1939).',
          '<span class="para-ref">[1.2]</span> Alongside movies, ten-cent <strong>comics</strong> captured young imaginations across street newsstands. In 1938, two Jewish teenagers in Cleveland created <em>Superman</em> inside <em>Action Comics</em>. Early stories showed the hero fighting crooked landlords and corrupt bosses for ordinary families, followed swiftly by <em>Batman</em> and <em>Captain America</em>.',
        ],
      },
      {
        stage: 2,
        date: '1933–1940',
        title: 'Radio, Jazz & Swing Music Across America',
        tag: '🎷 BIG BAND SWING',
        actor: 'Benny Goodman, Count Basie, Ella Fitzgerald & Radio Families',
        trigger: 'Free evening radio comedy and infectious big-band swing music united households in small towns and cities.',
        desc: 'jazz • swing music • radio • popular culture',
        connective:
          'Created shared national entertainment free of charge while giving Black and white bandleaders unprecedented fame.',
        question: 'How did radio, jazz, and swing music shape everyday 1930s life?',
        level_4:
          'By 1939, over eighty per cent of families owned a radio for free soap operas, comedies, and FDR’s chats, while energetic jazz and swing music led by Duke Ellington, Count Basie, and Benny Goodman filled dancehalls nationwide.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive 1930s Cultural Life',
          title: 'Four Pillars of 1930s Escapism & Federal Arts',
          default_index: 0,
          caption: 'Explore how cheap media and WPA cultural projects kept hope alive during the Great Depression.',
          so_what: 'Shared films, radio shows, comics, and swing rhythms bound Americans together culturally even before war restored full employment.',
          steps: [
            {
              tab_label: '1. Cinema',
              date: '25 Cents Entry',
              badge: '85m / Week',
              color: '#b45309',
              title: 'Hollywood’s Golden Age',
              prose: 'Double-bill screenings of Snow White, King Kong, and Shirley Temple musicals let millions forget eviction notices for three affordable hours.',
            },
            {
              tab_label: '2. Radio',
              date: '82% Homes (1939)',
              badge: 'Free at Home',
              color: '#0284c7',
              title: 'The Living Room Theatre',
              prose: 'Families gathered every night for soap operas, comedies, live baseball commentary, and Orson Welles’s thrilling 1938 War of the Worlds broadcast.',
            },
            {
              tab_label: '3. Jazz & Swing',
              date: '1935–1940',
              badge: 'Integrated Bands',
              color: '#059669',
              title: 'Duke Ellington, Count Basie & Benny Goodman',
              prose: 'Fast-paced swing music swept youth dancehalls, and Benny Goodman famously broke major racial barriers by touring with Black stars Teddy Wilson and Lionel Hampton.',
            },
            {
              tab_label: '4. Comics & WPA',
              date: '10 Cents / State Aid',
              badge: 'Shared Myths',
              color: '#7c3aed',
              title: 'Superheroes & Federal Writers',
              prose: 'Superman gave kids a champion of the weak, while the WPA funded free theatre, symphony concerts, and murals inside small-town post offices.',
            },
          ],
        },
        vss_stat: '82% Radio Homes • Swing Craze',
        vss_html:
          'Free evening <strong>radio</strong> shows alongside lively <strong>jazz</strong> and <strong>swing music</strong> knitted Depression households into a single national audience.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> For families unable to spare cinema change, <strong>radio</strong> offered nightly entertainment at zero ongoing cost. By 1939, eighty-two per cent of US households owned a wireless set. Families tuned in for daytime soap operas, live baseball games, and Orson Welles’s 1938 drama <em>The War of the Worlds</em>, which briefly convinced listeners that Martians had invaded New Jersey.',
          '<span class="para-ref">[2.2]</span> Radio also propelled <strong>jazz</strong> and energetic <strong>swing music</strong> into America’s biggest youth craze. Big bands led by Duke Ellington, Count Basie, Ella Fitzgerald, and Benny Goodman packed dancehalls nationwide. Courageously, Goodman’s quartet put Black and white musicians together onstage, while WPA arts projects funded free public concerts and theatre.',
        ],
      },
      {
        stage: 3,
        date: '1939–1945',
        title: 'Lend-Lease, Wartime Production & Economic Recovery',
        tag: '⚙️ ARSENAL OF DEMOCRACY',
        actor: 'American Factory Workers, Allied Buyers & War Production Board',
        trigger: 'Supplying Britain under Lend-Lease and then fighting Axis powers after Pearl Harbor ended unemployment completely.',
        desc: 'Second World War • Lend-Lease • economic recovery • wartime production',
        connective:
          'Replaced the lingering 1930s slump with booming full employment, tripled factories, and massive farm exports.',
        question: 'How did Lend-Lease and the Second World War finally deliver economic recovery?',
        level_4:
          'Once war broke out in Europe, the 1941 Lend-Lease Act sent $50 billion in ships, tanks, and food to Britain and Russia; after Pearl Harbor in December 1941, colossal wartime production created seventeen million new jobs and ended unemployment.',
        image: '/images/aqa_america_opportunity/l08_b3_willow_run_bombers.jpg',
        image_alt: 'Female assembly worker riveting inside the nose cone of a heavy B-25 Mitchell bomber at a Douglas Aircraft plant in 1942',
        caption: 'Assembly worker building a bomber nose section in California (1942); converted peacetime factories poured out planes, tanks, and Liberty ships (FSA/OWI, Public Domain).',
        vss_stat: '$50bn Lend-Lease • 17m New Jobs',
        vss_html:
          'Supplying Allies via <strong>Lend-Lease</strong> and surging <strong>wartime production</strong> during the <strong>Second World War</strong> achieved full <strong>economic recovery</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> What the New Deal could only ease, the <strong>Second World War</strong> finally cured. As Nazi Germany conquered Europe, Congress replaced isolationism with the March 1941 <strong>Lend-Lease</strong> Act, turning America into the "Arsenal of Democracy". Washington sent fifty billion dollars of tanks, planes, steel, and food to Britain and Russia, flooding depressed US towns with factory orders.',
          '<span class="para-ref">[3.2]</span> Japan’s December 1941 attack on Pearl Harbor put America into full combat mobilisation. Detroit car plants switched overnight to tanks and B-24 bombers, while Henry Kaiser’s shipyards welded cargo "Liberty ships" in days. Colossal <strong>wartime production</strong> created seventeen million civilian jobs and doubled wages. Unemployment plunged from 14.6 per cent in 1940 to 1.2 per cent in 1944, delivering full <strong>economic recovery</strong>.',
        ],
      },
      {
        stage: 4,
        date: '1941–1945',
        title: 'Opportunities & Limits for Women on the Home Front',
        tag: '🔧 ROSIE THE RIVETER',
        actor: 'Six Million Female War Workers, WAC Servicewomen & Post-War Employers',
        trigger: 'Millions of men marching overseas pulled six million women into shipyards, aircraft plants, and clerical roles.',
        desc: 'women • wartime production • Rosie the Riveter • pay gaps',
        connective:
          'Proved women could master heavy industrial work, even though pay lagged behind men and post-war layoffs pushed many back home.',
        question: 'What new wartime jobs and tensions shaped women’s lives?',
        level_4:
          'Six million women entered the workforce during the war as "Rosie the Riveter" welders, crane operators, and three hundred fifty thousand armed-service auxiliaries, gaining confidence and pay; however, women earned roughly 60% of male wages and millions were dismissed in 1945.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive Home-Front Balance Sheet',
          title: 'Women & the Second World War: Gains vs Post-War Pushback',
          default_index: 0,
          caption: 'Compare the wartime breakthroughs won by American women with the barriers that returned in 1945.',
          so_what: 'Although wartime employment dipped after 1945, millions of women remembered their economic independence, laying seeds for 1960s feminism.',
          steps: [
            {
              tab_label: '1. New Jobs',
              date: '1941–1945',
              badge: '+6m Workers',
              color: '#059669',
              title: 'Breaking Into Heavy Industry',
              prose: 'Total female employment rose to nineteen million as women welded bombers, drove buses, operated farm tractors, and served in 350,000 uniformed WAAC and WAVES roles.',
            },
            {
              tab_label: '2. Pride & Pay',
              date: 'Higher Incomes',
              badge: '60% Male Rate',
              color: '#0284c7',
              title: 'Better Wages, Still Unequal',
              prose: 'Factory pay far beat domestic service, giving women personal bank accounts—yet employers typically paid female riveters only sixty per cent of male hourly rates.',
            },
            {
              tab_label: '3. Home Burdens',
              date: 'Double Shift',
              badge: 'Few Nurseries',
              color: '#b45309',
              title: 'Childcare & Double Strain',
              prose: 'Working mothers juggled ten-hour factory shifts alongside ration queues and household chores, as federal Lanham Act nurseries covered barely a fraction of children.',
            },
            {
              tab_label: '4. 1945 Layoffs',
              date: 'Returning Veterans',
              badge: 'Mixed Legacy',
              color: '#dc2626',
              title: 'Pressure to Step Back Home',
              prose: 'When soldiers returned in 1945, shipyards sacked female welders first; yet survey polls showed 75% wanted to keep working, reshaping post-war female ambitions.',
            },
          ],
        },
        vss_stat: '6m New Female Workers • 60% Male Wage',
        vss_html:
          'Wartime <strong>women</strong> gained unprecedented shipyard and factory <strong>opportunities</strong>, yet unequal wages and 1945 layoffs created sharp tensions.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> With twelve million men called into uniform, wartime factories opened fresh <strong>opportunities</strong> for <strong>women</strong> as never before. Over six million women entered paid work between 1941 and 1945, lifting total female employment to nineteen million. Celebrated in posters as "Rosie the Riveter", women welded bomber wings, ran cranes, drove trams, and filled three hundred and fifty thousand non-combat military posts.',
          '<span class="para-ref">[4.2]</span> Yet wartime gains came wrapped in sharp tensions. Employers paid women roughly sixty per cent of male hourly rates for identical factory tasks, and scarce nurseries left mothers working gruelling double shifts. Once soldiers returned in 1945, plants dismissed female welders first and urged wives back home. Still, three-quarters of female war workers surveyed wished to keep their jobs.',
        ],
      },
      {
        stage: 5,
        date: '1941–1945',
        title: 'African Americans, the ‘Double V’ Campaign & Wartime Tensions',
        tag: '✌️ DOUBLE VICTORY',
        actor: 'A. Philip Randolph, Tuskegee Airmen, Black War Workers & Civil Rights Organisers',
        trigger: 'Threatening a mass march forced FDR to ban defence-plant job bias while Black troops fought fascism abroad and Jim Crow at home.',
        desc: 'African Americans • Double V • A. Philip Randolph • Tuskegee Airmen',
        connective:
          'Turned wartime hypocrisy over segregation into an organised civil rights campaign ready to challenge post-war America.',
        question: 'How did the ‘Double V’ campaign expose wartime gains and racism?',
        level_4:
          'A. Philip Randolph forced FDR’s 1941 ban on defence-industry discrimination, over a million Black Americans entered war work or forces like the Tuskegee Airmen, yet segregated units and the 1943 Detroit riot sparked the "Double V" movement.',
        image: '/images/aqa_america_opportunity/l08_b4_tuskegee_airmen.jpg',
        image_alt: 'Line of African American Tuskegee Airmen fighter pilots standing at attention beside parked training aircraft on an Alabama airfield',
        caption: 'African American cadets of the famed Tuskegee Airmen in Alabama; despite fighting Nazi Germany heroically, Black servicemen endured segregated US bases (NARA, Public Domain).',
        vss_stat: '1m Black Servicemen • 1943 Detroit Riot',
        vss_html:
          'Inspired by the <strong>Double V</strong> campaign, <strong>African Americans</strong> seized wartime factory jobs and armed service while confronting Jim Crow riots at home.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> For <strong>African Americans</strong>, fighting Nazi racism exposed bitter hypocrisy at home. In 1941, union leader A. Philip Randolph threatened a hundred-thousand-strong Black march on Washington unless defence plants dropped racial bans. Roosevelt signed Executive Order 8802 barring discrimination in war industries. Over a million Black southerners moved north and west for shipyard jobs, while NAACP membership surged to half a million.',
          '<span class="para-ref">[5.2]</span> Meanwhile, one million Black men and women served in segregated armed units, including the heroic Tuskegee Airmen fighter pilots. Launching the <strong>Double V</strong> campaign in 1942, the <em>Pittsburgh Courier</em> demanded victory over fascism abroad and racism at home. Tensions boiled over too: housing rivalry sparked deadly 1943 Detroit race riots killing thirty-four people, hardening Black veterans’ resolve against Jim Crow.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Lionel Hampton and Gene Krupa Performing Swing Jazz (1939)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l08_src_a_swing_jazz_1939.jpg',
        image_alt: 'Black vibraphonist Lionel Hampton playing intensely alongside white drummer Gene Krupa in a smoky 1939 jazz club',
        caption: 'Lionel Hampton and Gene Krupa performing together during the 1930s swing boom; integrated quartets challenged commercial music segregation (LOC, Public Domain).',
        provenance: 'Documentary photograph of jazz musicians Lionel Hampton and Gene Krupa by William P. Gottlieb, c.1939.',
        question_badge: 'Cultural Significance',
        question: 'What does Source A reveal about both the appeal and social impact of 1930s swing music?',
        model_answer:
          'Source A captures the energy of big-band swing that captivated youth nationwide, while showing Black and white performers like Hampton and Krupa breaking strict commercial segregation onstage.',
        context:
          'Benny Goodman hired Teddy Wilson in 1935 and Lionel Hampton in 1936, making the Benny Goodman Quartet the first major integrated touring jazz act.',
        discussion_prompt:
          'Why could integrated swing musicians share a stage in New York clubs yet still be barred from staying at the same hotels on tour?',
      },
      {
        letter: 'B',
        title: 'Young Hollywood Fan Explains the Escapism of 1930s Cinema (1936)',
        type: 'text',
        quote:
          'Every Saturday my brother and I scraped together two quarters for the afternoon matinee. Inside the plush red balcony, nobody asked whether Father had found work that week; for three hours we walked beside Fred Astaire and forgot the bare pantry at home.',
        provenance: 'Adapted from a 1936 Midwestern teenager’s memoir recalling weekly visits to local Depression-era picture palaces.',
        question_badge: 'Source Inference',
        question: 'According to Source B, why was cinema so important to hard-pressed families during the 1930s?',
        model_answer:
          'Source B shows that cheap matinee tickets gave stressed families temporary warmth, comfort, and carefree glamour where they could forget joblessness and poverty for three hours.',
        context:
          'At the depth of the Depression, roughly two-thirds of the entire US population still visited a cinema theatre at least once every week.',
        discussion_prompt:
          'Why did Hollywood musicals and Disney animations generally avoid depicting real soup kitchens during the early 1930s?',
      },
      {
        letter: 'C',
        title: 'M3 Tanks Rolling Along a Wartime Detroit Assembly Line (1941–1942)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l08_src_c_lend_lease_cargo.jpg',
        image_alt: 'Vast factory aisle filled with rows of heavy steel M3 Lee tanks under bright overhead industrial lamps during US wartime mobilisation',
        caption: 'Converted automobile plants building rows of M3 tanks for Lend-Lease and US forces (1941–1942), driving full economic recovery (LOC, Public Domain).',
        provenance: 'Office of War Information photograph of tank production inside a Detroit arsenal, 1941–1942.',
        question_badge: 'Causal Mechanism',
        question: 'How does Source C explain why the Second World War ended the Great Depression faster than New Deal agencies?',
        model_answer:
          'Source C shows vast mass-production car factories converted to round-the-clock heavy tank building under Lend-Lease and wartime orders, instantly absorbing leftover unemployment and tripling industrial output.',
        context:
          'Between 1940 and 1945, US factories built nearly three hundred thousand military aircraft and eighty-six thousand tanks while producing half the world’s munitions.',
        discussion_prompt:
          'Why was Congress willing to approve limitless deficit spending for tanks in Source C after opposing smaller deficits for New Deal relief in 1937?',
      },
      {
        letter: 'D',
        title: 'A Black Soldier Writes to the Pittsburgh Courier’s ‘Double V’ Campaign (1942)',
        type: 'text',
        quote:
          'If our sons must cross oceans to bleed for the Four Freedoms against Hitler’s master race, then let us fight just as fiercely for freedom inside Mississippi and Detroit. Victory abroad is half empty without victory over Jim Crow at home.',
        provenance: 'Adapted from letters championing the "Double V" campaign launched by the African American newspaper "Pittsburgh Courier", 1942.',
        question_badge: 'Author’s Purpose',
        question: 'What did the writer of Source D want African Americans and federal leaders to understand in 1942?',
        model_answer:
          'Source D links fighting Nazi racial supremacy overseas directly to ending Jim Crow segregation at home, urging Black citizens to press for equal rights rather than wait silently until peace returned.',
        context:
          'Initiated in February 1942 after Black defence worker James G. Thompson wrote to the Pittsburgh Courier, the Double V slogan became the wartime rallying cry for civil rights.',
        discussion_prompt:
          'How did fighting Nazi Germany make southern segregation harder for American leaders to justify to the wider world?',
      },
      {
        letter: 'E',
        title: 'Female Defence Worker Drilling Bomber Panels (1943)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l08_src_e_black_woman_welder_1943.jpg',
        image_alt: 'Close-up 1943 photograph of a female aircraft worker wearing protective workwear operating a heavy rivet drill on an aircraft wing section',
        caption: 'A wartime aircraft worker drilling wing sections in 1943; women proved skilled industrial competence yet faced lower pay and 1945 layoffs (OWI/LOC, Public Domain).',
        provenance: 'Office of War Information documentary photograph by Alfred T. Palmer, aircraft factory, 1943.',
        question_badge: 'Continuity & Change',
        question: 'How far did photographs like Source E reflect a permanent revolution in women’s working lives after 1945?',
        model_answer:
          'Source E shows women excelling in skilled heavy engineering during wartime emergency, yet the change proved only partly permanent because equal pay was denied and millions were laid off when veterans returned in 1945.',
        context:
          'Although two million women left heavy war factories after 1945, many re-entered lower-paid clerical and shop work, leaving total female employment higher than in 1940.',
        discussion_prompt:
          'Why did having done skilled aircraft engineering work in 1943 still change how mothers spoke to their daughters in the 1950s and 1960s?',
      },
    ],
    vocab: [
      { term: 'Escapism', definition: 'Turning to films, radio, comics, and dance music to forget Depression unemployment and anxiety for a few hours.' },
      { term: 'Swing music', definition: 'Fast, upbeat 1930s big-band jazz style popularised by Benny Goodman, Duke Ellington, and Count Basie.' },
      { term: 'Lend-Lease', definition: 'March 1941 Act allowing the USA to supply Britain and Allied nations with $50 billion of weapons and food on credit.' },
      { term: 'Wartime production', definition: 'Converting US factories to produce planes, ships, and tanks round the clock, creating seventeen million jobs.' },
      { term: 'Rosie the Riveter', definition: 'Popular nickname for the six million American women who entered wartime industrial and shipyard work from 1941.' },
      { term: 'Executive Order 8802', definition: 'June 1941 presidential order banning racial discrimination in defence factories after A. Philip Randolph’s march threat.' },
      { term: 'Double V campaign', definition: 'Wartime civil rights slogan urging victory over Axis tyranny overseas and victory over racism at home.' },
      { term: 'Tuskegee Airmen', definition: 'Famed squadron of African American fighter pilots who won top combat honours despite serving in segregated forces.' },
    ],
    vocab_cloze_text:
      'During the 1930s, cheap films and upbeat [Swing music] offered welcome [Escapism] from hardship. Real jobs returned via the 1941 [Lend-Lease] Act and colossal [Wartime production], pulling six million women into factories as [Rosie the Riveter]. Meanwhile, [Executive Order 8802], the heroic [Tuskegee Airmen], and the [Double V campaign] strengthened civil rights demands.',
    do_now: [
      { stage: 1, question: 'Name the 1937 car workers’ tactic that forced General Motors to recognise their union.', answer: 'The Flint sit-down strike', explanation: 'Workers occupied the factory for 44 days so strike-breakers could not enter.' },
      { stage: 1, question: 'Why did unemployment rebound above ten million during the 1937 "Roosevelt Recession"?', answer: 'FDR cut New Deal relief spending prematurely', explanation: 'Trying to balance the budget slowed factory demand immediately.' },
      { stage: 2, question: 'Who led Roosevelt’s informal "Black Cabinet" advising federal relief agencies?', answer: 'Mary McLeod Bethune', explanation: 'She expanded NYA education and job training for Black youths.' },
      { stage: 2, question: 'Why did the 1935 Social Security Act fail to cover most Black southern workers?', answer: 'It excluded farm labourers and domestic maids', explanation: 'Southern lawmakers demanded those exclusions to protect low-wage Jim Crow labour.' },
      { stage: 3, question: 'Which 1934 law stopped forced reservation land sales for Indigenous Americans?', answer: 'The "Indian Reorganization Act"', explanation: 'Championed by John Collier, it supported tribal self-government.' },
      { stage: 3, question: 'What populist scheme did Louisiana Senator Huey Long pitch against FDR?', answer: 'Share Our Wealth', explanation: 'He proposed capping fortunes to fund a home, car, and $2,500 income for every family.' },
      { stage: 4, question: 'Which two Alphabet Agencies were struck down by the Supreme Court in 1935–1936?', answer: 'The NRA and the AAA', explanation: 'Justices ruled both exceeded federal powers over state commerce and taxes.' },
      { stage: 4, question: 'Why did FDR’s February 1937 Supreme Court bill fail in Congress?', answer: 'Both parties rejected "court-packing" six extra judges', explanation: 'Lawmakers feared threatening constitutional judicial independence.' },
      { stage: 5, question: 'How did the 1935 Wagner Act strengthen American trade unions?', answer: 'Protected collective bargaining and banned anti-union sackings', explanation: 'Union membership roughly tripled to nine million by 1939.' },
      { stage: 5, question: 'What severe ecological crisis pushed 2.5 million plains people west during the 1930s?', answer: 'The Dust Bowl', explanation: 'Drought and stripped prairie soil devastated Oklahoma, Kansas, and Texas.' },
    ],
    quiz: [
      { stage: 1, q: 'Roughly how many Americans visited the cinema every week during the 1930s?', options: ['Five million', 'Eighty-five million', 'Two hundred million', 'Hardly any after 1931'], a: 'Eighty-five million', explanation: 'For twenty-five cents, families spent hours in warm theatres escaping Depression stress.' },
      { stage: 1, q: 'Which famous superhero comic character debuted in 1938 defending ordinary citizens?', options: ['Superman', 'Spider-Man', 'Iron Man', 'Luke Skywalker'], a: 'Superman', explanation: 'Created by Jerry Siegel and Joe Shuster in Cleveland, Superman captured youth fantasy.' },
      { stage: 1, q: 'What made films like "Snow White" and "The Wizard of Oz" popular 1930s escapism?', options: ['Bright fantasy musicals and colour features', 'They taught farmers how to grow corn', 'They banned Hollywood actors from earning wages', 'They were filmed inside Hoovervilles'], a: 'Bright fantasy musicals and colour features', explanation: 'Affordable 25-cent films let audiences briefly forget harsh daily worries.' },
      { stage: 1, q: 'Roughly how much did an average 1930s cinema ticket cost for a double bill?', options: ['Twenty-five cents', 'Five dollars', 'Ten dollars', 'Free under the AAA'], a: 'Twenty-five cents', explanation: 'Low admission prices kept Hollywood booming even in hard times.' },
      { stage: 2, q: 'What proportion of American homes owned a radio by 1939?', options: ['Twenty per cent', 'Over eighty per cent', 'Five per cent', 'Ninety-nine per cent'], a: 'Over eighty per cent', explanation: 'Free radio broadcasts entertained families nightly without ticket costs.' },
      { stage: 2, q: 'Which 1938 radio drama famously frightened listeners into believing Martians had invaded New Jersey?', options: ['Orson Welles’s "The War of the Worlds"', 'FDR’s Fireside Chat', 'Father Coughlin’s sermon', 'Benny Goodman’s concert'], a: 'Orson Welles’s "The War of the Worlds"', explanation: 'Realistic news-bulletin style drama showed radio’s astonishing grip on households.' },
      { stage: 2, q: 'How did Benny Goodman break racial boundaries inside 1930s swing music?', options: ['Put Black and white musicians together onstage', 'Banned jazz on all radio stations', 'Played only Hoover campaign songs', 'Closed Harlem ballrooms'], a: 'Put Black and white musicians together onstage', explanation: 'Integrated stage line-ups were rare in commercial 1930s entertainment.' },
      { stage: 2, q: 'How did WPA arts projects support culture during the Great Depression?', options: ['Funded free public concerts and theatre', 'Shut down Broadway theatres', 'Taxed every comic book heavily', 'Bought every Hollywood studio'], a: 'Funded free public concerts and theatre', explanation: 'Federal arts projects kept performers employed and brought free shows to towns.' },
      { stage: 3, q: 'What did the March 1941 Lend-Lease Act enable the United States to do?', options: ['Sent fifty billion dollars of tanks, planes, and food to Britain and Russia', 'Lend spare farmland to Wall Street bankers', 'Send US troops immediately into Berlin in 1940', 'Cut defence spending to zero'], a: 'Sent fifty billion dollars of tanks, planes, and food to Britain and Russia', explanation: 'Lend-Lease jump-started heavy factory orders even before Pearl Harbor.' },
      { stage: 3, q: 'Which event in December 1941 pulled the United States fully into the Second World War?', options: ['Japan’s surprise attack on the US fleet at Pearl Harbor', 'The Wall Street Crash', 'The Bonus Army march', 'The St Valentine’s Day Massacre'], a: 'Japan’s surprise attack on the US fleet at Pearl Harbor', explanation: 'Full mobilisation transformed US factories into the world’s largest war machine.' },
      { stage: 3, q: 'How low did US unemployment fall by 1944 thanks to wartime production?', options: ['To around 1.2 per cent (full employment)', 'Still above fifteen per cent', 'Ten per cent', 'Twenty-five per cent'], a: 'To around 1.2 per cent (full employment)', explanation: 'Seventeen million new civilian jobs cured the lingering Depression completely.' },
      { stage: 3, q: 'How did shipbuilder Henry Kaiser speed up wartime cargo shipbuilding?', options: ['Welded cargo Liberty ships in days', 'Replacing steel ships with wooden canoes', 'Hiring only British dockworkers', 'Moving shipyards to Kansas'], a: 'Welded cargo Liberty ships in days', explanation: 'Standardised mass production made American wartime output unstoppable.' },
      { stage: 4, q: 'How many additional women entered paid employment during the Second World War?', options: ['Over six million', 'Two hundred thousand', 'Twenty-five million', 'None in aircraft plants'], a: 'Over six million', explanation: 'Total female employment climbed from twelve to nineteen million by 1944.' },
      { stage: 4, q: 'What gap persisted in wages for "Rosie the Riveter" female factory workers?', options: ['Most employers paid women around sixty per cent of male hourly rates', 'Women earned twice as much as male engineers', 'Women received free homes automatically', 'Women were paid solely in ration coupons'], a: 'Most employers paid women around sixty per cent of male hourly rates', explanation: 'Despite doing identical skilled welding and assembly, pay inequality remained stark.' },
      { stage: 4, q: 'How many women served in uniformed non-combat armed service auxiliaries like the WAAC and WAVES?', options: ['Around three hundred and fifty thousand', 'Ten thousand', 'Five million', 'Zero until 1965'], a: 'Around three hundred and fifty thousand', explanation: 'Women served as clerks, mechanics, nurses, and Ferry Command pilots.' },
      { stage: 4, q: 'What happened to many female shipyard and factory workers when soldiers came home in 1945?', options: ['Employers laid off women first to restore male jobs, though 75% wanted to keep working', 'Every woman kept her welder post forever', 'Congress banned women from voting', 'Equal pay became mandatory nationwide in 1945'], a: 'Employers laid off women first to restore male jobs, though 75% wanted to keep working', explanation: 'Post-war domestic pressure pushed women out of heavy industry, though work expectations shifted permanently.' },
      { stage: 5, q: 'How did union leader A. Philip Randolph win Executive Order 8802 in June 1941?', options: ['By threatening a 100,000-strong Black march on Washington unless defence bias was banned', 'By running for President against FDR', 'By closing Detroit shipyards', 'By joining the Supreme Court'], a: 'By threatening a 100,000-strong Black march on Washington unless defence bias was banned', explanation: 'Roosevelt issued the fair-employment order to avoid a wartime civil rights protest in the capital.' },
      { stage: 5, q: 'What did the "Double V" campaign launched by Black newspapers in 1942 stand for?', options: ['Victory over fascism abroad and victory over racism at home', 'Two victories in Europe and Asia only', 'Doubling federal tariffs twice', 'Voting twice in southern primaries'], a: 'Victory over fascism abroad and victory over racism at home', explanation: 'Black citizens linked the anti-Nazi struggle directly to ending American Jim Crow.' },
      { stage: 5, q: 'Who were the famed Tuskegee Airmen during the Second World War?', options: ['Heroic Black fighter pilots in segregated units', 'A swing band led by Benny Goodman', 'White textile strikers in Tennessee', 'Secret HUAC investigators'], a: 'Heroic Black fighter pilots in segregated units', explanation: 'Their outstanding combat record undermined racist myths about Black servicemen.' },
      { stage: 5, q: 'What terrible event in June 1943 revealed ongoing racial tension in wartime northern cities?', options: ['Deadly housing and job competition sparked race riots in Detroit killing thirty-four people', 'Southern governors banned all radio broadcasts', 'Chicago’s soup kitchens reopened', 'Congress cancelled Social Security'], a: 'Deadly housing and job competition sparked race riots in Detroit killing thirty-four people', explanation: 'Overcrowded northern war boomtowns erupted into fierce racial violence.' },
    ],
    exam_practice: {
      q4: {
        question: 'Describe two ways in which American women’s or African Americans’ lives changed during the Second World War (1941–1945). [4 marks]',
        feature1_model:
          'For women, six million entered paid wartime employment as "Rosie the Riveter" welders and aircraft builders, though most earned only sixty per cent of male hourly wages.',
        feature2_model:
          'For African Americans, over one million migrated for defence work after Executive Order 8802 or served in units like the Tuskegee Airmen, inspiring the Double V civil rights movement.',
      },
      q5: {
        question: 'In what ways were the lives of Americans affected by popular culture and wartime mobilisation between 1930 and 1945? Explain your answer. [8 marks]',
        tier_l1:
          'In the 1930s, people went to the cinema, listened to the radio, and danced to swing music to forget the Depression. Then WWII gave everybody factory jobs.',
        tier_l2:
          'During the 1930s, cheap 25-cent cinema tickets, Superman comics, radio comedies, and swing music gave millions vital escapism. After 1941, Lend-Lease and wartime production ended mass unemployment, pulling six million women into heavy industry and over a million Black Americans into war work and the Double V civil rights push.',
        tier_l4:
          '<p>Throughout the bleak 1930s, affordable popular culture lifted public morale by offering shared national escapism. Around eighty-five million cinema-goers weekly paid twenty-five cents to forget eviction worries watching musicals, <em>Snow White</em>, and <em>The Wizard of Oz</em>, while ten-cent superhero comics introduced <em>Superman</em> in 1938. At home, eighty-two per cent of households owned radios by 1939, enjoying free evening comedies and infectious big-band swing music where bandleaders like Benny Goodman and Duke Ellington briefly broke entertainment segregation.</p><p>From 1941, however, the Second World War transformed material living standards far more deeply than any cultural distraction. Backed first by fifty billion dollars in Lend-Lease orders and then full mobilisation after Pearl Harbor, wartime production created seventeen million jobs and cut unemployment to 1.2 per cent. Opportunities expanded sharply for women and minorities—six million women became "Rosie the Riveter" war workers and A. Philip Randolph won Executive Order 8802—yet tensions remained intense, as women received unequal wages before 1945 layoffs and segregated troops and Detroit’s 1943 race riots fuelled the Double V campaign.</p>',
      },
      q6: {
        question: 'Which of the following was the more important reason why America recovered economically and changed socially by 1945: • FDR’s New Deal agencies (1933–1939) • wartime production during the Second World War (1941–1945)? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['FDR’s New Deal agencies (1933–1939)', 'wartime production during the Second World War (1941–1945)'],
        tier_l1:
          'The New Deal gave jobs through the CCC and WPA and started Social Security pensions. However, WWII wartime production made seventeen million jobs and finally ended unemployment.',
        tier_l2:
          'FDR’s New Deal rescued banks, put eleven million youths and builders to work in the CCC and WPA, and gave unions the Wagner Act plus Social Security pensions, though ten million stayed jobless in 1937. By contrast, Second World War Lend-Lease and factory mobilisation slashed unemployment to 1.2% and pulled six million women and a million Black workers into war industries.',
        tier_l4:
          '<p>FDR’s New Deal agencies laid indispensable foundations between 1933 and 1939 by halting collapse and transforming social rights. The Emergency Banking Act stopped bank runs, the CCC and WPA supplied emergency wages to over eleven million people, and the TVA brought lasting electricity to southern valleys. Crucially, the Second New Deal’s Wagner Act tripled union power and the 1935 Social Security Act built America’s first national welfare floor. Yet New Deal spending remained too cautious to end the Depression outright, as shown when 1937 budget cuts triggered a fresh recession leaving nearly ten million unemployed.</p><p>By contrast, wartime production between 1941 and 1945 delivered total economic recovery and forced sharper social shifts. Sparked by fifty billion dollars in Lend-Lease orders and full mobilisation after Pearl Harbor, converted car and steel plants produced three hundred thousand aircraft and created seventeen million new jobs, cutting unemployment to 1.2 per cent by 1944. Simultaneously, manpower shortages shattered old workplace barriers: six million women entered heavy industry and A. Philip Randolph used the war crisis to secure Executive Order 8802 while the Double V campaign energised civil rights.</p><p>Overall, wartime production was the more decisive driver of full economic recovery and sudden workplace mobilisation by 1945. While the New Deal kept millions alive and built permanent Social Security and union protections, only unlimited military demand erased mass unemployment and forced factories to hire women and African Americans on a massive scale.</p>',
      },
    },
    four_corners: {
      prompt: 'Which force transformed American life most dramatically between 1930 and 1945?',
      corners: [
        { label: 'Cinema, Radio & Swing', summary: '85m cinema visits weekly and integrated big bands lifted morale.' },
        { label: 'Lend-Lease & Factories', summary: '$50bn Allied orders and 17m new jobs ended the slump.' },
        { label: 'Rosie the Riveter', summary: '6m women entered heavy work despite unequal pay and layoffs.' },
        { label: 'Double V & 8802', summary: '1m Black workers and soldiers challenged segregation head-on.' },
      ],
    },
  },
];

module.exports = { KT2_LESSONS };
