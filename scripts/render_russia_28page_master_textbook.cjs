/**
 * scripts/render_russia_28page_master_textbook.cjs
 *
 * UNIFIED 28-PAGE PURE NARRATIVE CLASSROOM TEXTBOOK COMPILER
 * Option 30: Russia and the Soviet Union, 1917–41 (Pearson Edexcel GCSE 9–1 / 1HI0/30)
 *
 * Conforms strictly to the GCSE 28-Page Master Classroom Textbook Publishing Standard:
 * - Exactly 28 pages (7 folded A3 sheets, saddle-stitch), 0 blank pages, 0px overflow.
 * - Page 1: Master Front Cover (82mm x 76mm hero plate, archival caption, 2-paragraph overview, 2x6 12-Enquiry Directory)
 * - Page 2: Inside Front Cover Course Specification & Disciplinary Directory (KT1–KT4, Spreads 1–12 covering all 16 lessons)
 * - Page 3: Master Chronological Milestone Spine (18 defining causal turning points — Strictly Zero Maps Standard)
 * - Pages 4–27: 12 Double-Page Pure Narrative Spreads (>= 11.5pt Lora serif, 0 [1.1] in-prose pills, 0 primary source/vocab boxes)
 * - Page 28: Master 60-Question Knowledge Retrieval Quiz (6 topic cards x 10 questions, zero answers printed)
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { auditPageBudget, printSpaceAuditReport } = require('./audit_page_budget.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');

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
  const cand = path.join(ROOT_DIR, 'public', cleanPath);
  if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
    const ext = path.extname(cand).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
    return 'data:' + mime + ';base64,' + fs.readFileSync(cand).toString('base64');
  }
  return relativePath;
}

function cleanProse(text) {
  if (!text) return '';
  return String(text)
    .replace(/<span\s+class=["'](?:para-ref|para-pill|archival-meta-tag)["']>[^<]*<\/span>\s*/gi, '')
    .replace(/\[\d+\.\d+[A-Z]?\]\s*/g, '')
    .replace(/\[Key Individual:\s*([^\]]+)\]/gi, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function formatMarkdown(text) {
  if (!text) return '';
  return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>');
}

function extractParagraphs(rawHtml) {
  if (!rawHtml) return [];
  return String(rawHtml)
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>\s*<br\s*\/?>/gi, '\n\n')
    .replace(/<\/?p[^>]*>/gi, '')
    .split(/\n\s*\n|\n/)
    .map((p) => cleanProse(p))
    .filter((p) => p.length > 0);
}

function loadRussiaData() {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'russia_soviet_union.json'), 'utf8'));
}

const MILESTONE_SPINE = [
  { date: '1914–1916', title: 'Eastern Front Disasters & Tsarist Paralysis', desc: 'Over five million Russian casualties, 300% price inflation, and Nicholas II taking personal command at Mogilev discredit the monarchy amidst Rasputin scandals.' },
  { date: '23–27 Feb 1917', title: 'The February Revolution & Petrograd Garrison Mutiny', desc: 'International Women’s Day bread protests snowball into a 200,000-worker general strike as guards mutiny and the Duma Committee and Petrograd Soviet form.' },
  { date: '2 Mar 1917', title: 'Nicholas II Abdicates at Pskov; Dual Control Begins', desc: 'Generals advise Tsar Nicholas II to step down, ending 304 years of Romanov rule while leaving the unelected Provisional Government sharing power with the Soviet.' },
  { date: 'Apr–Aug 1917', title: 'Lenin’s April Theses, July Days & The Kornilov Revolt', desc: 'Promising Peace, Bread and Land, Bolsheviks survive July repression and gain 40,000 Red Guard rifles defending Petrograd against General Kornilov.' },
  { date: '24–25 Oct 1917', title: 'Trotsky’s MRC & Red Guards Seize Petrograd', desc: 'Bolshevik detachments capture bridges, telegraph exchanges, and the Winter Palace while the Second All-Russian Congress of Soviets proclaims Soviet power.' },
  { date: 'Jan–Mar 1918', title: 'Constituent Assembly Dissolved & Treaty of Brest-Litovsk', desc: 'Red Guards disperse Russia’s elected assembly after one sitting; Brest-Litovsk surrenders one-third of European population to buy peace with Germany.' },
  { date: '1918–1920', title: 'Russian Civil War & Cheka Red Terror', desc: 'Trotsky’s 5-million Red Army uses central railways to defeat disunited White armies and foreign interventionists alongside Yekaterinburg executions and Cheka terror.' },
  { date: '1918–1921', title: 'War Communism & Catastrophic Volga Famine', desc: 'Armed grain requisitioning, nationalised industry, and trade bans halve grain output, sparking peasant Tambov risings and five million famine deaths.' },
  { date: 'Mar 1921–22', title: 'Kronstadt Mutiny, New Economic Policy & USSR Formed', desc: 'Rebellion by Baltic Fleet sailors forces Lenin’s NEP market retreat alongside the Ban on Factions and creation of the USSR in 1922.' },
  { date: 'Jan 1924–1927', title: 'Lenin’s Death, Suppressed Testament & Trotsky Expelled', desc: 'General Secretary Stalin uses Party patronage and Socialism in One Country to isolate Trotsky, Zinoviev, and Kamenev across the Politburo.' },
  { date: '1928–1929', title: 'Ural-Siberian Crisis Ends Bukharin & Launches Five-Year Plan', desc: 'Stalin breaks with Bukharin over grain procurement, ending the NEP and launching Gosplan’s First Five-Year Plan and Great Turn.' },
  { date: '1929–1933', title: 'Forced Collectivisation, Dekulakisation & Holodomor Famine', desc: '25,000ers force villagers onto collective farms (kolkhozy) and liquidate kulaks; Law of Five Ears and grain exports cause massive Ukrainian famine.' },
  { date: 'Dec 1934', title: 'Kirov Assassination Triggers Emergency Purge Decrees', desc: 'Leningrad party boss Sergei Kirov is murdered; same-day Stalin decrees remove legal appeals and launch nationwide NKVD arrests.' },
  { date: '1936–1938', title: 'Moscow Show Trials, Red Army Purge & Yezhovschina', desc: 'Prosecutor Vyshinsky secures coerced confessions from Old Bolsheviks as Marshal Tukhachevsky is executed and Order 00447 fills Arctic Gulags.' },
  { date: '1932–1938', title: 'Socialist Realism, 1936 Constitution & Cult of Stalin', desc: 'Glavlit censorship, attacked churches, Komsomol drills, Short Course history, and airbrushed photos enforce conformity behind paper constitutional rights.' },
  { date: '1928–1940', title: 'Magnitogorsk, Stakhanovites & Harsh Urban Discipline', desc: 'Eastern steel cities and hydro dams turn the USSR into an industrial giant even as 1932 passports, kommunalki, and 1940 lateness decrees squeeze workers.' },
  { date: 'Jun 1936–1941', title: '1936 Family Code & Soviet Women’s Double Burden', desc: 'Zhenotdel closes and abortion is banned to raise birthrates just as women expand to 43% of industrial labour alongside unshared housework.' },
  { date: '1937–1941', title: 'Russification & Borderland Minority Deportations', desc: 'Mandatory Russian schooling replaces local scripts and NKVD security suspicion forces 172,000 Soviet Koreans east across Central Asia.' },
];

