/**
 * scripts/render_aqa_germany_workbooks.cjs
 *
 * Compiles the 32-Page (8 folded A3 sheets) Golden-Template Pupil Workbook for
 * AQA GCSE (9–1) History Paper 1 Section A (8145/1A/B):
 * Germany, 1890–1945: Democracy and Dictatorship.
 *
 * Exact 32-Page Saddle-Stitch Architecture:
 *  - Page 1:       Full-Colour Balanced Front Cover (Berlin Dec 1918 Democracy Rally, AQA 8145/1A/B Spec PLC, 6-Cell Q1–Q6 Guide Strip)
 *  - Pages 2–25:   12 Double-Page Enquiry Spreads (Verso 5-Stage Chronological Spine + Worked Stage 1 on P2 ONLY;
 *                  Recto AQA Q1/Q2/Q3 Interpretations on Even Lessons, AQA Q4+Q5 / Q4+Q6 on Odd Lessons)
 *  - Pages 26–27:  Open Center-Spine Master Revision Mind-Map Canvas (12 Turning Points, 1890–1945)
 *  - Pages 28–29:  Master Chronology, Causation & AQA Q4/Q5 Consolidation Workout
 *  - Pages 30–31:  Closed-Book Unscaffolded AQA Paper 1A Mini-Mock (20 Marks: Q1 4m + Q2 4m + Q6 12m, 0 SPaG) + DIRT
 *  - Page 32:      Standard Back Cover (14-Row Progress & Mark Tracker, Hub QR, AQA Non-Endorsement Notice)
 *
 * Enforces:
 *  - Pure #000000 monochrome interior (Pages 2–31)
 *  - Uniform 8.5mm handwriting line pitch across Verso & Recto
 *  - Zero school identifiers (strictly The History Revision Hub / school-brand-target)
 *  - 0px overflow via check_overflows.cjs --strict + exact 32-page Skia pdf-parse gate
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
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\2d8e810b-9545-4e6c-bda0-73ffc9339b60\\scratch\\print_previews';

const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'aqa_germany.json'), 'utf8'));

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

// Reuse exact proven Golden-Template CSS from the master workbook stylesheet
const cmeGoldenSrc = fs.readFileSync(path.join(ROOT, 'scripts', 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract GOLDEN_STYLE from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0];

const RAW_LESSON_VOCAB_10 = {
  0: ['Kaiser Wilhelm II', 'Reichstag', 'Prussian militarism', 'Industrialisation', 'SPD (1912)', 'Trade unions', 'Weltpolitik', 'Admiral Tirpitz', 'Five Navy Laws', 'HMS Dreadnought'],
  1: ['British blockade', '400,000 deaths', 'Kiel Mutiny', 'Abdication (9 Nov)', 'Friedrich Ebert', 'Armistice (11 Nov)', 'Dolchstoss myth', 'November Criminals', 'Weimar Assembly', 'Women’s vote'],
  2: ['Proportional Rep.', 'Article 48', 'Treaty of Versailles', 'War Guilt (231)', '£6.6bn Reparations', 'Spartacists (1919)', 'Kapp Putsch (1920)', 'Ruhr Occupation', 'Hyperinflation', 'Munich Putsch'],
  3: ['Gustav Stresemann', 'Rentenmark', 'Dawes Plan (1924)', 'Young Plan (1929)', 'Locarno Pact', 'League of Nations', 'Kellogg-Briand', 'Bauhaus & Cinema', 'Traditionalists', 'Volcano warning'],
  4: ['Wall Street Crash', 'US Loan Recalls', '1931 Bank Runs', '6m Unemployed', 'Homelessness', 'Hermann Müller', 'Heinrich Brüning', 'Hunger Chancellor', 'Article 48 (66)', 'Reichstag (13 days)'],
  5: ['25-Point Programme', 'Work and Bread', 'Joseph Goebbels', 'Hitler Over Germany', 'SA Stormtroopers', 'Middle-class voters', 'Northern farmers', 'Big business', 'KPD (100 seats)', 'Fear of Communism'],
  6: ['July 1932 (230)', 'Franz von Papen', '512–42 No-Conf.', 'Nov 1932 (196)', 'Party bankruptcy', 'Kurt von Schleicher', 'Cologne Deal', 'Backstairs intrigue', 'Paul von Hindenburg', '30 January 1933'],
  7: ['Reichstag Fire', 'Fire Decree (Feb)', 'Enabling Act', '444–94 Vote', 'Gleichschaltung', 'Union/Party Bans', 'Ernst Röhm', 'Long Knives (1934)', 'Führer (Aug 1934)', 'Army Oath'],
  8: ['Autobahns & RAD', 'Hjalmar Schacht', 'Four-Year Plan', 'Rearmament', 'DAF & KdF', 'Wartime Rationing', '1943 Total War', '7m Forced Workers', 'Hamburg & Dresden', 'Eastern Refugees'],
  9: ['Kinder, Küche, Kirche', 'Marriage Loans', 'Mother’s Cross', '1943 Women Reversal', 'Nazi Curriculum', 'Hitler Youth (HJ)', 'League of Maidens', '1933 Concordat', 'Reich Church', 'Confessional Church'],
  10: ['Eugenics & T4', 'Roma, Sinti & Gay', '1933 Boycott', 'Nuremberg Laws', 'Kristallnacht', 'Kindertransport', 'Polish Ghettos', 'Einsatzgruppen', 'Wannsee (Jan 1942)', 'Final Solution'],
  11: ['Himmler & SS', 'Gestapo Informers', 'People’s Courts', 'Volksempfänger', '1936 Olympics', 'Edelweiss Pirates', 'Swing Youth', 'Dietrich Bonhoeffer', 'White Rose (1943)', 'July Bomb Plot'],
};

const SHUFFLE_ORDER = [5, 1, 8, 3, 0, 9, 4, 2, 7, 6];
function getShuffledVocab10(idx) {
  const raw = RAW_LESSON_VOCAB_10[idx] || [];
  return SHUFFLE_ORDER.map((i) => raw[i]).filter(Boolean);
}

const PART_SPEC_SUMMARY = [
  {
    part: 'Part 1 (KT1) • Germany & the Growth of Democracy, 1890–1929 (Enquiries 1–4)',
    bullets:
      'Kaiser Wilhelm II, industrialisation, socialism & Navy Laws • Impact of WWI, Kiel Mutiny, abdication & Weimar birth • Constitution, Versailles, Spartacists, Kapp, Ruhr, hyperinflation & Munich Putsch • Stresemann: Rentenmark, Dawes/Young, Locarno, League & Weimar culture.',
  },
  {
    part: 'Part 2 (KT2) • Germany & the Depression, 1929–1934 (Enquiries 5–8)',
    bullets:
      'Wall Street Crash, 6m unemployed, homelessness & failure of Weimar governments (Brüning, Article 48) • Appeal of Hitler, Goebbels’s propaganda, SA violence, KPD growth & fear of Communism • 1932 deadlock, Papen/Hindenburg backstairs intrigue (Jan 1933) • Reichstag Fire, Enabling Act, Gleichschaltung, Night of the Long Knives & Führer.',
  },
  {
    part: 'Part 3 (KT3) • The Experiences of Germans under the Nazis, 1933–1945 (Enquiries 9–12)',
    bullets:
      'Economy (public works, Schacht, Four-Year Plan, DAF/KdF) & impact of WWII (rationing, Total War, bombing, refugees) • Women, youth/education (HJ/BDM) & Christian churches • Racial policy, eugenics/T4, Nuremberg Laws, Kristallnacht, ghettos, Einsatzgruppen & Final Solution • Police state, propaganda, 1936 Olympics & German opposition (Edelweiss Pirates, Swing Youth, White Rose, July Bomb Plot).',
  },
];

const CENTREFOLD_DATA = {
  leftNodes: [
    { num: 1, date: '1890–1912', title: 'Kaiser Rule & Navy Laws', part: 'Part 1.1', leftCue: 'Industrial Boom & 110 SPD Seats', rightCue: '5 Navy Laws, Debt & Entente', teacherLeft: 'Rapid Ruhr steel growth expanded urban workers and trade unions, lifting the SPD to 110 Reichstag seats by 1912.', teacherRight: 'Tirpitz’s five Navy Laws pushed imperial debt to 5 billion marks and alarmed Britain into the Triple Entente.' },
    { num: 2, date: 'OCT–NOV 1918', title: 'Kiel Mutiny & Abdication', part: 'Part 1.2', leftCue: '400k Blockade Deaths & Mutiny', rightCue: 'Republic & False Dolchstoss Myth', teacherLeft: 'Two million dead soldiers, 400,000 blockade deaths, and Kiel sailors refusing a suicidal mission ended imperial rule.', teacherRight: 'Wilhelm II abdicated (9 Nov); civilians signed the 11 Nov armistice, leaving Weimar smeared by the Dolchstoss lie.' },
    { num: 3, date: '1919–1923', title: 'Versailles, Revolts & Ruhr', part: 'Part 1.3', leftCue: 'PR, Art. 48, £6.6bn & Putsches', rightCue: '200bn-Mark Bread & Munich Trial', teacherLeft: 'Versailles’s Diktat, Spartacists (1919), and Kapp Putsch (1920) shook Weimar alongside French Ruhr occupation.', teacherRight: 'Printing marks wiped out middle-class savings; Hitler’s failed Munich Putsch won him national publicity in 1924.' },
    { num: 4, date: '1923–1929', title: 'Stresemann & Weimar Culture', part: 'Part 1.4', leftCue: 'Rentenmark, Dawes & Locarno', rightCue: 'Bauhaus vs ‘Dancing on Volcano’', teacherLeft: 'Rentenmark, 800m-mark US Dawes loans, Locarno (1925), League entry (1926), and Young Plan rebuilt confidence.', teacherRight: 'Berlin led Europe in cinema and Bauhaus, yet farmers struggled and reliance on short-term US loans stayed deadly.' },
    { num: 5, date: '1929–1932', title: 'Wall Street Crash & Art. 48', part: 'Part 2.1', leftCue: 'Loan Recalls, Banks & 6m Jobless', rightCue: 'Brüning Cuts & 66 Decrees (1932)', teacherLeft: 'American loan recalls sank output 40%, shuttered banks (1931), and drove 6 million Germans into poverty.', teacherRight: 'Müller’s coalition split; Brüning slashed benefits using 66 Article 48 decrees as parliament met only 13 days.' },
    { num: 6, date: '1930–NOV 32', title: 'Nazi Appeal, SA & KPD Fear', part: 'Part 2.2', leftCue: 'Goebbels Flights & 400k SA Men', rightCue: '230 Peak (Jul) → 196 Dip (Nov)', teacherLeft: 'Hitler’s oratory, modern campaigns, and fear of a 100-seat KPD rallied farmers, shopkeepers, and tycoons.', teacherRight: 'Nazis peaked at 230 seats in July 1932 yet slipped to 196 and near-bankruptcy by November—short of a majority.' },
  ],
  rightNodes: [
    { num: 7, date: '4–30 JAN 1933', title: 'Backstairs Deal & Chancellor', part: 'Part 2.3', leftCue: 'Papen’s Cologne Plot & Hindenburg', rightCue: '30 Jan Cabinet & Prussian Police', teacherLeft: 'Ousted by Schleicher, Franz von Papen secretly backed Hitler in Cologne and promised Hindenburg to ‘box him in’.', teacherRight: 'Sworn in on 30 Jan 1933, Nazis gained Chancellorship and Hermann Göring’s control over Prussia’s police force.' },
    { num: 8, date: 'FEB 33–AUG 34', title: 'Fire, Enabling Act & Führer', part: 'Part 2.4', leftCue: 'Fire Decree, 444–94 & Party Bans', rightCue: 'Long Knives (Jun 34) & Army Oath', teacherLeft: 'Reichstag Fire Decree and Enabling Act (March 1933) outlawed unions and rival parties under Gleichschaltung.', teacherRight: 'SS squads murdered SA chief Röhm (30 June 1934); after Hindenburg died (2 Aug), soldiers swore personal loyalty.' },
    { num: 9, date: '1933–1945', title: 'Nazi Economy & Total War', part: 'Part 3.1', leftCue: 'RAD, Four-Year Plan & DAF/KdF', rightCue: 'Rationing, Bombing & Refugees', teacherLeft: 'Autobahns, rearmament, and KdF cut joblessness before 1939 while stripping union rights and consumer goods.', teacherRight: 'WWII brought rationing, 1943 Total War (7m forced workers), Hamburg/Dresden firestorms, and millions of refugees.' },
    { num: 10, date: '1933–1945', title: 'Women, Youth & Churches', part: 'Part 3.2', leftCue: 'Marriage Loans, HJ/BDM & Schools', rightCue: '1943 Reversal & Confessional Church', teacherLeft: 'Marriage loans promoted Kinder, Küche, Kirche while schools and compulsory HJ/BDM drilled 8 million youths.', teacherRight: 'Total War forced 3m extra women into war work; Niemöller’s Confessional Church and Pope Pius XI defied Nazis.' },
    { num: 11, date: '1933–1945', title: 'Persecution & Final Solution', part: 'Part 3.3', leftCue: 'T4, Nuremberg & Kristallnacht', rightCue: 'Ghettos, Einsatzgruppen & Wannsee', teacherLeft: 'Eugenics/T4 murdered disabled citizens; 1935 Nuremberg Laws and Nov 1938 Kristallnacht shattered Jewish rights.', teacherRight: 'Wartime Polish ghettos, SS shooting squads, and Jan 1942 Wannsee led to extermination camps killing 6m Jews.' },
    { num: 12, date: '1933–MAY 45', title: 'Police State & Resistance', part: 'Part 3.4', leftCue: 'SS, Gestapo, Radio & 1936 Games', rightCue: 'Pirates, White Rose & July Plot', teacherLeft: 'Himmler’s SS, citizen Gestapo informers, cheap radios, and Berlin Olympics enforced widespread compliance.', teacherRight: 'Edelweiss Pirates, Swing Youth, Bonhoeffer, Sophie Scholl (1943), and Stauffenberg (1944) resisted until May 1945.' },
  ],
};

const WORKOUT_DATA = {
  chronologyItems: [
    { letter: 'A', event: 'At the Wannsee Conference near Berlin, Reinhard Heydrich coordinates the “Final Solution”', year: 'Jan 1942', order: 9 },
    { letter: 'B', event: 'Admiral Tirpitz passes the First Navy Law beginning Germany’s battleship race with Britain', year: '1898', order: 1 },
    { letter: 'C', event: 'Wall Street crashes in New York, triggering American loan recalls across Germany', year: 'Oct 1929', order: 5 },
    { letter: 'D', event: 'French and Belgian troops occupy the Ruhr, sparking 200-billion-mark hyperinflation', year: 'Jan–Nov 1923', order: 3 },
    { letter: 'E', event: 'Following Papen’s Cologne deal, President Hindenburg appoints Hitler Chancellor', year: '30 Jan 1933', order: 6 },
    { letter: 'F', event: 'Sailors mutiny at Kiel and Kaiser Wilhelm II abdicates, ending the German monarchy', year: 'Oct–Nov 1918', order: 2 },
    { letter: 'G', event: 'Colonel Stauffenberg’s briefcase bomb narrowly fails to kill Hitler at Wolf’s Lair', year: '20 Jul 1944', order: 10 },
    { letter: 'H', event: 'Gustav Stresemann signs the Locarno Pact accepting Germany’s western borders', year: 'Oct 1925', order: 4 },
    { letter: 'I', event: 'SA and SS squads smash 7,500 Jewish shops and burn 250+ synagogues on Kristallnacht', year: '9–10 Nov 1938', order: 8 },
    { letter: 'J', event: 'SS squads execute Ernst Röhm in the Night of the Long Knives before the Army Oath', year: 'Jun–Aug 1934', order: 7 },
  ],
  causeRows: [
    { cause: '1. British naval blockade cuts food imports during WWI (1914–18)', prompt: 'Explain the direct impact on German civilians and the collapse of the Kaiser’s empire in autumn 1918:', answer: 'Over 400,000 civilians died of blockade-linked malnutrition and disease; starvation and the Kiel Mutiny forced Wilhelm II’s abdication on 9 November 1918.' },
    { cause: '2. US banks recall short-term Dawes loans after the October 1929 Wall Street Crash', prompt: 'Explain how economic collapse directly damaged Weimar parliamentary democracy by 1932:', answer: 'Unemployment surged to 6 million, splitting Müller’s coalition over benefit cuts and pushing Brüning to govern by 66 Article 48 decrees as parliament met only 13 days.' },
    { cause: '3. The Reichstag building burns down on 27 February 1933', prompt: 'Explain how Hitler used the fire to dismantle political opposition within five months:', answer: 'Hitler secured the Reichstag Fire Decree jailing 4,000 Communists, passed the Enabling Act (444–94) under SA intimidation, and banned trade unions and all rival parties by July.' },
    { cause: '4. Defeat at Stalingrad forces Goebbels to declare Total War in February 1943', prompt: 'Explain how Total War overturned pre-war Nazi policies on women and ordinary civilian life:', answer: 'Non-essential shops closed, three million more women entered war factories despite early Kinder, Küche, Kirche propaganda, and Allied bombing flattened German cities.' },
  ],
  q4Drill1: {
    question: 'Describe two problems faced by Kaiser Wilhelm II in governing Germany between 1890 and 1914. [4 marks]',
    wagoll: 'One problem was the rapid growth of socialism and the Social Democratic Party (SPD). As Ruhr industrialisation expanded the urban working class, trade union membership surged and the SPD won 110 seats in the 1912 Reichstag election—blocking imperial tax increases and demanding welfare reforms.\n\nA second problem was mounting debt and diplomatic isolation caused by Weltpolitik and Admiral Tirpitz’s five Navy Laws (1898–1912). Racing Britain’s HMS Dreadnought drove imperial debt to five billion marks by 1913 while pushing Britain into the Triple Entente alongside France and Russia.',
  },
  q4Drill2: {
    question: 'Describe two ways in which Nazi racial persecution escalated during the Second World War (1939–45). [4 marks]',
    wagoll: 'One escalation was the forced concentration of three million Polish Jews into overcrowded, walled ghettos such as Warsaw and Łódź after the 1939 invasion, where starvation and typhus killed hundreds of thousands before mass deportations began.\n\nA second escalation was systematic mass murder following the 1941 invasion of the USSR and January 1942 Wannsee Conference. SS Einsatzgruppen shot over one million victims in eastern Europe, before Heydrich coordinated railways and ministries to deport European Jews to extermination camps including Auschwitz-Birkenau, murdering six million Jews.',
  },
  q5Drill: {
    question: 'In what ways were the lives of German workers affected by Nazi economic policies between 1933 and 1939? Explain your answer. [8 marks]',
    wagoll: '<p>German workers experienced a sharp reduction in unemployment alongside strict loss of workplace freedoms between 1933 and 1939. Public works schemes such as building autobahns, compulsory six-month service in the National Labour Service (RAD), Schacht’s New Plan, and Göring’s 1936 Four-Year Plan rearmament drove recorded joblessness down from six million in 1933 to under one million by 1938, winning genuine pre-war relief among families haunted by Great Depression poverty.</p><p>However, this recovery came at heavy personal and political cost. After banning independent trade unions in May 1933, Robert Ley’s German Labour Front (DAF) outlawed strikes, froze wage rates, and lengthened average factory shifts to 49 hours a week. Although Strength Through Joy (KdF) rewarded loyal workers with cheap theatre tickets and Baltic cruises while Beauty of Labour improved factory canteens, “guns before butter” rearmament kept food prices high and squeezed everyday consumer goods—meaning workers gained job security while losing collective bargaining power.</p>',
  },
};

const MINI_MOCK_DATA = {
  title: 'End-of-Course Closed-Book Mini-Mock • AQA Paper 1A (8145/1A/B)',
  interpA: {
    label: 'Interpretation A',
    author: 'Former Conservative Politician (1947 Memoir)',
    provenance: 'Adapted from memoirs published in 1947 by a conservative politician who served in Weimar cabinets during 1932.',
    text: 'Nothing could have stopped Adolf Hitler once six million Germans stood desperate in the dole queues after the Wall Street Crash. Traditional moderate parties had lost all public faith, leaving conservative leaders with no realistic choice except to bring the largest party into government in January 1933.',
  },
  interpB: {
    label: 'Interpretation B',
    author: 'Modern Political Historian (2019)',
    provenance: 'Adapted from a 2019 academic study of Weimar politics using private letters and cabinet records from 1932–33.',
    text: 'The Great Depression created the crisis, yet it did not hand Hitler the Chancellorship automatically. Nazi support actually fell by two million votes in November 1932, leaving the party nearly bankrupt. Hitler entered power only because Franz von Papen’s backstairs intrigue fooled President Hindenburg into appointing him.',
  },
  q1: {
    stem: 'How does Interpretation B differ from Interpretation A about why Hitler became Chancellor in January 1933? Explain your answer based on what it says in Interpretations A and B. [4 marks]',
    wagoll: '<p>Interpretation A argues that Hitler’s appointment was unavoidable because mass unemployment during the Great Depression shattered faith in moderate parties, leaving conservative leaders with “no realistic choice” except to bring the largest party into power. In sharp contrast, Interpretation B argues that the Depression did not make Hitler’s Chancellorship automatic, noting that Nazi votes actually fell by two million in November 1932 while the party neared bankruptcy—and instead claims Hitler only reached office because Franz von Papen’s backstairs intrigue persuaded President Hindenburg to appoint him.</p>',
  },
  q2: {
    stem: 'Why might the authors of Interpretations A and B have a different interpretation about why Hitler became Chancellor in January 1933? Explain your answer using Interpretations A and B and your contextual knowledge. [4 marks]',
    wagoll: '<p>Their interpretations differ because of their contrasting personal motives, dates, and sources. The author of Interpretation A was a former conservative politician writing in 1947—immediately after the devastation of Nazi defeat—and therefore had a strong self-justifying motive to portray Hitler’s appointment as an unstoppable consequence of the Depression rather than admitting conservative politicians’ own fatal miscalculation in January 1933. By contrast, the modern political historian writing in 2019 had no personal reputation to protect and drew on private letters and cabinet minutes from 1932–33, allowing an objective assessment of Papen’s Cologne plotting and the November 1932 Nazi electoral decline.</p>',
  },
  q6: {
    stem: 'Which of the following was the more important reason why Adolf Hitler became Chancellor in January 1933:',
    bullets: [
      'the impact of the Great Depression (1929–32)',
      'backstairs intrigue and the weaknesses of Weimar politicians (1932–33)?',
    ],
    wagoll: '<p>The Great Depression triggered by the October 1929 Wall Street Crash was essential because it transformed the Nazis from a fringe group of 12 seats in May 1928 into Germany’s largest party. As US banks recalled short-term Dawes loans, industrial output plunged over 40%, major banks collapsed in July 1931, and unemployment reached six million. Desperate Protestant middle-class savers, indebted northern farmers, and industrialists terrified of the surging 100-seat Communist KPD turned to Hitler’s “Work and Bread” slogans and Goebbels’s modern campaigns, lifting Nazi seats to 107 in 1930 and 230 (37.3%) in July 1932. Without economic catastrophe, Hitler would have remained politically irrelevant.</p><p>However, backstairs intrigue and the fatal weaknesses of conservative elites directly unlocked the Chancellorship at the exact moment Nazi electoral momentum was failing. Because proportional representation and Heinrich Brüning’s reliance on 66 Article 48 decrees had hollowed out the Reichstag, real power sat with ageing President Hindenburg and a narrow circle of conservative advisers. After Nazi support dropped by two million votes to 196 seats in November 1932—leaving the party broke and facing internal splits—ousted ex-Chancellor Franz von Papen secretly met Hitler in Cologne on 4 January 1933 to destroy rival General Kurt von Schleicher, promising Hindenburg that a cabinet with only three Nazis out of twelve would “box Hitler in”.</p><p>These two factors interacted tightly: the Depression created the mass Nazi movement that made Hitler impossible to ignore, yet economic slump alone never delivered a Reichstag majority. Overall, while the Great Depression was the vital underlying precondition, backstairs intrigue was the more decisive immediate reason why Hitler actually became Chancellor on 30 January 1933, because without Papen’s revenge plot and Hindenburg’s miscalculation, a declining and cash-strapped Nazi Party could not have taken office legally.</p>',
  },
};

function buildLessonConfig(lesson, globalIdx) {
  const partNum = Math.floor(globalIdx / 4) + 1;
  const idxInPart = (globalIdx % 4) + 1;
  const code = `Part ${partNum}.${idxInPart}`;
  const leftPage = 2 + globalIdx * 2;
  const rightPage = leftPage + 1;
  const startTbPage = 4 + globalIdx * 2;
  const subTitle = lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, '').trim();
  const qs = (lesson.exam_practice && lesson.exam_practice.questions) || [];

  const isEvenLesson = globalIdx % 2 === 1; // L2, L4, L6, L8, L10, L12 -> Interpretations Recto!
  let rectoMode;
  let task1;
  let task2;
  let interpretations = [];

  if (isEvenLesson) {
    const q1 = qs.find((q) => q.type === 'aqa_interp_diff_4');
    const q2 = qs.find((q) => q.type === 'aqa_interp_why_4');
    const q3 = qs.find((q) => q.type === 'aqa_interp_convincing_8');
    // Alternate Q1+Q3 (L2, L6, L10) and Q2+Q3 (L4, L8, L12)
    const useQ2 = globalIdx % 4 === 3;
    rectoMode = useQ2 ? 'interp_q2_q3' : 'interp_q1_q3';
    const firstQ = useQ2 ? q2 : q1;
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
    // Alternate Q4+Q5 (L1, L5, L9) and Q4+Q6 (L3, L7, L11)
    const useQ6 = globalIdx % 4 === 2;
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
        header: 'Question 6 &bull; Which Reason Was More Important? (15 mins &bull; 0 SPaG)',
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
          ['3. Complexity Link', 'Show how impact shifted across groups or years (short vs long term)'],
        ],
        connectives: '<em>For many Germans, this directly altered... &bull; Meanwhile, a contrasting impact fell upon... &bull; Over time, this shifted because...</em>',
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
        <span class="footer-quip" style="text-align: right;">AQA GCSE (9–1) History (8145/1A/B) &bull; Germany, 1890–1945: Democracy and Dictatorship</span>
      </div>`;
  }
  return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left;">The History Revision Hub &bull; Golden-Template Pupil Workbook (Parts 1–3)</span>
        <span class="footer-page-num">Page ${pageNum} of ${TOTAL_PAGES}</span>
      </div>`;
}

function renderFrontCover() {
  const coverPath = path.join(ROOT, 'public', 'images', 'aqa_germany', 'unit_cover_germany_democracy_dictatorship.jpg');
  const coverB64 = 'data:image/jpeg;base64,' + fs.readFileSync(coverPath).toString('base64');
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_germany`);

  const enquiryPlcItems = [
    { partHeader: 'Part 1: Germany and the Growth of Democracy, 1890–1929' },
    { code: '1.1', title: 'Kaiser Wilhelm II, Rapid Industrialisation, Socialism & the Navy Laws (1890–1914)', pp: 'pp. 2–3' },
    { code: '1.2', title: 'Impact of the First World War, Kiel Mutiny, Abdication & Birth of Weimar (1914–1919)', pp: 'pp. 4–5' },
    { code: '1.3', title: 'Weimar Constitution, Treaty of Versailles, Uprisings, Ruhr & Hyperinflation (1919–1923)', pp: 'pp. 6–7' },
    { code: '1.4', title: 'Stresemann’s Recovery: Rentenmark, Dawes & Young Plans, Diplomacy & Culture (1924–1929)', pp: 'pp. 8–9' },
    { partHeader: 'Part 2: Germany and the Depression, 1929–1934' },
    { code: '2.1', title: 'Wall Street Crash, 6 Million Unemployed & Failure of Weimar Governments (1929–1932)', pp: 'pp. 10–11' },
    { code: '2.2', title: 'Appeal of Hitler, 25-Point Programme, Goebbels, SA Violence & Fear of Communism', pp: 'pp. 12–13' },
    { code: '2.3', title: '1932 Deadlock, Backstairs Intrigue (Papen & Hindenburg) & Hitler Appointed Chancellor', pp: 'pp. 14–15' },
    { code: '2.4', title: 'Reichstag Fire, Enabling Act, Gleichschaltung, Night of the Long Knives & Führer (1933–34)', pp: 'pp. 16–17' },
    { partHeader: 'Part 3: The Experiences of Germans under the Nazis, 1933–1945' },
    { code: '3.1', title: 'Economic Changes (Autobahns, RAD, Schacht, Four-Year Plan, DAF) & Impact of WWII (1933–45)', pp: 'pp. 18–19' },
    { code: '3.2', title: 'Social Policy: Women (Kinder, Küche, Kirche), Youth (HJ & BDM), Education & Churches', pp: 'pp. 20–21' },
    { code: '3.3', title: 'Racial Policy & Persecution: Eugenics, T4, Nuremberg Laws, Kristallnacht & Final Solution', pp: 'pp. 22–23' },
    { code: '3.4', title: 'Control, Propaganda & Opposition: SS, Gestapo, Camps, Pirates, White Rose & July Bomb Plot', pp: 'pp. 24–25' },
  ];

  const plcRowsHtml = enquiryPlcItems.map((row) => {
    if (row.partHeader) {
      return `
      <tr style="background: #eef2ff; border-bottom: 1px solid #94a3b8;">
        <td colspan="3" style="padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 900; color: #1e3a5f; text-transform: uppercase; letter-spacing: 0.3px;">
          ${esc(row.partHeader)}
        </td>
      </tr>`;
    }
    return `
      <tr style="border-bottom: 0.8px solid #cbd5e1; background: #ffffff;">
        <td style="padding: 2.2px 6px; font-family: 'Inter', sans-serif; font-size: 6.1pt; line-height: 1.15; color: #0f172a; border-right: 1px solid #cbd5e1;">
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
    ['Q1 &bull; How Differ', '4m', '#0369a1', '#e0f2fe', 'Content comparison ONLY using Interp A &amp; B (zero provenance).'],
    ['Q2 &bull; Why Differ', '4m', '#0f766e', '#ccfbf1', 'Provenance ONLY: author, date, purpose, audience or hindsight.'],
    ['Q3 &bull; Convincing', '8m', '#1e3a5f', '#dbeafe', 'Test BOTH A &amp; B against own contextual knowledge + verdict.'],
    ['Q4 &bull; Describe 2', '4m', '#b45309', '#fef3c7', 'Two separate problems/features with factual detail (2&times;2m).'],
    ['Q5 &bull; In What Ways', '8m', '#7c2d12', '#ffedd5', 'Developed impact across groups or change over time.'],
    ['Q6 &bull; Two Bullets', '12m', '#991b1b', '#fee2e2', 'Analyse BOTH printed bullets + link + decisive verdict (0 SPaG).'],
  ]
    .map(
      ([title, m, col, bg, desc]) => `
      <div style="border: 1.1px solid #0f172a; border-top: 2.5px solid ${col}; border-radius: 3px; padding: 2.5px 5px; background: #ffffff;">
        <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1px;">
          <strong style="font-size: 6.2pt; color: #0f172a; text-transform: uppercase;">${title}</strong>
          <span style="font-size: 5.7pt; font-weight: 900; background: ${bg}; color: ${col}; padding: 0.5px 3.5px; border-radius: 2px;">${m}</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 5.7pt; color: #334155; line-height: 1.14;">${desc}</div>
      </div>`,
    )
    .join('');

  return `
  <div class="page page-container front-cover-page" id="page-1" style="padding: 5mm 7mm; background: #ffffff;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 4.5px;">
      <!-- 1. Department & Exam Board Masthead -->
      <div data-department-name="The History Department" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2.5px solid #1e3a5f; padding-bottom: 3px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #1e3a5f; text-transform: uppercase; letter-spacing: 0.5px;">
          <span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 800; color: #ffffff; background: #1e3a5f; padding: 1.5px 8px; border-radius: 2px; text-transform: uppercase;">
          AQA GCSE (9–1) History &bull; Paper 1A (8145/1A/B)
        </div>
      </div>

      <!-- 2. Main Hero Title & Pupil Identity Bar -->
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); color: #ffffff; border-radius: 4px; padding: 7px 11px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
          <div>
            <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.7px; color: #fcd34d; margin-bottom: 2px;">
              PERIOD STUDY PUPIL WORKBOOK (32 PAGES &bull; ALL 12 ENQUIRIES)
            </div>
            <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 18pt; font-weight: 900; margin: 0 0 2px 0; line-height: 1.08; color: #ffffff;">
              Germany, 1890–1945: Democracy &amp; Dictatorship
            </h1>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #e2e8f0; font-weight: 500;">
              Kaiser Wilhelm II &bull; Weimar Republic &bull; Great Depression &bull; Nazi Dictatorship, Total War &amp; Resistance
            </div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: center; background: #ffffff; padding: 3px; border-radius: 3px; flex-shrink: 0;">
            <div style="width: 14mm; height: 14mm;">${hubQr}</div>
            <span style="font-family: 'Inter', sans-serif; font-size: 4.9pt; font-weight: 900; color: #0f172a; text-transform: uppercase; margin-top: 1px;">Audio &bull; App</span>
          </div>
        </div>
        <div style="display: grid; grid-template-columns: 1.4fr 0.9fr 0.7fr; gap: 8px; margin-top: 6px; padding-top: 5px; border-top: 1px solid rgba(255,255,255,0.28); font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 700;">
          <div style="display: flex; align-items: baseline; gap: 5px;"><span>Name:</span><span class="line" style="flex: 1; border-bottom: 1.2px solid #ffffff; height: 10px; display: inline-block;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 5px;"><span>Class:</span><span class="line" style="flex: 1; border-bottom: 1.2px solid #ffffff; height: 10px; display: inline-block;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 5px;"><span>Target:</span><span class="line" style="flex: 1; border-bottom: 1.2px solid #ffffff; height: 10px; display: inline-block;"></span></div>
        </div>
      </div>

      <!-- 3. Balanced Multi-Perspective Documentary Cover Feature -->
      <div style="display: grid; grid-template-columns: 1.08fr 0.92fr; gap: 8px; border: 1.4px solid #0f172a; border-radius: 4px; padding: 6px; background: #f8fafc; flex-shrink: 0;">
        <div style="display: flex; flex-direction: column;">
          <div style="height: 55mm; background: #0f172a; border-radius: 3px; overflow: hidden; display: flex; align-items: center; justify-content: center;">
            <img src="${coverB64}" alt="Berlin citizens rallying in December 1918 under a banner supporting the Ebert-Scheidemann government against political terror" style="width: 100%; height: 100%; object-fit: contain;">
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 5.7pt; color: #334155; margin-top: 2.5px; line-height: 1.18;">
            <strong>Archival Plate:</strong> Berlin Citizens’ Pro-Democracy Demonstration (December 1918, Public Domain) — banner reads <em>“For the Ebert-Scheidemann Government, Against Terror!”</em>
          </div>
        </div>
        <div style="display: flex; flex-direction: column; justify-content: space-between; font-family: 'Inter', sans-serif;">
          <div>
            <div style="font-size: 6.4pt; font-weight: 900; text-transform: uppercase; color: #b45309; letter-spacing: 0.4px; margin-bottom: 2px;">
              Primary Evidence Pre-Flight &bull; 3 Details to Spot
            </div>
            <ul style="margin: 0 0 4px 0; padding-left: 13px; font-size: 6.5pt; line-height: 1.25; color: #0f172a;">
              <li style="margin-bottom: 2px;">Ordinary Berlin men and women marching together in winter coats during Germany’s fragile 1918 transition from monarchy to republic.</li>
              <li style="margin-bottom: 2px;">Placard rallying public backing for moderate socialist leaders Ebert and Scheidemann against street violence from political extremes.</li>
              <li>Musicians on a decorated vehicle highlighting civic optimism just weeks before January 1919 democratic elections.</li>
            </ul>
          </div>
          <div style="border: 1.2px solid #1e3a5f; border-left: 3.5px solid #b45309; background: #ffffff; border-radius: 3px; padding: 4px 6px;">
            <div style="font-size: 6.0pt; font-weight: 900; text-transform: uppercase; color: #1e3a5f; margin-bottom: 1px;">Class Discussion Prompt</div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 7.4pt; font-weight: 700; font-style: italic; color: #0f172a; line-height: 1.22;">
              Why did ordinary Germans embrace democratic reform in 1918–19, yet lose that democracy to dictatorship within fifteen years?
            </div>
          </div>
        </div>
      </div>

      <!-- 4. Personal Learning Checklist (3 Parts of AQA 8145/1A/B) -->
      <div style="border: 1.3px solid #0f172a; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #1e3a5f; color: #ffffff; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between; flex-shrink: 0;">
          <span>AQA GCSE 8145/1A/B Personal Learning Checklist (1890–1945)</span>
          <span>Tick as You Master Each Part</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; flex: 1;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.2px solid #0f172a; font-family: 'Inter', sans-serif; font-size: 6.0pt; text-transform: uppercase; color: #0f172a;">
              <th style="padding: 2px 6px; text-align: left; border-right: 1px solid #cbd5e1;">Specification Part &amp; Mandatory Content</th>
              <th style="padding: 2px; text-align: center; border-right: 1px solid #cbd5e1; width: 13mm;">Taught</th>
              <th style="padding: 2px; text-align: center; width: 13mm;">Revised</th>
            </tr>
          </thead>
          <tbody>${plcRowsHtml}</tbody>
        </table>
      </div>

      <!-- 5. 6-Cell AQA Paper 1 Section A (40 Marks • 60 Mins • 0 SPaG) Exam Guide Strip -->
      <div style="flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 900; text-transform: uppercase; color: #1e3a5f; margin-bottom: 2px; display: flex; justify-content: space-between;">
          <span>AQA Paper 1 Section A (8145/1A/B) Exam Question Tariffs</span>
          <span>Total: 40 Marks &bull; 60 Minutes &bull; 0 SPaG Marks</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px;">
          ${qStrip}
        </div>
      </div>

      ${renderClassicFooter(1)}
    </div>
  </div>`;
}

function renderLessonSpread(cfg) {
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=aqa_germany&lesson=${cfg.lessonId}`;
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
                 <strong style="font-style: normal; color: #000000; margin-right: 4px;">[MODELLED STAGE 1 SHORTHAND]:</strong> 1890: Wilhelm II dismisses Bismarck &rarr; appoints Chancellor &amp; controls army/foreign policy
               </div>
               <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-style: italic; color: #334155;">
                 Reichstag elected by men 25+ &rarr; controls budgets &amp; laws; Prussian Junker elites dominate army &amp; Bundesrat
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
          unitId: 'aqa_germany',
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
          ${cfg.code} &bull; AQA Paper 1 Section A (8145/1A/B) ${isInterp ? 'Interpretations Practice' : 'Knowledge &amp; Essay Practice'}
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
  const qrSvg = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_germany`);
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
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase;">1890–1932: Imperial Rule, Weimar &amp; Depression</span>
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
        <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 800; text-transform: uppercase;">Continues Across Page 27 (1933–1945) &#10132;</span>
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
            Nazi Dictatorship, Total War, Persecution &amp; Resistance (Turning Points 7–12)
          </h2>
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.5pt; color: #000000; line-height: 1.18;">
            <strong>CHECK &amp; REVISE:</strong> Test every causal link from January 1933 to May 1945 before sitting the Consolidation Workout (pp. 28–29) and Closed-Book Mini-Mock (pp. 30–31).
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
        <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 800; text-transform: uppercase;">55-Year Chronological Spine Complete (1890–1945) &#10132;</span>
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
          Sequencing Germany’s Fifty-Five Year Arc (1890–1945) &amp; Causal Links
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
              <th style="padding: 1.5px 5px; text-align: left; border-right: 1px solid #ffffff;">AQA 8145/1A/B Specification Turning Point</th>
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
          Rapid AQA Paper 1A Knowledge &amp; Impact Drills (Parts 1 &amp; 3)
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
          <strong>Checklist:</strong> &#9633; Developed impact 1 (employment / RAD / Four-Year Plan) &nbsp;&bull;&nbsp; &#9633; Contrasting impact 2 (DAF union ban, wages, KdF &amp; living standards)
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
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_germany`);

  const rowsHtml = lessons
    .map(
      (l) => `
      <tr style="border-bottom: 0.9px solid #cbd5e1; background: #ffffff;">
        <td style="padding: 3px 5px; font-family: 'Inter', sans-serif; font-size: 6.3pt; font-weight: 900; color: #1e3a5f; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.code}</td>
        <td style="padding: 3px 5px; font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 700; color: #0f172a; border-right: 1px solid #cbd5e1;">${esc(l.subTitle)}</td>
        <td style="padding: 3px 4px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 700; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.pages}</td>
        <td style="padding: 3px 4px; font-family: 'Inter', sans-serif; font-size: 6.0pt; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.task1.codeLabel}: ___/${l.task1.marks}</td>
        <td style="padding: 3px 4px; font-family: 'Inter', sans-serif; font-size: 6.0pt; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.task2.codeLabel}: ___/${l.task2.marks}</td>
        <td style="padding: 3px 4px; text-align: center; width: 12mm;"><span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
      </tr>`,
    )
    .join('');

  return `
  <div class="page page-container back-cover-page" id="page-32" style="padding: 5mm 7mm; background: #ffffff;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 6px;">
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); color: #ffffff; border-radius: 4px; padding: 7px 11px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;">
        <div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800; color: #fcd34d; text-transform: uppercase; letter-spacing: 0.6px;">
            PROGRESS TRACKER &amp; ASSESSMENT RECORD &bull; AQA 8145/1A/B
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 13.5pt; font-weight: 900; margin: 1px 0 0 0; color: #ffffff;">
            Germany, 1890–1945: Course Mastery Log
          </h2>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; background: #ffffff; padding: 2.5px; border-radius: 3px;">
          <div style="width: 13.5mm; height: 13.5mm;">${hubQr}</div>
          <span style="font-family: 'Inter', sans-serif; font-size: 4.8pt; font-weight: 900; color: #0f172a; text-transform: uppercase;">Revision Hub</span>
        </div>
      </div>

      <div style="border: 1.4px solid #0f172a; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #1e3a5f; color: #ffffff; padding: 3px 7px; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between;">
          <span>All 12 Enquiries + Consolidation Workout &amp; Closed-Book Mini-Mock</span>
          <span>Record Marks &amp; Tick Green-Pen DIRT</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; flex: 1;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.2px solid #0f172a; font-family: 'Inter', sans-serif; font-size: 5.9pt; text-transform: uppercase; color: #0f172a;">
              <th style="padding: 2.5px 5px; text-align: left; border-right: 1px solid #cbd5e1;">Unit</th>
              <th style="padding: 2.5px 5px; text-align: left; border-right: 1px solid #cbd5e1;">Enquiry Title</th>
              <th style="padding: 2.5px 4px; text-align: center; border-right: 1px solid #cbd5e1;">Pages</th>
              <th style="padding: 2.5px 4px; text-align: center; border-right: 1px solid #cbd5e1;">Task 1</th>
              <th style="padding: 2.5px 4px; text-align: center; border-right: 1px solid #cbd5e1;">Task 2</th>
              <th style="padding: 2.5px 4px; text-align: center;">DIRT</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr style="border-bottom: 0.9px solid #cbd5e1; background: #f8fafc;">
              <td style="padding: 3.5px 5px; font-family: 'Inter', sans-serif; font-size: 6.3pt; font-weight: 900; color: #0f172a; border-right: 1px solid #cbd5e1;">Workout</td>
              <td style="padding: 3.5px 5px; font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 800; color: #0f172a; border-right: 1px solid #cbd5e1;">Master Chronology, Causation &amp; Q4/Q5 Drills</td>
              <td style="padding: 3.5px 4px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 700; text-align: center; border-right: 1px solid #cbd5e1;">pp. 28–29</td>
              <td style="padding: 3.5px 4px; font-family: 'Inter', sans-serif; font-size: 6.0pt; text-align: center; border-right: 1px solid #cbd5e1;">p. 28: ___/14</td>
              <td style="padding: 3.5px 4px; font-family: 'Inter', sans-serif; font-size: 6.0pt; text-align: center; border-right: 1px solid #cbd5e1;">p. 29: ___/16</td>
              <td style="padding: 3.5px 4px; text-align: center;"><span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
            </tr>
            <tr style="background: #fef3c7;">
              <td style="padding: 3.5px 5px; font-family: 'Inter', sans-serif; font-size: 6.3pt; font-weight: 900; color: #92400e; border-right: 1px solid #cbd5e1;">Mini-Mock</td>
              <td style="padding: 3.5px 5px; font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 900; color: #0f172a; border-right: 1px solid #cbd5e1;">Closed-Book AQA Paper 1A Mini-Mock (Q1 + Q2 + Q6)</td>
              <td style="padding: 3.5px 4px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 800; text-align: center; border-right: 1px solid #cbd5e1;">pp. 30–31</td>
              <td style="padding: 3.5px 4px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 800; text-align: center; border-right: 1px solid #cbd5e1;">Q1+Q2: ___/8</td>
              <td style="padding: 3.5px 4px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 800; text-align: center; border-right: 1px solid #cbd5e1;">Q6: ___/12</td>
              <td style="padding: 3.5px 4px; text-align: center;"><span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="border: 1.3px solid #1e3a5f; border-radius: 4px; padding: 6px 9px; background: #f8fafc; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase; color: #1e3a5f; margin-bottom: 3px;">
          Exam-Hall Golden Rules for AQA Paper 1 Section A (8145/1A/B &bull; 60 Minutes &bull; 40 Marks)
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-family: 'Inter', sans-serif; font-size: 6.3pt; color: #0f172a; line-height: 1.28;">
          <div><strong>1. Guard the Q1 / Q2 / Q3 Split:</strong> Q1 = content only; Q2 = provenance only; Q3 = own contextual knowledge testing BOTH interpretations.</div>
          <div><strong>2. Watch the 1890–1945 Scope:</strong> Know Imperial Germany (1890–1918), Weimar (1919–33), AND wartime Nazi Germany right through Total War and May 1945.</div>
          <div><strong>3. Q6 Two-Bullet Law (0 SPaG):</strong> Analyse BOTH printed bullets in depth, show how they interact, and sustain one decisive judgement.</div>
          <div><strong>4. Digital Revision Companion:</strong> Scan the QR code for interactive Living Timelines, 5-Ring Mind Map, Visual Story Sheets, and 3× 40-mark Mocks.</div>
        </div>
      </div>

      <div data-department-name="The History Department" style="text-align: center; font-family: 'Inter', sans-serif; font-size: 6.4pt; color: #475569; flex-shrink: 0;">
        <strong style="color: #0f172a;"><span class="school-brand-target">The History Department</span> &bull; The History Revision Hub</strong> (historyrevisionhub.co.uk) &bull; Independent Classroom Publication
      </div>

      ${renderClassicFooter(32)}
    </div>
  </div>`;
}

function buildWorkbookData() {
  const lessons = UNIT_DATA.lessons.map((l, idx) => buildLessonConfig(l, idx));
  return { lessons, centrefold: CENTREFOLD_DATA, workout: WORKOUT_DATA, miniMock: MINI_MOCK_DATA };
}

function buildWorkbookHtml() {
  const { lessons } = buildWorkbookData();
  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Germany, 1890–1945 (AQA 8145/1A/B) — 32-Page Golden-Template Pupil Workbook</title>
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
  console.log('📘 COMPILING 32-PAGE GOLDEN-TEMPLATE PUPIL WORKBOOK (AQA 8145/1A/B)');
  console.log('======================================================================\n');

  const html = buildWorkbookHtml();
  const pubHtml = path.join(ROOT, 'public', 'units', 'aqa_germany', 'pupil_workbook.html');
  const srcHtml = path.join(ROOT, 'units', 'aqa_germany', 'pupil_workbook.html');
  const pdfPath = path.join(ROOT, 'public', 'pdfs', 'aqa_germany_pupil_workbook.pdf');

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
    for (const pNum of [1, 2, 3, 5, 7, 26, 28, 30, 31, 32]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `aqa_germany_wb_p${String(pNum).padStart(2, '0')}.png`),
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
