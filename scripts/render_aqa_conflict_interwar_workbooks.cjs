/**
 * scripts/render_aqa_conflict_interwar_workbooks.cjs
 *
 * Compiles the 32-Page (8 folded A3 sheets) Golden-Template Pupil Workbook for
 * AQA GCSE (9–1) History Paper 1 Section B Option BB (8145/1B/B):
 * Conflict and Tension: The Inter-War Years, 1918–1939.
 *
 * Exact 32-Page Saddle-Stitch Architecture:
 *  - Page 1:       Full-Colour Balanced Front Cover (Versailles Hall of Mirrors 1919, 12-Row AQA 8145/1B/B Spec PLC, 4-Cell Q1–Q4 Guide Strip)
 *  - Pages 2–25:   12 Double-Page Enquiry Spreads:
 *                  - Verso: 5-Stage Chronological Spine (Stage 1 worked Cornell shorthand on P2 ONLY) + 10-Term Vocab Checklist + Lesson QR
 *                  - Recto (Paper 1B Specialist Layouts):
 *                    * 5 × Q1 (4m, with real monochrome cartoons where visual) + Q3 Write an Account (8m) [L1, L3, L5, L7, L9]
 *                    * 4 × Dedicated Full-Page Q2 Utility of Sources B & C (12m, with printed cartoons/sources) [L4, L6, L10, L12]
 *                    * 3 × Dedicated Full-Page Q4 Statement Evaluation Essay (16m + 4 SPaG = 20m, generous writing lines) [L2, L8, L11]
 *  - Pages 26–27:  Open Center-Spine Master Revision Mind-Map Canvas (12 Turning Points, 1918–1939)
 *  - Pages 28–29:  Master Chronology, Causation & AQA Q1 Visual Cartoon / Q3 Account Consolidation Workout
 *  - Pages 30–31:  Closed-Book Unscaffolded AQA Paper 1B Mini-Mock (28 + 4 SPaG = 32 Marks: Q1 4m + Q3 8m on p.30, full-page Q4 16+4 SPaG on p.31) + DIRT
 *  - Page 32:      Standard Back Cover (14-Row Progress & Mark Tracker, Hub QR, Paper 1B Golden Rules, AQA Non-Endorsement Notice)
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
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\5fd903ed-8895-405e-897d-dbb2f9a1bb1b\\scratch\\print_previews';

const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'aqa_conflict_interwar.json'), 'utf8'));

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBase64Image(relativePath) {
  if (!relativePath) return '';
  const cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  const cand = path.join(ROOT, 'public', cleanPath);
  if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
    const ext = path.extname(cand).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
    return 'data:' + mime + ';base64,' + fs.readFileSync(cand).toString('base64');
  }
  return '';
}

function cleanQuestionStem(q) {
  return String(q || '')
    .replace(/^Q\d+\.\s*/i, '')
    .replace(/\s*\[\d+\s*marks?(?:\s*\+\s*\d+\s*SPaG)?\]\s*$/i, '')
    .trim();
}

function formatMarksNowrap(text) {
  return String(text || '').replace(/\[(\d+\s*marks?(?:\s*\+\s*\d+\s*SPaG)?)\]/gi, '<span style="white-space: nowrap;">[$1]</span>');
}

