/**
 * scripts/render_aqa_america_opportunity_workbooks.cjs
 *
 * Compiles the 32-Page (8 folded A3 sheets) Golden-Template Pupil Workbook for
 * AQA GCSE (9–1) History Paper 1 Section A (8145/1A/D):
 * America, 1920–1973: Opportunity and Inequality.
 *
 * Exact 32-Page Saddle-Stitch Architecture:
 *  - Page 1:       Full-Colour Balanced Front Cover (1963 March on Washington, AQA 8145/1A/D Spec PLC, 6-Cell Q1–Q6 Guide Strip)
 *  - Pages 2–25:   12 Double-Page Enquiry Spreads (Verso 5-Stage Chronological Spine + Worked Stage 1 on P2 ONLY;
 *                  Recto AQA Q1/Q2/Q3 Interpretations on L2, L4, L5, L7, L10, L12; AQA Q4+Q5 / Q4+Q6 on L1, L3, L6, L8, L9, L11)
 *  - Pages 26–27:  Open Center-Spine Master Revision Mind-Map Canvas (12 Turning Points, 1920–1973)
 *  - Pages 28–29:  Master Chronology, Causation & AQA Q4/Q5 Consolidation Workout
 *  - Pages 30–31:  Closed-Book Unscaffolded AQA Paper 1A Mini-Mock (20 Marks: Q1 4m + Q2 4m + Q6 12m, 0 SPaG) + DIRT
 *  - Page 32:      Standard Back Cover (14-Row Progress & Mark Tracker, Hub QR, AQA Non-Endorsement Notice)
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { renderVersoLessonQr, generateQrSvg } = require('./components/render_standard_cover.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historyrevisionhub.co.uk';
const TOTAL_PAGES = 32;
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\9f9b443e-e31a-4404-a38d-f14cbd0eea81\\scratch\\print_previews';

const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'aqa_america_opportunity.json'), 'utf8'));

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanQuestionStem(q) {
  return String(q || '')
    .replace(/^Q\d+\.\s*/i, '')
    .replace(/\s*\[\d+\s*marks?\]\s*$/i, '')
    .trim();
}

function formatMarksNowrap(text) {
  return String(text || '').replace(/\[(\d+\s*marks?)\]/gi, '<span style="white-space: nowrap;">[$1]</span>');
}

