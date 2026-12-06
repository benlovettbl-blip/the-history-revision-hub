/**
 * Canonical Compiler: AQA GCSE (9-1) History Paper 1 Sec A (8145/1A/D)
 * "America, 1920-1973: Opportunity and inequality" (unitId: aqa_america_opportunity)
 *
 * Reads:
 *   - scripts/aqa_america_opportunity_data_kt1.cjs (Lessons 1-4)
 *   - scripts/aqa_america_opportunity_data_kt2.cjs (Lessons 5-8)
 *   - scripts/aqa_america_opportunity_data_kt3.cjs (Lessons 9-12)
 *   - scripts/aqa_america_opportunity_provenance.json
 *
 * Emits:
 *   - data/aqa_america_opportunity.json
 *   - public/data/aqa_america_opportunity.json
 *   - units/aqa_america_opportunity/data.js
 *   - public/units/aqa_america_opportunity/data.js
 *   - data/rights/aqa_america_opportunity_rights.json
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const { KT1_LESSONS } = require('./aqa_america_opportunity_data_kt1.cjs');
const { KT2_LESSONS } = require('./aqa_america_opportunity_data_kt2.cjs');
const { KT3_LESSONS } = require('./aqa_america_opportunity_data_kt3.cjs');

const PROVENANCE_MAP = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'aqa_america_opportunity_provenance.json'), 'utf8')
);

const UNIT_ID = 'aqa_america_opportunity';
const NON_ENDORSEMENT_NOTICE =
  'AQA is a registered trademark of AQA Education. Independent commercial educational resource authored by The History Revision Hub — not endorsed by AQA.';

function hashText(str) {
  return crypto.createHash('sha1').update(String(str || ''), 'utf8').digest('hex').slice(0, 10);
}

function stripTags(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeImagePath(src) {
  if (!src) return '';
  return src.startsWith('/') ? src : `/${src}`;
}

function extractTierObj(modelTiersObj) {
  if (!modelTiersObj || Array.isArray(modelTiersObj)) {
    throw new Error('model_tiers MUST strictly be a plain Object, never an Array.');
  }
  return modelTiersObj;
}

const KEY_INDIVIDUALS = [
  {
    id: `${UNIT_ID}_ki_henry_ford`,
    name: 'Henry Ford',
    role: 'Founder of the Ford Motor Company & Pioneer of Mass Production',
    lifespan: '1863–1947',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_henry_ford.jpg',
    achievements: [
      'Introduced the moving assembly line in Detroit to mass-produce affordable Model T cars, slashing the price from $850 to $295 by 1925.',
      'Doubled standard factory wages to $5 a day in 1914 while strictly suppressing trade unions inside his Highland Park and River Rouge plants.',
      'Stimulated massive expansion across steel, rubber, plate glass, petrol, and concrete highway building during the 1920s economic boom.',
    ],
    significance:
      'Turned the motor car from a luxury toy into everyday American transport, shaping industrial work and suburban consumerism.',
    exam_distinction:
      'Link Ford’s moving assembly line directly to multiplier growth across steel, rubber, and roads—while noting his hostility to trade unions until 1941.',
  },
  {
    id: `${UNIT_ID}_ki_bessie_smith`,
    name: 'Bessie Smith',
    role: 'African American Blues & Jazz Vocalist ("Empress of the Blues")',
    lifespan: '1894–1937',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_bessie_smith.jpg',
    achievements: [
      'Sold millions of Columbia "race records" during the 1920s, giving voice to urban working-class Black women’s pride, heartbreak, and resilience.',
      'Earned up to $2,000 a week touring southern and northern theatres inside her own private railway carriage to avoid Jim Crow hotel bans.',
      'Collaborated with Louis Armstrong and reshaped American popular culture alongside Harlem Renaissance jazz pioneers.',
    ],
    significance:
      'Demonstrates both the creative commercial triumph of African American jazz culture in the 1920s and the daily reality of racial segregation offstage.',
    exam_distinction:
      'Pair Bessie Smith’s huge record sales with segregated Cotton Club audiences and travelling restrictions to balance cultural boom against racial division.',
  },
  {
    id: `${UNIT_ID}_ki_al_capone`,
    name: 'Al Capone',
    role: 'Chicago Organised Crime Boss During Prohibition (1925–1931)',
    lifespan: '1899–1947',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_al_capone.jpg',
    achievements: [
      'Built an illegal Chicago empire earning roughly $60 million a year from bootlegged alcohol, speakeasies, and gambling.',
      'Bribed city judges, mayors, and half of Chicago’s police force—helping protect gangs until federal Treasury agents led by Eliot Ness struck back.',
      'Linked to the brutal February 1929 St Valentine’s Day Massacre of seven rival gangsters before finally being jailed for federal tax evasion in 1931.',
    ],
    significance:
      'Personified how the 18th Amendment failed to stop drinking, enriched violent criminal gangs, and corrupted city law enforcement.',
    exam_distinction:
      'Connect Capone’s wealth and 1929 St Valentine’s Day Massacre directly to why public support swung behind repealing Prohibition in 1933.',
  },
  {
    id: `${UNIT_ID}_ki_sacco_vanzetti`,
    name: 'Nicola Sacco & Bartolomeo Vanzetti',
    role: 'Italian Immigrant Anarchists Convicted in a Disputed 1921 Murder Trial',
    lifespan: '1891–1927 / 1888–1927',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_sacco_vanzetti.jpg',
    achievements: [
      'Italian shoemaker and fish peddler arrested during the 1920 Red Scare panic over a Massachusetts factory payroll robbery and murder.',
      'Put on trial before openly biased Judge Webster Thayer, who focused heavily on their Italian origins, draft dodging, and anarchist politics despite weak ballistics.',
      'Executed in the electric chair in August 1927 despite global protests, leaving enduring international protests against anti-immigrant prejudice in 1920s American courts.',
    ],
    significance:
      'Became enduring international symbols of anti-immigrant prejudice and Red Scare hysteria inside 1920s American courts.',
    exam_distinction:
      'Use Sacco and Vanzetti alongside the 1921/1924 Quota Acts to prove intolerance targeted southern and eastern European immigrants directly.',
  },
  {
    id: `${UNIT_ID}_ki_herbert_hoover`,
    name: 'Herbert Hoover',
    role: '31st President of the United States (1929–1933)',
    lifespan: '1874–1964',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_herbert_hoover.jpg',
    achievements: [
      'Self-made mining engineer who led European famine relief and promised "prosperity is just around the corner" after the 1929 crash.',
      'Clung to Republican belief in "rugged individualism", urging local charities to aid jobless families until late 1932 bank loans under the RFC.',
      'Ordered General MacArthur’s troops to clear the peaceful Bonus Army veteran camp in July 1932 before losing forty-two states to FDR.',
    ],
    significance:
      'His conservative refusal of direct federal dole relief and his clash with war veterans symbolised the end of laissez-faire dominance.',
    exam_distinction:
      'Balance Hoover’s late 1932 Reconstruction Finance Corporation measures against why Hoovervilles and the Bonus Army sealed his landslide defeat.',
  },
  {
    id: `${UNIT_ID}_ki_franklin_roosevelt`,
    name: 'Franklin D. Roosevelt',
    role: '32nd President of the United States & Architect of the New Deal (1933–1945)',
    lifespan: '1882–1945',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_franklin_roosevelt.jpg',
    achievements: [
      'Overcame polio paralysis to crush Herbert Hoover in 1932, calming bank runs during the Hundred Days via plain-English radio Fireside Chats.',
      'Created Alphabet Agencies (CCC, AAA, NRA, TVA, WPA) alongside the 1935 Wagner Act and Social Security Act to reshape US welfare.',
      'Persuaded Congress to back the 1941 Lend-Lease Act and led American full wartime mobilisation and Executive Order 8802 until his death in April 1945.',
    ],
    significance:
      'Permanently expanded presidential leadership and established federal responsibility for citizens’ economic security.',
    exam_distinction:
      'Evaluate both Roosevelt’s bold relief and welfare breakthroughs AND why southern Democratic votes kept him silent on anti-lynching bills.',
  },
  {
    id: `${UNIT_ID}_ki_frances_perkins`,
    name: 'Frances Perkins',
    role: 'US Labour Minister & First Woman in a Presidential Cabinet (1933–1945)',
    lifespan: '1880–1965',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_frances_perkins.jpg',
    achievements: [
      'Former social worker shaken by the 1911 Triangle Shirtwaist factory fire who demanded FDR pledge labour reforms before joining his Cabinet.',
      'Chaired the committee that drafted the landmark 1935 Social Security Act creating America’s first old-age pensions and unemployment insurance.',
      'Helped drive the 1938 "Fair Labor Standards Act" establishing a federal minimum wage, forty-hour workweek cap, and bans on oppressive child labour.',
    ],
    significance:
      'Proved women could hold decisive executive authority in Washington and built the lasting legal skeleton of American welfare.',
    exam_distinction:
      'Contrast Perkins’s groundbreaking Cabinet role and Social Security law with persistent lower NRA pay codes for ordinary women workers.',
  },
  {
    id: `${UNIT_ID}_ki_mary_mcleod_bethune`,
    name: 'Mary McLeod Bethune',
    role: 'Educator, Civil Rights Adviser & Head of FDR’s Informal "Black Cabinet"',
    lifespan: '1875–1955',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_mary_mcleod_bethune.jpg',
    achievements: [
      'Daughter of formerly enslaved parents who founded Bethune-Cookman College in Florida and advised Eleanor and Franklin Roosevelt closely.',
      'Directed Negro Affairs inside the National Youth Administration (NYA), opening scholarships, literacy classes, and vocational jobs to hundreds of thousands of Black youths.',
      'Coordinated FDR’s "Black Cabinet" to push New Deal agencies toward fairer relief spending—helping draw three-quarters of Black northern voters to the Democrats.',
    ],
    significance:
      'Secured practical Depression survival and unprecedented federal representation for African Americans while exposing remaining Jim Crow exclusions.',
    exam_distinction:
      'Use Bethune’s NYA breakthroughs alongside AAA sharecropper evictions and Social Security exclusions to write balanced essays on Black New Deal impact.',
  },
  {
    id: `${UNIT_ID}_ki_huey_long`,
    name: 'Huey Long',
    role: 'Louisiana Governor, US Senator & Founder of "Share Our Wealth"',
    lifespan: '1893–1935',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_huey_long.jpg',
    achievements: [
      'Expanded free school textbooks, paved roads, and hospitals in rural Louisiana while dominating state politics as "The Kingfish".',
      'Launched "Share Our Wealth" in 1934, proposing steep taxes on millionaires to give every family a homestead grant, radio, car, and $2,500 income.',
      'Built over four million club members nationwide, pressuring FDR into bolder Second New Deal wealth taxes before being assassinated in September 1935.',
    ],
    significance:
      'Most dangerous left-wing populist rival to Roosevelt, pushing the New Deal toward steeper progressive taxation and Social Security.',
    exam_distinction:
      'Explain why Huey Long threatened Roosevelt politically far more than conservative Liberty League industrialists before 1936.',
  },
  {
    id: `${UNIT_ID}_ki_dorothea_lange`,
    name: 'Dorothea Lange',
    role: 'Documentary Photographer for the Farm Security Administration (FSA)',
    lifespan: '1895–1965',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_dorothea_lange.jpg',
    achievements: [
      'Left prosperous studio portrait work in San Francisco to photograph unemployed breadlines, Dust Bowl migrants, and rural tenant cabins across America.',
      'Captured the iconic March 1936 photograph "Migrant Mother" of Florence Owens Thompson in California, prompting urgent federal food shipments to pea-picker camps.',
      'Created hundreds of visual records for New Deal agencies proving federal arts and documentation programmes reached deeply neglected communities.',
    ],
    significance:
      'Gave a human face to Depression poverty and helped build public sympathy for federal relief and migrant camps.',
    exam_distinction:
      'Cite Lange’s WPA/FSA documentary work as prime evidence both of cultural employment programmes and of persistent 1936 rural misery.',
  },
  {
    id: `${UNIT_ID}_ki_zitkala_sa`,
    name: 'Zitkala-Ša (Gertrude Simmons Bonnin)',
    role: 'Dakota Writer, Violinist & Co-Founder of the National Council of American Indians',
    lifespan: '1876–1938',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_zitkala_sa.jpg',
    achievements: [
      'Survived coercive off-reservation boarding schools to write fierce critiques defending Dakota culture, Indigenous voting citizenship, and treaty rights.',
      'Co-authored the shocking 1924 report "Oklahoma’s Poor Rich Indians", exposing illegal theft of Indigenous oil lands and guardianship fraud.',
      'Campaigned tirelessly for reforms that culminated in Commissioner John Collier’s 1934 "Indian Reorganization Act" halting reservation sell-offs.',
    ],
    significance:
      'Ensures Indigenous Americans are recognised as active political campaigners shaping the 1934 Indian New Deal rather than passive subjects.',
    exam_distinction:
      'Connect Zitkala-Ša’s activism in the 1920s directly to why New Deal reforms replaced forced boarding schools and land allotment in 1934.',
  },
  {
    id: `${UNIT_ID}_ki_a_philip_randolph`,
    name: 'A. Philip Randolph',
    role: 'President of the Brotherhood of Sleeping Car Porters & Civil Rights Organiser',
    lifespan: '1889–1979',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_a_philip_randolph.jpg',
    achievements: [
      'Built the first major Black trade union, fighting for twelve years to win fair Pullman railway contracts in 1937.',
      'Forced President Roosevelt to sign Executive Order 8802 in June 1941 banning defence-industry racial discrimination by threatening a 100,000-person Washington march.',
      'Co-directed the historic August 1963 March on Washington alongside Bayard Rustin and Martin Luther King Jr.',
    ],
    significance:
      'Linked Black labour economics directly to mass protest strategy across four decades from the 1930s to the 1964 Civil Rights Act.',
    exam_distinction:
      'Trace Randolph across BOTH WWII (Executive Order 8802) and the 1963 March on Washington to show deep continuity in the civil rights struggle.',
  },
  {
    id: `${UNIT_ID}_ki_joseph_mccarthy`,
    name: 'Senator Joseph McCarthy',
    role: 'Republican US Senator from Wisconsin & Leader of Anti-Communist Witch-Hunts',
    lifespan: '1908–1957',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_joseph_mccarthy.jpg',
    achievements: [
      'Sparked intense national hysteria in February 1950 by claiming to hold a list of 205 Communists working inside the State Department.',
      'Used Senate subcommittees to ruin thousands of innocent civil servants, professors, and diplomats through bullying smears rather than solid proof.',
      'Collapsed dramatically in 1954 after televised Army-McCarthy hearings exposed his aggression before twenty million viewers, leading to Senate censure.',
    ],
    significance:
      'Gave his name to McCarthyism—demonstrating how Cold War fear could silence free speech and political dissent inside democratic 1950s America.',
    exam_distinction:
      'Evaluate why McCarthy succeeded for four years (Hiss/Rosenberg/Korean War panic) yet collapsed rapidly once television exposed his tactics.',
  },
  {
    id: `${UNIT_ID}_ki_rosa_parks`,
    name: 'Rosa Parks',
    role: 'Montgomery NAACP Secretary & Catalyst of the 1955 Bus Boycott',
    lifespan: '1913–2005',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_rosa_parks.jpg',
    achievements: [
      'Seasoned Montgomery NAACP activist and investigator—far from a merely tired passenger—who refused to yield her bus seat on 1 December 1955.',
      'Her dignified arrest triggered the planned 381-day Montgomery Bus Boycott coordinated by Jo Ann Robinson and Martin Luther King Jr.',
      'Endured death threats and firing after the boycott yet continued civil rights work in Detroit alongside Congressman John Conyers for decades.',
    ],
    significance:
      'Her courageous stand broke open mass non-violent grassroots civil rights activism across the Jim Crow South.',
    exam_distinction:
      'Highlight Rosa Parks’s prior NAACP organising experience alongside Jo Ann Robinson’s overnight leaflets to explain why Montgomery worked.',
  },
  {
    id: `${UNIT_ID}_ki_martin_luther_king`,
    name: 'Dr Martin Luther King Jr.',
    role: 'Baptist Minister, SCLC Leader & Chief Voice of Non-Violent Civil Rights',
    lifespan: '1929–1968',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_martin_luther_king.jpg',
    achievements: [
      'Led the 381-day Montgomery Bus Boycott (1955–56) and co-founded the Southern Christian Leadership Conference (SCLC) championing disciplined non-violence.',
      'Exposed Birmingham police brutality in 1963 and delivered "I Have a Dream" before 250,000 marchers in Washington, helping win the 1964 Civil Rights and 1965 Voting Rights Acts.',
      'Awarded the 1964 Nobel Peace Prize before shifting toward northern slums and the Poor People’s Campaign until his April 1968 murder in Memphis.',
    ],
    significance:
      'Moral eloquence and non-violent media strategy forged the vital alliance between street protest and federal civil rights law.',
    exam_distinction:
      'Assess King’s triumphs in 1955–65 alongside his harder struggles in northern ghettos like Chicago and rivalry with Black Power after 1965.',
  },
  {
    id: `${UNIT_ID}_ki_fannie_lou_hamer`,
    name: 'Fannie Lou Hamer',
    role: 'Mississippi Sharecropper, SNCC Organiser & Voting Rights Leader',
    lifespan: '1917–1977',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_fannie_lou_hamer.jpg',
    achievements: [
      'Evicted from her Mississippi plantation cabin in 1962 simply for attempting to register to vote, then brutally beaten in Winona county jail.',
      'Co-founded the Mississippi Freedom Democratic Party (MFDP) and riveted national television audiences with harrowing testimony at the 1964 Democratic Convention.',
      'Organised the 1964 Freedom Summer voter drives and cooperative farms, declaring "I’m sick and tired of being sick and tired".',
    ],
    significance:
      'Embodied the extraordinary courage of working-class southern Black women whose grassroots sacrifices made the 1965 Voting Rights Act unstoppable.',
    exam_distinction:
      'Use Fannie Lou Hamer’s testimony to prove voting terror persisted in Mississippi even AFTER the July 1964 Civil Rights Act passed.',
  },
  {
    id: `${UNIT_ID}_ki_malcolm_x`,
    name: 'Malcolm X',
    role: 'Nation of Islam Spokesperson & Architect of Black Nationalism',
    lifespan: '1925–1965',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_malcolm_x.jpg',
    achievements: [
      'Rose from prison poverty to turn the Nation of Islam into a powerful voice for urban northern Black pride, economic self-help, and shedding slave surnames.',
      'Rejected strict non-violence as humiliating when citizens faced bombs and police clubs, insisting on armed self-defence "by any means necessary".',
      'Broke with Elijah Muhammad in 1964 and founded the Organization of Afro-American Unity after Mecca before being assassinated in Harlem in February 1965.',
    ],
    significance:
      'Challenged integrationist gradualism and laid the intellectual foundation for Stokely Carmichael, the Black Panthers, and Black Power.',
    exam_distinction:
      'Compare Malcolm X’s northern ghetto message cleanly with King’s southern strategy—and note his 1964 shift after visiting Mecca.',
  },
  {
    id: `${UNIT_ID}_ki_betty_friedan`,
    name: 'Betty Friedan',
    role: 'Feminist Writer & Co-Founder of the "National Organization for Women" (NOW)',
    lifespan: '1921–2006',
    entity_type: 'person',
    image: '/images/aqa_america_opportunity/ki_betty_friedan.jpg',
    achievements: [
      'Authored the landmark 1963 bestseller "The Feminine Mystique", naming suburban housewives’ suppressed dissatisfaction as "the problem that has no name".',
      'Co-founded NOW in 1966 with Pauli Murray to lobby Washington, challenge unequal job ads, and enforce Title VII sex-equality protections.',
      'Spearheaded the fifty-thousand-strong August 1970 Women’s Strike for Equality march down Fifth Avenue demanding equal pay and childcare.',
    ],
    significance:
      'Transformed private discontent among educated American women into an organised legal and political campaign for equal citizenship.',
    exam_distinction:
      'Link Friedan and NOW to 1963 Equal Pay, Title IX, and the 1970s ERA battle—while noting Black and working-class women raised distinct economic priorities.',
  },
];

function buildTeacherNotes(rawLesson) {
  const num = Number(rawLesson.num);
  const discussionPrompts = rawLesson.sources.map((s) => `${s.letter}: ${s.discussion_prompt}`).join(' | ');
  const firstSrcCtx = rawLesson.sources[0];
  return {
    primer: `In ${rawLesson.prefix}, pupils examine ${rawLesson.enquiry} Structured around five chronological or thematic stages (${rawLesson.bridges.join(' → ')}), pupils secure explicit causal knowledge before analysing rotated primary evidence (Sources A–E) and AQA Paper 1A exam technique.`,
    curriculum_link: rawLesson.specification_anchor,
    objectives: rawLesson.stages.map((st, idx) => ({
      objective: `${st.title}: ${st.question}`,
      primer: st.level_4,
      question:
        idx === 0
          ? `Class Discussion: Looking at Stage 1 (${st.date}), what immediate pressure forced Americans to respond first?`
          : `Class Discussion: How did ${st.title} shift momentum from Stage ${idx} to the next development?`,
    })),
    delivery_plan: [
      {
        phase: '1. Lesson 1 — Spaced Do Now & Guided Narrative Immersion (Stages 1–3)',
        timing: 'Lesson 1 · 0–25 mins',
        activity:
          'Complete the 10-question prior-lesson Do Now starter in notebooks (strictly testing earlier lessons). Read Narrative Blocks 1–3 aloud together, toggling the interactive dual-coding visual anchor or Era Atlas alongside teacher cold-call Class Discussion checks.',
      },
      {
        phase: '2. Lesson 1 — Chronology Spine & Primary Source Interrogation (Sources A–C)',
        timing: 'Lesson 1 · 25–50 mins',
        activity:
          'Pupils lock Stages 1–3 onto their Verso Chronological Spine (Actor, Trigger, Connective), then interrogate Sources A–C in pairs to establish substance before checking the short model answer.',
      },
      {
        phase: '3. Lesson 2 — Narrative Completion (Stages 4–5) & Remaining Evidence (Sources D–E)',
        timing: 'Lesson 2 · 0–20 mins',
        activity:
          'Complete Narrative Blocks 4–5 and Sources D–E, tracking contrasts between social groups and checking all underlined Tier-3 vocabulary inside the narrative cloze exercise.',
      },
      {
        phase: '4. Lesson 2 — Structured Extended Writing & AQA Paper 1A Calibration',
        timing: 'Lesson 2 · 20–40 mins',
        activity:
          'Model one AQA Paper 1A question (Q1/Q2/Q3 interpretation comparison or Q4/Q5/Q6 extended analysis) using visualiser/Live Board scaffolds before independent timed paragraph drafting.',
      },
      {
        phase: '5. Lesson 2 — Whole-Class Hinge Check & Retrieval Consolidation',
        timing: 'Lesson 2 · 40–50 mins',
        activity: `Conclude with the Four Corners synthesis stance prompt ("${rawLesson.four_corners.prompt}") and rapid Stage-level retrieval quiz checks to seal long-term retention.`,
      },
    ],
    misconceptions: [
      `Avoid compressing ${rawLesson.datesBadge} dates or blending ${rawLesson.prefix} developments into events after 1973.`,
      'Remember AQA Paper 1A rules: Q1 checks Interpretation content ONLY (no provenance); Q2 checks provenance ONLY; Q3 checks own knowledge on BOTH interpretations; Q6 has 0 SPaG and must stick strictly to the TWO printed bullet points without inventing a 3rd factor.',
    ],
    send_adaptation:
      'Use Studio narration audio paired with highlighted [para-ref] cues and single-card Concept Steppers; scaffold Workbook Recto lines using the pre-printed sentence starters before free-writing.',
    stretch_challenge:
      'Evaluate how far experiences within this lesson differed by race, class, region (North vs South/Rural vs Urban), and gender across different social groups.',
    source_context: `${firstSrcCtx.title}: ${firstSrcCtx.context} Class Discussion: ${firstSrcCtx.discussion_prompt} (Additional source prompts: ${discussionPrompts})`,
  };
}

function buildExamPracticeBlock(rawLesson) {
  const num = Number(rawLesson.num);
  const ep = rawLesson.exam_practice || {};
  const partNum = rawLesson.ktNum;
  const pageStart = 2 + (num - 1) * 2;
  const wbBadge = `In Printed Workbook • Page ${pageStart + 1} (Part ${partNum})`;
  const paperCode = 'AQA Paper 1A (8145/1A/D)';
  const questions = [];
  const interpArray = ep.interpretations
    ? [ep.interpretations.interp_a, ep.interpretations.interp_b].filter(Boolean)
    : [];

  if (interpArray.length > 0 && ep.q1) {
    questions.push({
      id: `${UNIT_ID}_l${num}_q1`,
      tariff: '4 marks',
      type: 'aqa_interp_diff_4',
      marks: 4,
      spag_marks: 0,
      paperCode,
      inWorkbook: true,
      workbook_badge: wbBadge,
      question: `Q1. ${ep.q1.question}`,
      interpretations: interpArray,
      prompt: 'Compare the CONTENT and main claims of Interpretation B and Interpretation A directly. Do NOT mention provenance or add outside facts.',
      examiner_tip: 'AQA Paper 1A Q1 marks Content Difference ONLY (target 80–105 words): quote or paraphrase what A claims, contrast with B, and avoid provenance or own knowledge.',
      model: ep.q1.tier_l4,
      scaffolding: [
        'State what Interpretation A argues in 1 clear sentence.',
        'Use "By contrast, Interpretation B argues..." and compare specific claims directly.',
      ],
      model_tiers: extractTierObj({
        tier_1m: {
          title: '1/4 Simple Claim',
          score: '1 / 4 Marks',
          level: 'Level 1 (Simple Identification)',
          text: `<p>${ep.q1.tier_l1}</p>`,
          verdict: 'Level 1 (1/4) — Identifies one surface claim without direct content contrast between A and B.',
        },
        tier_3m: {
          title: '3/4 Clear Contrast',
          score: '3 / 4 Marks',
          level: 'Level 2 (Developed Contrast)',
          text: `<p>${ep.q1.tier_l2}</p>`,
          verdict: 'Level 2 (3/4) — Contrasts content in A and B; add precise claim-for-claim comparison for 4/4.',
        },
        tier_4m: {
          title: '4/4 Grade 9 Exam ★',
          score: '4 / 4 Marks',
          level: 'Point-Marked Full Marks (4 / 4)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q1.tier_l4,
          verdict: 'Level 2 Top (4/4) — Sharp, direct comparison of what Interpretations A and B argue (content only).',
        },
      }),
    });
  }

  if (ep.interpretations && ep.q2) {
    questions.push({
      id: `${UNIT_ID}_l${num}_q2`,
      tariff: '4 marks',
      type: 'aqa_interp_why_4',
      marks: 4,
      spag_marks: 0,
      paperCode,
      inWorkbook: true,
      workbook_badge: wbBadge,
      question: `Q2. ${ep.q2.question}`,
      interpretations: interpArray,
      prompt: 'Focus ONLY on Provenance (who wrote each interpretation, when, for what purpose/audience, or using what evidence).',
      examiner_tip: 'AQA Paper 1A Q2 marks Provenance ONLY (target 85–110 words): explain why BOTH Author A and Author B differ based on role, date, motive, or research base.',
      model: ep.q2.tier_l4,
      scaffolding: [
        'Explain Author A’s role, date, and purpose/audience.',
        'Explain Author B’s contrasting perspective, hindsight, or evidence base.',
      ],
      model_tiers: extractTierObj({
        tier_1m: {
          title: '1/4 Basic Provenance',
          score: '1 / 4 Marks',
          level: 'Level 1 (Simple Provenance)',
          text: `<p>${ep.q2.tier_l1}</p>`,
          verdict: 'Level 1 (1/4) — Mentions basic author/date details without explaining why both viewpoints differ.',
        },
        tier_3m: {
          title: '3/4 Provenance Linked',
          score: '3 / 4 Marks',
          level: 'Level 2 (Explained Provenance)',
          text: `<p>${ep.q2.tier_l2}</p>`,
          verdict: 'Level 2 (3/4) — Links provenance to viewpoint; develop purpose/context of both authors for 4/4.',
        },
        tier_4m: {
          title: '4/4 Grade 9 Exam ★',
          score: '4 / 4 Marks',
          level: 'Level 2 Top (AQA 4/4 Benchmark)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q2.tier_l4,
          verdict: 'Level 2 Top (4/4) — Explains why both authors hold differing views using status, date, audience, and purpose.',
        },
      }),
    });
  }

  if (ep.interpretations && ep.q3) {
    questions.push({
      id: `${UNIT_ID}_l${num}_q3`,
      tariff: '8 marks',
      type: 'aqa_interp_convincing_8',
      marks: 8,
      spag_marks: 0,
      paperCode,
      inWorkbook: true,
      workbook_badge: wbBadge,
      question: `Q3. ${ep.q3.question}`,
      interpretations: interpArray,
      prompt: 'Test BOTH interpretations against your own contextual knowledge and reach a substantiated comparative verdict.',
      examiner_tip: 'AQA Paper 1A Q3 rewards Own Contextual Knowledge ONLY (omitting outside knowledge caps at Level 2, max 4/8; zero provenance marks). Evaluate strengths/limits of BOTH A and B.',
      model: ep.q3.tier_l4,
      scaffolding: [
        'Test Interpretation A’s claims against specific historical facts (strengths & omissions).',
        'Test Interpretation B’s claims against specific historical evidence.',
        'Finish with a decisive comparative verdict stating which is more convincing and why.',
      ],
      model_tiers: extractTierObj({
        tier_2m: {
          title: '2/8 Simple Testing',
          score: '2 / 8 Marks',
          level: 'Level 1 (Basic Comments)',
          text: `<p>${ep.q3.tier_l1}</p>`,
          verdict: 'Level 1 (2/8) — Asserts agreement/disagreement without detailed contextual testing of both interpretations.',
        },
        tier_4m: {
          title: '4/8 One Interpretation / L2 Cap',
          score: '4 / 8 Marks',
          level: 'Level 2 Cap (Max 4/8 Without Balanced Knowledge)',
          text: `<p>${ep.q3.tier_l1} However, only one interpretation is tested against accurate contextual knowledge rather than evaluating both Interpretation A and Interpretation B rigorously.</p>`,
          verdict: 'Level 2 Cap (4/8) — Only tests one interpretation with own knowledge or omits contextual testing (capped at max 4/8).',
        },
        tier_5m: {
          title: '5/8 Developed Knowledge',
          score: '5 / 8 Marks',
          level: 'Level 3 (Substantiated Testing)',
          text: `<p>${ep.q3.tier_l2}</p>`,
          verdict: 'Level 3 (5/8) — Tests claims against accurate own knowledge; add balanced comparative judgement for 8/8.',
        },
        tier_8m: {
          title: '8/8 Grade 9 Exam ★',
          score: '8 / 8 Marks',
          level: 'Level 4 Top (Complex Evaluation)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q3.tier_l4,
          verdict: 'Level 4 Top (8/8) — Tests both Interpretations A and B rigorously against contextual knowledge with a substantiated comparative verdict.',
        },
      }),
    });
  }

  if (ep.q4) {
    questions.push({
      id: `${UNIT_ID}_l${num}_q4`,
      tariff: '4 marks',
      type: 'aqa_describe_4',
      marks: 4,
      spag_marks: 0,
      paperCode,
      inWorkbook: true,
      workbook_badge: wbBadge,
      question: `Q4. ${ep.q4.question}`,
      prompt: 'Write two separate, crisp points (2 × 2 marks): identify a clear problem/feature/change [1m] and back it with specific facts, names, or figures [1m].',
      examiner_tip: 'AQA Paper 1A Q4 rewards speed and precision (target 65–85 words total): two tight two-sentence points are enough for 4/4.',
      model: `<p>${ep.q4.feature1_model}</p><p>${ep.q4.feature2_model}</p>`,
      scaffolding: [
        'One problem/feature/achievement was... [name specific fact, date, or statistic].',
        'A second problem/feature/achievement was... [name specific fact, date, or statistic].',
      ],
      model_tiers: extractTierObj({
        tier_2m: {
          title: '2/4 Basic Identification',
          score: '2 / 4 Marks',
          level: 'Point-Marked (2 / 4 Marks)',
          text: `<p>${ep.q4.feature1_model.split('.')[0]}. ${ep.q4.feature2_model.split('.')[0]}.</p>`,
          verdict: 'Level 1 (2/4) — Identifies two valid points without specific supporting detail.',
        },
        tier_3m: {
          title: '3/4 One Developed + One Basic',
          score: '3 / 4 Marks',
          level: 'Point-Marked (3 / 4 Marks)',
          text: `<p>${ep.q4.feature1_model}</p><p>${ep.q4.feature2_model.split('.')[0]}.</p>`,
          verdict: 'Level 2 (3/4) — Strong first point with facts; add specific historical detail to the second point for 4/4.',
        },
        tier_4m: {
          title: '4/4 Grade 9 Exam ★',
          score: '4 / 4 Marks',
          level: 'Level 2 Top (AQA 4/4 Benchmark)',
          badge: 'Printed Workbook WAGOLL',
          text: `<p><strong>Point 1:</strong> ${ep.q4.feature1_model}</p><p><strong>Point 2:</strong> ${ep.q4.feature2_model}</p>`,
          verdict: 'Level 2 Top (4/4) — Two distinct, factually precise historical points cleanly developed.',
        },
      }),
    });
  }

  if (ep.q5) {
    questions.push({
      id: `${UNIT_ID}_l${num}_q5`,
      tariff: '8 marks',
      type: 'aqa_in_what_ways_8',
      marks: 8,
      spag_marks: 0,
      paperCode,
      inWorkbook: true,
      workbook_badge: wbBadge,
      question: `Q5. ${ep.q5.question}`,
      prompt: 'Explain two or more developed ways lives changed, showing Level 4 complexity across contrasting social groups or over time.',
      examiner_tip: 'AQA Paper 1A Q5 rewards EFFECTS ("in what ways affected")—explaining causes alone earns zero credit! Contrast urban/rural, rich/poor, race, or gender groups for Level 4.',
      model: ep.q5.tier_l4,
      scaffolding: [
        'Paragraph 1: Developed change or impact for one major group with exact evidence.',
        'Paragraph 2: Contrasting impact or experience for another group or later period.',
      ],
      model_tiers: extractTierObj({
        tier_2m: {
          title: '2/8 Simple Description',
          score: '2 / 8 Marks',
          level: 'Level 1 (General Statements)',
          text: `<p>${ep.q5.tier_l1}</p>`,
          verdict: 'Level 1 (2/8) — Simple statements; develop specific evidence and contrast social groups for Level 4.',
        },
        tier_5m: {
          title: '5/8 Developed Explanation',
          score: '5 / 8 Marks',
          level: 'Level 3 (Developed Analysis)',
          text: `<p>${ep.q5.tier_l2}</p>`,
          verdict: 'Level 3 (5/8) — Explains clear impacts with specific facts; show variation across groups or time for 8/8.',
        },
        tier_8m: {
          title: '8/8 Grade 9 Exam ★',
          score: '8 / 8 Marks',
          level: 'Level 4 Top (Complex Impact)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q5.tier_l4,
          verdict: 'Level 4 Top (8/8) — Complex explanation demonstrating how impacts varied across contrasting American groups and over time.',
        },
      }),
    });
  }

  if (ep.q6) {
    questions.push({
      id: `${UNIT_ID}_l${num}_q6`,
      tariff: '12 marks (0 SPaG)',
      type: 'aqa_two_bullets_12',
      marks: 12,
      spag_marks: 0,
      paperCode,
      inWorkbook: true,
      workbook_badge: wbBadge,
      question: `Q6. ${ep.q6.question}`,
      stimulus: ep.q6.bullets || [],
      bullet_points: ep.q6.bullets || [],
      prompt: 'Substantiate BOTH printed bullet points in depth (ignoring either bullet caps at Level 2, max 6/12). Explain how they interacted and reach a comparative verdict.',
      examiner_tip: 'AQA Paper 1A Q6 (12m • 0 SPaG): substantiating only ONE printed bullet caps your mark at Level 2 (max 6/12)! Evaluate both bullets, link them, and deliver a verdict.',
      model: ep.q6.tier_l4,
      scaffolding: [
        `Paragraph 1: Explain "${(ep.q6.bullets || ['Bullet 1'])[0]}" with precise dates and outcomes.`,
        `Paragraph 2: Explain "${(ep.q6.bullets || ['Bullet 2'])[1]}" and show how it interacted with Bullet 1.`,
        'Paragraph 3: Weigh relative importance directly and state which was more decisive overall.',
      ],
      model_tiers: extractTierObj({
        tier_3m: {
          title: '3/12 Basic Narrative',
          score: '3 / 12 Marks',
          level: 'Level 1 (Basic Statements)',
          text: `<p>${ep.q6.tier_l1}</p>`,
          verdict: 'Level 1 (3/12) — Describes surface facts without analytical links to the question or balanced two-bullet evaluation.',
        },
        tier_6m: {
          title: '6/12 One-Sided / Partial',
          score: '6 / 12 Marks',
          level: 'Level 2 Cap / Partial (Max 6/12 If One-Sided)',
          text: `<p>${ep.q6.tier_l2}</p>`,
          verdict: 'Level 2–3 (6/12) — Explains key evidence; substantiate BOTH printed bullets and weigh their link in a decisive conclusion.',
        },
        tier_12m: {
          title: '12/12 Grade 9 Exam ★',
          score: '12 / 12 Marks',
          level: 'Level 4 Top (Sustained Judgement)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q6.tier_l4,
          verdict: 'Level 4 Top (12/12, 0 SPaG) — Substantiates both printed bullet points in depth, explains their causal interaction, and reaches a decisive comparative judgement.',
        },
      }),
    });
  }

  const hasInterp = Boolean(ep.interpretations && ep.q1);
  return {
    type: hasInterp ? 'aqa_interpretations_and_extended' : 'aqa_knowledge_and_extended',
    title: `AQA GCSE (9–1) Paper 1 Sec A (8145/1A/D) Exam Practice (${rawLesson.prefix} • Printed Workbook pp. ${pageStart}–${pageStart + 1})`,
    tariff: hasInterp
      ? 'Q1 Diff (4m) + Q2 Why (4m) + Q3 Convincing (8m) + Q4 Describe (4m) + Q6 Essay (12m)'
      : 'Q4 Describe Two (4m) + Q5 In What Ways (8m) + Q6 Two-Bullet Essay (12m)',
    interpretations: ep.interpretations ? [ep.interpretations.interp_a, ep.interpretations.interp_b] : [],
    questions,
  };
}

function buildLessonObject(raw) {
  const num = Number(raw.num);
  const lessonId = raw.id;
  const slug = `${UNIT_ID}_lesson_${num}`;

  const narrative_blocks = raw.stages.map((st, idx) => {
    const htmlBody = st.paragraphs.map((p) => `<p class="prose-p">${p}</p>`).join('');
    const block = {
      stage: st.stage,
      act: st.stage,
      type: 'narrative',
      title: st.title,
      theme_heading: st.title,
      act_title: `Stage ${st.stage}: ${st.title} — ${st.question}`,
      paragraphs: st.paragraphs,
      text: htmlBody,
      content: htmlBody,
      level_4: st.level_4,
      isReversed: idx % 2 === 1,
    };
    if (st.image) {
      block.image = normalizeImagePath(st.image);
      block.image_alt = st.image_alt;
      block.caption = st.caption;
    }
    if (st.concept_widget) {
      block.concept_widget = st.concept_widget;
    }
    return block;
  });

  const workbook_stages = raw.stages.map((st, idx) => ({
    stage: st.stage,
    step: st.stage,
    date: st.date,
    para_ref: `[${st.stage}.1–${st.stage}.2]`,
    title: st.title,
    heading: st.question,
    question: st.question,
    questionHeading: st.question,
    actor: st.actor,
    tag: st.tag,
    trigger: st.trigger,
    desc: st.desc,
    connective: st.connective,
    prose_hash: hashText(narrative_blocks[idx].text),
  }));

  const causal_domino_spine = {
    title: raw.title,
    subtitle: raw.enquiry,
    stages: workbook_stages.map((ws) => ({
      step: ws.step,
      date: ws.date,
      para_ref: ws.para_ref,
      title: ws.title,
      actor: ws.actor,
      tag: ws.tag,
      trigger: ws.trigger,
      desc: ws.desc,
      connective: ws.connective,
      questionHeading: ws.questionHeading,
    })),
  };

  const sources = raw.sources.map((src) => {
    const out = {
      id: `${UNIT_ID}_l${num}_src_${src.letter.toLowerCase()}`,
      letter: src.letter,
      title: `Source ${src.letter}: ${src.title}`,
      type: src.type,
      provenance: src.provenance,
      question_badge: src.question_badge,
      enquiry_question: src.question,
      question: src.question,
      model_answer: src.model_answer,
      context: src.context,
      discussion_prompt: src.discussion_prompt,
    };
    if (src.type === 'image') {
      out.image = normalizeImagePath(src.image);
      out.image_alt = src.image_alt;
      out.caption = src.caption;
    } else {
      out.quote = src.quote;
    }
    return out;
  });

  const vocab = raw.vocab.map((v, i) => ({
    id: `${UNIT_ID}_l${num}_v${i + 1}`,
    term: v.term,
    definition: v.definition,
  }));

  const do_now = {
    type: 'questions',
    derived_from_prev: num > 1,
    ...(num === 1 ? { is_baseline: true } : {}),
    items: raw.do_now.map((d, i) => ({
      id: `${UNIT_ID}_l${num}_dn${i + 1}`,
      stage: d.stage,
      question: d.question,
      answer: d.answer,
      explanation: d.explanation,
    })),
  };

  const quiz = raw.quiz.map((q, i) => ({
    id: `${UNIT_ID}_l${num}_q${i + 1}`,
    stage: q.stage,
    q: q.q,
    question: q.q,
    options: q.options,
    a: q.a,
    answer: q.a,
    explanation: q.explanation,
  }));

  const VSS_SHORT_HEADINGS = {
    1: [
      'Henry Ford & Mass Production',
      'Consumerism & Hire Purchase',
      'Republican Boom Policies',
      'Farmers & Old Industries Left Behind',
      'Deepening Wealth Inequality',
    ],
    2: [
      'The Jazz Age, Cinema & ‘Talkies’',
      'Radio, Sport & the Motor Car',
      'The Vote & Urban Jobs for Women',
      '‘Flappers’ & Urban Social Freedom',
      'Flappers vs Rural Reality',
    ],
    3: [
      '18th Amendment & Volstead Act',
      'Speakeasies, Bootleggers & Moonshine',
      'Weak Enforcement & Police Bribery',
      'Al Capone & Organised Gangsterism',
      'Why Prohibition Failed (1933)',
    ],
    4: [
      'The Red Scare & Palmer Raids',
      '1921 & 1924 Immigration Quotas',
      'The Trial of Sacco and Vanzetti',
      'Jim Crow, Lynching & Great Migration',
      'Revival of the Ku Klux Klan',
    ],
    5: [
      'Speculation, Margin Debt & Cracks',
      'Black Tuesday & Bank Failures',
      'Breadlines & Hoovervilles',
      'Farm Foreclosures & the Dust Bowl',
      'Hoover, Bonus Army & 1932 Election',
    ],
    6: [
      'Hundred Days & Fireside Chats',
      'Immediate Relief: CCC, FERA & CWA',
      'Recovery: The AAA, NRA & TVA',
      'Second New Deal: WPA & Wagner Act',
      'Social Security & Long-Term Reform',
    ],
    7: [
      'Workers, Unions & Ongoing Hardship',
      'Women & African Americans',
      'Indigenous Americans & 1934 Act',
      'Critics: Long, Coughlin & Business',
      'The Supreme Court Showdown',
    ],
    8: [
      '1930s Escapism: Cinema & Comics',
      'Radio, Jazz & Swing Music',
      'Lend-Lease & Wartime Recovery',
      'Women on the Wartime Home Front',
      'African Americans & ‘Double V’',
    ],
    9: [
      'Post-War Boom & Consumer Society',
      'Suburbs, Levittown & American Dream',
      'Teenagers & Rock ’n’ Roll Culture',
      'Second Red Scare, HUAC & Rosenbergs',
      'McCarthyism & Its Downfall (1954)',
    ],
    10: [
      'Brown v. Board & Emmett Till',
      'Montgomery Boycott & Little Rock',
      'Sit-Ins & the 1961 Freedom Rides',
      'Birmingham & March on Washington',
      'Selma & the 1964–65 Rights Acts',
    ],
    11: [
      'Malcolm X & the Nation of Islam',
      'Watts, Detroit & the Kerner Report',
      'Stokely Carmichael & ‘Black Power’',
      'Black Panthers & Community Survival',
      '1968 Mexico Olympics & Legacy',
    ],
    12: [
      'John F. Kennedy’s ‘New Frontier’',
      'LBJ’s ‘Great Society’ & Medicare',
      'Head Start & Great Society Limits',
      'Betty Friedan, Equal Pay & NOW',
      'ERA, Roe v. Wade (1973) & Limits',
    ],
  };

  const numPad = String(num).padStart(2, '0');
  const shortHeads = VSS_SHORT_HEADINGS[num] || [];
  const stageCards = raw.stages.map((st, idx) => ({
    badge: `Stage ${st.stage}`,
    heading: shortHeads[idx] || st.title.slice(0, 36).trim(),
    date: st.date,
    img: normalizeImagePath(st.image || st.vss_img || raw.banner_image),
    mode: 'contain',
    stat: st.vss_stat,
    html: st.vss_html,
    spoken: `${st.title}. ${stripTags(st.vss_html)}`,
    question: st.question,
    prose_hash: hashText(narrative_blocks[idx].text),
  }));

  const examOutcomeCard = {
    badge: 'Stage 6',
    heading: `${raw.prefix} Exam Link`,
    date: `AQA 8145/1A/D • ${raw.prefix}`,
    img: normalizeImagePath(raw.banner_image),
    mode: 'caviglioli_svg',
    isOutcome: true,
    svgConfig: {
      type: 'flow',
      kicker: `AQA 8145/1A/D • ${raw.prefix} EXAM ROUTE`,
      steps: [
        { label: 'Q1–Q3 (16m)', sub1: 'Compare & test', sub2: 'Interpretations A/B' },
        { label: 'Q4–Q5 (12m)', sub1: 'Describe (4m)', sub2: 'Affected lives (8m)' },
        { label: 'Q6 (12m)', sub1: 'Weigh 2 bullets', sub2: 'Sustained verdict' },
      ],
    },
    stat: 'AQA 1A • Q1–Q3 Interps (16m) + Q4–Q6 Knowledge (24m)',
    html: `For AQA Paper 1 Sec A, connect <strong>${stageCards[0].heading}</strong> through to <strong>${stageCards[4].heading}</strong> across contrasting social groups.`,
    spoken: `Exam Link for ${raw.prefix}. Connect ${stageCards[0].heading} through to ${stageCards[4].heading} across contrasting social groups.`,
  };

  const visual_story_sheet = {
    id: `${UNIT_ID}_vss_${numPad}`,
    unitId: UNIT_ID,
    lessonNum: num,
    lessonCode: raw.prefix,
    ktBadge: `Part ${raw.prefix.replace(/^KT\s+/, '')} • ${raw.prefix}`,
    topicLabel: raw.topicLabel,
    datesBadge: raw.datesBadge,
    title: raw.title.replace(/^KT\s+\d+\.\d+:\s*/, ''),
    spokenTitle: `${raw.prefix}: ${raw.title.replace(/^KT\s+\d+\.\d+:\s*/, '')}. ${raw.enquiry}`,
    enquiry: raw.enquiry,
    bridges: raw.bridges,
    cards: [...stageCards, examOutcomeCard],
    takeaway: `Across ${raw.datesBadge}: ${raw.stages[4].level_4}`,
    spokenTakeaway: `Across ${raw.datesBadge}: ${raw.stages[4].level_4}`,
    vocab: raw.vocab.map((v) => ({ term: v.term, def: v.definition })),
    audioEnabled: false,
    webSpeechFallback: 'en-GB',
    htmlUrl: `/units/${UNIT_ID}/visual_sheets/lesson_${numPad}_visual_story.html`,
    num: numPad,
    provenanceNote:
      'Visual plates cleared under Public Domain / CC0 / US Federal Government Public Domain (see Master Provenance Register).',
  };

  return {
    id: lessonId,
    slug,
    alias_ids: [lessonId, slug],
    unitId: UNIT_ID,
    key_topic: raw.topicLabel,
    prefix: raw.prefix,
    thematic_strand: raw.thematic_strand,
    title: raw.title,
    enquiry: raw.enquiry,
    enquiryQuestion: raw.enquiry,
    enquiry_question: raw.enquiry,
    specification_anchor: raw.specification_anchor,
    card_image: normalizeImagePath(raw.banner_image),
    card_position: 'center center',
    banner: {
      image: normalizeImagePath(raw.banner_image),
      caption: raw.banner_caption,
    },
    banner_image: normalizeImagePath(raw.banner_image),
    hero_image: normalizeImagePath(raw.banner_image),
    cameo_image: normalizeImagePath(raw.cameo_image),
    cameo_caption: raw.cameo_caption,
    learning_objective: raw.learning_objective,
    learning_objectives: raw.stages.map((st) => `${st.title}: ${st.question}`),
    narrative_blocks,
    workbook_stages,
    causal_domino_spine,
    sources,
    vocab,
    vocab_cloze_text: raw.vocab_cloze_text,
    do_now,
    quiz,
    exam_practice: buildExamPracticeBlock(raw),
    teacher_notes: buildTeacherNotes(raw),
    visual_story_sheet,
    four_corners: raw.four_corners,
    extra_videos: [],
  };
}