// Reuse exact proven Golden-Template CSS from the master workbook stylesheet
const cmeGoldenSrc = fs.readFileSync(path.join(ROOT, 'scripts', 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract GOLDEN_STYLE from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0];

const RAW_LESSON_VOCAB_10 = {
  0: ['11 Nov Armistice', 'Big Three', 'Woodrow Wilson', 'Fourteen Points', 'Self-determination', 'Georges Clemenceau', '1.4m French dead', 'David Lloyd George', 'Fontainebleau Memo', 'Compromise'],
  1: ['Diktat', 'Article 231', 'War Guilt Clause', '£6.6bn Reparations', '100,000-Man Army', 'Rhineland Demil.', 'Alsace-Lorraine', 'Polish Corridor', 'Anschluss Ban', 'League Mandates'],
  2: ['Dolchstoss Myth', 'November Criminals', 'Weimar Outrage', 'Ruhr Crisis (1923)', 'Allied Splits', 'Saint-Germain', 'Trianon (Hungary)', 'Neuilly (Bulgaria)', 'Sèvres (1920)', 'Lausanne (1923)'],
  3: ['J. M. Keynes', 'Carthaginian Peace', 'Brest-Litovsk (1918)', 'Context of 1919', 'Minority Borders', 'Dawes Plan (1924)', '1920s Recovery', '1929 Wall St Crash', 'Hitler Propaganda', 'Workable Peace'],
  4: ['League Covenant', 'Collective Security', 'Geneva HQ', 'Assembly Unanimity', 'Council Vetoes', 'Permanent Court', 'Secretariat', 'US Senate Refusal', 'Moral Condemnation', 'Economic Sanctions'],
  5: ['Aaland Islands', 'Upper Silesia', 'Vilna Failure (1920)', 'Corfu Crisis (1923)', 'Mussolini Bullying', 'Bulgaria (1925)', 'Fridtjof Nansen', 'Dame Rachel Crowdy', 'ILO & Slavery Comm.', 'Health Committee'],
  6: ['Locarno Treaties', 'Gustav Stresemann', 'Aristide Briand', 'Germany Joins (1926)', 'Kellogg-Briand Pact', 'Wall Street Crash', 'Great Depression', 'Tariffs & Jobless', 'Military Extremism', 'Disarmament Talks'],
  7: ['Mukden Incident', 'Manchuria (1931)', 'Lord Lytton Report', 'Japan Walkout (1933)', 'Abyssinia (1935)', 'Haile Selassie I', 'Mustard Gas', 'Suez Canal Open', 'Hoare-Laval Pact', 'Rome-Berlin Axis'],
  8: ['Mein Kampf Aims', 'Lebensraum', 'Grossdeutschland', 'Destroy Communism', 'Secret Rearmament', 'Dollfuss Affair', 'Saar Plebiscite', 'Anglo-German Naval', 'Rhineland (Mar 36)', 'Allied Inaction'],
  9: ['Rome-Berlin Axis', 'Anti-Comintern Pact', 'Spanish Civil War', 'Condor Legion', 'Guernica (1937)', 'Kurt Schuschnigg', 'Anschluss (Mar 38)', '99.7% Rigged Vote', 'Sudetenland Crisis', 'Edvard Beneš'],
  10: ['Neville Chamberlain', 'Appeasement', 'Buying Time (Radar)', 'Three Flights', 'Munich Agreement', 'Peace for Our Time', 'Winston Churchill', 'Eleanor Rathbone', 'USSR Excluded', 'Prague (Mar 1939)'],
  11: ['Polish Guarantee', 'Stalin’s Suspicions', 'Nazi-Soviet Pact', '23 August 1939', 'Secret Polish Split', 'Two-Front War', '1 Sept Invasion', '3 Sept War Declared', 'Hitler Responsibility', 'Failed Deterrence'],
};

const SHUFFLE_ORDER = [5, 1, 8, 3, 0, 9, 4, 2, 7, 6];
function getShuffledVocab10(idx) {
  const raw = RAW_LESSON_VOCAB_10[idx] || [];
  return SHUFFLE_ORDER.map((i) => raw[i]).filter(Boolean);
}

const CENTREFOLD_DATA = {
  leftNodes: [
    { num: 1, date: 'NOV 18–JUN 19', title: 'Armistice & Big Three', part: 'Part 1.1', leftCue: 'Wilson’s 14 Points vs Clemenceau', rightCue: 'Lloyd George & Paris Compromises', teacherLeft: '11 Nov 1918 Armistice ended WWI; Wilson pushed League & self-determination while Clemenceau sought French security.', teacherRight: 'Lloyd George protected Britain’s navy and trade; incompatible war aims forced uneasy compromises in Paris.' },
    { num: 2, date: '28 JUN 1919', title: 'Treaty of Versailles', part: 'Part 1.2', leftCue: 'Art. 231, £6.6bn & 100k Army', rightCue: '13% Land Lost, Rhineland & Diktat', teacherLeft: 'Article 231 pinned War Guilt on Germany alongside £6.6bn reparations and a 100,000-man army without tanks or planes.', teacherRight: 'Germany lost Alsace-Lorraine, the Polish Corridor, and colonies, with Rhineland demilitarised and Anschluss banned.' },
    { num: 3, date: '1919–1923', title: 'Reactions & Wider Treaties', part: 'Part 1.3', leftCue: 'Dolchstoss, Ruhr & Allied Splits', rightCue: 'St Germain, Trianon & Lausanne', teacherLeft: 'Germans hated the Diktat and faced the 1923 Ruhr crisis, while French and British opinion split over harshness.', teacherRight: 'St Germain, Trianon, Neuilly, and Sèvres broke old empires, leaving tense minorities until Lausanne revised Turkey.' },
    { num: 4, date: '1919–1929', title: 'Was Versailles Fair?', part: 'Part 1.4', leftCue: 'Keynes vs Brest-Litovsk (1918)', rightCue: '1920s Dawes Recovery vs 1929 Slump', teacherLeft: 'Keynes called Versailles a ruinous Carthaginian peace, yet Germany’s 1918 Brest-Litovsk treaty was even harsher.', teacherRight: 'Dawes loans enabled 1924–29 Weimar recovery, proving the 1929 Crash and Hitler—not 1919 alone—made war likely.' },
    { num: 5, date: '10 JAN 1920', title: 'League Structure & Flaws', part: 'Part 2.1', leftCue: 'Covenant, Assembly & Unanimity', rightCue: 'No USA, USSR, Germany or Army', teacherLeft: 'Geneva’s Assembly required unanimity, Council vetoes slowed action, and the League lacked any standing armed force.', teacherRight: 'US Senate isolationism left Britain and France carrying collective security alone without America’s economic weight.' },
    { num: 6, date: '1920–1925', title: '1920s Disputes & Agencies', part: 'Part 2.2', leftCue: 'Aaland, Silesia, Bulgaria & Nansen', rightCue: 'Vilna & Mussolini’s Corfu Bullying', teacherLeft: 'Geneva settled small-state rows peacefully while Nansen, Crowdy, ILO, and Health agencies transformed millions of lives.', teacherRight: 'Poland kept Vilna (1920) and Mussolini bullied Greece over Corfu (1923), exposing great-power double standards.' },
  ],
  rightNodes: [
    { num: 7, date: '1925–1933', title: 'Locarno & Great Depression', part: 'Part 2.3', leftCue: 'Locarno (1925) & Kellogg-Briand', rightCue: '1929 Crash, Extremism & Disarm Fail', teacherLeft: 'Locarno guaranteed western borders and 65 states signed Kellogg-Briand (1928), yet both agreements bypassed Geneva.', teacherRight: 'The 1929 Wall Street Crash sparked tariffs, extremist dictatorships, and the collapse of the 1932–34 Disarmament talks.' },
    { num: 8, date: '1931–1936', title: 'Manchuria & Abyssinia', part: 'Part 2.4', leftCue: 'Mukden, Slow Lytton & Walkout', rightCue: 'Suez Open, Hoare-Laval & Selassie', teacherLeft: 'After Mukden (1931), Geneva took a year for the Lytton Report and applied zero sanctions before Japan walked out (1933).', teacherRight: 'Britain and France kept Suez open and leaked the Hoare-Laval carve-up; Haile Selassie’s 1936 plea marked League death.' },
    { num: 9, date: '1933–1936', title: 'Hitler’s Aims & Rhineland', part: 'Part 3.1', leftCue: 'Mein Kampf, Saar & Naval Pact', rightCue: '7 Mar 1936 Rhineland Unopposed', teacherLeft: 'Aiming for Lebensraum and Grossdeutschland, Hitler won the Saar (1935), rearmed, and split Allies via the Naval Pact.', teacherRight: 'Marching 22,000 troops into the demilitarised Rhineland succeeded without a shot as Britain and France hesitated.' },
    { num: 10, date: '1936–1938', title: 'Axis, Spain & Anschluss', part: 'Part 3.2', leftCue: 'Rome-Berlin Axis & Guernica', rightCue: 'Mar 1938 Anschluss & Sudetenland', teacherLeft: 'Hitler and Mussolini forged the Axis, signed Anti-Comintern with Japan, and tested Blitzkrieg tactics at Guernica.', teacherRight: 'Bullying Schuschnigg and staging a rigged 99.7% plebiscite annexed Austria, surrounding democratic Czechoslovakia.' },
    { num: 11, date: 'SEP 38–MAR 39', title: 'Appeasement & Munich', part: 'Part 3.3', leftCue: 'Three Flights, Munich & Buying Time', rightCue: 'Churchill Critics & Prague (Mar 39)', teacherLeft: 'Chamberlain handed the Sudetenland to Hitler without Prague or Moscow present, claiming it bought time for rearmament.', teacherRight: 'Churchill and Rathbone warned against betrayal; Hitler’s March 1939 seizure of Prague ended Appeasement overnight.' },
    { num: 12, date: 'AUG–SEP 1939', title: 'Nazi-Soviet Pact & War', part: 'Part 3.4', leftCue: 'Polish Guarantee & 23 Aug Pact', rightCue: '1 Sept Poland & 3 Sept WWII', teacherLeft: 'Distrusting Western talks, Stalin signed the 23 August 1939 Pact with Hitler secretly agreeing to partition Poland.', teacherRight: 'Freed from a two-front war, Hitler invaded Poland on 1 September 1939; Britain and France declared war on 3 September.' },
  ],
};

const WORKOUT_DATA = {
  chronologyItems: [
    { letter: 'A', event: 'Hitler and Stalin sign the Nazi-Soviet Pact secretly agreeing to partition Poland', year: '23 Aug 1939', order: 10 },
    { letter: 'B', event: 'Allied and German delegates sign the Treaty of Versailles in the Hall of Mirrors', year: '28 Jun 1919', order: 1 },
    { letter: 'C', event: 'Japanese troops stage the Mukden Incident and invade Chinese Manchuria', year: 'Sep 1931', order: 5 },
    { letter: 'D', event: 'Mussolini bombards the Greek island of Corfu, defying the League of Nations', year: 'Aug 1923', order: 3 },
    { letter: 'E', event: 'German troops march unopposed into the demilitarised Rhineland', year: '7 Mar 1936', order: 7 },
    { letter: 'F', event: 'The League of Nations opens its headquarters in Geneva without the United States', year: '10 Jan 1920', order: 2 },
    { letter: 'G', event: 'Chamberlain, Daladier, Hitler, and Mussolini sign the Munich Agreement', year: '30 Sep 1938', order: 9 },
    { letter: 'H', event: 'Stresemann and Briand sign the Locarno Treaties guaranteeing western borders', year: 'Oct 1925', order: 4 },
    { letter: 'I', event: 'German forces march into Austria to complete the Anschluss', year: 'Mar 1938', order: 8 },
    { letter: 'J', event: 'Italy invades Abyssinia; Hoare and Laval leak a secret partition plan', year: 'Oct–Dec 1935', order: 6 },
  ],
  causeRows: [
    { cause: '1. The US Senate refuses to ratify the Treaty of Versailles (1919–20)', prompt: 'Explain the direct impact on the strength and credibility of the new League of Nations:', answer: 'Without the world’s richest economy and military power, League economic sanctions were easily bypassed by US trade and enforcement fell heavily onto war-weary Britain and France.' },
    { cause: '2. The October 1929 Wall Street Crash triggers the Global Great Depression', prompt: 'Explain how economic slump weakened collective security and boosted international aggression:', answer: 'Governments imposed tariffs and slashed defence budgets rather than risking trade through League sanctions, while unemployment propelled extremist military regimes in Japan and Germany.' },
    { cause: '3. Britain and France leak the Hoare-Laval Pact during the Abyssinian Crisis (Dec 1935)', prompt: 'Explain how this crisis shattered the League and emboldened Adolf Hitler in March 1936:', answer: 'Offering Mussolini two-thirds of Ethiopia exposed Anglo-French cynicism, killed collective security, pushed Italy toward the Rome-Berlin Axis, and convinced Hitler Britain and France would not fight over the Rhineland.' },
    { cause: '4. Hitler occupies the non-German rest of Czechoslovakia (Prague, March 1939)', prompt: 'Explain why this single step abruptly ended British Appeasement and changed diplomacy:', answer: 'Seizing non-German Czechs proved Hitler’s Munich promise was a lie and his real aim was European domination; Chamberlain immediately guaranteed Poland’s borders, making war unavoidable in September.' },
  ],
  q1Drill1: {
    sourceLabel: 'Source A (Workout)',
    sourceTitle: 'Rigged Austrian Anschluss Plebiscite Ballot Paper (10 April 1938)',
    provenance: 'Official Nazi voting paper issued across Austria on 10 April 1938 asking voters whether they agreed to union with Hitler’s Reich (Public Domain).',
    image: '/images/aqa_conflict_interwar/l10_src_c_anschluss_ballot_1938.jpg',
    question: 'Source A suggests the April 1938 Anschluss plebiscite was rigged to favour Adolf Hitler. How do you know? Explain your answer using Source A and your contextual knowledge. [4 marks]',
    wagoll: '<p>Source A visually proves the ballot was heavily manipulated because the circle for “Ja” (Yes) sits prominently in the centre and is dramatically larger than the tiny “Nein” (No) circle pushed to the side, while Hitler’s name appears in oversized bold lettering. From contextual knowledge, German troops had already occupied Austria on 12 March 1938, Stormtroopers stood beside polling stations intimidating voters, and 70,000 political opponents and Jewish citizens had been arrested or barred—producing a rigged 99.75% “Yes” vote.</p>',
  },
  q1Drill2: {
    sourceLabel: 'Source B (Workout)',
    sourceTitle: 'American Cartoon on US Isolationism & the League (Elmer Bushnell, 1919)',
    provenance: 'Cartoon by American illustrator Elmer Bushnell published in US newspapers in 1919 during the Senate debate over joining the League of Nations (Public Domain).',
    image: '/images/aqa_conflict_interwar/l06_src_b_league_cartoon_1920s.jpg',
    question: 'Source B suggests American public debate resisted committing the United States to Woodrow Wilson’s League of Nations. How do you know? Explain your answer using Source B and your contextual knowledge. [4 marks]',
    wagoll: '<p>Source B mocks American detachment from Woodrow Wilson’s internationalist vision by depicting domestic distractions pulling attention away from serious League diplomacy. From contextual knowledge, Republican Senator Henry Cabot Lodge led fierce opposition in 1919–20, warning that Article 10 of the Covenant would drag American soldiers into endless European wars—leading the US Senate to reject Versailles and leave the League permanently weakened without American membership.</p>',
  },
  q3Drill: {
    question: 'Write an account of how the Abyssinian Crisis (1935–1936) became an international crisis that destroyed the League of Nations. [8 marks]',
    wagoll: '<p>The crisis began when Mussolini exploited the December 1934 Wal-Wal oasis clash to launch a full-scale mechanised invasion of independent Abyssinia in October 1935, using bombers and illegal mustard gas to build a Fascist African empire. Because both Italy and Abyssinia were League members sitting close to European waters, the invasion directly tested Britain and France’s commitment to collective security.</p><p>The crisis escalated into a fatal blow for the League when Britain and France placed anti-Hitler strategy ahead of the Covenant. Although Geneva condemned Italy and applied partial trade sanctions, London and Paris refused to ban vital oil exports or close the British-controlled Suez Canal for fear of provoking Italian war and losing Mussolini from the Stresa Front. Worse still, the leaked December 1935 Hoare-Laval Pact revealed Britain and France secretly offering Mussolini two-thirds of Ethiopia behind the League’s back.</p><p>By May 1936 Italian troops had captured Addis Ababa, and Emperor Haile Selassie’s prophetic 30 June 1936 appeal to Geneva could not stop the League lifting sanctions in July. This destroyed collective security permanently: Mussolini forged the Rome-Berlin Axis with Hitler in October 1936, and small nations realised Geneva would never defend them against aggressive dictators.</p>',
  },
};

const MINI_MOCK_DATA = {
  title: 'End-of-Course Closed-Book Mini-Mock • AQA Paper 1B (8145/1B/B)',
  sourceA: {
    label: 'Source A',
    title: '“The Gap in the Bridge” — Punch Cartoon on the League (December 1919)',
    provenance: 'A British cartoon by Leonard Raven-Hill published in Punch magazine on 10 December 1919, as the US Senate debated ratifying the Treaty of Versailles (Public Domain).',
    image: '/images/aqa_conflict_interwar/l05_src_b_gap_in_the_bridge_1919.jpg',
  },
  q1: {
    stem: 'Source A suggests the League of Nations was dangerously weak without the United States. How do you know? Explain your answer using Source A and your contextual knowledge. [4 marks]',
    wagoll: '<p>Source A clearly shows the League as fragile without America because the stone bridge labelled “League of Nations” is missing its central keystone labelled “USA”, while Uncle Sam leans casually against that missing stone smoking a cigar rather than lifting it into place—implying the entire arch could collapse. From contextual knowledge, although President Woodrow Wilson designed the League in his Fourteen Points, the Republican-dominated US Senate refused to ratify Versailles in November 1919 and March 1920, depriving Geneva of the world’s largest economy and military power.</p>',
  },
  q3: {
    stem: 'Write an account of how the Sudetenland Crisis and the Munich Agreement (1938–1939) became an international crisis that brought Europe to the brink of war. [8 marks]',
    wagoll: '<p>The crisis began immediately after the March 1938 Anschluss left democratic Czechoslovakia surrounded on three sides by Nazi Germany. Hitler ordered Sudeten Nazi leader Konrad Henlein to stir riots among three million German speakers in the fortified Sudetenland borderlands, demanding union with Germany and threatening invasion by autumn 1938, which risked dragging Czech allies France and the USSR into a European war.</p><p>Tension peaked across September 1938 as Neville Chamberlain flew three times to Germany—at Berchtesgaden, Bad Godesberg, and finally the Munich Conference (29–30 September 1938). Britain, France, Italy, and Germany handed the entire Sudetenland to Hitler without inviting Czech President Edvard Beneš or Stalin’s Soviet Union. While crowds cheered Chamberlain’s “Peace for our time”, Czechoslovakia lost its vital mountain fortresses and Skoda arms works, and Stalin concluded Western democracies would never stand firm against Hitler.</p><p>The crisis culminated in catastrophe on 15 March 1939 when German troops marched into Prague and seized the non-German remainder of Czechoslovakia. This shattered Hitler’s claim that he only wanted German speakers, killed Appeasement overnight, and forced Britain and France to issue the 31 March Polish Guarantee—setting the direct diplomatic collision course to war in September 1939.</p>',
  },
  q4: {
    stem: '“The Nazi-Soviet Pact (August 1939) was the main reason the Second World War broke out in September 1939.” How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
    wagoll: '<p>The Nazi-Soviet Pact signed by Ribbentrop and Molotov on 23 August 1939 was the decisive immediate trigger that unleashed the Second World War nine days later. Although Nazi Germany and Communist Russia were ideological enemies, the pact’s public non-aggression treaty and secret protocol partitioning Poland gave Hitler exactly what he needed: freedom from fighting a dreaded two-front war against Britain, France, and the USSR simultaneously. Confident that Stalin would not intervene—and wrongly doubting Chamberlain would honour Britain’s March 1939 Polish Guarantee—Hitler ordered the Wehrmacht across Poland’s border on 1 September 1939, prompting British and French declarations of war on 3 September.</p><p>However, the Nazi-Soviet Pact would never have happened without Adolf Hitler’s relentless long-term expansionism set out in Mein Kampf. From 1933 onwards, Hitler systematically destroyed the Treaty of Versailles to achieve Grossdeutschland and Lebensraum in Eastern Europe: rearming openly in 1935, remilitarising the Rhineland in March 1936, annexing Austria in March 1938, and tearing up the Munich Agreement by occupying Prague in March 1939. Without Hitler’s unwavering determination to conquer Poland and eastern Europe, Stalin would have had no German threat to deflect and no pact to sign.</p><p>British and French Appeasement and the earlier collapse of the League of Nations also played vital roles in making the August 1939 pact possible. Failure to stop Japan in Manchuria (1931–33) and Italy in Abyssinia (1935–36) destroyed collective security, while Allied inaction over the Rhineland and Chamberlain’s exclusion of the USSR from the September 1938 Munich Conference convinced Stalin that Western democracies were weak and hoped to push Hitler eastward against Russia. Sending a low-ranking Anglo-French mission by slow boat to Moscow in August 1939 finally drove Stalin into Hitler’s arms to buy time for Soviet rearmament.</p><p>Overall, while the Treaty of Versailles and the collapse of the League created deep instability, and Appeasement directly pushed Stalin toward Moscow’s cynical deal, Hitler’s expansionist foreign policy was the most fundamental cause of war, with the Nazi-Soviet Pact acting as the indispensable final spark. Without Hitler’s aggressive timetable war would never have begun, yet without the 23 August 1939 Pact Hitler would not have dared invade Poland on 1 September.</p>',
  },
};

// Paper 1B Recto Mode Assignment across the 12 lessons:
// - 5 × q1_q3 (Q1 4m + Q3 Account 8m): L1 (visual), L3, L5 (visual), L7, L9
// - 4 × q2_full (Dedicated Full-Page Q2 Utility 12m): L4 (visual), L6, L10, L12 (visual)
// - 3 × q4_full (Dedicated Full-Page Q4 Essay 16m + 4 SPaG): L2, L8, L11
const RECTO_MODE_BY_IDX = [
  'q1_q3',   // L1  (p. 3)  - Visual Punch Wilson cartoon + Q3 Account
  'q4_full', // L2  (p. 5)  - Dedicated Full-Page Q4 (16 + 4 SPaG) Versailles
  'q1_q3',   // L3  (p. 7)  - Q1 Source A + Q3 Account
  'q2_full', // L4  (p. 9)  - Dedicated Full-Page Q2 (12m) Dyson cartoon + Keynes
  'q1_q3',   // L5  (p. 11) - Visual Punch Gap in the Bridge cartoon + Q3 Account
  'q2_full', // L6  (p. 13) - Dedicated Full-Page Q2 (12m) 1920s League
  'q1_q3',   // L7  (p. 15) - Q1 Source E + Q3 Account
  'q4_full', // L8  (p. 17) - Dedicated Full-Page Q4 (16 + 4 SPaG) Manchuria vs Abyssinia
  'q1_q3',   // L9  (p. 19) - Q1 Source B + Q3 Account
  'q2_full', // L10 (p. 21) - Dedicated Full-Page Q2 (12m) Anschluss
  'q4_full', // L11 (p. 23) - Dedicated Full-Page Q4 (16 + 4 SPaG) Appeasement at Munich
  'q2_full', // L12 (p. 25) - Dedicated Full-Page Q2 (12m) Berryman cartoon + Nazi-Soviet text
];

function extractReferencedSourceLetters(questionText) {
  const found = [];
  const regex = /\bSources?\s+([A-E])(?:\s+and\s+([A-E]))?/gi;
  let m;
  while ((m = regex.exec(String(questionText || ''))) !== null) {
    if (m[1] && !found.includes(m[1].toUpperCase())) found.push(m[1].toUpperCase());
    if (m[2] && !found.includes(m[2].toUpperCase())) found.push(m[2].toUpperCase());
  }
  return found;
}

function buildLessonConfig(lesson, globalIdx) {
  const partNum = Math.floor(globalIdx / 4) + 1;
  const idxInPart = (globalIdx % 4) + 1;
  const code = `Part ${partNum}.${idxInPart}`;
  const leftPage = 2 + globalIdx * 2;
  const rightPage = leftPage + 1;
  const startTbPage = 4 + globalIdx * 2;
  const subTitle = lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, '').trim();
  const qs = (lesson.exam_practice && lesson.exam_practice.questions) || [];
  const rectoMode = RECTO_MODE_BY_IDX[globalIdx];

  const findSrc = (letter) => (lesson.sources || []).find((s) => String(s.letter || '').toUpperCase() === letter);

  let task1 = null;
  let task2 = null;
  let printedSources = [];

  if (rectoMode === 'q1_q3') {
    const q1 = qs.find((q) => q.type === 'aqa_source_know_4');
    const q3 = qs.find((q) => q.type === 'aqa_account_8');
    const letters = extractReferencedSourceLetters(q1.question);
    const srcObj = findSrc(letters[0] || 'A') || (lesson.sources || [])[0];
    if (srcObj) printedSources = [srcObj];

    task1 = {
      codeLabel: 'Q1 (4m)',
      header: 'Question 1 &bull; Source Analysis &amp; Contextual Knowledge (5 mins)',
      marks: 4,
      stem: `${cleanQuestionStem(q1.question)} [4 marks]`,
      method: '<strong>Method:</strong> Identify 1–2 specific visual/textual clues from the source AND link directly to your own contextual knowledge or provenance.',
      wagoll: q1.model || '',
    };
    task2 = {
      codeLabel: 'Q3 (8m)',
      header: 'Question 3 &bull; Write an Account of How Crisis Escalated (10 mins)',
      marks: 8,
      marksDisplay: '8',
      stem: `${cleanQuestionStem(q3.question)} [8 marks]`,
      wagoll: q3.model || '',
      methodCells: [
        ['1. Trigger Phase', 'Explain how the issue began with precise dates, names & context'],
        ['2. Escalation Link', 'Show cause &amp; effect: why events worsened international tension'],
        ['3. Crisis Outcome', 'Explain the wider international consequence across Europe / world'],
      ],
      connectives: '<em>Initially, tensions arose when... &bull; This directly escalated into a crisis because... &bull; Consequently, international relations deteriorated...</em>',
    };
  } else if (rectoMode === 'q2_full') {
    const q2 = qs.find((q) => q.type === 'aqa_utility_12');
    const letters = extractReferencedSourceLetters(q2.question);
    printedSources = letters.map(findSrc).filter(Boolean);
    if (printedSources.length < 2) {
      printedSources = (lesson.sources || []).slice(0, 2);
    }

    task1 = null;
    task2 = {
      codeLabel: 'Q2 (12m)',
      header: 'Question 2 &bull; How Useful Are Both Sources? (Dedicated Full-Page &bull; 15 mins)',
      marks: 12,
      marksDisplay: '12',
      stem: `${cleanQuestionStem(q2.question)} [12 marks]`,
      wagoll: q2.model || '',
      methodCells: [
        ['1. First Source (C+P+K)', 'Analyse specific content + provenance (date/author/purpose) + own knowledge'],
        ['2. Second Source (C+P+K)', 'Analyse content + provenance + own knowledge (judge strictly at its date)'],
        ['3. Combined Verdict', 'Weigh how BOTH sources work together &amp; reach a sharp utility judgement'],
      ],
      connectives: '<em>Source X is highly useful because it reveals... &bull; Its provenance as a contemporary... adds value because... &bull; Taken together, both sources...</em>',
    };
  } else {
    // q4_full: Dedicated FULL-PAGE 16 + 4 SPaG Statement Evaluation Essay!
    const q4 = qs.find((q) => q.type === 'aqa_essay_16_spag');
    task1 = null;
    task2 = {
      codeLabel: 'Q4 (16+4)',
      header: 'Question 4 &bull; Extended Statement Evaluation Essay (Dedicated Full-Page &bull; 25 mins &bull; +4 SPaG)',
      marks: 20,
      marksDisplay: '16 + 4 SPaG',
      stem: `${cleanQuestionStem(q4.question)} [16 marks + 4 SPaG]`,
      wagoll: q4.model || '',
      methodCells: [
        ['1. Named Factor', 'Analyse the factor in the statement deeply with exact dates, people &amp; impact'],
        ['2. Two+ Other Factors', 'Weigh at least two competing causes/factors from across the period'],
        ['3. Links &amp; Verdict (+4 SPaG)', 'Explain how factors interacted + sustain a clear judgement with specialist terms'],
      ],
      connectives: '<em>There is strong evidence for the statement because... &bull; However, an equally decisive factor was... &bull; Crucially, these factors interacted... Overall...</em>',
    };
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
    printedSources,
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
        <span class="footer-quip" style="text-align: right;">AQA GCSE (9–1) History (8145/1B/B) &bull; Conflict and Tension: The Inter-War Years, 1918–1939</span>
      </div>`;
  }
  return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left;">The History Revision Hub &bull; Golden-Template Pupil Workbook (Parts 1–3)</span>
        <span class="footer-page-num">Page ${pageNum} of ${TOTAL_PAGES}</span>
      </div>`;
}

function renderFrontCover() {
  const coverB64 = getBase64Image('/images/aqa_conflict_interwar/unit_cover_versailles_hall_of_mirrors_1919.jpg');
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_conflict_interwar`);

  const enquiryPlcItems = [
    { partHeader: 'Part 1: Peacemaking, 1918–1919' },
    { code: '1.1', title: 'The Armistice & Aims of the Big Three: Clemenceau, Lloyd George & Wilson (1918–1919)', pp: 'pp. 2–3' },
    { code: '1.2', title: 'The Treaty of Versailles: Territorial Losses, War Guilt, Reparations & Disarmament (1919)', pp: 'pp. 4–5' },
    { code: '1.3', title: 'Reactions to Versailles: German Outrage, Allied Disagreements & Wider Treaties (1919–1923)', pp: 'pp. 6–7' },
    { code: '1.4', title: 'Evaluating the Peacemakers: Was the Treaty of Versailles Fair, Flawed, or Inevitable? (1919)', pp: 'pp. 8–9' },
    { partHeader: 'Part 2: The League of Nations and International Peace, 1920–1936' },
    { code: '2.1', title: 'Formation, Covenant, Structure & Weaknesses of the League of Nations (1920)', pp: 'pp. 10–11' },
    { code: '2.2', title: 'Early 1920s Successes & Failures: Aaland, Silesia, Vilna, Corfu, Bulgaria & Commissions', pp: 'pp. 12–13' },
    { code: '2.3', title: 'Diplomacy Outside the League: Locarno, Kellogg-Briand & the Great Depression (1925–1933)', pp: 'pp. 14–15' },
    { code: '2.4', title: 'Collapse of Collective Security: Manchurian Crisis (1931–33) & Abyssinian Crisis (1935–36)', pp: 'pp. 16–17' },
    { partHeader: 'Part 3: The Origins and Outbreak of the Second World War, 1933–1939' },
    { code: '3.1', title: 'Hitler’s Foreign Policy Aims, Rearmament, Saar Plebiscite & Rhineland (1933–1936)', pp: 'pp. 18–19' },
    { code: '3.2', title: 'Alliances, the Spanish Civil War, Anschluss & the Sudetenland Crisis (1936–1938)', pp: 'pp. 20–21' },
    { code: '3.3', title: 'Appeasement & the Munich Agreement (1938): Arguments, Critics & Prague (1938–1939)', pp: 'pp. 22–23' },
    { code: '3.4', title: 'The Road to War: Nazi-Soviet Pact (Aug 1939), Invasion of Poland & Responsibility for WWII', pp: 'pp. 24–25' },
  ];

  const plcRowsHtml = enquiryPlcItems
    .map((row) => {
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
    })
    .join('');

  const qStrip = [
    ['Q1 &bull; Source Analysis', '4m', '#0369a1', '#e0f2fe', 'Explain how Source A supports or opposes a view using source detail + own knowledge.'],
    ['Q2 &bull; Utility of B &amp; C', '12m', '#0f766e', '#ccfbf1', 'Evaluate Content + Provenance + Own Knowledge on BOTH sources + combined verdict.'],
    ['Q3 &bull; Write an Account', '8m', '#b45309', '#fef3c7', 'Write a sequenced 2–3 phase causal explanation showing how an international crisis escalated.'],
    ['Q4 &bull; Statement Essay', '16m + 4 SPaG', '#991b1b', '#fee2e2', 'Weigh the named factor vs 2+ other factors, explain interactions &amp; sustain a clear verdict.'],
  ]
    .map(
      ([title, m, col, bg, desc]) => `
      <div style="border: 1.1px solid #0f172a; border-top: 2.5px solid ${col}; border-radius: 3px; padding: 3px 6px; background: #ffffff;">
        <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1.5px;">
          <strong style="font-size: 6.3pt; color: #0f172a; text-transform: uppercase;">${title}</strong>
          <span style="font-size: 5.7pt; font-weight: 900; background: ${bg}; color: ${col}; padding: 0.5px 4px; border-radius: 2px; white-space: nowrap;">${m}</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 5.8pt; color: #334155; line-height: 1.16;">${desc}</div>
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
          AQA GCSE (9–1) History &bull; Paper 1B (8145/1B/B)
        </div>
      </div>

      <!-- 2. Main Hero Title & Pupil Identity Bar -->
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); color: #ffffff; border-radius: 4px; padding: 7px 11px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
          <div>
            <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.7px; color: #fcd34d; margin-bottom: 2px;">
              WIDER WORLD DEPTH STUDY PUPIL WORKBOOK (32 PAGES &bull; ALL 12 ENQUIRIES)
            </div>
            <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 17.6pt; font-weight: 900; margin: 0 0 2px 0; line-height: 1.08; color: #ffffff;">
              Conflict and Tension: The Inter-War Years, 1918–1939
            </h1>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #e2e8f0; font-weight: 500;">
              Peacemaking &amp; Versailles &bull; The League of Nations &bull; Hitler’s Foreign Policy, Appeasement &amp; Road to WWII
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

      <!-- 3. Balanced Documentary Cover Feature -->
      <div style="display: grid; grid-template-columns: 1.08fr 0.92fr; gap: 8px; border: 1.4px solid #0f172a; border-radius: 4px; padding: 6px; background: #f8fafc; flex-shrink: 0;">
        <div style="display: flex; flex-direction: column;">
          <div style="height: 55mm; background: #0f172a; border-radius: 3px; overflow: hidden; display: flex; align-items: center; justify-content: center;">
            <img src="${coverB64}" alt="Allied and German delegates packed inside the Hall of Mirrors at the Palace of Versailles on 28 June 1919" style="width: 100%; height: 100%; object-fit: cover; object-position: center 45%;">
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 5.7pt; color: #334155; margin-top: 2.5px; line-height: 1.18;">
            <strong>Archival Plate:</strong> Signing of the Treaty of Versailles inside the Hall of Mirrors (28 June 1919, Public Domain) — delegates crowding to witness the disputed peace.
          </div>
        </div>
        <div style="display: flex; flex-direction: column; justify-content: space-between; font-family: 'Inter', sans-serif;">
          <div>
            <div style="font-size: 6.4pt; font-weight: 900; text-transform: uppercase; color: #b45309; letter-spacing: 0.4px; margin-bottom: 2px;">
              Primary Evidence Pre-Flight &bull; 3 Details to Spot
            </div>
            <ul style="margin: 0 0 4px 0; padding-left: 13px; font-size: 6.5pt; line-height: 1.25; color: #0f172a;">
              <li style="margin-bottom: 2px;">Hundreds of Allied diplomats, journalists, and soldiers standing on benches to watch German representatives sign in the exact hall where the German Empire was proclaimed in 1871.</li>
              <li style="margin-bottom: 2px;">German delegates were excluded from negotiations and given fifteen days to sign or face renewed invasion — sparking instant fury over a “Diktat”.</li>
              <li>Behind the solemn ceremony lay bitter disagreements among the Big Three over security, reparations, and Woodrow Wilson’s new League of Nations.</li>
            </ul>
          </div>
          <div style="border: 1.2px solid #1e3a5f; border-left: 3.5px solid #b45309; background: #ffffff; border-radius: 3px; padding: 4px 6px;">
            <div style="font-size: 6.0pt; font-weight: 900; text-transform: uppercase; color: #1e3a5f; margin-bottom: 1px;">Class Discussion Prompt</div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 7.4pt; font-weight: 700; font-style: italic; color: #0f172a; line-height: 1.22;">
              Why did the peacemaking hopes of June 1919 collapse into another global war just twenty years later?
            </div>
          </div>
        </div>
      </div>

      <!-- 4. Personal Learning Checklist (Full 12 Enquiries of AQA 8145/1B/B) -->
      <div style="border: 1.3px solid #0f172a; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #1e3a5f; color: #ffffff; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between; flex-shrink: 0;">
          <span>AQA GCSE 8145/1B/B Personal Learning Checklist (1918–1939)</span>
          <span>Tick as You Master Each Enquiry</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; flex: 1;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.2px solid #0f172a; font-family: 'Inter', sans-serif; font-size: 6.0pt; text-transform: uppercase; color: #0f172a;">
              <th style="padding: 2px 6px; text-align: left; border-right: 1px solid #cbd5e1;">Specification Part &amp; Mandatory Enquiry</th>
              <th style="padding: 2px; text-align: center; border-right: 1px solid #cbd5e1; width: 13mm;">Taught</th>
              <th style="padding: 2px; text-align: center; width: 13mm;">Revised</th>
            </tr>
          </thead>
          <tbody>${plcRowsHtml}</tbody>
        </table>
      </div>

      <!-- 5. 4-Cell AQA Paper 1 Section B (40 + 4 SPaG = 44 Marks • 60 Mins) Exam Guide Strip -->
      <div style="flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 900; text-transform: uppercase; color: #1e3a5f; margin-bottom: 2px; display: flex; justify-content: space-between;">
          <span>AQA Paper 1 Section B (8145/1B/B) Exam Question Tariffs</span>
          <span>Total: 40 Marks + 4 SPaG = 44 Marks &bull; 60 Minutes</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px;">
          ${qStrip}
        </div>
      </div>

      ${renderClassicFooter(1)}
    </div>
  </div>`;
}

function renderMonochromeSourceBox(src, heightMm = 36) {
  const b64 = src.image ? getBase64Image(src.image) : '';
  if (b64) {
    return `
      <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 3px 5.5px; background: #f4f4f5; display: flex; flex-direction: column;">
        <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 900; text-transform: uppercase; border-bottom: 0.8px solid #000000; padding-bottom: 1px; margin-bottom: 2px;">
          Source ${esc(src.letter)} &bull; ${esc(src.title)}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 5.5pt; font-style: italic; color: #000000; line-height: 1.14; margin-bottom: 2px;">
          ${esc(src.provenance)}
        </div>
        <div style="height: ${heightMm}mm; background: #ffffff; border: 0.8px solid #000000; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 1.5px;">
          <img src="${b64}" alt="${esc(src.image_alt || src.title)}" style="max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%) contrast(1.12);">
        </div>
      </div>`;
  }
  const quoteText = String(src.quote || src.text || src.caption || '').trim();
  return `
      <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 3.5px 6px; background: #f4f4f5; display: flex; flex-direction: column;">
        <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 900; text-transform: uppercase; border-bottom: 0.8px solid #000000; padding-bottom: 1px; margin-bottom: 2px;">
          Source ${esc(src.letter)} &bull; ${esc(src.title)}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 5.6pt; font-style: italic; color: #000000; line-height: 1.14; margin-bottom: 2.5px;">
          ${esc(src.provenance)}
        </div>
        <div style="font-family: 'Georgia', serif; font-size: 6.7pt; color: #000000; line-height: 1.26;">
          &ldquo;${esc(quoteText)}&rdquo;
        </div>
      </div>`;
}

function renderLessonSpread(cfg) {
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=aqa_conflict_interwar&lesson=${cfg.lessonId}`;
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
                 <strong style="font-style: normal; color: #000000; margin-right: 4px;">[MODELLED STAGE 1 SHORTHAND]:</strong> 11 Nov 1918: Armistice signed at Compi&egrave;gne &rarr; 10m soldiers dead, 20m wounded
               </div>
               <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-style: italic; color: #334155;">
                 4 empires collapse (German, Austro-Hungarian, Russian, Ottoman) &rarr; famine, Spanish flu &amp; ruined N. France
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

  const methodStripHtml = `
      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
        ${cfg.task2.methodCells
          .map(
            ([h, b], idx) => `
          <div style="padding: 2.5px 5px; ${idx < 2 ? 'border-right: 1px solid #000000;' : ''} font-family: 'Inter', sans-serif; font-size: 6.0pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">${h}</strong>
            <span>${b}</span>
          </div>`,
          )
          .join('')}
      </div>
      <div style="padding: 2px 6px; background: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.0pt; color: #000000; line-height: 1.15;">
        <strong>Bridge From Left Page:</strong> Draw evidence from Stages 1–5 &bull; <strong>Connectives:</strong> ${cfg.task2.connectives}
      </div>`;

  let rectoHeaderLabel = '';
  let rectoRightBadge = '';
  let rectoContentHtml = '';

  if (cfg.rectoMode === 'q1_q3') {
    rectoHeaderLabel = `${cfg.code} &bull; AQA Paper 1 Section B (8145/1B/B) Source Analysis &amp; Account`;
    rectoRightBadge = '12 Marks Total &bull; 15 Minutes';
    const src0 = cfg.printedSources[0];
    const hasImg = src0 && src0.image && getBase64Image(src0.image);

    const q1BlockHtml = hasImg
      ? `
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3.5px 7px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">${cfg.task1.header}</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="display: grid; grid-template-columns: 58mm 1fr; gap: 7px; align-items: start; margin-bottom: 2px;">
          ${renderMonochromeSourceBox(src0, 34)}
          <div style="display: flex; flex-direction: column;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.1pt; font-weight: 800; color: #000000; line-height: 1.16; margin-bottom: 2px;">
              ${formatMarksNowrap(esc(cfg.task1.stem))}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 5.9pt; color: #000000; margin-bottom: 1.5px; border-top: 0.8px dashed #000000; padding-top: 1.5px;">
              ${cfg.task1.method}
            </div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
          </div>
        </div>
      </div>`
      : `
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3.5px 7px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">${cfg.task1.header}</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        ${src0 ? `<div style="margin-bottom: 2.5px;">${renderMonochromeSourceBox(src0, 26)}</div>` : ''}
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.2pt; font-weight: 800; color: #000000; line-height: 1.15; margin-bottom: 1.5px;">
          ${formatMarksNowrap(esc(cfg.task1.stem))}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 5.9pt; color: #000000; margin-bottom: 1px; border-top: 0.8px dashed #000000; padding-top: 1.5px;">
          ${cfg.task1.method}
        </div>
        <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
      </div>`;

    rectoContentHtml = `
      ${q1BlockHtml}
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 2.5px; background: #ffffff; flex-shrink: 0;">
        <div style="padding: 3px 7px; border-bottom: 1px solid #000000; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; gap: 8px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">${cfg.task2.header}</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.3pt; font-weight: 800; color: #000000; line-height: 1.16;">
            ${formatMarksNowrap(esc(cfg.task2.stem))}
          </div>
        </div>
        ${methodStripHtml}
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 2px 0;"></div>`;
  } else if (cfg.rectoMode === 'q2_full') {
    rectoHeaderLabel = `${cfg.code} &bull; AQA Paper 1 Section B (8145/1B/B) Dedicated Source Utility Practice`;
    rectoRightBadge = '12 Marks &bull; 15 Minutes';
    rectoContentHtml = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-bottom: 3.5px; flex-shrink: 0;">
        ${cfg.printedSources.slice(0, 2).map((s) => renderMonochromeSourceBox(s, 36)).join('')}
      </div>
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 3px; background: #ffffff; flex-shrink: 0;">
        <div style="padding: 3.5px 7px; border-bottom: 1px solid #000000; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; gap: 8px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">${cfg.task2.header}</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.5pt; font-weight: 800; color: #000000; line-height: 1.16;">
            ${formatMarksNowrap(esc(cfg.task2.stem))}
          </div>
        </div>
        ${methodStripHtml}
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 2px 0;"></div>`;
  } else {
    // q4_full: Dedicated Full-Page 16 + 4 SPaG Essay with compact 3-box planner + generous writing space!
    rectoHeaderLabel = `${cfg.code} &bull; AQA Paper 1 Section B (8145/1B/B) Dedicated Extended Essay Practice`;
    rectoRightBadge = '16 Marks + 4 SPaG = 20 Marks &bull; 25 Minutes';
    rectoContentHtml = `
      <div style="border: 1.5px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="padding: 4.5px 8px; border-bottom: 1.1px solid #000000; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">${cfg.task2.header}</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 7px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 16 &nbsp;+&nbsp; &nbsp;&nbsp;&nbsp; / 4 SPaG</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 900; color: #000000; line-height: 1.2;">
            ${formatMarksNowrap(esc(cfg.task2.stem))}
          </div>
        </div>
        ${methodStripHtml}
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-top: 1px solid #000000; background: #ffffff;">
          <div style="padding: 2.5px 6px; border-right: 1px solid #000000; min-height: 15mm;">
            <div style="font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 900; text-transform: uppercase;">Plan Box 1 &bull; Named Factor Evidence:</div>
          </div>
          <div style="padding: 2.5px 6px; border-right: 1px solid #000000; min-height: 15mm;">
            <div style="font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 900; text-transform: uppercase;">Plan Box 2 &bull; Other Factor(s) Evidence:</div>
          </div>
          <div style="padding: 2.5px 6px; min-height: 15mm;">
            <div style="font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 900; text-transform: uppercase;">Plan Box 3 &bull; Interaction &amp; Overall Verdict:</div>
          </div>
        </div>
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 2px 0;"></div>`;
  }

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
          unitId: 'aqa_conflict_interwar',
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
          ${rectoHeaderLabel}
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">
          ${rectoRightBadge}
        </span>
      </div>

      ${rectoContentHtml}

      ${renderClassicFooter(cfg.rightPage)}
    </div>
  </div>`;
}

function renderCentrefoldCanvas() {
  const qrSvg = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_conflict_interwar`);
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
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase;">1918–1925: Peacemaking &amp; Early League</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          Open Center-Spine Specification Canvas (Turning Points 1–6)
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.5pt; color: #000000; line-height: 1.18;">
          <strong>HOW TO USE THIS CANVAS (pp. 26–27):</strong> Branch key causes, treaties, and dates into the open space on the left, and direct diplomatic consequences into the open space on the right, using retrieval before checking your textbook.
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 4px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 14px; bottom: 14px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(CENTREFOLD_DATA.leftNodes)}
      </div>
      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 800; text-transform: uppercase;">Continues Across Page 27 (1925–1939) &#10132;</span>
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
            Depression, League Crises, Appeasement &amp; Road to War (Turning Points 7–12)
          </h2>
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.5pt; color: #000000; line-height: 1.18;">
            <strong>CHECK &amp; REVISE:</strong> Test every causal link from Locarno (1925) to September 1939 before sitting the Consolidation Workout (pp. 28–29) and Closed-Book Mini-Mock (pp. 30–31).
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
        <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 800; text-transform: uppercase;">21-Year Inter-War Spine Complete (1918–1939) &#10132;</span>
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

  const renderVisualQ1Drill = (dr, idx) => {
    const b64 = getBase64Image(dr.image);
    return `
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3px 7px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-bottom: 1.5px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; text-transform: uppercase;">Q1 Visual Drill ${idx + 1} &bull; ${esc(dr.sourceTitle)} (5 mins)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap; flex-shrink: 0;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="display: grid; grid-template-columns: 44mm 1fr; gap: 6px; align-items: start;">
          <div style="border: 1px solid #000000; padding: 2px; background: #f4f4f5;">
            <div style="height: 29mm; background: #ffffff; display: flex; align-items: center; justify-content: center; overflow: hidden;">
              <img src="${b64}" alt="${esc(dr.sourceTitle)}" style="max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%) contrast(1.12);">
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 5.0pt; font-style: italic; line-height: 1.12; margin-top: 1.5px;">${esc(dr.provenance)}</div>
          </div>
          <div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.0pt; font-weight: 800; color: #000000; line-height: 1.15; margin-bottom: 1px;">${formatMarksNowrap(esc(dr.question))}</div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
          </div>
        </div>
      </div>`;
  };

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-28" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">Master Consolidation Workout &bull; Chronology &amp; Causation</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Score: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 14</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.14;">
          Sequencing the Inter-War Years (1918–1939) &amp; Causal Links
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
              <th style="padding: 1.5px 5px; text-align: left; border-right: 1px solid #ffffff;">AQA 8145/1B/B Specification Turning Point</th>
              <th style="padding: 1.5px; border-right: 1px solid #ffffff;">Month / Year</th>
              <th style="padding: 1.5px;">Order</th>
            </tr>
          </thead>
          <tbody>${seqRowsHtml}</tbody>
        </table>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase;">TASK B &bull; Cause &rarr; Direct International Consequence Chain</span>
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
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">Exam Workout &bull; AQA Q1 Visual Sources &amp; Q3 Account</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">16 Marks Total &bull; 20 Minutes</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.14;">
          Rapid AQA Paper 1B Visual Evidence &amp; Crisis Account Drills
        </h2>
      </div>

      ${renderVisualQ1Drill(WORKOUT_DATA.q1Drill1, 0)}
      ${renderVisualQ1Drill(WORKOUT_DATA.q1Drill2, 1)}

      <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 4px 7px; display: flex; flex-direction: column; background: #ffffff; margin-bottom: 2px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">Q3 Drill &bull; Write an Account of an International Crisis (10 mins)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.3pt; font-weight: 800; color: #000000; line-height: 1.16; margin-bottom: 2px; flex-shrink: 0;">${formatMarksNowrap(esc(WORKOUT_DATA.q3Drill.question))}</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; border-top: 0.8px dashed #000000; padding-top: 1.5px; margin-bottom: 2px; flex-shrink: 0;">
          <strong>Checklist:</strong> &#9633; Trigger (Wal-Wal &amp; Oct 1935 invasion) &nbsp;&bull;&nbsp; &#9633; Escalation (Suez open &amp; Hoare-Laval leak) &nbsp;&bull;&nbsp; &#9633; Consequence (Haile Selassie &amp; Axis)
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>

      ${renderClassicFooter(29)}
    </div>
  </div>`;
}

function renderColdMiniMockSpread() {
  const mm = MINI_MOCK_DATA;
  const srcAB64 = getBase64Image(mm.sourceA.image);
  return `
  <div class="page page-container verso-page interior-monochrome" id="page-30" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.8px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 4px; background: #f4f4f5; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding-bottom: 2px; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 7px; border-radius: 2px;">Closed-Book Unscaffolded Mini-Mock</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">40 Minutes &bull; Total (pp. 30–31): &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 28 + 4 SPaG</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 900;">${esc(mm.title)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 700; white-space: nowrap;">Answer Q1, Q3 (p. 30) &amp; Q4 (p. 31) without notes.</span>
        </div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 4px 7px; margin-bottom: 4px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">Q1 &bull; Visual Source Analysis (5 mins &bull; Unscaffolded)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="display: grid; grid-template-columns: 58mm 1fr; gap: 7px; align-items: start;">
          <div style="border: 1.1px solid #000000; padding: 2.5px 4px; background: #f4f4f5;">
            <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; text-transform: uppercase; border-bottom: 0.8px solid #000000; padding-bottom: 1px; margin-bottom: 2px;">${esc(mm.sourceA.label)} &bull; ${esc(mm.sourceA.title)}</div>
            <div style="height: 36mm; background: #ffffff; display: flex; align-items: center; justify-content: center; overflow: hidden;">
              <img src="${srcAB64}" alt="${esc(mm.sourceA.title)}" style="max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%) contrast(1.12);">
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 5.2pt; font-style: italic; line-height: 1.12; margin-top: 1.5px;">${esc(mm.sourceA.provenance)}</div>
          </div>
          <div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.2pt; font-weight: 800; line-height: 1.18; margin-bottom: 2px;">${formatMarksNowrap(esc(mm.q1.stem))}</div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
          </div>
        </div>
      </div>

      <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 4px 7px; display: flex; flex-direction: column; background: #ffffff; margin-bottom: 2px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">Q3 &bull; Write an Account of an International Crisis (10 mins &bull; Unscaffolded)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.4pt; font-weight: 800; line-height: 1.18; margin-bottom: 2px; flex-shrink: 0;">${formatMarksNowrap(esc(mm.q3.stem))}</div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>

      ${renderClassicFooter(30)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-31" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.5px solid #000000; border-radius: 3px; padding: 4.5px 8px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">Q4 &bull; Extended Statement Evaluation Essay (25 mins &bull; Unscaffolded)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 7px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 16 &nbsp;+&nbsp; &nbsp;&nbsp;&nbsp; / 4 SPaG</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.9pt; font-weight: 900; color: #000000; line-height: 1.2;">
          <strong>Q4</strong> &nbsp;${formatMarksNowrap(esc(mm.q4.stem))}
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 3.5px 0;"></div>

      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 3.5px 8px; background: #f4f4f5; margin-bottom: 2px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase;">Post-Mock Green-Pen Feedback &amp; Improvement Target (DIRT)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.3pt; font-weight: 700;">Record total (/32) on Back Cover (Page 32)</span>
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
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_conflict_interwar`);

  const rowsHtml = lessons
    .map((l) => {
      const t1Cell = l.task1 ? `${l.task1.codeLabel}: ___/${l.task1.marks}` : 'Full-Page';
      const t2Cell = `${l.task2.codeLabel}: ___/${l.task2.marks}`;
      return `
      <tr style="border-bottom: 0.9px solid #cbd5e1; background: #ffffff;">
        <td style="padding: 3px 5px; font-family: 'Inter', sans-serif; font-size: 6.3pt; font-weight: 900; color: #1e3a5f; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.code}</td>
        <td style="padding: 3px 5px; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 700; color: #0f172a; border-right: 1px solid #cbd5e1;">${esc(l.subTitle)}</td>
        <td style="padding: 3px 4px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 700; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.pages}</td>
        <td style="padding: 3px 4px; font-family: 'Inter', sans-serif; font-size: 5.9pt; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${t1Cell}</td>
        <td style="padding: 3px 4px; font-family: 'Inter', sans-serif; font-size: 5.9pt; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${t2Cell}</td>
        <td style="padding: 3px 4px; text-align: center; width: 12mm;"><span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
      </tr>`;
    })
    .join('');

  return `
  <div class="page page-container back-cover-page" id="page-32" style="padding: 5mm 7mm; background: #ffffff;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 6px;">
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); color: #ffffff; border-radius: 4px; padding: 7px 11px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;">
        <div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800; color: #fcd34d; text-transform: uppercase; letter-spacing: 0.6px;">
            PROGRESS TRACKER &amp; ASSESSMENT RECORD &bull; AQA 8145/1B/B
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 13.5pt; font-weight: 900; margin: 1px 0 0 0; color: #ffffff;">
            Conflict and Tension, 1918–1939: Course Mastery Log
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
              <td style="padding: 3.5px 5px; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 800; color: #0f172a; border-right: 1px solid #cbd5e1;">Master Chronology, Causation &amp; Q1 Visual / Q3 Drills</td>
              <td style="padding: 3.5px 4px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 700; text-align: center; border-right: 1px solid #cbd5e1;">pp. 28–29</td>
              <td style="padding: 3.5px 4px; font-family: 'Inter', sans-serif; font-size: 6.0pt; text-align: center; border-right: 1px solid #cbd5e1;">p. 28: ___/14</td>
              <td style="padding: 3.5px 4px; font-family: 'Inter', sans-serif; font-size: 6.0pt; text-align: center; border-right: 1px solid #cbd5e1;">p. 29: ___/16</td>
              <td style="padding: 3.5px 4px; text-align: center;"><span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
            </tr>
            <tr style="background: #fef3c7;">
              <td style="padding: 3.5px 5px; font-family: 'Inter', sans-serif; font-size: 6.3pt; font-weight: 900; color: #92400e; border-right: 1px solid #cbd5e1;">Mini-Mock</td>
              <td style="padding: 3.5px 5px; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 900; color: #0f172a; border-right: 1px solid #cbd5e1;">Closed-Book AQA Paper 1B Mini-Mock (Q1 + Q3 + Q4)</td>
              <td style="padding: 3.5px 4px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 800; text-align: center; border-right: 1px solid #cbd5e1;">pp. 30–31</td>
              <td style="padding: 3.5px 4px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 800; text-align: center; border-right: 1px solid #cbd5e1;">Q1+Q3: ___/12</td>
              <td style="padding: 3.5px 4px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 800; text-align: center; border-right: 1px solid #cbd5e1;">Q4: ___/20</td>
              <td style="padding: 3.5px 4px; text-align: center;"><span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="border: 1.3px solid #1e3a5f; border-radius: 4px; padding: 6px 9px; background: #f8fafc; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase; color: #1e3a5f; margin-bottom: 3px;">
          Exam-Hall Golden Rules for AQA Paper 1 Section B (8145/1B/B &bull; 60 Minutes &bull; 40 + 4 SPaG Marks)
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-family: 'Inter', sans-serif; font-size: 6.3pt; color: #0f172a; line-height: 1.28;">
          <div><strong>1. Cartoon Discipline (Q1 &amp; Q2):</strong> Never dismiss political cartoons as “just funny”. Decode visual symbols and judge every source strictly at its publication date.</div>
          <div><strong>2. Q2 Utility Formula (12m):</strong> Cover Content + Provenance + Own Knowledge on BOTH Sources B and C, then finish with a clear comparative verdict.</div>
          <div><strong>3. Q3 Account &amp; Q4 Essay (8m / 16+4):</strong> For Q3 explain 2–3 linked causal phases; for Q4 weigh 3+ factors, link them, and earn full 4/4 SPaG using precise diplomatic terms.</div>
          <div><strong>4. Digital Revision Companion:</strong> Scan the QR code for interactive Living Timelines, 5-Ring Mind Map, Quick Story Sheets, and 3&times; 44-mark Mocks.</div>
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
  <title>Conflict and Tension, 1918–1939 (AQA 8145/1B/B) — 32-Page Golden-Template Pupil Workbook</title>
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
  console.log('📘 COMPILING 32-PAGE GOLDEN-TEMPLATE PUPIL WORKBOOK (AQA 8145/1B/B)');
  console.log('======================================================================\n');

  const html = buildWorkbookHtml();
  const pubHtml = path.join(ROOT, 'public', 'units', 'aqa_conflict_interwar', 'pupil_workbook.html');
  const srcHtml = path.join(ROOT, 'units', 'aqa_conflict_interwar', 'pupil_workbook.html');
  const pdfPath = path.join(ROOT, 'public', 'pdfs', 'aqa_conflict_interwar_pupil_workbook.pdf');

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
    for (const pNum of [1, 2, 3, 5, 9, 25, 26, 29, 30, 31, 32]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `aqa_conflict_interwar_wb_p${String(pNum).padStart(2, '0')}.png`),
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
