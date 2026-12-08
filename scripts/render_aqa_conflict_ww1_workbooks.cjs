/**
 * scripts/render_aqa_conflict_ww1_workbooks.cjs
 *
 * Compiles the 32-Page (8 folded A3 sheets) Golden-Template Pupil Workbook for
 * AQA GCSE (9–1) History Paper 1 Section B Option BA (8145/1B/A):
 * Conflict and Tension: The First World War, 1894–1918.
 *
 * Exact 32-Page Saddle-Stitch Architecture:
 *  - Page 1:       Full-Colour Balanced Front Cover (Chain of Friendship 1914, 12-Row AQA 8145/1B/A Spec PLC, 4-Cell Q1–Q4 Guide Strip)
 *  - Pages 2–25:   12 Double-Page Enquiry Spreads:
 *                  - Verso: 5-Stage Chronological Spine (Stage 1 worked Cornell shorthand on P2 ONLY) + 10-Term Vocab Checklist + Lesson QR
 *                  - Recto (Paper 1B Specialist Layouts):
 *                    * 5 × Q1 (4m, with real monochrome sources/cartoons) + Q3 Write an Account (8m) [L1, L3, L5, L9, L11]
 *                    * 4 × Dedicated Full-Page Q2 Utility of Sources (12m, with printed sources) [L2, L6, L8, L12]
 *                    * 3 × Dedicated Full-Page Q4 Statement Evaluation Essay (16m + 4 SPaG = 20m, generous writing lines) [L4, L7, L10]
 *  - Pages 26–27:  Open Center-Spine Master Revision Mind-Map Canvas (12 Turning Points, 1894–1918)
 *  - Pages 28–29:  Master Chronology, Causation & AQA Q1 Visual Sources / Q3 Account Consolidation Workout
 *  - Pages 30–31:  Closed-Book Unscaffolded AQA Paper 1B Mini-Mock (28 + 4 SPaG = 32 Marks: Q1 4m + Q3 8m on p.30, full-page Q4 16+4 SPaG on p.31) + DIRT
 *  - Page 32:      Standard Back Cover (14-Row Progress & Mark Tracker, Hub QR, Paper 1B Golden Rules, AQA Non-Endorsement Notice)
 *
 * Enforces:
 *  - Pure #000000 monochrome interior (Pages 2–31) & single-layer mirrored narrow margins (@page margin: 0, 6mm outer / 9mm spine)
 *  - Uniform 8.5mm open ruled lines across Verso & Recto
 *  - Zero school identifiers (strictly The History Revision Hub / school-brand-target)
 *  - 0px overflow + Cover Legibility Gate via check_overflows.cjs --strict + exact 32-page Skia pdf-parse gate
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
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\8225f17c-28b2-4961-9ed8-3501badd57e4\\scratch\\print_previews';

const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'aqa_conflict_ww1.json'), 'utf8'));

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

// Reuse exact proven Golden-Template CSS from the master workbook stylesheet + headless Chromium SVG safety rule
const cmeGoldenSrc = fs.readFileSync(path.join(ROOT, 'scripts', 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract GOLDEN_STYLE from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0].replace('</style>', '\n    svg g { opacity: 1 !important; }\n  </style>');

const RAW_LESSON_VOCAB_10 = {
  0: ['Otto von Bismarck', 'Triple Alliance (1882)', 'Franco-Russian Pact', 'Splendid Isolation', 'Entente Cordiale', 'Triple Entente (1907)', 'Encirclement Fears', 'Military Commitments', 'Armed Blocs', 'Two-Front War'],
  1: ['Weltpolitik', 'Place in the Sun', 'Admiral Tirpitz', 'Navy Laws (1898/1900)', 'Risk Theory', 'HMS Dreadnought (1906)', 'Two-Power Standard', 'Naval Arms Race', 'Schlieffen Plan', 'Plan XVII'],
  2: ['Tangier Crisis (1905)', 'Algeciras Conference', 'Agadir Crisis (1911)', 'Gunboat Panther', 'Bosnian Crisis (1908)', 'Slav Nationalism', 'Balkan Wars (1912–13)', 'Balkan Powder Keg', 'Naval Talks (1912)', 'Pan-Slav Serbia'],
  3: ['Sarajevo (28 Jun 14)', 'Franz Ferdinand', 'Gavrilo Princip', 'Black Hand', 'German Blank Cheque', 'Austrian Ultimatum', 'July Crisis', 'Secret Mobilisation', 'Belgian Neutrality', '4 August 1914'],
  4: ['Helmuth von Moltke', 'Siege of Liège', 'BEF at Mons', '10-Day Russian Speed', 'Battle of the Marne', 'Paris Taxis', 'River Aisne Retreat', 'Race to the Sea', 'First Ypres (1914)', '475-Mile Trench Wall'],
  5: ['Front-Line Trench', 'No Man’s Land', 'Trench Foot & Lice', 'War of Attrition', 'Barbed Wire & Maxim', 'Creeping Barrage', 'Chlorine & Mustard', 'Somme Tanks (1916)', 'Cambrai (1917)', 'RFC Spotter Planes'],
  6: ['Battle of Verdun', 'Philippe Pétain', 'Bleed France White', '1 July 1916 Somme', 'Pals Battalions', '57,470 Casualties', 'Sir Douglas Haig', 'Attritional Debate', 'Passchendaele (1917)', 'Churned Drainage'],
  7: ['Gallipoli (1915)', 'ANZAC Landings', 'Mustafa Kemal', 'Eastern & African', 'African Porters', 'Naval Blockade', 'Battle of Jutland', 'RMS Lusitania (1915)', 'Unrestricted U-Boats', 'Convoy System (1917)'],
  8: ['Bolshevik Revolution', 'Vladimir Lenin', 'Brest-Litovsk (1918)', '50 German Divisions', 'Zimmermann Telegram', 'Woodrow Wilson', '6 April 1917 Entry', '$7bn US Credit', 'American Doughboys', 'Allied Morale'],
  9: ['Erich Ludendorff', 'Spring Offensive', 'Operation Michael', 'Stormtrooper Tactics', '40-Mile Advance', 'Overstretched Supply', 'Depot Looting', '800,000 Casualties', 'Marshal Foch Unified', 'Second Marne (1918)'],
  10: ['Battle of Amiens', '8 August Black Day', 'Sound-Ranging Fire', 'Mark V & Whippets', 'RAF Air Support', 'Combined-Arms', 'Hundred Days (1918)', 'Hindenburg Line', 'St Quentin Canal', 'Chinese Labour Corps'],
  11: ['Turnip Winter', '750k Blockade Dead', 'January 1918 Strikes', 'Kiel Mutiny (Nov 18)', 'German Revolution', '9 Nov Abdication', 'Philipp Scheidemann', 'Matthias Erzberger', '11 Nov Armistice', 'Stab-in-Back Myth'],
};

const SHUFFLE_ORDER = [5, 1, 8, 3, 0, 9, 4, 2, 7, 6];
function getShuffledVocab10(idx) {
  const raw = RAW_LESSON_VOCAB_10[idx] || [];
  return SHUFFLE_ORDER.map((i) => raw[i]).filter(Boolean);
}

const CENTREFOLD_DATA = {
  leftNodes: [
    { num: 1, date: '1882–1907', title: 'The Alliance System', part: 'Part 1.1', leftCue: 'Triple Alliance vs Franco-Russian', rightCue: 'Triple Entente & Encirclement', teacherLeft: 'Bismarck created the 1882 Triple Alliance; Wilhelm II dropped Russia in 1890, driving the 1894 Franco-Russian Alliance.', teacherRight: 'Britain ended Splendid Isolation via the 1904 Entente Cordiale and 1907 Triple Entente, locking two armed camps.' },
    { num: 2, date: '1898–1914', title: 'Weltpolitik & Naval Race', part: 'Part 1.2', leftCue: 'Navy Laws & Colonial Friction', rightCue: 'HMS Dreadnought & War Plans', teacherLeft: 'Kaiser Wilhelm’s Weltpolitik and Tirpitz’s Navy Laws challenged Britain’s global trade and colonies.', teacherRight: 'HMS Dreadnought (1906) launched a 29-to-17 warship race alongside rigid timetables like Germany’s Schlieffen Plan.' },
    { num: 3, date: '1905–1913', title: 'Morocco & Balkan Crises', part: 'Part 1.3', leftCue: 'Tangier (1905) & Agadir (1911)', rightCue: 'Bosnia (1908) & Balkan Wars', teacherLeft: 'German gunboat diplomacy in Morocco backfired by cementing Britain and France’s 1912 naval agreement.', teacherRight: 'Austria’s 1908 annexation of Bosnia and the 1912–13 Balkan Wars emboldened Serbia while humiliating Russia.' },
    { num: 4, date: 'JUN–AUG 1914', title: 'Sarajevo & July Crisis', part: 'Part 1.4', leftCue: 'Princip Shootings & Blank Cheque', rightCue: 'Mobilisation, Belgium & Britain', teacherLeft: 'Gavrilo Princip killed Archduke Franz Ferdinand on 28 June; Germany issued Vienna its 5 July Blank Cheque.', teacherRight: 'Russian mobilisation triggered German attacks via Belgium on 4 August, bringing Britain into war.' },
    { num: 5, date: 'AUG–NOV 1914', title: 'Schlieffen Failure & Marne', part: 'Part 2.1', leftCue: 'Moltke, Liège, Mons & Russia', rightCue: 'Marne Retreat & Race to the Sea', teacherLeft: 'Belgian resistance at Liège, the BEF at Mons, and 10-day Russian speed derailed Germany’s weakened right wing.', teacherRight: 'Allied counter-attacks at the Marne and First Ypres locked a 475-mile trench wall from Belgium to Switzerland.' },
    { num: 6, date: '1914–1917', title: 'Trench Warfare & Tech', part: 'Part 2.2', leftCue: 'Three-Line Trenches & Wire', rightCue: 'Gas, Barrages, Tanks & Planes', teacherLeft: 'Barbed wire and machine guns gave defenders dominance amid mud, lice, trench foot, and attrition.', teacherRight: 'Armies tested chlorine/mustard gas, creeping barrages, Somme/Cambrai tanks, and spotter planes.' },
  ],
  rightNodes: [
    { num: 7, date: '1916–1917', title: 'Verdun, Somme & Ypres', part: 'Part 2.3', leftCue: 'Bleed France White vs 1 July', rightCue: 'Flanders Mud & Haig Debate', teacherLeft: 'Verdun cost 700,000+ casualties; Haig’s Somme suffered 57,470 day-one casualties to relieve France.', teacherRight: 'Passchendaele (1917) drowned in shattered drainage craters—cementing fierce debate over Haig’s strategy.' },
    { num: 8, date: '1915–1917', title: 'Gallipoli & War at Sea', part: 'Part 2.4', leftCue: 'Kemal, Global Fronts & Porters', rightCue: 'Jutland (1916) & 1917 Convoys', teacherLeft: 'Mustafa Kemal defeated ANZACs at Gallipoli while Russia, the Middle East, and African porters tied down millions.', teacherRight: 'Jutland kept Britain’s blockade tight while Lloyd George’s May 1917 armed convoys crushed Germany’s U-boats.' },
    { num: 9, date: '1917–MAR 18', title: 'Russia Exit & US Entry', part: 'Part 3.1', leftCue: 'Bolsheviks & Brest-Litovsk', rightCue: 'Zimmermann, $7bn & 2m Troops', teacherLeft: 'Lenin’s Bolshevik exit via Brest-Litovsk freed 50+ German divisions for a brief spring 1918 edge.', teacherRight: 'Unrestricted U-boats and the Zimmermann Telegram brought $7bn in US credit, destroyers, and 10,000 doughboys daily.' },
    { num: 10, date: 'MAR–JUL 1918', title: 'Ludendorff Spring Offensive', part: 'Part 3.2', leftCue: 'Stormtroopers & 40-Mile Surge', rightCue: 'Supply Stretch & Second Marne', teacherLeft: 'Operation Michael stormtroopers broke trench deadlock with surprise barrages and rapid infiltration.', teacherRight: 'Lacking petrol and food after 800,000 losses, Germany fell to Foch’s unified counter-attack at Second Marne.' },
    { num: 11, date: 'AUG–NOV 1918', title: 'Amiens & Hundred Days', part: 'Part 3.3', leftCue: '8 Aug Black Day & Combined Arms', rightCue: 'St Quentin & Fall of Allies', teacherLeft: 'Silent sound-ranging guns, 500 tanks, RAF planes, and Dominion infantry broke German morale at Amiens.', teacherRight: 'Rolling Hundred Days breached the Hindenburg Line across St Quentin Canal as Bulgaria, Turkey, and Austria fell.' },
    { num: 12, date: 'OCT–11 NOV 18', title: 'Blockade, Mutiny & Truce', part: 'Part 3.4', leftCue: 'Turnip Winter & Kiel Mutiny', rightCue: '9 Nov Republic & 11 Nov Silence', teacherLeft: 'Blockade starvation (750k+ dead) triggered munitions strikes, the Kiel Mutiny, and Hindenburg’s peace plea.', teacherRight: 'Wilhelm II abdicated on 9 November; Erzberger signed Foch’s Compiègne Armistice ending fighting on 11 November.' },
  ],
};

const WORKOUT_DATA = {
  chronologyItems: [
    { letter: 'A', event: 'British and ANZAC forces land at Gallipoli against Mustafa Kemal’s Ottoman defenders', year: '25 Apr 1915', order: 5 },
    { letter: 'B', event: 'Germany launches Operation Michael starting Ludendorff’s 1918 Spring Offensive', year: '21 Mar 1918', order: 8 },
    { letter: 'C', event: 'Britain launches HMS Dreadnought, sparking the Anglo-German battleship race', year: 'Feb 1906', order: 1 },
    { letter: 'D', event: 'Combined-arms tanks, planes, and troops win the Battle of Amiens (“black day”)', year: '8 Aug 1918', order: 9 },
    { letter: 'E', event: 'British forces suffer 57,470 casualties on day one of the Battle of the Somme', year: '1 Jul 1916', order: 6 },
    { letter: 'F', event: 'Gavrilo Princip assassinates Archduke Franz Ferdinand in Sarajevo', year: '28 Jun 1914', order: 3 },
    { letter: 'G', event: 'Kaiser Wilhelm II sends the gunboat Panther to Agadir in the Second Moroccan Crisis', year: 'Jul 1911', order: 2 },
    { letter: 'H', event: 'German delegates sign the Compiègne Armistice ending WWI at 11:00 a.m.', year: '11 Nov 1918', order: 10 },
    { letter: 'I', event: 'Outraged by U-boats and the Zimmermann Telegram, the USA declares war on Germany', year: '6 Apr 1917', order: 7 },
    { letter: 'J', event: 'Allied counter-attacks at the Battle of the Marne wreck the Schlieffen Plan', year: 'Sep 1914', order: 4 },
  ],
  causeRows: [
    { cause: '1. Germany sends the Blank Cheque (5 July) and invades neutral Belgium (4 August 1914)', prompt: 'Explain the direct impact on how a Balkan crisis widened into world war:', answer: 'German backing encouraged Austria to bombard Belgrade, while violating Belgium’s 1839 Treaty of London neutrality forced Sir Edward Grey and Britain to declare war immediately.' },
    { cause: '2. Barbed wire and Vickers/Maxim machine guns dominate 475 miles of trenches (1914–1917)', prompt: 'Explain why fighting locked into a grim war of attrition rather than mobile breakthroughs:', answer: 'Two rapid-firing machine guns could wipe out infantry trapped on wire in no man’s land before reaching dugouts, turning offensives like Verdun and the Somme into slaughters of attrition.' },
    { cause: '3. Germany resumes unrestricted U-boat warfare alongside the Zimmermann Telegram (1917)', prompt: 'Explain how these moves reshaped both the Atlantic Ocean and the Western Front:', answer: 'Outraged US entry brought destroyers for May 1917 convoys—slashing losses below 1%—plus $7bn in credit and two million fresh doughboys that doomed Germany’s 1918 chances.' },
    { cause: '4. Combined-arms tactics breach the Hindenburg Line alongside four years of sea blockade (1918)', prompt: 'Explain why Imperial Germany collapsed completely between September and 11 November 1918:', answer: 'Amiens and the St Quentin Canal defeat crushed military hope (Hindenburg asked for peace on 3 Oct) while blockade hunger ignited the Kiel Mutiny, abdication on 9 Nov, and the Armistice.' },
  ],
  q1Drill1: {
    sourceLabel: 'Source A (Workout)',
    sourceTitle: '“Bravo, Belgium!” — Punch Cartoon (12 August 1914)',
    provenance: 'Political cartoon by F. H. Townsend published in Punch magazine, 12 August 1914, eight days after Germany invaded neutral Belgium.',
    image: '/images/aqa_conflict_ww1/l04_src_b_punch_bravo_belgium_1914.jpg',
    question: 'Source A supports Belgium and condemns Germany’s invasion in August 1914. How do you know? Explain your answer using Source A and your contextual knowledge. [4 marks]',
    wagoll: '<p>Source A strongly supports Belgium and condemns Germany because it depicts a giant armed German bully blocked at a padlocked field gate marked “No Thoroughfare” by a small yet defiant Belgian boy clutching a heavy club. From contextual knowledge, Germany invaded neutral Belgium on 4 August 1914 to execute its Schlieffen Plan against France; King Albert’s army tore up railways and held Liège for eleven days while Britain declared war to honour the 1839 Treaty of London.</p>',
  },
  q1Drill2: {
    sourceLabel: 'Source B (Workout)',
    sourceTitle: '18-Pounder Field Gun Mired in Mud at Langemarck, Third Ypres (16 October 1917)',
    provenance: 'Official British War Photograph (IWM Q 6087) taken at Langemarck during Third Ypres (Passchendaele), 16 October 1917.',
    image: '/images/aqa_conflict_ww1/l07_src_b_passchendaele_chateau_wood_1917.jpg',
    question: 'Source B shows that extreme mud made moving heavy weapons almost impossible at Passchendaele in 1917. How do you know? Explain your answer using Source B and your contextual knowledge. [4 marks]',
    wagoll: '<p>Source B clearly illustrates severe terrain difficulties because the heavy 18-pounder field gun sits sunken up to its axles inside waterlogged craters surrounded by blasted tree stumps, forcing exhausted gunners to heave in mud. From contextual knowledge, millions of British shells during the July–November 1917 Third Ypres offensive destroyed ancient Flemish drainage channels just as heavy summer and autumn rains struck, drowning horses, tanks, and men across Passchendaele.</p>',
  },
  q3Drill: {
    question: 'Write an account of how Allied combined-arms tactics and logistics broke German stalemate in 1918. [8 marks]',
    wagoll: '<p>After defeating Ludendorff’s supply-starved Spring Offensive at the July 1918 Second Battle of the Marne, Supreme Allied Commander Marshal Ferdinand Foch united British, French, Dominion, and American armies to seize the permanent initiative. First, at the surprise Battle of Amiens on 8 August 1918, Haig abandoned week-long warning bombardments in favour of silent sound-ranged artillery firing a sudden creeping barrage alongside 500 Mark V and Whippet tanks and low-flying RAF planes—gaining seven miles and capturing 16,000 surrendering Germans.</p><p>Second, Foch escalated pressure through staggered rolling blows across the entire Hundred Days Offensive (August–November 1918). Whenever German resistance stiffened in one sector, another Allied army attacked elsewhere so depleted enemy reserves could never rest or rebuild trenches.</p><p>Finally, superior logistics powered by American petrol lorries, rail engineers, and 140,000 Chinese Labour Corps workers kept food and shells moving behind advancing troops. On 29 September 1918, British and Australian units swam the St Quentin Canal to smash Germany’s concrete Hindenburg Line—triggering Hindenburg’s 3 October armistice demand.</p>',
  },
};

const MINI_MOCK_DATA = {
  title: 'End-of-Course Closed-Book Mini-Mock • AQA Paper 1B (8145/1B/A)',
  sourceA: {
    label: 'Source A',
    title: 'Recruits of the Lincolnshire Regiment Parading in August 1914',
    provenance: 'Imperial War Museum archival photograph Q 53285, August 1914, showing newly enlisted British volunteers before the Western Front stalemate.',
    image: '/images/aqa_conflict_ww1/l05_src_d_recruits_1914.jpg',
  },
  q1: {
    stem: 'Source A shows that many British men responded enthusiastically when war began in August 1914. How do you know? Explain your answer using Source A and your contextual knowledge. [4 marks]',
    wagoll: '<p>Source A visually shows strong wartime enthusiasm because a smiling column of young British volunteers marches smartly in plain civilian clothes and flat caps, grinning at the camera before even receiving khaki uniforms. From contextual knowledge, when Britain declared war on 4 August 1914 over Germany’s invasion of neutral Belgium, Lord Kitchener’s famous recruitment appeals inspired over 750,000 volunteers in weeks—many joining local Pals Battalions expecting a rapid war “over by Christmas”.</p>',
  },
  q3: {
    stem: 'Write an account of how the assassination of Archduke Franz Ferdinand led to the outbreak of the First World War in August 1914. [8 marks]',
    wagoll: '<p>The July Crisis began on 28 June 1914 when nineteen-year-old Bosnian Serb Black Hand nationalist Gavrilo Princip shot dead Austro-Hungarian heir Archduke Franz Ferdinand and Duchess Sophie in Sarajevo. Seeing an opportunity to crush rival Slav nationalism once and for all, Vienna secured Germany’s unconditional 5 July “Blank Cheque” and issued Serbia an intentionally harsh 48-hour ultimatum, shelling Belgrade on 28 July even though Serbia accepted nine of ten points.</p><p>Tension immediately widened into continental escalation because rival alliances and rigid mobilisation plans left zero time for compromise. Moving to defend fellow Slav Serbia, Tsar Nicholas II ordered general Russian mobilisation on 30 July. Fearing Germany’s Schlieffen Plan six-week timetable would collapse if Russia massed first, Berlin declared war on Russia (1 August) and France (3 August).</p><p>Finally, Germany’s Schlieffen Plan required marching through neutral Belgium to bypass French fortresses. When German armies crossed Belgium’s frontier on 4 August in breach of the 1839 Treaty of London, Britain honoured its treaty guarantee and declared war on Germany that night.</p>',
  },
  q4: {
    stem: '“The British naval blockade was the main reason Germany lost the First World War in November 1918.” How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
    wagoll: '<p>There is a strong historical case that Britain’s naval blockade was the underlying structural reason Germany lost the First World War. Imposed from August 1914 and protected after Jutland (1916), the Royal Navy slowly starved Germany of imported grain, nitrates for explosives, rubber, and oil. By the 1916–17 Turnip Winter, civilians survived on sawdust-cut bread; by 1918, malnutrition and Spanish flu had claimed over 750,000 lives, sparking million-strong strikes and shattering military discipline when starving stormtroopers looted well-stocked British depots. Without petrol lorries or horses—both casualties of the blockade—Germany’s 1918 Spring Offensive stalled, while idle, half-starved sailors ignited the Kiel Mutiny and German Revolution that forced Kaiser Wilhelm II to abdicate on 9 November.</p><p>However, a blockade alone does not force an army out of France while it still holds concrete fortresses; Allied battlefield breakthroughs in 1918 were equally decisive. After Ludendorff wasted 800,000 elite soldiers in his Spring Offensive and failed at the Second Marne, Supreme Commander Marshal Ferdinand Foch and British Field Marshal Sir Douglas Haig unleashed mature combined-arms tactics. At Amiens (8 August 1918)—“the black day of the German army”—surprise creeping barrages, 500 Mark V and Whippet tanks, and RAF aircraft shattered German morale, before rolling Hundred Days blows breached the Hindenburg Line across the St Quentin Canal on 29 September.</p><p>Crucially, US entry in April 1917 underpinned both economic and military collapse. Provoked by unrestricted U-boats and the Zimmermann Telegram, Washington rescued Britain financially with billions in loans, bolstered May 1917 Atlantic convoys with destroyers, and delivered two million fresh doughboys by November 1918—making German defeat unavoidable. Meanwhile, the autumn 1918 surrenders of Bulgaria, the Ottoman Empire, and Austria-Hungary left Germany exposed from the south and convinced Hindenburg on 3 October to demand an armistice.</p><p>In truth, Germany’s defeat was caused by total industrial and military overstretch: the British blockade bled Germany’s home front and transport, US entry made time Germany’s enemy, and Foch’s 1918 combined-arms Hundred Days turned internal weakness into outright battlefield collapse.</p><p>Overall, while the British naval blockade hollowed out Germany’s economy and sparked the November revolution, it was only decisive alongside American entry and the 1918 Allied Hundred Days offensives, which proved on the battlefield that Germany could no longer fight.</p>',
  },
};

// Paper 1B Recto Mode Assignment across the 12 lessons (exact 5 x q1_q3, 4 x q2_full, 3 x q4_full):
// - 5 × q1_q3 (Q1 4m + Q3 Account 8m): L1 (visual C), L3 (visual B), L5 (visual B), L9 (visual C), L11 (visual B)
// - 4 × q2_full (Dedicated Full-Page Q2 Utility 12m): L2 (visual B+C), L6 (visual C + text), L8 (visual B+D), L12 (diary + Hindenburg text)
// - 3 × q4_full (Dedicated Full-Page Q4 Essay 16m + 4 SPaG): L4 (July Crisis/Causes), L7 (Haig/Somme/Passchendaele), L10 (Spring Offensive)
const RECTO_MODE_BY_IDX = [
  'q1_q3',   // L1  (p. 3)  - Visual Alsace painting + Q3 Alliance Account
  'q2_full', // L2  (p. 5)  - Dedicated Full-Page Q2 (12m) Berlin Conf & Puck Naval Race cartoon
  'q1_q3',   // L3  (p. 7)  - Visual Punch Boiling Point cartoon + Q3 Balkan Crises Account
  'q4_full', // L4  (p. 9)  - Dedicated Full-Page Q4 (16 + 4 SPaG) July Crisis / Who Caused WWI
  'q1_q3',   // L5  (p. 11) - Visual Louvain Ruins photo + Q3 Schlieffen Failure Account
  'q2_full', // L6  (p. 13) - Dedicated Full-Page Q2 (12m) Western Front Trenches & Technology
  'q4_full', // L7  (p. 15) - Dedicated Full-Page Q4 (16 + 4 SPaG) Haig / Somme & Passchendaele
  'q2_full', // L8  (p. 17) - Dedicated Full-Page Q2 (12m) Wider War / War at Sea
  'q1_q3',   // L9  (p. 19) - Visual Wilson Congress + Q3 1917 Shifts Account
  'q4_full', // L10 (p. 21) - Dedicated Full-Page Q4 (16 + 4 SPaG) Spring Offensive Failure
  'q1_q3',   // L11 (p. 23) - Visual Sopwith Camel + Q3 Hundred Days Account
  'q2_full', // L12 (p. 25) - Dedicated Full-Page Q2 (12m) Turnip Winter & Hindenburg Oct 1918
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
      header: 'Question 3 &bull; Write an Account of How Crisis or Warfare Escalated (10 mins)',
      marks: 8,
      marksDisplay: '8',
      stem: `${cleanQuestionStem(q3.question)} [8 marks]`,
      wagoll: q3.model || '',
      methodCells: [
        ['1. Trigger Phase', 'Explain how the event began with precise dates, leaders &amp; context'],
        ['2. Escalation Link', 'Show cause &amp; effect: why tension grew or warfare transformed'],
        ['3. Wider Outcome', 'Explain the broader military or diplomatic consequence across 1894–1918'],
      ],
      connectives: '<em>Initially, pressure mounted when... &bull; This directly led to stalemate/escalation because... &bull; Consequently, the wider war shifted...</em>',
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
        <span class="footer-quip" style="text-align: right;">AQA GCSE (9–1) History (8145/1B/A) &bull; Conflict and Tension: The First World War, 1894–1918</span>
      </div>`;
  }
  return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left;">The History Revision Hub &bull; Golden-Template Pupil Workbook (Parts 1–3)</span>
        <span class="footer-page-num">Page ${pageNum} of ${TOTAL_PAGES}</span>
      </div>`;
}

function renderFrontCover() {
  const coverB64 = getBase64Image('/images/aqa_conflict_ww1/unit_cover_chain_of_friendship_1914.jpg');
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_conflict_ww1`);

  const enquiryPlcItems = [
    { partHeader: 'Part 1: The Causes of the First World War, 1894–1914' },
    { code: '1.1', title: 'The Alliance System: Triple Alliance, Franco-Russian Alliance & Triple Entente (1882–1907)', pp: 'pp. 2–3' },
    { code: '1.2', title: 'Anglo-German Rivalry: Weltpolitik, Colonial Tensions, HMS Dreadnought & War Plans', pp: 'pp. 4–5' },
    { code: '1.3', title: 'International Crises: Morocco (1905 & 1911), Bosnian Crisis (1908) & Balkan Wars', pp: 'pp. 6–7' },
    { code: '1.4', title: 'Outbreak of War: Sarajevo, German Blank Cheque, July Crisis & Belgium (1914)', pp: 'pp. 8–9' },
    { partHeader: 'Part 2: The First World War: Stalemate, 1914–1917' },
    { code: '2.1', title: 'The Schlieffen Plan: Reasons for Failure, Battle of the Marne & Race to the Sea (1914)', pp: 'pp. 10–11' },
    { code: '2.2', title: 'The Western Front: Trench Warfare, War of Attrition & New Technology (1914–1917)', pp: 'pp. 12–13' },
    { code: '2.3', title: 'Key Battles on the Western Front: Verdun (1916), the Somme (1916) & Passchendaele (1917)', pp: 'pp. 14–15' },
    { code: '2.4', title: 'The Wider War: Gallipoli (1915), Global Fronts, Jutland, Lusitania & Convoys (1914–17)', pp: 'pp. 16–17' },
    { partHeader: 'Part 3: Ending the War, 1917–1918' },
    { code: '3.1', title: 'Changes in Allied Forces: Bolshevik Revolution (1917), Brest-Litovsk & Entry of the USA', pp: 'pp. 18–19' },
    { code: '3.2', title: 'Military Developments in 1918: Ludendorff’s Spring Offensive & Second Battle of the Marne', pp: 'pp. 20–21' },
    { code: '3.3', title: 'Allied Advance in 1918: Battle of Amiens, Combined Arms, Hundred Days & Hindenburg Line', pp: 'pp. 22–23' },
    { code: '3.4', title: 'Germany Surrenders: British Blockade, Kiel Mutiny, Abdication & Armistice (11 Nov 1918)', pp: 'pp. 24–25' },
  ];

  const plcRowsHtml = enquiryPlcItems
    .map((row) => {
      if (row.partHeader) {
        return `
      <tr style="background: #fef2f2; border-bottom: 1px solid #94a3b8;">
        <td colspan="3" style="padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; color: #7f1d1d; text-transform: uppercase; letter-spacing: 0.2px;">
          ${esc(row.partHeader)}
        </td>
      </tr>`;
      }
      return `
      <tr style="border-bottom: 0.8px solid #cbd5e1; background: #ffffff;">
        <td style="padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.12; color: #0f172a; border-right: 1px solid #cbd5e1;">
          <strong style="color: #7f1d1d;">Part ${row.code}</strong> &bull; ${esc(row.title)} <span style="color: #64748b; font-weight: 600;">(${row.pp})</span>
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
    ['Q2 &bull; Utility of Sources', '12m', '#0f766e', '#ccfbf1', 'Evaluate Content + Provenance + Own Knowledge on BOTH sources + combined verdict.'],
    ['Q3 &bull; Write an Account', '8m', '#b45309', '#fef3c7', 'Write a sequenced 2–3 phase causal explanation showing how crisis or warfare unfolded.'],
    ['Q4 &bull; Statement Essay', '16m + 4 SPaG', '#991b1b', '#fee2e2', 'Weigh named factor vs alternative factor(s), explain interactions &amp; sustain a clear verdict.'],
  ]
    .map(
      ([title, m, col, bg, desc]) => `
      <div style="border: 1.1px solid #0f172a; border-top: 2.5px solid ${col}; border-radius: 3px; padding: 3px 6px; background: #ffffff;">
        <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1.5px;">
          <strong style="font-size: 7.5pt; color: #0f172a; text-transform: uppercase;">${title}</strong>
          <span style="font-size: 7.5pt; font-weight: 900; background: ${bg}; color: ${col}; padding: 0.5px 4px; border-radius: 2px; white-space: nowrap;">${m}</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #334155; line-height: 1.14;">${desc}</div>
      </div>`,
    )
    .join('');

  return `
  <div class="page page-container front-cover-page" id="page-1" style="padding: 4mm 6.5mm; background: #ffffff;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 3px;">
      <!-- 1. Department & Exam Board Masthead -->
      <div data-department-name="The History Department" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2.5px solid #7f1d1d; padding-bottom: 2px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #7f1d1d; text-transform: uppercase; letter-spacing: 0.4px;">
          <span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #ffffff; background: #7f1d1d; padding: 1.5px 8px; border-radius: 2px; text-transform: uppercase;">
          AQA GCSE (9–1) History &bull; Paper 1B (8145/1B/A)
        </div>
      </div>

      <!-- 2. Main Hero Title & Pupil Identity Bar -->
      <div style="background: linear-gradient(135deg, #0f172a 0%, #7f1d1d 100%); color: #ffffff; border-radius: 4px; padding: 5px 10px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
          <div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: #fcd34d; margin-bottom: 1px;">
              WIDER WORLD DEPTH STUDY PUPIL WORKBOOK (32 PAGES &bull; ALL 12 ENQUIRIES)
            </div>
            <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 16.5pt; font-weight: 900; margin: 0 0 1px 0; line-height: 1.06; color: #ffffff;">
              Conflict and Tension: The First World War, 1894–1918
            </h1>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #e2e8f0; font-weight: 500;">
              Alliance System &amp; Crises &bull; Schlieffen Plan &amp; Trench Stalemate &bull; 1917 Shifts, 1918 Offensives &amp; Armistice
            </div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: center; background: #ffffff; padding: 2.5px; border-radius: 3px; flex-shrink: 0;">
            <div style="width: 13mm; height: 13mm;">${hubQr}</div>
            <span style="font-family: 'Inter', sans-serif; font-size: 5.5pt; font-weight: 900; color: #0f172a; text-transform: uppercase; margin-top: 1px;">Audio &bull; App</span>
          </div>
        </div>
        <div style="display: grid; grid-template-columns: 1.4fr 0.9fr 0.7fr; gap: 8px; margin-top: 4px; padding-top: 4px; border-top: 1px solid rgba(255,255,255,0.28); font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700;">
          <div style="display: flex; align-items: baseline; gap: 5px;"><span>Name:</span><span class="line" style="flex: 1; border-bottom: 1.2px solid #ffffff; height: 10px; display: inline-block;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 5px;"><span>Class:</span><span class="line" style="flex: 1; border-bottom: 1.2px solid #ffffff; height: 10px; display: inline-block;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 5px;"><span>Target:</span><span class="line" style="flex: 1; border-bottom: 1.2px solid #ffffff; height: 10px; display: inline-block;"></span></div>
        </div>
      </div>

      <!-- 3. Balanced Documentary Cover Feature -->
      <div style="display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 7px; border: 1.4px solid #0f172a; border-radius: 4px; padding: 5px; background: #f8fafc; flex-shrink: 0;">
        <div style="display: flex; flex-direction: column;">
          <div style="height: 44mm; background: #0f172a; border-radius: 3px; overflow: hidden; display: flex; align-items: center; justify-content: center;">
            <img src="${coverB64}" alt="Nelson Harding July 1914 cartoon The Chain of Friendship showing rival European alliances" style="width: 100%; height: 100%; object-fit: cover; object-position: center 40%;">
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #334155; margin-top: 2px; line-height: 1.14;">
            <strong>Archival Plate:</strong> “A Threatening Situation” (<em>Brooklyn Eagle</em>, July 1914, Public Domain).
          </div>
        </div>
        <div style="display: flex; flex-direction: column; justify-content: space-between; font-family: 'Inter', sans-serif;">
          <div>
            <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; color: #b45309; letter-spacing: 0.3px; margin-bottom: 1.5px;">
              Primary Evidence Pre-Flight &bull; 3 Details to Spot
            </div>
            <ul style="margin: 0 0 3px 0; padding-left: 13px; font-size: 7.5pt; line-height: 1.18; color: #0f172a;">
              <li style="margin-bottom: 1.5px;">Tiny Serbia threatened by Austria, while bigger giants (Russia, Germany, France) stand chained behind ready to strike.</li>
              <li style="margin-bottom: 1.5px;">Shows contemporaries feared rival alliances and rigid war timetables could turn a regional Balkan spark into continental war.</li>
              <li>From August 1914, failure of the Schlieffen Plan locked those allied millions into four years of brutal trench stalemate.</li>
            </ul>
          </div>
          <div style="border: 1.2px solid #7f1d1d; border-left: 3.5px solid #b45309; background: #ffffff; border-radius: 3px; padding: 3px 6px;">
            <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; color: #7f1d1d; margin-bottom: 1px;">Class Discussion Prompt</div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 7.6pt; font-weight: 700; font-style: italic; color: #0f172a; line-height: 1.18;">
              Why did the Great War erupt in 1914, lock into four years of stalemate, and end in Allied victory in 1918?
            </div>
          </div>
        </div>
      </div>

      <!-- 4. Personal Learning Checklist (Full 12 Enquiries of AQA 8145/1B/A) -->
      <div style="border: 1.3px solid #0f172a; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #7f1d1d; color: #ffffff; padding: 2px 7px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between; flex-shrink: 0;">
          <span>AQA GCSE 8145/1B/A Personal Learning Checklist (1894–1918)</span>
          <span>Tick as You Master Each Enquiry</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; flex: 1;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.2px solid #0f172a; font-family: 'Inter', sans-serif; font-size: 7.5pt; text-transform: uppercase; color: #0f172a;">
              <th style="padding: 1.5px 6px; text-align: left; border-right: 1px solid #cbd5e1;">Specification Part &amp; Mandatory Enquiry</th>
              <th style="padding: 1.5px; text-align: center; border-right: 1px solid #cbd5e1; width: 14mm;">Taught</th>
              <th style="padding: 1.5px; text-align: center; width: 15mm;">Revised</th>
            </tr>
          </thead>
          <tbody>${plcRowsHtml}</tbody>
        </table>
      </div>

      <!-- 5. 4-Cell AQA Paper 1 Section B (40 + 4 SPaG = 44 Marks • 60 Mins) Exam Guide Strip -->
      <div style="flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; color: #7f1d1d; margin-bottom: 1.5px; display: flex; justify-content: space-between;">
          <span>AQA Paper 1 Section B (8145/1B/A) Exam Question Tariffs</span>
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
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=aqa_conflict_ww1&lesson=${cfg.lessonId}`;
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
                 <strong style="font-style: normal; color: #000000; margin-right: 4px;">[MODELLED STAGE 1 SHORTHAND]:</strong> 1882 Triple Alliance (Ger, A-H, Italy) &rarr; Bismarck isolates France
               </div>
               <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-style: italic; color: #334155;">
                 1890: Kaiser drops Russian treaty &rarr; 1894 Franco-Russian Alliance &rarr; two-front trap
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
    rectoHeaderLabel = `${cfg.code} &bull; AQA Paper 1 Section B (8145/1B/A) Source Analysis &amp; Account`;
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
    rectoHeaderLabel = `${cfg.code} &bull; AQA Paper 1 Section B (8145/1B/A) Dedicated Source Utility Practice`;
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
    rectoHeaderLabel = `${cfg.code} &bull; AQA Paper 1 Section B (8145/1B/A) Dedicated Extended Essay Practice`;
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
          unitId: 'aqa_conflict_ww1',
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
  const qrSvg = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_conflict_ww1`);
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
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase;">1894–1917: Causes &amp; Trench Stalemate</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          Open Center-Spine Specification Canvas (Turning Points 1–6)
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.5pt; color: #000000; line-height: 1.18;">
          <strong>HOW TO USE THIS CANVAS (pp. 26–27):</strong> Branch key causes, alliances, and dates into the open space on the left, and direct military/diplomatic consequences into the open space on the right, using retrieval before checking your textbook.
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 4px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 14px; bottom: 14px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(CENTREFOLD_DATA.leftNodes)}
      </div>
      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 800; text-transform: uppercase;">Continues Across Page 27 (1916–1918) &#10132;</span>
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
            Attrition, Sea Power, 1917 Shifts &amp; Allied Victory (Turning Points 7–12)
          </h2>
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.5pt; color: #000000; line-height: 1.18;">
            <strong>CHECK &amp; REVISE:</strong> Test every causal link from Verdun (1916) to the Armistice (11 November 1918) before sitting the Consolidation Workout (pp. 28–29) and Closed-Book Mini-Mock (pp. 30–31).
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
        <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 800; text-transform: uppercase;">24-Year WWI Arc Complete (1894–1918) &#10132;</span>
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
        <div style="display: grid; grid-template-columns: 58mm 1fr; gap: 6px; align-items: start;">
          <div style="border: 1px solid #000000; padding: 2px; background: #f4f4f5;">
            <div style="height: 36mm; background: #ffffff; display: flex; align-items: center; justify-content: center; overflow: hidden;">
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
          Sequencing the First World War (1894–1918) &amp; Causal Links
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
              <th style="padding: 1.5px 5px; text-align: left; border-right: 1px solid #ffffff;">AQA 8145/1B/A Specification Turning Point</th>
              <th style="padding: 1.5px; border-right: 1px solid #ffffff;">Month / Year</th>
              <th style="padding: 1.5px;">Order</th>
            </tr>
          </thead>
          <tbody>${seqRowsHtml}</tbody>
        </table>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase;">TASK B &bull; Cause &rarr; Direct Strategic Consequence Chain</span>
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
          Rapid AQA Paper 1B Visual Evidence &amp; Victory Account Drills
        </h2>
      </div>

      ${renderVisualQ1Drill(WORKOUT_DATA.q1Drill1, 0)}
      ${renderVisualQ1Drill(WORKOUT_DATA.q1Drill2, 1)}

      <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 4px 7px; display: flex; flex-direction: column; background: #ffffff; margin-bottom: 2px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">Q3 Drill &bull; Write an Account of 1918 Allied Victory (10 mins)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.3pt; font-weight: 800; color: #000000; line-height: 1.16; margin-bottom: 2px; flex-shrink: 0;">${formatMarksNowrap(esc(WORKOUT_DATA.q3Drill.question))}</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; border-top: 0.8px dashed #000000; padding-top: 1.5px; margin-bottom: 2px; flex-shrink: 0;">
          <strong>Checklist:</strong> &#9633; Trigger (8 Aug Amiens &amp; 500 tanks/RAF) &nbsp;&bull;&nbsp; &#9633; Tempo (Foch’s staggered Hundred Days) &nbsp;&bull;&nbsp; &#9633; Logistics &amp; Hindenburg Line (29 Sep)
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
        <div style="display: grid; grid-template-columns: 72mm 1fr; gap: 7px; align-items: start;">
          <div style="border: 1.1px solid #000000; padding: 2.5px 4px; background: #f4f4f5;">
            <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; text-transform: uppercase; border-bottom: 0.8px solid #000000; padding-bottom: 1px; margin-bottom: 2px;">${esc(mm.sourceA.label)} &bull; ${esc(mm.sourceA.title)}</div>
            <div style="height: 46mm; background: #ffffff; display: flex; align-items: center; justify-content: center; overflow: hidden;">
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
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_conflict_ww1`);

  const rowsHtml = lessons
    .map((l) => {
      const t1Cell = l.task1 ? `${l.task1.codeLabel}: ___/${l.task1.marks}` : 'Full-Page';
      const t2Cell = `${l.task2.codeLabel}: ___/${l.task2.marks}`;
      return `
      <tr style="border-bottom: 0.9px solid #cbd5e1; background: #ffffff;">
        <td style="padding: 2px 5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; color: #7f1d1d; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.code}</td>
        <td style="padding: 2px 5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; color: #0f172a; border-right: 1px solid #cbd5e1;">${esc(l.subTitle)}</td>
        <td style="padding: 2px 4px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.pages}</td>
        <td style="padding: 2px 4px; font-family: 'Inter', sans-serif; font-size: 7.5pt; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${t1Cell}</td>
        <td style="padding: 2px 4px; font-family: 'Inter', sans-serif; font-size: 7.5pt; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${t2Cell}</td>
        <td style="padding: 2px 4px; text-align: center; width: 12mm;"><span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
      </tr>`;
    })
    .join('');

  return `
  <div class="page page-container back-cover-page" id="page-32" style="padding: 4.5mm 6.5mm; background: #ffffff;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 4.5px;">
      <div style="background: linear-gradient(135deg, #0f172a 0%, #7f1d1d 100%); color: #ffffff; border-radius: 4px; padding: 6px 10px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;">
        <div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #fcd34d; text-transform: uppercase; letter-spacing: 0.5px;">
            PROGRESS TRACKER &amp; ASSESSMENT RECORD &bull; AQA 8145/1B/A
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 13pt; font-weight: 900; margin: 1px 0 0 0; color: #ffffff;">
            Conflict and Tension, 1894–1918: Course Mastery Log
          </h2>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; background: #ffffff; padding: 2.5px; border-radius: 3px;">
          <div style="width: 13mm; height: 13mm;">${hubQr}</div>
          <span style="font-family: 'Inter', sans-serif; font-size: 5.5pt; font-weight: 900; color: #0f172a; text-transform: uppercase;">Revision Hub</span>
        </div>
      </div>

      <div style="border: 1.4px solid #0f172a; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #7f1d1d; color: #ffffff; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between;">
          <span>All 12 Enquiries + Consolidation Workout &amp; Closed-Book Mini-Mock</span>
          <span>Record Marks &amp; Tick Green-Pen DIRT</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; flex: 1;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.2px solid #0f172a; font-family: 'Inter', sans-serif; font-size: 7.5pt; text-transform: uppercase; color: #0f172a;">
              <th style="padding: 2px 5px; text-align: left; border-right: 1px solid #cbd5e1;">Unit</th>
              <th style="padding: 2px 5px; text-align: left; border-right: 1px solid #cbd5e1;">Enquiry Title</th>
              <th style="padding: 2px 4px; text-align: center; border-right: 1px solid #cbd5e1;">Pages</th>
              <th style="padding: 2px 4px; text-align: center; border-right: 1px solid #cbd5e1;">Task 1</th>
              <th style="padding: 2px 4px; text-align: center; border-right: 1px solid #cbd5e1;">Task 2</th>
              <th style="padding: 2px 4px; text-align: center;">DIRT</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr style="border-bottom: 0.9px solid #cbd5e1; background: #f8fafc;">
              <td style="padding: 2.5px 5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; color: #0f172a; border-right: 1px solid #cbd5e1;">Workout</td>
              <td style="padding: 2.5px 5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f172a; border-right: 1px solid #cbd5e1;">Master Chronology, Causation &amp; Q1 Visual / Q3 Drills</td>
              <td style="padding: 2.5px 4px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; text-align: center; border-right: 1px solid #cbd5e1;">pp. 28–29</td>
              <td style="padding: 2.5px 4px; font-family: 'Inter', sans-serif; font-size: 7.5pt; text-align: center; border-right: 1px solid #cbd5e1;">p. 28: ___/14</td>
              <td style="padding: 2.5px 4px; font-family: 'Inter', sans-serif; font-size: 7.5pt; text-align: center; border-right: 1px solid #cbd5e1;">p. 29: ___/16</td>
              <td style="padding: 2.5px 4px; text-align: center;"><span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
            </tr>
            <tr style="background: #fef3c7;">
              <td style="padding: 2.5px 5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; color: #92400e; border-right: 1px solid #cbd5e1;">Mini-Mock</td>
              <td style="padding: 2.5px 5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; color: #0f172a; border-right: 1px solid #cbd5e1;">Closed-Book AQA Paper 1B Mini-Mock (Q1 + Q3 + Q4)</td>
              <td style="padding: 2.5px 4px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; text-align: center; border-right: 1px solid #cbd5e1;">pp. 30–31</td>
              <td style="padding: 2.5px 4px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; text-align: center; border-right: 1px solid #cbd5e1;">Q1+Q3: ___/12</td>
              <td style="padding: 2.5px 4px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; text-align: center; border-right: 1px solid #cbd5e1;">Q4: ___/20</td>
              <td style="padding: 2.5px 4px; text-align: center;"><span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="border: 1.3px solid #7f1d1d; border-radius: 4px; padding: 5px 8px; background: #f8fafc; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; color: #7f1d1d; margin-bottom: 2px;">
          Exam-Hall Golden Rules for AQA Paper 1 Section B (8145/1B/A &bull; 60 Minutes &bull; 40 + 4 SPaG Marks)
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #0f172a; line-height: 1.22;">
          <div><strong>1. Cartoon Discipline (Q1 &amp; Q2):</strong> Never dismiss wartime cartoons as “just propaganda”. Decode symbols and judge every source at its exact date.</div>
          <div><strong>2. Q2 Utility Formula (12m):</strong> Cover Content + Provenance + Own Knowledge on BOTH Sources, then finish with a clear comparative verdict.</div>
          <div><strong>3. Q3 Account &amp; Q4 Essay (8m / 16+4):</strong> For Q3 explain 2–3 linked causal phases; for Q4 weigh alternative factor(s), link them, and earn 4/4 SPaG cleanly.</div>
          <div><strong>4. Digital Revision Companion:</strong> Scan the QR code for interactive Living Timelines, 5-Ring Mind Map, Quick Story Sheets, and 3&times; 44-mark Mocks.</div>
        </div>
      </div>

      <div data-department-name="The History Department" style="text-align: center; font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #475569; flex-shrink: 0;">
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
  <title>Conflict and Tension: The First World War, 1894–1918 (AQA 8145/1B/A) — 32-Page Golden-Template Pupil Workbook</title>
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
  console.log('📘 COMPILING 32-PAGE GOLDEN-TEMPLATE PUPIL WORKBOOK (AQA 8145/1B/A)');
  console.log('======================================================================\n');

  const html = buildWorkbookHtml();
  const pubHtml = path.join(ROOT, 'public', 'units', 'aqa_conflict_ww1', 'pupil_workbook.html');
  const srcHtml = path.join(ROOT, 'units', 'aqa_conflict_ww1', 'pupil_workbook.html');
  const pdfPath = path.join(ROOT, 'public', 'pdfs', 'aqa_conflict_ww1_pupil_workbook.pdf');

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
    for (const pNum of [1, 2, 3, 5, 9, 26, 29, 30, 31, 32]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `aqa_conflict_ww1_wb_p${String(pNum).padStart(2, '0')}.png`),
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