function assertIntraLessonUniqueness(lessons) {
  const dupes = [];
  for (const l of lessons) {
    const layer2 = new Set();
    for (const b of l.narrative_blocks) {
      if (b.image) layer2.add(b.image);
    }
    const srcImages = new Set();
    for (const s of l.sources) {
      if (!s.image) continue;
      if (layer2.has(s.image)) {
        dupes.push(`${l.id} Source ${s.letter} duplicates Layer 2 image: ${s.image}`);
      }
      if (srcImages.has(s.image)) {
        dupes.push(`${l.id} Source ${s.letter} duplicates another Source image: ${s.image}`);
      }
      srcImages.add(s.image);
    }
  }
  if (dupes.length) {
    throw new Error(`Intra-lesson image duplication detected:\n - ${dupes.join('\n - ')}`);
  }
}

function buildRightsSidecar(unit) {
  const seen = new Set();
  const records = [];
  const registerImg = (imgPath, contextLabel) => {
    if (!imgPath) return;
    const clean = imgPath.startsWith('/') ? imgPath : `/${imgPath}`;
    if (seen.has(clean)) return;
    seen.add(clean);
    const meta = PROVENANCE_MAP[clean];
    if (!meta) {
      throw new Error(`Missing provenance metadata for image: ${clean} (used in ${contextLabel})`);
    }
    if (!meta.commercial_use_permitted) {
      throw new Error(`Image not cleared for commercial use: ${clean} (${meta.rights_tier})`);
    }
    records.push({
      file: clean,
      unit_id: UNIT_ID,
      context: contextLabel,
      ...meta,
    });
  };

  registerImg(unit.cover_image, 'Unit Cover');
  for (const ki of unit.key_individuals) registerImg(ki.image, `Key Individual: ${ki.name}`);
  for (const l of unit.lessons) {
    registerImg(l.banner_image, `${l.id} Banner`);
    registerImg(l.cameo_image, `${l.id} Cameo`);
    l.narrative_blocks.forEach((b, i) => registerImg(b.image, `${l.id} Block ${i + 1}`));
    l.sources.forEach((s) => registerImg(s.image, `${l.id} Source ${s.letter}`));
    l.visual_story_sheet.cards.forEach((c, i) => registerImg(c.img, `${l.id} Visual Sheet Card ${i + 1}`));
  }
  return {
    unit_id: UNIT_ID,
    generated_at: new Date().toISOString(),
    total_assets: records.length,
    commercial_clearance_verified: true,
    assets: records,
  };
}