const cmeGoldenSrc = fs.readFileSync(path.join(ROOT, 'scripts', 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract GOLDEN_STYLE from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0];

const RAW_LESSON_VOCAB_10 = {
  0: ['Assembly line', 'Model T Ford', 'Hire purchase', 'Consumer boom', 'Laissez-faire', 'High tariffs', 'Overproduction', 'Midwest farmers', 'Coal miners', 'Cotton mills'],
  1: ['Radio networks', 'Jazz Age', 'Bessie Smith', 'Talkies (1927)', 'Babe Ruth', '19th Amendment', 'Flappers', 'Urban typists', 'Rural contrast', 'Bible Belt'],
  2: ['18th Amendment', 'Volstead Act', 'Dry agents', 'Speakeasies', 'Bootleggers', 'Moonshine', 'Al Capone', 'Chicago Outfit', 'St Valentine’s Day', '21st Amendment'],
  3: ['First Red Scare', 'Palmer Raids', 'Quota Act (1921)', 'Origins Act (1924)', 'Sacco & Vanzetti', 'Jim Crow laws', 'Lynching', 'Ku Klux Klan', 'Great Migration', 'NAACP'],
  4: ['Buying on margin', 'Black Tuesday', 'Bank failures', '13m unemployed', 'Hoovervilles', 'Dust Bowl', 'Okies migration', 'Bonus Army (1932)', 'Rugged indiv.', 'FDR Landslide'],
  5: ['Hundred Days', 'Fireside Chats', 'Banking Act', 'CCC forestry', 'AAA farm cuts', 'NRA Blue Eagle', 'TVA Norris Dam', 'WPA jobs/arts', 'Wagner Act', 'Social Security'],
  6: ['Flint sit-down', 'UAW union', 'Frances Perkins', 'Black Cabinet', 'Sharecroppers', 'John Collier', 'Huey Long', 'Father Coughlin', 'Liberty League', 'Supreme Court'],
  7: ['Cinema escapism', 'Grapes of Wrath', 'Superman comics', 'Benny Goodman', 'Lend-Lease', 'War Production', 'Rosie Riveter', 'Exec. Order 8802', 'Double V campaign', 'Tuskegee Airmen'],
  8: ['GI Bill (1944)', 'Levittown suburbs', 'Racial covenants', 'American Dream', 'Rock ’n’ roll', 'Second Red Scare', 'HUAC hearings', 'Alger Hiss', 'Rosenbergs', 'McCarthyism'],
  9: ['Brown v. Board', 'Emmett Till', 'Rosa Parks', 'Jo Ann Robinson', 'Little Rock Nine', 'Sit-ins & Rides', 'Birmingham (1963)', 'Washington March', '1964 Civil Rights', '1965 Voting Act'],
  10: ['Malcolm X', 'Nation of Islam', 'Watts Riot (1965)', 'Detroit (1967)', 'Kerner Report', 'Black Power', 'Stokely Carmichael', 'Black Panthers', 'Breakfast clinics', '1968 Olympics'],
  11: ['New Frontier', 'Peace Corps', 'Great Society', 'Medicare/Medicaid', 'Head Start', 'Betty Friedan', 'NOW (1966)', 'Equal Pay Act', 'Title IX & ERA', 'Roe v. Wade (1973)'],
};

const SHUFFLE_ORDER = [5, 1, 8, 3, 0, 9, 4, 2, 7, 6];
function getShuffledVocab10(idx) {
  const raw = RAW_LESSON_VOCAB_10[idx] || [];
  return SHUFFLE_ORDER.map((i) => raw[i]).filter(Boolean);
}

const PART_SPEC_SUMMARY = [
  {
    part: 'Part 1 (KT1) • American People and the ‘Boom’, 1920–1929 (Enquiries 1–4)',
    bullets:
      'Economic boom (mass production, hire purchase, tariffs) vs left-behind farmers & old industries • Popular culture (jazz, cinema, radio, sport) & divided lives of women • Prohibition (18th Amendment, speakeasies, Al Capone, 1933 repeal) • Intolerance (1921/24 quotas, Red Scare, Sacco & Vanzetti, Jim Crow, KKK).',
  },
  {
    part: 'Part 2 (KT2) • Bust — Depression and the New Deal, 1929–1945 (Enquiries 5–8)',
    bullets:
      'Wall Street Crash (1929), bank collapses, 13m unemployed, Dust Bowl, Hoovervilles, Bonus Army & 1932 election • FDR’s Hundred Days, Fireside Chats & Alphabet Agencies (CCC, AAA, NRA, TVA, WPA, Wagner, Social Security) • Effectiveness & opposition (Black Cabinet, sharecroppers, Huey Long, Supreme Court) • 1930s escapism & WWII recovery (Rosie, Double V).',
  },
  {
    part: 'Part 3 (KT3) • Post-War America, 1945–1973 (Enquiries 9–12)',
    bullets:
      'Post-war affluence (Levittown, GI Bill, consumerism, rock ’n’ roll) & McCarthyism • Civil Rights (Brown 1954, Emmett Till, Montgomery, Little Rock, Sit-Ins, Freedom Rides, 1963 March, 1964 CRA & 1965 VRA) • Malcolm X, Watts/Kerner Report, Black Power & Black Panthers • New Frontier, Great Society & Feminism (Friedan, NOW, Title IX, ERA, Roe v. Wade 1973).',
  },
];

const CENTREFOLD_DATA = {
  leftNodes: [
    { num: 1, date: '1920–1929', title: '1920s Boom & Left Behind', part: 'Part 1.1', leftCue: 'Ford Line, Credit & High Tariffs', rightCue: 'Slumping Farms, Coal & Textiles', teacherLeft: 'Moving assembly lines cut Model T prices while consumer credit, electricity, and Republican tariffs fuelled urban spending.', teacherRight: 'European recovery and overproduction halved wheat prices, plunging farmers, coal miners, and textile hands into hardship.' },
    { num: 2, date: '1920–1929', title: 'Culture, Jazz & Women', part: 'Part 1.2', leftCue: 'Radio, Talkies & Bessie Smith', rightCue: 'Flapper Freedom vs Rural Limits', teacherLeft: 'Nationwide radio, 1927 talkies, Babe Ruth, and Black-led jazz reshaped American popular entertainment.', teacherRight: 'The 19th Amendment and flapper fashion thrilled urban women, yet rural women and minority workers saw slower gains.' },
    { num: 3, date: '1920–1933', title: 'Prohibition & Al Capone', part: 'Part 1.3', leftCue: '18th Amendment & Dry Agents', rightCue: 'Speakeasies & 1933 Repeal', teacherLeft: 'Volstead enforcement lacked funding and public support, turning millions toward illegal speakeasies and moonshine.', teacherRight: 'Bootlegging enriched Al Capone’s violent Chicago Outfit until the 1929 St Valentine’s Massacre and Depression sped 1933 repeal.' },
    { num: 4, date: '1920–1929', title: 'Quotas, Red Scare & KKK', part: 'Part 1.4', leftCue: '1921/24 Quotas & Sacco-Vanzetti', rightCue: 'Jim Crow, KKK & Great Migration', teacherLeft: 'Post-war Red Scare raids, 1921/24 quota laws, and Sacco & Vanzetti’s 1927 execution shut down America’s Open Door.', teacherRight: 'A 4m-member Klan and southern lynching confronted over a million Black Great Migration movers and NAACP parades.' },
    { num: 5, date: '1929–1932', title: 'Wall Street Crash & Slump', part: 'Part 2.1', leftCue: 'Margin Speculation & Oct 1929', rightCue: 'Hoovervilles, Dust Bowl & 1932', teacherLeft: 'Reckless margin buying collapsed on Black Tuesday, closing 5,000 banks and throwing 13 million out of work.', teacherRight: 'Dust Bowl storms hit farms while Hoover’s eviction of the 1932 Bonus Army ensured FDR’s presidential landslide.' },
    { num: 6, date: '1933–1938', title: 'FDR’s New Deal Agencies', part: 'Part 2.2', leftCue: 'Bank Holiday & Fireside Chats', rightCue: 'CCC, TVA, WPA & Social Security', teacherLeft: 'Roosevelt’s 1933 Emergency Banking Act and Fireside Chats rebuilt public trust alongside NRA, AAA, and CCC relief.', teacherRight: 'Second New Deal laws launched TVA dams, WPA arts/schools, Wagner union protection, and 1935 Social Security pensions.' },
  ],
  rightNodes: [
    { num: 7, date: '1933–1939', title: 'New Deal Impact & Critics', part: 'Part 2.3', leftCue: 'Sit-Down Strikes & Black Cabinet', rightCue: 'Huey Long, Liberty League & Court', teacherLeft: 'Flint strikers, Frances Perkins, and Mary McLeod Bethune’s Black Cabinet expanded opportunity despite southern gaps.', teacherRight: 'Sharecropper evictions angered left critics like Huey Long while business groups and the Supreme Court fought FDR.' },
    { num: 8, date: '1930–1945', title: '1930s Culture & WWII Boom', part: 'Part 2.4', leftCue: 'Swing, Superman & Escapist Film', rightCue: 'Lend-Lease, Rosie & Double V', teacherLeft: 'Cinema talkies, comic heroes, and swing bands offered escapism while Grapes of Wrath exposed Depression hardship.', teacherRight: 'Lend-Lease war production wiped out unemployment, opening factory work to 6m women and spurring civil rights activism.' },
    { num: 9, date: '1945–1960', title: 'Affluence & McCarthyism', part: 'Part 3.1', leftCue: 'GI Bill, Levittown & Rock ’n’ Roll', rightCue: 'HUAC & McCarthy Witch-Hunts', teacherLeft: 'Post-war savings, GI Bill mortgages, and suburbs built consumer wealth alongside segregated covenants and teen culture.', teacherRight: 'Cold War fears fuelled HUAC blacklists, the Rosenberg trial, and Senator McCarthy’s careers-ruining Red Scare.' },
    { num: 10, date: '1954–1965', title: 'Civil Rights Campaigns', part: 'Part 3.2', leftCue: 'Brown, Till, Parks & Little Rock', rightCue: '1963 March, 1964 CRA & 1965 VRA', teacherLeft: 'Boycotts led by Jo Ann Robinson and King plus 101st Airborne protection at Little Rock shattered legal segregation.', teacherRight: 'Sit-ins, Freedom Rides, Birmingham, and Selma forced federal passage of the 1964 Civil Rights and 1965 Voting Rights Acts.' },
    { num: 11, date: '1965–1970', title: 'Malcolm X & Black Power', part: 'Part 3.3', leftCue: 'Malcolm X & Carmichael Slogan', rightCue: 'Watts, Kerner Report & Panthers', teacherLeft: 'Frustration over northern poverty drew youths to Malcolm X’s pride and Stokely Carmichael’s 1966 Black Power call.', teacherRight: 'Watts and Detroit riots prompted the 1968 Kerner Report while Black Panthers ran clinics and athletes saluted in Mexico City.' },
    { num: 12, date: '1960–1973', title: 'Great Society & Feminism', part: 'Part 3.4', leftCue: 'New Frontier, Medicare & Head Start', rightCue: 'Friedan, NOW, Title IX & Roe (1973)', teacherLeft: 'JFK’s New Frontier and LBJ’s Great Society funded Medicare, Medicaid, and Head Start amid domestic reform pressures.', teacherRight: 'Betty Friedan and NOW secured Equal Pay, 1972 Title IX, Congressional passage of the ERA, and Roe v. Wade (1973).' },
  ],
};

const WORKOUT_DATA = {
  chronologyItems: [
    { letter: 'A', event: 'Dr Martin Luther King Jr. delivers “I Have a Dream” at the March on Washington', year: 'Aug 1963', order: 8 },
    { letter: 'B', event: 'Congress passes the Emergency Quota Act capping European immigration at 3%', year: 'May 1921', order: 1 },
    { letter: 'C', event: 'Black Tuesday triggers the Wall Street Crash in New York City', year: 'Oct 1929', order: 3 },
    { letter: 'D', event: 'Franklin D. Roosevelt signs the Social Security Act during the Second New Deal', year: 'Aug 1935', order: 5 },
    { letter: 'E', event: 'Supreme Court decides Brown v. Board of Education against school segregation', year: 'May 1954', order: 7 },
    { letter: 'F', event: 'Al Capone’s gunmen carry out the St Valentine’s Day Massacre in Chicago', year: 'Feb 1929', order: 2 },
    { letter: 'G', event: 'Supreme Court decides Roe v. Wade legalising abortion nationwide', year: 'Jan 1973', order: 10 },
    { letter: 'H', event: 'General Motors workers win union recognition after the 44-day Flint sit-down strike', year: 'Feb 1937', order: 6 },
    { letter: 'I', event: '21st Amendment repeals national Prohibition across the United States', year: 'Dec 1933', order: 4 },
    { letter: 'J', event: 'Tommie Smith and John Carlos raise Black Power gloves at the Mexico Olympics', year: 'Oct 1968', order: 9 },
  ],
  causeRows: [
    { cause: '1. Speculative buying on the margin meets industrial overproduction (October 1929)', prompt: 'Explain the direct impact on US banks, workers, and homeowners by 1932:', answer: 'Share prices collapsed on Black Tuesday, triggering 5,000 bank failures, wiping out savings, driving unemployment to 13 million (25%), and forcing families into shantytown Hoovervilles.' },
    { cause: '2. US defence factories sign Lend-Lease and wartime military contracts (1941–45)', prompt: 'Explain how WWII altered employment for ordinary Americans, women, and Black citizens:', answer: 'Arms production ended Depression unemployment completely, drawing six million female war workers ("Rosie the Riveter") into heavy industry and prompting A. Philip Randolph to win Executive Order 8802.' },
    { cause: '3. Rosa Parks is arrested on a segregated Montgomery bus (1 December 1955)', prompt: 'Explain how grassroots organisation turned the arrest into a turning point for Civil Rights:', answer: 'Jo Ann Robinson’s Women’s Political Council launched a 381-day carpool boycott under Dr Martin Luther King Jr., forcing the Supreme Court to outlaw Montgomery bus segregation in 1956.' },
    { cause: '4. Betty Friedan publishes The Feminine Mystique & helps found NOW (1963–1966)', prompt: 'Explain the concrete legal and educational changes won by second-wave feminists by 1973:', answer: 'Campaigners won enforcement of the 1963 Equal Pay Act, Title IX banning sex discrimination in schools/colleges (1972), Congressional approval of the ERA, and Supreme Court victory in Roe v. Wade (1973).' },
  ],
  q4Drill1: {
    question: 'Describe two problems faced by American farmers during the 1920s. [4 marks]',
    wagoll: 'One problem was severe overproduction and collapsing crop prices once European agriculture recovered after World War One. Having borrowed heavily to buy tractors and land in 1918–19, wheat farmers saw prices tumble from over two dollars to under ninety cents a bushel, triggering thousands of bank foreclosures.\n\nA second problem was the impact of high Republican Fordney-McCumber tariffs (1922) and competition from Canadian grain. Foreign nations hit by US tariffs lacked dollars to buy American crops and placed retaliatory tariffs on US exports, trapping Midwest and southern sharecropper families in chronic poverty.',
  },
  q4Drill2: {
    question: 'Describe two ways in which the Civil Rights Act (1964) and Voting Rights Act (1965) changed African Americans’ legal rights. [4 marks]',
    wagoll: 'One major change came through the 1964 Civil Rights Act, signed by President Lyndon B. Johnson after the 1963 March on Washington. It banned racial segregation in public accommodations—including hotels, restaurants, cinemas, and interstate transport—and prohibited workplace discrimination.\n\nA second change came through the 1965 Voting Rights Act following the Selma-to-Montgomery marches. It outlawed fraudulent southern literacy tests and authorised federal examiners to register voters directly, lifting Black voter registration in Mississippi from under 7% to nearly 60% by 1968.',
  },
  q5Drill: {
    question: 'In what ways were the lives of Americans affected by FDR’s New Deal between 1933 and 1939? Explain your answer. [8 marks]',
    wagoll: '<p>FDR’s New Deal transformed the everyday security of millions of Americans by replacing rugged individualism with active federal relief. Within his Hundred Days, the Emergency Banking Act and Fireside Chats halted bank panics, while the Civilian Conservation Corps (CCC) gave 2.5 million young men paid forestry work and the Works Progress Administration (WPA) employed 8.5 million Americans building schools, bridges, and murals. For industrial workers, the 1935 Wagner Act protected union bargaining—enabling the 1936–37 Flint sit-down strike victory—while the Social Security Act introduced America’s first federal old-age pensions and unemployment insurance.</p><p>However, the New Deal affected contrasting groups unequally. Women gained a Cabinet voice through Labor Secretary Frances Perkins and WPA literacy classes, yet NRA codes often permitted lower female wage rates. Similarly, while John Collier’s Indian Reorganization Act (1934) respected tribal self-government and Mary McLeod Bethune’s Black Cabinet opened federal youth training, southern Black sharecroppers were evicted by AAA crop cuts and excluded from Social Security—meaning federal reform improved survival without eliminating racial inequality or ending unemployment entirely before wartime arms spending.</p>',
  },
};

const MINI_MOCK_DATA = {
  title: 'End-of-Course Closed-Book Mini-Mock • AQA Paper 1A (8145/1A/D)',
  interpA: {
    label: 'Interpretation A',
    author: 'Republican Campaign Pamphlet (1936 Election)',
    provenance: 'Adapted from a 1936 campaign leaflet published by the Republican National Committee opposing President Roosevelt’s re-election.',
    text: 'Franklin Roosevelt’s Alphabet Agencies have wasted billions of taxpayers’ dollars on pointless leaf-raking schemes without ending the Depression. Ten million citizens still walk the streets without private jobs, businesses fear meddling Washington bureaucrats, and farmers remain poor despite government interference.',
  },
  interpB: {
    label: 'Interpretation B',
    author: 'Modern Economic & Social Historian (2019)',
    provenance: 'Adapted from a 2019 academic study of the New Deal written using federal WPA relief records, bank ledgers, and oral histories.',
    text: 'While full recovery waited for wartime rearmament, the New Deal rescued American capitalism and saved millions from starvation. Banking reform halted financial panic in 1933, WPA wages built lasting schools and hospitals, the Wagner Act empowered unions, and Social Security laid the foundations of modern welfare.',
  },
  q1: {
    stem: 'How does Interpretation B differ from Interpretation A about the effectiveness of FDR’s New Deal? Explain your answer based on what it says in Interpretations A and B. [4 marks]',
    wagoll: '<p>Interpretation A dismisses the New Deal as wasteful failure, arguing that Roosevelt’s Alphabet Agencies spent billions on “pointless leaf-raking schemes” while leaving ten million people unemployed, hurting business enterprise, and failing to cure rural poverty. In sharp contrast, Interpretation B argues that the New Deal succeeded in vital ways despite wartime spending finishing recovery—claiming it “rescued American capitalism”, halted 1933 banking panics, built lasting schools and hospitals through the WPA, empowered unions via the Wagner Act, and created Social Security welfare.</p>',
  },
  q2: {
    stem: 'Why might the authors of Interpretations A and B have a different interpretation about the effectiveness of FDR’s New Deal? Explain your answer using Interpretations A and B and your contextual knowledge. [4 marks]',
    wagoll: '<p>Their interpretations differ because of their contrasting political purposes, dates, and evidence. Interpretation A was written by the Republican National Committee during the heated 1936 presidential election campaign, specifically to win conservative and business votes by attacking Democratic federal spending and ignoring any relief successes. By contrast, Interpretation B was written in 2019 by a modern economic and social historian with long-term hindsight of post-war prosperity, drawing on federal WPA archives and personal oral histories rather than partisan campaign rhetoric.</p>',
  },
  q6: {
    stem: 'Which of the following was the more important reason why Civil Rights improved for African Americans in the years 1954–1965:',
    bullets: [
      'grassroots non-violent direct action (bus boycotts, sit-ins, Freedom Rides and marches)',
      'federal intervention by US Presidents, Congress and the Supreme Court?',
    ],
    wagoll: '<p>Grassroots non-violent direct action led by ordinary African Americans was indispensable because it forced white resistance onto television screens and made segregation impossible for Washington to ignore. Following Rosa Parks’s arrest in December 1955, Jo Ann Robinson’s Women’s Political Council and Dr Martin Luther King Jr. sustained the 381-day Montgomery Bus Boycott. From 1960, students launched Greensboro lunch-counter sit-ins and 1961 Freedom Rides, risking firebombs and jailings, before King’s 1963 Birmingham protests—where Police Chief Bull Connor turned fire hoses and dogs on schoolchildren—plus 250,000 marchers in Washington and 1965 Selma demonstrators dramatised southern injustice across the world.</p><p>However, grassroots protest could not overturn Jim Crow state laws without concrete federal intervention by courts, presidents, and Congress. The Supreme Court’s unanimous May 1954 ruling in <em>Brown v. Board of Education</em> shattered the legal doctrine of “separate but equal” in schools and struck down Montgomery bus segregation in 1956. When Governor Faubus defied court orders in 1957, President Eisenhower dispatched 101st Airborne soldiers to protect the Little Rock Nine. Crucially, President Lyndon B. Johnson used immense legislative skill after President Kennedy’s assassination to push through the 1964 Civil Rights Act (outlawing public segregation) and the 1965 Voting Rights Act (banning literacy tests and sending federal registrars).</p><p>Both forces worked as a tightly linked chain: Supreme Court rulings gave legal authority, yet southern states stalled integration until non-violent protests created moral and political pressure that compelled Johnson and Congress to pass enforceable laws. Overall, while federal statutes delivered the final legal breakthroughs of 1964–65, grassroots non-violent direct action was the more decisive driving force because without local courage from Montgomery to Selma, neither President Kennedy nor President Johnson would have risked southern Democrat splits to pass sweeping federal legislation.</p>',
  },
};

let _interpCounter = 0;
let _knowCounter = 0;

function buildLessonConfig(lesson, globalIdx) {
  const partNum = Math.floor(globalIdx / 4) + 1;
  const idxInPart = (globalIdx % 4) + 1;
  const code = `Part ${partNum}.${idxInPart}`;
  const leftPage = 2 + globalIdx * 2;
  const rightPage = leftPage + 1;
  const startTbPage = 4 + globalIdx * 2;
  const subTitle = lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, '').trim();
  const qs = (lesson.exam_practice && lesson.exam_practice.questions) || [];

  const q1 = qs.find((q) => q.type === 'aqa_interp_diff_4');
  const q2 = qs.find((q) => q.type === 'aqa_interp_why_4');
  const q3 = qs.find((q) => q.type === 'aqa_interp_convincing_8');
  const isInterpLesson = Boolean(q3 && (q1 || q2));

  let rectoMode;
  let task1;
  let task2;
  let interpretations = [];

  if (isInterpLesson) {
    const useQ2 = _interpCounter % 2 === 1;
    _interpCounter++;
    rectoMode = useQ2 ? 'interp_q2_q3' : 'interp_q1_q3';
    const firstQ = useQ2 && q2 ? q2 : (q1 || q2);
    interpretations = (firstQ && firstQ.interpretations) || (q3 && q3.interpretations) || [];
    task1 = {
      codeLabel: useQ2 ? 'Q2 (Why Differ)' : 'Q1 (How Differ)',
      header: useQ2
        ? 'Question 2 &bull; Why Do Interpretations Differ? (Provenance &bull; 5 mins)'
        : 'Question 1 &bull; How Do Interpretations Differ? (Content Only &bull; 5 mins)',
      marks: 4,
      stem: `${cleanQuestionStem(firstQ.question)} [4 marks]`,
      method: useQ2
        ? '<strong>Method:</strong> Focus on <em>who</em> wrote each interpretation, <em>when</em>, and <em>why</em> (purpose/audience/hindsight) — link provenance to their view.'
        : '<strong>Method:</strong> Compare <em>what</em> Interpretation A says vs <em>what</em> Interpretation B says using short quotes/content ONLY — zero provenance needed.',
      wagoll: firstQ.model || '',
    };
    task2 = {
      codeLabel: 'Q3 (Convincing)',
      header: 'Question 3 &bull; Which Interpretation Is More Convincing? (10 mins)',
      marks: 8,
      stem: `${cleanQuestionStem(q3.question)} [8 marks]`,
      stimulus: [],
      wagoll: q3.model || '',
      methodCells: [
        ['1. Test Interp A', 'Support or challenge A’s claims using 2 precise contextual facts'],
        ['2. Test Interp B', 'Support or challenge B’s claims using 2 precise contextual facts'],
        ['3. Convincing Verdict', 'Decide WHICH is more convincing overall and justify why (0 provenance)'],
      ],
      connectives: '<em>Interpretation A is partially convincing because... &bull; However, Interpretation B is more accurate because... &bull; Overall...</em>',
    };
  } else {
    const q4 = qs.find((q) => q.type === 'aqa_describe_4');
    const q5 = qs.find((q) => q.type === 'aqa_in_what_ways_8');
    const q6 = qs.find((q) => q.type === 'aqa_two_bullets_12');
    const useQ6 = _knowCounter % 2 === 1 && Boolean(q6);
    _knowCounter++;
    rectoMode = useQ6 ? 'knowledge_q4_q6' : 'knowledge_q4_q5';
    task1 = {
      codeLabel: 'Q4 (Describe 2)',
      header: 'Question 4 &bull; Describe Two Problems / Features (5 mins &bull; 2 &times; 2m)',
      marks: 4,
      stem: `${cleanQuestionStem(q4.question)} [4 marks]`,
      method: '<strong>Method:</strong> Identify a valid point (1m) + add 1 sentence of specific factual detail (1m) for BOTH Point 1 and Point 2.',
      wagoll: q4.model || '',
    };
    if (useQ6) {
      const cleanQ6Lead = cleanQuestionStem(q6.question).split(/:\s*•/)[0].trim().replace(/[?:]+$/, '') + '?';
      task2 = {
        codeLabel: 'Q6 (12m Essay)',
        header: 'Question 6 &bull; AQA Two-Bullet Comparative Essay (15 mins &bull; 0 SPaG)',
        marks: 12,
        stem: `${cleanQ6Lead} [12 marks]`,
        stimulus: q6.stimulus || q6.bullet_points || [],
        wagoll: q6.model || '',
        methodCells: [
          ['1. Bullet 1 Analysis', 'Explain how Bullet 1 drove change with precise dates, names & facts'],
          ['2. Bullet 2 Analysis', 'Explain how Bullet 2 mattered & compare directly against Bullet 1'],
          ['3. Link & Verdict', 'Show how both factors interacted + reach a decisive judgement (0 SPaG)'],
        ],
        connectives: '<em>Crucially, this accelerated... &bull; By contrast, the second factor... &bull; Overall, while both mattered, ... was more important because...</em>',
      };
    } else {
      task2 = {
        codeLabel: 'Q5 (In What Ways)',
        header: 'Question 5 &bull; In What Ways Were Lives Affected? (10 mins)',
        marks: 8,
        stem: `${cleanQuestionStem(q5.question)} [8 marks]`,
        stimulus: [],
        wagoll: q5.model || '',
        methodCells: [
          ['1. Impact / Group 1', 'Explain one major change or affected group with concrete factual detail'],
          ['2. Impact / Group 2', 'Explain a second change, contrast over time, or another affected group'],
          ['3. Complexity Link', 'Show how impact shifted across social groups or over time'],
        ],
        connectives: '<em>For many urban Americans, this altered... &bull; Meanwhile, a contrasting impact fell upon... &bull; Over time, this shifted because...</em>',
      };
    }
  }

  return {
    num: globalIdx + 1,
    partNum,
    code,
    leftPage,
    rightPage,
    pages: `pp. ${leftPage}–${rightPage}`,
    lessonId: lesson.id,
    inquiryQuestion: lesson.enquiry || lesson.enquiryQuestion,
    subTitle,
    textbookPages: `pp. ${startTbPage}–${startTbPage + 1}`,
    spineMode: lesson.spine_mode || 'chronological',
    stages: lesson.workbook_stages.map((st, sIdx) => ({
      step: sIdx + 1,
      date: st.date || st.dates || '',
      theme: st.theme || '',
      questionHeading: st.questionHeading || st.question,
    })),
    vocabBank: getShuffledVocab10(globalIdx),
    rectoMode,
    interpretations,
    task1,
    task2,
  };
}

