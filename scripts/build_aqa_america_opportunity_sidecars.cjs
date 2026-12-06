/**
 * Sidecar, Arena & Unseen Mock Bank Compiler for AQA GCSE Paper 1 Sec A (8145/1A/D)
 * "America, 1920–1973: Opportunity and inequality" (unitId: aqa_america_opportunity)
 *
 * Emits dual JSON (`data/` + `public/data/`):
 *   - timelines/aqa_america_opportunity.json
 *   - stage_answers/aqa_america_opportunity.json (60 stages, strictly 0 parentheses `()`)
 *   - mindmaps/aqa_america_opportunity.json (`v9-5ring-twigs`, 100% verbatim spec lock)
 *   - spec_trees/aqa_america_opportunity.json (1920-1973 fence, rescueTop10, subTopics)
 *   - glossary/aqa_america_opportunity.json (96 deduplicated terms + phonetics)
 *   - teacher_guidance/aqa_america_opportunity.json
 *
 * Emits Engine JS Modules:
 *   - src/engine/arena_corners/aqa_america_opportunity.js
 *   - src/engine/arena_standoffs/aqa_america_opportunity.js
 *   - src/engine/mock_exam_bank_aqa_america_opportunity.js
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_america_opportunity';

const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const specData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'aqa_8145_america_opportunity.json'), 'utf8'),
);

function stripHtmlNormalized(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripProseRefs(html) {
  return String(html || '').replace(/<span class="para-ref">\[\d+\.\d+\]<\/span>\s*/gi, '');
}