function main() {
  const rawLessons = [...KT1_LESSONS, ...KT2_LESSONS, ...KT3_LESSONS];
  if (rawLessons.length !== 12) {
    throw new Error(`Expected 12 lessons, found ${rawLessons.length}`);
  }

  const lessons = rawLessons.map(buildLessonObject);
  assertIntraLessonUniqueness(lessons);

  const unit = {
    id: UNIT_ID,
    title: 'America, 1920–1973: Opportunity and inequality',
    subtitle: 'AQA GCSE (9–1) Paper 1 Section A • Period Study Option AD (8145/1A/D)',
    enquiry:
      'Who gained and who struggled inside the United States between the 1920s Boom, the Great Depression, the Post-War Dream, Civil Rights, and 1973?',
    enquiry_question:
      'Boom, Bust, and Civil Rights: How far did opportunity and equality expand in America (1920–1973)?',
    period: '1920–1973',
    edition: '2026 Gold Standard Edition',
    category: 'GCSE History • AQA Paper 1 Section A Period Study',
    keyStage: 'KS4',
    key_stage: 'GCSE',
    yearGroup: 'Years 10–11',
    year_group: 'Years 10–11',
    exam_board: 'AQA GCSE (9–1) History (8145/1A/D)',
    specification_file: 'aqa_8145_america_opportunity.json',
    non_endorsement_notice: NON_ENDORSEMENT_NOTICE,
    desc: 'Boom, Bust, and Civil Rights: How far did opportunity and equality expand in America (1920–1973)?',
    icon: 'fa-landmark',
    color: '#1e3a8a',
    bg: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #b45309 100%)',
    cover_image: '/images/aqa_america_opportunity/unit_cover_america_opportunity.jpg',
    cover_caption:
      'Quarter of a million citizens converging on Washington DC in August 1963 to claim civil rights, jobs, and equality in modern America (NARA, Public Domain).',
    homepage_background: '/images/aqa_america_opportunity/unit_cover_america_opportunity.jpg',
    thematic_strands: [
      { id: 'boom_divide', label: '1920s Boom, Culture & Division (1920–1929)', color: '#b45309' },
      { id: 'bust_new_deal', label: 'Great Depression, New Deal & War Recovery (1929–1945)', color: '#059669' },
      { id: 'affluence_rights', label: 'Affluence, Civil Rights & Black Power (1945–1970)', color: '#0284c7' },
      { id: 'welfare_feminism', label: 'Great Society & Second-Wave Feminism (1960–1973)', color: '#7c3aed' },
    ],
    lesson_reflection: {
      prompt:
        'Across 1920 to 1973, what did most to expand real opportunity and equality inside the United States?',
      criteria: [
        'Federal Government Action (New Deal, Civil Rights Acts, Great Society)',
        'Economic Shifts (1920s Consumer Boom vs WWII Mobilisation)',
        'Grassroots Campaigns (Civil Rights, Black Power, Women’s Movement)',
      ],
    },
    groupings: [
      {
        id: 'kt1',
        title: 'Part 1 (KT1): American People and the ‘Boom’, 1920–1929',
        subtitle: 'Economic Boom, Farmers & Old Industries, Roaring Twenties, Prohibition & Divided Society',
        lesson_ids: [
          `${UNIT_ID}_l01`,
          `${UNIT_ID}_l02`,
          `${UNIT_ID}_l03`,
          `${UNIT_ID}_l04`,
        ],
      },
      {
        id: 'kt2',
        title: 'Part 2 (KT2): Bust — Depression and New Deal, 1929–1945',
        subtitle: 'Wall Street Crash, Hoover, FDR Alphabet Agencies, Critics, 1930s Culture & WWII Recovery',
        lesson_ids: [
          `${UNIT_ID}_l05`,
          `${UNIT_ID}_l06`,
          `${UNIT_ID}_l07`,
          `${UNIT_ID}_l08`,
        ],
      },
      {
        id: 'kt3',
        title: 'Part 3 (KT3): Post-War America, 1945–1973',
        subtitle: 'Suburbs & McCarthyism, Civil Rights Movement, Malcolm X & Black Power, Great Society & Feminism',
        lesson_ids: [
          `${UNIT_ID}_l09`,
          `${UNIT_ID}_l10`,
          `${UNIT_ID}_l11`,
          `${UNIT_ID}_l12`,
        ],
      },
    ],
    workbooks: [
      {
        id: `${UNIT_ID}_wb_master`,
        title: 'Complete Course Pupil Workbook (Parts 1–3 • 32 Pages)',
        url: `/pdfs/${UNIT_ID}_pupil_workbook.pdf`,
        markscheme_url: `/pdfs/${UNIT_ID}_pupil_workbook_markscheme.pdf`,
      },
    ],
    mock_exams: [
      {
        id: `${UNIT_ID}_mastery_full`,
        title: 'Mastery Exam Pack (3 × Full 40-Mark AQA 8145/1A/D Mocks + Mark Schemes & Level 4 WAGOLLs)',
        url: `/pdfs/${UNIT_ID}_mastery_pack_FULL.pdf`,
      },
      {
        id: `${UNIT_ID}_mock_1`,
        title: 'AQA Paper 1 Sec A (8145/1A/D) Summative Mock Paper 1 (40 Marks)',
        url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_1_paper.pdf`,
        markscheme_url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_1_markscheme.pdf`,
      },
      {
        id: `${UNIT_ID}_mock_2`,
        title: 'AQA Paper 1 Sec A (8145/1A/D) Summative Mock Paper 2 (40 Marks)',
        url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_2_paper.pdf`,
        markscheme_url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_2_markscheme.pdf`,
      },
      {
        id: `${UNIT_ID}_mock_3`,
        title: 'AQA Paper 1 Sec A (8145/1A/D) Summative Mock Paper 3 (40 Marks)',
        url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_3_paper.pdf`,
        markscheme_url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_3_markscheme.pdf`,
      },
    ],
    key_individuals: KEY_INDIVIDUALS,
    lessons,
  };

  // Sanity guard: zero forbidden strings inside unit payload
  const serialized = JSON.stringify(unit);
  const bannedRe = new RegExp('\\b(Edexcel|Pearson|1HI0|' + 'Meon' + 'cross)\\b', 'i');
  const hit = serialized.match(bannedRe);
  if (hit) {
    throw new Error(`Forbidden string detected in built unit JSON: "${hit[0]}"`);
  }

  const rightsSidecar = buildRightsSidecar(unit);

  const outPaths = [
    path.join(ROOT, 'data', `${UNIT_ID}.json`),
    path.join(ROOT, 'public', 'data', `${UNIT_ID}.json`),
  ];
  for (const p of outPaths) {
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, serialized, 'utf8');
  }

  const jsContent = `// Auto-generated canonical unit data for ${UNIT_ID}\nwindow.UNIT_DATA = ${serialized};\n`;
  const jsPaths = [
    path.join(ROOT, 'units', UNIT_ID, 'data.js'),
    path.join(ROOT, 'public', 'units', UNIT_ID, 'data.js'),
  ];
  for (const p of jsPaths) {
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, jsContent, 'utf8');
  }

  const rightsPath = path.join(ROOT, 'data', 'rights', `${UNIT_ID}_rights.json`);
  fs.mkdirSync(path.dirname(rightsPath), { recursive: true });
  fs.writeFileSync(rightsPath, JSON.stringify(rightsSidecar, null, 2), 'utf8');

  console.log(`✅ Built ${UNIT_ID}: ${lessons.length} lessons, ${lessons.reduce((a, b) => a + b.workbook_stages.length, 0)} stages, ${lessons.reduce((a, b) => a + b.quiz.length, 0)} MCQs, ${KEY_INDIVIDUALS.length} key individuals, ${rightsSidecar.total_assets} verified commercial assets.`);
}

main();
