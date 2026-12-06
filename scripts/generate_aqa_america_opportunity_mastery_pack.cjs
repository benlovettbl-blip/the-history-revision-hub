/**
 * scripts/generate_aqa_america_opportunity_mastery_pack.cjs
 *
 * Compiles 3 Complete Unseen 40-Mark AQA GCSE (9–1) History Paper 1 Section A (8145/1A/D)
 * Summative Mock Papers, 3 Paired Teacher Mark Schemes & Level 4 Grade 9 WAGOLLs,
 * and the unified Complete Course Mastery Exam Pack (`public/pdfs/aqa_america_opportunity_mastery_pack_FULL.pdf`).
 *
 * Strictly calibrated to AQA Paper 1 Section A (8145/1A/D) Tariffs (40 Marks Total • 60 Mins • 0 SPaG):
 *  - Q1: How does Interpretation B differ from Interpretation A? (4m — Content ONLY, ~80–105w)
 *  - Q2: Why might the authors of Interpretations A and B have a different interpretation? (4m — Provenance ONLY, ~85–110w)
 *  - Q3: Which interpretation gives the more convincing opinion? (8m — Own Knowledge + Verdict, ~240–280w)
 *  - Q4: Describe two problems / features / ways... (4m — 2 × 2m, ~65–85w)
 *  - Q5: In what ways were the lives of Americans affected by ...? (8m — Developed Impact, ~200–245w)
 *  - Q6: Which of the following was the more important reason why / way in which ...? (12m — Two Bullets + Link + Verdict; 0 SPaG, ~310–375w)
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'aqa_america_opportunity');
const ROOT_UNIT_DIR = path.join(ROOT, 'units', 'aqa_america_opportunity');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'aqa_america_opportunity');
const PUB_PDF_DIR = path.join(ROOT, 'public', 'pdfs');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\9f9b443e-e31a-4404-a38d-f14cbd0eea81\\scratch\\print_previews';

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const BARCODE_SVG = `
  <div style="display: flex; flex-direction: column; align-items: center; gap: 2px;">
    <svg width="220" height="26" viewBox="0 0 220 26" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="220" height="26" fill="#ffffff"/>
      <rect x="6" y="0" width="3" height="26" fill="#000000"/>
      <rect x="12" y="0" width="2" height="26" fill="#000000"/>
      <rect x="19" y="0" width="4" height="21" fill="#000000"/>
      <rect x="27" y="0" width="2" height="21" fill="#000000"/>
      <rect x="33" y="0" width="5" height="21" fill="#000000"/>
      <rect x="42" y="0" width="2" height="21" fill="#000000"/>
      <rect x="49" y="0" width="4" height="21" fill="#000000"/>
      <rect x="57" y="0" width="2" height="21" fill="#000000"/>
      <rect x="64" y="0" width="5" height="21" fill="#000000"/>
      <rect x="74" y="0" width="3" height="21" fill="#000000"/>
      <rect x="82" y="0" width="2" height="21" fill="#000000"/>
      <rect x="89" y="0" width="4" height="21" fill="#000000"/>
      <rect x="98" y="0" width="5" height="21" fill="#000000"/>
      <rect x="108" y="0" width="2" height="21" fill="#000000"/>
      <rect x="115" y="0" width="4" height="21" fill="#000000"/>
      <rect x="124" y="0" width="3" height="21" fill="#000000"/>
      <rect x="132" y="0" width="5" height="21" fill="#000000"/>
      <rect x="142" y="0" width="2" height="21" fill="#000000"/>
      <rect x="149" y="0" width="4" height="21" fill="#000000"/>
      <rect x="158" y="0" width="3" height="21" fill="#000000"/>
      <rect x="166" y="0" width="5" height="21" fill="#000000"/>
      <rect x="176" y="0" width="2" height="21" fill="#000000"/>
      <rect x="183" y="0" width="4" height="21" fill="#000000"/>
      <rect x="192" y="0" width="3" height="21" fill="#000000"/>
      <rect x="200" y="0" width="2" height="26" fill="#000000"/>
      <rect x="206" y="0" width="4" height="26" fill="#000000"/>
    </svg>
    <div style="font-family: 'Courier New', monospace; font-size: 6.8pt; font-weight: bold; letter-spacing: 1.4px;">
      INDEPENDENT PRACTICE PAPER &bull; NOT ENDORSED BY AQA
    </div>
  </div>`;

const MOCK_PAPERS = [
  {
    num: 1,
    paperId: 'aqa_america_opportunity_mock_1_paper',
    msId: 'aqa_america_opportunity_mock_1_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 1',
    subtitle: '1920s Boom & Women, Great Depression (1929–32), Post-War America & Causes of the 1920s Boom',
    interpTopic: 'the changing lives of women in the United States during the 1920s',
    interpA: {
      label: 'Interpretation A',
      author: 'New York Magazine Feature (1926)',
      provenance: 'Adapted from a 1926 lifestyle article in a New York women’s fashion magazine celebrating modern city life.',
      text: 'The American woman of 1926 has broken free from Victorian chains. With shorter skirts, the vote, and electric vacuum cleaners saving hours of housework, young women flock into offices, drive cars, smoke in cafés, and dance the Charleston in full equality with men.',
    },
    interpB: {
      label: 'Interpretation B',
      author: 'Modern Social Historian (2018)',
      provenance: 'Adapted from a 2018 academic study of women’s work and family life across urban and rural America during the 1920s.',
      text: 'Flapper independence reached mainly affluent young women in northern cities. Most American wives lacked rural electricity, still shouldered heavy housework, earned roughly half of male factory wages, and found traditional churches and Black women’s exclusions virtually unchanged.',
    },
    q1: {
      stem: 'How does Interpretation B differ from Interpretation A about the changing lives of women in the United States during the 1920s? Explain your answer based on what it says in Interpretations A and B.',
      model:
        '<p>Interpretation A presents 1920s American women as thoroughly liberated, claiming that shorter skirts, the vote, and electric appliances freed women to enter offices, drive, smoke, and enjoy “full equality with men”. By contrast, Interpretation B argues that change remained narrow and uneven, insisting that “flapper independence reached mainly affluent young women in northern cities”, while most women lacked rural electricity, earned half of male factory wages, continued heavy housework, and saw traditional attitudes and racial exclusions unchanged.</p>',
    },
    q2: {
      stem: 'Why might the authors of Interpretations A and B have a different interpretation about the changing lives of women in the United States during the 1920s? Explain your answer using Interpretations A and B and your contextual knowledge.',
      model:
        '<p>The two interpretations differ because of their contrasting audiences, dates, and sources of evidence. Interpretation A came from a commercial 1926 New York fashion magazine aimed at wealthier urban readers buying modern clothes, cosmetics, and electrical goods, giving it a strong motive to highlight glamorous city flappers while ignoring rural poverty. By contrast, Interpretation B was written in 2018 by an independent social historian with access to nationwide census pay statistics, rural surveys, and Black women’s records, enabling a balanced comparison across class, region, and race.</p>',
    },
    q3: {
      stem: 'Which interpretation gives the more convincing opinion about the changing lives of women in the United States during the 1920s? Explain your answer based on your contextual knowledge and what it says in Interpretations A and B.',
      model:
        '<p>Interpretation A is convincing in capturing real breakthroughs experienced by middle-class urban women in the 1920s. Ratification of the Nineteenth Amendment (1920) granted women the national vote, female clerical workers and telephone operators surged from two million to over ten million employed women, and household ownership of irons and washing machines rose rapidly in electrified towns. Unmarried urban “flappers” cut their hair, drove Model T cars, danced the Charleston, and rejected strict chaperones.</p><p>Nevertheless, Interpretation B is substantially more convincing overall because it reflects the limits faced by the clear majority of women. Across southern and Midwest farms, over 80% of rural households lacked electricity in 1929, leaving women hauling water and scrubbing laundry by hand. Even working women rarely escaped lower-paid secretarial or textile mill jobs—earning around 55% of male wages—while state legislatures and unions remained male-dominated. Moreover, fundamentalist Bible Belt churches denounced flappers through groups like the Anti-Flirt Club, and southern Black women remained stripped of voting rights by poll taxes and restricted mainly to poorly paid domestic service. Therefore, Interpretation B provides the far more accurate nationwide assessment.</p>',
    },
    q4: {
      tag: 'Part 2.1: The Wall Street Crash & Great Depression (1929–32)',
      stem: 'Describe two problems faced by unemployed Americans between 1929 and 1932.',
      f1: 'One severe problem was homelessness and destitute living conditions. Without national unemployment insurance, laid-off workers who defaulted on mortgages or rent were evicted into makeshift tin and cardboard shantytowns nicknamed “Hoovervilles” on city wastelands.',
      f2: 'A second problem was hunger and reliance on charity breadlines. By 1932 roughly thirteen million workers (25%) were jobless, city relief funds ran dry, and families queued for hours at church soup kitchens or sold apples on street corners.',
    },
    q5: {
      tag: 'Part 3.1: Post-War Affluence & Suburban Society (1945–60)',
      stem: 'In what ways were the lives of Americans affected by post-war affluence and consumer society between 1945 and 1960? Explain your answer.',
      model:
        '<p>Between 1945 and 1960, surging post-war employment, wartime household savings ($140 billion), and the 1944 GI Bill transformed living standards for millions of middle-class and white working-class families. Mass-produced suburbs such as William Levitt’s Levittown offered affordable mortgages on fitted modern homes, car ownership passed seventy million vehicles, and television sets reached nearly ninety percent of households by 1960. At the same time, teenagers emerged for the first time as a distinct consumer group with spending power for rock ’n’ roll records, blue jeans, and drive-in cinemas, prompting anxiety among conservative parents over youth rebellion.</p><p>However, post-war affluence affected different social groups deeply unequally. Suburban idealisation pushed many married women out of wartime factory work back toward full-time domestic homemaking, later criticised by Betty Friedan. Even more sharply, Levittown developer covenants and discriminatory Federal Housing Administration mortgage rules explicitly barred African Americans from buying suburban homes—concentrating Black families inside underfunded inner cities and sharpening racial inequality alongside booming national wealth.</p>',
    },
    q6: {
      tag: 'Part 1.1: Reasons for the 1920s Economic ‘Boom’',
      stem: 'Which of the following was the more important reason for the 1920s economic ‘boom’ in the United States:',
      bullets: ['Republican government policies (low taxes, tariffs and laissez-faire)', 'Henry Ford’s mass production and new hire-purchase credit?'],
      model:
        '<p>Republican government policies created vital domestic protection and business confidence after 1920. Presidents Warren Harding and Calvin Coolidge followed laissez-faire principles summed up as “the business of America is business”, leaving corporations lightly regulated and weak against trade unions. Simultaneously, Treasury Secretary Andrew Mellon cut federal income and corporate taxes so wealthy investors poured capital into new factories, while the 1922 Fordney-McCumber Tariff raised import duties up to forty per cent—shielding American manufacturers from cheaper European competition and reserving the vast home market for US firms.</p><p>However, Henry Ford’s moving assembly line and hire-purchase credit directly drove the consumer demand that turned factories into booming engines. At Highland Park and River Rouge, Ford timed single repetitive tasks on moving belts, dropping Model T prices from $850 to $295 and turning out one car every ten seconds by 1925—supporting four million jobs across steel, rubber, glass, petrol, and road building. Alongside this, “buy now, pay later” hire purchase let ordinary households acquire cars, radios, and refrigerators with small deposits—buying roughly sixty percent of cars and eighty percent of radios on credit.</p><p>These two forces worked in tandem: Republican tax cuts and protective tariffs gave industrialists capital and domestic market space, yet goods would have piled up unsold without affordable mass-production prices and credit. Overall, Ford’s mass production and hire purchase were the more dynamic direct driver of the consumer ‘boom’, because falling prices and instalment buying turned luxury inventions into everyday purchases for millions.</p>',
    },
  },
  {
    num: 2,
    paperId: 'aqa_america_opportunity_mock_2_paper',
    msId: 'aqa_america_opportunity_mock_2_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 2',
    subtitle: 'Prohibition Debate (1920–33), 1920s Immigration Quotas, WWII Home Front & Civil Rights vs Black Power',
    interpTopic: 'the impact of Prohibition on the United States between 1920 and 1933',
    interpA: {
      label: 'Interpretation A',
      author: 'Anti-Saloon League Speaker (1925)',
      provenance: 'Adapted from a 1925 speech to church congregations by an Anti-Saloon League organiser defending the Eighteenth Amendment.',
      text: 'Five years of constitutional Prohibition have rescued thousands of working families from the curse of the saloon. Alcohol consumption has fallen dramatically, factory absentee rates have dropped, and respectable towns enjoy quieter streets and higher savings for wives and children.',
    },
    interpB: {
      label: 'Interpretation B',
      author: 'Modern Historian of 1920s America (2020)',
      provenance: 'Adapted from a 2020 scholarly history examining federal Prohibition Bureau reports, Chicago court records, and treasury statistics.',
      text: 'Far from purifying America, Prohibition turned millions of citizens into routine lawbreakers. Only 1,500 poorly paid federal agents could not guard borders or 30,000 New York speakeasies, handing Al Capone’s violent Chicago Outfit immense bootlegging profits while corrupting police and mayors.',
    },
    q1: {
      stem: 'How does Interpretation B differ from Interpretation A about the impact of Prohibition on the United States between 1920 and 1933? Explain your answer based on what it says in Interpretations A and B.',
      model:
        '<p>Interpretation A argues that Prohibition brought clear social benefits, claiming alcohol use dropped, factory attendance improved, and working families enjoyed quieter streets and saved more money. By contrast, Interpretation B portrays Prohibition as a destructive failure that turned millions into lawbreakers, explaining that 1,500 poorly paid federal agents failed to police borders or 30,000 New York speakeasies—instead handing Al Capone’s gang vast profits while corrupting police and city officials.</p>',
    },
    q2: {
      stem: 'Why might the authors of Interpretations A and B have a different interpretation about the impact of Prohibition on the United States between 1920 and 1933? Explain your answer using Interpretations A and B and your contextual knowledge.',
      model:
        '<p>They hold opposing views because of their contrasting dates, roles, and motives. Interpretation A was delivered in 1925 by a temperance campaigner from the Anti-Saloon League speaking to supportive church congregations; their goal was to defend the Eighteenth Amendment before disillusionment peaked with the 1929 St Valentine’s Day Massacre. Conversely, Interpretation B was written in 2020 by a modern academic historian with full hindsight of the 1933 Twenty-First Amendment repeal and access to government treasury and police corruption records.</p>',
    },
    q3: {
      stem: 'Which interpretation gives the more convincing opinion about the impact of Prohibition on the United States between 1920 and 1933? Explain your answer based on your contextual knowledge and what it says in Interpretations A and B.',
      model:
        '<p>Interpretation A has limited validity regarding early consumption trends and small rural communities. Immediately after the Volstead Act took effect in January 1920, recorded per-capita alcohol consumption initially dropped by roughly half, saloons closed across rural Bible Belt towns, and arrests for public drunkenness fell briefly in small towns where temperance beliefs were already strong.</p><p>However, Interpretation B is far more convincing overall because national enforcement collapsed rapidly in major cities and fuelled violent organised crime. Congress funded only around 1,500–3,000 federal dry agents on low salaries, inviting widespread bribery—as former agent George Remus demonstrated when quitting to become a millionaire bootlegger. Tens of thousands of illegal speakeasies operated openly from Manhattan to Chicago, while moonshiners poisoned thousands with toxic industrial alcohol. Most damagingly, criminal syndicates led by Al Capone’s Chicago Outfit earned $60 million annually from beer, bribed judges and Mayor “Big Bill” Thompson, and murdered over two hundred rivals—culminating in the 1929 St Valentine’s Day Massacre. Once the Great Depression struck, losing alcohol tax revenues became unaffordable, leading FDR and Congress to pass the 1933 Twenty-First Amendment—confirming Interpretation B’s verdict.</p>',
    },
    q4: {
      tag: 'Part 1.4: Immigration Restrictions in the 1920s',
      stem: 'Describe two ways in which immigration to the United States was restricted during the 1920s.',
      f1: 'One restriction was the 1921 Emergency Quota Act, which ended America’s nineteenth-century “Open Door” by capping annual arrivals from any country at just three percent of that nationality’s population living in the US in 1910.',
      f2: 'A second restriction was the 1924 National Origins Act, which tightened the cap to two percent based on the older 1890 census—deliberately slashing southern and eastern European visas while banning Asian immigration completely.',
    },
    q5: {
      tag: 'Part 2.4: WWII Home Front Recovery & Social Change (1941–45)',
      stem: 'In what ways were the lives of American women and African Americans affected by the Second World War between 1941 and 1945? Explain your answer.',
      model:
        '<p>Wartime mobilisation dramatically widened economic opportunities for both groups while leaving stubborn racial and gender barriers intact. With millions of men serving abroad, the War Production Board pulled six million women—symbolised by “Rosie the Riveter”—into aircraft welding, shipbuilding, and munitions assembly lines, cutting female unemployment and building confidence in workplace skills despite lower pay and expectations to step aside in 1945.</p><p>Meanwhile, African Americans pressed the “Double V” campaign for victory over fascism abroad and racism at home. Over one million served—winning acclaim as the Tuskegee Airmen—while A. Philip Randolph’s threatened 1941 March on Washington forced FDR to issue Executive Order 8802 banning racial discrimination in defence plants. Hundreds of thousands moved north and west in a Second Great Migration for war wages, yet segregated barracks, inferior pay, and the 1943 Detroit race riots revealed continuing inequality—fuelling determination for the post-war Civil Rights Movement.</p>',
    },
    q6: {
      tag: 'Part 3.2–3.3: Civil Rights Leadership & Federal Laws (1954–70)',
      stem: 'Which of the following was the more important factor in improving the lives of African Americans between 1954 and 1970:',
      bullets: ['non-violent civil rights campaigns led by Dr Martin Luther King Jr. (1955–1965)', 'Black Power, Malcolm X and urban Black Panther community programmes (1964–1970)?'],
      model:
        '<p>Dr Martin Luther King Jr.’s non-violent direct-action campaigns achieved landmark legal and constitutional breakthroughs across the American South. Building on local organisation by Jo Ann Robinson and Rosa Parks in the 1955–56 Montgomery Bus Boycott, non-violent discipline during sit-ins, Freedom Rides, the 1963 Birmingham protest—where police dogs and hoses horrified television viewers—the 250,000-strong March on Washington, and 1965 Selma marches created undeniable moral pressure. Directly because of this strategy, Congress passed the 1964 Civil Rights Act dismantling Jim Crow public segregation and the 1965 Voting Rights Act outlawing literacy tests, transforming Black voting power across the South.</p><p>However, Malcolm X and the Black Power movement addressed deep economic, policing, and psychological inequalities in northern and western cities that 1964–65 laws left untouched. Malcolm X inspired immense cultural self-respect through his rejection of white-imposed surnames and insistence on human rights and self-defence. Following deadly 1965 Watts and 1967 Detroit riots highlighted in the 1968 Kerner Report, Stokely Carmichael’s Black Power call and Huey Newton and Bobby Seale’s Black Panther Party built free children’s breakfast clinics, health centres, and armed community patrols against police brutality, while Tommie Smith and John Carlos symbolised Black pride at the 1968 Mexico Olympics.</p><p>Ultimately, the two traditions tackled distinct problems: King’s strategy proved far better at winning federal congressional votes to end legalised racial segregation in southern states, whereas Black Power spoke to urban poverty, pride, and self-determination. Overall, King’s non-violent campaigns were the more important driver of measurable nationwide progress between 1954 and 1970 because they secured enforceable federal Civil Rights and Voting Rights statutes protecting millions of citizens permanently.</p>',
    },
  },
  {
    num: 3,
    paperId: 'aqa_america_opportunity_mock_3_paper',
    msId: 'aqa_america_opportunity_mock_3_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 3',
    subtitle: 'Great Society Evaluation (1964–68), Bonus Army & Dust Bowl, McCarthyism & New Deal vs WWII Recovery',
    interpTopic: 'the success of President Lyndon B. Johnson’s Great Society reforms between 1964 and 1968',
    interpA: {
      label: 'Interpretation A',
      author: 'Former Great Society Official (1979 Memoir)',
      provenance: 'Adapted from a 1979 memoir by a former aide who served in President Johnson’s Office of Economic Opportunity during 1964–68.',
      text: 'Lyndon Johnson’s Great Society fulfilled the New Deal’s unfinished promise. Medicare and Medicaid brought dignity to elderly and poor patients, Head Start prepared underprivileged children for school, federal food aid slashed hunger, and poverty fell steeply across America before the decade closed.',
    },
    interpB: {
      label: 'Interpretation B',
      author: 'Modern Political Historian (2021)',
      provenance: 'Adapted from a 2021 scholarly history assessing Lyndon Johnson’s domestic agenda through federal budget records and 1968 urban reports.',
      text: 'While Medicare endured, Great Society ambitions faltered quickly under soaring federal spending commitments and fierce conservative backlash. Federal anti-poverty funds never matched the scale of urban ghetto unemployment exposed by the 1968 Kerner Report, leaving deep inner-city poverty intact.',
    },
    q1: {
      stem: 'How does Interpretation B differ from Interpretation A about the success of President Lyndon B. Johnson’s Great Society reforms between 1964 and 1968? Explain your answer based on what it says in Interpretations A and B.',
      model:
        '<p>Interpretation A celebrates the Great Society as an enduring social triumph that fulfilled the New Deal, claiming Medicare and Medicaid gave healthcare dignity, Head Start prepared poor children for school, and poverty fell steeply. In contrast, Interpretation B argues that while Medicare lasted, Johnson’s reforms faltered under heavy budget pressures and conservative opposition, insisting that anti-poverty funding was too limited to cure urban ghetto unemployment exposed by the 1968 Kerner Report.</p>',
    },
    q2: {
      stem: 'Why might the authors of Interpretations A and B have a different interpretation about the success of President Lyndon B. Johnson’s Great Society reforms between 1964 and 1968? Explain your answer using Interpretations A and B and your contextual knowledge.',
      model:
        '<p>Their interpretations diverge because of their contrasting backgrounds, dates, and sources. Interpretation A was written in 1979 by a former Great Society administrator from the Office of Economic Opportunity, who had personal pride and loyalty to LBJ’s War on Poverty and therefore focused on positive health and education programmes. Conversely, Interpretation B was written in 2021 by an independent political historian consulting long-term federal treasury budgets and the 1968 Kerner Commission findings to evaluate why inner-city poverty endured.</p>',
    },
    q3: {
      stem: 'Which interpretation gives the more convincing opinion about the success of President Lyndon B. Johnson’s Great Society reforms between 1964 and 1968? Explain your answer based on your contextual knowledge and what it says in Interpretations A and B.',
      model:
        '<p>Interpretation A is strongly supported by the legislative scale of Johnson’s 1964–68 reforms. Drawing on overwhelming 1964 election majorities, LBJ signed the Economic Opportunity Act creating Head Start preschools and Job Corps training, launched 1965 Medicare for over-65s and Medicaid for low-income families, increased federal school aid, and introduced urban housing grants—helping pull overall US poverty rates down from roughly 19% in 1964 to around 12% by 1969.</p><p>However, Interpretation B is more convincing overall because it captures why Johnson’s War on Poverty failed to transform entrenched urban inequality. As foreign defence commitments drained federal budgets after 1965, domestic anti-poverty programmes were starved of resources, while Republicans and southern Democrats blocked deeper structural jobs bills. Crucially, dead-end city unemployment and segregated housing persisted across northern cities such as Watts (1965) and Detroit (1967)—just as the 1968 Kerner Report warned that America was still moving toward “two societies, one black, one white—separate and unequal”. Therefore, Interpretation B gives the fuller assessment combining durable healthcare gains with unfinished urban limits.</p>',
    },
    q4: {
      tag: 'Part 3.4: The Women’s Movement (1963–1973)',
      stem: 'Describe two achievements of the women’s movement in the United States between 1963 and 1973.',
      f1: 'One achievement was winning major legal and educational protections against sex discrimination. After Betty Friedan and NOW campaigned publicly—including the 1970 Women’s Strike for Equality—Congress passed the 1972 Education Amendments (Title IX), banning sex discrimination in university admissions and athletics.',
      f2: 'A second achievement was constitutional progress culminating in January 1973. Congress passed the Equal Rights Amendment for state ratification in 1972, and in January 1973 the Supreme Court ruled in Roe v. Wade that women held a constitutional right to access safe, legal abortion.',
    },
    q5: {
      tag: 'Part 3.1: McCarthyism & the Second Red Scare (1947–54)',
      stem: 'In what ways were the lives of Americans affected by McCarthyism and the Second Red Scare between 1947 and 1954? Explain your answer.',
      model:
        '<p>Between 1947 and 1954, Cold War fear of Soviet espionage transformed public trust and personal freedom across government and entertainment. After President Truman introduced federal loyalty checks, the House Un-American Activities Committee (HUAC) investigated Hollywood writers and directors—jailing the “Hollywood Ten” for contempt and prompting studios to blacklist over three hundred actors, scriptwriters, and technicians. High-profile prosecutions of State Department official Alger Hiss and the 1953 execution of Julius and Ethel Rosenberg convinced millions of voters that traitors lurked inside federal institutions.</p><p>From February 1950, Wisconsin Senator Joseph McCarthy exploited these fears by waving lists of alleged Communists in government, union, and university posts. Although McCarthy rarely produced concrete proof, suspected teachers, civil servants, and trade unionists lost livelihoods and reputations, while politicians feared criticising him until Edward R. Murrow’s television broadcasts and the 1954 Army-McCarthy hearings exposed his bullying, leading the Senate to censure him in December 1954.</p>',
    },
    q6: {
      tag: 'Part 2.2–2.4: Recovery From the Great Depression (1933–45)',
      stem: 'Which of the following was the more important reason why the United States recovered from the Great Depression between 1933 and 1945:',
      bullets: ['Franklin D. Roosevelt’s New Deal Alphabet Agencies and reforms (1933–1939)', 'American industrial mobilisation for the Second World War (1939–1945)?'],
      model:
        '<p>FDR’s New Deal stabilised collapsing capitalism and restored hope to millions during the worst years of the slump. In his 1933 Hundred Days, the Emergency Banking Act and Fireside Chats halted bank panics and rescued customer savings, while the CCC gave 2.5 million young men forestry wages, TVA dams brought electricity to the Tennessee Valley, and the WPA employed 8.5 million building schools, roads, and murals. Alongside the 1935 Wagner Act protecting industrial unions and the Social Security Act introducing federal pensions, FDR cut joblessness from 25% in 1933 down toward 14% by 1937—showing federal relief halted starvation and prevented total social breakdown.</p><p>However, the New Deal did not end mass unemployment permanently; indeed, when FDR trimmed relief spending in 1937, the “Roosevelt Recession” pushed unemployment right back above ten million (19%) in 1938. Full recovery arrived only after war erupted in Europe in 1939 and the US joined in December 1941. Lend-Lease orders and the War Production Board pumped unprecedented federal billions into Detroit tanks, Willow Run bombers, and Pacific shipyards—lifting industrial output dramatically, wiping out unemployment altogether by 1943, and raising real farm and factory incomes across every region.</p><p>Both phases played distinct roles: New Deal banking, infrastructure, and union laws kept factories, farms, and workers afloat during the 1930s so America possessed a healthy industrial base when war came. Overall, however, Second World War industrial mobilisation was decisively more important in achieving complete economic recovery, because only massive wartime government spending finally eliminated mass unemployment where peacetime New Deal budgets had stalled in 1938.</p>',
    },
  },
];

function buildMockQuestionBookletHtml(mock) {
  const renderRuledLines = (count) =>
    Array.from({ length: count }, () => '<div class="ruled-line"></div>').join('');

  const renderInteriorPage = (pageNum, innerHtml, turnOver = true) => `
    <div class="page">
      <div class="corner-reg-mark"></div>
      <div class="scanner-margin-zone">
        <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
        <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
        <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
      </div>
      <div class="exam-frame">${innerHtml}</div>
      <div class="exam-page-footer">
        <div class="exam-page-num">${pageNum}</div>
        <div class="exam-barcode-block">${BARCODE_SVG}</div>
        <div class="exam-footer-right">
          ${turnOver ? '<span class="exam-turn-over">Turn over &#9654;</span>' : '<span class="reg-squares">&#9632; &#9632; &#9632;</span>'}
        </div>
      </div>
    </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)}: America, 1920–1973 (AQA 8145/1A/D) | The History Revision Hub</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; background: #f1f5f9; color: #000000; font-family: Arial, Helvetica, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .page {
      width: 210mm; height: 296.8mm; max-height: 296.8mm;
      background: #ffffff; margin: 0 auto; position: relative; overflow: hidden;
      page-break-after: always; break-after: page;
    }
    .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    .corner-reg-mark { position: absolute; top: 8mm; left: 8mm; width: 5mm; height: 5mm; border-top: 2px solid #000; border-left: 2px solid #000; }
    .scanner-margin-zone {
      position: absolute; top: 22mm; bottom: 22mm; left: 3mm; width: 11mm;
      display: flex; flex-direction: column; justify-content: space-around; align-items: center;
    }
    .scanner-text { writing-mode: vertical-rl; transform: rotate(180deg); font-size: 6.5pt; font-weight: 700; color: #555; letter-spacing: 1px; }
    .exam-frame { position: absolute; top: 14mm; left: 17mm; right: 14mm; bottom: 20mm; display: flex; flex-direction: column; }
    .exam-page-footer {
      position: absolute; bottom: 6mm; left: 17mm; right: 14mm; height: 12mm;
      display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #000; padding-top: 2px;
    }
    .exam-page-num { font-size: 10pt; font-weight: 700; }
    .exam-turn-over { font-size: 9pt; font-weight: 700; }
    .reg-squares { font-size: 9pt; letter-spacing: 3px; }
    .q-banner { background: #000000; color: #ffffff; padding: 4px 10px; font-size: 9.5pt; font-weight: 700; margin-bottom: 6px; display: flex; justify-content: space-between; }
    .q-stem { font-size: 10.5pt; line-height: 1.38; margin-bottom: 6px; }
    .q-marks { text-align: right; font-weight: 700; font-size: 10pt; margin: 2px 0 6px 0; }
    .ruled-wrap { flex: 1; display: flex; flex-direction: column; justify-content: flex-start; }
    .ruled-line { height: 8.5mm; border-bottom: 1px dotted #000000; width: 100%; }
    .interp-box { border: 1.5px solid #000000; padding: 10px 13px; margin-bottom: 14px; background: #fafafa; }
    .interp-head { font-size: 10pt; font-weight: 700; border-bottom: 1px solid #000; padding-bottom: 4px; margin-bottom: 6px; }
    .interp-prov { font-size: 9pt; font-style: italic; margin-bottom: 7px; color: #111; }
    .interp-body { font-family: Georgia, serif; font-size: 10.5pt; line-height: 1.48; }
    .bullet-box { border: 1.2px solid #000; padding: 7px 12px; margin: 6px 0; background: #f8f8f8; font-size: 10pt; line-height: 1.45; }
    .total-box { border: 1.5px solid #000; padding: 3px 10px; font-weight: 700; font-size: 9.5pt; align-self: flex-end; margin-top: 6px; }
    @page { size: A4 portrait; margin: 0; }
    @media print { body { background: #fff; } }
  </style>
</head>
<body>
  <!-- PAGE 1: AUTHENTIC EXAM COVER -->
  <div class="page" id="page-1">
    <div style="padding: 14mm 16mm; height: 100%; display: flex; flex-direction: column; justify-content: space-between;">
      <div>
        <div data-department-name="The History Department" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #000; padding-bottom: 6px; margin-bottom: 12px;">
          <div style="font-size: 10.5pt; font-weight: 700;"><span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB</div>
          <div style="font-size: 10pt; font-weight: 700; border: 1.5px solid #000; padding: 2px 8px;">8145/1A/D</div>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 9.5pt;">
          <tr>
            <td style="border: 1.2px solid #000; padding: 6px 8px; width: 50%;"><strong>Surname:</strong></td>
            <td style="border: 1.2px solid #000; padding: 6px 8px; width: 50%;"><strong>Other names:</strong></td>
          </tr>
          <tr>
            <td style="border: 1.2px solid #000; padding: 6px 8px;"><strong>Centre / Class:</strong></td>
            <td style="border: 1.2px solid #000; padding: 6px 8px;"><strong>Date:</strong></td>
          </tr>
        </table>

        <div style="border: 2px solid #000; padding: 12px 16px; margin-bottom: 14px;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
            <span style="font-size: 9.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">GCSE (9–1) History Practice Examination &bull; ${esc(mock.seriesLabel)}</span>
            <span style="font-size: 7.8pt; font-weight: 700; text-transform: uppercase; border: 1.2px solid #000; padding: 1.5px 6px; letter-spacing: 0.4px;">Independent Practice Paper &bull; Not endorsed by AQA</span>
          </div>
          <h1 style="font-size: 20pt; margin: 6px 0 4px 0;">Paper 1 Section A: Period Study</h1>
          <div style="font-size: 13pt; font-weight: 700; margin-bottom: 6px;">Option AD: America, 1920–1973: Opportunity and inequality</div>
          <div style="font-size: 9.5pt; color: #222;">Focus: ${esc(mock.subtitle)}</div>
          <div style="margin-top: 12px; display: flex; justify-content: space-between; border-top: 1.5px solid #000; padding-top: 8px; font-size: 10.5pt; font-weight: 700;">
            <span>Time allowed: 1 hour (60 minutes)</span>
            <span>Total marks: 40 (0 SPaG marks)</span>
          </div>
        </div>

        <div style="border: 1.2px solid #000; padding: 10px 14px; margin-bottom: 12px; font-size: 9.5pt; line-height: 1.48;">
          <div style="font-weight: 700; margin-bottom: 4px; text-transform: uppercase;">Instructions</div>
          <ul style="margin: 0; padding-left: 18px;">
            <li>Use black ink or black ball-point pen.</li>
            <li>Answer <strong>ALL SIX questions</strong> (Questions 01 to 06).</li>
            <li>Read <strong>Interpretations A and B</strong> on Page 2 carefully before answering Questions 01, 02 and 03.</li>
            <li>Write your answers in the spaces provided in this booklet.</li>
          </ul>
        </div>

        <div style="border: 1.2px solid #000; padding: 10px 14px; font-size: 9.5pt; line-height: 1.48;">
          <div style="font-weight: 700; margin-bottom: 4px; text-transform: uppercase;">Information &amp; Mark Allocation</div>
          <table style="width: 100%; border-collapse: collapse; font-size: 9pt; margin-top: 4px;">
            <tr style="background: #f1f5f9;">
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: left;">Question</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: left;">AQA Paper 1A Skill Focus</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: center;">Marks</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: center;">Score</th>
            </tr>
            <tr><td style="border: 1px solid #000; padding: 3px 6px;"><strong>01</strong></td><td style="border: 1px solid #000; padding: 3px 6px;">How Interpretation B differs from A (Content ONLY)</td><td style="border: 1px solid #000; padding: 3px 6px; text-align: center;">4</td><td style="border: 1px solid #000; padding: 3px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 3px 6px;"><strong>02</strong></td><td style="border: 1px solid #000; padding: 3px 6px;">Why authors have a different interpretation (Provenance ONLY)</td><td style="border: 1px solid #000; padding: 3px 6px; text-align: center;">4</td><td style="border: 1px solid #000; padding: 3px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 3px 6px;"><strong>03</strong></td><td style="border: 1px solid #000; padding: 3px 6px;">Which interpretation is more convincing (Contextual Knowledge)</td><td style="border: 1px solid #000; padding: 3px 6px; text-align: center;">8</td><td style="border: 1px solid #000; padding: 3px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 3px 6px;"><strong>04</strong></td><td style="border: 1px solid #000; padding: 3px 6px;">Describe two problems / features / ways (2 &times; 2m)</td><td style="border: 1px solid #000; padding: 3px 6px; text-align: center;">4</td><td style="border: 1px solid #000; padding: 3px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 3px 6px;"><strong>05</strong></td><td style="border: 1px solid #000; padding: 3px 6px;">In what ways were lives affected (Change &amp; Impact)</td><td style="border: 1px solid #000; padding: 3px 6px; text-align: center;">8</td><td style="border: 1px solid #000; padding: 3px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 3px 6px;"><strong>06</strong></td><td style="border: 1px solid #000; padding: 3px 6px;">Two-Bullet Evaluative Essay (0 SPaG marks)</td><td style="border: 1px solid #000; padding: 3px 6px; text-align: center;">12</td><td style="border: 1px solid #000; padding: 3px 6px;"></td></tr>
            <tr style="font-weight: 700; background: #f1f5f9;"><td colspan="2" style="border: 1px solid #000; padding: 4px 6px;">TOTAL FOR PAPER 1 SECTION A</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">40</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
          </table>
        </div>
      </div>

      <div style="text-align: center; border-top: 1px solid #000; padding-top: 8px;">
        ${BARCODE_SVG}
        <div style="font-size: 7.2pt; color: #333; margin-top: 6px;">
          AQA is a registered trademark of AQA Education. Independent Practice Paper &bull; Not endorsed by AQA.
        </div>
      </div>
    </div>
  </div>

  <!-- PAGE 2: INTERPRETATIONS INSERT -->
  ${renderInteriorPage(
    2,
    `
    <div class="q-banner"><span>INTERPRETATIONS BOOKLET INSERT</span><span>USE FOR QUESTIONS 01, 02 AND 03</span></div>
    <div style="font-size: 9.5pt; margin-bottom: 12px;">Read <strong>Interpretations A and B</strong> carefully. They give two different views about <strong>${esc(mock.interpTopic)}</strong>.</div>
    <div class="interp-box">
      <div class="interp-head">${esc(mock.interpA.label)} &mdash; ${esc(mock.interpA.author)}</div>
      <div class="interp-prov">${esc(mock.interpA.provenance)}</div>
      <div class="interp-body">&ldquo;${esc(mock.interpA.text)}&rdquo;</div>
    </div>
    <div class="interp-box">
      <div class="interp-head">${esc(mock.interpB.label)} &mdash; ${esc(mock.interpB.author)}</div>
      <div class="interp-prov">${esc(mock.interpB.provenance)}</div>
      <div class="interp-body">&ldquo;${esc(mock.interpB.text)}&rdquo;</div>
    </div>
    <div style="border: 1px dashed #000; padding: 8px 10px; font-size: 8.8pt; margin-top: auto;">
      <strong>Exam Reminder:</strong> Question 01 tests <em>content only</em>. Question 02 tests <em>provenance only</em> (author, date, purpose, audience). Question 03 tests <em>how convincing</em> both interpretations are using your own contextual knowledge.
    </div>`,
    true,
  )}

  <!-- PAGE 3: Q1 (4m) + Q2 (4m) -->
  ${renderInteriorPage(
    3,
    `
    <div class="q-banner"><span>SECTION A: INTERPRETATIONS</span><span>ANSWER ALL QUESTIONS</span></div>
    <div class="q-stem"><strong>0 1</strong> &nbsp;&nbsp;${esc(mock.q1.stem)}</div>
    <div class="q-marks">[4 marks]</div>
    <div class="ruled-wrap" style="flex: 0 0 auto; margin-bottom: 8px;">${renderRuledLines(10)}</div>
    <div class="q-stem" style="border-top: 1.5px solid #000; padding-top: 8px;"><strong>0 2</strong> &nbsp;&nbsp;${esc(mock.q2.stem)}</div>
    <div class="q-marks">[4 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(10)}</div>`,
    true,
  )}

  <!-- PAGE 4: Q3 (8m) PART 1 -->
  ${renderInteriorPage(
    4,
    `
    <div class="q-banner"><span>QUESTION 03</span><span>INTERPRETATIONS EVALUATION</span></div>
    <div class="q-stem"><strong>0 3</strong> &nbsp;&nbsp;${esc(mock.q3.stem)}</div>
    <div class="q-marks">[8 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(24)}</div>`,
    true,
  )}

  <!-- PAGE 5: Q3 CONTINUATION + Q4 (4m) -->
  ${renderInteriorPage(
    5,
    `
    <div style="font-size: 8.5pt; font-weight: 700; margin-bottom: 4px;">Question 03 continued...</div>
    <div class="ruled-wrap" style="flex: 0 0 auto; margin-bottom: 10px;">${renderRuledLines(10)}</div>
    <div class="q-banner"><span>QUESTION 04</span><span>KNOWLEDGE DESCRIPTION</span></div>
    <div class="q-stem"><strong>0 4</strong> &nbsp;&nbsp;${esc(mock.q4.stem)}</div>
    <div class="q-marks">[4 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(11)}</div>`,
    true,
  )}

  <!-- PAGE 6: Q5 (8m) PART 1 -->
  ${renderInteriorPage(
    6,
    `
    <div class="q-banner"><span>QUESTION 05</span><span>CHANGE &amp; IMPACT ANALYSIS</span></div>
    <div class="q-stem"><strong>0 5</strong> &nbsp;&nbsp;${esc(mock.q5.stem)}</div>
    <div class="q-marks">[8 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(24)}</div>`,
    true,
  )}

  <!-- PAGE 7: Q5 CONTINUATION -->
  ${renderInteriorPage(
    7,
    `
    <div style="font-size: 8.5pt; font-weight: 700; margin-bottom: 4px;">Question 05 continued...</div>
    <div class="ruled-wrap">${renderRuledLines(24)}</div>
    <div class="total-box">End of Question 05 [8 marks]</div>`,
    true,
  )}

  <!-- PAGE 8: Q6 (12m) PART 1 -->
  ${renderInteriorPage(
    8,
    `
    <div class="q-banner"><span>QUESTION 06</span><span>TWO-BULLET EVALUATIVE ESSAY (0 SPaG)</span></div>
    <div class="q-stem"><strong>0 6</strong> &nbsp;&nbsp;${esc(mock.q6.stem)}</div>
    <div class="bullet-box">
      <div>&bull; ${esc(mock.q6.bullets[0])}</div>
      <div>&bull; ${esc(mock.q6.bullets[1])}</div>
      <div style="margin-top: 4px;"><strong>Explain your answer with reference to both bullet points.</strong></div>
    </div>
    <div class="q-marks">[12 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(20)}</div>`,
    true,
  )}

  <!-- PAGE 9: Q6 CONTINUATION 1 -->
  ${renderInteriorPage(
    9,
    `
    <div style="font-size: 8.5pt; font-weight: 700; margin-bottom: 4px;">Question 06 continued...</div>
    <div class="ruled-wrap">${renderRuledLines(26)}</div>`,
    true,
  )}

  <!-- PAGE 10: Q6 CONTINUATION 2 -->
  ${renderInteriorPage(
    10,
    `
    <div style="font-size: 8.5pt; font-weight: 700; margin-bottom: 4px;">Question 06 continued...</div>
    <div class="ruled-wrap">${renderRuledLines(26)}</div>`,
    true,
  )}

  <!-- PAGE 11: EXTRA SPACE / CONTINUATION -->
  ${renderInteriorPage(
    11,
    `
    <div class="q-banner"><span>EXTRA SPACE</span><span>CLEARLY NUMBER ANY CONTINUED ANSWERS</span></div>
    <div class="ruled-wrap">${renderRuledLines(26)}</div>`,
    true,
  )}

  <!-- PAGE 12: END OF PAPER / CHECKLIST -->
  ${renderInteriorPage(
    12,
    `
    <div class="q-banner"><span>END OF QUESTIONS</span><span>TOTAL FOR SECTION A = 40 MARKS</span></div>
    <div class="ruled-wrap" style="flex: 0 0 auto; margin-bottom: 14px;">${renderRuledLines(14)}</div>
    <div style="border: 1.5px solid #000; padding: 12px 14px; font-size: 9.5pt; line-height: 1.5; margin-top: auto;">
      <div style="font-weight: 700; text-transform: uppercase; margin-bottom: 6px;">Final 5-Minute Proofreading Checklist</div>
      <div>&#9633; <strong>Q1 (4m):</strong> Did I compare CONTENT only from BOTH Interpretation A and Interpretation B?</div>
      <div>&#9633; <strong>Q2 (4m):</strong> Did I explain WHY they differ using PROVENANCE (author, date, purpose, audience)?</div>
      <div>&#9633; <strong>Q3 (8m):</strong> Did I test BOTH A and B with precise own knowledge and choose the more convincing one?</div>
      <div>&#9633; <strong>Q4 (4m):</strong> Did I write TWO distinct points, each backed by specific factual detail?</div>
      <div>&#9633; <strong>Q5 (8m):</strong> Did I explain multiple impacts across contrasting social groups or over time?</div>
      <div>&#9633; <strong>Q6 (12m):</strong> Did I analyse BOTH printed bullets in depth, link them, and sustain a clear judgement?</div>
    </div>`,
    false,
  )}
</body>
</html>`;
}

function buildMockMarkSchemeHtml(mock) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)} Mark Scheme &amp; Level 4 WAGOLLs — AQA 8145/1A/D</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', Arial, sans-serif; }
    body { margin: 0 auto; padding: 20px; background: #f8fafc; color: #0f172a; max-width: 900px; }
    .banner { background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); color: #fff; padding: 18px 22px; border-radius: 8px; margin-bottom: 16px; }
    .card { background: #fff; border: 1.5px solid #cbd5e1; border-radius: 7px; padding: 14px 18px; margin-bottom: 14px; break-inside: avoid; }
    .q-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #1e3a5f; padding-bottom: 5px; margin-bottom: 8px; }
    .q-title { font-weight: 800; font-size: 0.95rem; color: #1e3a5f; text-transform: uppercase; }
    .marks { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; padding: 2px 8px; border-radius: 4px; font-size: 0.78rem; font-weight: 800; }
    .stem { font-weight: 700; font-size: 0.92rem; margin-bottom: 8px; }
    .ladder { background: #f0f9ff; border-left: 4px solid #0284c7; padding: 7px 10px; font-size: 0.8rem; line-height: 1.45; margin-bottom: 8px; }
    .wagoll { background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 13px; border-radius: 5px; font-size: 0.86rem; line-height: 1.56; }
    .wagoll p { margin: 0 0 8px 0; }
    .wagoll p:last-child { margin-bottom: 0; }
    .w-label { font-size: 0.74rem; font-weight: 800; text-transform: uppercase; color: #1e3a5f; margin-bottom: 4px; }
    @page { size: A4 portrait; margin: 12mm; }
    @media print { body { padding: 0; background: #fff; max-width: none; } }
  </style>
</head>
<body>
  <div class="banner" data-department-name="The History Department">
    <div style="font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: #fcd34d; letter-spacing: 0.06em;">
      <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub &bull; Independent Practice Paper &bull; Not endorsed by AQA
    </div>
    <h1 style="margin: 4px 0; font-size: 1.35rem;">${esc(mock.seriesLabel)} &mdash; AQA Paper 1A (8145/1A/D)</h1>
    <div style="font-size: 0.86rem; color: #e2e8f0;">America, 1920–1973: Opportunity and Inequality &bull; 40 Marks Total (0 SPaG) &bull; ${esc(mock.subtitle)}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 01 &bull; How Does Interpretation B Differ From A?</span><span class="marks">4 Marks (AO4)</span></div>
    <div class="stem">${esc(mock.q1.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Simple content difference. <strong>Level 2 (3–4m):</strong> Developed analysis of how B differs from A using explicit content detail from BOTH interpretations (zero provenance, zero own knowledge).</div>
    <div class="wagoll"><div class="w-label">Level 2 Top Model Answer (4 / 4 Marks):</div>${mock.q1.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 02 &bull; Why Might the Authors Have a Different Interpretation?</span><span class="marks">4 Marks (AO4)</span></div>
    <div class="stem">${esc(mock.q2.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Simple provenance remark. <strong>Level 2 (3–4m):</strong> Developed explanation linking author background, date, status, audience, or purpose of BOTH interpretations directly to why their views differ.</div>
    <div class="wagoll"><div class="w-label">Level 2 Top Model Answer (4 / 4 Marks):</div>${mock.q2.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 03 &bull; Which Interpretation Is More Convincing?</span><span class="marks">8 Marks (AO4)</span></div>
    <div class="stem">${esc(mock.q3.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Basic comment or simple agreement without contextual proof. <strong>Level 2 (3–4m):</strong> One interpretation evaluated with knowledge (or both without outside contextual knowledge — strictly capped at max 4/8). <strong>Level 3 (5–6m):</strong> Both tested against contextual knowledge. <strong>Level 4 (7–8m):</strong> Complex contextual evaluation of BOTH interpretations reaching a sustained judgement on which is more convincing (zero provenance).</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>${mock.q3.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 04 &bull; Describe Two Problems / Ways (${esc(mock.q4.tag)})</span><span class="marks">4 Marks (AO1)</span></div>
    <div class="stem">${esc(mock.q4.stem)}</div>
    <div class="ladder"><strong>Marking Rule (2 &times; 2m):</strong> Award 1m for each valid point identified + 1m for accurate supporting factual detail (4/4 total).</div>
    <div class="wagoll">
      <div class="w-label">Point 1 (2 / 2 Marks):</div><p>${esc(mock.q4.f1)}</p>
      <div class="w-label" style="margin-top: 8px;">Point 2 (2 / 2 Marks):</div><p>${esc(mock.q4.f2)}</p>
    </div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 05 &bull; In What Ways Were Lives Affected? (${esc(mock.q5.tag)})</span><span class="marks">8 Marks (AO1/AO2)</span></div>
    <div class="stem">${esc(mock.q5.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Basic assertion or causes rather than effects (causes alone earn 0 credit). <strong>Level 2 (3–4m):</strong> Simple explanation of one effect/change. <strong>Level 3 (5–6m):</strong> Developed explanation of multiple changes. <strong>Level 4 (7–8m):</strong> Complex explanation across contrasting social groups and periods with precise factual knowledge.</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>${mock.q5.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 06 &bull; Two-Bullet Evaluative Essay (${esc(mock.q6.tag)})</span><span class="marks">12 Marks (0 SPaG)</span></div>
    <div class="stem">${esc(mock.q6.stem)} &bull; ${esc(mock.q6.bullets[0])} &bull; ${esc(mock.q6.bullets[1])}</div>
    <div class="ladder"><strong>Level 1 (1–3m):</strong> Basic statements on one or both bullets. <strong>Level 2 (4–6m):</strong> Explains one printed bullet (max 6/12 ceiling if second bullet omitted). <strong>Level 3 (7–9m):</strong> Developed analysis of both printed bullets. <strong>Level 4 (10–12m):</strong> Complex evaluation of BOTH printed bullets, explicit interaction links, and decisive sustained judgement (0 SPaG).</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (12 / 12 Marks):</div>${mock.q6.model}</div>
  </div>

  <footer style="text-align: center; font-size: 0.72rem; color: #64748b; border-top: 1px solid #cbd5e1; padding-top: 8px;">
    AQA is a registered trademark of AQA Education. Independent Practice Paper &bull; Not endorsed by AQA. Authored by The History Revision Hub.
  </footer>
</body>
</html>`;
}

async function main() {
  console.log('======================================================================');
  console.log('📝 COMPILING 3× 40-MARK AQA PAPER 1A MASTERY EXAM PACK (8145/1A/D)');
  console.log('======================================================================\n');

  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(ROOT_UNIT_DIR, { recursive: true });
  fs.mkdirSync(MOCK_PDF_DIR, { recursive: true });
  fs.mkdirSync(PUB_PDF_DIR, { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const mergedPaths = [];

  try {
    for (const mock of MOCK_PAPERS) {
      const paperHtml = buildMockQuestionBookletHtml(mock);
      const msHtml = buildMockMarkSchemeHtml(mock);

      const pHtmlPub = path.join(PUB_UNIT_DIR, `${mock.paperId}.html`);
      const pHtmlRoot = path.join(ROOT_UNIT_DIR, `${mock.paperId}.html`);
      const mHtmlPub = path.join(PUB_UNIT_DIR, `${mock.msId}.html`);
      const mHtmlRoot = path.join(ROOT_UNIT_DIR, `${mock.msId}.html`);

      fs.writeFileSync(pHtmlPub, paperHtml, 'utf8');
      fs.writeFileSync(pHtmlRoot, paperHtml, 'utf8');
      fs.writeFileSync(mHtmlPub, msHtml, 'utf8');
      fs.writeFileSync(mHtmlRoot, msHtml, 'utf8');

      const paperPdfPath = path.join(MOCK_PDF_DIR, `${mock.paperId}.pdf`);
      const msPdfPath = path.join(MOCK_PDF_DIR, `${mock.msId}.pdf`);

      const page1 = await browser.newPage();
      await page1.goto(pathToFileURL(pHtmlPub).href, { waitUntil: 'networkidle0' });
      if (mock.num === 1) {
        await page1.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
        const el = await page1.$('#page-1');
        if (el) {
          await el.screenshot({
            path: path.join(SCRATCH_PREVIEWS, 'aqa_america_opportunity_mock_1_p01.png'),
          });
        }
      }
      await page1.pdf({ path: paperPdfPath, format: 'A4', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
      await page1.close();

      const parsedPaper = await pdfParse(fs.readFileSync(paperPdfPath));
      if (parsedPaper.numpages !== 12) {
        throw new Error(`❌ Mock ${mock.num} paper expected 12 pages, got ${parsedPaper.numpages}!`);
      }

      const page2 = await browser.newPage();
      await page2.goto(pathToFileURL(mHtmlPub).href, { waitUntil: 'networkidle0' });
      await page2.evaluateHandle('document.fonts.ready');
      await page2.pdf({ path: msPdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true });
      await page2.close();

      const parsedMs = await pdfParse(fs.readFileSync(msPdfPath));
      console.log(`✅ Mock ${mock.num}: Paper (${parsedPaper.numpages}/12p) + Mark Scheme (${parsedMs.numpages}p) compiled.`);
      mergedPaths.push(paperPdfPath, msPdfPath);
    }
  } finally {
    await browser.close();
  }

  const mergedDoc = await PDFDocument.create();
  for (const pdfFile of mergedPaths) {
    const src = await PDFDocument.load(fs.readFileSync(pdfFile));
    const copied = await mergedDoc.copyPages(src, src.getPageIndices());
    copied.forEach((pg) => mergedDoc.addPage(pg));
  }
  const fullPackPath = path.join(PUB_PDF_DIR, 'aqa_america_opportunity_mastery_pack_FULL.pdf');
  fs.writeFileSync(fullPackPath, await mergedDoc.save());

  const parsedFull = await pdfParse(fs.readFileSync(fullPackPath));
  const mb = (fs.statSync(fullPackPath).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Merged Complete Mastery Exam Pack: ${parsedFull.numpages}p (${mb} MB) -> ${fullPackPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