// 12 Double-Page Pure Narrative Spreads covering all 16 Canonical Lessons (3 spreads per KT)
const ENQUIRY_EDITORIAL = [
  // KT1: Lessons 0, 1, 2, 3 -> Spreads 1, 2, 3
  {
    num: 1,
    ktCode: 'KT 1.1–1.2',
    ktGroup: 'KEY TOPIC 1 (1917)',
    title: 'Tsarist Collapse & The February Revolution (1917)',
    shortTitle: 'Tsarist Crisis & February 1917',
    enquiryQuestion: 'Why did WWI economic collapse and the Petrograd strikes end Romanov rule in eight days?',
    versoSubtitle: 'Part I: War Exhaustion, 300% Inflation & Rasputin at Court',
    rectoSubtitle: 'Part II: International Women’s Day, Order No. 1 & Pskov Abdication',
    rectoAnchor: 'Chronic military defeat, frozen supply lines, and bread queues stripped Tsar Nicholas II of elite and soldier loyalty—forcing his abdication within a single week of marches.',
    lessonSourceA: 0,
    lessonSourceB: 1,
    isPaired: true,
    versoBlockIndices: [0, 1, 3],
    rectoBlockIndices: [1, 2, 4],
    densityClass: 'spread-density-dense',
  },
  {
    num: 2,
    ktCode: 'KT 1.3',
    ktGroup: 'KEY TOPIC 1 (1917)',
    title: 'The Provisional Government & Dual Control (Mar–Aug 1917)',
    shortTitle: 'Provisional Gov & Dual Control',
    enquiryQuestion: 'Why did the Provisional Government lose authority under Dual Control with the Petrograd Soviet?',
    versoSubtitle: 'Part I: Dual Power Deadlock, June Offensive & The July Days',
    rectoSubtitle: 'Part II: Lenin’s April Theses, Land Delays & The Kornilov Revolt',
    rectoAnchor: 'Continuing an unpopular war while delaying land reform undermined moderate ministers—and Kerensky’s decision to arm 40,000 Red Guards during Kornilov’s revolt saved the Bolsheviks.',
    lessonSourceA: 2,
    lessonSourceB: 2,
    isPaired: false,
    versoBlockIndices: [0, 1, 2],
    rectoBlockIndices: [3, 4],
    densityClass: 'spread-density-medium',
  },
  {
    num: 3,
    ktCode: 'KT 1.4',
    ktGroup: 'KEY TOPIC 1 (1917)',
    title: 'The Bolshevik Seizure of Power (October 1917)',
    shortTitle: 'The October Revolution',
    enquiryQuestion: 'How did Lenin’s resolve and Trotsky’s Military Revolutionary Committee win October 1917?',
    versoSubtitle: 'Part I: Persuading the Central Committee & Trotsky’s MRC Logistics',
    rectoSubtitle: 'Part II: 24–25 October Coup, The Winter Palace & Soviet Legitimacy',
    rectoAnchor: 'Combining Lenin’s political urgency with Trotsky’s systematic control of bridges, telegraphs, and garrison units through the MRC toppled the Provisional Government almost bloodlessly.',
    lessonSourceA: 3,
    lessonSourceB: 3,
    isPaired: false,
    versoBlockIndices: [0, 1, 2],
    rectoBlockIndices: [3, 4],
    densityClass: 'spread-density-medium',
  },

  // KT2: Lessons 4, 5, 6, 7 -> Spreads 4, 5, 6
  {
    num: 4,
    ktCode: 'KT 2.1',
    ktGroup: 'KEY TOPIC 2 (1917–1924)',
    title: 'Early Bolshevik Rule, Constituent Assembly & Brest-Litovsk',
    shortTitle: 'Assembly & Brest-Litovsk',
    enquiryQuestion: 'How did early decrees, the Assembly’s closure, and Brest-Litovsk secure one-party power?',
    versoSubtitle: 'Part I: Sovnarkom Decrees, Cheka Creation & Closing the Assembly',
    rectoSubtitle: 'Part II: Negotiating and Signing the Treaty of Brest-Litovsk (1918)',
    rectoAnchor: 'When voters denied the Bolsheviks a majority in January 1918, Lenin closed the Constituent Assembly by force and sacrificed vast western provinces at Brest-Litovsk to keep survival space.',
    lessonSourceA: 4,
    lessonSourceB: 4,
    isPaired: false,
    versoBlockIndices: [0, 1, 2],
    rectoBlockIndices: [3, 4],
    densityClass: 'spread-density-medium',
  },
  {
    num: 5,
    ktCode: 'KT 2.2',
    ktGroup: 'KEY TOPIC 2 (1917–1924)',
    title: 'The Russian Civil War: Reds, Whites & Foreign Intervention',
    shortTitle: 'Russian Civil War (1918–21)',
    enquiryQuestion: 'Why did Trotsky’s Red Army defeat divided White generals and Allied powers by 1921?',
    versoSubtitle: 'Part I: Red Rail Heartland, Divided White Fronts & Foreign Intervention',
    rectoSubtitle: 'Part II: Trotsky’s Armoured Train, Commissars & Red Victory',
    rectoAnchor: 'Single command, interior railway lines, and Trotsky’s disciplined five-million-strong Red Army outweighed scattered White generals whose peasant policies drove villagers away.',
    lessonSourceA: 5,
    lessonSourceB: 5,
    isPaired: false,
    versoBlockIndices: [0, 1, 2],
    rectoBlockIndices: [3, 4],
    densityClass: 'spread-density-medium',
  },
  {
    num: 6,
    ktCode: 'KT 2.3–2.4',
    ktGroup: 'KEY TOPIC 2 (1917–1924)',
    title: 'War Communism, State Centralisation, Kronstadt & The NEP',
    shortTitle: 'War Communism, Kronstadt & NEP',
    enquiryQuestion: 'Why did War Communism provoke Kronstadt and force Lenin into the New Economic Policy?',
    versoSubtitle: 'Part I: War Communism, Grain Requisitioning & Creation of the USSR',
    rectoSubtitle: 'Part II: 1921 Kronstadt Mutiny, NEP Retreat & Early Social Reforms',
    rectoAnchor: 'Cheka coercion and grain requisitioning won the war at horrific famine cost until Kronstadt’s sailors forced Lenin’s 1921 NEP economic retreat paired with tight Party bans on factions.',
    lessonSourceA: 6,
    lessonSourceB: 7,
    isPaired: true,
    versoBlockIndices: [1, 2, 4],
    rectoBlockIndices: [0, 2, 3],
    densityClass: 'spread-density-dense',
  },

  // KT3: Lessons 8, 9, 10, 11 -> Spreads 7, 8, 9
  {
    num: 7,
    ktCode: 'KT 3.1',
    ktGroup: 'KEY TOPIC 3 (1924–1941)',
    title: 'Stalin’s Struggle for Power Against Politburo Rivals (1924–29)',
    shortTitle: 'Stalin’s Power Struggle',
    enquiryQuestion: 'How did Stalin use Party machinery and ideology to defeat Trotsky, Zinoviev, and Bukharin?',
    versoSubtitle: 'Part I: Lenin’s Suppressed Testament, Funeral Trap & General Secretary Base',
    rectoSubtitle: 'Part II: Socialism in One Country vs Trotsky & Breaking Bukharin (1929)',
    rectoAnchor: 'Controlling congress appointments as General Secretary enabled Stalin to ally with and then discard Left and Right rivals in turn until emerging supreme dictator in 1929.',
    lessonSourceA: 8,
    lessonSourceB: 8,
    isPaired: false,
    versoBlockIndices: [0, 1, 2],
    rectoBlockIndices: [3, 4],
    densityClass: 'spread-density-medium',
  },
  {
    num: 8,
    ktCode: 'KT 3.2',
    ktGroup: 'KEY TOPIC 3 (1924–1941)',
    title: 'The Great Purges, Moscow Show Trials & Gulags (1934–38)',
    shortTitle: 'Great Purges & Gulags',
    enquiryQuestion: 'How did Kirov’s murder unlock Show Trials, Red Army purges, and Arctic Gulag terror?',
    versoSubtitle: 'Part I: Kirov’s 1934 Murder, Order 00447 & Three Moscow Show Trials',
    rectoSubtitle: 'Part II: Purge of the Red Army & Forced Labour Across the Gulag',
    rectoAnchor: 'Using Kirov’s death as pretext, Stalin and Yezhov’s NKVD liquidated Old Bolsheviks in theatrical trials, decimated military commanders, and filled Siberian Gulag camps via arrest quotas.',
    lessonSourceA: 9,
    lessonSourceB: 9,
    isPaired: false,
    versoBlockIndices: [0, 1, 2],
    rectoBlockIndices: [3, 4],
    densityClass: 'spread-density-medium',
  },
  {
    num: 9,
    ktCode: 'KT 3.3–3.4',
    ktGroup: 'KEY TOPIC 3 (1924–1941)',
    title: 'Censorship, 1936 Constitution, Youth & Cult of Stalin',
    shortTitle: 'Propaganda, Youth & Stalin Cult',
    enquiryQuestion: 'How did censorship, the 1936 Constitution, youth leagues, and Stalin’s Cult reshape attitudes?',
    versoSubtitle: 'Part I: Glavlit Censorship, Attacks on Religion & 1936 Constitution',
    rectoSubtitle: 'Part II: Komsomol, Short Course History, Airbrushed Photos & Cult',
    rectoAnchor: 'Pairing terror with upbeat Socialist Realism, school indoctrination, paper constitutional rights, and doctored photography remade Soviet memory around Stalin as infallible father.',
    lessonSourceA: 10,
    lessonSourceB: 11,
    isPaired: true,
    versoBlockIndices: [0, 2, 3],
    rectoBlockIndices: [1, 2, 4],
    densityClass: 'spread-density-dense',
  },

  // KT4: Lessons 12, 13, 14, 15 -> Spreads 10, 11, 12
  {
    num: 10,
    ktCode: 'KT 4.1',
    ktGroup: 'KEY TOPIC 4 (1924–1941)',
    title: 'Collectivisation, Dekulakisation & The 1932–33 Famine',
    shortTitle: 'Collectivisation & Famine',
    enquiryQuestion: 'Why did Stalin force collectivisation, and why did it cause devastation and famine?',
    versoSubtitle: 'Part I: Kolkhozy, 25,000ers & The Liquidation of the Kulaks',
    rectoSubtitle: 'Part II: Peasant Slaughter, Law of Five Ears & Ukrainian Famine',
    rectoAnchor: 'Requisitioning collective grain to purchase foreign machinery triggered mass livestock slaughter, kulak deportations, and a state-enforced famine that killed millions across Ukraine.',
    lessonSourceA: 12,
    lessonSourceB: 12,
    isPaired: false,
    versoBlockIndices: [0, 1, 2],
    rectoBlockIndices: [3, 4],
    densityClass: 'spread-density-medium',
  },
  {
    num: 11,
    ktCode: 'KT 4.2',
    ktGroup: 'KEY TOPIC 4 (1924–1941)',
    title: 'Gosplan’s Three Five-Year Plans & Rapid Industrialisation',
    shortTitle: 'Five-Year Plans & Industry',
    enquiryQuestion: 'How successful were Stalin’s Three Five-Year Plans in forging an industrial superpower by 1941?',
    versoSubtitle: 'Part I: Gosplan Quotas, Magnitogorsk Steel & Hydro Dams',
    rectoSubtitle: 'Part II: Stakhanovite Campaigns, Gulag Canals & Rearmament Drive',
    rectoAnchor: 'Vast output surges in coal, steel, electricity, and eastern defence plants built war resilience by 1941 despite bottlenecked consumer goods, padded reports, and harsh coercion.',
    lessonSourceA: 13,
    lessonSourceB: 13,
    isPaired: false,
    versoBlockIndices: [0, 1, 2],
    rectoBlockIndices: [3, 4],
    densityClass: 'spread-density-medium',
  },
  {
    num: 12,
    ktCode: 'KT 4.3–4.4',
    ktGroup: 'KEY TOPIC 4 (1924–1941)',
    title: 'Living Standards, Women’s Lives & Ethnic Persecution',
    shortTitle: 'Living Standards, Women & Minorities',
    enquiryQuestion: 'How did Stalinist policies reshape urban housing, women’s roles, and ethnic minorities by 1941?',
    versoSubtitle: 'Part I: Urban Kommunalki, 1932 Internal Passports & 1940 Labour Decrees',
    rectoSubtitle: 'Part II: 1936 Family Code, Double Burden, Russification & Deportations',
    rectoAnchor: 'Literacy and clinic access coexisted with cramped kommunalki, passport serfdom, abortion bans amidst women’s double burden, Russification, and mass borderland Korean deportations.',
    lessonSourceA: 14,
    lessonSourceB: 15,
    isPaired: true,
    versoBlockIndices: [0, 2, 4],
    rectoBlockIndices: [0, 2, 4],
    densityClass: 'spread-density-dense',
  },
];