function stripParens(str) {
  return String(str || '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/[()]/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

function computeHash(text) {
  return crypto
    .createHash('sha1')
    .update(stripHtmlNormalized(text).toLowerCase(), 'utf8')
    .digest('hex')
    .slice(0, 10);
}

function quickFingerprint(text) {
  const s = stripHtmlNormalized(text).toLowerCase();
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function capWords(str, maxWords) {
  const words = String(str || '').trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.join(' ');
  return words.slice(0, maxWords).join(' ');
}

function trunc(str, maxLen) {
  const s = stripParens(String(str || '').trim());
  if (s.length <= maxLen) return s;
  return s.slice(0, maxLen - 1).trimEnd() + '…';
}

function cleanSpecText(s) {
  return String(s || '')
    .replace(/^\d+\.\d+\s+/, '')
    .replace(/^\d+\.\s+/, '')
    .trim();
}

function extractBoldTermsFromHtml(html) {
  const out = [];
  const re = /<strong>([^<]+)<\/strong>/gi;
  let m;
  while ((m = re.exec(String(html || ''))) !== null) {
    const t = stripParens(m[1]).trim();
    if (t && !out.includes(t)) out.push(t);
  }
  return out;
}

function writeDualJson(folder, obj) {
  const rel = path.join(folder, `${UNIT_ID}.json`);
  const payload = JSON.stringify(obj, null, 2) + '\n';
  for (const base of ['data', path.join('public', 'data')]) {
    const full = path.join(ROOT, base, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, payload, 'utf8');
  }
}

// ============================================================================
// 1. LIVING TIMELINE (`timelines/aqa_america_opportunity.json` — 24 Milestones)
// ============================================================================
const ERA_MAP_PATHS = {
  kt1: {
    mapUrl: '/images/aqa_america_opportunity/atlas/aqa_america_era_1_boom_farm_belt_great_migration_1920_1929.svg',
    mapCaption: 'Era 1 Atlas: 1920s Detroit–New York Boom Belt, Midwest Farm Belt, old industries & Great Migration.',
  },
  kt2: {
    mapUrl: '/images/aqa_america_opportunity/atlas/aqa_america_era_2_depression_dust_bowl_new_deal_1929_1945.svg',
    mapCaption: 'Era 2 Atlas: Great Plains Dust Bowl, Okie migration west & Tennessee Valley Authority dams (1929–1945).',
  },
  kt3: {
    mapUrl: '/images/aqa_america_opportunity/atlas/aqa_america_era_3_civil_rights_urban_unrest_1945_1973.svg',
    mapCaption: 'Era 3 Atlas: Southern Civil Rights campaigns (1954–65) & northern urban unrest centres (1965–68).',
  },
};

const MILESTONE_SPECS = [
  // L1 (idx 0)
  {
    era: 'kt1', stream: 'boom_divide', date: '1920–1929', shortDate: '1920–1929',
    shortTitle: 'Ford Model T & Credit',
    title: 'Henry Ford’s Mass Production, Hire Purchase & Republican Boom',
    specTag: 'Part 1.1 • Economic Boom', lessonIndex: 0, stageNum: 1,
    catalyst: 'Henry Ford’s moving assembly line cut Model T prices from $850 to $295, creating four million jobs across steel, glass, and petrol.',
    turningPoint: 'Slick $3bn advertising, 70% home electricity, hire purchase credit, and Republican tariffs and tax cuts lifted urban prosperity.',
    impact: 'Almost twenty-six million cars filled US roads while banks and speculators poured cash into a surging Wall Street market.',
    bridgeToNext: 'Yet beneath city luxury, half the country stayed locked out of prosperity.',
    keyAgents: ['Henry Ford', 'Calvin Coolidge', 'Andrew Mellon'],
    vocabIdx: [0, 1, 2, 4],
  },
  {
    era: 'kt1', stream: 'boom_divide', date: '1920–1929', shortDate: '1920–1929',
    shortTitle: 'Farmers & Old Industries',
    title: 'Rural Overproduction, Old-Industry Slump & Wealth Inequality',
    specTag: 'Part 1.1 • Left Behind', lessonIndex: 0, stageNum: 4,
    catalyst: 'European farming recovery after WWI and tariff barriers left Midwest wheat and cotton farmers crushed by overproduction and falling prices.',
    turningPoint: 'Six hundred thousand farm families lost land while coal, New England cotton textiles, and railways shrank before oil, rayon, and trucks.',
    impact: 'By 1929, the richest 5% pocketed a third of national income while 42% of households lived below the poverty line.',
    bridgeToNext: 'Urban prosperity still transformed music, sport, cinema, and city nightlife.',
    keyAgents: ['Midwest Farmers', 'Coal Miners', 'Textile Workers'],
    vocabIdx: [5, 6, 7],
  },
  // L2 (idx 1)
  {
    era: 'kt1', stream: 'boom_divide', date: '1920–1929', shortDate: '1920–1929',
    shortTitle: 'Jazz, Talkies & Radio',
    title: 'Jazz Age, The Jazz Singer (1927), Radio & Spectator Sport',
    specTag: 'Part 1.2 • Mass Culture', lessonIndex: 1, stageNum: 1,
    catalyst: 'Black musicians carried jazz from New Orleans to Chicago and Harlem, turning Bessie Smith, Duke Ellington, and Louis Armstrong into stars.',
    turningPoint: 'Over 600 radio stations entered ten million homes, Babe Ruth filled stadiums, and The Jazz Singer (1927) pushed weekly cinema visits past 100 million.',
    impact: 'National networks and motor cars connected towns culturally while handing youths weekend independence from chaperones.',
    bridgeToNext: 'Expanding cities and the 19th Amendment reshaped gender debates.',
    keyAgents: ['Bessie Smith', 'Louis Armstrong', 'Babe Ruth'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt1', stream: 'boom_divide', date: '1920–1929', shortDate: '1920–1929',
    shortTitle: 'Flappers vs Rural Limits',
    title: '19th Amendment, Urban Flappers & Rural / Working-Class Reality',
    specTag: 'Part 1.2 • Women’s Lives', lessonIndex: 1, stageNum: 5,
    catalyst: 'Winning the federal vote in August 1920 and new office clerk roles pushed employed women up 25% to 10.6 million.',
    turningPoint: 'Middle-class city ‘flappers’ embraced short skirts, bobbed hair, smoking, and jazz clubs while doubling national divorce rates.',
    impact: 'Yet 85% of rural farms lacked electricity, women earned lower pay, and southern Black women remained barred from voting under Jim Crow.',
    bridgeToNext: 'Moral backlash against modern city freedom also fuelled National Prohibition.',
    keyAgents: ['Clara Bow', 'Office Workers', 'Farm Wives'],
    vocabIdx: [3, 4, 5, 6],
  },
  // L3 (idx 2)
  {
    era: 'kt1', stream: 'boom_divide', date: 'Jan 1920–1929', shortDate: '1920–1929',
    shortTitle: '18th Amendment & Capone',
    title: 'Volstead Act, Speakeasies, Bootleggers & Al Capone’s Empire',
    specTag: 'Part 1.3 • Prohibition', lessonIndex: 2, stageNum: 2,
    catalyst: 'Moral, religious, and wartime anti-German pressure passed the 18th Amendment and Volstead Act banning drinks above 0.5% alcohol in 1920.',
    turningPoint: 'Cities defied the law across 32,000 New York speakeasies while bootleggers and Al Capone earned $60m yearly and bribed mayors and agents.',
    impact: 'Only 1,500–3,000 federal agents guarded 18,700 miles of borders, turning lawbreaking into an everyday joke as one in twelve agents took bribes.',
    bridgeToNext: 'Bloody gangland violence shocked ordinary citizens by 1929.',
    keyAgents: ['Al Capone', 'Anti-Saloon League', 'Izzy & Moe'],
    vocabIdx: [0, 1, 2, 3, 4],
  },
  {
    era: 'kt1', stream: 'boom_divide', date: 'Feb 1929–Dec 1933', shortDate: '1929–1933',
    shortTitle: 'Valentine Massacre & Repeal',
    title: 'St Valentine’s Day Massacre (1929), Capone Jailed & 21st Amendment (1933)',
    specTag: 'Part 1.3 • Failure & Repeal', lessonIndex: 2, stageNum: 5,
    catalyst: 'On 14 February 1929, Capone’s gunmen disguised partly as police executed seven rivals in the St Valentine’s Day Massacre.',
    turningPoint: 'Clean federal Treasury juries jailed Capone for tax evasion in 1931 as Depression misery made lost taxes and brewery jobs intolerable.',
    impact: 'Congress and President Roosevelt repealed Prohibition in December 1933 through the 21st Amendment.',
    bridgeToNext: 'Meanwhile, fierce ethnic and racial intolerance divided 1920s society.',
    keyAgents: ['Al Capone', 'Eliot Ness', 'Franklin D. Roosevelt'],
    vocabIdx: [5, 6, 7],
  },
  // L4 (idx 3)
  {
    era: 'kt1', stream: 'boom_divide', date: '1919–1927', shortDate: '1919–1927',
    shortTitle: 'Red Scare, Quotas & Trial',
    title: 'Palmer Raids, 1921 & 1924 Quota Acts and Sacco & Vanzetti',
    specTag: 'Part 1.4 • Quotas & Courts', lessonIndex: 3, stageNum: 2,
    catalyst: 'Postwar 1919 strikes and anarchist bombs ignited the Red Scare and Palmer Raids arresting six thousand suspects and deporting five hundred.',
    turningPoint: 'The Emergency Quota Act (1921) and National Origins Act (1924) used 1890 census numbers to cut southern/eastern European visas and ban Asians.',
    impact: 'Despite weak ballistics, Italian anarchists Sacco and Vanzetti were executed in August 1927 before hostile Judge Thayer.',
    bridgeToNext: 'Simultaneously, southern Jim Crow terror pushed 1.5 million Black citizens north.',
    keyAgents: ['A. Mitchell Palmer', 'Nicola Sacco', 'Bartolomeo Vanzetti'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt1', stream: 'boom_divide', date: '1915–1929', shortDate: '1915–1929',
    shortTitle: 'Jim Crow & 5m KKK Peak',
    title: 'Jim Crow Laws, Great Migration & Revival of the Ku Klux Klan',
    specTag: 'Part 1.4 • Racial Tension', lessonIndex: 3, stageNum: 5,
    catalyst: 'Rigid southern Jim Crow segregation, poll taxes, and over four hundred racist lynchings forced 1.5 million Black families north in the Great Migration.',
    turningPoint: 'Inspired by 1915’s The Birth of a Nation, the revived Ku Klux Klan swelled to five million members targeting Black people, Jews, Catholics, and migrants.',
    impact: 'Klansmen paraded 30,000 strong in Washington in 1925 before Grand Dragon D.C. Stephenson’s murder conviction collapsed Klan numbers.',
    bridgeToNext: 'Just as intolerance stained the decade, speculative boom shattered in October 1929.',
    keyAgents: ['Great Migration Families', 'NAACP', 'D.C. Stephenson'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L5 (idx 4)
  {
    era: 'kt2', stream: 'bust_new_deal', date: 'Oct 1929–1932', shortDate: '1929–1932',
    shortTitle: 'Black Tuesday & Bank Runs',
    title: 'Wall Street Crash (1929), Bank Failures & 13 Million Jobless',
    specTag: 'Part 2.1 • Economic Crash', lessonIndex: 4, stageNum: 2,
    catalyst: 'Margin buying left investors paying 10% cash and borrowing 90% even as factory overproduction stalled consumer orders.',
    turningPoint: 'Panicked selling peaked on Black Tuesday (29 October 1929) as sixteen million shares were dumped, erasing thirty billion dollars.',
    impact: 'Over five thousand bank failures wiped out nine million uninsured savings accounts and pushed unemployment to thirteen million by 1933.',
    bridgeToNext: 'Jobless families built Hoovervilles while plains drought forged the Dust Bowl.',
    keyAgents: ['Wall Street Brokers', 'Bank Depositors', 'Jobless Workers'],
    vocabIdx: [0, 1, 2, 3, 4],
  },
  {
    era: 'kt2', stream: 'bust_new_deal', date: '1931–Nov 1932', shortDate: '1931–1932',
    shortTitle: 'Dust Bowl, Bonus Army & FDR',
    title: 'Dust Bowl, Hoovervilles, Bonus Army Eviction & 1932 Landslide',
    specTag: 'Part 2.1 • Crisis & 1932', lessonIndex: 4, stageNum: 5,
    catalyst: 'Severe drought and stripped plains grass triggered the Dust Bowl across Oklahoma and Kansas, driving 2.5 million displaced "Okies" west.',
    turningPoint: 'Trusting "rugged individualism", Hoover refused direct dole relief and sent troops with tear gas and fire against twenty thousand Bonus Army veterans in July 1932.',
    impact: 'Franklin D. Roosevelt promised a "New Deal" and crushed Hoover across forty-two states in November 1932.',
    bridgeToNext: 'FDR took office in March 1933 launching an explosive Hundred Days.',
    keyAgents: ['Herbert Hoover', 'Bonus Army', 'Franklin D. Roosevelt'],
    vocabIdx: [5, 6, 7],
  },
  // L6 (idx 5)
  {
    era: 'kt2', stream: 'bust_new_deal', date: 'Mar 1933–1935', shortDate: '1933–1935',
    shortTitle: 'Hundred Days & Agencies',
    title: 'Emergency Banking Act, Fireside Chats & Alphabet Agencies (CCC/AAA/NRA/TVA)',
    specTag: 'Part 2.2 • First New Deal', lessonIndex: 5, stageNum: 1,
    catalyst: 'On 4 March 1933, FDR ordered a four-day bank holiday and passed the Emergency Banking Act so only sound banks reopened.',
    turningPoint: 'Warm radio Fireside Chats drew $1bn back into banks while the CCC hired 3m youths, AAA doubled crop prices, NRA pushed fair codes, and TVA wired seven southern states.',
    impact: 'Federal Alphabet Agencies replaced passive Hoover inaction with direct jobs, valley dams, and conservation camps.',
    bridgeToNext: 'Ongoing joblessness in 1935 drove a bolder Second New Deal.',
    keyAgents: ['Franklin D. Roosevelt', 'Harry Hopkins', 'CCC & TVA Workers'],
    vocabIdx: [0, 1, 2, 3, 4],
  },
  {
    era: 'kt2', stream: 'bust_new_deal', date: '1935–1938', shortDate: '1935–1938',
    shortTitle: 'WPA, Wagner & Social Security',
    title: 'Second New Deal: WPA Jobs, Wagner Act & Social Security Act (1935)',
    specTag: 'Part 2.2 • Second New Deal', lessonIndex: 5, stageNum: 5,
    catalyst: 'Ten million remained unemployed in 1935 while conservative judges struck down early codes.',
    turningPoint: 'The WPA employed eight million builders, teachers, and artists; the Wagner Act protected unions; and Frances Perkins guided the 1935 Social Security Act.',
    impact: 'America created national pensions and unemployment insurance for the first time—even though farmhands and domestic maids stayed excluded.',
    bridgeToNext: 'New Deal limits provoked fierce left, right, and judicial opposition.',
    keyAgents: ['Frances Perkins', 'Robert Wagner', 'Dorothea Lange'],
    vocabIdx: [5, 6, 7],
  },
  // L7 (idx 6)
  {
    era: 'kt2', stream: 'bust_new_deal', date: '1933–1939', shortDate: '1933–1939',
    shortTitle: 'Unions, Minorities & Indians',
    title: 'Workers, Women, African Americans & Indigenous Americans under New Deal',
    specTag: 'Part 2.3 • Effectiveness', lessonIndex: 6, stageNum: 2,
    catalyst: 'The Wagner Act tripled union ranks to nine million and enabled Flint’s 1937 sit-down strike victory against General Motors.',
    turningPoint: 'Mary McLeod Bethune’s "Black Cabinet" won NYA training for a million Black workers while John Collier’s 1934 law halted Indigenous land sell-offs.',
    impact: 'Yet NRA codes paid women less, AAA evictions hit Black sharecroppers, no anti-lynching law passed, and 1937 cuts left ten million jobless.',
    bridgeToNext: 'Frustrated populists, conservative tycoons, and judges challenged FDR fiercely.',
    keyAgents: ['Mary McLeod Bethune', 'John Collier', 'Zitkala-Ša'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt2', stream: 'bust_new_deal', date: '1934–1937', shortDate: '1934–1937',
    shortTitle: 'Long, Coughlin & Court Fight',
    title: 'Huey Long, Father Coughlin, Liberty League & 1937 Supreme Court Clash',
    specTag: 'Part 2.3 • Opposition', lessonIndex: 6, stageNum: 5,
    catalyst: 'Leftists Huey Long (Share Our Wealth) and radio priest Father Coughlin said FDR was too timid, while Republicans and the Liberty League cried socialism.',
    turningPoint: 'Conservative Supreme Court judges struck down eleven laws including the NRA and AAA, provoking FDR’s backfired 1937 plan to add six extra judges.',
    impact: 'Congress blocked court-packing and weakened FDR’s majority, though key judges later upheld Social Security and the Wagner Act.',
    bridgeToNext: 'Through hardship, Americans sought comfort in cinema, radio, and war recovery.',
    keyAgents: ['Huey Long', 'Father Coughlin', 'Supreme Court Justices'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L8 (idx 7)
  {
    era: 'kt2', stream: 'bust_new_deal', date: '1930–1941', shortDate: '1930–1941',
    shortTitle: '1930s Escapism & Swing',
    title: 'Popular Culture: Cinema, Superman Comics, Radio & Swing Music',
    specTag: 'Part 2.4 • 1930s Culture', lessonIndex: 7, stageNum: 2,
    catalyst: 'Searching for cheap comfort, eighty-five million cinema visits weekly spent twenty-five cents watching Snow White and The Wizard of Oz.',
    turningPoint: 'Ten-cent Superman comics debuted in 1938, radios entered 82% of homes, and Benny Goodman toured with Black stars Duke Ellington and Lionel Hampton.',
    impact: 'Affordable escapism and WPA theatre/arts programmes kept American spirits cohesive until world war orders revived factories.',
    bridgeToNext: 'Lend-Lease and Pearl Harbor transformed factories overnight.',
    keyAgents: ['Benny Goodman', 'Orson Welles', 'Superman Creators'],
    vocabIdx: [0, 1],
  },
  {
    era: 'kt2', stream: 'bust_new_deal', date: '1941–1945', shortDate: '1941–1945',
    shortTitle: 'Lend-Lease, Rosie & Double V',
    title: 'WWII Mobilisation, Rosie the Riveter & Black "Double V" Campaign',
    specTag: 'Part 2.4 • WWII Impact', lessonIndex: 7, stageNum: 5,
    catalyst: 'March 1941 Lend-Lease ($50bn Allied aid) and Pearl Harbor converted Detroit and US shipyards into 24-hour war production.',
    turningPoint: 'Seventeen million new jobs cut unemployment to 1.2%, six million women joined industry, and A. Philip Randolph forced FDR’s 1941 Executive Order 8802.',
    impact: 'Yet women earned 60% of male pay before 1945 layoffs, while segregated troops, Tuskegee Airmen, and 1943 Detroit riots forged the Double V campaign.',
    bridgeToNext: 'Wartime savings launched an affluent, anxious post-war superpower.',
    keyAgents: ['Rosie the Riveter', 'A. Philip Randolph', 'Tuskegee Airmen'],
    vocabIdx: [2, 3, 4, 5, 6, 7],
  },
  // L9 (idx 8)
  {
    era: 'kt3', stream: 'affluence_rights', date: '1945–1960', shortDate: '1945–1960',
    shortTitle: 'Levittown & Rock ’n’ Roll',
    title: 'Post-War Boom, Suburbs (Levittown), ‘American Dream’ & Teenage Culture',
    specTag: 'Part 3.1 • 1950s Boom', lessonIndex: 8, stageNum: 2,
    catalyst: 'Over $140bn in wartime savings and 1944 GI Bill mortgages doubled family incomes and put televisions into nearly 90% of homes by 1960.',
    turningPoint: 'William Levitt mass-built 17,400 Levittown homes embodying the white suburban American Dream as teenagers spent $10bn yearly on rock ’n’ roll.',
    impact: 'Yet one in four Americans remained poor while whites-only Levittown covenants shut African American veterans out of suburban wealth.',
    bridgeToNext: 'Beneath shiny suburbs ran fierce Cold War anti-Communist paranoia.',
    keyAgents: ['William Levitt', 'Little Richard', 'Elvis Presley'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt3', stream: 'affluence_rights', date: '1947–1954', shortDate: '1947–1954',
    shortTitle: 'HUAC, Rosenbergs & McCarthy',
    title: 'Second Red Scare, HUAC, Alger Hiss, Rosenbergs & Joseph McCarthy',
    specTag: 'Part 3.1 • McCarthyism', lessonIndex: 8, stageNum: 5,
    catalyst: '1949 Soviet atomic tests, Mao’s Chinese victory, and the 1950–53 spy trials of Alger Hiss and Julius and Ethel Rosenberg panicked Washington.',
    turningPoint: 'HUAC jailed the Hollywood Ten and Senator Joseph McCarthy ruined thousands of careers with unproven lists until live 1954 TV hearings exposed his bullying.',
    impact: 'Censured by the Senate in December 1954, McCarthy faded rapidly—yet Cold War suspicion lingered over reform movements.',
    bridgeToNext: 'Simultaneously, Black Americans launched an unstoppable assault on southern Jim Crow.',
    keyAgents: ['Joseph McCarthy', 'Margaret Chase Smith', 'Edward R. Murrow'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L10 (idx 9)
  {
    era: 'kt3', stream: 'affluence_rights', date: '1954–1957', shortDate: '1954–1957',
    shortTitle: 'Brown, Till, Parks & Little Rock',
    title: 'Brown v. Board (1954), Emmett Till (1955), Montgomery & Little Rock',
    specTag: 'Part 3.2 • Early Civil Rights', lessonIndex: 9, stageNum: 2,
    catalyst: 'Thurgood Marshall won Brown v. Board (1954) outlawing segregated schools legally before Emmett Till’s brutal 1955 lynching and trial acquittal shook America.',
    turningPoint: 'Rosa Parks’s 1955 arrest sparked the 381-day Montgomery Bus Boycott led by Jo Ann Robinson and Martin Luther King Jr., while Eisenhower sent troops to Little Rock in 1957.',
    impact: 'Proved disciplined grassroots non-violence could defeat local segregation and force reluctant presidents to uphold federal court orders.',
    bridgeToNext: 'Student youth movements soon expanded confrontation nationwide.',
    keyAgents: ['Rosa Parks', 'Martin Luther King Jr.', 'Little Rock Nine'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt3', stream: 'affluence_rights', date: '1960–1965', shortDate: '1960–1965',
    shortTitle: 'Sit-Ins, March & 1964–65 Laws',
    title: 'Sit-Ins, Freedom Rides, 1963 March on Washington & 1964–1965 Federal Acts',
    specTag: 'Part 3.2 • Legal Breakthroughs', lessonIndex: 9, stageNum: 5,
    catalyst: 'Seventy thousand students staged 1960 lunch-counter Sit-Ins and 1961 CORE Freedom Rides braved Klan firebombs in Anniston before Birmingham’s 1963 police dogs horrified TV viewers.',
    turningPoint: 'Quarter of a million marched on Washington ("I Have a Dream"), driving LBJ to pass the 1964 Civil Rights Act before 1965 Selma Bloody Sunday won the Voting Rights Act.',
    impact: 'Legal Jim Crow collapsed across the South and Black voting surged—yet northern slums and poverty remained untouched.',
    bridgeToNext: 'Northern anger sparked Malcolm X, urban riots, and Black Power.',
    keyAgents: ['Martin Luther King Jr.', 'Fannie Lou Hamer', 'Lyndon B. Johnson'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L11 (idx 10)
  {
    era: 'kt3', stream: 'affluence_rights', date: '1964–1967', shortDate: '1964–1967',
    shortTitle: 'Malcolm X & Urban Riots',
    title: 'Malcolm X, Nation of Islam, Watts (1965), Detroit (1967) & Kerner Report',
    specTag: 'Part 3.3 • Militancy & Riots', lessonIndex: 10, stageNum: 2,
    catalyst: 'Malcolm X and the Nation of Islam rejected non-violence as defenceless before rivals assassinated him in February 1965.',
    turningPoint: 'Police tension in poverty-stricken northern ghettos sparked 150+ riots across Watts (1965, 34 dead) and Detroit (1967, 43 dead).',
    impact: 'The 1968 Kerner Report blamed systemic white racism and warned of "two societies, separate and unequal"—even as white voters hardened.',
    bridgeToNext: 'Younger activists fused cultural pride with Black self-determination.',
    keyAgents: ['Malcolm X', 'Watts Residents', 'Otto Kerner'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt3', stream: 'affluence_rights', date: '1966–1970', shortDate: '1966–1970',
    shortTitle: 'Black Power, Panthers & 1968',
    title: 'Stokely Carmichael, Black Panthers & 1968 Mexico Olympics Salute',
    specTag: 'Part 3.3 • Black Power', lessonIndex: 10, stageNum: 5,
    catalyst: 'In June 1966, SNCC chair Stokely Carmichael rallied crowds behind "Black Power" and "Black is Beautiful" pride.',
    turningPoint: 'Huey Newton and Bobby Seale’s Black Panthers patrolled Oakland police while serving 20,000 free children’s breakfasts before FBI COINTELPRO raids decimated leadership.',
    impact: 'After King’s April 1968 murder brought the Fair Housing Act, Tommie Smith and John Carlos’s raised fists at the 1968 Mexico Olympics beamed Black Power globally.',
    bridgeToNext: 'Parallel liberal welfare drives and women’s liberation reshaped society through 1973.',
    keyAgents: ['Stokely Carmichael', 'Huey Newton', 'Tommie Smith & John Carlos'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L12 (idx 11)
  {
    era: 'kt3', stream: 'welfare_feminism', date: '1961–1968', shortDate: '1961–1968',
    shortTitle: 'New Frontier & Great Society',
    title: 'JFK’s New Frontier & LBJ’s Great Society (Medicare, Medicaid, War on Poverty)',
    specTag: 'Part 3.4 • Welfare Expansion', lessonIndex: 11, stageNum: 2,
    catalyst: 'JFK raised minimum wages and founded the Peace Corps under his New Frontier before conservatives stalled healthcare bills until 1963.',
    turningPoint: 'LBJ’s 1964 landslide unlocked the Great Society: Job Corps, Head Start, $1bn school aid, 1965 Medicare (elderly healthcare), and Medicaid (low-income healthcare).',
    impact: 'Overall US poverty nearly halved from 22% to 12% by 1973, even after overseas military bills squeezed War on Poverty budgets after 1966.',
    bridgeToNext: 'Meanwhile, millions of women organised to dismantle gender barriers.',
    keyAgents: ['John F. Kennedy', 'Lyndon B. Johnson', 'Head Start Families'],
    vocabIdx: [0, 1, 2, 3, 4],
  },
  {
    era: 'kt3', stream: 'welfare_feminism', date: '1963–1973', shortDate: '1963–1973',
    shortTitle: 'Feminism, ERA & Roe v. Wade',
    title: 'Betty Friedan, Equal Pay Act, NOW, Title IX, ERA & Roe v. Wade (1973)',
    specTag: 'Part 3.4 • Women’s Movement', lessonIndex: 11, stageNum: 5,
    catalyst: 'In 1963, JFK signed the Equal Pay Act while Betty Friedan’s "The Feminine Mystique" challenged suburban domestic conformity.',
    turningPoint: 'Friedan co-founded NOW in 1966, 50,000 marched down Fifth Avenue in 1970, Title IX opened universities in 1972, and Roe v. Wade (1973) legalised early abortion.',
    impact: 'Though Phyllis Schlafly’s STOP ERA stalled constitutional ratification three states short, women transformed legal, career, and educational rights by 1973.',
    bridgeToNext: 'End of AQA Option 1A/D period (1920–1973): profound progress achieved alongside ongoing debates over economic and social equality.',
    keyAgents: ['Betty Friedan', 'Pauli Murray', 'Phyllis Schlafly'],
    vocabIdx: [5, 6, 7],
  },
];

function buildTimelineSidecar() {
  const milestones = MILESTONE_SPECS.map((m, idx) => {
    const lesson = unitData.lessons[m.lessonIndex];
    const blk = lesson.narrative_blocks[m.stageNum - 1];
    const st = lesson.workbook_stages[m.stageNum - 1];
    const eraMap = ERA_MAP_PATHS[m.era];
    return {
      id: `${UNIT_ID}_ms_${String(idx + 1).padStart(2, '0')}`,
      num: idx + 1,
      order: idx + 1,
      era: m.era,
      stream: m.stream,
      date: m.date,
      shortDate: m.shortDate,
      shortTitle: m.shortTitle,
      title: m.title,
      specTag: m.specTag,
      lessonId: lesson.id,
      lessonIndex: m.lessonIndex,
      stageNum: m.stageNum,
      imageUrl: blk.image || lesson.banner_image,
      image: blk.image || lesson.banner_image,
      caption: blk.caption || lesson.banner.caption,
      mapUrl: eraMap.mapUrl,
      mapCaption: eraMap.mapCaption,
      catalyst: m.catalyst,
      turningPoint: m.turningPoint,
      impact: m.impact,
      bridgeToNext: m.bridgeToNext,
      keyAgents: m.keyAgents,
      keyTerms: (m.vocabIdx || []).map((vi) => lesson.vocab[vi]).filter(Boolean).map((v) => ({ term: v.term, definition: v.definition })),
      vocabTerms: (m.vocabIdx || []).map((vi) => lesson.vocab[vi]).filter(Boolean),
      stageQuestion: st.question,
    };
  });

  return {
    unitId: UNIT_ID,
    schemaVersion: 'v1-curated-living-timeline',
    courseTitle: 'America, 1920–1973: Opportunity and inequality',
    eyebrow: 'AQA GCSE (9–1) Paper 1 Sec A (8145/1A/D) • Interactive Chronological Spine',
    beatLabels: {
      catalyst: '1. Trigger / Cause',
      turningPoint: '2. Key Action / Turning Point',
      impact: '3. Consequence & Significance (Q5/Q6)',
      bridgeBadge: '🔗 Chronological Bridge',
    },
    streamFilters: [
      { id: 'boom_divide', label: '1920s Boom, Culture & Division (1920–29)' },
      { id: 'bust_new_deal', label: 'Depression, New Deal & WWII (1929–45)' },
      { id: 'affluence_rights', label: 'Affluence, Civil Rights & Black Power (1945–70)' },
      { id: 'welfare_feminism', label: 'Great Society & Feminism (1960–73)' },
    ],
    eras: [
      {
        id: 'kt1',
        code: 'Part 1',
        badge: 'PART 1 (KT1)',
        pillLabel: 'Part 1: The ‘Boom’ (1920–29)',
        title: 'Part 1: American People and the ‘Boom’, 1920–1929',
        color: '#b45309',
        accent: '#d97706',
        softBg: '#fffbeb',
        softBorder: '#fde68a',
      },
      {
        id: 'kt2',
        code: 'Part 2',
        badge: 'PART 2 (KT2)',
        pillLabel: 'Part 2: Bust & New Deal (1929–45)',
        title: 'Part 2: Bust — Depression and New Deal, 1929–1945',
        color: '#047857',
        accent: '#059669',
        softBg: '#ecfdf5',
        softBorder: '#a7f3d0',
      },
      {
        id: 'kt3',
        code: 'Part 3',
        badge: 'PART 3 (KT3)',
        pillLabel: 'Part 3: Post-War America (1945–73)',
        title: 'Part 3: Post-War America, 1945–1973',
        color: '#0369a1',
        accent: '#0284c7',
        softBg: '#f0f9ff',
        softBorder: '#bae6fd',
      },
    ],
    milestones,
  };
}

// ============================================================================
// 2. SPOTLIGHT STAGE ANSWERS (`stage_answers/aqa_america_opportunity.json`)
// ============================================================================
const VARIED_STEM_SETS = [
  [
    { badge: 'CAUSAL DRIVER', stem: 'Driven by ____________, American leaders acted to' },
    { badge: 'KEY MECHANISM', stem: 'Through ____________ and ____________, federal policy' },
    { badge: 'DIRECT IMPACT', stem: 'Consequently, ____________ reshaped everyday life by' },
  ],
  [
    { badge: 'TRIGGER', stem: 'Triggered by ____________, ordinary citizens confronted' },
    { badge: 'DECISIVE ACTION', stem: 'By deploying ____________ alongside ____________, campaigners secured' },
    { badge: 'LONG-TERM LEGACY', stem: 'Over time, ____________ transformed the United States by' },
  ],
  [
    { badge: 'CORE FEATURE', stem: 'A defining feature of ____________ was ____________, which' },
    { badge: 'CONTRAST', stem: 'While urban elites enjoyed ____________, marginalised groups faced' },
    { badge: 'HUMAN CONSEQUENCE', stem: 'For working families, ____________ meant that' },
  ],
  [
    { badge: 'STRATEGIC DILEMMA', stem: 'Faced with ____________, ____________ chose to' },
    { badge: 'COMBINED FACTORS', stem: 'Combining ____________ with ____________ enabled' },
    { badge: 'OVERALL VERDICT', stem: 'Ultimately, ____________ mattered most when explaining' },
  ],
];

function buildStageAnswersSidecar() {
  const lessonsMap = {};
  unitData.lessons.forEach((lesson, lIdx) => {
    const stageEntries = lesson.narrative_blocks.map((block, sIdx) => {
      const stageNum = sIdx + 1;
      const wb = lesson.workbook_stages[sIdx];
      const rawProse = block.text || block.content || '';
      const plainProse = stripParens(stripProseRefs(rawProse));
      const sentences = plainProse
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.replace(/[.!?]+$/, '').trim())
        .filter(Boolean);

      const boldTerms = extractBoldTermsFromHtml(rawProse);
      const descParts = String(wb.desc || '')
        .split('•')
        .map((x) => stripParens(x).trim())
        .filter(Boolean);

      const cueTerms = [];
      for (const cand of [...boldTerms, ...descParts]) {
        const cleanCand = cand.replace(/["'“”‘’]/g, '').trim();
        const words = cleanCand.split(/\s+/).filter(Boolean);
        const cleanHint = words.length > 4 ? words.slice(0, 4).join(' ') : cleanCand;
        if (cleanHint && !cueTerms.some((c) => c.toLowerCase() === cleanHint.toLowerCase())) {
          cueTerms.push(cleanHint);
        }
      }
      while (cueTerms.length < 4) cueTerms.push(`Key point ${cueTerms.length + 1}`);

      const passage = [];
      const cueSources = [
        stripParens(wb.trigger || '').replace(/\.$/, ''),
        sentences[0] || '',
        sentences[1] || sentences[0] || '',
        stripParens(wb.connective || sentences[sentences.length - 1] || '').replace(/\.$/, ''),
      ];
      for (let i = 0; i < 4; i++) {
        const hint = capWords(cueTerms[i], 5);
        const cue = capWords(stripParens(cueSources[i] || '').replace(/^\[\d+\.\d+\]\s*/, ''), 18);
        passage.push({ hint, bullet: `${hint} → ${cue}` });
      }

      const nextWb = lesson.workbook_stages[sIdx + 1];
      const prevWb = sIdx > 0 ? lesson.workbook_stages[sIdx - 1] : null;
      const context = [];
      if (nextWb) {
        context.push({
          hint: `Leads to Stage ${stageNum + 1}`,
          bullet: `${stripParens(nextWb.title)} → ${stripParens(nextWb.question)}`,
        });
      } else if (prevWb) {
        context.push({
          hint: `Builds from Stage ${stageNum - 1}`,
          bullet: `${stripParens(prevWb.title)} → ${stripParens(prevWb.connective || '')}`,
        });
      }
      context.push({
        hint: `AQA Paper 1A ${lesson.prefix}`,
        bullet: `Anchor specific names and dates from ${stripParens(wb.date)} for full AO1 and AO2 marks`,
      });

      const stems = VARIED_STEM_SETS[(lIdx + sIdx) % VARIED_STEM_SETS.length].map((st) => ({
        badge: stripParens(st.badge),
        stem: stripParens(st.stem),
      }));

      return {
        stage: stageNum,
        passage,
        context,
        stems,
        watch_out: stripParens(
          `Stay inside ${wb.date} and tie ${cueTerms[0]} directly to the question with precise American facts`,
        ),
        prose_hash: computeHash(rawProse),
        prose_fp: quickFingerprint(rawProse),
        question_hash: computeHash(wb.question || wb.questionHeading || ''),
      };
    });

    lessonsMap[lesson.id] = stageEntries;
  });

  return {
    unit_id: UNIT_ID,
    lessons: lessonsMap,
  };
}

// ============================================================================
// 3. 5-RING MIND MAP (`mindmaps/aqa_america_opportunity.json`, `v9-5ring-twigs`)
// ============================================================================
function buildMindmapSidecar() {
  const ktMeta = {
    1: { side: 'right', color: '#b45309', label: 'Part 1: People & the ‘Boom’', dateChip: '1920–1929', search: 'boom' },
    2: { side: 'right', color: '#059669', label: 'Part 2: Depression & New Deal', dateChip: '1929–1945', search: 'New Deal' },
    3: { side: 'left', color: '#0284c7', label: 'Part 3: Post-War America', dateChip: '1945–1973', search: 'Civil Rights' },
  };

  const ktChildren = specData.sections.map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const meta = ktMeta[ktNum];
    const secTitleClean = cleanSpecText(sec.title);
    const fullKtSpecDump = sec.topics
      .map((top) => `${cleanSpecText(top.title)}: ${top.points.map(cleanSpecText).join('; ')}`)
      .join(' | ')
      .replace(/\(incl\.\s*/gi, '')
      .replace(/[()]/g, '');

    const subChildren = sec.topics.map((top, tIdx) => {
      const lessonIdx = (ktNum - 1) * 4 + tIdx;
      const lesson = unitData.lessons[lessonIdx];
      const code = `${ktNum}.${tIdx + 1}`;
      const cleanTopTitle = cleanSpecText(top.title);
      const shortSubTitle = trunc(`${code} ${cleanTopTitle}`, 38);
      const q2Chain = lesson.workbook_stages
        .slice(0, 3)
        .map((s) => trunc(s.title, 24))
        .join(' → ');

      const groups = [
        {
          idSuffix: 's1',
          stages: [0, 1],
          label: trunc(`${lesson.workbook_stages[0].title} & ${lesson.workbook_stages[1].title}`, 40),
        },
        {
          idSuffix: 's2',
          stages: [2, 3, 4],
          label: trunc(`${lesson.workbook_stages[2].title} to ${lesson.workbook_stages[4].title}`, 40),
        },
      ];

      const ring3Nodes = groups.map((g) => {
        const ring4Nodes = g.stages.map((stIdx, cIdx) => {
          const st = lesson.workbook_stages[stIdx];
          const blk = lesson.narrative_blocks[stIdx];
          const bolds = extractBoldTermsFromHtml(blk.text);
          const descItems = String(st.desc || '')
            .split('•')
            .map((x) => stripParens(x).trim())
            .filter(Boolean);
          const tagPool = ['Describe', 'Impact', 'Interp', 'Compare'];
          const r4Label =
            cIdx === 0
              ? trunc(`${descItems[0] || st.title} → ${descItems[1] || 'Impact'}`, 46)
              : trunc(st.title, 46);

          const twig1 = trunc(`${descItems[0] || bolds[0] || st.date}: ${stripParens(st.trigger).split(',')[0]}`, 44);
          const twig2 = trunc(`${descItems[1] || bolds[1] || 'Outcome'}: ${stripParens(st.connective).split(',')[0]}`, 44);

          return {
            id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}`,
            tier: 4,
            tag: tagPool[(stIdx + tIdx) % tagPool.length],
            label: r4Label,
            lessonIndex: lessonIdx,
            stageIndex: stIdx,
            searchTerm: bolds[0] || descItems[0] || st.title,
            gloss: `${stripParens(st.trigger)} ${stripParens(st.connective)}`,
            children: [
              {
                id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}_t1`,
                tier: 5,
                label: twig1,
                lessonIndex: lessonIdx,
                stageIndex: stIdx,
                searchTerm: bolds[0] || st.title,
                gloss: twig1,
              },
              {
                id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}_t2`,
                tier: 5,
                label: twig2,
                lessonIndex: lessonIdx,
                stageIndex: stIdx,
                searchTerm: bolds[1] || bolds[0] || st.title,
                gloss: twig2,
              },
            ],
          };
        });

        return {
          id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}`,
          tier: 3,
          label: g.label,
          dateChip: lesson.workbook_stages[g.stages[0]].date,
          lessonIndex: lessonIdx,
          stageIndex: g.stages[0],
          searchTerm: lesson.vocab[0].term,
          gloss: g.stages.map((si) => lesson.narrative_blocks[si].level_4).join(' '),
          children: ring4Nodes,
        };
      });

      return {
        id: `kt${ktNum}_${tIdx + 1}`,
        code,
        tier: 2,
        label: shortSubTitle,
        dateChip: lesson.visual_story_sheet.datesBadge,
        lessonIndex: lessonIdx,
        stageIndex: 0,
        searchTerm: lesson.vocab[0].term,
        q2Chain,
        gloss: `${cleanTopTitle}: ${top.points.map(cleanSpecText).join('; ').replace(/\(incl\.\s*/gi, '').replace(/[()]/g, '')}`,
        children: ring3Nodes,
      };
    });

    return {
      id: `kt${ktNum}`,
      keyTopicNumber: ktNum,
      tier: 1,
      side: meta.side,
      color: meta.color,
      label: meta.label,
      dateChip: meta.dateChip,
      lessonIndex: (ktNum - 1) * 4,
      stageIndex: 0,
      searchTerm: meta.search,
      gloss: `${secTitleClean} — ${fullKtSpecDump}`,
      children: subChildren,
    };
  });

  return {
    unitId: UNIT_ID,
    schemaVersion: 'v9-5ring-twigs',
    optionCode: '8145/1A/D',
    paperType: 'AQA Paper 1A',
    paperLabel: 'AQA Paper 1 · Section A (Period Study)',
    courseTitle: 'America, 1920–1973: Opportunity and inequality',
    examDateBoundary: '1920–1973',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/1A/D). Independent educational resource — not endorsed by AQA.',
    contextBoundaryNote:
      'Covers domestic Opportunity and Inequality across 1920–1973 only (1920s Boom, Great Depression & New Deal, Post-War Affluence, McCarthyism, Civil Rights, Black Power, Great Society, and Second-Wave Feminism). Overseas combat tactics and post-1973 political scandals lie outside Option 1A/D.',
    root: {
      id: 'root',
      tier: 0,
      label: 'America, 1920–1973 (AQA)',
      subLabel: 'AQA 8145/1A/D',
      dateChip: '1920–1973',
      gloss:
        'Fifty-three transformative domestic years from Henry Ford’s Model T boom, Jazz Age flappers, Prohibition, and 1920s intolerance through the 1929 Wall Street Crash, New Deal, WWII mobilisation, Levittown and McCarthyism, Civil Rights and Black Power, to the Great Society and Roe v. Wade (1973).',
      children: ktChildren,
    },
  };
}

// ============================================================================
// 4. SPECIFICATION TREE (`spec_trees/aqa_america_opportunity.json`)
// ============================================================================
function buildSpecTreeSidecar() {
  const rescueTop10 = [
    {
      year: '1920–1929',
      event: 'Mass Production, Consumer Boom, Tariffs & Inequality',
      significance:
        'Henry Ford cut the Model T to $295 alongside hire purchase, electricity, and Republican tariffs/tax cuts—yet farm overproduction and coal/textile slumps left 42% near poverty.',
    },
    {
      year: '1920–1929',
      event: 'Roaring Twenties Culture, Flappers & Rural Contrast',
      significance:
        'Jazz, 1927 talkies, radio, and sport soared while 10.6m women worked and urban flappers pushed freedoms—yet 85% of rural farms lacked electricity and Black women faced Jim Crow.',
    },
    {
      year: '1920–1933',
      event: 'Prohibition, Speakeasies, Al Capone & 21st Amendment',
      significance:
        '18th Amendment and Volstead Act sparked 32,000 NYC speakeasies, bribery of 1 in 12 agents, Capone’s $60m gang, and 1929 Valentine’s Massacre until Depression forced 1933 repeal.',
    },
    {
      year: '1919–1929',
      event: 'Red Scare, Quota Acts, Sacco & Vanzetti, Jim Crow & KKK',
      significance:
        'Palmer Raids, 1921/1924 Quota Acts, and Sacco & Vanzetti’s 1927 execution choked entry while southern Jim Crow, 400+ lynchings, Great Migration, and 5m KKK divided the nation.',
    },
    {
      year: '1929–1932',
      event: 'Wall Street Crash, Dust Bowl, Bonus Army & 1932 Election',
      significance:
        'Margin speculation crashed on Black Tuesday (29 Oct 1929), closing 5,000 banks and making 13m jobless; Dust Bowl, Hoovervilles, and Bonus Army eviction gave FDR 42 states in 1932.',
    },
    {
      year: '1933–1938',
      event: 'FDR’s Hundred Days, Alphabet Agencies & Second New Deal',
      significance:
        'Emergency Banking Act and Fireside Chats rebuilt trust alongside CCC, AAA, NRA, and TVA; 1935’s Second New Deal added 8m WPA jobs, Wagner Act union rights, and Social Security.',
    },
    {
      year: '1933–1945',
      event: 'New Deal Limits, Critics, 1930s Escapism & WWII Recovery',
      significance:
        'Huey Long, Father Coughlin, Liberty League, and Supreme Court challenged FDR while minorities met limits; 1930s cinema/swing eased gloom until Lend-Lease and WWII created 17m jobs and Double V demands.',
    },
    {
      year: '1945–1960',
      event: 'Post-War Boom, Levittown, Teenage Culture & McCarthyism',
      significance:
        'GI Bill mortgages and $140bn savings built 17,400 Levittown homes (whites-only covenants) and $10bn teen rock ’n’ roll, while HUAC, Hiss, Rosenbergs, and Joseph McCarthy drove the Second Red Scare.',
    },
    {
      year: '1954–1968',
      event: 'Civil Rights Laws (1954–65) vs Malcolm X, Riots & Black Power',
      significance:
        'Brown v. Board, Emmett Till, Rosa Parks’s boycott, Little Rock, Sit-Ins, Freedom Rides, 1963 March, and Selma won the 1964–65 Acts—yet northern slums erupted in Watts/Detroit, inspiring Malcolm X, Panthers, and 1968 Olympics.',
    },
    {
      year: '1960–1973',
      event: 'New Frontier, Great Society & Second-Wave Feminism',
      significance:
        'LBJ’s War on Poverty, Medicare, Medicaid, and Head Start halved poverty (22%→12%); Betty Friedan, Equal Pay Act, NOW, Title IX, and Roe v. Wade (1973) reshaped women’s equality despite STOP ERA.',
    },
  ];

  const fences = {
    1: {
      fence: '1920–1929 (Prohibition to 1933)',
      warn: 'Part 1 covers 1920s Boom, Flappers/Women, Prohibition (including 1933 21st Amendment repeal context), Immigration Quotas, Sacco & Vanzetti, Jim Crow, and the 1920s KKK.',
    },
    2: {
      fence: '1929–1945',
      warn: 'Part 2 spans the 1929 Wall Street Crash, Hoover, New Deal (1933–39), 1930s Popular Culture, and Second World War domestic economic recovery, women, and Double V through 1945.',
    },
    3: {
      fence: '1945–1973',
      warn: 'Part 3 stops cleanly in 1973 with Roe v. Wade and the ERA debate. Strictly EXCLUDE overseas Vietnam War battle tactics and post-1973 political scandals.',
    },
  };

  const keyTopics = specData.sections.map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const f = fences[ktNum];
    const secTitleClean = cleanSpecText(sec.title);
    const subTopics = sec.topics.map((top, tIdx) => {
      const lessonIdx = (ktNum - 1) * 4 + tIdx;
      const lesson = unitData.lessons[lessonIdx];
      const code = `${ktNum}.${tIdx + 1}`;
      const cleanTopTitle = cleanSpecText(top.title);
      const cleanPoints = top.points.map(cleanSpecText);
      const anchors = [
        {
          id: `kt${ktNum}_${tIdx + 1}_a1`,
          title: `${lesson.workbook_stages[0].title} & ${lesson.workbook_stages[1].title}`,
          dateTag: lesson.workbook_stages[0].date,
          lessonIndex: lessonIdx,
          recallPrompt: lesson.workbook_stages[0].question,
          facts: [
            lesson.narrative_blocks[0].level_4,
            lesson.narrative_blocks[1].level_4,
            `Specification focus: ${cleanPoints.slice(0, Math.ceil(cleanPoints.length / 2)).join('; ').replace(/[()]/g, '')}.`,
          ],
          examLens: {
            lensType: 'AQA Paper 1 Sec A (8145/1A/D)',
            points: [
              { label: 'Q1–Q3 Interpretations (4+4+8m)', text: `Compare content (Q1), author provenance (Q2), and contextual accuracy (Q3) on ${lesson.workbook_stages[0].title.toLowerCase()}.` },
              { label: 'Q4 Describe Two (4m)', text: `Give two distinct, factually precise points on ${lesson.workbook_stages[0].title.toLowerCase()}.` },
              { label: 'Q6 Two Bullets (12m)', text: 'Analyse both printed bullets in depth, explain causal links, and reach a decisive verdict (0 SPaG).' },
            ],
          },
          questionSearchTerm: lesson.vocab[0].term.toLowerCase(),
        },
        {
          id: `kt${ktNum}_${tIdx + 1}_a2`,
          title: `${lesson.workbook_stages[2].title}, ${lesson.workbook_stages[3].title} & ${lesson.workbook_stages[4].title}`,
          dateTag: ktNum === 3 && tIdx === 3 ? (lesson.workbook_stages[4]?.date || '1963–1973') : lesson.workbook_stages[3].date,
          lessonIndex: lessonIdx,
          recallPrompt: lesson.workbook_stages[3].question,
          facts: [
            lesson.narrative_blocks[2].level_4,
            lesson.narrative_blocks[3].level_4,
            `${lesson.narrative_blocks[4].level_4} (${cleanPoints.slice(Math.ceil(cleanPoints.length / 2)).join('; ').replace(/[()]/g, '')}).`,
          ],
          examLens: {
            lensType: 'AQA Paper 1 Sec A (8145/1A/D)',
            points: [
              { label: 'Q5 In What Ways (8m)', text: `Trace contrasting impacts across race, class, region, or gender during ${lesson.workbook_stages[4].date}.` },
              { label: 'Strict Period Fence', text: f.warn },
            ],
          },
          questionSearchTerm: lesson.vocab[Math.min(4, lesson.vocab.length - 1)].term.toLowerCase(),
        },
      ];

      return {
        id: `kt${ktNum}_${tIdx + 1}`,
        code,
        title: cleanTopTitle,
        dateFence: lesson.visual_story_sheet.datesBadge,
        outsideFenceTrap: f.warn,
        lessonIndex: lessonIdx,
        anchors,
      };
    });

    return {
      id: `kt${ktNum}`,
      number: ktNum,
      title: secTitleClean,
      dateFence: f.fence,
      outsideFenceWarning: f.warn,
      subTopics,
    };
  });

  return {
    unitId: UNIT_ID,
    optionCode: '8145/1A/D',
    paperLabel: 'AQA Paper 1 · Section A (Period Study)',
    courseTitle: 'America, 1920–1973: Opportunity and inequality',
    examDateBoundary: '1920–1973',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/1A/D). Independent educational resource — not endorsed by AQA.',
    nonExaminedContextNote:
      'Focuses strictly on domestic Opportunity and Inequality in America (1920–1973). Exclude overseas Vietnam War battle tactics and post-1973 political scandals.',
    rescueTop10,
    keyTopics,
  };
}

// ============================================================================
// 5. GLOSSARY & TEACHER GUIDANCE SIDECARS
// ============================================================================
const PRONUNCIATION_MAP = {
  'laissez-faire': 'less-ay-FAIR',
  'consumerism': 'kun-SYOO-muh-riz-um',
  'prohibition': 'proh-ih-BISH-un',
  'speakeasies': 'SPEEK-ee-zeez',
  'volstead act': 'VOL-sted akt',
  'bootleggers': 'BOOT-leg-erz',
  'sacco and vanzetti': 'SAK-oh and van-ZET-ee',
  'ku klux klan': 'koo kluks KLAN',
  'hoovervilles': 'HOO-ver-vilz',
  'speculation': 'spek-yoo-LAY-shun',
  'rugged individualism': 'RUG-id in-dih-VID-yoo-uh-liz-um',
  'fireside chats': 'FY-er-syd chats',
  'wagner act': 'VAG-ner akt',
  'social security act': 'SOH-shul sih-KYOOR-ih-tee akt',
  'indigenous americans': 'in-DIJ-ih-nus uh-MER-ih-kunz',
  'share our wealth': 'shair ow-er welth',
  'father coughlin': 'FAH-ther KOG-lin',
  'escapism': 'ih-SKAY-piz-um',
  'lend-lease': 'lend-LEES',
  'tuskegee airmen': 'tus-KEE-gee AIR-mun',
  'levittown': 'LEV-it-town',
  'mccarthyism': 'muh-KAR-thee-iz-um',
  'huac': 'HYOO-ak',
  'alger hiss': 'AL-jer HISS',
  'brown v. board of education': 'brown ver-sus bord uv ed-yoo-KAY-shun',
  'emmett till': 'EM-it TIL',
  'sit-ins': 'SIT-inz',
  'nation of islam': 'NAY-shun uv IZ-lahm',
  'stokely carmichael': 'STOHK-lee KAR-my-kul',
  'kerner report': 'KER-ner rih-PORT',
  'medicare': 'MED-ih-kair',
  'medicaid': 'MED-ih-kayd',
  'betty friedan': 'BET-ee free-DAN',
  'roe v. wade': 'roh ver-sus wayd',
};

function buildGlossarySidecar() {
  const seen = new Set();
  const out = [];
  for (const lesson of unitData.lessons) {
    for (const v of lesson.vocab) {
      const key = v.term.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        term: v.term,
        pronunciation: PRONUNCIATION_MAP[key] || v.term,
        definition: v.definition,
      });
    }
  }
  return out;
}

function buildTeacherGuidanceSidecar() {
  const lessonsObj = {};
  unitData.lessons.forEach((l, idx) => {
    const solemnNote =
      idx === 3 || idx === 4 || idx === 9 || idx === 10
        ? 'Handle racist violence, mob lynching, KKK terror, Emmett Till’s murder, Depression family destitution, and 1960s police/riot clashes with calm historical dignity—foregrounding minority and working-class human agency without sensationalism.'
        : null;
    lessonsObj[l.id] = {
      curriculum_link: l.teacher_notes.curriculum_link,
      hinge_question: l.enquiry,
      hinge_guidance: l.narrative_blocks[4].level_4,
      misconceptions: [
      ...(l.teacher_notes.misconceptions || []),
      ...(idx < 4 ? [{ misconception: 'Judging Interpretations A & B as more convincing simply because an author includes more facts or was an eyewitness.', correction: 'AO4 Q3 tests historical accuracy against YOUR contextual knowledge (zero marks for eyewitness praise or Q1 provenance); omitting own knowledge caps at 4/8.' }] : []),
      ...(idx === 3 || idx === 8 ? [{ misconception: 'Conflating the First Red Scare (1919–20 Palmer Raids, Sacco & Vanzetti) with the Second Red Scare (1950s HUAC, McCarthyism).', correction: 'Separate 1919–20 post-WWI immigration raids cleanly from 1947–54 Cold War loyalty checks and McCarthy’s Senate hearings.' }] : []),
      ...(idx === 4 || idx === 5 ? [{ misconception: 'Blurring President Hoover’s laissez-faire "rugged individualism" and late RFC loans with FDR’s direct federal New Deal relief.', correction: 'Contrast Hoover’s fear of federal dependency against FDR’s 1933 Emergency Banking Act, Alphabet Agencies, and Social Security.' }] : []),
      ...(idx >= 9 && idx <= 10 ? [{ misconception: 'Jumping straight from Montgomery 1955 to the 1964 Civil Rights Act while skipping Little Rock (1957), Sit-Ins (1960), Freedom Rides (1961), and Birmingham (1963).', correction: 'Teach the full 1954–65 escalation chain (including Diane Nash’s SNCC/Freedom Rides campaign).' }] : []),
      ...(idx >= 4 ? [{ misconception: 'Explaining background causes instead of EFFECTS on Q5 (8m), or ignoring one printed bullet point on Q6 (12m).', correction: 'Q5 earns zero marks for causes instead of "ways affected"; Q6 strictly caps answers ignoring either bullet at Level 2 (max 6/12).' }] : []),
    ],
      send_adaptation: l.teacher_notes.send_adaptation,
      stretch_challenge: l.teacher_notes.stretch_challenge,
      safeguarding_impartiality: solemnNote,
      source_context: l.teacher_notes.source_context,
    };
  });

  return {
    unit_id: UNIT_ID,
    unit_overview: {
      curriculum_focus:
        'AQA GCSE (9–1) History Paper 1 Section A Option AD: America, 1920–1973: Opportunity and inequality (8145/1A/D).',
      disciplinary_threads:
        'Strict AQA Paper 1A Tariffs (40 marks, 0 SPaG, 60 mins): Q1 Interp Difference (4m content only), Q2 Why Interps Differ (4m provenance only), Q3 More Convincing Interp (8m own knowledge), Q4 Describe Two (4m), Q5 In What Ways Affected (8m), Q6 Two-Bullet Evaluation Essay (12m).',
      non_specialist_summary:
        'AQA Option 1A/D traces domestic social and economic change across 1920–1973: Part 1 covers the 1920s boom, farmers/old industries, jazz/flappers, Prohibition, and Red Scare/quotas/Jim Crow/KKK; Part 2 covers the Wall Street Crash, Dust Bowl, FDR’s New Deal, critics, 1930s escapism, and WWII home front; Part 3 spans suburban affluence, McCarthyism, Civil Rights (1954–65), Malcolm X & Black Power (1965–70), Great Society welfare, and Second-Wave Feminism through Roe v. Wade (1973).',
    },
    lessons: lessonsObj,
  };
}

// ============================================================================
// 6. ARENA CORNERS, ARENA STANDOFFS & UNSEEN MOCK BANK
// ============================================================================
const CORNER_STYLES = [
  { corner: 'Corner 1', location: 'Front Left', color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', badgeBg: '#fee2e2' },
  { corner: 'Corner 2', location: 'Front Right', color: '#2563eb', bg: '#eff6ff', border: '#93c5fd', badgeBg: '#dbeafe' },
  { corner: 'Corner 3', location: 'Back Left', color: '#d97706', bg: '#fffbeb', border: '#fcd34d', badgeBg: '#fef3c7' },
  { corner: 'Corner 4', location: 'Back Right', color: '#059669', bg: '#f0fdf4', border: '#86efac', badgeBg: '#dcfce7' },
];

function buildArenaCornersJs() {
  const out = {};
  unitData.lessons.forEach((l) => {
    const fc = l.four_corners;
    out[l.id] = {
      enquiry: fc.prompt,
      corners: fc.corners.map((c, idx) => ({
        ...CORNER_STYLES[idx],
        label: c.label.toUpperCase(),
        title: c.label,
        detail: c.summary,
        starter: `&ldquo;Our corner (${c.label}) mattered most because ${c.summary.charAt(0).toLowerCase()}${c.summary.slice(1).replace(/\.$/, '')}.&rdquo;`,
      })),
    };
  });
  return `/**
 * ARENA FOUR CORNERS: America, 1920–1973: Opportunity and inequality (${UNIT_ID})
 * 12 Curated Evaluative Historical Debates across Parts 1–3 (AQA 8145/1A/D).
 */
export const AQA_AMERICA_OPPORTUNITY_CORNERS = ${JSON.stringify(out, null, 2)};\n`;
}

const STANDOFF_DEBATES = [
  {
    prompt: 'What mattered most in creating the 1920s boom: Mass Production or Republican Policies?',
    left: { name: 'Historian A: Industrial Revolution', title: 'Ford’s Line & Hire Purchase', points: ['Moving assembly lines cut Model T prices to $295 and fuelled 4m supplier jobs in steel and rubber.', 'Hire purchase let families buy 8 in 10 radios and 6 in 10 cars without waiting to save cash.'] },
    right: { name: 'Historian B: State Backing', title: 'Tariffs, Tax Cuts & Laissez-Faire', points: ['The 1922 Fordney-McCumber Tariff sheltered domestic factories while Mellon’s tax cuts fed Wall Street investment.', 'Laissez-faire kept unions weak and costs low—yet also hurt farm exports and let inequality hit 42%.'] },
  },
  {
    prompt: 'Did the Roaring Twenties genuinely liberate American women, or only a wealthy city minority?',
    left: { name: 'Historian A: Genuine Breakthrough', title: 'The Vote, New Jobs & Flappers', points: ['The August 1920 19th Amendment won voting rights while offices expanded employed women by 25% to 10.6m.', 'Urban flappers tore up Victorian etiquette, drove unchaperoned, and doubled divorce freedoms by 1929.'] },
    right: { name: 'Historian B: Narrow Illusion', title: 'Rural, Wage & Racial Limits', points: ['Eight-five per cent of farm homes still had no electricity or indoor water by 1929.', 'Women earned far less than men, faced marriage bars, and southern Black women were blocked by Jim Crow.'] },
  },
  {
    prompt: 'Why did Prohibition collapse by 1933: Mass Public Disobedience or Organised Crime?',
    left: { name: 'Historian A: Unenforceable Ban', title: 'Speakeasies & Weak Budgets', points: ['New York boasted 32,000 speakeasies while 1,500–3,000 low-paid agents patrolled 18,700 miles of borders.', 'Great Depression deficits finally convinced lawmakers to legalise breweries for jobs and tax revenue.'] },
    right: { name: 'Historian B: Gangster Corruption', title: 'Al Capone & St Valentine’s Massacre', points: ['Al Capone made $60m yearly and bribed judges, mayors, and 1 in 12 Prohibition agents.', '400+ Chicago murders and the 1929 St Valentine’s Day Massacre convinced voters the law bred worse crime.'] },
  },
  {
    prompt: 'What revealed the deepest intolerance of 1920s America: Immigration Panic or White Supremacy?',
    left: { name: 'Historian A: Nativist Red Scare', title: 'Quotas & Sacco and Vanzetti', points: ['Palmer Raids arrested 6,000 and the 1921/1924 Quota Acts locked out Italians, Poles, Jews, and Asians.', 'Sacco and Vanzetti were executed in 1927 despite shaky ballistics before prejudiced Judge Thayer.'] },
    right: { name: 'Historian B: Systemic Racism', title: 'Jim Crow & 5m Klansmen', points: ['Southern Jim Crow stripped votes while mobs murdered over 400 Black Americans through lynching.', 'The revived Ku Klux Klan surged to 5m members across northern and southern states alike until 1925.'] },
  },
  {
    prompt: 'What made the Great Depression feel unbearable by 1932: Economic Ruin or Hoover’s Response?',
    left: { name: 'Historian A: System Collapse', title: 'Crash, 5,000 Banks & Dust Bowl', points: ['Black Tuesday triggered 5,000+ bank failures erasing 9m savings accounts and pushing 13m out of work.', 'Prairie drought turned farms into the Dust Bowl, driving 2.5m displaced Okies west along highways.'] },
    right: { name: 'Historian B: Presidential Neglect', title: 'Rugged Individualism & Bonus Army', points: ['Hoover blocked direct federal relief for three winters while city funds broke and Hoovervilles grew.', 'Ordering troops with tear gas and fire against Bonus Army veterans in 1932 sealed his 42-state defeat.'] },
  },
  {
    prompt: 'Which phase transformed America more deeply: FDR’s 1933 Hundred Days or 1935’s Second New Deal?',
    left: { name: 'Historian A: 1933 Rescue', title: 'Banks, Fireside Chats & TVA', points: ['The Emergency Banking Act and Fireside Chats halted runs instantly, coaxing $1bn back into banks.', 'CCC camps employed 3m youths, AAA doubled farm prices, and the TVA brought power to seven southern states.'] },
    right: { name: 'Historian B: 1935 Permanent Reform', title: 'WPA, Wagner & Social Security', points: ['Harry Hopkins’s WPA created 8m construction and arts jobs while the Wagner Act tripled union membership.', 'Frances Perkins’s Social Security Act built national pensions and unemployment insurance that outlasted 1945.'] },
  },
  {
    prompt: 'Overall, was FDR’s New Deal an impressive lifeline or fundamentally limited by compromise?',
    left: { name: 'Historian A: Democratic Lifeline', title: 'Unions, Hope & Tribal Lands', points: ['Wagner Act empowered 9m workers, NYA aided Black youths via Bethune, and Collier’s 1934 law saved tribal lands.', 'Even conservative voters backed FDR across 46 states in 1936 while dictatorships rose in Europe.'] },
    right: { name: 'Historian B: Flawed Compromise', title: '1937 Slump & Racial Exclusions', points: ['1937 budget cuts pushed unemployment back near 10m while Supreme Court battles split Congress.', 'NRA cut women’s pay, AAA drove sharecropper evictions, and Social Security omitted farmhands and maids.'] },
  },
  {
    prompt: 'What changed everyday American lives most between 1930 and 1945: 1930s Escapism or WWII Factories?',
    left: { name: 'Historian A: Shared Culture', title: 'Cinema, Radio & Swing Integration', points: ['85m weekly cinema visits, Superman comics, and 82% home radios kept national morale resilient.', 'Swing bands like Benny Goodman’s broke commercial stage segregation before war even began.'] },
    right: { name: 'Historian B: War Mobilisation', title: '17m Jobs, Rosie & Double V', points: ['Lend-Lease ($50bn) and war factories cut joblessness to 1.2%, ending the Depression completely.', '6m women entered war work and A. Philip Randolph forced Executive Order 8802, sparking Double V rights demands.'] },
  },
  {
    prompt: 'What defined the 1950s more accurately: Consumer Prosperity or Cold War Fear?',
    left: { name: 'Historian A: Suburban Affluence', title: 'GI Bill, TV & Teen Culture', points: ['$140bn wartime savings and 17,400 Levittown homes doubled average incomes and wired 87% homes with TV.', 'High-schoolers spent $10bn yearly on rock ’n’ roll icons Little Richard and Elvis Presley.'] },
    right: { name: 'Historian B: Exclusion & Witch-Hunts', title: 'Segregation & McCarthyism', points: ['One in four Americans stayed poor while whites-only Levittown leases locked Black veterans out.', 'HUAC blacklists, Rosenberg executions, and Senator McCarthy’s smears chilled free debate until 1954.'] },
  },
  {
    prompt: 'Who forced the breakdown of southern Jim Crow by 1965: Street Protesters or Federal Presidents?',
    left: { name: 'Historian A: Grassroots Bravery', title: 'Boycotts, Sit-Ins & Selma', points: ['Rosa Parks, Jo Ann Robinson, 70,000 Sit-In youths, and Freedom Riders made white terror undeniable on TV.', 'Birmingham children braving dogs and Selma’s Bloody Sunday left Washington with zero moral excuse to delay.'] },
    right: { name: 'Historian B: Federal Power', title: 'Supreme Court, Troops & LBJ', points: ['Thurgood Marshall’s 1954 Brown ruling and Eisenhower’s 101st Airborne broke state governors’ resistance.', 'Only Lyndon Johnson’s legislative command forced the 1964 Civil Rights and 1965 Voting Rights Acts through.'] },
  },
  {
    prompt: 'Did Black Power (1965–70) strengthen the civil rights struggle or weaken white support for reform?',
    left: { name: 'Historian A: Empowerment & Truth', title: 'Self-Rule, Panthers & Pride', points: ['Malcolm X and Stokely Carmichael gave northern urban Blacks pride and independent political organisation.', 'Panthers fed 20,000 hungry children, while the 1968 Olympics carried human rights worldwide.'] },
    right: { name: 'Historian B: White Backlash', title: '150+ Riots & Split Allies', points: ['Watts (1965) and Detroit (1967) fires alienated moderate northern taxpayers into law-and-order backlash.', 'Expelling whites from SNCC/CORE and armed Panther clashes invited deadly FBI COINTELPRO raids.'] },
  },
  {
    prompt: 'Did LBJ’s Great Society or Second-Wave Feminism change American society more lastingly by 1973?',
    left: { name: 'Historian A: Welfare Transformation', title: 'Medicare, Medicaid & Poverty Cut', points: ['Medicare and Medicaid gave healthcare to elderly and poor citizens while Head Start aided deprived toddlers.', 'War on Poverty funds helped halve US poverty from 22% to 12% despite post-1966 war spending strain.'] },
    right: { name: 'Historian B: Gender Revolution', title: 'Friedan, NOW, Title IX & Roe', points: ['Betty Friedan and 40,000 NOW members forced enforcement of equal workplace opportunities.', '1972’s Title IX transformed colleges and Roe v. Wade (1973) reshaped bodily autonomy despite STOP ERA blocking ERA.'] },
  },
];

function buildArenaStandoffsJs() {
  const out = {};
  unitData.lessons.forEach((l, idx) => {
    const st = STANDOFF_DEBATES[idx];
    out[l.id] = {
      title: st.prompt,
      subtitle: l.title,
      roleA: {
        name: st.left.name,
        title: st.left.title,
        objective: st.left.points.join(' '),
        starter: `&ldquo;As ${st.left.name}, the historical evidence shows ${st.left.title.toLowerCase()} mattered most because...&rdquo;`,
        keyTerms: l.vocab.slice(0, 4).map((v) => v.term),
      },
      roleB: {
        name: st.right.name,
        title: st.right.title,
        objective: st.right.points.join(' '),
        starter: `&ldquo;As ${st.right.name}, ${st.right.title.toLowerCase()} is far more convincing because...&rdquo;`,
        keyTerms: l.vocab.slice(4, 8).map((v) => v.term),
      },
    };
  });
  return `/**
 * ARENA STANDOFFS: America, 1920–1973: Opportunity and inequality (${UNIT_ID})
 * 12 Respectful Historiographical Evaluation Debates across Parts 1–3 (AQA 8145/1A/D).
 */
export const AQA_AMERICA_OPPORTUNITY_STANDOFFS = ${JSON.stringify(out, null, 2)};\n`;
}

const EXTRA_BANK_ITEMS = [
  {
    lesson: `${UNIT_ID}_l01`, qCode: 'Q4', type: 'aqa_describe_4', marks: 4, targetMins: 5,
    questionText: 'Describe two Republican economic policies used to encourage business growth during the 1920s.',
    f1: 'One policy was passing steep protective tariffs such as the 1922 Fordney-McCumber Tariff, taxing European imports so American factories faced less foreign rivalry.',
    f2: 'A second policy was cutting taxes on the wealthy under Treasury Secretary Andrew Mellon alongside laissez-faire governance, leaving business owners more spare capital to reinvest.',
  },
  {
    lesson: `${UNIT_ID}_l02`, qCode: 'Q5', type: 'aqa_in_what_ways_8', marks: 8, targetMins: 10,
    questionText: 'In what ways were the lives of American women affected by social and economic changes in the 1920s?',
    l1: 'Women won the vote in 1920, got office jobs, and young flappers wore short skirts and danced to jazz. However, rural farm wives stayed poor.',
    l2: 'Urban young women gained the 1920 Nineteenth Amendment vote and two million white-collar jobs as typists and shop clerks, while affluent flappers cut their hair, drove unchaperoned, and enjoyed greater social freedom. However, 85% of rural farms lacked electricity, women still earned less than men, and southern Jim Crow blocked Black women’s votes.',
    l4: '<p>Between 1920 and 1929, political rights and growing cities opened bold new horizons for younger urban women. Following the August 1920 Nineteenth Amendment, expanding companies hired millions as typists, telephone operators, and shop clerks, lifting total female employment by a quarter to 10.6 million. Earning independent paycheques enabled fashionable middle-class ‘flappers’—inspired by cinema stars like Clara Bow—to ditch corsets, drive cars unchaperoned, and smoke in jazz speakeasies while doubling US divorce rates by 1929.</p><p>Yet these freedoms contrasted sharply with everyday reality for older, rural, and minority women. On country farms, eighty-five per cent of homes still lacked electricity or indoor plumbing in 1929, leaving farm wives tied to manual scrubbing and baking. Similarly, working-class immigrant and African American women laboured in harsh textile mills or white kitchens for low wages, while southern Jim Crow laws continued blocking Black women from casting the vote.</p>',
  },
  {
    lesson: `${UNIT_ID}_l03`, qCode: 'Q4', type: 'aqa_describe_4', marks: 4, targetMins: 5,
    questionText: 'Describe two ways in which organised crime gangs profited from Prohibition between 1920 and 1933.',
    f1: 'One way was running illegal bootlegging and city speakeasies; Al Capone’s Chicago gang earned roughly $60 million annually supplying smuggled Canadian whisky and illegal beer.',
    f2: 'A second way was systematically bribing city mayors, police, judges, and Prohibition agents—corrupting one in twelve federal agents so rival turf wars operated freely until 1929.',
  },
  {
    lesson: `${UNIT_ID}_l04`, qCode: 'Q5', type: 'aqa_in_what_ways_8', marks: 8, targetMins: 10,
    questionText: 'In what ways were immigrants and minority communities affected by prejudice in 1920s America?',
    l1: 'Immigrants were stopped by 1921 and 1924 quota laws, and Sacco and Vanzetti were executed. Also the KKK and Jim Crow hurt Black people.',
    l2: 'During the 1919–20 Red Scare, Palmer Raids arrested six thousand suspects before the 1921 and 1924 Quota Acts cut southern and eastern European arrivals and banned Asian migrants, while biased courts executed Italian anarchists Sacco and Vanzetti in 1927. Simultaneously, African Americans faced southern Jim Crow segregation, 400+ lynchings, and terror from five million Ku Klux Klansmen.',
    l4: '<p>Fear of foreign revolution and White Anglo-Saxon Protestant prejudice closed America’s "Open Door" tightly against southern and eastern European and Asian newcomers. Triggered by 1919 strikes and anarchist bombs, Palmer Raids arrested six thousand people without warrants and deported over five hundred. Congress then enacted the 1921 Emergency Quota Act and 1924 National Origins Act using 1890 census data to choke off Italian, Polish, and Russian Jewish visas while banning Asian migrants completely, even as biased courts condemned Italian anarchists Sacco and Vanzetti in 1927.</p><p>Meanwhile, Black, Catholic, and Jewish residents confronted intense domestic terror. Across southern states, Jim Crow laws stripped Black citizens of votes and allowed over four hundred mob lynchings in the decade, pushing 1.5 million African Americans north in the Great Migration into segregated tenements. Simultaneously, the revived Ku Klux Klan swelled to five million members across southern and northern states like Indiana—targeting Catholics, Jews, and Black citizens alike until D.C. Stephenson’s 1925 conviction broke its peak influence.</p>',
  },
  {
    lesson: `${UNIT_ID}_l05`, qCode: 'Q4', type: 'aqa_describe_4', marks: 4, targetMins: 5,
    questionText: 'Describe two ways in which ordinary city workers or farmers suffered during the Great Depression (1929–1932).',
    f1: 'For urban workers, over five thousand bank failures wiped out nine million savings accounts and drove thirteen million out of work, forcing evicted families into scrap-wood Hoovervilles and charity breadlines.',
    f2: 'For Great Plains farmers, crashing wheat prices combined with severe drought and wind erosion to forge the Dust Bowl across Oklahoma and Kansas, driving 2.5 million displaced "Okies" west.',
  },
  {
    lesson: `${UNIT_ID}_l06`, qCode: 'Q5', type: 'aqa_in_what_ways_8', marks: 8, targetMins: 10,
    questionText: 'In what ways did FDR’s First and Second New Deal change the lives of Americans between 1933 and 1938?',
    l1: 'FDR saved banks with the Emergency Banking Act, gave young men jobs in the CCC, wired farms with the TVA, and started pensions in 1935.',
    l2: 'During 1933’s Hundred Days, FDR’s Emergency Banking Act and Fireside Chats stopped panic runs, while the CCC employed three million young men, the TVA electrified seven southern states, and the AAA lifted crop prices. From 1935, the WPA created eight million public-works jobs, the Wagner Act protected trade unions, and Frances Perkins’s Social Security Act built national pensions.',
    l4: '<p>Between 1933 and 1938, Roosevelt transformed Washington from passive spectator into active protector of ordinary livelihoods. In the First Hundred Days, shutting banks under the Emergency Banking Act alongside plain-English Fireside Chats restored a billion dollars in deposits within days. Alphabet Agencies rapidly replaced empty local charity: FERA kept city soup kitchens open, nearly three million young men mailed CCC camp wages home, and the Tennessee Valley Authority built twenty-one dams bringing electricity and flood safety to seven impoverished states.</p><p>From 1935, the Second New Deal anchored lasting structural change despite uneven coverage. Harry Hopkins’s WPA hired eight million builders, teachers, and documentary artists, while the Wagner Act protected collective bargaining so unions grew rapidly. Above all, Frances Perkins’s 1935 Social Security Act established federal old-age pensions and unemployment insurance—permanently shifting public expectations of government, even though southern compromises excluded farmhands and domestic servants.</p>',
  },
  {
    lesson: `${UNIT_ID}_l07`, qCode: 'Q4', type: 'aqa_describe_4', marks: 4, targetMins: 5,
    questionText: 'Describe two groups or individuals who opposed FDR’s New Deal between 1934 and 1937.',
    f1: 'From the political left, Louisiana Senator Huey Long’s Share Our Wealth movement rallied over four million followers behind taxing millionaires to fund basic family homes, radios, and incomes.',
    f2: 'From the conservative right and judiciary, wealthy Liberty League business leaders attacked New Deal socialism while the Supreme Court struck down eleven laws including the NRA and AAA in 1935–1936.',
  },
  {
    lesson: `${UNIT_ID}_l08`, qCode: 'Q6', type: 'aqa_two_bullets_12', marks: 12, targetMins: 15,
    questionText: 'Which of the following groups saw greater lasting change during the Second World War (1941–1945): • American women on the home front • African Americans in factories and the armed forces? Explain your answer with reference to both bullet points.',
    stimulus: ['American women on the home front', 'African Americans in factories and the armed forces'],
    l1: 'Six million women got war jobs as Rosie the Riveter, though many were sacked in 1945. Black workers got factory jobs through Executive Order 8802 and fought in the Tuskegee Airmen, starting the Double V campaign.',
    l2: 'American women entered wartime work in massive numbers as six million "Rosie the Riveter" welders and 350,000 service auxiliaries proved capable in heavy industry—though paid 60% of male wages and laid off in 1945. Meanwhile, A. Philip Randolph’s 1941 march threat won Executive Order 8802, lifting Black NAACP ranks to half a million alongside the Tuskegee Airmen and Double V movement.',
    l4: '<p>American women experienced rapid wartime mobilisation that shattered assumptions about gender capabilities, even if immediate job gains rolled back after victory. With twelve million men abroad, over six million additional women entered paid employment as "Rosie the Riveter" aircraft welders, crane operators, and 350,000 non-combat auxiliaries. However, women averaged sixty per cent of male hourly pay, lacked sufficient childcare, and were laid off first when soldiers returned in 1945—leaving three-quarters wishing to stay employed and planting ambitions for later feminism.</p><p>African Americans similarly confronted deep prejudice alongside genuine organisational momentum between 1941 and 1945. By threatening a 100,000-strong march on Washington, union leader A. Philip Randolph compelled FDR to sign Executive Order 8802 banning defence-plant discrimination, helping over a million Black southerners secure northern and western war jobs while NAACP membership surged to nearly half a million. Though armed units remained segregated and Detroit suffered deadly 1943 housing riots, heroes like the Tuskegee Airmen and the 1942 "Double V" campaign convinced returning veterans never to accept Jim Crow meekly again.</p><p>Overall, while women underwent a larger overnight jump in factory numbers during wartime, African Americans achieved more durable political momentum by 1945. Whereas millions of female welders lost heavy-industry jobs right after peace returned, Executive Order 8802, mass NAACP growth, and Double V mobilisation permanently energised the civil rights campaigns that broke open southern segregation in the 1950s.</p>',
  },
  {
    lesson: `${UNIT_ID}_l09`, qCode: 'Q4', type: 'aqa_describe_4', marks: 4, targetMins: 5,
    questionText: 'Describe two ways in which teenagers shaped popular culture in 1950s America.',
    f1: 'First, staying in high school longer with around $10 billion in combined spending money let teenagers pack drive-in cinemas, burger bars, and milk bars independent of parents.',
    f2: 'Second, youths embraced rebellious rock ’n’ roll music blending rhythm and blues with country—idolising Little Richard, Chuck Berry, and Elvis Presley alongside James Dean films like Rebel Without a Cause.',
  },
  {
    lesson: `${UNIT_ID}_l10`, qCode: 'Q5', type: 'aqa_in_what_ways_8', marks: 8, targetMins: 10,
    questionText: 'In what ways did the Civil Rights Movement challenge segregation between 1954 and 1965?',
    l1: 'Black lawyers won Brown v. Board for schools, Rosa Parks started the Montgomery Bus Boycott, students did Sit-Ins and Freedom Rides, and MLK gave his speech in 1963.',
    l2: 'Early legal and local challenges began with Thurgood Marshall’s 1954 Brown v. Board ruling, the 381-day Montgomery Bus Boycott after Rosa Parks’s 1955 arrest, and federal troops guarding Little Rock students in 1957. From 1960, tactics widened into 70,000-student Sit-Ins, 1961 Freedom Rides, Birmingham’s 1963 marches, the 250,000-strong March on Washington, and Selma’s 1965 campaign winning the 1964 and 1965 Acts.',
    l4: '<p>Between 1954 and 1959, civil rights campaigners combined courtroom victories with disciplined local resistance to break southern apathy. NAACP counsel Thurgood Marshall overturned school segregation legally in Brown v. Board (1954), while Mamie Till-Mobley’s open-casket funeral for murdered teenager Emmett Till (1955) steeled national resolve. Months later, Rosa Parks, Jo Ann Robinson, and Martin Luther King Jr. led forty thousand riders through the 381-day Montgomery Bus Boycott until courts integrated buses, while Little Rock’s 1957 crisis compelled President Eisenhower to dispatch paratroopers.</p><p>From 1960 to 1965, non-violent direct action escalated onto national television to win binding federal law. Youths staged 70,000-strong Sit-Ins across lunch counters and mixed-race Freedom Riders braved Klan firebombs in Anniston during 1961. When Bull Connor blasted Birmingham schoolchild marchers with police dogs in 1963 and 250,000 rallied at Washington, Lyndon B. Johnson passed the July 1964 Civil Rights Act banning public segregation—followed after Selma’s Bloody Sunday by the 1965 Voting Rights Act dismantling southern literacy tests.</p>',
  },
  {
    lesson: `${UNIT_ID}_l11`, qCode: 'Q4', type: 'aqa_describe_4', marks: 4, targetMins: 5,
    questionText: 'Describe two key findings or actions associated with the Black Panther Party (1966–1970).',
    f1: 'First, Oakland co-founders Huey Newton and Bobby Seale carried lawbooks and open shotguns to trail police cars and deter brutality while publishing a Ten-Point Programme for jobs and housing.',
    f2: 'Second, Panthers ran neighbourhood survival programmes serving hot free breakfasts to twenty thousand schoolchildren daily and opening health clinics before FBI COINTELPRO raids decimated them.',
  },
  {
    lesson: `${UNIT_ID}_l12`, qCode: 'Q6', type: 'aqa_two_bullets_12', marks: 12, targetMins: 15,
    questionText: 'Which of the following did more to expand opportunity in America (1960–1973): • LBJ’s Great Society welfare and healthcare laws (1964–1968) • the second-wave women’s movement and court rulings (1963–1973)? Explain your answer with reference to both bullet points.',
    stimulus: ['LBJ’s Great Society welfare and healthcare laws (1964–1968)', 'the second-wave women’s movement and court rulings (1963–1973)'],
    l1: 'LBJ’s Great Society gave old people Medicare, poor people Medicaid, and children Head Start, cutting poverty in half. Women used Betty Friedan’s book, NOW, Equal Pay Act, Title IX, and Roe v. Wade to get equal rights.',
    l2: 'Lyndon Johnson’s Great Society transformed economic security through 1964’s War on Poverty, Head Start classrooms, $1bn school grants, 1965 Medicare for over-65s, and Medicaid for poor families—halving poverty from 22% to 12% by 1973. Meanwhile, Betty Friedan, NOW’s 40,000 activists, the 1963 Equal Pay Act, 1972 Title IX university equality, and 1973’s Roe v. Wade transformed women’s careers and bodily autonomy.',
    l4: '<p>Lyndon B. Johnson’s Great Society delivered unmatched material relief to America’s poorest, youngest, and oldest citizens. Building on JFK’s stalled New Frontier, Johnson’s 1964 Economic Opportunity Act created Job Corps vocational training and Project Head Start early classrooms, while 1965’s Education Act conditioned $1 billion in school funds on integration. Crucially, Medicare (1965) guaranteed hospital cover for citizens aged sixty-five and over while Medicaid protected low-income families—cutting official poverty from twenty-two per cent in 1960 to twelve per cent by 1973 despite defence-budget squeezes after 1966.</p><p>Simultaneously, the second-wave women’s movement dismantled sweeping legal barriers for over half the population. Sparked by the 1963 Equal Pay Act and Betty Friedan’s "The Feminine Mystique", NOW (founded 1966) and 1970 Fifth Avenue marchers pressed Congress to pass Title IX in 1972, opening university admissions and athletics to women. Although Phyllis Schlafly’s STOP ERA blocked final state ratification of the Equal Rights Amendment, the Supreme Court’s January 1973 Roe v. Wade ruling established national early-pregnancy abortion rights.</p><p>Overall, LBJ’s Great Society did more to expand direct material survival and healthcare security immediately across racial and class lines, rescuing millions from medical bankruptcy and poverty. Yet the women’s movement created an enduring cultural and educational shift via Title IX and reproductive autonomy—demonstrating how Washington legislation and grassroots campaigning each reshaped American opportunity by 1973.</p>',
  },
];

function buildMockExamBankJs() {
  const lessonsObj = {};
  for (const item of EXTRA_BANK_ITEMS) {
    if (item.type === 'aqa_describe_4') {
      lessonsObj[item.lesson] = [
        {
          id: `${item.lesson}_extra_q4`,
          mockId: `${UNIT_ID}_1a_practice`,
          qCode: item.qCode,
          mockTitle: 'AQA Paper 1 Sec A (8145/1A/D) Practice Station',
          paperCode: 'AQA Paper 1A (8145/1A/D)',
          type: item.type,
          marks: 4,
          targetMins: 5,
          examiner_tip: 'AQA Paper 1A Q4 (4m • 5 mins): Point-marked (2 × 2m)—identify two distinct points backed by dates, laws, or figures.',
          questionText: item.questionText,
          stimulus: [],
          sourceExtract: '',
          modelAnswer: `<p><strong>Point 1:</strong> ${item.f1}</p><p><strong>Point 2:</strong> ${item.f2}</p>`,
          model_tiers: {
            tier_2m: {
              title: '2/4 Basic Points',
              score: '2 / 4 Marks',
              level: 'Point-Marked (2 / 4 Marks)',
              text: `<p>${item.f1}</p>`,
              verdict: '2/4 marks — Identifies clear points; add specific dates, laws, or figures to each point for 4/4.',
            },
            tier_4m: {
              title: '4/4 Grade 9 Exam ★',
              score: '4 / 4 Marks',
              level: 'Level 2 Top (AQA 4/4 Benchmark)',
              badge: 'AQA 1A Benchmark',
              text: `<p><strong>Point 1:</strong> ${item.f1}</p><p><strong>Point 2:</strong> ${item.f2}</p>`,
              verdict: '4/4 marks — Two distinct points, each backed by precise historical knowledge.',
            },
          },
          pdfUrl: `/pdfs/${UNIT_ID}_mastery_pack_FULL.pdf`,
          mockUrl: `/pdfs/${UNIT_ID}_mastery_pack_FULL.pdf`,
        },
      ];
    } else if (item.type === 'aqa_in_what_ways_8') {
      lessonsObj[item.lesson] = [
        {
          id: `${item.lesson}_extra_q5`,
          mockId: `${UNIT_ID}_1a_practice`,
          qCode: item.qCode,
          mockTitle: 'AQA Paper 1 Sec A (8145/1A/D) Practice Station',
          paperCode: 'AQA Paper 1A (8145/1A/D)',
          type: item.type,
          marks: 8,
          targetMins: 10,
          examiner_tip: 'AQA Paper 1A Q5 (8m • 10 mins): Focus strictly on EFFECTS/IMPACTS ("in what ways affected", not causes) across contrasting social groups for Level 4.',
          questionText: item.questionText,
          stimulus: [],
          sourceExtract: '',
          modelAnswer: item.l4,
          model_tiers: {
            tier_2m: {
              title: '2/8 Simple Description',
              score: '2 / 8 Marks',
              level: 'Level 1 (General Statements)',
              text: `<p>${item.l1}</p>`,
              verdict: 'Level 1 (2/8) — Basic narrative statements; add specific dates and compare impacts across groups or phases.',
            },
            tier_5m: {
              title: '5/8 Developed Explanation',
              score: '5 / 8 Marks',
              level: 'Level 3 (Developed Analysis)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 3 (5/8) — Strong factual explanation across multiple impacts.',
            },
            tier_8m: {
              title: '8/8 Grade 9 Exam ★',
              score: '8 / 8 Marks',
              level: 'Level 4 Top (Complex Impact)',
              badge: 'AQA 1A Benchmark',
              text: item.l4,
              verdict: 'Level 4 (8/8) — Nuanced, complex analysis showing contrasting impacts across social groups and changing time periods.',
            },
          },
          pdfUrl: `/pdfs/${UNIT_ID}_mastery_pack_FULL.pdf`,
          mockUrl: `/pdfs/${UNIT_ID}_mastery_pack_FULL.pdf`,
        },
      ];
    } else {
      lessonsObj[item.lesson] = [
        {
          id: `${item.lesson}_extra_q6`,
          mockId: `${UNIT_ID}_1a_practice`,
          qCode: item.qCode,
          mockTitle: 'AQA Paper 1 Sec A (8145/1A/D) Practice Station',
          paperCode: 'AQA Paper 1A (8145/1A/D)',
          type: item.type,
          marks: 12,
          targetMins: 15,
          examiner_tip: 'AQA Paper 1A Q6 (12m • 15 mins • 0 SPaG): Substantiate BOTH printed bullets in depth (ignoring either caps at Level 2, max 6/12), link them, and deliver a verdict.',
          questionText: item.questionText,
          stimulus: item.stimulus || [],
          sourceExtract: '',
          modelAnswer: item.l4,
          model_tiers: {
            tier_3m: {
              title: '3/12 Simple Description',
              score: '3 / 12 Marks',
              level: 'Level 1 (General Statements)',
              text: `<p>${item.l1}</p>`,
              verdict: 'Level 1 (3/12) — Basic statements on each bullet; develop factual depth and explain links.',
            },
            tier_6m: {
              title: '6/12 Developed Bullets',
              score: '6 / 12 Marks',
              level: 'Level 2 Cap / Partial (Max 6/12 If One-Sided)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 2–3 (6/12) — Accurate knowledge on both bullets; link both explicitly and justify which mattered more.',
            },
            tier_12m: {
              title: '12/12 Grade 9 Exam ★',
              score: '12 / 12 Marks',
              level: 'Level 4 Top (Linked Judgement)',
              badge: 'AQA 1A Benchmark',
              text: item.l4,
              verdict: 'Level 4 (12/12) — Deep analysis of both printed bullets, explicit causal linkage, and decisive final verdict (0 SPaG).',
            },
          },
          pdfUrl: `/pdfs/${UNIT_ID}_mastery_pack_FULL.pdf`,
          mockUrl: `/pdfs/${UNIT_ID}_mastery_pack_FULL.pdf`,
        },
      ];
    }
  }

  return `/**
 * AQA GCSE (9–1) Paper 1 Section A Option AD (8145/1A/D): America, 1920–1973: Opportunity and inequality
 * Unseen Additional Practice Question Bank across Lessons 1–12.
 *
 * Strictly calibrated to AQA 8145/1A/D tariffs (Q4 4m, Q5 8m, Q6 12m, 0 SPaG) with 3-level model_tiers.
 * Independent Practice Paper — Not endorsed by AQA.
 */
export const MOCK_BANK_AQA_AMERICA_OPPORTUNITY = ${JSON.stringify({ [UNIT_ID]: lessonsObj }, null, 2)};\n`;
}

function main() {
  const tl = buildTimelineSidecar();
  writeDualJson('timelines', tl);

  const sa = buildStageAnswersSidecar();
  writeDualJson('stage_answers', sa);

  const mm = buildMindmapSidecar();
  writeDualJson('mindmaps', mm);

  const st = buildSpecTreeSidecar();
  writeDualJson('spec_trees', st);

  const gl = buildGlossarySidecar();
  writeDualJson('glossary', gl);

  const tg = buildTeacherGuidanceSidecar();
  writeDualJson('teacher_guidance', tg);

  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_corners'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_standoffs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', 'arena_corners', `${UNIT_ID}.js`), buildArenaCornersJs(), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', 'arena_standoffs', `${UNIT_ID}.js`), buildArenaStandoffsJs(), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', `mock_exam_bank_${UNIT_ID}.js`), buildMockExamBankJs(), 'utf8');

  console.log(
    `✅ Built all ${UNIT_ID} sidecars & engine banks: ${tl.milestones.length} timeline milestones, 60 Spotlight stages, 5-ring mindmap, spec tree, ${gl.length} glossary terms, teacher guidance, arena corners/standoffs & unseen mock bank.`,
  );
}

main();