function renderClassicFooter(pageNum) {
  if (pageNum === TOTAL_PAGES) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${TOTAL_PAGES}</span>
        <span class="footer-quip" style="text-align: right;">AQA is a registered trademark of AQA Education. The History Revision Hub is an independent publisher; not endorsed by AQA.</span>
      </div>`;
  }
  if (pageNum % 2 === 0) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${TOTAL_PAGES}</span>
        <span class="footer-quip" style="text-align: right;">AQA GCSE (9–1) History (8145/1A/D) &bull; America, 1920–1973: Opportunity and Inequality</span>
      </div>`;
  }
  return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left;">The History Revision Hub &bull; Golden-Template Pupil Workbook (Parts 1–3)</span>
        <span class="footer-page-num">Page ${pageNum} of ${TOTAL_PAGES}</span>
      </div>`;
}

function renderFrontCover() {
  const coverPath = path.join(ROOT, 'public', 'images', 'aqa_america_opportunity', 'unit_cover_america_opportunity.jpg');
  const coverB64 = 'data:image/jpeg;base64,' + fs.readFileSync(coverPath).toString('base64');
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_america_opportunity`);

  const enquiryPlcItems = [
    { partHeader: 'Part 1: American People and the ‘Boom’, 1920–1929' },
    { code: '1.1', title: '1920s Economic ‘Boom’: Mass Production, Hire Purchase, Tariffs & Inequality (1920–29)', pp: 'pp. 2–3' },
    { code: '1.2', title: 'Roaring Twenties Culture & Women: Jazz, Cinema, Radio, Sport & Flappers (1920–29)', pp: 'pp. 4–5' },
    { code: '1.3', title: 'Prohibition & Organised Crime: 18th Amendment, Speakeasies, Al Capone & 1933 Repeal', pp: 'pp. 6–7' },
    { code: '1.4', title: 'Divided Society: Immigration Quotas, Red Scare, Sacco & Vanzetti, Jim Crow & KKK (1920–29)', pp: 'pp. 8–9' },
    { partHeader: 'Part 2: Bust — Americans’ Experiences of the Depression and New Deal, 1929–1945' },
    { code: '2.1', title: 'Wall Street Crash (1929) & Great Depression: Banks, Hoovervilles, Dust Bowl & Bonus Army', pp: 'pp. 10–11' },
    { code: '2.2', title: 'FDR & New Deal: Hundred Days, Fireside Chats & Alphabet Agencies (CCC, AAA, TVA, WPA, SSA)', pp: 'pp. 12–13' },
    { code: '2.3', title: 'Effectiveness & Opposition to the New Deal: Black Cabinet, Sharecroppers, Huey Long & Court', pp: 'pp. 14–15' },
    { code: '2.4', title: '1930s Popular Culture & Impact of WWII: Escapism, Lend-Lease, Rosie the Riveter & Double V', pp: 'pp. 16–17' },
    { partHeader: 'Part 3: Post-War America, 1945–1973' },
    { code: '3.1', title: 'Post-War Affluence & Fear: GI Bill, Levittown, Consumerism, Teens & McCarthyism (1945–60)', pp: 'pp. 18–19' },
    { code: '3.2', title: 'Civil Rights Movement (1954–65): Brown, Till, Montgomery, Little Rock, March & 1964–65 Acts', pp: 'pp. 20–21' },
    { code: '3.3', title: 'Malcolm X, Black Power & Urban Unrest (1965–70): Watts, Kerner Report, Panthers & 1968 Games', pp: 'pp. 22–23' },
    { code: '3.4', title: 'New Frontier, Great Society & Women’s Movement (1960–73): Medicare, Friedan, NOW, ERA & Roe', pp: 'pp. 24–25' },
  ];

  const plcRowsHtml = enquiryPlcItems.map((row) => {
    if (row.partHeader) {
      return `
      <tr style="background: #eef2ff; border-bottom: 1px solid #94a3b8;">
        <td colspan="3" style="padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #1e3a5f; text-transform: uppercase; letter-spacing: 0.2px; line-height: 1.12;">
          ${esc(row.partHeader)}
        </td>
      </tr>`;
    }
    return `
      <tr style="border-bottom: 0.8px solid #cbd5e1; background: #ffffff;">
        <td style="padding: 1.4px 6px; font-family: 'Inter', sans-serif; font-size: 7.55pt; line-height: 1.12; color: #0f172a; border-right: 1px solid #cbd5e1;">
          <strong style="color: #1e3a5f;">Part ${row.code}</strong> &bull; ${esc(row.title)} <span style="color: #64748b; font-weight: 600;">(${row.pp})</span>
        </td>
        <td style="width: 13mm; text-align: center; vertical-align: middle; border-right: 1px solid #cbd5e1;">
          <span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px; background: #ffffff;"></span>
        </td>
        <td style="width: 13mm; text-align: center; vertical-align: middle;">
          <span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px; background: #ffffff;"></span>
        </td>
      </tr>`;
  }).join('');

  const qStrip = [
    ['Q1 &bull; How Differ', '4m', '#0369a1', '#e0f2fe', 'Content comparison ONLY using Interp A &amp; B.'],
    ['Q2 &bull; Why Differ', '4m', '#0f766e', '#ccfbf1', 'Provenance ONLY: author, date, purpose, audience.'],
    ['Q3 &bull; Convincing', '8m', '#1e3a5f', '#dbeafe', 'Test BOTH A &amp; B with own knowledge + verdict.'],
    ['Q4 &bull; Describe 2', '4m', '#b45309', '#fef3c7', 'Two distinct problems/features with factual detail.'],
    ['Q5 &bull; In What Ways', '8m', '#7c2d12', '#ffedd5', 'Developed impact across groups or over time.'],
    ['Q6 &bull; Two Bullets', '12m', '#991b1b', '#fee2e2', 'Analyse BOTH printed bullets + link + verdict (0 SPaG).'],
  ]
    .map(
      ([title, m, col, bg, desc]) => `
      <div style="border: 1.1px solid #0f172a; border-top: 2.5px solid ${col}; border-radius: 3px; padding: 2px 5px; background: #ffffff;">
        <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1px;">
          <strong style="font-size: 7.55pt; color: #0f172a; text-transform: uppercase;">${title}</strong>
          <span style="font-size: 6.5pt; font-weight: 900; background: ${bg}; color: ${col}; padding: 0.5px 3.5px; border-radius: 2px;">${m}</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.55pt; color: #334155; line-height: 1.12;">${desc}</div>
      </div>`,
    )
    .join('');

  return `
  <div class="page page-container front-cover-page" id="page-1" style="padding: 4.5mm 7mm; background: #ffffff;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 3.5px;">
      <!-- 1. Department & Exam Board Masthead -->
      <div data-department-name="The History Department" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2.5px solid #1e3a5f; padding-bottom: 2.5px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #1e3a5f; text-transform: uppercase; letter-spacing: 0.4px;">
          <span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 800; color: #ffffff; background: #1e3a5f; padding: 1.5px 8px; border-radius: 2px; text-transform: uppercase;">
          AQA GCSE (9–1) History &bull; Paper 1A (8145/1A/D)
        </div>
      </div>

      <!-- 2. Main Hero Title & Pupil Identity Bar -->
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); color: #ffffff; border-radius: 4px; padding: 6px 11px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
          <div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: #fcd34d; margin-bottom: 1.5px;">
              PERIOD STUDY PUPIL WORKBOOK (32 PAGES &bull; ALL 12 ENQUIRIES)
            </div>
            <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 16.8pt; font-weight: 900; margin: 0 0 2px 0; line-height: 1.06; color: #ffffff;">
              America, 1920–1973: Opportunity &amp; Inequality
            </h1>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; color: #e2e8f0; font-weight: 500;">
              The 1920s ‘Boom’ &bull; Depression &amp; New Deal &bull; Post-War Affluence, Civil Rights &amp; Feminism
            </div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: center; background: #ffffff; padding: 3px; border-radius: 3px; flex-shrink: 0;">
            <div style="width: 13.5mm; height: 13.5mm;">${hubQr}</div>
            <span data-qr-caption style="font-family: 'Inter', sans-serif; font-size: 5.5pt; font-weight: 900; color: #0f172a; text-transform: uppercase; margin-top: 1px;">Audio &bull; App</span>
          </div>
        </div>
        <div style="display: grid; grid-template-columns: 1.4fr 0.9fr 0.7fr; gap: 8px; margin-top: 5px; padding-top: 4px; border-top: 1px solid rgba(255,255,255,0.28); font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 700;">
          <div style="display: flex; align-items: baseline; gap: 5px;"><span>Name:</span><span class="line" style="flex: 1; border-bottom: 1.2px solid #ffffff; height: 10px; display: inline-block;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 5px;"><span>Class:</span><span class="line" style="flex: 1; border-bottom: 1.2px solid #ffffff; height: 10px; display: inline-block;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 5px;"><span>Target:</span><span class="line" style="flex: 1; border-bottom: 1.2px solid #ffffff; height: 10px; display: inline-block;"></span></div>
        </div>
      </div>

      <!-- 3. Balanced Multi-Perspective Documentary Cover Feature -->
      <div style="display: grid; grid-template-columns: 1.04fr 0.96fr; gap: 8px; border: 1.4px solid #0f172a; border-radius: 4px; padding: 5px; background: #f8fafc; flex-shrink: 0;">
        <div style="display: flex; flex-direction: column;">
          <div style="height: 43mm; background: #0f172a; border-radius: 3px; overflow: hidden; display: flex; align-items: center; justify-content: center;">
            <img src="${coverB64}" alt="Citizens gathered beside the Lincoln Memorial Reflecting Pool during the August 1963 March on Washington for Jobs and Freedom" style="width: 100%; height: 100%; object-fit: contain;">
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.55pt; color: #334155; margin-top: 2px; line-height: 1.15;">
            <strong>Archival Plate:</strong> March on Washington (Aug 1963, NARA / LOC, Public Domain).
          </div>
        </div>
        <div style="display: flex; flex-direction: column; justify-content: space-between; font-family: 'Inter', sans-serif;">
          <div>
            <div style="font-size: 7.55pt; font-weight: 900; text-transform: uppercase; color: #b45309; letter-spacing: 0.3px; margin-bottom: 1.5px;">
              Primary Evidence &bull; 3 Details to Spot
            </div>
            <ul style="margin: 0 0 3px 0; padding-left: 13px; font-size: 7.55pt; line-height: 1.18; color: #0f172a;">
              <li style="margin-bottom: 1.5px;">Women in white hats with an <em>Ebony / Jet</em> press badge.</li>
              <li style="margin-bottom: 1.5px;">Foreground camera &amp; elevated film crews on the Mall.</li>
              <li>Mass peaceful turnout reaching to the Washington Monument.</li>
            </ul>
          </div>
          <div style="border: 1.2px solid #1e3a5f; border-left: 3.5px solid #b45309; background: #ffffff; border-radius: 3px; padding: 3.5px 6px;">
            <div style="font-size: 7.55pt; font-weight: 900; text-transform: uppercase; color: #1e3a5f; margin-bottom: 1px;">Class Discussion Prompt</div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 7.6pt; font-weight: 700; font-style: italic; color: #0f172a; line-height: 1.16;">
              Why did America’s promise of opportunity widen for some yet demand struggle from others (1920–1973)?
            </div>
          </div>
        </div>
      </div>

      <!-- 4. Personal Learning Checklist (3 Parts of AQA 8145/1A/D) -->
      <div style="border: 1.3px solid #0f172a; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #1e3a5f; color: #ffffff; padding: 2px 7px; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between; flex-shrink: 0;">
          <span>AQA GCSE 8145/1A/D Personal Learning Checklist (1920–1973)</span>
          <span>Tick When Mastered</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; flex: 1;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.2px solid #0f172a; font-family: 'Inter', sans-serif; font-size: 7.55pt; text-transform: uppercase; color: #0f172a;">
              <th style="padding: 1.5px 6px; text-align: left; border-right: 1px solid #cbd5e1;">Specification Part &amp; Mandatory Content</th>
              <th style="padding: 1.5px; text-align: center; border-right: 1px solid #cbd5e1; width: 13mm;">Taught</th>
              <th style="padding: 1.5px; text-align: center; width: 13mm;">Revised</th>
            </tr>
          </thead>
          <tbody>${plcRowsHtml}</tbody>
        </table>
      </div>

      <!-- 5. 6-Cell AQA Paper 1 Section A (40 Marks • 60 Mins • 0 SPaG) Exam Guide Strip -->
      <div style="flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 900; text-transform: uppercase; color: #1e3a5f; margin-bottom: 2px; display: flex; justify-content: space-between;">
          <span>AQA Paper 1 Section A (8145/1A/D) Question Tariffs</span>
          <span>40 Marks &bull; 60 Mins &bull; 0 SPaG</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 3.5px;">
          ${qStrip}
        </div>
      </div>

      ${renderClassicFooter(1)}
    </div>
  </div>`;
}

