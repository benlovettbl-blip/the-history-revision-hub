/**
 * Part 1 (KT1) Lesson Data (Lessons 1–4)
 * AQA GCSE (9–1) History Paper 1 Section A (8145/1A/D):
 * America, 1920–1973: Opportunity and inequality
 */

const KT1_LESSONS = [
  // ==========================================================================
  // LESSON 1 (KT 1.1): The 1920s Economic ‘Boom’ & Wealth Inequality (1920–1929)
  // ==========================================================================
  {
    id: 'aqa_america_opportunity_l01',
    num: '01',
    ktNum: 1,
    prefix: 'KT 1.1',
    thematic_strand: 'Boom, Consumerism & Economic Divide',
    title: 'KT 1.1: The 1920s Economic ‘Boom’: Mass Production, Republican Policies & Inequality (1920–1929)',
    enquiry: 'Why did the 1920s economic ‘boom’ enrich millions of Americans while leaving farmers and old industries behind?',
    datesBadge: '1920–1929',
    topicLabel: 'Part 1 (KT1): American People and the ‘Boom’, 1920–1929',
    specification_anchor:
      '1.1 The 1920s economic ‘boom’: benefits, advertising, consumerism, hire purchase, and mass production (Henry Ford and the motor industry); Republican policies (tariffs, laissez-faire, tax cuts), stock market boom, and inequalities of wealth; groups left behind: farmers (overproduction and falling prices) and workers in old industries (coal, textiles, and railways).',
    learning_objective:
      'Explain how mass production, hire purchase, advertising, and Republican policies fuelled the 1920s economic boom while overproduction and falling prices left farmers and old industries behind.',
    banner_image: '/images/aqa_america_opportunity/l01_banner_ford_assembly_line.jpg',
    banner_caption:
      'Workers on Henry Ford’s moving assembly line in Michigan, where standardised parts turned cars into mass-market consumer goods (Public Domain).',
    cameo_image: '/images/aqa_america_opportunity/l01_cameo_model_t_advert.jpg',
    cameo_caption:
      '1920 illustration showing how Ford Model T cars carried travelling cinema projectors and electrical power into small towns (Public Domain).',
    bridges: ['Mass Production', 'Credit & Ads', 'Republican Rule', 'Stock Surge', 'Left Behind'],
    stages: [
      {
        stage: 1,
        date: '1920–1929',
        title: 'Henry Ford, Mass Production & the Motor Industry',
        tag: '🚗 ASSEMBLY LINE REVOLUTION',
        actor: 'Henry Ford, Detroit Auto Workers & Steel Suppliers',
        trigger: 'Moving Assembly Line, cutting Model T prices from $850 to $295.',
        desc: 'economic ‘boom’ • mass production • Henry Ford • motor industry',
        connective:
          'Lowered prices sharply and drove huge demand for glass, rubber, steel, petrol, and paved roads.',
        question: 'How did Henry Ford and mass production drive the 1920s economic ‘boom’?',
        level_4:
          'Henry Ford’s moving assembly line used mass production to build a Model T every ten seconds by 1925, cutting prices to $295 and stimulating steel, rubber, glass, petrol, and roadbuilding across the motor industry.',
        image: '/images/aqa_america_opportunity/l01_b1_ford_factory_cars.jpg',
        image_alt: 'Archival 1923 photograph of a Ford Model T chassis moving down an automated assembly line inside a sunlit factory',
        caption: 'Ford Model T chassis moving along the 1923 assembly line, symbolising standardised mass production (CC BY-SA 4.0).',
        vss_stat: '1 Car Every 10 Secs • $295 Model T',
        vss_html:
          '<strong>Henry Ford</strong> pioneered <strong>mass production</strong> in the <strong>motor industry</strong>, bringing wide industrial <strong>benefits</strong> across America’s 1920s <strong>economic ‘boom’</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Between 1920 and 1929, the United States experienced a dazzling <strong>economic ‘boom’</strong> that lifted industrial output by half. At the heart of this transformation stood industrialist <strong>Henry Ford</strong>, who revolutionised the <strong>motor industry</strong> inside his vast Detroit factories. By introducing a moving assembly line where each worker fitted one identical part, Ford replaced slow craft workshops with rapid <strong>mass production</strong>.',
          '<span class="para-ref">[1.2]</span> Speed slashed costs dramatically. By 1925, a black Model T rolled off Ford’s line every ten seconds, dropping its price from $850 to just $295. Nearly twenty-six million cars filled American streets by 1929. Car manufacturing also created four million jobs across rubber, glass, steel, petrol, roadside diners, and concrete highway construction, spreading industrial <strong>benefits</strong> across northern cities.',
        ],
      },
      {
        stage: 2,
        date: '1922–1929',
        title: 'Consumerism, Advertising & Hire Purchase',
        tag: '🛒 BUY NOW, PAY LATER',
        actor: 'American Shoppers, Magazine Admen & Retail Chains',
        trigger: 'Hire Purchase Credit, allowing families to buy radios and fridges in instalments.',
        desc: 'consumerism • advertising • hire purchase • electrification',
        connective:
          'Enabled ordinary wage earners to afford modern electric appliances through weekly instalment debt.',
        question: 'Why did advertising and hire purchase transform everyday American consumerism?',
        level_4:
          'Radio jingles and slick magazine advertising persuaded families to embrace consumerism, while hire purchase instalment plans let workers buy fridges, vacuum cleaners, and cars without saving the full cash price first.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive Economic Engine',
          title: 'The Cycle of 1920s Prosperity (Why the Boom Kept Rolling)',
          default_index: 0,
          caption: 'Step through the four linked mechanisms that kept factories humming across the 1920s.',
          so_what: 'As long as wages and credit kept rising, mass production and consumerism fed each other—yet any pause in buying could stall the whole machine.',
          steps: [
            {
              tab_label: '1. Electricity',
              date: 'Power Grid',
              badge: '70% Urban Homes',
              color: '#0284c7',
              title: 'Cheap Electrical Power Reaches Cities',
              prose: 'By 1929, nearly seventy per cent of American homes had electricity, creating massive new demand for washing machines, irons, radios, and electric refrigerators.',
            },
            {
              tab_label: '2. Advertising',
              date: 'Persuasion',
              badge: '$3bn Spend (1929)',
              color: '#b45309',
              title: 'Billboard, Magazine & Radio Advertising',
              prose: 'Advertising agencies hired psychologists to turn luxuries into urgent everyday needs, promising housewives free time and families social respectability.',
            },
            {
              tab_label: '3. Hire Purchase',
              date: 'Easy Credit',
              badge: 'Buy Now, Pay Later',
              color: '#059669',
              title: 'Hire Purchase Instalment Plans',
              prose: 'Eight out of ten radios and six out of ten cars were bought on hire purchase, letting shoppers pay a small deposit followed by monthly instalments.',
            },
            {
              tab_label: '4. Chain Stores',
              date: 'Mass Retail',
              badge: 'Sears & Woolworth',
              color: '#7c3aed',
              title: 'Mail-Order Catalogues & Department Stores',
              prose: 'Sears, Roebuck catalogues and Woolworth chain stores carried standardised factory goods from Manhattan straight into small-town parlours.',
            },
          ],
        },
        vss_img: '/images/aqa_america_opportunity/l01_ex_stock_ticker_1920s.jpg',
        vss_stat: '8 in 10 Radios Bought on Credit',
        vss_html:
          'Slick <strong>advertising</strong> and easy <strong>hire purchase</strong> credit fuelled suburban <strong>consumerism</strong>, putting fridges, vacuum cleaners, and radios into millions of homes.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Cheap electricity powered a wave of middle-class <strong>consumerism</strong> across urban America. Between 1920 and 1929, the share of wired homes jumped from one-third to nearly seventy per cent. Families rushed to buy electric vacuum cleaners, washing machines, toasters, and refrigerators, freeing hours of exhausting domestic chores and driving factory orders higher every year.',
          '<span class="para-ref">[2.2]</span> Two clever sales methods turned cautious savers into eager shoppers. First, modern <strong>advertising</strong> filled glossy magazines, highway billboards, and radio broadcasts with colourful slogans promising happiness and status. Second, <strong>hire purchase</strong> plans—known as "buy now, pay later"—let buyers take home cars and radios for a tiny deposit and monthly instalments, masking growing household debt.',
        ],
      },
      {
        stage: 3,
        date: '1921–1929',
        title: 'Republican Policies & the Stock Market Boom',
        tag: '🏛️ LAISSEZ-FAIRE & WALL STREET',
        actor: 'Presidents Harding, Coolidge & Hoover; Wall Street Investors',
        trigger: 'Fordney-McCumber Tariff & Tax Cuts, shielding US firms from foreign rivals.',
        desc: 'Republican policies • tariffs • laissez-faire • tax cuts • stock market boom',
        connective:
          'Pumped vast profits into corporate shares while encouraging ordinary citizens to speculate on borrowed credit.',
        question: 'How did Republican policies encourage industrial growth and the stock market boom?',
        level_4:
          'Republican policies combined protective tariffs (Fordney-McCumber 1922), tax cuts for the rich, and laissez-faire hands-off regulation, boosting corporate profits and tempting millions into a reckless stock market boom.',
        image: '/images/aqa_america_opportunity/l01_b3_wall_street_1920s.jpg',
        image_alt: 'Archival 1920 photograph of crowded open-air curb brokers trading company shares on Wall Street in New York City',
        caption: 'Curb brokers trading company shares on Wall Street in 1920, before share fever swept millions of Americans (LOC, Public Domain).',
        vss_stat: '1922 Tariff • Margin Buying Fever',
        vss_html:
          '<strong>Republican policies</strong> of protective <strong>tariffs</strong>, <strong>tax cuts</strong>, and <strong>laissez-faire</strong> lifted profits and sparked a feverish <strong>stock market boom</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Three successive Republican presidents—Warren Harding, Calvin Coolidge, and Herbert Hoover—backed big business wholeheartedly. Under Coolidge’s motto "the business of America is business", <strong>Republican policies</strong> rested on three pillars. First, <strong>laissez-faire</strong> kept government rules, trade unions, and workplace inspectors weak so owners kept costs low.',
          '<span class="para-ref">[3.2]</span> Second, high <strong>tariffs</strong>—especially the 1922 Fordney-McCumber Tariff—taxed foreign imports heavily, protecting American makers from European competition. Third, sharp <strong>tax cuts</strong> under Treasury Secretary Andrew Mellon left wealthy investors with millions to invest. Flush with spare cash, banks and ordinary clerks poured money into Wall Street shares, driving a speculative <strong>stock market boom</strong> where prices climbed far faster than real factory sales.',
        ],
      },
      {
        stage: 4,
        date: '1920–1929',
        title: 'Farmers & Old Industries Left Behind',
        tag: '🌾 RURAL & INDUSTRIAL SLUMP',
        actor: 'Midwest Farmers, Appalachian Coal Miners & Southern Textile Workers',
        trigger: 'European Farm Recovery & Synthetic Fibres, slashing crop and coal prices.',
        desc: 'farmers • overproduction • falling prices • old industries • coal • textiles • railways',
        connective:
          'Locked half of America out of prosperity as farm incomes halved and traditional mining towns sank into poverty.',
        question: 'Why did farmers and workers in old industries miss out on 1920s prosperity?',
        level_4:
          'When European farms recovered after WWI, American farmers suffered severe overproduction and falling prices, while old industries—coal, textiles, and railways—lost markets to oil, rayon, and motor lorries.',
        image: '/images/aqa_america_opportunity/l01_ex_midwest_farm_1920s.jpg',
        image_alt: 'Archival Depression-era photograph of displaced rural farming families travelling west in a packed Model T touring car',
        caption: 'Struggling rural families packed into old cars as falling crop prices and bank foreclosures hit American farmers (FSA/LOC, Public Domain).',
        vss_stat: '600,000+ Farm Bankruptcies • Coal Slump',
        vss_html:
          '<strong>Farmers</strong> faced ruin from <strong>overproduction</strong> and <strong>falling prices</strong>, while <strong>old industries</strong>—<strong>coal</strong>, <strong>textiles</strong>, and <strong>railways</strong>—shrank.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Beneath the glitter of Detroit and New York, nearly half of all Americans saw no share in the boom. Thirty million <strong>farmers</strong> faced devastating hardship after 1920. During the First World War, high crop prices had tempted farmers to borrow heavily for tractors and land. Once European farms recovered and foreign countries retaliated against US tariffs, American wheat and cotton faced crushing <strong>overproduction</strong>.',
          '<span class="para-ref">[4.2]</span> Huge surpluses triggered catastrophic <strong>falling prices</strong>, cutting average farm incomes in half and forcing six hundred thousand rural families off foreclosed land. Meanwhile, workers in <strong>old industries</strong> fared little better. Coal mining slumped as homes switched to oil and electricity; New England textiles bled jobs to synthetic rayon and low-wage southern mills; and railways lost freight to highways.',
        ],
      },
      {
        stage: 5,
        date: '1920–1929',
        title: 'Deepening Inequalities of Wealth Across America',
        tag: '🗺️ REGIONAL & CLASS DIVIDE',
        actor: 'Top 5% Wealthy Elites vs 42% Below Poverty Line',
        trigger: 'Corporate profits jumped sixty per cent while industrial wages crept up slowly.',
        desc: 'inequalities of wealth • poverty line • regional divide • Great Migration',
        connective:
          'Richest five per cent took one-third of income; forty-two per cent of households earned under $1,500, leaving workers unable to buy factory goods.',
        question: 'How deep were inequalities of wealth across the United States by 1929?',
        level_4:
          'Despite rising national income, stark inequalities of wealth left the richest 5% holding a third of all personal income while 42% of American families—especially rural, Black, and old-industry households—lived below the poverty line.',
        image: '/images/aqa_america_opportunity/atlas/aqa_america_era_1_boom_farm_belt_great_migration_1920_1929.svg',
        image_alt: 'Reference map showing the 1920s industrial Boom Belt around Detroit and New York, the Midwest Farm Belt, Appalachian old industries, and Great Migration routes',
        caption: 'Reference Map: Regional divide between the northern Boom Belt, the Midwest Farm Belt, old industries, and the Jim Crow South (1920–1929).',
        vss_stat: 'Top 5% = 33% of Income • 42% Below Poverty Line',
        vss_html:
          'Stark <strong>inequalities of wealth</strong>, agricultural overproduction, and uneven prosperity of the boom left 42% of families near poverty by 1929.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> By 1929, uneven prosperity of the boom and glaring <strong>inequalities of wealth</strong> (alongside agricultural problems) split the United States into two separate nations. While corporate profits jumped over sixty per cent, average industrial wages crept up far more slowly. The richest five per cent of Americans pocketed roughly one-third of all national income, whereas forty-two per cent of households earned under $1,500 a year—too little for basic comfort.',
          '<span class="para-ref">[5.2]</span> African American sharecroppers in the South, Black newcomers crowded into northern tenements during the Great Migration, and recent immigrants in steel towns earned the lowest pay and faced constant layoffs. By autumn 1929, factories were turning out more cars and radios than cash-strapped workers could ever afford to buy, leaving the glittering boom resting on fragile credit.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Sears, Roebuck & Co. "Honor Bilt Modern Homes" Catalogue (1922)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l01_src_a_appliance_advert.jpg',
        image_alt: '1922 colour mail-order catalogue cover advertising Sears Roebuck Honor Bilt Modern Homes with landscaped gardens',
        caption: 'Sears, Roebuck and Co. mail-order catalogue cover (1922), selling kit homes and consumer appliances nationwide via instalment credit (Public Domain).',
        provenance: 'Front cover of Sears, Roebuck and Co. "Honor Bilt Modern Homes" catalogue, Chicago, 1922.',
        question_badge: 'Source Inference',
        question: 'What does Source A reveal about how advertising and credit shaped American consumerism in the 1920s?',
        model_answer:
          'Source A reveals that mail-order firms like Sears packaged home ownership and modern living as affordable dreams available nationwide through attractive colour illustration and credit instalments.',
        context:
          'By 1928, roughly 75% of household appliances and 60% of motor cars were purchased using hire purchase monthly instalments rather than upfront cash.',
        discussion_prompt:
          'Why did colourful catalogues and easy credit tempt families into spending future wages before they had even earned them?',
      },
      {
        letter: 'B',
        title: 'Henry Ford Explains the Moving Assembly Line (1922)',
        type: 'text',
        quote:
          'Today every operation is timed to the second. A worker who moves only one step and repeats a single bolted turn produces far more than a skilled mechanic walking across the shop floor—and high volume lets us cut our price again.',
        provenance: 'Adapted from Henry Ford’s industrial memoir "My Life and Work", published in 1922.',
        question_badge: 'Causal Mechanism',
        question: 'According to Source B, why did mass production make the Model T affordable for millions of families?',
        model_answer:
          'Source B explains that splitting assembly into fast, repetitive single-step tasks boosted output massively, allowing Ford to slash unit prices while still paying his five-dollar daily wage.',
        context:
          'Ford’s Highland Park and River Rouge plants employed over 100,000 workers and spurred demand for 20% of US steel and 80% of rubber by 1929.',
        discussion_prompt:
          'What hidden human cost for factory workers does Ford’s boast about "repeating a single bolted turn" leave unmentioned?',
      },
      {
        letter: 'C',
        title: 'Young Coal Mine Drivers Underground in West Virginia',
        type: 'image',
        image: '/images/aqa_america_opportunity/l01_src_c_coal_miners_1920s.jpg',
        image_alt: 'Archival photograph by Lewis Hine showing two soot-stained boys standing beside a mine mule inside a dark West Virginia coal tunnel',
        caption: 'Lewis Hine photograph of young pit-mule drivers in West Virginia coal mines, an old industry battered by 1920s wage cuts and oil rivalry (LOC, Public Domain).',
        provenance: 'Documentary photograph by National Child Labor Committee investigator Lewis W. Hine, West Virginia.',
        question_badge: 'Inequality Evidence',
        question: 'How does Source C challenge the popular image of the 1920s as an era of universal prosperity?',
        model_answer:
          'Source C shows gruelling, dangerous manual labour inside Appalachian coal mines, proving that millions in old industries endured low pay, wage cuts, and unsafe conditions far removed from consumer luxury.',
        context:
          'As factories and homes adopted oil, gas, and hydroelectricity after 1920, coal demand stagnated and bitter strikes in West Virginia and Kentucky were broken by company guards.',
        discussion_prompt:
          'Why did Republican laissez-faire policies make it harder for miners like these to win safer conditions or higher pay?',
      },
      {
        letter: 'D',
        title: 'Cotton Mill Workers Outside Knoxville Mills, Tennessee',
        type: 'image',
        image: '/images/aqa_america_opportunity/l01_src_d_textile_mill_workers.jpg',
        image_alt: 'Archival Lewis Hine photograph of barefoot children and female textile mill workers standing outside wooden mill cottages in Knoxville, Tennessee',
        caption: 'Textile workers and children outside the Knoxville Cotton Mill; traditional cotton mills struggled against synthetic rayon and northern factory competition (LOC, Public Domain).',
        provenance: 'Documentary photograph of southern cotton textile workers by Lewis W. Hine, Knoxville, Tennessee.',
        question_badge: 'Cross-Referencing',
        question: 'What links the experiences of textile workers in Source D with coal miners in Source C during the 1920s?',
        model_answer:
          'Both Sources C and D show workers in old staple industries—coal and cotton textiles—surviving on low wages in bleak company towns while newer motor and electrical industries boomed.',
        context:
          'Northern New England textile towns lost over 100,000 jobs in the 1920s as production shifted to cheaper non-union southern mills and new synthetic fabrics like rayon.',
        discussion_prompt:
          'Why could families in mill cottages rarely take part in the consumer boom advertised in Source A?',
      },
      {
        letter: 'E',
        title: 'A Kansas Wheat Farmer Describes Hard Times (1927)',
        type: 'text',
        quote:
          'We bought a tractor in 1919 when wheat fetched two dollars a bushel to feed Europe. Now European fields are back, tariffs block foreign buyers from earning dollars, and wheat barely brings ninety cents—not enough to pay the bank interest.',
        provenance: 'Adapted from testimony given by a Midwest grain grower to a US Senate agriculture committee, 1927.',
        question_badge: 'Economic Causation',
        question: 'According to Source E, what two forces trapped American farmers in debt during the 1920s?',
        model_answer:
          'Source E shows farmers were squeezed by collapsing wheat prices after European recovery caused overproduction, and by heavy wartime tractor loans they could no longer repay when tariffs choked exports.',
        context:
          'President Calvin Coolidge twice vetoed the McNary-Haugen farm relief bill in 1927 and 1928 on laissez-faire grounds, leaving rural poverty unresolved before 1929.',
        discussion_prompt:
          'Why did Republican leaders veto federal farm aid even while protecting factory owners with high tariffs?',
      },
    ],
    vocab: [
      { term: 'Economic boom', definition: 'A period of rapid industrial growth, rising corporate profits, and expanding consumer spending such as the USA saw from 1920 to 1929.' },
      { term: 'Mass production', definition: 'Making large quantities of identical goods cheaply and quickly on moving assembly lines, pioneered by Henry Ford.' },
      { term: 'Hire purchase', definition: 'A credit system allowing shoppers to buy goods with a small deposit and pay the rest in regular monthly instalments.' },
      { term: 'Consumerism', definition: 'A culture centred on buying new manufactured goods such as cars, radios, and electric household appliances.' },
      { term: 'Laissez-faire', definition: 'The Republican belief that government should interfere as little as possible in business, taxes, or workplace rules.' },
      { term: 'Tariffs', definition: 'Taxes placed on imported foreign goods to make them dearer and protect American manufacturers from competition.' },
      { term: 'Overproduction', definition: 'Producing more crops or goods than buyers can afford to purchase, forcing prices and incomes sharply downward.' },
      { term: 'Old industries', definition: 'Traditional staple industries—coal mining, cotton textiles, and railways—that shrank and lost jobs during the 1920s boom.' },
    ],
    vocab_cloze_text:
      'During the 1920s [Economic boom], Henry Ford used [Mass production] to slash car prices while [Hire purchase] credit fuelled urban [Consumerism]. Republican leaders backed [Laissez-faire] rule and raised [Tariffs] to shield domestic factories. Yet severe [Overproduction] crushed Midwest farmers, while workers in [Old industries] such as coal and textiles faced falling pay.',
    do_now: [
      { stage: 1, question: 'In which war did the United States join Britain and France against Germany in 1917?', answer: 'The First World War', explanation: 'Prior knowledge: American farms and factories boomed supplying the Allies between 1914 and 1918.' },
      { stage: 1, question: 'What is the supreme written law and system of government established for the USA in 1787?', answer: 'The US Constitution', explanation: 'Prior knowledge: The Constitution divides power between President, Congress, and Supreme Court.' },
      { stage: 2, question: 'Which law-making assembly of Senators and Representatives votes on US federal taxes and bills?', answer: 'Congress', explanation: 'Prior knowledge: Congress controls national budgets and legislation in Washington, D.C.' },
      { stage: 2, question: 'What busy New York harbour station processed millions of European immigrants before 1920?', answer: 'Ellis Island', explanation: 'Prior knowledge: Over twelve million European migrants passed through Ellis Island before restrictions tightened.' },
      { stage: 3, question: 'Which two main political parties have competed for the US Presidency since the 1850s?', answer: 'Republicans and Democrats', explanation: 'Prior knowledge: Knowing these rival parties helps explain changing economic policies from 1920 to 1973.' },
      { stage: 3, question: 'What term describes a government tax placed on foreign goods entering a country?', answer: 'A tariff', explanation: 'Prior knowledge: Tariffs make imported goods costlier to protect domestic producers.' },
      { stage: 4, question: 'Which conflict ended slavery in the United States between 1861 and 1865?', answer: 'The American Civil War', explanation: 'Prior knowledge: Emancipation freed enslaved people, yet southern states soon passed discriminatory laws.' },
      { stage: 4, question: 'What system of southern laws forced racial separation after Reconstruction ended in 1877?', answer: 'Jim Crow segregation', explanation: 'Prior knowledge: Southern states separated schools, transport, and public spaces long before 1920.' },
      { stage: 5, question: 'What right did American women campaign for during the decades before 1920?', answer: 'The right to vote (suffrage)', explanation: 'Prior knowledge: Suffragists pressed state and federal lawmakers prior to the 1920 Nineteenth Amendment.' },
      { stage: 5, question: 'Which natural fossil fuel powered most factories, trains, and steamships before 1914?', answer: 'Coal', explanation: 'Prior knowledge: Understanding 19th-century coal helps explain why older industries struggled in the 1920s.' },
    ],
    quiz: [
      { stage: 1, q: 'By how much did Henry Ford’s moving assembly line reduce the price of a Model T by 1925?', options: ['From $2,500 to $1,500', 'From $850 to $295', 'From $500 to $450', 'From $1,200 to $900'], a: 'From $850 to $295', explanation: 'Standardised assembly-line mass production cut Model T prices by nearly two-thirds.' },
      { stage: 1, q: 'Approximately how many motor cars were registered on American roads by 1929?', options: ['Two million', 'Six million', 'Twenty-six million', 'One hundred million'], a: 'Twenty-six million', explanation: 'Car ownership surged from under eight million in 1919 to twenty-six million by 1929.' },
      { stage: 1, q: 'Which supplier industries expanded rapidly to serve the 1920s motor industry?', options: ['Coal, wool, and canals', 'Steel, glass, rubber, and petrol', 'Timber, silver, and steamships', 'Whaling, linen, and telegraphs'], a: 'Steel, glass, rubber, and petrol', explanation: 'Car manufacturing consumed vast shares of national steel, plate glass, rubber, and petrol.' },
      { stage: 1, q: 'Where were Henry Ford’s giant Highland Park and River Rouge car plants located?', options: ['Detroit, Michigan', 'Atlanta, Georgia', 'Seattle, Washington', 'Topeka, Kansas'], a: 'Detroit, Michigan', explanation: 'Detroit became the world capital of mass-produced automobiles in the 1920s.' },
      { stage: 2, q: 'What did "hire purchase" allow 1920s American shoppers to do?', options: ['Borrow cash from trade unions interest-free', 'Take goods home for a small deposit and pay monthly instalments', 'Exchange farm crops directly at post offices', 'Buy shares without paying taxes'], a: 'Take goods home for a small deposit and pay monthly instalments', explanation: 'Hire purchase credit enabled wage earners to buy cars, radios, and appliances immediately.' },
      { stage: 2, q: 'Roughly what proportion of American homes were wired with electricity by 1929?', options: ['Ten per cent', 'Twenty-five per cent', 'Nearly seventy per cent', 'Ninety-nine per cent'], a: 'Nearly seventy per cent', explanation: 'Rapid urban electrification fuelled surging sales of household electric appliances.' },
      { stage: 2, q: 'How much were US firms spending annually on advertising by 1929?', options: ['Around $50 million', 'Around $300 million', 'Around $3 billion', 'Advertising was banned on radio'], a: 'Around $3 billion', explanation: 'Billboards, glossy magazines, and radio commercials drove mass consumerism.' },
      { stage: 2, q: 'Through which media did 1920s advertising persuade American shoppers?', options: ['Newspaper tax forms only', 'Glossy magazines, highway billboards, and radio broadcasts', 'Church sermons alone', 'Government factory notices'], a: 'Glossy magazines, highway billboards, and radio broadcasts', explanation: 'Modern advertising promoted slogans promising happiness, comfort, and status nationwide.' },
      { stage: 3, q: 'What did President Coolidge’s Republican policy of "laissez-faire" mean in practice?', options: ['Nationalising major car factories', 'Kept government rules, trade unions, and inspectors weak', 'Banning all stock market trading', 'Paying subsidies to every coal miner'], a: 'Kept government rules, trade unions, and inspectors weak', explanation: 'Republican presidents believed business thrived best with minimal federal interference.' },
      { stage: 3, q: 'What was the main purpose of the 1922 Fordney-McCumber Tariff?', options: ['Taxed foreign imports to protect American makers', 'To raise pensions for retired farmers', 'To fund transcontinental railways', 'To cut taxes on imported British coal'], a: 'Taxed foreign imports to protect American makers', explanation: 'High protective tariffs sheltered domestic firms while making foreign trade harder.' },
      { stage: 3, q: 'Why did Treasury Secretary Andrew Mellon cut federal income taxes on the wealthy?', options: ['To force factories to close early', 'To encourage rich investors to put spare capital into factories and shares', 'To pay higher wages to cotton pickers', 'To abolish the New York Stock Exchange'], a: 'To encourage rich investors to put spare capital into factories and shares', explanation: 'Tax cuts left wealthy elites with surplus capital that poured into business and Wall Street.' },
      { stage: 3, q: 'What danger lay beneath the late-1920s Wall Street stock market boom?', options: ['Share prices rose far faster than real factory production and relied on credit', 'Only foreign governments could buy shares', 'Banks refused to lend money to brokers', 'Share prices never changed between 1925 and 1929'], a: 'Share prices rose far faster than real factory production and relied on credit', explanation: 'Speculation inflated a brittle bubble that depended on continuous confidence and loans.' },
      { stage: 4, q: 'Why did American farmers suffer severe overproduction after 1920?', options: ['Americans stopped eating bread completely', 'European farms recovered after WWI and foreign tariffs blocked US crop exports', 'The federal government banned tractors in 1921', 'Southern farms switched to producing motor cars'], a: 'European farms recovered after WWI and foreign tariffs blocked US crop exports', explanation: 'Lost export markets left huge grain and cotton surpluses that halved farm prices.' },
      { stage: 4, q: 'Roughly how many American farm families lost their land to foreclosure during the 1920s?', options: ['Twenty thousand', 'Six hundred thousand', 'Five million', 'None until 1933'], a: 'Six hundred thousand', explanation: 'Falling crop prices left debt-laden farmers unable to repay wartime bank loans.' },
      { stage: 4, q: 'Why did the US coal industry stagnate throughout the 1920s?', options: ['Mines ran out of coal in 1921', 'Homes switched to oil and electricity', 'Coal miners earned higher pay than Ford engineers', 'Import tariffs banned American coal'], a: 'Homes switched to oil and electricity', explanation: 'Cleaner energy alternatives undercut demand for coal and forced wage cuts.' },
      { stage: 4, q: 'What hurt traditional cotton textile mills in New England during the 1920s?', options: ['Synthetic rayon and low-wage southern mills', 'A ban on all cotton clothing', 'Lack of steamships to carry cloth', 'Free electricity in Massachusetts'], a: 'Synthetic rayon and low-wage southern mills', explanation: 'Fashion shifted toward artificial fabrics while mills moved south for lower wages.' },
      { stage: 5, q: 'What share of total personal income did the richest five per cent of Americans hold by 1929?', options: ['Around ten per cent', 'Around one-third (33%)', 'Over eighty per cent', 'Less than two per cent'], a: 'Around one-third (33%)', explanation: 'Extreme inequalities of wealth concentrated boom profits in top households.' },
      { stage: 5, q: 'Roughly how many American families earned under $1,500 a year (below the poverty line) in 1929?', options: ['Five per cent', 'Fifteen per cent', 'Forty-two per cent', 'Seventy-five per cent'], a: 'Forty-two per cent', explanation: 'Nearly half of all US households lacked enough spare money to sustain consumer demand.' },
      { stage: 5, q: 'Why did inequality threaten the survival of the 1920s boom by 1929?', options: ['Cash-strapped workers could not buy surplus cars and radios', 'Workers demanded taxes be doubled on Model Ts', 'Rich investors refused to own motor cars', 'Cities abolished electric lighting'], a: 'Cash-strapped workers could not buy surplus cars and radios', explanation: 'When low-paid workers and farmers could buy no more on credit, unsold stocks piled up.' },
      { stage: 5, q: 'Which groups consistently earned the lowest pay and faced the worst insecurity during the 1920s?', options: ['Wall Street stockbrokers and car executives', 'Sharecroppers, Black industrial newcomers, recent immigrants, and coal miners', 'Advertising executives in New York', 'Hollywood cinema studio owners'], a: 'Sharecroppers, Black industrial newcomers, recent immigrants, and coal miners', explanation: 'Prosperity bypassed rural, racial minority, immigrant, and old-industry households.' },
    ],
    exam_practice: {
      q4: {
        question: 'Describe two problems faced by American farmers during the 1920s. [4 marks]',
        feature1_model:
          'One problem was severe overproduction and falling crop prices. Once European farms recovered after the First World War, US wheat and cotton surpluses cut average farm incomes roughly in half after 1920.',
        feature2_model:
          'A second problem was crippling bank debt and foreclosures. Farmers who had borrowed heavily during the war to buy tractors and land could not repay mortgages, forcing six hundred thousand families off their farms.',
      },
      q5: {
        question: 'In what ways were the lives of Americans affected by the 1920s economic ‘boom’? Explain your answer. [8 marks]',
        tier_l1:
          'Many Americans bought cars, radios, and electric fridges on credit because factories made them cheaply. However, farmers and coal miners stayed poor.',
        tier_l2:
          'The 1920s economic boom affected Americans in contrasting ways. Urban factory workers and middle-class families benefited from Henry Ford’s $295 Model T cars, cheap electricity, and hire purchase plans to buy radios and appliances. By contrast, thirty million farmers suffered falling prices from overproduction and old industries like coal and textiles endured wage cuts and unemployment.',
        tier_l4:
          '<p>For urban middle-class families and workers in expanding northern factories, the 1920s economic ‘boom’ transformed daily living standards. Henry Ford’s moving assembly line cut the Model T’s price to $295, putting twenty-six million cars on American roads and supporting four million jobs across steel, glass, and roadbuilding. With nearly seventy per cent of homes wired for electricity by 1929 and easy hire purchase credit spreading nationwide, city households enjoyed radios, vacuum cleaners, and modern leisure at unprecedented speed.</p><p>However, the boom bypassed roughly half the nation and deepened stark inequalities of wealth. While the richest five per cent pocketed a third of national income, thirty million farmers suffered devastating overproduction after European agriculture recovered, forcing six hundred thousand farm families into bankruptcy. Similarly, workers in old industries—coal mining, cotton textiles, and railways—endured wage cuts, broken strikes, and layoffs as oil, rayon, and lorries displaced older trades, leaving forty-two per cent of households below the poverty line by 1929.</p>',
      },
      q6: {
        question: 'Which of the following was the more important reason for the 1920s economic ‘boom’: • mass production and the motor industry • Republican government policies? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['mass production and the motor industry', 'Republican government policies'],
        tier_l1:
          'Mass production made cars cheap so millions bought them and made steel jobs. Republican policies cut taxes and put tariffs on foreign goods so businesses made more money.',
        tier_l2:
          'Mass production and the motor industry drove the boom because Henry Ford made a Model T every ten seconds by 1925 and cut prices to $295, creating four million jobs in steel, glass, rubber, and roads. Meanwhile, Republican policies—especially the 1922 Fordney-McCumber Tariff, Andrew Mellon’s tax cuts, and laissez-faire rules—protected US firms from foreign rivals and encouraged heavy business investment.',
        tier_l4:
          '<p>Mass production and the motor industry provided the core technological engine that transformed American manufacturing and daily life. Henry Ford’s moving assembly line slashed Model T prices from $850 to $295, putting nearly twenty-six million cars on American roads by 1929. Crucially, the motor industry generated multiplier growth across the wider economy, creating four million jobs in steel, rubber, glass, petrol, and highway construction while inspiring appliance makers to copy assembly-line methods and hire purchase credit.</p><p>However, Republican government policies created the sheltered, pro-business climate that allowed industrialists to maximise profits and reinvest rapidly. Through laissez-faire governance, Washington left trade unions weak and avoided costly regulations. The 1922 Fordney-McCumber Tariff shielded American makers from European competition, while Treasury Secretary Andrew Mellon’s sweeping tax cuts left wealthy elites with millions in surplus capital to pour into factories and the Wall Street stock market boom.</p><p>Overall, while Republican policies created highly favourable conditions for corporate investment, mass production and the motor industry were the more fundamental driver of the boom. Tariffs and tax cuts alone could not have generated four million new industrial jobs or put affordable consumer goods into ordinary homes—indeed, Republican policies actively worsened rural poverty by choking farm exports—whereas Ford’s industrial revolution directly built the consumer economy of the 1920s.</p>',
      },
    },
    four_corners: {
      prompt: 'What mattered most in creating the 1920s economic boom—or exposing its weakness?',
      corners: [
        { label: 'Ford & Mass Production', summary: 'Cut Model T prices to $295 and fuelled steel, glass, and petrol.' },
        { label: 'Hire Purchase & Ads', summary: '8 in 10 radios and 6 in 10 cars sold on monthly credit.' },
        { label: 'Republican Policies', summary: 'Tariffs, tax cuts, and laissez-faire boosted corporate profits.' },
        { label: 'Hidden Poverty Gap', summary: '42% below poverty line; farm and coal slumps undermined demand.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 2 (KT 1.2): Roaring Twenties Culture & Women (1920–1929)
  // ==========================================================================
  {
    id: 'aqa_america_opportunity_l02',
    num: '02',
    ktNum: 1,
    prefix: 'KT 1.2',
    thematic_strand: 'Roaring Twenties Culture & Gender Change',
    title: 'KT 1.2: Roaring Twenties Popular Culture & the Changing Lives of Women (1920–1929)',
    enquiry: 'How far did 1920s jazz, cinema, and ‘flapper’ fashions genuinely liberate American women?',
    datesBadge: '1920–1929',
    topicLabel: 'Part 1 (KT1): American People and the ‘Boom’, 1920–1929',
    specification_anchor:
      '1.2 Social and cultural developments: popular culture and entertainment: jazz, cinema (talkies), radio, sport, and the motor car; changing lives of women: ‘flappers’, new jobs, and the contrast between urban freedom and rural or working-class reality.',
    learning_objective:
      'Analyse how jazz, cinema, radio, sport, and the motor car shaped 1920s popular culture and evaluate how far women’s lives changed between urban ‘flappers’ and rural or working-class reality.',
    banner_image: '/images/aqa_america_opportunity/l02_banner_jazz_band_1920s.jpg',
    banner_caption:
      '1924 printed poster advertising King Oliver’s Chicago jazz orchestra, showcasing the Black southern roots of 1920s American popular music (Public Domain).',
    cameo_image: '/images/aqa_america_opportunity/l02_cameo_radio_listeners_1920s.jpg',
    cameo_caption:
      '1922 archival photograph of an actress tuning into an early valve radio set as commercial broadcasting swept American parlours (LOC, Public Domain).',
    bridges: ['Jazz Age', 'Talkies & Radio', 'Sport & Cars', 'Flapper Freedom', 'Rural Limits'],
    stages: [
      {
        stage: 1,
        date: '1920–1929',
        title: 'The Jazz Age, Cinema & ‘Talkies’',
        tag: '🎷 JAZZ & HOLLYWOOD',
        actor: 'Black Jazz Pioneers, Hollywood Studios & 100m Moviegoers',
        trigger: 'The Jazz Singer (1927), ushering in synchronised sound "talkies".',
        desc: 'popular culture • entertainment • jazz • cinema • talkies',
        connective:
          'United city crowds around shared Hollywood stars and African American musical rhythms for the first time.',
        question: 'How did jazz and cinema transform popular culture in the 1920s?',
        level_4:
          'Black musicians carried jazz from New Orleans to Chicago and Harlem, while Hollywood’s silent films and 1927 sound talkies drew over 100 million weekly cinema tickets by 1929.',
        image: '/images/aqa_america_opportunity/l02_b1_jazz_singer_cinema_1927.jpg',
        image_alt: '1927 colour lobby poster for Warner Bros. The Jazz Singer featuring Al Jolson and chorus dancers',
        caption: 'Original 1927 lobby card for The Jazz Singer, Hollywood’s breakthrough sound film ("talkie") that transformed American cinema (Public Domain).',
        vss_stat: '100m Weekly Tickets • 1927 Talkies',
        vss_html:
          'Black pioneers drove the <strong>jazz</strong> craze while Hollywood <strong>cinema</strong> introduced sound <strong>talkies</strong> in 1927, drawing 100 million weekly viewers.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Rising city wages and shorter working hours sparked a vibrant explosion in <strong>popular culture</strong> and commercial <strong>entertainment</strong>. African American musicians migrating north carried <strong>jazz</strong> from New Orleans into Chicago dance halls and New York’s Harlem Renaissance. Trailblazers such as King Oliver, Louis Armstrong, Bessie Smith, and Duke Ellington electrified youth with upbeat rhythms, though segregated clubs often barred Black listeners from white audiences.',
          '<span class="para-ref">[1.2]</span> Simultaneously, Hollywood became the world’s film capital. Weekly <strong>cinema</strong> attendance doubled from fifty million in 1920 to over one hundred million by 1929. Audiences adored silent stars like Charlie Chaplin and Rudolph Valentino. Then Warner Brothers released <em>The Jazz Singer</em> in 1927, launching synchronised sound <strong>talkies</strong> that set national standards in fashion, slang, and romance.',
        ],
      },
      {
        stage: 2,
        date: '1920–1929',
        title: 'Radio, Spectator Sport & the Motor Car',
        tag: '📻 RADIO, BASEBALL & FREEDOM',
        actor: 'NBC/CBS Broadcasters, Babe Ruth & Weekend Motorists',
        trigger: '600 Radio Stations & 10m Radio Sets, beaming sport and jazz nationwide.',
        desc: 'radio • sport • motor car • national culture',
        connective:
          'Connected isolated towns to coast-to-coast broadcasts while giving young people weekend mobility in cars.',
        question: 'In what ways did radio, sport, and the motor car change leisure habits?',
        level_4:
          'Over 600 radio stations broadcast live sport and jazz into 10 million living rooms, turning stars like Babe Ruth into national idols, while the affordable motor car gave teenagers and families unprecedented weekend freedom.',
        image: '/images/aqa_america_opportunity/l02_b2_babe_ruth_baseball.jpg',
        image_alt: 'Archival 1920s photograph of baseball slugger Babe Ruth standing alongside manager John McGraw in front of the dugout',
        caption: 'New York Yankees star Babe Ruth (left) with manager John McGraw; radio and newspapers turned baseball into America’s mass obsession (LOC, Public Domain).',
        vss_stat: '10m Radio Sets • 600+ Stations',
        vss_html:
          'Coast-to-coast <strong>radio</strong> turned <strong>sport</strong> heroes like Babe Ruth into national idols, while the <strong>motor car</strong> gave Americans new mobility.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Before 1920, scarcely anyone owned a wireless; by 1929, ten million households gathered nightly around a family <strong>radio</strong>. After Pittsburgh’s KDKA aired the first commercial broadcast in 1920, over six hundred stations sprang up, linking into national networks like NBC. Families heard jazz concerts, election speeches, and soap advertisements simultaneously from Maine to California.',
          '<span class="para-ref">[2.2]</span> Radio and cheap newspapers turned professional <strong>sport</strong> into a booming national pastime. Baseball slugger Babe Ruth packed Yankee Stadium while boxing’s Jack Dempsey drew million-dollar gates. Meanwhile, the affordable <strong>motor car</strong> transformed leisure completely: millions escaped strict parental supervision on weekend drives to dance halls, roadside cafés, and suburban beaches.',
        ],
      },
      {
        stage: 3,
        date: '1920–1929',
        title: 'The Vote & New Jobs for Urban Women',
        tag: '🗳️ 19TH AMENDMENT & WORK',
        actor: 'Nineteenth Amendment Voters, Typists & Switchboard Operators',
        trigger: '19th Amendment (1920) & Office Expansion, lifting female workers to 10.6 million.',
        desc: 'changing lives of women • 19th Amendment • new jobs • office work',
        connective:
          'Gave single urban women independent wages and legal voting rights, though senior leadership remained blocked.',
        question: 'What political and employment gains did women make in the 1920s?',
        level_4:
          'The 19th Amendment (1920) granted women the vote nationwide, and new jobs in offices, shops, and telephone exchanges lifted working women by 25% to 10.6 million—though pay stayed lower than men’s.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive Gender Comparison',
          title: 'Women in the 1920s: Breakthroughs vs Persistent Barriers',
          default_index: 0,
          caption: 'Compare the new freedoms won by young urban women against the limits most women still faced.',
          so_what: 'While voting rights and white-collar office jobs changed life for young city women, low pay, marriage bars, and rural poverty limited true equality.',
          steps: [
            {
              tab_label: '1. The Vote',
              date: 'August 1920',
              badge: '19th Amendment',
              color: '#0284c7',
              title: 'Political Rights — With Mixed Turnout',
              prose: 'The 19th Amendment finally won women the federal vote in 1920, yet many women voted like their husbands, and Black women in the South remained blocked by Jim Crow laws.',
            },
            {
              tab_label: '2. New Jobs',
              date: '10.6m Workers',
              badge: '+25% Growth',
              color: '#059669',
              title: 'Typists, Clerks & Shop Assistants',
              prose: 'Expanding corporations hired millions of women as typists, secretaries, switchboard operators, and shop clerks, giving single city women an independent paycheque.',
            },
            {
              tab_label: '3. Wage Gap',
              date: 'Unequal Pay',
              badge: 'Marriage Bars',
              color: '#b45309',
              title: 'Lower Pay & Sacking Upon Marriage',
              prose: 'Women earned roughly half to two-thirds of male wages for identical work, and schools or offices frequently forced female staff to resign once they married.',
            },
            {
              tab_label: '4. Rural Reality',
              date: 'Farm & Mill',
              badge: 'No Electricity',
              color: '#dc2626',
              title: 'Rural Wives & Working-Class Mothers',
              prose: 'Outside big cities, millions of farm wives lacked electricity and running water, scrubbing laundry by hand and working beside husbands through falling crop prices.',
            },
          ],
        },
        vss_img: '/images/aqa_america_opportunity/l02_src_c_women_typists_1920s.jpg',
        vss_stat: '1920 Vote • 10.6m Female Workers',
        vss_html:
          'The 19th Amendment and <strong>new jobs</strong> in offices and shops expanded the <strong>changing lives of women</strong>, though pay stayed unequal.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> In August 1920, the Nineteenth Amendment finally granted American women the right to vote after decades of suffrage campaigning. Alongside legal citizenship came sweeping shifts in employment. Expanding corporate headquarters, banks, and department stores created millions of <strong>new jobs</strong> for women as typists, stenographers, telephone operators, teachers, and retail clerks.',
          '<span class="para-ref">[3.2]</span> Between 1920 and 1929, the number of employed women rose by a quarter to 10.6 million. Earning their own wages gave young, unmarried city women real financial independence to rent flats and choose partners freely. Yet sharp limits endured: female staff earned far less than men, rarely reached management, and Southern Jim Crow states still blocked Black women from voting.',
        ],
      },
      {
        stage: 4,
        date: '1920–1929',
        title: '‘Flappers’ & Urban Social Freedom',
        tag: '💃 THE FLAPPER REBELLION',
        actor: 'Young Urban Flappers, Clara Bow & Traditionalist Critics',
        trigger: 'Bobbed Hair, Short Skirts & Jazz Clubs, defying pre-war chaperones.',
        desc: 'flappers • urban freedom • divorce rate • traditionalists',
        connective:
          'Shattered Victorian dress and courtship rules in big cities while provoking outrage from rural churches.',
        question: 'How did ‘flappers’ challenge traditional expectations of women in cities?',
        level_4:
          'Wealthier young urban women called ‘flappers’ cut their hair short, wore knee-length dresses, smoked and drank in speakeasies, drove cars unchaperoned, and demanded equal social freedom—doubling divorce rates compared with 1914.',
        image: '/images/aqa_america_opportunity/l02_b4_flappers_1920s.jpg',
        image_alt: '1927 studio portrait of Hollywood star Clara Bow with short bobbed hair and evening dress, iconic symbol of the 1920s flapper',
        caption: 'Hollywood actress Clara Bow (1927), whose films popularised the bold, independent ‘flapper’ look across urban America (Public Domain).',
        vss_stat: 'Bobbed Hair • Speakeasies • 2× Divorces',
        vss_html:
          'Urban <strong>‘flappers’</strong> shocked traditionalists with short skirts, jazz clubs, and unchaperoned <strong>urban freedom</strong>, doubling divorce rates.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> For young, mostly middle-class city women, the 1920s brought dramatic personal liberation. Nicknamed <strong>‘flappers’</strong>, fashionable young women ditched stiff corsets and floor-length skirts for knee-length dresses, bobbed hair, lipstick, and high heels. Inspired by film stars like Clara Bow, flappers danced the Charleston in crowded jazz clubs and drove out alone without family chaperones.',
          '<span class="para-ref">[4.2]</span> Flappers openly smoked cigarettes, drank illegal cocktails in speakeasies, and discussed romance freely—pushing the national divorce rate to double its 1914 level by 1929. Yet this bold <strong>urban freedom</strong> sparked fierce backlash. Rural Protestant ministers and groups like the Anti-Flirt League condemned short skirts and jazz dancing as reckless immorality destroying American family life.',
        ],
      },
      {
        stage: 5,
        date: '1920–1929',
        title: 'Urban Freedom vs Rural & Working-Class Reality',
        tag: '🏠 THE REALITY FOR MOST WOMEN',
        actor: 'Farm Wives, Immigrant Factory Women & Black Domestic Workers',
        trigger: 'Rural Poverty & Unwired Homes, keeping most women tied to heavy labour.',
        desc: 'contrast • urban freedom • rural • working-class reality',
        connective:
          'Exposed that flapper glamour touched mainly affluent city youth while most mothers and rural women worked tirelessly.',
        question: 'Why did rural and working-class women experience far less freedom than ‘flappers’?',
        level_4:
          'While wealthy urban flappers enjoyed cinema and jazz clubs, rural farm wives lacked electricity and running water, and working-class, immigrant, and Black women endured low-paid mill or domestic drudgery.',
        image: '/images/aqa_america_opportunity/l02_ex_charleston_dancers_1920s.jpg',
        image_alt: 'Archival 1920s photograph of two young flappers dancing the Charleston on a Washington rooftop with the Capitol dome behind',
        caption: 'Two young flappers dancing the Charleston in Washington, D.C.—a carefree lifestyle far beyond the reach of poor rural and working-class women (LOC, Public Domain).',
        vss_stat: '85% Rural Farms Had No Electricity',
        vss_html:
          'A sharp <strong>contrast</strong> separated glossy <strong>urban freedom</strong> from harsh <strong>rural or working-class reality</strong>, where millions lacked electricity or leisure.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Looking closely at everyday evidence reveals a sharp <strong>contrast</strong> between glossy magazine <strong>urban freedom</strong> and <strong>rural or working-class reality</strong>. Flapper fashion required spare cash, leisure hours, and city anonymity. Across America’s vast countryside, eighty-five per cent of farmsteads still had no electricity or indoor plumbing in 1929, leaving farm wives hauling well water and scrubbing laundry over wood stoves.',
          '<span class="para-ref">[5.2]</span> Working-class immigrant mothers in eastern tenements and African American women in both North and South faced equally hard lives. Forced into exhausting textile mills, sweatshops, or white families’ kitchens for low wages, they lacked time or money for jazz clubs. Consequently, most married women remained defined primarily as dutiful homemakers.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'King Oliver & Louis Armstrong Radio Broadcast Poster (1924)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l02_ex_jazz_broadcast_1924.jpg',
        image_alt: '1924 newspaper clipping advertising a WGAZ radio broadcast featuring King Oliver’s Creole Jazz Band and Louis Armstrong',
        caption: '1924 newspaper notice promoting a live radio broadcast by Black jazz pioneers King Oliver and Louis Armstrong (Public Domain).',
        provenance: 'Newspaper radio programme notice for Station WGAZ, April 1924.',
        question_badge: 'Cultural Change',
        question: 'What does Source A show about how radio and jazz reshaped American entertainment in the 1920s?',
        model_answer:
          'Source A shows that commercial radio stations broadcast Black jazz musicians such as King Oliver and Louis Armstrong directly into ordinary households, turning regional city music into national mass entertainment.',
        context:
          'By 1929, national radio networks reached over 40 million listeners nightly, blending music, sports commentaries, and advertising across state borders.',
        discussion_prompt:
          'Why did broadcasting Black jazz over radio transform youth culture even while segregation laws remained strictly enforced in public venues?',
      },
      {
        letter: 'B',
        title: 'Earle Theatre Marquee in Washington, D.C.',
        type: 'image',
        image: '/images/aqa_america_opportunity/l02_src_b_silent_movie_theatre.jpg',
        image_alt: 'Archival architectural photograph of the ornate stone Warner Bros. Earle Theatre marquee in Washington, D.C.',
        caption: 'Warner Bros. Earle Theatre, one of the grand "picture palaces" built in American cities during the 1920s cinema boom (HABS/LOC, Public Domain).',
        provenance: 'Historic American Buildings Survey photograph of the Earle Theatre, Washington, D.C.',
        question_badge: 'Source Inference',
        question: 'What can historians infer from Source B about the scale and appeal of 1920s cinema?',
        model_answer:
          'From the grand stone facade and illuminated marquee in Source B, historians can infer that studios spent heavily on luxurious "picture palaces" to attract huge middle- and working-class audiences every week.',
        context:
          'Following the 1927 release of The Jazz Singer, cinemas rushed to wire halls for sound, pushing weekly ticket sales above 100 million by 1929.',
        discussion_prompt:
          'Why might strict religious leaders have feared the influence of Hollywood "picture palaces" on young Americans?',
      },
      {
        letter: 'C',
        title: 'Female Telephone Switchboard Operators (1927)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l02_src_c_women_typists_1920s.jpg',
        image_alt: '1927 archival photograph showing a long row of young women wearing headsets operating a telephone switchboard',
        caption: 'Women working side by side at the Chesapeake and Potomac Telephone Company switchboard in April 1927 (NARA, Public Domain).',
        provenance: 'U.S. Department of Labor Women’s Bureau photograph, 7 April 1927.',
        question_badge: 'Women’s Employment',
        question: 'What opportunities and limits for 1920s working women are visible in Source C?',
        model_answer:
          'Source C shows that expanding telephone and office firms gave young women clean, salaried white-collar jobs outside domestic service, yet every operator sits in a regimented row supervised under strict rules.',
        context:
          'Roughly 2 million extra women entered paid work during the 1920s, mainly in clerical, teaching, nursing, and switchboard posts, while earning roughly half male industrial pay.',
        discussion_prompt:
          'How did earning a weekly paycheque at a switchboard change a young woman’s choices at home compared with her mother’s generation?',
      },
      {
        letter: 'D',
        title: 'A 1920s Flapper Defends Her Freedom (1922)',
        type: 'text',
        quote:
          'We cut our hair short because it is cool and practical, we earn our own typing wages, and we refuse to wait behind velvet curtains for a chaperone before going to a dance or a cinema show.',
        provenance: 'Adapted from a young New York office clerk’s letter published in a national magazine debate on the "Modern Girl", 1922.',
        question_badge: 'Author’s Purpose',
        question: 'What attitudes towards traditional society does the writer express in Source D?',
        model_answer:
          'The writer openly rejects Victorian chaperones and restrictive dress codes, linking her financial independence from typing wages directly to her right to choose modern leisure freely.',
        context:
          'Conservative newspapers and rural moral leagues regularly attacked flappers, claiming short skirts and speakeasy visits threatened Christian marriage.',
        discussion_prompt:
          'Why might a rural mother in Kansas or a Black mill hand in Georgia disagree with the writer’s view of 1920s womanhood?',
      },
      {
        letter: 'E',
        title: 'Washing Laundry by Hand in a Working-Class Kitchen',
        type: 'image',
        image: '/images/aqa_america_opportunity/l02_src_e_rural_farm_woman.jpg',
        image_alt: 'Archival documentary photograph of a working-class African American woman bending over a metal washtub scrubbing laundry inside a modest kitchen lit by oil lamps',
        caption: 'Woman washing clothes by hand in a kitchen lacking electric appliances—reflecting the daily reality for poor rural and Black households (LOC, Public Domain).',
        provenance: 'Library of Congress documentary photograph of domestic labour in a non-electrified home.',
        question_badge: 'Typicality & Limits',
        question: 'Why does Source E remind historians not to exaggerate the ‘flapper’ image of the 1920s?',
        model_answer:
          'Source E shows exhausting manual housework without electric machines in a modest kitchen, proving that poverty, race, and rural isolation kept millions of women locked out of carefree flapper leisure.',
        context:
          'Even by 1930, over 85% of rural farms lacked electricity, and nearly 90% of employed Black women worked in low-paid farm labour or white households’ domestic service.',
        discussion_prompt:
          'Using Sources C, D, and E together, what verdict would you reach on how far women’s lives truly changed in the 1920s?',
      },
    ],
    vocab: [
      { term: 'Popular culture', definition: 'Mass entertainment enjoyed by ordinary people, including cinema, jazz music, radio broadcasts, and spectator sport.' },
      { term: 'Jazz', definition: 'Lively improvised music rooted in African American communities in New Orleans that swept 1920s dance halls and radio.' },
      { term: 'Talkies', definition: 'Motion pictures with synchronised spoken dialogue and music, launched in 1927 by The Jazz Singer.' },
      { term: 'Flappers', definition: 'Young, mostly middle-class urban women in the 1920s who wore short skirts, bobbed hair, and rejected traditional rules.' },
      { term: 'Nineteenth Amendment', definition: 'The 1920 constitutional change that guaranteed American women the right to vote across the United States.' },
      { term: 'Urban freedom', definition: 'Greater independence in work, fashion, cars, and nightlife enjoyed primarily by young women in large northern cities.' },
      { term: 'Working-class reality', definition: 'Low pay, heavy manual or domestic labour, and lack of electric appliances faced by poorer urban and minority women.' },
      { term: 'Traditionalists', definition: 'Conservative and rural Americans who opposed jazz, short skirts, and modern city morals as threats to family values.' },
    ],
    vocab_cloze_text:
      'In the 1920s, vibrant [Popular culture] centred on African American [Jazz] rhythms and Hollywood sound [Talkies]. After winning the vote under the [Nineteenth Amendment], stylish [Flappers] embraced new [Urban freedom] in cities. Yet strict [Traditionalists] opposed these changes, and hard [Working-class reality] kept millions of poorer and rural women far from flapper glamour.',
    do_now: [
      { stage: 1, question: 'From Lesson 1: Which Detroit manufacturer used the moving assembly line to cut Model T prices to $295?', answer: 'Henry Ford', explanation: 'Ford’s mass-production system transformed car ownership across America.' },
      { stage: 2, question: 'From Lesson 1: What payment method allowed 1920s shoppers to buy goods in monthly instalments?', answer: 'Hire purchase', explanation: 'Eight out of ten radios were bought on hire purchase credit.' },
      { stage: 3, question: 'From Lesson 1: Which 1922 law placed steep tariffs on foreign imports?', answer: 'The Fordney-McCumber Tariff', explanation: 'Republican tariffs protected US factories but hurt farm exports.' },
      { stage: 4, question: 'From Lesson 1: Why did American wheat farmers lose half their income after 1920?', answer: 'Overproduction and falling prices', explanation: 'European farm recovery created surpluses that crashed crop prices.' },
      { stage: 5, question: 'From Lesson 1: Roughly what percentage of US families lived below the poverty line in 1929?', answer: 'Forty-two per cent', explanation: 'Extreme inequalities of wealth left nearly half the population in hardship.' },
    ],
    quiz: [
      { stage: 1, q: 'From which American city did jazz music originate before spreading north in the 1920s?', options: ['Boston', 'New Orleans', 'Seattle', 'Pittsburgh'], a: 'New Orleans', explanation: 'African American musicians carried jazz from New Orleans up the Mississippi to Chicago and New York.' },
      { stage: 1, q: 'Which 1927 Hollywood film introduced synchronised spoken dialogue and launched the era of "talkies"?', options: ['Modern Times', 'The Jazz Singer', 'Gone with the Wind', 'Metropolis'], a: 'The Jazz Singer', explanation: 'Warner Bros.’ The Jazz Singer (1927) ended the silent era and boosted cinema attendance.' },
      { stage: 1, q: 'Roughly how many cinema tickets were Americans buying every week by 1929?', options: ['Five million', 'Twenty million', 'Over one hundred million', 'Five hundred million'], a: 'Over one hundred million', explanation: 'Cinema became America’s favourite mass entertainment across towns and cities.' },
      { stage: 1, q: 'Which famous New York neighbourhood became the centre of Black arts, literature, and jazz in the 1920s?', options: ['Harlem', 'Wall Street', 'Levittown', 'Hollywood'], a: 'Harlem', explanation: 'The Harlem Renaissance showcased poets, painters, and jazz icons like Duke Ellington.' },
      { stage: 2, q: 'Approximately how many American households owned a radio set by 1929?', options: ['Two hundred thousand', 'One million', 'Ten million', 'Fifty million'], a: 'Ten million', explanation: 'Radio exploded from a handful of sets in 1920 to ten million homes by 1929.' },
      { stage: 2, q: 'Which baseball superstar helped turn spectator sport into a nationwide 1920s obsession?', options: ['Babe Ruth', 'Jack Dempsey', 'Henry Ford', 'Al Jolson'], a: 'Babe Ruth', explanation: 'Yankees home-run king Babe Ruth thrilled stadium crowds and radio listeners alike.' },
      { stage: 2, q: 'What was the name of the first major commercial US radio station launched in Pittsburgh in 1920?', options: ['NBC', 'KDKA', 'BBC', 'WGAZ'], a: 'KDKA', explanation: 'KDKA’s 1920 election broadcast sparked a boom of over six hundred stations.' },
      { stage: 2, q: 'How did the affordable motor car change social life for young Americans in the 1920s?', options: ['It stopped teenagers from visiting dance halls', 'Escaped strict parental supervision on weekend drives', 'It closed all cinemas in cities', 'It ended radio broadcasting'], a: 'Escaped strict parental supervision on weekend drives', explanation: 'Cars enabled independent dating, weekend trips, and suburban growth.' },
      { stage: 3, q: 'What crucial political right did the Nineteenth Amendment grant women in August 1920?', options: ['Equal factory wages by law', 'The right to vote', 'Free college education', 'Guaranteed seats in the Senate'], a: 'The right to vote', explanation: 'After decades of suffrage protests, the 19th Amendment won women federal voting rights.' },
      { stage: 3, q: 'By how much did the number of women in paid employment grow during the 1920s?', options: ['It fell by half', 'It grew by 25% to 10.6 million workers', 'It stayed strictly below one million', 'Only married women were hired'], a: 'It grew by 25% to 10.6 million workers', explanation: 'Expanding offices and shops created 2 million new clerical and retail jobs for women.' },
      { stage: 3, q: 'What types of "new jobs" opened widely to young unmarried city women in the 1920s?', options: ['Coal mining and steel smelting', 'Typists, secretaries, telephone operators, and shop clerks', 'Federal judges and Senate leaders', 'Shipyard welders and pilots'], a: 'Typists, secretaries, telephone operators, and shop clerks', explanation: 'White-collar corporate growth relied heavily on lower-paid young female clerks.' },
      { stage: 3, q: 'What major obstacles continued to limit women’s equality in the 1920s?', options: ['Women were banned from owning radios', 'Earned less than men and Jim Crow blocked voting', 'All colleges closed to female students', 'Women were barred from typing'], a: 'Earned less than men and Jim Crow blocked voting', explanation: 'Unequal pay scales and Southern segregation denied full equality to many women.' },
      { stage: 4, q: 'Which bold urban lifestyle did young 1920s ‘flappers’ famously adopt?', options: ['Floor-length Victorian dresses and strict chaperones', 'Short skirts, bobbed hair, makeup, jazz dancing, and smoking', 'Total refusal to attend cinemas or clubs', 'Joining rural farming collectives'], a: 'Short skirts, bobbed hair, makeup, jazz dancing, and smoking', explanation: 'Flappers rejected pre-war modesty rules to assert social and personal freedom.' },
      { stage: 4, q: 'Which Hollywood actress became the famous screen symbol of the 1920s ‘flapper’?', options: ['Clara Bow', 'Dorothea Lange', 'Betty Friedan', 'Rosa Parks'], a: 'Clara Bow', explanation: 'Clara Bow’s energetic roles turned flapper fashion into a national youth craze.' },
      { stage: 4, q: 'How did the US divorce rate change between 1914 and 1929?', options: ['It vanished completely', 'Doubled its 1914 level by 1929', 'It was outlawed by the Supreme Court', 'It remained unchanged'], a: 'Doubled its 1914 level by 1929', explanation: 'Greater financial and social independence encouraged more women to leave unhappy marriages.' },
      { stage: 4, q: 'How did rural traditionalists and church groups react to flapper culture?', options: ['They funded free jazz clubs in every village', 'They condemned short skirts, speakeasies, and dancing as immoral', 'They abolished the 19th Amendment', 'They banned radio sets across New York'], a: 'They condemned short skirts, speakeasies, and dancing as immoral', explanation: 'Groups like the Anti-Flirt League fought back against urban youth rebellion.' },
      { stage: 5, q: 'What percentage of American rural farms still lacked electricity by 1929?', options: ['Ten per cent', 'Twenty-five per cent', 'Over eighty-five per cent', 'Zero per cent'], a: 'Over eighty-five per cent', explanation: 'Rural electrification did not reach most farmsteads until the 1930s New Deal.' },
      { stage: 5, q: 'Why could most rural and working-class women not live like magazine flappers?', options: ['Flapper dresses were illegal in small towns', 'Lacked spare cash, leisure hours, and city anonymity', 'Women were banned from riding in cars outside New York', 'Rural churches owned all cinemas'], a: 'Lacked spare cash, leisure hours, and city anonymity', explanation: 'Low wages and manual housework kept poorer and rural women tied to daily survival.' },
      { stage: 5, q: 'Where were many working-class immigrant and Black women forced to work in the 1920s?', options: ['Wall Street stockbroker offices', 'Exhausting textile mills, sweatshops, or white families’ kitchens', 'Hollywood film studios', 'Automobile assembly lines'], a: 'Exhausting textile mills, sweatshops, or white families’ kitchens', explanation: 'Hard manual or domestic labour left little money or time for jazz clubs.' },
      { stage: 5, q: 'What basic home comforts did eighty-five per cent of rural farms still lack in 1929?', options: ['Telephones and garages', 'Electricity and indoor plumbing', 'Wooden barns and wells', 'Kitchen wood stoves'], a: 'Electricity and indoor plumbing', explanation: 'Farm wives still hauled well water and scrubbed laundry over wood stoves.' },
    ],
    exam_practice: {
      interpretations: {
        interp_a: {
          author: 'A Fashion Journalist in New York (1928)',
          provenance: 'Adapted from a 1928 lifestyle column in a New York women’s magazine celebrating the "Modern American Girl".',
          text: 'Never before has the American woman enjoyed such glorious freedom. Earning good wages in gleaming city offices, millions of smartly bobbed flappers cast off Victorian corsets, drive their own cars, dance nightly to jazz, and cast their ballots as full citizens.',
        },
        interp_b: {
          author: 'Modern Social Historian (2019)',
          provenance: 'Adapted from a 2019 academic history of American women between the wars, based on US Census employment and rural household surveys.',
          text: 'Flapper glamour captured magazine covers but masked harsh limits for most American women. Outside wealthy big-city youth, eighty-five per cent of farm wives lived without electricity, working women earned barely half male wages, and Black women faced relentless segregation and domestic drudgery.',
        },
      },
      q1: {
        question: 'How does Interpretation B differ from Interpretation A about the lives of American women in the 1920s? Explain your answer based on what it says in Interpretations A and B. [4 marks]',
        tier_l1:
          'Interpretation A says women in the 1920s had great freedom and good office jobs. Interpretation B disagrees and says most women had hard lives without electricity.',
        tier_l2:
          'Interpretation A claims women enjoyed "glorious freedom" with good office wages, flapper fashion, cars, and voting rights. By contrast, Interpretation B argues this glamour hid "harsh limits" for most women, pointing to rural farms lacking electricity, low pay, and racial segregation.',
        tier_l4:
          '<p>Interpretation A presents 1920s womanhood as a story of exciting liberation, claiming women earned "good wages in gleaming city offices", wore smart flapper styles, drove cars, and voted as "full citizens". By contrast, Interpretation B directly contradicts this rosy picture, arguing that flapper glamour "masked harsh limits for most American women". Instead of universal office wealth and freedom, Interpretation B highlights rural poverty without electricity, women earning "barely half male wages", and "relentless segregation and domestic drudgery" endured by Black women.</p>',
      },
      q2: {
        question: 'Why might the authors of Interpretations A and B have a different interpretation about the lives of American women in the 1920s? Explain your answer using Interpretations A and B and your contextual knowledge. [4 marks]',
        tier_l1:
          'Interpretation A was written by a New York magazine writer in 1928 who wanted to sell magazines to city women. Interpretation B is by a modern historian in 2019 who looked at census records.',
        tier_l2:
          'The author of Interpretation A wrote for a glossy New York women’s magazine in 1928 to appeal to fashionable urban readers buying clothes and cinema tickets, so she focused on affluent city flappers. Conversely, the historian in Interpretation B wrote with hindsight in 2019 using nationwide US Census and rural surveys, uncovering poorer rural and minority women ignored by 1920s magazines.',
        tier_l4:
          '<p>The two authors differ because of their contrasting audiences, sources, and dates. Writing in 1928 for a glossy New York women’s magazine, the fashion journalist in Interpretation A aimed to flatter and entertain affluent urban shoppers, naturally spotlighting glamorous young city flappers who bought advertised clothes and cinema tickets. Conversely, the modern social historian wrote Interpretation B in 2019 with historical detachment, drawing on nationwide US Census wage data and rural surveys to expose the poverty, wage gaps, and racial barriers hidden outside wealthy cities.</p>',
      },
      q3: {
        question: 'Which interpretation gives the more convincing opinion about the lives of American women in the 1920s? Explain your answer based on your contextual knowledge and what it says in Interpretations A and B. [8 marks]',
        tier_l1:
          'Interpretation B is more convincing because most women lived on poor farms or worked hard in low-paid jobs, whereas only rich young city women could afford to be flappers.',
        tier_l2:
          'Interpretation A is partly convincing because the 1920 Nineteenth Amendment gave women the vote, women’s employment grew by 25% to 10.6 million in offices and shops, and urban flappers danced to jazz. However, Interpretation B is much more convincing overall because 85% of rural farms lacked electricity, women earned far less than men and faced marriage bars, and Black women in the South were still blocked from voting.',
        tier_l4:
          '<p>Interpretation A captures genuine breakthroughs for young urban women during the 1920s. Following the Nineteenth Amendment in August 1920, women gained federal voting rights, while corporate expansion created two million new jobs for typists, telephone operators, and shop clerks, lifting female employment to 10.6 million. In cities, middle-class flappers like Clara Bow’s cinema fans genuinely cast off Victorian chaperones, embraced jazz clubs, and doubled the national divorce rate by 1929. Yet Interpretation A exaggerates by treating wealthy city youth as representative of all women.</p><p>Interpretation B is therefore far more convincing because nationwide facts confirm how narrow those freedoms remained. Over eighty-five per cent of rural farms had no electricity or indoor plumbing, keeping millions of farm wives tied to gruelling manual chores amid falling crop prices. Even inside city offices, women earned roughly half to two-thirds of male wages and often faced marriage bars forcing them to quit upon wedding. Moreover, Jim Crow laws stripped Black southern women of the vote while confining nearly ninety per cent of working Black women to low-paid domestic or farm labour. Interpretation B rightly weighs both urban glamour and deep everyday limits.</p>',
      },
      q4: {
        question: 'Describe two ways in which popular culture changed in the United States during the 1920s. [4 marks]',
        feature1_model:
          'One major change was the explosive growth of cinema and sound "talkies". Weekly ticket sales doubled to over one hundred million by 1929 after Warner Brothers released The Jazz Singer in 1927.',
        feature2_model:
          'A second change was the nationwide spread of commercial radio and jazz. By 1929, ten million homes owned radios tuning into over six hundred stations broadcasting live baseball and Black jazz pioneers like Louis Armstrong.',
      },
      q6: {
        question: 'Which of the following was more important in changing the lives of American women in the 1920s: • new jobs and the vote • the ‘flapper’ lifestyle and popular culture? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['new jobs and the vote', 'the ‘flapper’ lifestyle and popular culture'],
        tier_l1:
          'New jobs let women earn money as typists and the vote gave them rights in 1920. Flappers also wore short skirts and went to jazz clubs and cinemas.',
        tier_l2:
          'New jobs and the vote gave women practical power because the 1920 Nineteenth Amendment won federal voting rights and female employment rose 25% to 10.6 million in offices and shops, giving single women their own money. Meanwhile, the flapper lifestyle and popular culture—driven by jazz, cinema stars like Clara Bow, and motor cars—shattered strict Victorian rules on dress and dating in cities.',
        tier_l4:
          '<p>New jobs and the vote laid the essential practical and legal foundations for female independence during the 1920s. Winning the Nineteenth Amendment in August 1920 finally made women equal federal citizens across most states, though Jim Crow laws continued blocking Black women in the South. Simultaneously, expanding offices and retail chains created two million new jobs for typists, switchboard operators, and clerks, lifting female employment by a quarter to 10.6 million. Even though women still earned far less than men and faced marriage bars, earning an independent weekly paycheque allowed single women to rent city flats and delay marriage.</p><p>By contrast, the ‘flapper’ lifestyle and popular culture transformed everyday social behaviour and expectations. Inspired by Hollywood talkies, stars like Clara Bow, and Harlem jazz clubs, young urban flappers cut their hair, wore knee-length dresses, smoked in speakeasies, and drove cars without chaperones, helping double the divorce rate by 1929. Yet flapper glamour reached mainly wealthier city youth while leaving eighty-five per cent of unwired farm wives and low-paid domestic workers untouched.</p><p>Overall, new jobs and the vote were more important in changing women’s lives. Without an independent wage from clerical or retail work, urban women could never have afforded cinema tickets, cars, or flapper clothes in the first place, and the Nineteenth Amendment created permanent constitutional rights that outlasted 1920s fashion.</p>',
      },
    },
    four_corners: {
      prompt: 'How far did the Roaring Twenties transform women’s lives?',
      corners: [
        { label: 'Flapper Revolution', summary: 'Bobbed hair, jazz clubs, cars, and doubled divorce rates.' },
        { label: 'Office Pay & Vote', summary: '19th Amendment plus 2 million new clerical and retail jobs.' },
        { label: 'Glass Ceiling', summary: 'Lower pay than men, marriage bars, and zero top roles.' },
        { label: 'Rural & Racial Gap', summary: '85% farms unwired; Black women confined to domestic work.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 3 (KT 1.3): Prohibition & Organised Crime (1920–1933)
  // ==========================================================================
  {
    id: 'aqa_america_opportunity_l03',
    num: '03',
    ktNum: 1,
    prefix: 'KT 1.3',
    thematic_strand: 'Moral Reform, Crime & Law Enforcement',
    title: 'KT 1.3: Prohibition, Speakeasies & Organised Crime: Why the ‘Noble Experiment’ Failed (1920–1933)',
    enquiry: 'Why did Prohibition fail to stop drinking and instead unleash organised crime across America?',
    datesBadge: '1920–1933',
    topicLabel: 'Part 1 (KT1): American People and the ‘Boom’, 1920–1929',
    specification_anchor:
      '1.3 Prohibition and organised crime: Prohibition (18th Amendment and Volstead Act): moral, religious, and wartime reasons for banning alcohol; speakeasies, bootleggers, Al Capone, the St Valentine’s Day Massacre, corruption, and why Prohibition failed (21st Amendment).',
    learning_objective:
      'Explain the moral, religious, and wartime causes of Prohibition (18th Amendment and Volstead Act), trace how speakeasies, bootleggers, Al Capone, and corruption undermined enforcement, and evaluate why the 21st Amendment repealed it.',
    banner_image: '/images/aqa_america_opportunity/l03_banner_pouring_liquor_prohibition.jpg',
    banner_caption:
      'New York City Deputy Police Commissioner John Leach watching agents empty confiscated alcohol barrels into a street sewer during Prohibition (LOC, Public Domain).',
    cameo_image: '/images/aqa_america_opportunity/l03_cameo_moonshine_still_seized.jpg',
    cameo_caption:
      'Internal Revenue Bureau officer beside a confiscated copper moonshine still at the US Treasury Department in 1921 (LOC, Public Domain).',
    bridges: ['Why Ban Drink?', 'Speakeasies', 'Bootleggers', 'Al Capone', '1933 Repeal'],
    stages: [
      {
        stage: 1,
        date: '1920',
        title: 'The 18th Amendment, Volstead Act & Reasons for Prohibition',
        tag: '🚫 THE NOBLE EXPERIMENT',
        actor: 'Anti-Saloon League, Protestant Churches & Congress',
        trigger: '18th Amendment & Volstead Act, outlawing drinks above 0.5% alcohol in January 1920.',
        desc: 'Prohibition • 18th Amendment • Volstead Act • moral • religious • wartime',
        connective:
          'Banned the manufacture, sale, and transport of alcohol nationwide while leaving millions of city drinkers angry.',
        question: 'Why did moral reformers win Prohibition in January 1920?',
        level_4:
          'Moral and religious pressure from rural Protestants, Anti-Saloon League campaigns against crime and family poverty, and wartime anti-German anger at brewers led Congress to ban alcohol via the 18th Amendment and Volstead Act.',
        image: '/images/aqa_america_opportunity/l03_b1_dry_agents_barrels.jpg',
        image_alt: 'Archival 1921 photograph of federal Prohibition agents using an axe to smash wooden liquor barrels into a street drain while crowds watch',
        caption: 'Federal agents axing seized liquor barrels into a city street drain in July 1921 under the Volstead Act (LOC, Public Domain).',
        vss_stat: '18th Amendment • >0.5% Alcohol Banned',
        vss_html:
          '<strong>Moral</strong>, <strong>religious</strong>, and <strong>wartime</strong> pressure passed <strong>Prohibition</strong> via the <strong>18th Amendment</strong> and 1919 <strong>Volstead Act</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> In January 1920, the United States launched a sweeping social experiment called <strong>Prohibition</strong>. Under the <strong>18th Amendment</strong> and its enforcement law, the <strong>Volstead Act</strong>, making, selling, or transporting any drink containing over 0.5 per cent alcohol became illegal. Supporters hailed this ban—nicknamed the "Noble Experiment"—as a triumph for clean living.',
          '<span class="para-ref">[1.2]</span> Three powerful motives drove the ban. First, <strong>moral</strong> reformers and women’s temperance groups blamed saloons for domestic violence, missed factory shifts, and wasted family pay. Second, rural <strong>religious</strong> campaigners in the Anti-Saloon League saw drinking as sinful immigrant city vice. Third, <strong>wartime</strong> patriotism during 1917–18 branded German-American brewers like Pabst and Busch unpatriotic while arguing grain was needed for Allied soldiers’ bread.',
        ],
      },
      {
        stage: 2,
        date: '1920–1929',
        title: 'Speakeasies, Bootleggers & Homemade Moonshine',
        tag: '🥃 ILLEGAL DRINKING',
        actor: 'Speakeasy Owners, Rum-Runners & Federal Prohibition Agents',
        trigger: 'Mass Public Disobedience, supporting 32,000 hidden New York speakeasies.',
        desc: 'speakeasies • bootleggers • moonshine • smuggling',
        connective:
          'Turned millions of respectable citizens into regular lawbreakers while flooding gangs with untaxed cash.',
        question: 'How did speakeasies and bootleggers keep illegal alcohol flowing across America?',
        level_4:
          'Millions ignored the ban by visiting secret password-protected speakeasies, buying smuggled liquor from rum-running bootleggers across Canadian and coastal borders, or brewing toxic homemade moonshine in backyard stills.',
        image: '/images/aqa_america_opportunity/l03_b2_speakeasy_or_rumrunner.jpg',
        image_alt: 'Archival 1922 photograph of a police officer standing beside a wrecked rum-runner car surrounded by crates of seized bootleg moonshine',
        caption: 'Police officer beside a wrecked bootlegger’s car packed with smuggled cases of liquor in 1922 (LOC, Public Domain).',
        vss_stat: '32,000 NYC Speakeasies • Rum-Runners',
        vss_html:
          'Secret <strong>speakeasies</strong>, border-crossing <strong>bootleggers</strong>, and homemade moonshine stills kept millions drinking illegally throughout the 1920s.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Far from drying up thirst, Prohibition drove drinking underground. Millions of city dwellers ignored a law they never wanted, slipping into secret bars called <strong>speakeasies</strong> via whispered passwords. New York City alone boasted thirty-two thousand speakeasies—twice as many legal saloons as before 1920—while respectable jazz clubs and politicians drank openly behind locked doors.',
          '<span class="para-ref">[2.2]</span> Supplying that colossal demand made <strong>bootleggers</strong> fabulously rich. Fast "rum-runner" boats dodged Coast Guard patrols from Canada and the Caribbean, while modified cars hauled Canadian whisky down back roads. Poorer drinkers brewed foul homemade "moonshine" in bathtubs and woodland stills—poisonous batches containing wood alcohol killed thousands or blinded drinkers nationwide.',
        ],
      },
      {
        stage: 3,
        date: '1920–1929',
        title: 'Weak Enforcement & Widespread Police Corruption',
        tag: '💵 BRIBERY & UNDERFUNDING',
        actor: 'Prohibition Bureau Agents, Mayors & Bribed Police',
        trigger: '1,500 Underpaid Agents, patrolled 18,700 miles of borders on $2,500 pay.',
        desc: 'corruption • underfunded agents • Bribery • Chicago & NYC',
        connective:
          'Made honest policing nearly impossible as gangsters outspent the federal government ten to one.',
        question: 'Why were federal agents and local police unable to stop illegal alcohol?',
        level_4:
          'Only 1,500–3,000 poorly paid federal agents patrolled 18,700 miles of borders, and massive bootlegging profits funded deep corruption among local police, mayors, and judges who turned a blind eye.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive Enforcement Breakdown',
          title: 'Why the Volstead Act Collapsed on the Streets',
          default_index: 0,
          caption: 'Explore the four structural reasons why federal Prohibition officers could never defeat illegal drink.',
          so_what: 'Without public consent or honest local policing, banning alcohol handed a multi-billion-dollar monopoly straight to violent gangsters.',
          steps: [
            {
              tab_label: '1. Too Few Agents',
              date: '1,500–3,000 Men',
              badge: '18,700 Miles',
              color: '#0284c7',
              title: 'Hopelessly Understaffed Enforcement',
              prose: 'The Prohibition Bureau employed barely 1,500 to 3,000 poorly paid agents to police 120 million citizens across 18,700 miles of coastlines and borders.',
            },
            {
              tab_label: '2. Bribery',
              date: '$2,500 Pay',
              badge: '1 in 12 Sacked',
              color: '#b45309',
              title: 'Irresistible Cash Bribes',
              prose: 'Earning around $2,500 a year, agents faced gangs offering tens of thousands of dollars to look away; one in twelve Prohibition agents was sacked for bribery.',
            },
            {
              tab_label: '3. Local Officials',
              date: 'City Halls',
              badge: 'Big Bill Thompson',
              color: '#dc2626',
              title: 'Corrupt Mayors, Judges & Police',
              prose: 'In cities like Chicago under Mayor "Big Bill" Thompson, police captains, prosecutors, and jurors accepted regular gang payouts, blocking convictions.',
            },
            {
              tab_label: '4. Public Respect',
              date: 'Mass Mocking',
              badge: 'Law Discredited',
              color: '#7c3aed',
              title: 'Ordinary Citizens Lost Respect for Law',
              prose: 'Even respectable senators and judges visited speakeasies, turning the Volstead Act into a national joke and teaching citizens to treat lawbreaking lightly.',
            },
          ],
        },
        vss_img: '/images/aqa_america_opportunity/l03_ex_chicago_police_raid_1920s.jpg',
        vss_stat: '1 in 12 Agents Fired for Bribery',
        vss_html:
          'Underpaid agents could not guard 18,700 miles of border, and bootleg cash fuelled widespread <strong>corruption</strong> among police, mayors, and judges.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Enforcing Prohibition proved impossible from day one. Congress handed the task to barely fifteen hundred—later three thousand—underpaid federal agents to guard nearly nineteen thousand miles of coastlines and borders. Even honest officers like New York’s famous duo "Izzy and Moe" could shut down only a fraction of the illegal breweries operating nightly.',
          '<span class="para-ref">[3.2]</span> Worse still, staggering liquor profits poisoned law enforcement through deep <strong>corruption</strong>. Bootleggers paid local police captains, judges, and city politicians huge weekly bribes to tip off raids and drop charges. Roughly one in twelve federal agents was dismissed for taking bribes, while Chicago Mayor "Big Bill" Thompson openly took gangster money and promised to keep the city "wide open".',
        ],
      },
      {
        stage: 4,
        date: '1925–1931',
        title: 'Al Capone, Gangsterism & the St Valentine’s Day Massacre',
        tag: '🔫 CHICAGO GANG WAR',
        actor: 'Al Capone, Bugs Moran & Chicago Outfit',
        trigger: 'St Valentine’s Day Massacre (1929), gunning down seven rival gangsters.',
        desc: 'Al Capone • organised crime • St Valentine’s Day Massacre • intimidation',
        connective:
          'Shocked the American public by revealing how bootleg wealth funded ruthless submachine-gun terror.',
        question: 'How did Al Capone build his criminal empire and shock America in 1929?',
        level_4:
          'Organised crime boss Al Capone built a $60 million Chicago bootlegging empire using bribes and violence, culminating in the 1929 St Valentine’s Day Massacre where gunmen murdered seven rivals.',
        image: '/images/aqa_america_opportunity/l03_b4_st_valentines_day_1929.jpg',
        image_alt: '15 February 1929 New York Times front page headline reporting seven Chicago gangsters slain by rivals disguised in police uniforms',
        caption: 'The New York Times front page reporting the 14 February 1929 St Valentine’s Day Massacre in Chicago, turning public opinion against Prohibition (Public Domain).',
        vss_stat: '$60m Yearly Liquor Take • 7 Slain (1929)',
        vss_html:
          '<strong>Al Capone</strong>’s ruthless gang built a $60 million empire until the 1929 <strong>St Valentine’s Day Massacre</strong> shocked the nation.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Organised crime quickly seized control of the illegal alcohol trade, turning gang leaders into wealthy urban celebrities. The most notorious boss was Chicago’s <strong>Al Capone</strong>, whose ruthless gang earned roughly sixty million dollars a year from speakeasies, gambling, and protection rackets. Capone defended his empire with a private army of bodyguards, bribed mayors, and intimidated witnesses.',
          '<span class="para-ref">[4.2]</span> Rival gangs fought bloody turf wars for bootlegging territory using armoured limousines and submachine guns, killing over four hundred gangsters in Chicago alone. Violence climaxed on 14 February 1929 in the <strong>St Valentine’s Day Massacre</strong>. Disguised partly in police uniforms, Capone’s gunmen lined seven rivals from "Bugs" Moran’s gang against a garage wall and shot them dead.',
        ],
      },
      {
        stage: 5,
        date: '1931–1933',
        title: 'Why Prohibition Failed & the 21st Amendment (1933)',
        tag: '🍺 REPEAL & THE NEW DEAL',
        actor: 'Eliot Ness, Federal Tax Prosecutors & President Roosevelt',
        trigger: 'Great Depression & 21st Amendment (1933), legalising alcohol for jobs and taxes.',
        desc: 'why Prohibition failed • tax evasion • Great Depression • 21st Amendment',
        connective:
          'Ended the thirteen-year ban so legal breweries could create jobs and tax revenue during the Depression.',
        question: 'Why did Prohibition fail and get repealed by the 21st Amendment in 1933?',
        level_4:
          'Prohibition failed because millions kept drinking, gang violence shocked citizens, and federal tax prosecutors jailed Capone in 1931; after the Depression struck, FDR backed the 21st Amendment (1933) to restore jobs and tax revenue.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive Turning Point',
          title: 'Four Forces That Ended Prohibition (1929–1933)',
          default_index: 0,
          caption: 'Compare the social, criminal, and economic pressures that led Congress to ratify the 21st Amendment.',
          so_what: 'Once the Great Depression made legal brewing jobs and alcohol taxes vital, Prohibition collapsed.',
          steps: [
            {
              tab_label: '1. Tax Jailing',
              date: '1931 Verdict',
              badge: 'Eliot Ness & IRS',
              color: '#0284c7',
              title: 'Capone Convicted of Tax Evasion',
              prose: 'After the 1929 St Valentine’s Day Massacre, federal Treasury agents bypassed bribed local courts and jailed Al Capone for eleven years on federal income-tax charges.',
            },
            {
              tab_label: '2. Crime Disgust',
              date: '400+ Murders',
              badge: 'Public Shock',
              color: '#dc2626',
              title: 'Americans Tired of Gang Warfare',
              prose: 'Instead of emptying prisons, Prohibition enriched violent syndicates, corrupted police, and turned millions of ordinary drinkers into cynical lawbreakers.',
            },
            {
              tab_label: '3. Tax Revenue',
              date: 'Depression Cash',
              badge: 'Billions Lost',
              color: '#b45309',
              title: 'Washington Needed Tax Income',
              prose: 'During the Great Depression, ending Prohibition stopped wasting money on weak raids and unlocked hundreds of millions in legal brewery and distillery excise taxes.',
            },
            {
              tab_label: '4. Brewery Jobs',
              date: 'Dec 1933',
              badge: '21st Amendment',
              color: '#059669',
              title: 'Jobs for Farmers & Factory Hands',
              prose: 'Backed by Franklin D. Roosevelt, the 21st Amendment restored jobs for grain farmers, truckers, bottle makers, and legal bartenders nationwide.',
            },
          ],
        },
        vss_stat: '1931 Capone Jailed • Dec 1933 Repeal',
        vss_html:
          'Facing gangster violence and Depression cash shortages, America answered <strong>why Prohibition failed</strong> by passing the <strong>21st Amendment</strong> in 1933.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Shocked by the 1929 massacre, federal investigators finally bypassed bribed Chicago courts by targeting Capone’s unpaid income taxes. In 1931, a clean jury convicted Capone of tax evasion and sentenced him to eleven years in prison. Yet jailing one boss could not rescue a discredited law that millions broke daily.',
          '<span class="para-ref">[5.2]</span> By 1932, the Great Depression sealed <strong>why Prohibition failed</strong> politically. Legalising alcohol offered a clear double lifeline: reviving thousands of brewery and farming jobs while raising desperately needed federal tax revenues instead of handing fortunes to gangsters. In December 1933, President Franklin Roosevelt’s backing helped ratify the <strong>21st Amendment</strong>, permanently repealing Prohibition.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Anti-Saloon League Pledge Card (Early 20th Century)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l03_src_a_temperance_cartoon.jpg',
        image_alt: 'Printed Anti-Saloon League of America pledge card inviting churchgoers to donate over five years toward National Prohibition',
        caption: 'Anti-Saloon League five-year subscription card collecting church donations to lobby for National Prohibition (MOHAI/Wikimedia, Public Domain).',
        provenance: 'Printed campaign subscription card issued by the Anti-Saloon League of America, c. 1910s.',
        question_badge: 'Motive & Organisation',
        question: 'What does Source A reveal about how supporters organised to win National Prohibition?',
        model_answer:
          'Source A reveals that groups like the Anti-Saloon League mobilised disciplined, long-term fundraising through local Protestant churches ("Church... State") to lobby Congress until alcohol was banned.',
        context:
          'The Anti-Saloon League and Woman’s Christian Temperance Union collected millions of signatures and leaflets, pressing state legislatures to ratify the 18th Amendment in 1919.',
        discussion_prompt:
          'Why did church-backed campaigns win support in small rural towns yet fail to persuade immigrant communities in northern cities?',
      },
      {
        letter: 'B',
        title: 'A Female Chicago Speakeasy Patron Recalls the 1920s',
        type: 'text',
        quote:
          'Before 1920, respectable women rarely stepped inside a saloon. Once speakeasies opened behind unmarked brown doors, judges, shop clerks, and young women crowded together around jazz pianos—feeling that breaking an unfair law was half the fun.',
        provenance: 'Adapted from a Chicago social worker’s 1929 survey of young urban office workers.',
        question_badge: 'Unintended Consequence',
        question: 'According to Source B, what unintended social effect did Prohibition have in large cities?',
        model_answer:
          'Source B shows that instead of stopping drinking, Prohibition made illegal speakeasies fashionable for both men and young women while encouraging ordinary citizens to enjoy breaking federal law.',
        context:
          'Across major cities, total alcohol consumption dipped briefly in 1920–21 before rebounding steadily through speakeasies and homemade stills.',
        discussion_prompt:
          'How does Source B help explain why 1,500 federal agents stood little chance of enforcing the Volstead Act?',
      },
      {
        letter: 'C',
        title: 'A Former Prohibition Agent Explains Bribery (1928)',
        type: 'text',
        quote:
          'I was paid forty-eight dollars a week to patrol twenty miles of waterfront. When a bootlegger offered me five hundred dollars in crisp bills just to take my coffee break half an hour early, half the squad took the money and bought new suits.',
        provenance: 'Adapted from testimony by a dismissed New Jersey Prohibition agent to a federal inquiry, 1928.',
        question_badge: 'Source Inference',
        question: 'What does Source C explain about why corruption hollowed out Prohibition enforcement?',
        model_answer:
          'Source C explains that federal agents’ low weekly wages ($48) were dwarfed by massive bootleg bribes ($500 for one missed patrol), tempting poorly paid officers to collaborate with smugglers.',
        context:
          'Approximately one in twelve Prohibition Bureau officers was dismissed for accepting bribes or stealing confiscated alcohol between 1920 and 1930.',
        discussion_prompt:
          'Why were ordinary federal officers vulnerable even when honest supervisors tried to lead raids?',
      },
      {
        letter: 'D',
        title: 'Al Capone Defends His Business to Reporters (1929)',
        type: 'text',
        quote:
          'I make my money by supplying a public demand. If I break the law, my customers—some of the best people in Chicago—are as guilty as I am. Everybody calls me a racketeer; I call myself a businessman.',
        provenance: 'Adapted from newspaper interviews given by Chicago gang boss Al Capone in 1929.',
        question_badge: 'Reliability & Provenance',
        question: 'Why must historians treat Al Capone’s claims in Source D carefully when judging Prohibition?',
        model_answer:
          'Capone rightly points out that wealthy customers funded his illegal supply, yet as a gang boss speaking to the press he deliberately hides the brutal murders, extortion, and St Valentine’s Day Massacre that maintained his empire.',
        context:
          'Over 400 gangland murders took place in Chicago during the 1920s, yet Capone was rarely convicted in state courts until federal tax agents jailed him in 1931.',
        discussion_prompt:
          'What was Al Capone’s main motive in telling reporters he was just "a businessman"?',
      },
      {
        letter: 'E',
        title: 'Americans Celebrate the End of Prohibition (1933)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l03_src_e_repeal_prohibition_1933.jpg',
        image_alt: 'Archival 1933 photograph of jubilant men raising beer steins and hoisting a wooden keg upon the repeal of Prohibition',
        caption: 'Citizens hoisting beer mugs and kegs in 1933 as the 21st Amendment ended thirteen years of Prohibition (New York Times/Wikimedia, Public Domain).',
        provenance: 'Press photograph published following the repeal of Prohibition in 1933.',
        question_badge: 'Turning Point',
        question: 'Why does Source E show such widespread relief when the 21st Amendment passed in 1933?',
        model_answer:
          'Source E captures public joy that legal beer had returned, ending thirteen years of unpopular enforcement, gangster crime, and lost brewery jobs and tax revenues during the Great Depression.',
        context:
          'Ratified on 5 December 1933, the 21st Amendment remains the only constitutional amendment in US history ever passed specifically to repeal an earlier amendment.',
        discussion_prompt:
          'Which mattered more in ending Prohibition in 1933: gangster violence like the 1929 massacre, or the economic shock of the Great Depression?',
      },
    ],
    vocab: [
      { term: 'Prohibition', definition: 'The nationwide ban on making, selling, and transporting alcoholic drinks in the United States from 1920 to 1933.' },
      { term: '18th Amendment', definition: 'The constitutional amendment passed in 1919 that outlawed intoxicating liquor across the United States.' },
      { term: 'Volstead Act', definition: 'The 1919 federal law defining any drink over 0.5% alcohol as illegal and setting up enforcement rules.' },
      { term: 'Speakeasies', definition: 'Secret, unlicensed 1920s bars hidden behind locked doors where customers entered using passwords.' },
      { term: 'Bootleggers', definition: 'Smugglers and illegal distillers who supplied alcohol across borders or from secret breweries during Prohibition.' },
      { term: 'Organised crime', definition: 'Powerful city gangs like Al Capone’s mob that ran bootlegging, gambling, and extortion using violence and bribes.' },
      { term: 'Corruption', definition: 'The bribing of police officers, judges, mayors, and Prohibition agents to protect illegal gang businesses.' },
      { term: '21st Amendment', definition: 'The December 1933 constitutional amendment that repealed the 18th Amendment and ended Prohibition.' },
    ],
    vocab_cloze_text:
      'Passed under the [18th Amendment] and enforced by the [Volstead Act], nationwide [Prohibition] aimed to cure crime and poverty. Instead, millions flocked to hidden [Speakeasies] supplied by [Bootleggers]. Huge illegal profits fuelled [Organised crime] under Al Capone and deep police [Corruption], until the Great Depression led Congress to pass the [21st Amendment] in 1933.',
    do_now: [
      { stage: 1, question: 'From Lesson 2: What 1927 Hollywood film introduced spoken dialogue ("talkies")?', answer: 'The Jazz Singer', explanation: 'Sound cinema boosted weekly US cinema attendance past 100 million by 1929.' },
      { stage: 2, question: 'From Lesson 2: Roughly how many American homes owned a radio set by 1929?', answer: 'Ten million', explanation: 'Radio created shared coast-to-coast listening across towns and cities.' },
      { stage: 3, question: 'From Lesson 2: Which constitutional amendment gave American women the federal vote in 1920?', answer: 'The Nineteenth Amendment', explanation: 'Ratified in August 1920, though Jim Crow still blocked Black southern women.' },
      { stage: 4, question: 'From Lesson 2: Name two features associated with young urban ‘flappers’ in the 1920s.', answer: 'Bobbed hair and short skirts (or jazz/smoking/cars)', explanation: 'Flappers defied traditional chaperones and Victorian dress rules.' },
      { stage: 5, question: 'From Lesson 1: Why did traditional coal miners and Midwest farmers miss out on the 1920s boom?', answer: 'Overproduction, falling crop prices, and rival fuels like oil', explanation: 'Rural and old-industry households endured low pay and foreclosures.' },
    ],
    quiz: [
      { stage: 1, q: 'Which constitutional amendment banned the manufacture, sale, and transport of alcohol in January 1920?', options: ['13th Amendment', '18th Amendment', '19th Amendment', '21st Amendment'], a: '18th Amendment', explanation: 'The 18th Amendment introduced National Prohibition across the United States.' },
      { stage: 1, q: 'What was the name of the 1919 law that defined intoxicating liquor as any drink above 0.5% alcohol?', options: ['The Wagner Act', 'The Volstead Act', 'The Quota Act', 'The Social Security Act'], a: 'The Volstead Act', explanation: 'The Volstead Act put the 18th Amendment into legal practice with strict limits.' },
      { stage: 1, q: 'Which wartime feeling helped Prohibitionists win support in 1917–1918?', options: ['Anti-German patriotism branding German-American brewers unpatriotic', 'Sympathy for Canadian whisky smugglers', 'Desire to expand beer exports to Berlin', 'Demand for higher saloon taxes'], a: 'Anti-German patriotism branding German-American brewers unpatriotic', explanation: 'Propaganda linked major German-American breweries to wartime enemies and grain waste.' },
      { stage: 1, q: 'Which lobbying organisation led Protestant rural church campaigns for Prohibition?', options: ['The Anti-Saloon League', 'The NAACP', 'The Black Panthers', 'The National Recovery Administration'], a: 'The Anti-Saloon League', explanation: 'The Anti-Saloon League combined church fundraising with fierce political lobbying.' },
      { stage: 2, q: 'What were the secret, unlicensed bars that thrived across 1920s cities called?', options: ['Hoovervilles', 'Speakeasies', 'Levittowns', 'Breadlines'], a: 'Speakeasies', explanation: 'Customers spoke softly at locked doors using passwords to buy illegal liquor inside speakeasies.' },
      { stage: 2, q: 'Roughly how many speakeasies operated in New York City during Prohibition?', options: ['Around five hundred', 'Around three thousand', 'Around thirty-two thousand', 'Over five hundred thousand'], a: 'Around thirty-two thousand', explanation: 'New York held roughly twice as many illegal speakeasies as legal saloons before 1920.' },
      { stage: 2, q: 'Where did "rum-runner" bootleggers smuggle most of their genuine whisky from?', options: ['Canada and the Caribbean', 'Oklahoma farms', 'Appalachian coal mines', 'Levittown suburbs'], a: 'Canada and the Caribbean', explanation: 'Fast boats and trucks smuggled legal Canadian and Caribbean alcohol across long US borders.' },
      { stage: 2, q: 'Why did homemade "moonshine" injure or kill thousands of poorer drinkers?', options: ['It was made in federal laboratories', 'Poisonous wood alcohol killed or blinded drinkers', 'Police poisoned legal beer supplies', 'It contained too much sugar'], a: 'Poisonous wood alcohol killed or blinded drinkers', explanation: 'Unregulated backyard stills produced toxic industrial-alcohol blends.' },
      { stage: 3, q: 'Approximately how many federal Prohibition agents guarded nineteen thousand miles of borders?', options: ['Fifteen hundred to three thousand agents', 'Fifty thousand agents', 'Two hundred thousand soldiers', 'Zero federal agents existed'], a: 'Fifteen hundred to three thousand agents', explanation: 'Tiny budgets left the Prohibition Bureau severely outmanned across the country.' },
      { stage: 3, q: 'Roughly what share of federal Prohibition agents were dismissed for taking bribes?', options: ['None', 'One in twelve', 'Ninety per cent', 'One in a thousand'], a: 'One in twelve', explanation: 'Low pay made federal agents easy targets for wealthy bootlegging gangs.' },
      { stage: 3, q: 'Which Chicago mayor openly protected gangsters and promised to keep the city "wide open"?', options: ['Herbert Hoover', 'Mayor "Big Bill" Thompson', 'Frances Perkins', 'A. Philip Randolph'], a: 'Mayor "Big Bill" Thompson', explanation: 'Corrupt city officials accepted gang cash and blocked police action.' },
      { stage: 3, q: 'Why did local law officers often fail to raid bootleggers?', options: ['Citizens obeyed every speed limit strictly', 'Bootleggers paid police, judges, and mayors huge bribes', 'All jury trials were abolished', 'Churches stopped preaching'], a: 'Bootleggers paid police, judges, and mayors huge bribes', explanation: 'Huge liquor profits bought protection across major cities.' },
      { stage: 4, q: 'Which notorious Chicago gang boss built a $60 million yearly empire on bootlegging and rackets?', options: ['Al Capone', 'Huey Long', 'Henry Ford', 'Stokely Carmichael'], a: 'Al Capone', explanation: 'Al Capone used bribes, intimidation, and violence to dominate Chicago crime.' },
      { stage: 4, q: 'What happened during the St Valentine’s Day Massacre on 14 February 1929?', options: ['Police raided Congress', 'Capone’s gunmen dressed partly in police uniforms murdered seven rival gangsters', 'Bootleggers burned down Wall Street', 'Prohibition agents rescued Al Capone'], a: 'Capone’s gunmen dressed partly in police uniforms murdered seven rival gangsters', explanation: 'The brutal Chicago garage murders horrified ordinary Americans nationwide.' },
      { stage: 4, q: 'Roughly how many gangland murders occurred in Chicago during the 1920s?', options: ['Ten', 'Fifty', 'Over four hundred', 'Ten thousand'], a: 'Over four hundred', explanation: 'Bootleg turf wars turned city streets into submachine-gun battlegrounds.' },
      { stage: 4, q: 'How did Al Capone stop local courts and rivals from interfering with his gang?', options: ['Used bodyguards, bribed mayors, and intimidated witnesses', 'Murder was legal in Illinois', 'No witnesses ever lived in Chicago', 'Capone held diplomatic immunity'], a: 'Used bodyguards, bribed mayors, and intimidated witnesses', explanation: 'Widespread intimidation and corruption protected Capone’s $60m empire.' },
      { stage: 5, q: 'On what charge did federal prosecutors finally convict and imprison Al Capone in 1931?', options: ['Armed robbery', 'Tax evasion', 'Speeding in a Model T', 'Voting twice'], a: 'Tax evasion', explanation: 'Clean jurors proved Capone owed taxes on millions in illegal earnings.' },
      { stage: 5, q: 'How did the Great Depression accelerate the end of Prohibition by 1933?', options: ['Gangsters paid off the national debt', 'Reviving brewery jobs and federal tax revenues', 'Farmers stopped growing grain', 'Americans stopped wanting jobs'], a: 'Reviving brewery jobs and federal tax revenues', explanation: 'Legalising alcohol restored work and tax income instead of funding crime.' },
      { stage: 5, q: 'Which amendment ratified in December 1933 repealed the 18th Amendment and ended Prohibition?', options: ['16th Amendment', '19th Amendment', '21st Amendment', '24th Amendment'], a: '21st Amendment', explanation: 'The 21st Amendment restored legal alcohol nationwide in December 1933.' },
      { stage: 5, q: 'Why could even jailing Al Capone in 1931 not save Prohibition?', options: ['Millions still broke a discredited law daily', 'Alcohol ran out completely in 1921', 'Only women wanted alcohol legalised', 'Foreign armies invaded New York'], a: 'Millions still broke a discredited law daily', explanation: 'Jailing one gang boss failed to win public consent for the 18th Amendment.' },
    ],
    exam_practice: {
      q4: {
        question: 'Describe two reasons why Prohibition failed to stop Americans from drinking alcohol in the 1920s. [4 marks]',
        feature1_model:
          'One reason was widespread public demand and illegal supply. Millions of city drinkers visited secret speakeasies—thirty-two thousand in New York alone—supplied by rum-running bootleggers and backyard moonshine stills.',
        feature2_model:
          'A second reason was hopelessly weak and corrupt enforcement. Only 1,500 to 3,000 low-paid federal agents guarded 18,700 miles of border, and bootleg bribes corrupted police, mayors, and one in twelve agents.',
      },
      q5: {
        question: 'In what ways was American society affected by Prohibition between 1920 and 1933? Explain your answer. [8 marks]',
        tier_l1:
          'Prohibition made alcohol illegal so people went to secret speakeasies. Gangsters like Al Capone got very rich selling bootleg drink and fighting rival gangs.',
        tier_l2:
          'Prohibition changed American society in damaging ways. Millions of ordinary citizens broke the law by visiting 32,000 New York speakeasies or drinking toxic moonshine. Meanwhile, illegal liquor profits built violent organised crime empires under bosses like Al Capone, leading to 400 Chicago murders, the 1929 St Valentine’s Day Massacre, and widespread police corruption.',
        tier_l4:
          '<p>Rather than creating a sober moral society, Prohibition reshaped urban nightlife and undermined respect for the law. Millions of ordinary men and women treated the Volstead Act with contempt, crowding into thirty-two thousand New York speakeasies or buying homemade moonshine that poisoned and blinded thousands. Even respectable judges and politicians drank illegally, eroding faith in federal policing.</p><p>More dangerously, Prohibition transformed petty city criminals into multi-million-dollar criminal gangs. In Chicago, Al Capone earned sixty million dollars annually from bootlegging and bribed Mayor "Big Bill" Thompson, police captains, and federal agents—with one in twelve agents sacked for corruption. Rival turf wars killed over four hundred gangsters, shocking the nation in the 1929 St Valentine’s Day Massacre. Once the Great Depression hit, these failures convinced Americans to pass the 21st Amendment in 1933 to restore legal jobs and tax revenues.</p>',
      },
      q6: {
        question: 'Which of the following was the more important reason why Prohibition failed in the United States: • the rise of organised crime and corruption • the lack of public support and weak enforcement? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['the rise of organised crime and corruption', 'the lack of public support and weak enforcement'],
        tier_l1:
          'Organised crime like Al Capone sold illegal drink and bribed police and mayors. Also normal people still wanted to drink in speakeasies and there were not enough agents.',
        tier_l2:
          'Organised crime and corruption crippled Prohibition because gangs like Al Capone’s earned $60 million a year, bribed police and one in twelve agents, and carried out violent killings like the 1929 St Valentine’s Day Massacre. However, lack of public support and weak enforcement meant millions drank in 32,000 New York speakeasies while only 1,500–3,000 federal agents policed 18,700 miles of borders.',
        tier_l4:
          '<p>The rise of organised crime and systemic corruption visibly destroyed the credibility of Prohibition. Bootlegging handed a massive untaxed monopoly to ruthless mobs like Al Capone’s Chicago gang, which earned sixty million dollars a year. Gang bosses used that fortune to buy mayors such as "Big Bill" Thompson, silence witnesses, and bribe police, judges, and one in twelve federal agents. When turf wars claimed over four hundred lives and culminated in the 1929 St Valentine’s Day Massacre, voters concluded that Prohibition caused far worse crime than alcohol itself.</p><p>Yet organised crime could never have flourished without the deeper failure of public support and weak enforcement. In major cities, millions rejected a rural moral ban they saw as unfair interference, flocking to thirty-two thousand New York speakeasies and buying from Canadian rum-runners. Congress then gave the Prohibition Bureau only 1,500 to 3,000 poorly paid agents to police 18,700 miles of border, making honest enforcement impossible even before gang bribes began.</p><p>Overall, lack of public support and weak enforcement was the more fundamental reason for failure. It was the vast, unquenched public demand from ordinary citizens—combined with underfunded policing—that created the sixty-million-dollar market on which Capone’s organised crime and corruption grew, until the Great Depression finally forced repeal via the 21st Amendment in 1933.</p>',
      },
    },
    four_corners: {
      prompt: 'What sealed the failure of Prohibition most decisively?',
      corners: [
        { label: 'Public Disobedience', summary: '32,000 NYC speakeasies proved millions refused to stop drinking.' },
        { label: 'Weak Bureau', summary: '1,500–3,000 underpaid agents for 18,700 miles of border.' },
        { label: 'Al Capone & Crime', summary: '$60m bootleg profits, bribery, and 1929 Valentine’s Massacre.' },
        { label: 'Depression Tax Need', summary: '1933 repeal restored legal brewing jobs and federal taxes.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 4 (KT 1.4): A Divided Society — Immigration, Red Scare, Jim Crow & KKK
  // ==========================================================================
  {
    id: 'aqa_america_opportunity_l04',
    num: '04',
    ktNum: 1,
    prefix: 'KT 1.4',
    thematic_strand: 'Intolerance, Racism & Divided Society',
    title: 'KT 1.4: A Divided Society: Immigration Restrictions, the Red Scare, Jim Crow & the Ku Klux Klan (1920–1929)',
    enquiry: 'Why did racism, fear of immigrants, and intolerance surge inside 1920s "Land of Opportunity"?',
    datesBadge: '1920–1929',
    topicLabel: 'Part 1 (KT1): American People and the ‘Boom’, 1920–1929',
    specification_anchor:
      '1.4 A divided society: immigration restrictions (Emergency Quota Act 1921 and National Origins Act 1924), the Red Scare, and Sacco and Vanzetti; racial tension: Jim Crow laws, segregation, lynching, the Great Migration, and the revival of the Ku Klux Klan.',
    learning_objective:
      'Explain how postwar isolationism, the Red Scare, Sacco and Vanzetti, and immigration quotas closed America’s "Open Door", and examine Jim Crow laws, lynching, the Great Migration, and the 1920s Ku Klux Klan.',
    banner_image: '/images/aqa_america_opportunity/l04_banner_ellis_island_immigrants.jpg',
    banner_caption:
      'Inspectors examining new European arrivals at Ellis Island; postwar quota acts slammed America’s "Open Door" on southern and eastern Europeans (LOC, Public Domain).',
    cameo_image: '/images/aqa_america_opportunity/l04_cameo_great_migration_family.jpg',
    cameo_caption:
      'African American tenement housing in Chicago during the Great Migration, where northern jobs still met overcrowding and racial hostility (LOC, Public Domain).',
    bridges: ['Red Scare', 'Quota Acts', 'Sacco & Vanzetti', 'Jim Crow South', 'KKK Revival'],
    stages: [
      {
        stage: 1,
        date: '1920–1921',
        title: 'The Red Scare & Palmer Raids',
        tag: '🚩 FEAR OF REVOLUTION',
        actor: 'Attorney General A. Mitchell Palmer, Trade Unionists & Immigrants',
        trigger: '1917 Russian Revolution & 1919 Strikes, igniting panic over foreign radicals.',
        desc: 'Red Scare • Palmer Raids • deportation • strikes',
        connective:
          'Linked foreign immigrants directly to communist subversion and crushed early postwar trade union protests.',
        question: 'What sparked the 1919–1920 Red Scare and how did authorities respond?',
        level_4:
          'Fear of the 1917 Russian Revolution, four million striking workers in 1919, and anarchist bombings sparked the Red Scare, prompting Attorney General Palmer’s 1919–20 raids arresting 6,000 suspects and deporting hundreds without trial.',
        image: '/images/aqa_america_opportunity/l04_b1_red_scare_cartoon_1919.jpg',
        image_alt: '1919 American political cartoon showing a bearded figure labelled European Anarchist holding a lit bomb behind the Statue of Liberty',
        caption: '1919 political cartoon portraying European immigrants as bomb-throwing anarchists threatening the Statue of Liberty during the Red Scare (Public Domain).',
        vss_stat: '4m Strikers (1919) • 6,000 Arrested',
        vss_html:
          'Strikes and bombings sparked the 1919–20 <strong>Red Scare</strong>, leading to the Palmer Raids arresting six thousand suspected foreign radicals.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Although America boasted of its "Open Door" to newcomers, fears of foreign radicals boiled over in 1919 into the <strong>Red Scare</strong>. Following Russia’s 1917 Communist Revolution, four million American workers struck for better postwar pay. Meanwhile, anarchist parcel bombs exploded outside officials’ homes, including the house of Attorney General A. Mitchell Palmer.',
          '<span class="para-ref">[1.2]</span> Conservative newspapers instantly blamed eastern and southern European immigrants for spreading Bolshevism. Between November 1919 and January 1920, federal agents launched the Palmer Raids across thirty cities, smashing union offices and arresting six thousand suspected communists without search warrants. Over five hundred foreign-born detainees were deported aboard the ship <em>Buford</em>—though most proved innocent of any plot.',
        ],
      },
      {
        stage: 2,
        date: '1921–1924',
        title: 'Closing the Door: 1921 & 1924 Immigration Restrictions',
        tag: '🚪 QUOTA ACTS',
        actor: 'WASP Politicians, Congress & New European/Asian Migrants',
        trigger: 'Emergency Quota Act (1921) & National Origins Act (1924), slashing southern/eastern entry.',
        desc: 'immigration restrictions • Emergency Quota Act 1921 • National Origins Act 1924',
        connective:
          'Favoured White Anglo-Saxon Protestants from northern Europe while virtually barring Italians, Poles, Jews, and Asians.',
        question: 'How did 1921 and 1924 immigration restrictions cut visas for Italy and Poland?',
        level_4:
          'To preserve White Anglo-Saxon Protestant dominance, the Emergency Quota Act (1921) and National Origins Act (1924) capped total entry at 150,000 yearly using 1890 census numbers—slashing southern and eastern European arrivals and banning Asian migrants.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive Immigration Barrier',
          title: 'How Congress Shut America’s "Open Door" (1917–1929)',
          default_index: 0,
          caption: 'Step through the escalating federal restrictions designed to favour northern European Protestants.',
          so_what: 'By locking quotas to old 1890 census figures, Congress turned immigration law into a deliberate racial and religious filter.',
          steps: [
            {
              tab_label: '1. Literacy (1917)',
              date: '1917 Act',
              badge: 'First Hurdle',
              color: '#0284c7',
              title: '1917 Literacy Test',
              prose: 'Required newcomers over sixteen to read forty words in any language, deliberately screening out poorer peasant migrants from southern and eastern Europe.',
            },
            {
              tab_label: '2. 1921 Quota',
              date: 'May 1921',
              badge: '3% of 1910',
              color: '#b45309',
              title: 'Emergency Quota Act (1921)',
              prose: 'Capped yearly immigration at 357,000 and restricted each European country to three per cent of its residents already living in the USA in 1910.',
            },
            {
              tab_label: '3. 1924 Quota',
              date: 'May 1924',
              badge: '2% of 1890',
              color: '#dc2626',
              title: 'National Origins Act (1924)',
              prose: 'Cut the quota to two per cent of the older 1890 census—when few Italians, Poles, or Russian Jews lived in America—slashing total entry to 150,000 by 1929 and barring Japanese migrants completely.',
            },
          ],
        },
        vss_img: '/images/aqa_america_opportunity/l04_ex_palmer_raids_or_deportation.jpg',
        vss_stat: '1921 (3% 1910) → 1924 (2% 1890) • 150k Cap',
        vss_html:
          'Strict <strong>immigration restrictions</strong>—the <strong>Emergency Quota Act 1921</strong> and <strong>National Origins Act 1924</strong>—slashed arrivals from southern and eastern Europe.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Anti-immigrant hostility quickly hardened into permanent law. Many White Anglo-Saxon Protestant (WASP) Americans feared that millions of Catholic and Jewish newcomers from Italy, Poland, and Russia threatened traditional jobs, wages, and small-town values. Congress responded with tough <strong>immigration restrictions</strong> ending centuries of open entry.',
          '<span class="para-ref">[2.2]</span> The <strong>Emergency Quota Act 1921</strong> capped total arrivals at 357,000 a year, limiting each nationality to three per cent of its 1910 US population. Three years later, the harsher <strong>National Origins Act 1924</strong> lowered that ceiling to two per cent of the older 1890 census. This deliberately starved Italy, Poland, and Russia of visas while granting Britain and Germany generous quotas and banning Asian entry outright.',
        ],
      },
      {
        stage: 3,
        date: '1920–1927',
        title: 'The Trial of Sacco and Vanzetti',
        tag: '⚖️ PREJUDICE IN COURT',
        actor: 'Nicola Sacco, Bartolomeo Vanzetti & Judge Webster Thayer',
        trigger: '1920 Braintree Robbery Trial, executing two Italian anarchists on shaky evidence.',
        desc: 'Sacco and Vanzetti • anarchists • prejudice • 1927 execution',
        connective:
          'Demonstrated worldwide that Red Scare and anti-immigrant prejudice could override fair justice inside US courts.',
        question: 'Why did the trial and execution of Sacco and Vanzetti divide public opinion?',
        level_4:
          'Italian-born anarchists Nicola Sacco and Bartolomeo Vanzetti were convicted of a 1920 Massachusetts robbery-murder despite 107 alibi witnesses and weak ballistics, and executed in 1927 after Judge Thayer showed open hostility.',
        image: '/images/aqa_america_opportunity/l04_b2_sacco_vanzetti_protest.jpg',
        image_alt: 'Archival August 1927 photograph of huge grieving crowds lining a city street following the execution of Sacco and Vanzetti',
        caption: 'Tens of thousands lining streets in August 1927 during protests and mourning after the execution of Italian immigrants Sacco and Vanzetti (Public Domain).',
        vss_stat: '107 Alibi Witnesses • Executed Aug 1927',
        vss_html:
          'The 1927 execution of Italian-born anarchists <strong>Sacco and Vanzetti</strong> exposed how anti-immigrant and Red Scare fear tainted US courts.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Nothing exposed American intolerance more starkly than the case of <strong>Sacco and Vanzetti</strong>. In April 1920, armed robbers murdered two factory paymasters in South Braintree, Massachusetts. Police soon arrested two Italian-born anarchists—shoemaker Nicola Sacco and fishmonger Bartolomeo Vanzetti—who carried pistols and feared arrest in the Palmer Raids.',
          '<span class="para-ref">[3.2]</span> At their 1921 trial, the prosecution’s evidence proved shaky: eyewitnesses disagreed and ballistics tests failed to match Sacco’s gun, while Vanzetti produced strong alibis. Yet Judge Webster Thayer openly mocked the defendants’ foreign accents and radical beliefs. Despite global protests and another criminal’s confession, Sacco and Vanzetti were executed in the electric chair in August 1927.',
        ],
      },
      {
        stage: 4,
        date: '1920–1929',
        title: 'Jim Crow Laws, Segregation, Lynching & Great Migration',
        tag: '⚖️ RACIAL INJUSTICE',
        actor: 'African American Families, NAACP Campaigners & Southern Courts',
        trigger: 'Plessy Segregation & Mob Lynching, driving 1.5 million Black citizens north.',
        desc: 'racial tension • Jim Crow laws • segregation • lynching • Great Migration',
        connective:
          'Trapped Black southerners in second-class citizenship while northern migration sparked fierce competition for housing and jobs.',
        question: 'How did Jim Crow laws and racial violence harm African Americans?',
        level_4:
          'Across southern states, Jim Crow laws enforced strict segregation, stripped Black citizens of voting rights, and enabled terrifying mob lynching—pushing over 1.5 million African Americans north in the Great Migration into northern ghettos.',
        image: '/images/aqa_america_opportunity/l04_ex_harlem_1920s.jpg',
        image_alt: '1921 photograph of an urban street-corner bank building in Harlem, New York during the Great Migration and Harlem Renaissance',
        caption: 'Harlem, New York in 1921: the Great Migration built vibrant Black communities in the North even as housing discrimination persisted (CC BY-SA 4.0).',
        vss_stat: '400+ Lynchings (1920s) • 1.5m Moved North',
        vss_html:
          'Despite the <strong>Harlem Renaissance</strong>, <strong>racial tension</strong> persisted under <strong>Jim Crow laws</strong>, <strong>segregation</strong>, and <strong>lynching</strong>, driving the <strong>Great Migration</strong> north.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Severe <strong>racial tension</strong> scarred every region of 1920s America. Across southern states, harsh <strong>Jim Crow laws</strong> enforced rigid <strong>segregation</strong> across schools, hospitals, buses, and graveyards, keeping Black facilities chronically underfunded. Poll taxes and rigged literacy tests blocked most African Americans from voting, while all-white juries denied them justice.',
          '<span class="para-ref">[4.2]</span> Worse still, white supremacist mobs murdered over four hundred Black men and women through public <strong>lynching</strong> during the 1920s, yet Congress blocked federal anti-lynching bills. Seeking safety, fair schools, and industrial wages, more than 1.5 million African Americans moved north between 1916 and 1930 in the <strong>Great Migration</strong>. Over in New York’s Harlem, Black writers and musicians sparked the <strong>Harlem Renaissance</strong>, though Black families still faced cramped segregated housing and 1919 race riots.',
        ],
      },
      {
        stage: 5,
        date: '1920–1929',
        title: 'Revival of the Ku Klux Klan',
        tag: '🔥 FIVE MILLION MEMBERS',
        actor: 'William Simmons, D.C. Stephenson & 1920s KKK Chapters',
        trigger: '1915 Film Birth of a Nation & Anti-Immigrant Fear, swelling KKK ranks to 5 million.',
        desc: 'Ku Klux Klan • WASP supremacy • terror • 1925 scandal',
        connective:
          'Turned white supremacy into a mainstream national movement targeting Black Americans, Jews, Catholics, and immigrants.',
        question: 'Why did the Ku Klux Klan grow to millions—and why did it decline?',
        level_4:
          'Inspired by the 1915 film Birth of a Nation, the revived Ku Klux Klan reached 5 million members across northern and midwestern states targeting Black people, Catholics, Jews, and immigrants, before collapsing after leader D.C. Stephenson’s 1925 conviction.',
        image: '/images/aqa_america_opportunity/l04_b4_kkk_march_washington_1925.jpg',
        image_alt: 'Archival August 1925 photograph of robed Ku Klux Klan members riding horses down Pennsylvania Avenue in Washington, D.C.',
        caption: 'Robed Ku Klux Klan members parading openly down Pennsylvania Avenue in Washington, D.C. on 8 August 1925 at their peak influence (LOC, Public Domain).',
        vss_stat: '5m Members (1925) • Collapsed After Scandal',
        vss_html:
          'Targeting Black Americans, Jews, Catholics, and migrants, the revived <strong>Ku Klux Klan</strong> reached five million members before scandal broke it after 1925.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Out of rural fear and postwar intolerance came the dramatic revival of the <strong>Ku Klux Klan</strong> (KKK). Reborn in Georgia in 1915 after the racist film <em>The Birth of a Nation</em>, the second Klan exploded after 1920 to nearly five million members. It spread far beyond the South into Indiana, Ohio, and Oregon. Defending "100% American" Protestant supremacy, hooded Klansmen terrorised African Americans alongside Catholics, Jews, and recent immigrants.',
          '<span class="para-ref">[5.2]</span> Klan members burned fiery crosses, boycotted Jewish shops, lynched Black citizens, and helped elect state governors and judges, marching thirty thousand strong through Washington in 1925. Yet greed and hypocrisy soon shattered their support. After Indiana Grand Dragon David Stephenson was convicted of brutally assaulting and murdering a young woman in 1925, millions abandoned the Klan in disgust.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: '"The Only Way to Handle It" Immigration Quota Cartoon (1921)',
        type: 'image',
        image: '/images/aqa_america_opportunity/l04_src_a_immigration_quota_cartoon.jpg',
        image_alt: '1921 Literary Digest political cartoon showing Uncle Sam placing a narrow 3% gate across a giant funnel pouring European crowds into the USA',
        caption: '1921 cartoon showing Uncle Sam sliding a narrow "3%" quota gate across a giant funnel bridging Europe and America (LOC, Public Domain).',
        provenance: 'Cartoon by Hallhan in the Providence Evening Bulletin, reprinted in The Literary Digest, 7 May 1921.',
        question_badge: 'Cartoon Message',
        question: 'What message does the cartoonist convey in Source A about the 1921 Emergency Quota Act?',
        model_answer:
          'Source A depicts European migrants as an overwhelming flood pouring through a funnel into America, arguing approvingly that Uncle Sam’s strict 3% quota gate is "the only way to handle it".',
        context:
          'Congress passed the May 1921 Emergency Quota Act and tightened it further in 1924, cutting annual southern and eastern European visas by more than 80%.',
        discussion_prompt:
          'What prejudices about European migrants are revealed by showing them packed inside a funnel labelled "Europe"?',
      },
      {
        letter: 'B',
        title: 'Bartolomeo Vanzetti Addresses the Court Before Sentencing (1927)',
        type: 'text',
        quote:
          'I have never committed a crime in my life, though I have struggled to bring freedom to the poor. I am suffering because I am a radical and indeed I am a radical; I have suffered because I was an Italian, and indeed I am an Italian.',
        provenance: 'Adapted from Bartolomeo Vanzetti’s statement in Dedham Superior Court, Massachusetts, April 1927.',
        question_badge: 'Eyewitness Voice',
        question: 'According to Source B, why does Vanzetti believe he was condemned to death?',
        model_answer:
          'Vanzetti maintains his complete innocence of the robbery-murder and insists he was condemned solely because of anti-radical Red Scare fear and anti-Italian ethnic prejudice in court.',
        context:
          'Judge Webster Thayer privately called Sacco and Vanzetti "those anarchist bastards" during the case, fuelling worldwide protests before their 1927 execution.',
        discussion_prompt:
          'How does Vanzetti’s voice in Source B expose the gap between America’s constitutional promise of fair trials and 1920s reality?',
      },
      {
        letter: 'C',
        title: 'A Great Migration Letter to Chicago (1917–1920s)',
        type: 'text',
        quote:
          'I am writing to ask your paper for a railroad pass or job in the North. Here in Mississippi a Black man has no rights a white planter is bound to respect, schools close four months a year, and our crop is taken for store debt.',
        provenance: 'Adapted from migrant letters published in the Black-owned newspaper The Chicago Defender during the Great Migration.',
        question_badge: 'Push & Pull Causes',
        question: 'What "push" and "pull" factors drove the Great Migration according to Source C?',
        model_answer:
          'Source C highlights southern push factors—lack of legal rights, starved Black schools, and sharecropping debt—alongside the northern pull of better-paid factory jobs advertised in Black newspapers like The Chicago Defender.',
        context:
          'Over 1.5 million African Americans left the rural South between 1916 and 1930, reshaping northern cities like Chicago, Detroit, and New York.',
        discussion_prompt:
          'Why did Black newspapers like The Chicago Defender play such a vital role in encouraging migration despite southern white threats?',
      },
      {
        letter: 'D',
        title: 'Segregated "Colored Waiting Room" Bus Station Sign',
        type: 'image',
        image: '/images/aqa_america_opportunity/l04_src_d_jim_crow_sign.jpg',
        image_alt: 'Archival FSA photograph by Esther Bubley showing a black-and-white sign reading Colored Waiting Room above a brick Greyhound bus station door',
        caption: 'Segregated "Colored Waiting Room" sign outside a southern Greyhound bus terminal photographed for the federal FSA archive (LOC, Public Domain).',
        provenance: 'Farm Security Administration / OWI documentary photograph by Esther Bubley, Rome, Georgia.',
        question_badge: 'Evidence of Segregation',
        question: 'How does Source D illustrate the everyday reality of Jim Crow laws in the southern states?',
        model_answer:
          'Source D shows that legal segregation separated Black and white travellers physically into separate doors and waiting rooms, stamping second-class status onto daily public life under the false claim of "separate but equal".',
        context:
          'Confirmed by the 1896 Plessy v. Ferguson Supreme Court ruling, Jim Crow laws enforced strict separation across trains, buses, schools, hospitals, and water fountains until the 1950s–60s.',
        discussion_prompt:
          'Why could segregated schools and waiting rooms never genuinely be "equal" under Jim Crow?',
      },
      {
        letter: 'E',
        title: 'NAACP Silent Parade Against Racial Violence in New York',
        type: 'image',
        image: '/images/aqa_america_opportunity/l04_src_e_naacp_harlem_1920s.jpg',
        image_alt: 'Archival photograph of hundreds of African American men marching silently in suits down Fifth Avenue in New York carrying protest banners against lynching',
        caption: 'African American citizens marching in the NAACP Silent Parade in New York City, demanding federal anti-lynching protection and civil rights (LOC, Public Domain).',
        provenance: 'Archival press photograph of an NAACP anti-lynching march along Fifth Avenue, New York.',
        question_badge: 'Resistance & Agency',
        question: 'What does Source E prove about how African Americans responded to lynching and Klan terror?',
        model_answer:
          'Source E proves that African Americans did not passively accept racial violence; led by the NAACP, thousands organised dignified public protests to demand federal anti-lynching laws and equal citizenship.',
        context:
          'Founded in 1909 by W.E.B. Du Bois and Ida B. Wells-Barnett, the NAACP fought tireless legal and publicity battles during the 1920s, though southern senators blocked federal anti-lynching bills.',
        discussion_prompt:
          'Why did the NAACP choose silent, dignified marching rather than angry slogans for this Fifth Avenue protest?',
      },
    ],
    vocab: [
      { term: 'Red Scare', definition: 'The wave of anti-communist panic across the USA in 1919–20 following Russia’s 1917 revolution, strikes, and bombings.' },
      { term: 'Immigration restrictions', definition: 'Federal laws in 1921 and 1924 that ended open entry by capping visas strictly by nationality.' },
      { term: 'Emergency Quota Act 1921', definition: 'A law limiting yearly immigration to 357,000, using 3% of each country’s 1910 US population.' },
      { term: 'National Origins Act 1924', definition: 'A tighter quota law cutting immigration to 2% of 1890 census numbers and banning Asian immigration.' },
      { term: 'Sacco and Vanzetti', definition: 'Two Italian-born anarchists convicted of murder in 1921 on disputed evidence and executed in 1927 amid prejudice.' },
      { term: 'Jim Crow laws', definition: 'State and local laws across the American South enforcing strict racial segregation and denying Black voting rights.' },
      { term: 'Lynching', definition: 'Illegal, racist mob killings—often by hanging—used to terrorise African Americans in southern and border states.' },
      { term: 'Ku Klux Klan', definition: 'A violent white supremacist group revived in 1915 that reached five million members targeting Black people, Jews, Catholics, and immigrants.' },
    ],
    vocab_cloze_text:
      'Postwar strikes and bombings triggered the 1919–20 [Red Scare], inspiring strict [Immigration restrictions] through the [Emergency Quota Act 1921] and [National Origins Act 1924]. In court, anti-immigrant bias tainted the trial of [Sacco and Vanzetti]. Meanwhile, southern [Jim Crow laws] and racist mob [Lynching] forced Black families north, even as the revived [Ku Klux Klan] surged to five million members.',
    do_now: [
      { stage: 1, question: 'From Lesson 3: Which constitutional amendment launched Prohibition in January 1920?', answer: 'The 18th Amendment', explanation: 'Passed in 1919 and enforced by the Volstead Act.' },
      { stage: 2, question: 'From Lesson 3: What were the secret password-only drinking bars of the 1920s called?', answer: 'Speakeasies', explanation: 'New York City alone held around 32,000 illegal speakeasies.' },
      { stage: 3, question: 'From Lesson 3: What happened in Chicago on 14 February 1929 that turned public opinion against Prohibition?', answer: 'The St Valentine’s Day Massacre', explanation: 'Al Capone’s gunmen murdered seven members of Bugs Moran’s rival gang.' },
      { stage: 4, question: 'From Lesson 2: Name one contrast between urban ‘flappers’ and rural farm wives in the 1920s.', answer: 'Flappers enjoyed jazz clubs and electric comforts while 85% of farms lacked electricity', explanation: 'Consumer leisure bypassed most rural and working-class women.' },
      { stage: 5, question: 'From Lesson 1: Why did Treasury Secretary Andrew Mellon cut taxes for wealthy Americans?', answer: 'To encourage rich elites to invest in businesses and shares', explanation: 'Tax cuts were a pillar of Republican pro-business policy.' },
    ],
    quiz: [
      { stage: 1, q: 'Which overseas event triggered fear of communist revolution during America’s 1919–20 Red Scare?', options: ['The 1917 Russian Revolution', 'The 1929 Wall Street Crash', 'The 1918 Kiel Mutiny', 'The 1926 General Strike in Britain'], a: 'The 1917 Russian Revolution', explanation: 'Bolshevik victory in Russia alarmed US leaders when 1919 strikes and bombings erupted.' },
      { stage: 1, q: 'Who led the 1919–1920 federal raids arresting around 6,000 suspected radicals without warrants?', options: ['President Calvin Coolidge', 'Attorney General A. Mitchell Palmer', 'Senator Huey Long', 'Henry Ford'], a: 'Attorney General A. Mitchell Palmer', explanation: 'The Palmer Raids arrested thousands and deported over 500 immigrants aboard the Buford.' },
      { stage: 1, q: 'Roughly how many American workers took part in postwar strikes during 1919?', options: ['Fifty thousand', 'Four hundred thousand', 'Four million', 'Thirty million'], a: 'Four million', explanation: 'Rising prices and union demands led four million workers to strike in 1919.' },
      { stage: 1, q: 'What happened to over five hundred detainees arrested in the 1919–1920 Palmer Raids?', options: ['Executed without trial', 'Deported aboard the ship Buford', 'Elected to Congress', 'Sent to Hollywood'], a: 'Deported aboard the ship Buford', explanation: 'Over five hundred foreign-born detainees were deported even though most proved innocent.' },
      { stage: 2, q: 'How did the Emergency Quota Act of 1921 limit European immigration?', options: ['It banned all British immigrants', 'Capped arrivals at 357,000 and 3% of 1910 population', 'It let every European enter freely', 'It required immigrants to buy a Model T'], a: 'Capped arrivals at 357,000 and 3% of 1910 population', explanation: 'The 1921 Act imposed the first strict nationality quota.' },
      { stage: 2, q: 'Which migrants did the 1924 National Origins Act deliberately starve of visas?', options: ['British and German Protestants', 'Migrants from Italy, Poland, and Russia', 'Canadian farmers', 'Australian sailors'], a: 'Migrants from Italy, Poland, and Russia', explanation: 'Using the older 1890 census sharply reduced Catholic and Jewish visas.' },
      { stage: 2, q: 'Which continent’s migrants were banned completely under the 1924 National Origins Act?', options: ['Britain and Ireland', 'Asian immigration outright', 'Canada and Mexico', 'Scandinavia'], a: 'Asian immigration outright', explanation: 'The 1924 Act excluded Asian immigration outright while privileging northern Europe.' },
      { stage: 2, q: 'What quota ceiling did the 1924 National Origins Act apply to each nationality?', options: ['Ten per cent of 1920', 'Two per cent of its 1890 census', 'Five per cent of 1900', 'Fifty per cent of 1910'], a: 'Two per cent of its 1890 census', explanation: 'Shifting back to 1890 favoured northern European Protestants over southern and eastern Europeans.' },
      { stage: 3, q: 'Who were Nicola Sacco and Bartolomeo Vanzetti?', options: ['Two Chicago Prohibition agents', 'Two Italian-born anarchists convicted of a 1920 murder', 'Two Republican senators from Ohio', 'Two Harlem jazz musicians'], a: 'Two Italian-born anarchists convicted of a 1920 murder', explanation: 'Their 1921 conviction and 1927 execution became a global symbol of judicial bias.' },
      { stage: 3, q: 'Why did critics doubt Sacco and Vanzetti’s murder conviction?', options: ['The crime never happened', 'Eyewitnesses disagreed and ballistics failed to match Sacco’s gun', 'Sacco was in London in 1920', 'Capone admitted committing the robbery'], a: 'Eyewitnesses disagreed and ballistics failed to match Sacco’s gun', explanation: 'Judge Thayer’s hostility and unconvincing forensic proof made the trial deeply unfair.' },
      { stage: 3, q: 'In which year were Sacco and Vanzetti executed in Massachusetts?', options: ['1920', '1923', '1927', '1933'], a: '1927', explanation: 'Despite global protests and appeals, they were executed in August 1927.' },
      { stage: 3, q: 'How did Judge Webster Thayer display prejudice during the Sacco and Vanzetti trial?', options: ['Dropped all charges immediately', 'Openly mocked their foreign accents and radical beliefs', 'Replaced jurors with Italian workers', 'Pardoned them in 1925'], a: 'Openly mocked their foreign accents and radical beliefs', explanation: 'Hostility toward immigrants and anarchists tainted the courtroom verdict.' },
      { stage: 4, q: 'What did "Jim Crow laws" enforce across the American South during the 1920s?', options: ['Equal pay for women', 'Strict segregation across schools, hospitals, and buses', 'Free land for sharecroppers', 'Bans on Model T cars'], a: 'Strict segregation across schools, hospitals, and buses', explanation: 'Jim Crow separated public life while poll taxes and literacy tests blocked Black voters.' },
      { stage: 4, q: 'Roughly how many African Americans were murdered by racist mob lynchings during the 1920s?', options: ['Over four hundred', 'Under five', 'Fifty thousand', 'Lynching ended in 1865'], a: 'Over four hundred', explanation: 'Mob violence terrorised southern communities while Congress blocked federal anti-lynching laws.' },
      { stage: 4, q: 'How many African Americans moved from the South to northern cities in the Great Migration (1916–1930)?', options: ['Fifty thousand', 'Over 1.5 million', 'Twenty million', 'None until 1954'], a: 'Over 1.5 million', explanation: 'Millions headed to Chicago, Detroit, and New York seeking industrial jobs and safety.' },
      { stage: 4, q: 'How did Congress respond to demands for federal laws against racist mob lynching in the 1920s?', options: ['Executed every Klan member', 'Blocked federal anti-lynching bills', 'Abolished southern state courts', 'Passed the Voting Rights Act in 1925'], a: 'Blocked federal anti-lynching bills', explanation: 'Congress failed to pass federal anti-lynching laws while racial violence persisted.' },
      { stage: 5, q: 'Which 1915 silent film helped inspire the 1920s revival of the Ku Klux Klan?', options: ['The Jazz Singer', 'The Birth of a Nation', 'Metropolis', 'The Kid'], a: 'The Birth of a Nation', explanation: 'D.W. Griffith’s racist film glorified the original Klan and sparked its 1915 revival.' },
      { stage: 5, q: 'Approximately how many members did the Ku Klux Klan reach at its 1920s peak?', options: ['Fifty thousand', 'Five hundred thousand', 'Nearly five million', 'Twenty million'], a: 'Nearly five million', explanation: 'By 1925 the Klan boasted up to five million members across southern and northern states.' },
      { stage: 5, q: 'Besides African Americans, which other groups did the 1920s Ku Klux Klan target?', options: ['White Protestants', 'Catholics, Jews, and recent immigrants', 'Republican presidents', 'Ford assembly-line engineers'], a: 'Catholics, Jews, and recent immigrants', explanation: 'The second Klan championed "100% American" White Anglo-Saxon Protestant supremacy.' },
      { stage: 5, q: 'Why did Ku Klux Klan membership collapse rapidly after 1925?', options: ['The Supreme Court banned the Klan in 1925', 'Grand Dragon D.C. Stephenson’s brutal murder conviction exposed Klan hypocrisy and corruption', 'All Black citizens left Indiana', 'Prohibition ended in 1925'], a: 'Grand Dragon D.C. Stephenson’s brutal murder conviction exposed Klan hypocrisy and corruption', explanation: 'Stephenson’s 1925 conviction horrified members who had joined claiming moral values.' },
    ],
    exam_practice: {
      interpretations: {
        interp_a: {
          author: 'A Republican Senator Supporting the 1924 Quota Act',
          provenance: 'Adapted from a speech delivered in the US Senate during debates on the National Origins Act, May 1924.',
          text: 'America must safeguard its historic character before vast waves of unassimilated southern and eastern Europeans overwhelm our cities. Limiting immigration to two per cent of our 1890 population preserves high wages for native workers and keeps out dangerous foreign revolutionaries.',
        },
        interp_b: {
          author: 'Modern Civil Rights Historian (2020)',
          provenance: 'Adapted from a 2020 university study of intolerance in 1920s America, examining court records, census data, and NAACP archives.',
          text: 'Rather than protecting American liberty, 1920s intolerance betrayed it. The 1921 and 1924 Quota Acts enshrined racial prejudice into federal law, the execution of Sacco and Vanzetti mocked fair trials, and five million Klansmen enforced terror alongside southern Jim Crow segregation.',
        },
      },
      q1: {
        question: 'How does Interpretation B differ from Interpretation A about intolerance and immigration restrictions in 1920s America? Explain your answer based on what it says in Interpretations A and B. [4 marks]',
        tier_l1:
          'Interpretation A says immigration limits were good to protect American jobs and keep out radicals. Interpretation B says the laws were racist and hurt liberty.',
        tier_l2:
          'Interpretation A defends the 1924 quota as necessary to "safeguard its historic character", protect wages, and block "foreign revolutionaries". By contrast, Interpretation B argues these restrictions "betrayed" liberty by writing "racial prejudice into federal law" alongside unfair trials and Klan terror.',
        tier_l4:
          '<p>Interpretation A defends 1920s immigration restrictions as essential protection, claiming the 1924 quota safeguarded America’s "historic character", protected "high wages for native workers", and kept out "dangerous foreign revolutionaries". By contrast, Interpretation B directly opposes this view, arguing that 1920s intolerance "betrayed" American liberty. Rather than protecting workers fairly, Interpretation B condemns the 1921 and 1924 Quota Acts for enshrining "racial prejudice into federal law" while linking them to the unfair execution of Sacco and Vanzetti and Ku Klux Klan terror.</p>',
      },
      q2: {
        question: 'Why might the authors of Interpretations A and B have a different interpretation about intolerance and immigration restrictions in 1920s America? Explain your answer using Interpretations A and B and your contextual knowledge. [4 marks]',
        tier_l1:
          'Interpretation A is from a politician in 1924 trying to pass the quota law. Interpretation B is from a historian in 2020 looking back at court records and NAACP files.',
        tier_l2:
          'The Senator in Interpretation A spoke during the May 1924 Senate debate to persuade lawmakers to pass the National Origins Act, appealing to Red Scare fears and WASP voters. Conversely, the historian in Interpretation B wrote in 2020 with hindsight and civil rights archives, exposing how quota laws, biased courts, and KKK violence harmed minorities.',
        tier_l4:
          '<p>The two authors differ because of their opposing positions, dates, and purposes. Speaking in May 1924 during the Senate vote on the National Origins Act, the Republican Senator in Interpretation A had a clear political motive to win support from WASP voters by portraying southern and eastern Europeans as threats to wages and security. By contrast, the modern civil rights historian wrote Interpretation B in 2020 with historical distance, examining court transcripts and NAACP archives to critique how 1920s laws and mob violence denied minority rights.</p>',
      },
      q3: {
        question: 'Which interpretation gives the more convincing opinion about intolerance and division in 1920s America? Explain your answer based on your contextual knowledge and what it says in Interpretations A and B. [8 marks]',
        tier_l1:
          'Interpretation B is more convincing because Sacco and Vanzetti had an unfair trial, the KKK grew to five million members, and Jim Crow kept Black people segregated.',
        tier_l2:
          'Interpretation A is accurate in reflecting genuine postwar fears among native-born Protestants following the 1919 strikes and bombings that sparked the Red Scare. However, Interpretation B is far more convincing because the 1924 National Origins Act deliberately used 1890 census numbers to cut Italian, Polish, and Jewish visas and ban Asians, Sacco and Vanzetti were executed despite weak evidence, and over 400 Black Americans were lynched.',
        tier_l4:
          '<p>Interpretation A accurately reflects why many White Anglo-Saxon Protestants backed restriction in the early 1920s. Following Russia’s 1917 revolution, four million workers struck in 1919 and anarchist parcel bombs sparked the Red Scare and Palmer Raids, making fears of foreign radicals genuine. Yet Interpretation A’s claim that quotas simply protected American liberty ignores how deliberately discriminatory the system became: shifting the baseline from 1910 to 1890 cut Italian, Polish, and Russian Jewish entry while banning Asian migrants altogether.</p><p>Interpretation B is therefore far more convincing when tested against 1920s evidence. Not only did the 1921 and 1924 Quota Acts privilege northern European Protestants, but judicial prejudice cost Italian anarchists Nicola Sacco and Bartolomeo Vanzetti their lives in 1927 despite weak ballistics and Judge Thayer’s open hostility. Simultaneously, southern Jim Crow laws denied Black Americans the vote, over four hundred Black citizens were murdered by mob lynching, and the Ku Klux Klan swelled to five million members across northern and southern states alike. Interpretation B exposes this widespread reality of division.</p>',
      },
      q4: {
        question: 'Describe two ways in which African Americans experienced racism or racial tension during the 1920s. [4 marks]',
        feature1_model:
          'One way was through southern Jim Crow laws and mob lynching. Laws enforced strict segregation across schools and buses, poll taxes denied voting rights, and mobs murdered over four hundred Black citizens in the 1920s.',
        feature2_model:
          'A second way was terror from the revived Ku Klux Klan and northern housing barriers. The Klan grew to five million members burning crosses, while Great Migration newcomers in northern cities faced crowded ghettos and race riots.',
      },
      q6: {
        question: 'Which of the following was the more important cause of intolerance in 1920s America: • fear of communism and immigration (the Red Scare) • racism and white supremacy (Jim Crow and the Ku Klux Klan)? Explain your answer with reference to both bullet points. [12 marks]',
        bullets: ['fear of communism and immigration (the Red Scare)', 'racism and white supremacy (Jim Crow and the Ku Klux Klan)'],
        tier_l1:
          'The Red Scare made people scared of immigrants and communists so they arrested 6,000 people and executed Sacco and Vanzetti. Also racism caused Jim Crow laws and the Ku Klux Klan.',
        tier_l2:
          'Fear of communism and immigration drove the 1919–20 Palmer Raids, the 1921 and 1924 Quota Acts shutting out southern and eastern Europeans, and the 1927 execution of Sacco and Vanzetti. Meanwhile, racism and white supremacy enforced southern Jim Crow segregation, over 400 mob lynchings, and the revival of the Ku Klux Klan to five million members across both South and North.',
        tier_l4:
          '<p>Fear of communism and immigration ignited sharp federal intolerance immediately after the First World War. Inspired by the 1917 Russian Revolution, four million 1919 strikers, and anarchist bombings, the Red Scare produced Attorney General Palmer’s raids arresting six thousand suspects and deporting over five hundred migrants without trial. That panic soon hardened into the Emergency Quota Act (1921) and National Origins Act (1924), shutting America’s "Open Door" on southern and eastern Europeans, and tainted the 1921 trial of Sacco and Vanzetti until their execution in 1927.</p><p>However, racism and white supremacy represented a far deeper, older, and wider force across American society. Across the South, Jim Crow laws segregated schools, transport, and courts while poll taxes blocked Black voting and over four hundred African Americans perished in mob lynchings. Simultaneously, the revived Ku Klux Klan swelled to five million members by 1925—spreading into northern states like Indiana—and fused anti-Black terror with hatred of Jews, Catholics, and non-Protestant immigrants.</p><p>Overall, racism and white supremacy were the more deep-rooted and enduring cause of intolerance. Whereas Red Scare panic cooled after 1920 and Klan ranks fell after Stephenson’s 1925 murder trial, WASP racial beliefs actively shaped the 1924 National Origins Act itself—banning Asian arrivals outright—while Jim Crow segregation and violence persisted long after the 1920s ended.</p>',
      },
    },
    four_corners: {
      prompt: 'Which force exposed the deepest division inside 1920s America?',
      corners: [
        { label: 'Red Scare Panic', summary: '1919–20 Palmer Raids arrested 6,000 suspected foreign radicals.' },
        { label: '1921 & 1924 Quotas', summary: 'Cut Italian, Polish, Jewish visas and barred Asian migrants.' },
        { label: 'Sacco & Vanzetti', summary: '1927 electric-chair execution exposed anti-immigrant bias.' },
        { label: 'Jim Crow & KKK', summary: 'Segregation, 400+ lynchings, and 5 million Klansmen.' },
      ],
    },
  },
];

module.exports = { KT1_LESSONS };