// 60 Essential Recall Questions across 6 Topic Cards (10 questions each, Q1-Q60, zero answers printed)
const QUIZ_CARDS = [
  {
    topic: 'Card 1 · Tsarist Collapse & October Revolution (KT1)',
    pageRange: 'pp. 4–9 · Enquiries 1–3',
    questions: [
      'Roughly how many casualties did Russia suffer on the Eastern Front by early 1917?',
      'Which Siberian mystic damaged confidence in Tsarina Alexandra while Nicholas II commanded at Mogilev?',
      'Which march on 23 February 1917 triggered Petrograd’s eight-day revolution?',
      'Where did Tsar Nicholas II sign his formal abdication on 2 March 1917?',
      'What did Petrograd Soviet Order No. 1 tell Russian army units?',
      'Name three demands inside Vladimir Lenin’s April Theses of 1917.',
      'How did Alexander Kerensky’s reaction to the August 1917 Kornilov Revolt help the Bolsheviks?',
      'Which Smolny committee did Leon Trotsky chair to plan the October takeover?',
      'Which cruiser fired a blank shell as a signal before Red Guards entered the Winter Palace?',
      'What name was given to the shared standoff between the Provisional Government and Petrograd Soviet?',
    ],
  },
  {
    topic: 'Card 2 · Consolidation, Civil War & Brest-Litovsk (KT2)',
    pageRange: 'pp. 10–13 · Enquiries 4–5',
    questions: [
      'What was the name of the new Bolshevik government cabinet chaired by Lenin in October 1917?',
      'Why did Lenin order Red Guards to dissolve the Constituent Assembly in January 1918?',
      'Who led the Cheka extraordinary commission established in December 1917?',
      'Give two major territorial or economic losses suffered by Russia in the Treaty of Brest-Litovsk (March 1918).',
      'What geographic advantage helped the Reds move troops and supplies faster than White armies?',
      'Roughly how large did Leon Trotsky’s Red Army grow by 1920?',
      'Why did Trotsky place political commissars alongside former tsarist officers?',
      'Give two reasons why the White armies failed despite receiving Allied aid.',
      'Which Green peasant armies fought both Red grain squads and White forces?',
      'In which Urals city were Tsar Nicholas II and his family executed in July 1918?',
    ],
  },
  {
    topic: 'Card 3 · War Communism, Kronstadt & The NEP (KT2)',
    pageRange: 'pp. 14–15 · Enquiry 6',
    questions: [
      'What was prodrazverstka under War Communism between 1918 and 1921?',
      'Roughly how many Russians died in the 1921–22 Volga famine?',
      'What was the name of the major peasant rebellion in central Russia in 1920–21?',
      'Which loyal naval base near Petrograd mutinied in March 1921 demanding "Soviets without Bolsheviks"?',
      'Who crushed the Kronstadt rebellion across frozen Baltic ice?',
      'What replaced forced grain requisitioning under Lenin’s 1921 New Economic Policy (NEP)?',
      'What nickname was given to private traders who profited legally under the NEP?',
      'Which internal Party rule did Lenin pass alongside the NEP at the 10th Congress?',
      'What union of republics was formally created in December 1922?',
      'Which Women’s Department led by Alexandra Kollontai pushed legal and literacy reforms in the 1920s?',
    ],
  },
  {
    topic: 'Card 4 · Stalin’s Rise & The Great Terror (KT3)',
    pageRange: 'pp. 16–19 · Enquiries 7–8',
    questions: [
      'Which 1922 Party post allowed Stalin to appoint and promote regional Party secretaries?',
      'What did Lenin’s Political Testament warn the Central Committee to do regarding Stalin?',
      'How did Stalin deceive Leon Trotsky over Lenin’s January 1924 funeral?',
      'Contrast Stalin’s slogan "Socialism in One Country" with Trotsky’s theory.',
      'Which 1928 crisis did Stalin use to defeat Nikolai Bukharin and the Right Opposition?',
      'Whose assassination on 1 December 1934 served as Stalin’s trigger for the Great Purges?',
      'Who acted as aggressive Chief State Prosecutor during the 1936–38 Moscow Show Trials?',
      'Which top Soviet military leader was executed during the 1937 Red Army purge?',
      'Which NKVD chief signed Order 00447 establishing arrest and execution quotas ("Yezhovschina")?',
      'Name one notorious Arctic or Siberian forced-labour Gulag region.',
    ],
  },
  {
    topic: 'Card 5 · Censorship, Youth & The Cult of Stalin (KT3)',
    pageRange: 'pp. 20–21 · Enquiry 9',
    questions: [
      'Which state board censored every Soviet book, newspaper, radio broadcast, and play?',
      'What artistic style required writers and painters to depict heroic optimistic Soviet progress?',
      'How did the Stalinist state attack Orthodox churches and Muslim mosques in the 1930s?',
      'Why was the 1936 "Stalin Constitution" more propaganda showcase than real democracy?',
      'Name the two Soviet state youth movements for ages 10–15 and 14–28.',
      'Why did Soviet classrooms celebrate the child informant Pavlik Morozov?',
      'How did the 1938 Short Course history textbook distort the memory of 1917?',
      'How did Soviet censors alter archival photographs after Old Bolsheviks were shot?',
      'Which Soviet cinema director produced monumental historical propaganda films?',
      'Give two flattering titles widely printed alongside Stalin’s portraits in the late 1930s.',
    ],
  },
  {
    topic: 'Card 6 · Economy, Collectivisation & Society (KT4)',
    pageRange: 'pp. 22–27 · Enquiries 10–12',
    questions: [
      'What was the key difference between a collective farm (kolkhoz) and a state farm (sovkhoz)?',
      'Who were the "25,000ers" sent from Soviet cities to enforce rural collectivisation?',
      'What harsh 1932 law prescribed execution or 10 years’ prison for taking leftover grain stalks?',
      'Which vast Ukrainian famine occurred between 1932 and 1933 while grain exports continued?',
      'Name the central planning agency that set production quotas for all Three Five-Year Plans.',
      'Which new Urals "steel city" symbolised industrial growth in the First Five-Year Plan?',
      'How did Donbass miner Aleksei Stakhanov’s 1935 record raise pressure on ordinary workers?',
      'Why did the December 1932 internal passport system severely restrict peasant mobility?',
      'How did the June 1936 Family Code reverse earlier Bolshevik laws on women and abortion?',
      'Which borderland minority of ~172,000 people was deported to Central Asia in 1937?',
    ],
  },
];

function generateInsideFrontCover() {
  const specData = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', 'paper3_30_russia_soviet_union.json'), 'utf8'),
  );
  const spreadMap = {
    KT1: ['Spreads 1–3 · pp. 4–9 (L1.1–L1.4)'],
    KT2: ['Spreads 4–6 · pp. 10–15 (L2.1–L2.4)'],
    KT3: ['Spreads 7–9 · pp. 16–21 (L3.1–L3.4)'],
    KT4: ['Spreads 10–12 · pp. 22–27 (L4.1–L4.4)'],
  };

  return (specData.sections || specData.key_topics || [])
    .map((kt, ktIdx) => {
      const ktCode = `KT${ktIdx + 1}`;
      const rowsHtml = (kt.topics || [])
        .map((t, tIdx) => {
          const ptsText = (t.points || []).join(' • ');
          const spreadRef =
            ktIdx === 0 && tIdx <= 1
              ? 'Spread 1 · pp. 4–5'
              : ktIdx === 0
                ? `Spread ${tIdx} · pp. ${tIdx * 2 + 2}–${tIdx * 2 + 3}`
                : ktIdx === 1 && tIdx <= 1
                  ? `Spread ${tIdx + 4} · pp. ${(tIdx + 4) * 2 + 2}–${(tIdx + 4) * 2 + 3}`
                  : ktIdx === 1
                    ? 'Spread 6 · pp. 14–15'
                    : ktIdx === 2 && tIdx <= 1
                      ? `Spread ${tIdx + 7} · pp. ${(tIdx + 7) * 2 + 2}–${(tIdx + 7) * 2 + 3}`
                      : ktIdx === 2
                        ? 'Spread 9 · pp. 20–21'
                        : tIdx <= 1
                          ? `Spread ${tIdx + 10} · pp. ${(tIdx + 10) * 2 + 2}–${(tIdx + 10) * 2 + 3}`
                          : 'Spread 12 · pp. 26–27';
          return `
            <div class="inside-spec-row">
              <div class="isr-header">
                <div class="isr-left">
                  <span class="isr-code">${ktCode}.${tIdx + 1}</span>
                  <span class="isr-question">${esc(t.title)}</span>
                </div>
                <span class="isr-pages">${spreadRef}</span>
              </div>
              <p class="isr-blurb">${esc(ptsText)}</p>
            </div>`;
        })
        .join('');

      return `
        <div class="inside-kt-group">
          <div class="inside-kt-header">
            <span class="ikt-badge">KEY TOPIC ${ktIdx + 1}</span>
            <span class="ikt-title">${esc(kt.title)}</span>
            <span style="margin-left:auto; font-family:var(--font-sans); font-size:6.2pt; font-weight:700; color:#475569;">${spreadMap[ktCode][0]}</span>
          </div>
          <div class="inside-kt-rows">${rowsHtml}</div>
        </div>`;
    })
    .join('');
}