function renderLessonSpread(cfg) {
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=aqa_america_opportunity&lesson=${cfg.lessonId}`;
  const isThematic = cfg.spineMode === 'thematic';

  const stagesHtml = cfg.stages
    .map((st) => {
      const pillText = isThematic ? st.theme || st.date : st.date;
      const badgeHtml = pillText
        ? isThematic
          ? `<span style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; background: #ffffff; border: 1.2px solid #000000; padding: 0.3px 4.5px; border-radius: 2px; text-transform: uppercase; white-space: nowrap; flex-shrink: 0;">${esc(pillText)}</span>`
          : `<span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">${esc(pillText)}</span>`
        : '';

      const workedStage1 =
        cfg.leftPage === 2 && st.step === 1
          ? `<div style="display: flex; flex-direction: column; flex: 1; min-height: 0; justify-content: flex-start; padding: 0 5px;">
               <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-style: italic; color: #334155;">
                 <strong style="font-style: normal; color: #000000; margin-right: 4px;">[MODELLED STAGE 1 SHORTHAND]:</strong> Ford’s moving assembly line &rarr; Model T drops $850 to $290; 1 car every 10 seconds
               </div>
               <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-style: italic; color: #334155;">
                 Standardised parts + $5-a-day wage &rarr; cycles demand for steel, rubber, glass, petrol &amp; roads
               </div>
               <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000;"></div>
             </div>`
          : `<div data-auto-lines data-line-height="8.5" style="display: flex; flex-direction: column; flex: 1; min-height: 0; justify-content: flex-start; padding: 0 5px;"></div>`;

      return `
        <div class="spine-stage-block" style="display: flex; flex-direction: column; flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 2.5px; overflow: hidden; background: #ffffff;">
          <div class="stage-banner" style="background: #f4f4f5; color: #000000; padding: 2.5px 7px; display: flex; align-items: baseline; gap: 5.5px; border-bottom: 1.2px solid #000000; flex-shrink: 0;">
            <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; padding: 0.5px 5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0;">
              Stage ${st.step}
            </span>
            ${badgeHtml}
            ${pillText ? '<span style="font-weight: 900; font-size: 7.3pt; flex-shrink: 0;">&bull;</span>' : ''}
            <span style="font-family: 'Georgia', serif; font-size: 7.8pt; font-weight: 700; color: #000000; line-height: 1.16; white-space: normal; flex: 1; min-width: 0;">
              ${st.questionHeading}
            </span>
          </div>
          ${workedStage1}
        </div>`;
    })
    .join('\n');

  const vocabItemsHtml = cfg.vocabBank
    .slice(0, 10)
    .map(
      (term) => `
      <div style="display: flex; align-items: center; gap: 3.5px; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 700; color: #000000; line-height: 1.15; white-space: nowrap;">
        <span style="display: inline-block; width: 8.5px; height: 8.5px; border: 1.2px solid #000000; border-radius: 1px; flex-shrink: 0; background: #ffffff;"></span>
        <span>${esc(term)}</span>
      </div>`,
    )
    .join('\n');

  const isInterp = cfg.rectoMode.startsWith('interp_');
  const totalMarks = cfg.task1.marks + cfg.task2.marks;
  const totalMins = totalMarks === 16 ? 20 : 15;

  const interpStripHtml =
    isInterp && cfg.interpretations.length >= 2
      ? `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-bottom: 3.5px; flex-shrink: 0;">
        ${cfg.interpretations
          .slice(0, 2)
          .map(
            (it) => `
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 3px 6px; background: #f4f4f5;">
            <div style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 900; text-transform: uppercase; border-bottom: 0.8px solid #000000; padding-bottom: 1px; margin-bottom: 2px;">
              ${esc(it.label)} &bull; ${esc(it.author)}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 5.6pt; font-style: italic; color: #000000; line-height: 1.14; margin-bottom: 2px;">
              ${esc(it.provenance)}
            </div>
            <div style="font-family: 'Georgia', serif; font-size: 6.55pt; color: #000000; line-height: 1.22;">
              &ldquo;${esc(it.text)}&rdquo;
            </div>
          </div>`,
          )
          .join('')}
      </div>`
      : '';

  const task1LinesHtml = isInterp
    ? `
      <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
      <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
      <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
      <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>`
    : `
      <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800;">Point 1:</div>
      <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
      <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800;">Point 2:</div>
      <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>`;

  const stimulusHtml =
    Array.isArray(cfg.task2.stimulus) && cfg.task2.stimulus.length >= 2
      ? `
      <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2px 6px; margin-top: 2px; font-family: 'Inter', sans-serif; font-size: 6.5pt; line-height: 1.15; color: #000000;">
        <strong>Explain your answer with reference to BOTH bullet points:</strong> &bull; ${esc(cfg.task2.stimulus[0])} &nbsp;&bull;&nbsp; ${esc(cfg.task2.stimulus[1])}
      </div>`
      : '';

  const methodStripHtml = `
      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
        ${cfg.task2.methodCells
          .map(
            ([h, b], idx) => `
          <div style="padding: 2px 5px; ${idx < 2 ? 'border-right: 1px solid #000000;' : ''} font-family: 'Inter', sans-serif; font-size: 6.0pt; line-height: 1.14;">
            <strong style="display: block; text-transform: uppercase;">${h}</strong>
            <span>${b}</span>
          </div>`,
          )
          .join('')}
      </div>
      <div style="padding: 2px 6px; background: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.0pt; color: #000000; line-height: 1.14;">
        <strong>Bridge From Left Page:</strong> Draw evidence from Stages 1–5 &bull; <strong>Connectives:</strong> ${cfg.task2.connectives}
      </div>`;

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${cfg.leftPage}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${cfg.code} &bull; Enquiry ${String(cfg.num).padStart(2, '0')} &bull; 5-Stage Chronological Spine
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; color: #000000; border: 1.2px solid #000000; padding: 0.5px 5.5px; border-radius: 2px; background: #f4f4f5;">
              Textbook ${cfg.textbookPages}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.14;">
            ${esc(cfg.inquiryQuestion)}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 600; color: #000000; line-height: 1.14;">
            ${esc(cfg.subTitle)}
          </div>
        </div>
        ${renderVersoLessonQr({
          unitId: 'aqa_america_opportunity',
          lessonId: cfg.lessonId,
          hubUrl: lessonUrl,
          label: 'Audio &bull; Quiz',
          sizeMm: 13.5,
        })}
      </div>

      <div class="spine-notes-container" style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 3px; margin-bottom: 3px;">
        ${stagesHtml}
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Specification Terms &bull; Tick Each Term Used in Your Stage Notes</span>
          <span>10 Core Terms</span>
        </div>
        <div style="padding: 3px 6px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5px 5px;">
          ${vocabItemsHtml}
        </div>
      </div>

      ${renderClassicFooter(cfg.leftPage)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-${cfg.rightPage}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          ${cfg.code} &bull; AQA Paper 1 Section A (8145/1A/D) ${isInterp ? 'Interpretations Practice' : 'Knowledge &amp; Essay Practice'}
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">
          ${totalMarks} Marks Total &bull; ${totalMins} Minutes
        </span>
      </div>

      ${interpStripHtml}

      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3px 7px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">
            ${cfg.task1.header}
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${cfg.task1.marks}
          </span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.3pt; font-weight: 800; color: #000000; line-height: 1.15; margin-bottom: 2px;">
          ${formatMarksNowrap(esc(cfg.task1.stem))}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; color: #000000; margin-bottom: 1px; border-top: 0.8px dashed #000000; padding-top: 1.5px;">
          ${cfg.task1.method}
        </div>
        ${task1LinesHtml}
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 2.5px; background: #ffffff; flex-shrink: 0;">
        <div style="padding: 3px 7px; border-bottom: 1px solid #000000; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; gap: 8px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">
              ${cfg.task2.header}
            </strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">
              Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${cfg.task2.marks}
            </span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.3pt; font-weight: 800; color: #000000; line-height: 1.15;">
            ${formatMarksNowrap(esc(cfg.task2.stem))}
          </div>
          ${stimulusHtml}
        </div>
        ${methodStripHtml}
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 2px 0;"></div>

      ${renderClassicFooter(cfg.rightPage)}
    </div>
  </div>`;
}

function renderCentrefoldCanvas() {
  const qrSvg = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_america_opportunity`);
  const renderNodes = (nodes) =>
    nodes
      .map(
        (b) => `
      <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 4px 0;">
        <div style="display: flex; align-items: center; justify-content: center; gap: 6px; width: 100%;">
          <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.14;">
            &#9666; ${esc(b.leftCue)}
          </div>
          <div style="background: #000000; color: #ffffff; padding: 3.5px 8px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 4px; box-shadow: 0 0 0 5px #ffffff; border: 1.4px solid #000000; flex-shrink: 0;">
            <span style="background: #ffffff; color: #000000; padding: 1px 4.5px; border-radius: 10px; font-size: 5.8pt; font-weight: 900;">${esc(b.date)}</span>
            <span style="color: #ffffff;">${esc(b.title)}</span>
            <span style="font-size: 5.6pt; font-weight: 700; color: #ffffff;">(${esc(b.part)})</span>
          </div>
          <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.14;">
            ${esc(b.rightCue)} &#9656;
          </div>
        </div>
      </div>`,
      )
      .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-26" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">Master Mind-Map Canvas &bull; Part I</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase;">1920–1938: Roaring Boom, Crash &amp; New Deal</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          Open Center-Spine Specification Canvas (Turning Points 1–6)
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.5pt; color: #000000; line-height: 1.18;">
          <strong>HOW TO USE THIS CANVAS (pp. 26–27):</strong> Branch key causes, leaders, and dates into the open space on the left, and direct consequences into the open space on the right, using retrieval before checking your textbook.
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 4px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 14px; bottom: 14px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(CENTREFOLD_DATA.leftNodes)}
      </div>
      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 800; text-transform: uppercase;">Continues Across Page 27 (1933–1973) &#10132;</span>
      </div>
      ${renderClassicFooter(26)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-27" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0; gap: 8px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">Master Mind-Map Canvas &bull; Part II</span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">Interactive 5-Ring Mind Map &rarr;</span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
            WWII Recovery, Affluence, Civil Rights &amp; Feminism (Turning Points 7–12)
          </h2>
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.5pt; color: #000000; line-height: 1.18;">
            <strong>CHECK &amp; REVISE:</strong> Test every causal link through 1973 before sitting the Consolidation Workout (pp. 28–29) and Closed-Book Mini-Mock (pp. 30–31).
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; flex-shrink: 0;">
          <div style="width: 12.5mm; height: 12.5mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff;">${qrSvg}</div>
          <span style="font-family: 'Inter', sans-serif; font-size: 4.8pt; font-weight: 900; text-transform: uppercase; margin-top: 1px; white-space: nowrap;">Course Hub</span>
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 4px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 14px; bottom: 14px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(CENTREFOLD_DATA.rightNodes)}
      </div>
      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 800; text-transform: uppercase;">53-Year Chronological Spine Complete (1920–1973) &#10132;</span>
      </div>
      ${renderClassicFooter(27)}
    </div>
  </div>`;
}

function renderWorkoutSpread() {
  const seqRowsHtml = WORKOUT_DATA.chronologyItems
    .map(
      (item) => `
      <tr style="border-bottom: 1px solid #000000;">
        <td style="width: 8mm; text-align: center; font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border-right: 1px solid #000000; padding: 2.5px 2px;">${item.letter}</td>
        <td style="padding: 2.5px 5px; font-family: 'Georgia', serif; font-size: 7.0pt; line-height: 1.14; border-right: 1px solid #000000;">${esc(item.event)}</td>
        <td style="width: 21mm; text-align: center; border-right: 1px solid #000000; padding: 2px 4px;"><div style="border-bottom: 1.1px solid #000000; height: 11px; width: 100%;"></div></td>
        <td style="width: 14mm; text-align: center; padding: 2px 3px;"><span style="display: inline-block; width: 16px; height: 14px; border: 1.2px solid #000000; border-radius: 2px;"></span></td>
      </tr>`,
    )
    .join('\n');

  const causeRowsHtml = WORKOUT_DATA.causeRows
    .map(
      (row) => `
      <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 2.5px 6px; background: #ffffff; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="flex-shrink: 0; margin-bottom: 1px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; color: #000000;">${esc(row.cause)}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; font-style: italic; color: #000000;">${esc(row.prompt)}</div>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>`,
    )
    .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-28" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">Master Consolidation Workout &bull; Chronology &amp; Causation</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Score: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 14</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.14;">
          Sequencing America’s Fifty-Three Year Arc (1920–1973) &amp; Causal Links
        </h2>
      </div>
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="background: #f4f4f5; border-bottom: 1.2px solid #000000; padding: 2px 7px; font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 900; display: flex; justify-content: space-between;">
          <span>TASK A &bull; Number Events A–J in Chronological Order (1 = Earliest, 10 = Latest) &amp; Write the Date</span>
          <span>[10 Marks]</span>
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 5.9pt; text-transform: uppercase;">
              <th style="padding: 1.5px; border-right: 1px solid #ffffff;">ID</th>
              <th style="padding: 1.5px 5px; text-align: left; border-right: 1px solid #ffffff;">AQA 8145/1A/D Specification Turning Point</th>
              <th style="padding: 1.5px; border-right: 1px solid #ffffff;">Month / Year</th>
              <th style="padding: 1.5px;">Order</th>
            </tr>
          </thead>
          <tbody>${seqRowsHtml}</tbody>
        </table>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase;">TASK B &bull; Cause &rarr; Direct Historical Consequence Chain</span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 900;">[4 Marks]</span>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 2.5px; margin-bottom: 2px;">${causeRowsHtml}</div>
      ${renderClassicFooter(28)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-29" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">Exam Workout &bull; AQA Q4 (Describe Two) &amp; Q5 (In What Ways)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">16 Marks Total &bull; 20 Minutes</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.14;">
          Rapid AQA Paper 1A Knowledge &amp; Impact Drills (Parts 1–3)
        </h2>
      </div>

      ${[WORKOUT_DATA.q4Drill1, WORKOUT_DATA.q4Drill2]
        .map(
          (dr, idx) => `
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3.5px 7px; margin-bottom: 4px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">Q4 Drill ${idx + 1} &bull; Describe Two (5 mins &bull; 2 &times; 2m)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.3pt; font-weight: 800; color: #000000; line-height: 1.16; margin-bottom: 2px;">${formatMarksNowrap(esc(dr.question))}</div>
        <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 800;">Point 1:</div>
        <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 800;">Point 2:</div>
        <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
      </div>`,
        )
        .join('')}

      <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 4px 7px; display: flex; flex-direction: column; background: #ffffff; margin-bottom: 2px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">Q5 Drill &bull; In What Ways Were Lives Affected? (10 mins)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.4pt; font-weight: 800; color: #000000; line-height: 1.16; margin-bottom: 2px; flex-shrink: 0;">${formatMarksNowrap(esc(WORKOUT_DATA.q5Drill.question))}</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; border-top: 0.8px dashed #000000; padding-top: 1.5px; margin-bottom: 2px; flex-shrink: 0;">
          <strong>Checklist:</strong> &#9633; Relief &amp; Jobs (CCC, WPA, Wagner, Social Security) &nbsp;&bull;&nbsp; &#9633; Contrasting groups (women, Black Cabinet vs sharecroppers)
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>

      ${renderClassicFooter(29)}
    </div>
  </div>`;
}

function renderColdMiniMockSpread() {
  const mm = MINI_MOCK_DATA;
  return `
  <div class="page page-container verso-page interior-monochrome" id="page-30" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.8px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 4px; background: #f4f4f5; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding-bottom: 2px; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 7px; border-radius: 2px;">Closed-Book Unscaffolded Mini-Mock</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">30 Minutes &bull; Total (pp. 30–31): &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 20</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 900;">${esc(mm.title)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 700; white-space: nowrap;">Answer Q1, Q2 (p. 30) &amp; Q6 (p. 31) without notes.</span>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-bottom: 4px; flex-shrink: 0;">
        ${[mm.interpA, mm.interpB]
          .map(
            (it) => `
          <div style="border: 1.3px solid #000000; border-radius: 2.5px; padding: 3.5px 6px; background: #f4f4f5;">
            <div style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 900; text-transform: uppercase; border-bottom: 0.8px solid #000000; padding-bottom: 1px; margin-bottom: 2px;">
              ${esc(it.label)} &bull; ${esc(it.author)}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 5.7pt; font-style: italic; color: #000000; line-height: 1.15; margin-bottom: 2px;">${esc(it.provenance)}</div>
            <div style="font-family: 'Georgia', serif; font-size: 6.7pt; color: #000000; line-height: 1.24;">&ldquo;${esc(it.text)}&rdquo;</div>
          </div>`,
          )
          .join('')}
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 5px; margin-bottom: 2px;">
        <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 4px 7px; display: flex; flex-direction: column; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">Q1 &bull; How Does Interpretation B Differ From A? (Content Only &bull; 5 mins)</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.3pt; font-weight: 800; line-height: 1.18; margin-bottom: 2px; flex-shrink: 0;">${formatMarksNowrap(esc(mm.q1.stem))}</div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
        </div>

        <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 4px 7px; display: flex; flex-direction: column; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">Q2 &bull; Why Might the Authors Have a Different Interpretation? (Provenance &bull; 5 mins)</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.3pt; font-weight: 800; line-height: 1.18; margin-bottom: 2px; flex-shrink: 0;">${formatMarksNowrap(esc(mm.q2.stem))}</div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
        </div>
      </div>

      ${renderClassicFooter(30)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-31" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.5px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">Q6 &bull; Two-Bullet Evaluative Essay (20 mins &bull; 0 SPaG &bull; Unscaffolded)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 7px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 900; color: #000000; line-height: 1.18;">
          <strong>Q6</strong> &nbsp;${esc(mm.q6.stem)}
        </div>
        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2.5px 7px; margin-top: 2.5px; font-family: 'Inter', sans-serif; font-size: 6.8pt; line-height: 1.2;">
          <div>&bull; ${esc(mm.q6.bullets[0])}</div>
          <div>&bull; ${esc(mm.q6.bullets[1])}</div>
          <div style="margin-top: 1px;"><strong>Explain your answer with reference to both bullet points.</strong> <span style="white-space: nowrap;">[12 marks]</span></div>
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 3.5px 0;"></div>

      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 3.5px 8px; background: #f4f4f5; margin-bottom: 2px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase;">Post-Mock Green-Pen Feedback &amp; Improvement Target (DIRT)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.3pt; font-weight: 700;">Record total (/20) on Back Cover (Page 32)</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Strength (WWW):</span>
          <div style="flex: 1; border-bottom: 1.1px solid #000000; height: 11px;"></div>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Target / Missing Detail to Add (EBI):</span>
          <div style="flex: 1; border-bottom: 1.1px solid #000000; height: 11px;"></div>
        </div>
        <div style="border-bottom: 1.1px solid #000000; height: 6mm;"></div>
      </div>

      ${renderClassicFooter(31)}
    </div>
  </div>`;
}

function renderBackCover(lessons) {
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_america_opportunity`);

  const rowsHtml = lessons
    .map(
      (l) => `
      <tr style="border-bottom: 0.9px solid #cbd5e1; background: #ffffff;">
        <td style="padding: 2px 4px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 900; color: #1e3a5f; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.code}</td>
        <td style="padding: 2px 4px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 700; color: #0f172a; border-right: 1px solid #cbd5e1; line-height: 1.1;">${esc(l.subTitle.length > 52 ? l.subTitle.slice(0, 50) + '…' : l.subTitle)}</td>
        <td style="padding: 2px 3px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 700; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.pages}</td>
        <td style="padding: 2px 3px; font-family: 'Inter', sans-serif; font-size: 7.55pt; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.task1.codeLabel}: ___/${l.task1.marks}</td>
        <td style="padding: 2px 3px; font-family: 'Inter', sans-serif; font-size: 7.55pt; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.task2.codeLabel}: ___/${l.task2.marks}</td>
        <td style="padding: 2px 3px; text-align: center; width: 10mm;"><span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
      </tr>`,
    )
    .join('');

  return `
  <div class="page page-container back-cover-page" id="page-32" style="padding: 4.5mm 6.5mm; background: #ffffff;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 4.5px;">
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); color: #ffffff; border-radius: 4px; padding: 6px 10px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;">
        <div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 800; color: #fcd34d; text-transform: uppercase; letter-spacing: 0.4px;">
            PROGRESS TRACKER &amp; ASSESSMENT RECORD &bull; AQA 8145/1A/D
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 13pt; font-weight: 900; margin: 1px 0 0 0; color: #ffffff;">
            America, 1920–1973: Course Mastery Log
          </h2>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; background: #ffffff; padding: 2.5px; border-radius: 3px;">
          <div style="width: 13mm; height: 13mm;">${hubQr}</div>
          <span data-qr-caption style="font-family: 'Inter', sans-serif; font-size: 5.2pt; font-weight: 900; color: #0f172a; text-transform: uppercase;">Revision Hub</span>
        </div>
      </div>

      <div style="border: 1.4px solid #0f172a; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #1e3a5f; color: #ffffff; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between;">
          <span>All 12 Enquiries + Consolidation Workout &amp; Mini-Mock</span>
          <span>Marks &amp; Green-Pen DIRT</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; flex: 1;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.2px solid #0f172a; font-family: 'Inter', sans-serif; font-size: 7.55pt; text-transform: uppercase; color: #0f172a;">
              <th style="padding: 2px 4px; text-align: left; border-right: 1px solid #cbd5e1;">Unit</th>
              <th style="padding: 2px 4px; text-align: left; border-right: 1px solid #cbd5e1;">Enquiry Title</th>
              <th style="padding: 2px 3px; text-align: center; border-right: 1px solid #cbd5e1;">Pages</th>
              <th style="padding: 2px 3px; text-align: center; border-right: 1px solid #cbd5e1;">Task 1</th>
              <th style="padding: 2px 3px; text-align: center; border-right: 1px solid #cbd5e1;">Task 2</th>
              <th style="padding: 2px 3px; text-align: center;">DIRT</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr style="border-bottom: 0.9px solid #cbd5e1; background: #f8fafc;">
              <td style="padding: 2.5px 4px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 900; color: #0f172a; border-right: 1px solid #cbd5e1;">Workout</td>
              <td style="padding: 2.5px 4px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 800; color: #0f172a; border-right: 1px solid #cbd5e1;">Master Chronology, Causation &amp; Q4/Q5 Drills</td>
              <td style="padding: 2.5px 3px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 700; text-align: center; border-right: 1px solid #cbd5e1;">pp. 28–29</td>
              <td style="padding: 2.5px 3px; font-family: 'Inter', sans-serif; font-size: 7.55pt; text-align: center; border-right: 1px solid #cbd5e1;">p. 28: ___/14</td>
              <td style="padding: 2.5px 3px; font-family: 'Inter', sans-serif; font-size: 7.55pt; text-align: center; border-right: 1px solid #cbd5e1;">p. 29: ___/16</td>
              <td style="padding: 2.5px 3px; text-align: center;"><span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
            </tr>
            <tr style="background: #fef3c7;">
              <td style="padding: 2.5px 4px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 900; color: #92400e; border-right: 1px solid #cbd5e1;">Mini-Mock</td>
              <td style="padding: 2.5px 4px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 900; color: #0f172a; border-right: 1px solid #cbd5e1;">Closed-Book AQA 1A Mini-Mock (Q1 + Q2 + Q6)</td>
              <td style="padding: 2.5px 3px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 800; text-align: center; border-right: 1px solid #cbd5e1;">pp. 30–31</td>
              <td style="padding: 2.5px 3px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 800; text-align: center; border-right: 1px solid #cbd5e1;">Q1+Q2: ___/8</td>
              <td style="padding: 2.5px 3px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 800; text-align: center; border-right: 1px solid #cbd5e1;">Q6: ___/12</td>
              <td style="padding: 2.5px 3px; text-align: center;"><span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="border: 1.3px solid #1e3a5f; border-radius: 4px; padding: 5px 8px; background: #f8fafc; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 900; text-transform: uppercase; color: #1e3a5f; margin-bottom: 2px;">
          Exam-Hall Golden Rules for AQA Paper 1 Section A (8145/1A/D &bull; 60 Minutes &bull; 40 Marks)
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; font-family: 'Inter', sans-serif; font-size: 7.55pt; color: #0f172a; line-height: 1.2;">
          <div><strong>1. Guard the Q1 / Q2 / Q3 Split:</strong> Q1 = content; Q2 = provenance; Q3 = own knowledge testing BOTH.</div>
          <div><strong>2. 1920–1973 Scope:</strong> Cover 1920s Boom, 1929–45 Depression/WWII, Civil Rights, Great Society &amp; 1973 feminism.</div>
          <div><strong>3. Q6 Two-Bullet Law (0 SPaG):</strong> Analyse BOTH printed bullets, link them, and sustain one verdict.</div>
          <div><strong>4. Digital Revision Companion:</strong> Scan QR for Timelines, Mind Maps, Story Sheets &amp; 3&times; 40-mark Mocks.</div>
        </div>
      </div>

      <div data-department-name="The History Department" style="text-align: center; font-family: 'Inter', sans-serif; font-size: 7.55pt; color: #475569; flex-shrink: 0;">
        <strong style="color: #0f172a;"><span class="school-brand-target">The History Department</span> &bull; The History Revision Hub</strong> (historyrevisionhub.co.uk) &bull; Independent Practice Paper &bull; Not Endorsed by AQA
      </div>

      ${renderClassicFooter(32)}
    </div>
  </div>`;
}

function buildWorkbookData() {
  _interpCounter = 0;
  _knowCounter = 0;
  const lessons = UNIT_DATA.lessons.map((l, idx) => buildLessonConfig(l, idx));
  return { lessons, centrefold: CENTREFOLD_DATA, workout: WORKOUT_DATA, miniMock: MINI_MOCK_DATA };
}

function buildWorkbookHtml() {
  const { lessons } = buildWorkbookData();
  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>America, 1920–1973 (AQA 8145/1A/D) — 32-Page Golden-Template Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
</head>
<body>
`;

  html += renderFrontCover();
  lessons.forEach((cfg) => {
    html += renderLessonSpread(cfg);
  });
  html += renderCentrefoldCanvas();
  html += renderWorkoutSpread();
  html += renderColdMiniMockSpread();
  html += renderBackCover(lessons);

  html += `
  <script>
    function autoFillWritingLines() {
      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(1, Math.floor(availablePx / lineHPx));
        el.innerHTML = Array(count)
          .fill('<div class="task-line" style="height: ' + lineHMm + 'mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>')
          .join('');
      });
    }
    window.addEventListener('DOMContentLoaded', autoFillWritingLines);
    if (document.readyState !== 'loading') autoFillWritingLines();
  </script>
</body>
</html>`;

  return html;
}

async function compileWorkbook() {
  console.log('======================================================================');
  console.log('📘 COMPILING 32-PAGE GOLDEN-TEMPLATE PUPIL WORKBOOK (AQA 8145/1A/D)');
  console.log('======================================================================\n');

  const html = buildWorkbookHtml();
  const pubHtml = path.join(ROOT, 'public', 'units', 'aqa_america_opportunity', 'pupil_workbook.html');
  const srcHtml = path.join(ROOT, 'units', 'aqa_america_opportunity', 'pupil_workbook.html');
  const pdfPath = path.join(ROOT, 'public', 'pdfs', 'aqa_america_opportunity_pupil_workbook.pdf');

  fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
  fs.mkdirSync(path.dirname(srcHtml), { recursive: true });
  fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });

  fs.writeFileSync(pubHtml, html, 'utf8');
  fs.writeFileSync(srcHtml, html, 'utf8');

  const checkOverflowsScript = path.join(ROOT, 'scripts', 'check_overflows.cjs');
  execSync(`node "${checkOverflowsScript}" "${pubHtml}" --strict`, { stdio: 'inherit' });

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

  try {
    const page = await browser.newPage();
    await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluateHandle('document.fonts.ready');
    await page.evaluate(() => {
      if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
    });

    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      timeout: 120000,
    });

    await page.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
    for (const pNum of [1, 2, 3, 5, 26, 28, 30, 32]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `aqa_america_opportunity_wb_p${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }
    await page.close();
  } finally {
    await browser.close();
  }

  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  if (parsed.numpages !== TOTAL_PAGES) {
    throw new Error(`❌ Skia Spillover on Pupil Workbook: got ${parsed.numpages} pages (expected ${TOTAL_PAGES})!`);
  }
  const mb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Compiled & Verified 32-Page Golden-Template Pupil Workbook (${parsed.numpages}/32p, ${mb} MB, 0px overflow) -> ${pdfPath}`);
}

module.exports = {
  buildWorkbookData,
  buildWorkbookHtml,
  compileWorkbook,
};

if (require.main === module) {
  compileWorkbook().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