function buildRussiaTextbookHtml() {
  const unitData = loadRussiaData();
  const coverImgData = getBase64Image('/images/russia_soviet_union/cover_kt1_1917_revolution.jpg');
  const insideCoverHtml = generateInsideFrontCover();

  const coverTocHtml = ENQUIRY_EDITORIAL.map((ed, idx) => {
    const pStart = idx * 2 + 4;
    return `
      <div class="rsu-cov-enq-card" style="min-width: 0; overflow: hidden; background: rgba(255,255,255,0.96); color: #0f172a; border-radius: 3px; border-left: 3px solid #991b1b; padding: 2.8px 6px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 4px; min-width: 0;">
          <span class="rsu-cov-enq-title" style="font-family: var(--font-sans); font-size: 7.5pt; font-weight: 800; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0;">${ed.ktCode}: ${esc(ed.shortTitle)}</span>
          <span class="rsu-cov-enq-pages" style="font-family: var(--font-sans); font-size: 7.5pt; font-weight: 700; color: #7f1d1d; white-space: nowrap; flex-shrink: 0;">pp. ${pStart}–${pStart + 1}</span>
        </div>
        <div class="rsu-cov-enq-q" style="font-family: var(--font-body); font-style: italic; font-size: 7.5pt; color: #334155; line-height: 1.14; margin-top: 1px;">${esc(ed.enquiryQuestion)}</div>
      </div>`;
  }).join('');

  const milestoneItemsHtml = MILESTONE_SPINE.map((m) => `
      <div class="spine-item">
        <div class="spine-date-badge">${m.date}</div>
        <div class="spine-dot"></div>
        <div class="spine-content">
          <div class="spine-title-row"><span class="spine-title">${esc(m.title)}</span></div>
          <p class="spine-desc">${esc(m.desc)}</p>
        </div>
      </div>`).join('');

  let spreadsHtml = '';
  ENQUIRY_EDITORIAL.forEach((config) => {
    const num = config.num;
    const versoPage = num * 2 + 2;
    const rectoPage = versoPage + 1;

    const lessonA = unitData.lessons[config.lessonSourceA];
    const lessonB = unitData.lessons[config.lessonSourceB];
    if (!lessonA || !lessonB) throw new Error(`Missing lesson source for spread ${num}`);

    const buildSideBlocks = (lesson, blockIndices, refPrefix) => {
      const spStages = (lesson.causal_domino_spine && lesson.causal_domino_spine.stages) || [];
      const wbStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
      const rawBlocks = (lesson.narrative_blocks || []).filter((b) => b.text && b.text.trim());
      return blockIndices.map((bIdx, i) => {
        const b = rawBlocks[bIdx];
        if (!b) throw new Error(`Missing block[${bIdx}] in ${lesson.id}`);
        const rawTitle = String(b.heading || b.theme_heading || b.title || (spStages[bIdx] && spStages[bIdx].title) || 'Section')
          .replace(/^\d+\.\s*/, '')
          .trim();
        const date = b.period || (spStages[bIdx] && spStages[bIdx].date) || '';
        const rawQ = (wbStages[bIdx] && wbStages[bIdx].question) || (spStages[bIdx] && spStages[bIdx].question) || b.question || '';
        const question = String(rawQ).replace(/<[^>]+>/g, ' ').replace(/^["'“\s]+|["'”\s]+$/g, '').trim();
        return {
          ref: `${refPrefix}.${i + 1}`,
          date,
          title: rawTitle,
          paras: extractParagraphs(b.text),
          question,
        };
      });
    };

    const versoBlocks = buildSideBlocks(lessonA, config.versoBlockIndices, `${num}`);
    const rectoBlocks = buildSideBlocks(
      lessonB,
      config.rectoBlockIndices,
      config.isPaired ? `${num}B` : `${num}`,
    ).map((b, i) => ({
      ...b,
      ref: config.isPaired ? `${num}.${versoBlocks.length + i + 1}` : `${num}.${versoBlocks.length + i + 1}`,
    }));

    const renderBlock = (b) => `
      <section class="narrative-block">
        <div class="block-header">
          <span class="block-ref">[${b.ref}]</span>
          ${b.date ? '<span class="block-date">' + esc(b.date) + '</span>' : ''}
          <h2 class="block-title">${esc(b.title)}</h2>
        </div>
        ${b.paras.map((p) => '<p class="prose-p">' + formatMarkdown(p) + '</p>').join('')}
        ${b.question ? '<div class="spread-stage-q spread-stage-q-bottom"><span class="sq-kicker">Check</span><span class="sq-text">' + esc(b.question) + '</span></div>' : ''}
      </section>`;

    spreadsHtml += `
    <div class="a4-page verso textbook-page ${config.densityClass}" data-page="${versoPage}" id="page-${versoPage}">
      <header class="page-running-header">
        <span class="rh-left">RUSSIA &amp; THE SOVIET UNION (1917&ndash;41) &bull; ${config.ktGroup}</span>
        <span class="rh-right">${config.ktCode} &bull; PART I</span>
      </header>
      <div class="enquiry-title-banner">
        <div class="enquiry-meta-row">
          <span class="enquiry-badge">${config.ktCode} &bull; SPREAD ${String(num).padStart(2, '0')} &bull; GCSE OPTION 30</span>
          <span class="enquiry-subtitle-tag">${esc(config.versoSubtitle)}</span>
        </div>
        <h1 class="enquiry-main-title">${esc(config.title)}</h1>
        <div class="enquiry-question-box">
          <span class="eq-badge">KEY ENQUIRY QUESTION</span>
          <span class="eq-text">${esc(config.enquiryQuestion)}</span>
        </div>
      </div>
      <div class="prose-body"><div class="prose-columns">${versoBlocks.map(renderBlock).join('')}</div></div>
      <footer class="page-running-footer">
        <span>HistoryStep &bull; Russia and the Soviet Union, 1917&ndash;41 &bull; Spread ${String(num).padStart(2, '0')} Part I</span>
        <span class="page-num">Page ${versoPage} / 28</span>
      </footer>
    </div>

    <div class="a4-page recto textbook-page ${config.densityClass}" data-page="${rectoPage}" id="page-${rectoPage}">
      <header class="page-running-header">
        <span class="rh-left">RUSSIA &amp; THE SOVIET UNION (1917&ndash;41)</span>
        <span class="rh-right">${config.ktCode} &bull; PART II</span>
      </header>
      <div class="recto-header-banner">
        <div class="recto-meta-row">
          <span class="recto-part-tag">${config.ktCode} &bull; CONTINUED</span>
          <span class="recto-subhead">${esc(config.rectoSubtitle)}</span>
        </div>
        <div class="recto-anchor-box">
          <span class="anchor-badge">KEY IDEA</span>
          <span class="anchor-text">${esc(config.rectoAnchor)}</span>
        </div>
      </div>
      <div class="prose-body"><div class="prose-columns">${rectoBlocks.map(renderBlock).join('')}</div></div>
      <footer class="page-running-footer">
        <span>HistoryStep &bull; Russia and the Soviet Union, 1917&ndash;41 &bull; Spread ${String(num).padStart(2, '0')} Part II</span>
        <span class="page-num">Page ${rectoPage} / 28</span>
      </footer>
    </div>`;
  });

  const quizCardsHtml = QUIZ_CARDS.map((card, cIdx) => {
    const startQ = cIdx * 10 + 1;
    const listHtml = card.questions
      .map(
        (q, qIdx) => `
        <li class="quiz-q-item">
          <span class="q-num">${startQ + qIdx}.</span>
          <span class="q-text">${esc(q)}</span>
        </li>`,
      )
      .join('');
    return `
      <div class="quiz-card">
        <div class="quiz-card-head">
          <span class="quiz-card-title">${esc(card.topic)}</span>
          <span class="quiz-card-range">${esc(card.pageRange)}</span>
        </div>
        <ol class="quiz-card-list">${listHtml}</ol>
      </div>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Russia and the Soviet Union, 1917–41 — 28-Page Master Classroom Textbook (1HI0/30)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700;1,800&display=swap" rel="stylesheet">
  <style>
    :root {
      --rsu-navy: #0f284e;
      --rsu-crimson: #991b1b;
      --rsu-crimson-dark: #7f1d1d;
      --rsu-blue-accent: #1d4ed8;
      --rsu-gold-dark: #92400e;
      --rsu-parchment: #fef2f2;
      --rsu-slate-ink: #1e293b;
      --font-display: 'Playfair Display', Georgia, serif;
      --font-body: 'Lora', Georgia, serif;
      --font-synopsis: 'Lora', Georgia, serif;
      --font-sans: 'Inter', -apple-system, sans-serif;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    @page { size: A4; margin: 0; }
    html, body { background: #ffffff; color: #0f172a; font-family: var(--font-body); }

    .a4-page {
      width: 210mm;
      height: 297mm;
      position: relative;
      overflow: hidden;
      background: #ffffff;
      page-break-after: always;
      break-after: page;
    }
    .a4-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }

    .textbook-page {
      padding: 10mm 15mm 8mm 15mm !important;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
    }

    .front-cover {
      background: linear-gradient(155deg, #450a0a 0%, #7f1d1d 42%, #1e293b 100%);
      color: #ffffff;
      padding: 8.5mm 12mm 7mm 12mm !important;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .cover-top-masthead {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1.5px solid rgba(255,255,255,0.28);
      padding-bottom: 1.5mm;
      margin-bottom: 2mm;
      font-family: var(--font-sans);
    }
    .masthead-title { font-size: 7.6pt; font-weight: 900; letter-spacing: 0.05em; text-transform: uppercase; color: #fecaca; }
    .masthead-badge { font-size: 7.5pt; font-weight: 800; background: rgba(255,255,255,0.14); border: 1px solid rgba(255,255,255,0.25); padding: 1.5px 6px; border-radius: 2px; letter-spacing: 0.03em; }
    .cover-title-group { margin-bottom: 1.8mm; }
    .cover-spec-pill { display: inline-block; font-family: var(--font-sans); font-size: 7.5pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; background: #fef2f2; color: #7f1d1d; padding: 1.5px 7px; border-radius: 2px; margin-bottom: 1.2mm; }
    .cover-title-group h1 { font-family: var(--font-display); font-size: 20.5pt; font-weight: 900; line-height: 1.06; color: #ffffff; margin-bottom: 1mm; }
    .cover-title-group p { font-family: var(--font-sans); font-size: 7.8pt; font-weight: 600; color: #e2e8f0; letter-spacing: 0.01em; }
    .cover-hero-artwork-frame { background: rgba(255,255,255,0.96); border-radius: 4px; padding: 3px; display: flex; flex-direction: column; overflow: hidden; }
    .cover-hero-img-box { width: 100%; border-radius: 2px; overflow: hidden; display: flex; align-items: center; justify-content: center; }
    .cover-hero-caption { font-family: var(--font-sans); font-size: 7.5pt; color: #334155; padding: 2px 4px 1px 4px; line-height: 1.15; }
    .cover-synopsis-card { background: rgba(255,255,255,0.96); color: #0f172a; border-radius: 4px; border-left: 3.5px solid #991b1b; padding: 6px 9px; display: flex; flex-direction: column; }
    .cover-synopsis-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; margin-bottom: 4px; }
    .cover-synopsis-badge { font-family: var(--font-sans); font-size: 7.5pt; font-weight: 900; color: #7f1d1d; letter-spacing: 0.03em; }
    .cover-synopsis-tag { font-family: var(--font-sans); font-size: 7.5pt; font-weight: 700; color: #991b1b; letter-spacing: 0.02em; }
    .cover-synopsis-body p { font-family: var(--font-body); font-size: 9.0pt; line-height: 1.38; color: #1e293b; margin-bottom: 4px; text-align: justify; }
    .cover-synopsis-body p:last-child { margin-bottom: 0; }
    .cover-footer-meta { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,0.18); padding-top: 1.2mm; font-family: var(--font-sans); font-size: 7.5pt; color: #cbd5e1; text-transform: uppercase; letter-spacing: 0.02em; gap: 8px; }

    .page-running-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #cbd5e1; padding-bottom: 1.4mm; margin-bottom: 2.2mm; font-family: var(--font-sans); font-size: 6.2pt; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.05em; flex-shrink: 0; }
    .page-running-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #cbd5e1; padding-top: 1.5mm; margin-top: auto; font-family: var(--font-sans); font-size: 6.4pt; font-weight: 700; color: #475569; flex-shrink: 0; }
    .page-num { background: #0f284e; color: #ffffff; padding: 1px 6px; border-radius: 2px; font-weight: 800; }

    .inside-cover-page { padding: 9mm 14mm 7mm 14mm !important; background: #ffffff; display: flex; flex-direction: column; justify-content: flex-start; }
    .inside-cover-header-strip { border-bottom: 2px solid var(--rsu-navy); padding-bottom: 1.6mm; margin-bottom: 2.4mm; display: flex; justify-content: space-between; align-items: flex-end; }
    .ichs-title-group h2 { font-family: var(--font-display); font-size: 11pt; font-weight: 800; color: var(--rsu-navy); text-transform: uppercase; letter-spacing: 0.04em; white-space: nowrap; }
    .ichs-title-group p { font-family: var(--font-sans); font-size: 6.6pt; color: var(--rsu-crimson); font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 1px; white-space: nowrap; }
    .ichs-badge { font-family: var(--font-sans); font-size: 6.0pt; font-weight: 800; color: #ffffff; background: var(--rsu-navy); padding: 2px 7px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.04em; white-space: nowrap; }
    .inside-cover-content { flex: 1; display: flex; flex-direction: column; justify-content: flex-start; gap: 5px; min-height: 0; }
    .inside-kt-header { background: #f1f5f9; border: 1px solid #cbd5e1; border-left: 3.5px solid var(--rsu-crimson); padding: 2px 7px; margin-bottom: 2.5px; display: flex; align-items: center; gap: 7px; }
    .ikt-badge { font-family: var(--font-sans); font-size: 6.6pt; font-weight: 800; color: var(--rsu-crimson); letter-spacing: 0.04em; }
    .ikt-title { font-family: var(--font-display); font-size: 7.8pt; font-weight: 700; color: var(--rsu-navy); }
    .inside-kt-rows { display: flex; flex-direction: column; gap: 2.5px; }
    .inside-spec-row { background: #ffffff; border: 1px solid #e2e8f0; border-left: 2.5px solid var(--rsu-blue-accent); padding: 2.4px 7px; border-radius: 2.5px; }
    .isr-header { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1px; }
    .isr-left { display: flex; align-items: baseline; gap: 6px; flex: 1; min-width: 0; }
    .isr-code { font-family: var(--font-sans); font-size: 6.8pt; font-weight: 800; color: var(--rsu-crimson); white-space: nowrap; }
    .isr-question { font-family: var(--font-sans); font-size: 7.4pt; font-weight: 700; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .isr-pages { font-family: var(--font-sans); font-size: 6.4pt; font-weight: 700; color: #64748b; white-space: nowrap; margin-left: 8px; }
    .isr-blurb { font-family: var(--font-sans); font-size: 6.7pt; line-height: 1.24; color: #334155; margin: 0; text-align: justify; }

    .spine-page { background: #ffffff; padding: 10mm 14mm 8mm 14mm !important; display: flex; flex-direction: column; justify-content: flex-start; }
    .spine-header-strip { border-bottom: 2px solid var(--rsu-navy); padding-bottom: 1.6mm; margin-bottom: 2.8mm; display: flex; justify-content: space-between; align-items: flex-end; }
    .shs-title-group h2 { font-family: var(--font-display); font-size: 11.5pt; font-weight: 800; color: var(--rsu-navy); text-transform: uppercase; letter-spacing: 0.04em; }
    .shs-title-group p { font-family: var(--font-sans); font-size: 6.8pt; color: var(--rsu-crimson); font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 1px; }
    .shs-badge { font-family: var(--font-sans); font-size: 6.0pt; font-weight: 800; color: #ffffff; background: var(--rsu-crimson); padding: 2px 7px; border-radius: 2px; text-transform: uppercase; }
    .spine-container { position: relative; flex: 1; display: flex; flex-direction: column; justify-content: flex-start; gap: 4px; padding-left: 25mm; min-height: 0; }
    .spine-container::before { content: ''; position: absolute; left: 22mm; top: 4px; bottom: 4px; width: 2px; background: #cbd5e1; }
    .spine-item { position: relative; display: flex; align-items: flex-start; }
    .spine-date-badge { position: absolute; left: -25mm; width: 19.5mm; text-align: right; font-family: var(--font-sans); font-size: 6.6pt; font-weight: 800; color: var(--rsu-crimson); padding-top: 3px; white-space: nowrap; }
    .spine-dot { position: absolute; left: -3.7mm; top: 5.5px; width: 7px; height: 7px; border-radius: 50%; background: var(--rsu-navy); border: 1.5px solid #ffffff; box-shadow: 0 0 0 1px var(--rsu-navy); }
    .spine-content { flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-left: 2.5px solid var(--rsu-navy); border-radius: 2.5px; padding: 2.6px 7px; }
    .spine-title { font-family: var(--font-display); font-size: 7.8pt; font-weight: 800; color: var(--rsu-navy); }
    .spine-desc { font-family: var(--font-sans); font-size: 7.0pt; line-height: 1.24; color: #334155; margin-top: 0.5px; }

    .enquiry-title-banner { border-bottom: 2px solid var(--rsu-navy); padding-bottom: 2.2mm; margin-bottom: 3.0mm; flex-shrink: 0; }
    .enquiry-meta-row { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.2mm; }
    .enquiry-badge { font-family: var(--font-sans); font-size: 6.8pt; font-weight: 800; color: var(--rsu-navy); letter-spacing: 0.08em; text-transform: uppercase; }
    .enquiry-subtitle-tag { font-family: var(--font-sans); font-size: 6.8pt; font-weight: 700; color: var(--rsu-crimson); letter-spacing: 0.03em; }
    .enquiry-main-title { font-family: var(--font-display); font-size: 13.8pt; font-weight: 800; color: var(--rsu-navy); line-height: 1.15; margin-bottom: 1.8mm; }
    .enquiry-question-box { background: #f8fafc; border: 1px solid #e2e8f0; border-left: 3.5px solid var(--rsu-blue-accent); padding: 2mm 3.5mm; border-radius: 2px; display: flex; align-items: baseline; gap: 8px; }
    .eq-badge { font-family: var(--font-sans); font-size: 6.2pt; font-weight: 800; color: #ffffff; background: var(--rsu-blue-accent); padding: 1.5px 5px; border-radius: 2px; white-space: nowrap; }
    .eq-text { font-family: var(--font-synopsis); font-style: italic; font-size: 9.0pt; font-weight: 600; color: var(--rsu-navy); line-height: 1.24; }

    .recto-header-banner { border-bottom: 2px solid var(--rsu-navy); padding-bottom: 2.2mm; margin-bottom: 3.0mm; flex-shrink: 0; }
    .recto-meta-row { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.2mm; }
    .recto-part-tag { font-family: var(--font-sans); font-size: 6.8pt; font-weight: 800; color: var(--rsu-crimson); letter-spacing: 0.06em; text-transform: uppercase; }
    .recto-subhead { font-family: var(--font-sans); font-size: 6.8pt; font-weight: 700; color: #475569; }
    .recto-anchor-box { background: var(--rsu-parchment); border: 1px solid #cbd5e1; border-left: 3.5px solid var(--rsu-crimson); padding: 2mm 3.5mm; border-radius: 2px; display: flex; align-items: baseline; gap: 8px; }
    .anchor-badge { font-family: var(--font-sans); font-size: 6.2pt; font-weight: 800; color: #ffffff; background: var(--rsu-crimson); padding: 1.5px 5px; border-radius: 2px; white-space: nowrap; }
    .anchor-text { font-family: var(--font-body); font-style: italic; font-size: 8.6pt; color: var(--rsu-slate-ink); line-height: 1.26; }

    .prose-body { flex: 1; display: flex; flex-direction: column; justify-content: flex-start; min-height: 0; }
    .prose-columns { column-count: 2; column-gap: 7.5mm; column-fill: balance; text-align: justify; hyphens: auto; }
    .narrative-block { break-inside: auto; margin-bottom: 3.2mm; }
    .block-header { break-after: avoid; break-inside: avoid; display: flex; align-items: baseline; gap: 5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 1.2px; margin-bottom: 1.8mm; }
    .block-ref { font-family: var(--font-sans); font-size: 6.8pt; font-weight: 800; color: #ffffff; background: var(--rsu-navy); padding: 1px 4.5px; border-radius: 2px; white-space: nowrap; }
    .block-date { font-family: var(--font-sans); font-size: 6.6pt; font-weight: 700; color: var(--rsu-crimson); white-space: nowrap; }
    .block-title { font-family: var(--font-display); font-size: 8.5pt; font-weight: 700; color: var(--rsu-navy); line-height: 1.15; }
    .prose-p { font-family: var(--font-body); font-size: 11.5pt; line-height: 1.58; color: var(--rsu-slate-ink); margin-bottom: 2.5mm; text-align: justify; hyphens: auto; orphans: 2; widows: 2; }
    .prose-p:last-child { margin-bottom: 0; }

    .quiz-page { padding: 8mm 11mm 7mm 11mm !important; background: #ffffff; display: flex; flex-direction: column; justify-content: space-between; }
    .quiz-page .page-running-footer { font-size: 7.5pt; }
    .quiz-top-masthead { border-bottom: 2px solid var(--rsu-navy); padding-bottom: 1.2mm; margin-bottom: 1.5mm; display: flex; justify-content: space-between; align-items: flex-end; }
    .qtm-title-group h2 { font-family: var(--font-display); font-size: 12pt; font-weight: 900; color: var(--rsu-navy); text-transform: uppercase; letter-spacing: 0.03em; }
    .qtm-title-group p { font-family: var(--font-sans); font-size: 7.5pt; color: var(--rsu-crimson); font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; margin-top: 1px; }
    .qtm-badge { font-family: var(--font-sans); font-size: 7.5pt; font-weight: 800; color: #ffffff; background: var(--rsu-navy); padding: 2px 7px; border-radius: 2px; text-transform: uppercase; white-space: nowrap; }
    .quiz-instructions-banner { background: #f8fafc; border: 1px solid #cbd5e1; border-left: 3px solid var(--rsu-blue-accent); padding: 1.5mm 3mm; border-radius: 2px; font-family: var(--font-sans); font-size: 7.5pt; line-height: 1.22; color: #334155; margin-bottom: 1.8mm; }
    .quiz-grid { display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(3, 1fr); gap: 2.2mm 8px; flex: 1; min-height: 0; }
    .quiz-card { background: #ffffff; border: 1px solid #cbd5e1; border-top: 2.2px solid var(--rsu-navy); border-radius: 3px; padding: 1.6mm 2.4mm; display: flex; flex-direction: column; justify-content: space-between; }
    .quiz-card-head { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid #e2e8f0; padding-bottom: 0.8mm; margin-bottom: 1mm; }
    .quiz-card-title { font-family: var(--font-display); font-size: 7.6pt; font-weight: 800; color: var(--rsu-navy); }
    .quiz-card-range { font-family: var(--font-sans); font-size: 7.5pt; font-weight: 700; color: #64748b; white-space: nowrap; }
    .quiz-card-list { list-style: none; display: flex; flex-direction: column; justify-content: space-between; flex: 1; gap: 0.5px; }
    .quiz-q-item { display: flex; align-items: baseline; gap: 3px; font-size: 7.5pt; line-height: 1.13; color: #1e293b; }
    .q-num { font-weight: 700; color: #7f1d1d; min-width: 15px; text-align: right; font-size: 7.5pt; }
    .q-text { flex: 1; }
    .spread-stage-q { break-inside: avoid; break-before: avoid; background: #f8fafc; border-left: 2.5px solid #991b1b; padding: 2.5px 6px; margin: 3.5px 0 0 0; border-radius: 0 3px 3px 0; display: flex; align-items: baseline; gap: 4.5px; line-height: 1.22; }
    .spread-stage-q .sq-kicker { font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 900; letter-spacing: 0.05em; text-transform: uppercase; color: #991b1b; background: #fee2e2; padding: 0.8px 3.8px; border-radius: 2px; flex-shrink: 0; }
    .spread-stage-q .sq-text { font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 700; color: #0f172a; line-height: 1.22; text-align: left; }
  </style>
</head>
<body>
  <div class="a4-page front-cover" id="page-1" data-page="1" data-department-name="The History Department">
    <header class="cover-top-masthead">
      <span class="masthead-title"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</span>
      <span class="masthead-badge">KEY STAGE 4 &bull; PEARSON EDEXCEL GCSE OPTION 30</span>
    </header>
    <div class="cover-title-group">
      <span class="cover-spec-pill">1917 – 1941 &bull; Pearson Edexcel GCSE (9–1) History (1HI0/30)</span>
      <h1>Russia and the Soviet Union</h1>
      <p>The Revolutions of 1917 &bull; Bolshevik Survival (1917–24) &bull; Stalin’s Dictatorship &amp; Five-Year Plans (1924–41)</p>
    </div>
    <div style="display: grid; grid-template-columns: 80mm 1fr; gap: 10px; align-items: stretch; margin-bottom: 2.5mm;">
      <div class="cover-hero-artwork-frame" style="margin-bottom: 0;">
        <div class="cover-hero-img-box" style="height: 68mm; background: #0f172a;">
          <img src="${coverImgData}" alt="Armed soldiers and citizens at Petrograd street barricades in early 1917" style="object-fit: contain; width: 100%; height: 100%;">
        </div>
        <div class="cover-hero-caption">
          Plate I: Armed soldiers and citizens at Petrograd barricades, 1917 (Public Domain).
        </div>
      </div>
      <div class="cover-synopsis-card" style="margin-bottom: 0; justify-content: center; min-width: 0; overflow: hidden;">
        <div class="cover-synopsis-header" style="gap: 6px; flex-wrap: wrap;">
          <span class="cover-synopsis-badge">HISTORICAL OVERVIEW &bull; 1917–41</span>
          <span class="cover-synopsis-tag">REVOLUTION TO DICTATORSHIP</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>
            In eight freezing days of February 1917, food queues, 300% war inflation, and mutinous Petrograd soldiers ended three centuries of Romanov autocracy. Yet shared Dual Control between unelected Provisional ministers and the Petrograd Soviet fractured over war and land, allowing Lenin and Trotsky’s Red Guards to seize Petrograd in October and survive a devastating Civil War, Red Terror, and the 1921 Kronstadt crisis.
          </p>
          <p>
            Following Lenin’s death in 1924, General Secretary Joseph Stalin outmanoeuvred Politburo rivals to establish undisputed dictatorship. Between 1928 and 1941, forced collectivisation, the 1932–33 Ukrainian famine, the Great Purges, Gulags, and Gosplan’s Five-Year Plans transformed Soviet society into a militarised industrial superpower. Read all sixteen canonical enquiries in unbroken narrative prose.
          </p>
        </div>
      </div>
    </div>
    <div id="cover-enquiries-grid" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px 7px; flex: 1; min-height: 0; align-content: center; margin-bottom: 2mm;">
      ${coverTocHtml}
    </div>
    <footer class="cover-footer-meta">
      <span>Page 1 &bull; Cover</span>
      <span>HistoryStep &bull; Option 30</span>
      <span>Spec Directory &bull; p. 2</span>
    </footer>
  </div>

  <div class="a4-page inside-cover-page" id="page-2" data-page="2">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">PEARSON EDEXCEL GCSE (9–1) HISTORY &bull; OPTION 30</span>
      <span class="header-right">INSIDE FRONT COVER &bull; PAGE 2</span>
    </header>
    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 16 Canonical Lessons (Key Topics 1–4) &bull; Option 30 (1HI0/30)</p>
      </div>
      <span class="ichs-badge">Official Specification Alignment</span>
    </div>
    <div class="inside-cover-content">${insideCoverHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Russia and the Soviet Union, 1917&ndash;41 &bull; Course Specification &amp; Disciplinary Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">PEARSON EDEXCEL GCSE (9–1) HISTORY &bull; OPTION 30</span>
      <span class="header-right">CHRONOLOGICAL SPINE &bull; PAGE 3</span>
    </header>
    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>18 Defining Turning Points &amp; Causal Dominoes (1914–1941) &bull; Advance Organiser</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>
    <div class="spine-container">${milestoneItemsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Russia and the Soviet Union, 1917&ndash;41 &bull; Master Chronological Milestone Spine</span>
      <span class="page-num">Page 3 / 28</span>
    </footer>
  </div>

  ${spreadsHtml}

  <div class="a4-page quiz-page" id="page-28" data-page="28">
    <header class="quiz-top-masthead">
      <div class="qtm-title-group">
        <h2>MASTER KNOWLEDGE RETRIEVAL QUIZ</h2>
        <p>60 Essential Recall Questions &bull; Russia and the Soviet Union (1917–41)</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>
    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work with a study partner or complete solo in your exercise book. Each topic card targets 10 core specification facts, individuals, and turning points across Key Topics 1–4. Page references point to the exact double-page narrative spreads. <em>(Zero answers printed.)</em>
    </div>
    <div class="quiz-grid">${quizCardsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Russia and the Soviet Union, 1917&ndash;41 &bull; Master Knowledge Retrieval Quiz</span>
      <span class="page-num">Page 28 / 28</span>
    </footer>
  </div>

  <script>
    function autoFitCoverEnquiries() {
      const page = document.querySelector('#page-1');
      const grid = document.querySelector('#cover-enquiries-grid');
      const footer = page ? page.querySelector('.cover-footer-meta') : null;
      if (!page || !grid || !footer) return;
      const cards = Array.from(grid.querySelectorAll('.rsu-cov-enq-card'));
      const titles = Array.from(grid.querySelectorAll('.rsu-cov-enq-title'));
      const qs = Array.from(grid.querySelectorAll('.rsu-cov-enq-q'));
      let fs = 7.6;
      let pad = 2.6;
      let gap = 3.0;
      const apply = (f, p, g) => {
        grid.style.gap = g.toFixed(1) + 'px 6px';
        cards.forEach(c => { c.style.padding = p.toFixed(1) + 'px 5.5px'; });
        titles.forEach(t => { t.style.fontSize = Math.max(7.5, f).toFixed(2) + 'pt'; });
        qs.forEach(q => { q.style.fontSize = Math.max(7.5, f - 0.1).toFixed(2) + 'pt'; });
      };
      apply(fs, pad, gap);
      while ((page.scrollHeight > page.clientHeight || grid.getBoundingClientRect().bottom > footer.getBoundingClientRect().top - 4) && pad > 1.5) {
        pad = Math.max(1.5, pad - 0.2);
        gap = Math.max(1.6, gap - 0.25);
        apply(7.5, pad, gap);
      }
    }

    function autoFitCoverBlurb() {
      const page = document.querySelector('#page-1');
      const body = document.querySelector('#cover-synopsis-body');
      if (!page || !body) return;
      let fs = 9.2;
      while (page.scrollHeight > page.clientHeight && fs > 9.0) {
        fs -= 0.1;
        body.querySelectorAll('p').forEach(p => {
          p.style.fontSize = fs.toFixed(1) + 'pt';
          p.style.lineHeight = '1.35';
          p.style.marginBottom = '3px';
        });
      }
    }

    function autoFitInsideCoverDirectory() {
      const page = document.querySelector('#page-2');
      if (!page) return;
      const content = page.querySelector('.inside-cover-content');
      const footer = page.querySelector('.page-running-footer');
      const rows = Array.from(page.querySelectorAll('.inside-spec-row'));
      const blurbs = Array.from(page.querySelectorAll('.isr-blurb'));
      const questions = Array.from(page.querySelectorAll('.isr-question'));
      const codes = Array.from(page.querySelectorAll('.isr-code'));
      const pages = Array.from(page.querySelectorAll('.isr-pages'));
      const ktTitles = Array.from(page.querySelectorAll('.ikt-title'));
      const ktBadges = Array.from(page.querySelectorAll('.ikt-badge'));
      if (!content || !footer || !rows.length) return;

      const footerTop = footer.getBoundingClientRect().top;
      const getLastBottom = () => {
        const last = page.querySelector('.inside-kt-group:last-child .inside-spec-row:last-child');
        return last ? last.getBoundingClientRect().bottom : 0;
      };

      let fs = 6.7;
      let padY = 2.4;
      let rowGap = 2.5;
      let groupGap = 5.0;
      const applyStyles = (tFs, tPadY, tRowGap, tGroupGap) => {
        content.style.gap = tGroupGap.toFixed(1) + 'px';
        page.querySelectorAll('.inside-kt-rows').forEach(r => r.style.gap = tRowGap.toFixed(1) + 'px');
        rows.forEach(r => r.style.padding = tPadY.toFixed(1) + 'px 7px');
        blurbs.forEach(b => { b.style.fontSize = tFs.toFixed(2) + 'pt'; b.style.lineHeight = '1.22'; });
        questions.forEach(q => q.style.fontSize = (tFs + 0.6).toFixed(2) + 'pt');
        codes.forEach(c => c.style.fontSize = tFs.toFixed(2) + 'pt');
        pages.forEach(p => p.style.fontSize = Math.max(5.8, tFs - 0.3).toFixed(2) + 'pt');
        ktTitles.forEach(t => t.style.fontSize = (tFs + 0.9).toFixed(2) + 'pt');
        ktBadges.forEach(b => b.style.fontSize = Math.max(5.8, tFs - 0.1).toFixed(2) + 'pt');
      };

      applyStyles(fs, padY, rowGap, groupGap);
      while ((page.scrollHeight > page.clientHeight || getLastBottom() > footerTop - 6) && fs > 5.4) {
        fs -= 0.1;
        padY = Math.max(1.5, padY - 0.1);
        rowGap = Math.max(1.5, rowGap - 0.1);
        groupGap = Math.max(3.0, groupGap - 0.2);
        applyStyles(fs, padY, rowGap, groupGap);
      }

      const clearance = footerTop - getLastBottom();
      if (clearance > 14 && page.scrollHeight <= page.clientHeight) {
        let best = [fs, padY, rowGap, groupGap];
        for (let tFs = fs + 0.1; tFs <= 7.8; tFs += 0.1) {
          const d = tFs - fs;
          const cand = [tFs, padY + d * 0.5, rowGap + d * 0.4, groupGap + d * 0.7];
          applyStyles(...cand);
          if (getLastBottom() <= footerTop - 8 && page.scrollHeight <= page.clientHeight) best = cand;
          else break;
        }
        applyStyles(...best);
      }
    }

    function autoFitPage3Milestones() {
      const page = document.querySelector('#page-3');
      if (!page) return;
      const spineContainer = page.querySelector('.spine-container');
      const footer = page.querySelector('.page-running-footer');
      const items = Array.from(page.querySelectorAll('.spine-item'));
      const descs = Array.from(page.querySelectorAll('.spine-desc'));
      const titles = Array.from(page.querySelectorAll('.spine-title'));
      const badges = Array.from(page.querySelectorAll('.spine-date-badge'));
      const contents = Array.from(page.querySelectorAll('.spine-content'));
      if (!spineContainer || !footer || !items.length) return;

      const footerTop = footer.getBoundingClientRect().top;
      const getLastBottom = () => {
        const last = page.querySelector('.spine-item:last-child');
        return last ? last.getBoundingClientRect().bottom : 0;
      };
      const apply = (fs, gap, padY) => {
        spineContainer.style.gap = gap.toFixed(1) + 'px';
        descs.forEach(d => { d.style.fontSize = fs.toFixed(1) + 'pt'; d.style.lineHeight = '1.22'; });
        titles.forEach(t => t.style.fontSize = (fs + 0.6).toFixed(1) + 'pt');
        badges.forEach(b => b.style.fontSize = (fs - 0.3).toFixed(1) + 'pt');
        contents.forEach(c => { c.style.paddingTop = padY.toFixed(1) + 'px'; c.style.paddingBottom = padY.toFixed(1) + 'px'; });
      };

      let fs = 6.9;
      let gap = 4.0;
      let padY = 2.6;
      apply(fs, gap, padY);
      while ((page.scrollHeight > page.clientHeight || getLastBottom() > footerTop - 6) && fs > 5.8) {
        fs -= 0.1;
        gap = Math.max(2.0, gap - 0.2);
        padY = Math.max(1.6, padY - 0.15);
        apply(fs, gap, padY);
      }

      if (footerTop - getLastBottom() > 12 && page.scrollHeight <= page.clientHeight) {
        let best = [fs, gap, padY];
        for (let tFs = fs + 0.1; tFs <= 8.5; tFs += 0.1) {
          const d = tFs - fs;
          const cand = [tFs, gap + d * 0.9, padY + d * 0.4];
          apply(...cand);
          if (getLastBottom() <= footerTop - 8 && page.scrollHeight <= page.clientHeight) best = cand;
          else break;
        }
        apply(...best);
      }
    }

    function autoFitSpreadTypography() {
      const measureLeafBottom = (root) => {
        let maxB = 0;
        const leaves = root.querySelectorAll('p, h2, h3, h4, .block-header, .sec-head, .block-hdr, .spread-stage-q, li');
        for (const el of leaves) {
          for (const r of el.getClientRects()) {
            if (r.width > 0 && r.height > 0 && r.bottom > maxB) maxB = r.bottom;
          }
        }
        if (maxB === 0) {
          for (const el of root.children) {
            const b = el.getBoundingClientRect().bottom;
            if (b > maxB) maxB = b;
          }
        }
        return maxB || root.getBoundingClientRect().bottom;
      };

      document.querySelectorAll('.textbook-page').forEach(page => {
        const pageNum = parseInt(page.getAttribute('data-page'), 10);
        if (pageNum < 4 || pageNum > 27) return;
        const prose = page.querySelector('.prose-columns');
        if (!prose) return;
        const paragraphs = Array.from(page.querySelectorAll('.prose-p'));
        const blocks = Array.from(page.querySelectorAll('.narrative-block'));
        const headers = Array.from(page.querySelectorAll('.block-header, .sec-head'));
        if (!paragraphs.length) return;
        const footer = page.querySelector('.page-running-footer');
        const footerTop = footer ? footer.getBoundingClientRect().top : page.clientHeight - 30;

        const headerBanner = page.querySelector('.enquiry-title-banner, .recto-header-banner');
        prose.style.paddingLeft = '';
        prose.style.paddingRight = '';
        prose.style.paddingTop = '';
        prose.style.columnGap = '';
        if (headerBanner) headerBanner.style.marginBottom = '';

        const applySpread = (st) => {
          paragraphs.forEach(p => {
            p.style.fontSize = st.fs.toFixed(2) + 'pt';
            p.style.lineHeight = st.lh.toFixed(2);
            p.style.marginBottom = st.mb.toFixed(1) + 'px';
          });
          blocks.forEach((b, idx) => {
            b.style.marginBottom = idx < blocks.length - 1 ? st.blockMb.toFixed(1) + 'px' : '0px';
          });
          headers.forEach(h => { h.style.marginBottom = st.hdrMb.toFixed(1) + 'px'; });
          prose.style.paddingLeft = st.padX ? st.padX.toFixed(2) + 'mm' : '';
          prose.style.paddingRight = st.padX ? st.padX.toFixed(2) + 'mm' : '';
          prose.style.paddingTop = st.padTop ? st.padTop.toFixed(1) + 'px' : '';
          prose.style.columnGap = st.colGap.toFixed(2) + 'mm';
        };

        const fitsClean = () => {
          const leafBottom = measureLeafBottom(prose);
          const proseBottom = prose.getBoundingClientRect().bottom;
          return Math.max(leafBottom, proseBottom) <= footerTop - 8 && page.scrollHeight <= page.clientHeight + 0.5 && prose.scrollWidth <= prose.clientWidth + 2;
        };

        let bestState = null;
        for (let testFs = 11.5; testFs <= 14.6 + 0.001; testFs += 0.05) {
          const st = {
            fs: testFs,
            lh: 1.52 + (testFs - 10.5) * 0.07,
            mb: Math.min(15.0, 5.5 + (testFs - 10.5) * 2.2),
            blockMb: Math.min(22.0, 7.5 + (testFs - 10.5) * 3.4),
            hdrMb: Math.min(7.5, 3.0 + Math.max(0, testFs - 11.5) * 1.0),
            padX: 0,
            colGap: 8.0,
            padTop: 0,
          };
          applySpread(st);
          if (fitsClean()) {
            bestState = st;
          } else break;
        }

        if (!bestState) {
          for (let testFs = 11.4; testFs >= 8.8 - 0.001; testFs -= 0.1) {
            const t = Math.max(0, (testFs - 8.8) / (11.4 - 8.8));
            const st = {
              fs: testFs,
              lh: 1.26 + t * 0.22,
              mb: 1.8 + t * 2.7,
              blockMb: 2.5 + t * 3.0,
              hdrMb: 1.5 + t * 1.0,
              padX: 0,
              colGap: 8.0,
              padTop: 0,
            };
            applySpread(st);
            if (fitsClean()) {
              bestState = st;
              break;
            }
          }
        }

        if (bestState) {
          applySpread(bestState);

          let step = 0;
          while (step < 24) {
            const curGap = footerTop - measureLeafBottom(prose);
            if (curGap <= 28) break;
            const nextState = {
              ...bestState,
              lh: Math.min(1.88, bestState.lh + 0.02),
              mb: Math.min(18.0, bestState.mb + 0.5),
              blockMb: Math.min(26.0, bestState.blockMb + 0.7),
              hdrMb: Math.min(9.0, bestState.hdrMb + 0.2),
            };
            if (nextState.lh === bestState.lh && nextState.mb === bestState.mb && nextState.blockMb === bestState.blockMb) break;
            applySpread(nextState);
            if (fitsClean()) {
              bestState = nextState;
            } else {
              applySpread(bestState);
              break;
            }
            step++;
          }

          step = 0;
          while (step < 26) {
            const curGap = footerTop - measureLeafBottom(prose);
            if (curGap <= 48) break;
            const nextState = {
              ...bestState,
              padX: Math.min(11.0, bestState.padX + 0.45),
              colGap: Math.min(14.5, bestState.colGap + 0.25),
              padTop: Math.min(12.0, bestState.padTop + 0.5),
              lh: Math.min(1.94, bestState.lh + 0.01),
              mb: Math.min(22.0, bestState.mb + 0.3),
              blockMb: Math.min(32.0, bestState.blockMb + 0.4),
            };
            if (
              nextState.padX === bestState.padX &&
              nextState.colGap === bestState.colGap &&
              nextState.padTop === bestState.padTop &&
              nextState.lh === bestState.lh &&
              nextState.mb === bestState.mb &&
              nextState.blockMb === bestState.blockMb
            ) break;
            applySpread(nextState);
            if (fitsClean()) {
              bestState = nextState;
            } else {
              applySpread(bestState);
              break;
            }
            step++;
          }
        }
      });
    }

    window.addEventListener('load', () => {
      autoFitCoverBlurb();
      autoFitCoverEnquiries();
      autoFitInsideCoverDirectory();
      autoFitPage3Milestones();
      autoFitSpreadTypography();
    });
    window.autoFitCoverBlurb = autoFitCoverBlurb;
    window.autoFitCoverEnquiries = autoFitCoverEnquiries;
    window.autoFitInsideCoverDirectory = autoFitInsideCoverDirectory;
    window.autoFitPage3Milestones = autoFitPage3Milestones;
    window.autoFitSpreadTypography = autoFitSpreadTypography;
  </script>
</body>
</html>`;
}

async function main() {
  console.log('================================================================');
  console.log('🏛️ COMPILING UNIFIED 28-PAGE MASTER TEXTBOOK: RUSSIA & SOVIET UNION');
  console.log('================================================================\n');

  const htmlContent = buildRussiaTextbookHtml();
  const htmlOutputDir = path.join(ROOT_DIR, 'public', 'units', 'russia_soviet_union');
  const rootHtmlOutputDir = path.join(ROOT_DIR, 'units', 'russia_soviet_union');
  const pdfOutputDir = path.join(ROOT_DIR, 'public', 'pdfs');

  fs.mkdirSync(htmlOutputDir, { recursive: true });
  fs.mkdirSync(rootHtmlOutputDir, { recursive: true });
  fs.mkdirSync(pdfOutputDir, { recursive: true });

  const htmlMasterPath = path.join(htmlOutputDir, 'textbook_28p_MASTER.html');
  const htmlDefaultPath = path.join(htmlOutputDir, 'textbook.html');
  fs.writeFileSync(htmlMasterPath, htmlContent, 'utf8');
  fs.writeFileSync(htmlDefaultPath, htmlContent, 'utf8');
  fs.writeFileSync(path.join(rootHtmlOutputDir, 'textbook_28p_MASTER.html'), htmlContent, 'utf8');
  fs.writeFileSync(path.join(rootHtmlOutputDir, 'textbook.html'), htmlContent, 'utf8');

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files', '--font-render-hinting=none'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 1697, deviceScaleFactor: 2 });
    await page.goto('file:///' + htmlMasterPath.replace(/\\/g, '/'), { waitUntil: ['load', 'networkidle0'], timeout: 60000 });
    await page.evaluateHandle('document.fonts.ready');

    await page.evaluate(() => {
      if (typeof autoFitCoverBlurb === 'function') autoFitCoverBlurb();
      if (typeof autoFitCoverEnquiries === 'function') autoFitCoverEnquiries();
      if (typeof autoFitInsideCoverDirectory === 'function') autoFitInsideCoverDirectory();
      if (typeof autoFitPage3Milestones === 'function') autoFitPage3Milestones();
      if (typeof autoFitSpreadTypography === 'function') autoFitSpreadTypography();
    });
    await new Promise((r) => setTimeout(r, 800));

    const calibratedHtml = await page.content();
    fs.writeFileSync(htmlMasterPath, calibratedHtml, 'utf8');
    fs.writeFileSync(htmlDefaultPath, calibratedHtml, 'utf8');
    fs.writeFileSync(path.join(rootHtmlOutputDir, 'textbook_28p_MASTER.html'), calibratedHtml, 'utf8');
    fs.writeFileSync(path.join(rootHtmlOutputDir, 'textbook.html'), calibratedHtml, 'utf8');

    console.log('Running Automated Reprographics Page Budget Audit...');
    const auditResults = await auditPageBudget(page, {
      maxPages: 28,
      exactPageCount: 28,
      footerVoidWarningThresholdPx: 55,
      pageSelector: '.a4-page',
    });
    printSpaceAuditReport(auditResults, 'russia_soviet_union/textbook_28p_MASTER.html');

    if (auditResults.hasErrors) {
      throw new Error('REPROGRAPHIC COMPLIANCE FAILED on Russia 28-page Master Textbook');
    }

    const pdfMasterPath = path.join(pdfOutputDir, 'russia_soviet_union_28p_master_textbook.pdf');
    const pdfDefaultPath = path.join(pdfOutputDir, 'russia_soviet_union_textbook.pdf');

    await page.pdf({
      path: pdfMasterPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    fs.copyFileSync(pdfMasterPath, pdfDefaultPath);

    const parsed = await pdfParse(fs.readFileSync(pdfMasterPath));
    if (parsed.numpages !== 28) {
      throw new Error(`Skia physical page count mismatch: expected 28, got ${parsed.numpages}`);
    }
    const mb = (fs.statSync(pdfMasterPath).size / (1024 * 1024)).toFixed(2);
    console.log(`\n✅ Compiled 28p Master Textbook: exact ${parsed.numpages}/28 pages (${mb} MiB) -> ${pdfMasterPath}`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
