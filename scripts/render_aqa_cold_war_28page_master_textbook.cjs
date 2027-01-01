/**
 * scripts/render_aqa_cold_war_28page_master_textbook.cjs
 *
 * Compiles BOTH:
 *  1. Unified 28-Page Master Classroom Textbook -> `public/pdfs/aqa_cold_war_textbook.pdf`
 *     (Page 1 Cover, Page 2 Spec Directory, Page 3 Zero-Maps 16-Milestone Spine,
 *      Pages 4–27 12 Pure Narrative Spreads, Page 28 60-Q Retrieval Quiz)
 *  2. 3 x 12-Page Slim Part/Key Topic Textbooks -> `public/pdfs/aqa_cold_war_textbook_KT1..KT3.pdf`
 *     via `compile_master_textbook.cjs` (`12p_4spreads`, in-memory registry only — ZERO shared file edits)
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { auditPageBudget, printSpaceAuditReport } = require('./audit_page_budget.cjs');
const { TEXTBOOK_UNIT_REGISTRY } = require('./components/master_textbook_registry.cjs');

function loadAqaPatchedCompileUnit() {
  const cmtPath = path.join(__dirname, 'compile_master_textbook.cjs');
  const src = fs
    .readFileSync(cmtPath, 'utf8')
    .replace(
      'HistoryStep · Independent Publication for Pearson Edexcel GCSE (Not Endorsed by Pearson)',
      'HistoryStep · Independent Publication for AQA GCSE 8145/1B/C (Not Endorsed by AQA)',
    )
    .replace(/font-size:\s*(?:6\.[89]|7(?:\.[01234])?)pt/g, 'font-size: 7.6pt');
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', '__dirname', '__filename', src);
  fn(require, mod, mod.exports, __dirname, cmtPath);
  return mod.exports.compileUnit;
}
const compileUnit = loadAqaPatchedCompileUnit();

const ROOT_DIR = path.resolve(__dirname, '..');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\f038aac3-9ced-4d2d-95b4-11da47873889\\scratch\\print_previews';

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
    .replace(/\btoward\b/g, 'towards').replace(/\bToward\b/g, 'Towards').replace(/\s{2,}/g, ' ')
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

function loadUnitData() {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'aqa_cold_war.json'), 'utf8'));
}

const MILESTONE_SPINE = [
  { date: 'Feb & Jul 45', title: 'Yalta & Potsdam Conferences and the Four German Zones', desc: 'Roosevelt, Churchill, and Stalin divide defeated Germany into four zones; at Potsdam, Truman and Attlee clash with Stalin over Poland and reparations.' },
  { date: '6 & 9 Aug 45', title: 'Atomic Bombs on Hiroshima and Nagasaki Shatter Trust', desc: 'America’s secret nuclear bombings kill over 200,000 Japanese civilians, forcing surrender while persuading Stalin to race for a Soviet atom bomb.' },
  { date: '1945–1948', title: 'Iron Curtain Speech, Eastern Expansion & Tito’s 1948 Split', desc: 'Churchill warns of an Iron Curtain as Moscow imposes satellite rule from Poland to the Prague coup—yet Tito’s Yugoslavia breaks free in June 1948.' },
  { date: '1947–1949', title: 'Truman Doctrine, Marshall Plan, Cominform & Comecon', desc: 'US containment pledges $400m to Greece and Turkey plus $13.3bn Marshall Aid; Stalin hits back with Cominform (1947) and Comecon (1949).' },
  { date: '1948–1949', title: 'Berlin Blockade, Allied Airlift, Divided Germany & NATO', desc: 'Stalin seals West Berlin roads; 277,000+ US/RAF supply flights defeat the siege, locking Germany into FRG and GDR alongside NATO (April 1949).' },
  { date: '1949–1950', title: 'Mao Zedong’s Communist Revolution & Sino-Soviet Treaty', desc: 'Mao proclaims the People’s Republic of China (Oct 1949) and signs the Feb 1950 alliance with Stalin, rattling Washington’s Asian containment.' },
  { date: '1950–1953', title: 'Korean War: Invasion, Inchon, Chinese Entry & Armistice', desc: 'North Korea crosses the 38th Parallel; UN landings at Inchon trigger 300,000 Chinese troops until the July 1953 Panmunjom armistice freezes the divide.' },
  { date: '1954–1963', title: 'Dien Bien Phu, Geneva Accords & Rising US Vietnam Role', desc: 'Giáp crushes French rule in May 1954; Geneva splits Vietnam at the 17th Parallel, and Diem’s cancelled vote fuels Vietcong war and 16,300 US advisers.' },
  { date: '1955–1969', title: 'Warsaw Pact (1955), ICBMs, Polaris & Space Race', desc: 'Rearmed West Germany joins NATO; Moscow creates the Warsaw Pact, launches Sputnik (1957) and Yuri Gagarin (1961), before Apollo 11 wins the Moon (1969).' },
  { date: 'Oct–Nov 56', title: 'Khrushchev’s ‘Thaw’ & Soviet Tanks Crush Hungary', desc: 'De-Stalinisation sparks the Hungarian Uprising; when Imre Nagy quits the Warsaw Pact during Suez, 4,000 Soviet tanks storm Budapest.' },
  { date: 'May 1960', title: 'Gary Powers’ U-2 Shot Down & Paris Summit Collapses', desc: 'Soviet missiles capture CIA pilot Gary Powers over Sverdlovsk; Khrushchev walks out of the Paris Peace Summit when Eisenhower refuses to apologise.' },
  { date: '13 Aug 1961', title: 'Refugee Brain Drain & Construction of the Berlin Wall', desc: 'After 2.7m East Germans flee west and Vienna talks deadlock, East German troops seal Berlin overnight, sparking the Checkpoint Charlie tank standoff.' },
  { date: 'Oct 1962', title: 'Cuban Missile Crisis: Bay of Pigs Fallout & Thirteen Days', desc: 'U-2 photos expose Soviet missiles in Castro’s Cuba; Kennedy’s naval quarantine and Arkhipov’s veto avert war, yielding the Hotline and 1963 Test Ban.' },
  { date: '1968', title: 'Prague Spring Crushed & Brezhnev Doctrine Announced', desc: 'Dubček ends censorship ("socialism with a human face"); 500,000 Warsaw Pact troops invade in August and Brezhnev declares Moscow’s right to intervene.' },
  { date: '1968–1972', title: 'Soviet Dissidents, Ostpolitik & Triangular Diplomacy', desc: 'Sakharov and Solzhenitsyn expose KGB repression via samizdat even as Brandt’s Ostpolitik and Nixon’s February 1972 China trip clear diplomatic roadblocks.' },
  { date: '26 May 1972', title: 'Détente Summit & Signing of SALT I in Moscow', desc: 'Economic strain and nuclear parity bring Nixon and Brezhnev together to sign SALT I’s five-year ICBM freeze and the ABM Treaty.' },
];

const ENQUIRY_EDITORIAL = [
  { num: 1, ktCode: 'Part 1.1', ktGroup: 'PART 1: ORIGINS OF THE COLD WAR (1945–1949)', title: 'Ideological Rivalry, Yalta & Potsdam (1945), Occupation Zones & the Atom Bomb', shortTitle: 'Yalta, Potsdam & Atom Bomb', enquiryQuestion: 'Why did the wartime Grand Alliance crack apart between February and August 1945?', versoSubtitle: 'Part I: Capitalism vs Communism & Yalta (Feb 1945)', rectoSubtitle: 'Part II: Germany’s Four Zones, Poland & August 1945 Atomic Shock', rectoAnchor: 'Victory removed the shared Nazi enemy while ideological suspicion, Polish arguments, and Hiroshima’s atomic secret turned allies into nuclear rivals.', densityClass: 'spread-density-medium' },
  { num: 2, ktCode: 'Part 1.2', ktGroup: 'PART 1: ORIGINS OF THE COLD WAR (1945–1949)', title: 'The Iron Curtain, Soviet Expansion in Eastern Europe & Tito’s Yugoslavia', shortTitle: 'Iron Curtain & Tito (1945–48)', enquiryQuestion: 'How did Stalin seal Eastern Europe behind an Iron Curtain—and why did Tito break free?', versoSubtitle: 'Part I: Fulton Iron Curtain Speech & Salami Tactics', rectoSubtitle: 'Part II: Satellite Buffer Zone & Tito’s Independent Yugoslavia (1948)', rectoAnchor: 'Red Army garrisons, secret police, and the 1948 Prague coup locked seven satellites to Moscow—yet Tito’s partisans defied Kremlin discipline.', densityClass: 'spread-density-medium' },
  { num: 3, ktCode: 'Part 1.3', ktGroup: 'PART 1: ORIGINS OF THE COLD WAR (1945–1949)', title: 'Truman Doctrine, Marshall Plan & Cominform', shortTitle: 'Truman Doctrine & Marshall Aid', enquiryQuestion: 'How did American dollars and Soviet counter-blocs lock Europe into two rival camps?', versoSubtitle: 'Part I: Kennan’s Long Telegram & Truman Doctrine', rectoSubtitle: 'Part II: Dollar Imperialism, Cominform (1947) & Comecon (1949)', rectoAnchor: 'Active US containment poured dollars into Western recovery while Stalin sealed Eastern loyalty through Cominform politics and Comecon trade.', densityClass: 'spread-density-medium' },
  { num: 4, ktCode: 'Part 1.4', ktGroup: 'PART 1: ORIGINS OF THE COLD WAR (1945–1949)', title: 'The Berlin Blockade & Airlift (1948–49): Division of Germany & NATO', shortTitle: 'Berlin Airlift & NATO (1948–49)', enquiryQuestion: 'How did the Berlin Airlift defeat Stalin’s blockade—and cement permanent German division?', versoSubtitle: 'Part I: Deutschmark Reform, Soviet Siege & 277,000 Airlift Flights', rectoSubtitle: 'Part II: B-29 Deterrence, FRG/GDR Creation & Formation of NATO (1949)', rectoAnchor: 'Flying food along legal air corridors humiliated Stalin’s blockade and accelerated both two German states (FRG/GDR) and NATO’s military shield.', densityClass: 'spread-density-medium' },
  { num: 5, ktCode: 'Part 2.1', ktGroup: 'PART 2: DEVELOPMENT OF THE COLD WAR (1949–1960)', title: 'Cold War in Asia (I): Mao’s 1949 China Revolution & the Korean War (1950–53)', shortTitle: 'China 1949 & Korean War', enquiryQuestion: 'How did Mao Zedong’s 1949 victory and the Korean War turn East Asia into a hot battlefield?', versoSubtitle: 'Part I: Mao’s 1949 Victory, Sino-Soviet Treaty & Divided Korea', rectoSubtitle: 'Part II: Chinese Yalu Entry, Stalemate & July 1953 Armistice', rectoAnchor: 'China’s 1949 revolution panicked Washington; Korea then tested UN containment in blood before freezing along the 38th Parallel and tripling NSC-68 budgets.', densityClass: 'spread-density-medium' },
  { num: 6, ktCode: 'Part 2.2', ktGroup: 'PART 2: DEVELOPMENT OF THE COLD WAR (1949–1960)', title: 'French Indochina, Dien Bien Phu & Vietnam', shortTitle: 'Dien Bien Phu & Early Vietnam', enquiryQuestion: 'Why did France’s 1954 defeat at Dien Bien Phu draw the United States deeper into Vietnam?', versoSubtitle: 'Part I: Domino Theory, Giáp at Dien Bien Phu & 1954 Geneva Accords', rectoSubtitle: 'Part II: Diem’s Dictatorship, Vietcong Guerrillas & 16,300 US Advisers', rectoAnchor: 'Domino Theory fear pushed Washington into France’s vacant shoes after 1954, binding American credibility to Diem’s failing regime against Vietcong tunnels.', densityClass: 'spread-density-medium' },
  { num: 7, ktCode: 'Part 2.3', ktGroup: 'PART 2: DEVELOPMENT OF THE COLD WAR (1949–1960)', title: 'Military & Technological Rivalry: Arms Race, Warsaw Pact & the Space Race', shortTitle: 'Arms Race, Warsaw Pact & Space', enquiryQuestion: 'How did rival alliances, ICBMs, and the Space Race transform Cold War fear between 1949 and 1969?', versoSubtitle: 'Part I: Nuclear Arms Race, H-Bombs & 1955 Warsaw Pact', rectoSubtitle: 'Part II: Sputnik (1957), Yuri Gagarin (1961) & Apollo Moon Triumph (1969)', rectoAnchor: 'ICBMs and Polaris subs locked both superpowers into MAD deterrence underground while Sputnik, Gagarin, and Apollo fought for prestige in orbit.', densityClass: 'spread-density-medium' },
  { num: 8, ktCode: 'Part 2.4', ktGroup: 'PART 2: DEVELOPMENT OF THE COLD WAR (1949–1960)', title: 'Khrushchev’s ‘Thaw’, the Hungarian Uprising (1956) & the U-2 Crisis (1960)', shortTitle: 'Thaw, Hungary 56 & U-2 Crisis', enquiryQuestion: 'Why did Khrushchev’s ‘Thaw’ end in Budapest bloodshed in 1956 and wreckage in Moscow in 1960?', versoSubtitle: 'Part I: Secret Speech, Peaceful Coexistence & Budapest’s October Revolt', rectoSubtitle: 'Part II: Soviet Tanks (Nov 1956), Gary Powers’ U-2 & Paris Collapse', rectoAnchor: 'Hungarian departure from the Warsaw Pact exposed the steel edge of Khrushchev’s Thaw before Gary Powers’ downed spy plane wrecked Paris talks.', densityClass: 'spread-density-medium' },
  { num: 9, ktCode: 'Part 3.1', ktGroup: 'PART 3: TRANSFORMATION (1961–1972)', title: 'The Berlin Crisis & Construction of the Berlin Wall (1961)', shortTitle: 'Berlin Wall & Checkpoint Charlie', enquiryQuestion: 'Why did the Berlin Wall go up in August 1961, and how did it transform East–West relations?', versoSubtitle: 'Part I: 2.7m Refugee Brain Drain, Vienna Ultimatum & 13 Aug Wire', rectoSubtitle: 'Part II: Kennedy’s Relief, Checkpoint Charlie Tanks & 1963 Speech', rectoAnchor: 'Plugging East Germany’s refugee bleed inside East Berlin avoided European war—yet created a lasting propaganda defeat captured in Kennedy’s 1963 visit.', densityClass: 'spread-density-medium' },
  { num: 10, ktCode: 'Part 3.2', ktGroup: 'PART 3: TRANSFORMATION (1961–1972)', title: 'Tensions Over Cuba: Castro’s Revolution, Bay of Pigs & Cuban Missile Crisis', shortTitle: 'Cuba & Missile Crisis (1962)', enquiryQuestion: 'How close did the October 1962 Cuban Missile Crisis push the world to nuclear war?', versoSubtitle: 'Part I: Castro (1959), Bay of Pigs Fiasco & U-2 Missile Discovery', rectoSubtitle: 'Part II: Naval Quarantine, Arkhipov’s Veto, Hotline & Test Ban Treaty', rectoAnchor: 'Staring directly into nuclear war across thirteen tense days persuaded Washington and Moscow to create the Hotline and sign the 1963 Test Ban Treaty.', densityClass: 'spread-density-medium' },
  { num: 11, ktCode: 'Part 3.3', ktGroup: 'PART 3: TRANSFORMATION (1961–1972)', title: 'The Prague Spring & Brezhnev Doctrine (1968)', shortTitle: 'Prague Spring & Brezhnev Doctrine', enquiryQuestion: 'Why did Brezhnev crush Dubček’s Prague Spring in August 1968 despite Warsaw Pact loyalty?', versoSubtitle: 'Part I: ‘Socialism with a Human Face’, Free Press & 500,000 Troops', rectoSubtitle: 'Part II: November 1968 Brezhnev Doctrine, Normalisation & Mao Split', rectoAnchor: 'Free press in Prague terrified neighbouring regimes, driving Moscow to enforce one-party monopoly via the Brezhnev Doctrine at the cost of splitting world communism.', densityClass: 'spread-density-medium' },
  { num: 12, ktCode: 'Part 3.4', ktGroup: 'PART 3: TRANSFORMATION (1961–1972)', title: 'Sources of Tension, Soviet Human Rights & Détente / SALT I (1968–1972)', shortTitle: 'Dissidents, Détente & SALT I', enquiryQuestion: 'Why did Cold War superpowers shift from human-rights friction towards Détente and SALT I by May 1972?', versoSubtitle: 'Part I: Proxy Tension, Dissidents (Sakharov & Solzhenitsyn) & Costs', rectoSubtitle: 'Part II: Nixon’s China Trip, Brandt’s Ostpolitik & SALT I (May 1972)', rectoAnchor: 'Dissidents still exposed KGB repression at home, yet Vietnam exhaustion, Soviet grain needs, China diplomacy, and nuclear parity forged SALT I in May 1972.', densityClass: 'spread-density-medium' },
];

function buildQuizQuestionsFromUnit(unitData) {
  const out = {};
  for (let c = 0; c < 6; c++) {
    const lA = unitData.lessons[c * 2];
    const lB = unitData.lessons[c * 2 + 1];
    const pick5 = (l) => (l.quiz || []).slice(0, 5).map((q) => String(q.question || q.q || '').trim());
    out['card' + (c + 1)] = [...pick5(lA), ...pick5(lB)];
  }
  return out;
}

function generateInsideFrontCover(unitData) {
  const specData = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', 'aqa_8145_cold_war.json'), 'utf8'),
  );
  const ktTitles = [
    'The origins of the Cold War, 1945–1949',
    'The development of the Cold War, 1949–1960',
    'Transformation of the Cold War, 1961–1972',
  ];
  let html = '';
  for (let ktIdx = 0; ktIdx < 3; ktIdx++) {
    const ktNum = ktIdx + 1;
    const ktLessons = unitData.lessons.slice(ktIdx * 4, ktIdx * 4 + 4);
    const topics = (specData.sections[ktIdx] && specData.sections[ktIdx].topics) || [];
    const rowsHtml = ktLessons
      .map((l, idx) => {
        const globalIdx = ktIdx * 4 + idx;
        const ed = ENQUIRY_EDITORIAL[globalIdx];
        const startP = globalIdx * 2 + 4;
        const pages = 'Spread ' + (globalIdx + 1) + ' &bull; pp. ' + startP + '–' + (startP + 1);
        const topObj = topics[idx];
        const specPoint = topObj ? topObj.points.join(' • ') : l.specification_anchor;
        return `
        <div class="inside-spec-row">
          <div class="isr-header">
            <div class="isr-left">
              <span class="isr-code">${ed.ktCode}</span>
              <span class="isr-question">${esc(ed.title)}</span>
            </div>
            <span class="isr-pages">${pages}</span>
          </div>
          <p class="isr-blurb">${esc(specPoint)}</p>
        </div>`;
      })
      .join('');
    html += `
      <div class="inside-kt-group">
        <div class="inside-kt-header">
          <span class="ikt-badge">PART ${ktNum}</span>
          <span class="ikt-title">${ktTitles[ktIdx].toUpperCase()}</span>
        </div>
        <div class="inside-kt-rows">${rowsHtml}</div>
      </div>`;
  }
  return html;
}

function extractTemplateParts() {
  const awSrc = fs.readFileSync(path.join(__dirname, 'render_american_west_28page_master_textbook.cjs'), 'utf8');
  const styleMatch = awSrc.match(/<style>[\s\S]*?<\/style>/);
  const scriptMatch = awSrc.match(/<script>[\s\S]*?<\/script>/);
  if (!styleMatch || !scriptMatch) throw new Error('Could not extract CSS/JS from 28p master textbook template');
  const themedStyle = styleMatch[0].replace(
    '</style>',
    `
    :root { --accent-primary: #1e3a5f; --accent-dark: #0f172a; --accent-gold: #b45309; }
    .front-cover { background: linear-gradient(160deg, #0f172a 0%, #1e293b 55%, #1e3a5f 100%) !important; }
    .cover-spec-pill { background: #b45309 !important; color: #fff !important; }
    .inside-kt-header, .spine-header-strip, .quiz-top-masthead { border-color: #1e3a5f !important; }
    .ikt-badge, .isr-code, .block-ref, .eq-badge, .anchor-badge { background: #1e3a5f !important; color: #ffffff !important; border-radius: 3px; }
    .isr-code { padding: 1.5px 6px !important; font-weight: 800 !important; flex-shrink: 0; }
    .ikt-badge { padding: 2px 7px !important; font-weight: 800 !important; flex-shrink: 0; }
    .isr-header { gap: 8px !important; }
    .isr-left { min-width: 0 !important; flex: 1 !important; }
    .isr-pages { white-space: nowrap !important; flex-shrink: 0 !important; }
    .cover-synopsis-badge, .cover-synopsis-tag { white-space: nowrap !important; }
    .block-header, .block-header *, .sec-head, .sec-head *, .block-title { text-align: left !important; }
    .masthead-title, .masthead-badge, .cover-spec-pill, .cover-hero-caption, .cover-synopsis-badge, .cover-synopsis-tag { font-size: 7.6pt !important; }
    .cover-hero-caption { padding: 2.5px 7px !important; line-height: 1.2 !important; }
    .cover-synopsis-body p { font-size: 9.0pt !important; line-height: 1.32 !important; }
    .qtm-title-group p, .qtm-badge, .quiz-instructions-banner, .quiz-card-title, .quiz-card-range, .quiz-q-item { font-size: 7.5pt !important; }
    .quiz-instructions-banner { padding: 1.5mm 3mm !important; line-height: 1.24 !important; margin-bottom: 1.6mm !important; }
    .quiz-grid { gap: 2.2mm 10px !important; }
    .quiz-card { padding: 1.8mm 2.8mm !important; }
    .quiz-card-head { margin-bottom: 1mm !important; padding-bottom: 0.6mm !important; gap: 6px !important; }
    .quiz-q-item { line-height: 1.14 !important; }
    .quiz-card-title { white-space: nowrap !important; }
    .quiz-card-range { white-space: nowrap !important; flex-shrink: 0 !important; }
    .page-running-header { gap: 10px !important; }
    .page-running-header span { white-space: nowrap !important; }
    .enquiry-question-box { position: relative; overflow: visible !important; padding: 5px 8px !important; height: auto !important; min-height: 0 !important; }
    .enquiry-title-banner { height: auto !important; margin-bottom: 6px !important; }
    .eq-text { font-family: 'Lora', Georgia, serif !important; line-height: 1.32 !important; }
    </style>`,
  );
  const tunedScript = scriptMatch[0]
    .replace(/let fs = 6\.5;\r?\n\s*let pad = 3\.5;\r?\n\s*let gap = 4\.0;/, 'let fs = 7.7;\n      let pad = 2.6;\n      let gap = 3.5;')
    .replace('qs.forEach(q => { q.style.fontSize = (f - 0.65).toFixed(2) + \'pt\'; });', 'qs.forEach(q => { q.style.fontSize = Math.max(7.5, f - 0.2).toFixed(2) + \'pt\'; });')
    .replace('&& fs > 5.0)', '&& fs > 7.5)')
    .replace(/let fs = 8\.8;\r?\n\s*while \(page\.scrollHeight > page\.clientHeight && fs > 6\.0\)/, 'let fs = 9.0;\n      while (page.scrollHeight > page.clientHeight && fs > 8.95)');
  return { styleBlock: themedStyle, scriptBlock: tunedScript };
}

function buildAqaColdWarTextbookHtml() {
  const unitData = loadUnitData();
  const { styleBlock, scriptBlock } = extractTemplateParts();
  const coverImgData = getBase64Image('/images/aqa_cold_war/unit_cover_cold_war_potsdam_1945.jpg');
  const insideCoverHtml = generateInsideFrontCover(unitData);
  const QUIZ_QUESTIONS = buildQuizQuestionsFromUnit(unitData);

  const coverTocHtml = ENQUIRY_EDITORIAL.map((ed, idx) => {
    const pStart = idx * 2 + 4;
    return `
      <div class="aw-cov-enq-card" style="background: rgba(255,255,255,0.97); color: #0f172a; border-radius: 4px; border-left: 3.5px solid #b45309; padding: 6px 8px; display: flex; flex-direction: column; justify-content: center;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 6px;">
          <span class="aw-cov-enq-title" style="font-family: var(--font-sans); font-size: 7.6pt; font-weight: 800; color: #0f172a;">${ed.ktCode}: ${esc(ed.shortTitle)}</span>
          <span style="font-family: var(--font-sans); font-size: 7.5pt; font-weight: 800; color: #1e3a5f; white-space: nowrap;">pp. ${pStart}–${pStart + 1}</span>
        </div>
        <div class="aw-cov-enq-q" style="font-family: var(--font-body); font-style: italic; font-size: 7.5pt; color: #334155; line-height: 1.18; margin-top: 1.5px;">${esc(ed.enquiryQuestion)}</div>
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
  ENQUIRY_EDITORIAL.forEach((config, idx) => {
    const lesson = unitData.lessons[idx];
    const num = config.num;
    const versoPage = num * 2 + 2;
    const rectoPage = versoPage + 1;
    const spStages = (lesson.causal_domino_spine && lesson.causal_domino_spine.stages) || [];
    const wbStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
    const rawBlocks = (lesson.narrative_blocks || []).filter((b) => b.text && b.text.trim());
    const parsedBlocks = rawBlocks.map((b, bIdx) => {
      const date = b.period || (spStages[bIdx] && spStages[bIdx].date) || '';
      let rawTitle = String((spStages[bIdx] && spStages[bIdx].title) || b.heading || b.theme_heading || b.title || 'Section')
        .replace(/^\d+\.\s*/, '')
        .trim();
      if (date && rawTitle.toLowerCase().startsWith(date.toLowerCase() + ':')) {
        rawTitle = rawTitle.slice(date.length + 1).trim();
      }
      const rawQ = (wbStages[bIdx] && wbStages[bIdx].question) || (spStages[bIdx] && spStages[bIdx].question) || b.question || '';
      const question = String(rawQ).replace(/<[^>]+>/g, ' ').replace(/^["'“\s]+|["'”\s]+$/g, '').trim();
      return {
        stageBadge: `Stage ${bIdx + 1}`,
        date,
        title: rawTitle,
        paras: extractParagraphs(b.text),
        question,
      };
    });

    const renderBlock = (b) => `
      <section class="narrative-block">
        <div class="block-header">
          <span class="block-ref">${b.stageBadge}</span>
          ${b.date ? '<span class="block-date">' + esc(b.date) + '</span>' : ''}
          <h2 class="block-title">${esc(b.title)}</h2>
        </div>
        ${b.paras.map((p) => '<p class="prose-p">' + formatMarkdown(p) + '</p>').join('')}
        ${b.question ? '<div class="spread-stage-q spread-stage-q-bottom"><span class="sq-kicker">Check</span><span class="sq-text">' + esc(b.question) + '</span></div>' : ''}
      </section>`;

    spreadsHtml += `
    <div class="a4-page verso textbook-page ${config.densityClass}" data-page="${versoPage}" id="page-${versoPage}">
      <header class="page-running-header">
        <span class="rh-left">CONFLICT &amp; TENSION BETWEEN EAST AND WEST, 1945&ndash;1972 &bull; ${config.ktGroup}</span>
        <span class="rh-right">${config.ktCode} &bull; PART I</span>
      </header>
      <div class="enquiry-title-banner">
        <div class="enquiry-meta-row">
          <span class="enquiry-badge">${config.ktCode} &bull; ENQUIRY ${String(num).padStart(2, '0')} &bull; AQA 8145/1B/C</span>
          <span class="enquiry-subtitle-tag">${esc(config.versoSubtitle)}</span>
        </div>
        <h1 class="enquiry-main-title">${esc(config.title)}</h1>
        <div class="enquiry-question-box">
          <span class="eq-badge">KEY ENQUIRY QUESTION</span>
          <span class="eq-text">${esc(config.enquiryQuestion)}</span>
        </div>
      </div>
      <div class="prose-body"><div class="prose-columns">${parsedBlocks.slice(0, 2).map(renderBlock).join('')}</div></div>
      <footer class="page-running-footer">
        <span>HistoryStep &bull; East &amp; West Cold War, 1945&ndash;1972 (AQA 8145/1B/C) &bull; Enquiry ${String(num).padStart(2, '0')} Part I</span>
        <span class="page-num">Page ${versoPage} / 28</span>
      </footer>
    </div>

    <div class="a4-page recto textbook-page ${config.densityClass}" data-page="${rectoPage}" id="page-${rectoPage}">
      <header class="page-running-header">
        <span class="rh-left">CONFLICT &amp; TENSION BETWEEN EAST AND WEST, 1945&ndash;1972</span>
        <span class="rh-right">${config.ktCode} &bull; PART II</span>
      </header>
      <div class="recto-header-banner">
        <div class="recto-meta-row">
          <span class="recto-part-tag">${config.ktCode} PART II: CONTINUED (STAGES 3&ndash;5)</span>
          <span class="recto-subhead">${esc(config.rectoSubtitle)}</span>
        </div>
        <div class="recto-anchor-box">
          <span class="anchor-badge">KEY IDEA</span>
          <span class="anchor-text">${esc(config.rectoAnchor)}</span>
        </div>
      </div>
      <div class="prose-body"><div class="prose-columns">${parsedBlocks.slice(2, 5).map(renderBlock).join('')}</div></div>
      <footer class="page-running-footer">
        <span>HistoryStep &bull; East &amp; West Cold War, 1945&ndash;1972 (AQA 8145/1B/C) &bull; Enquiry ${String(num).padStart(2, '0')} Part II</span>
        <span class="page-num">Page ${rectoPage} / 28</span>
      </footer>
    </div>`;
  });

  const quizCardsConfig = [
    { num: 1, range: 'pp. 4–7 • Enq 01–02', title: 'YALTA, POTSDAM & IRON CURTAIN', qKey: 'card1' },
    { num: 2, range: 'pp. 8–11 • Enq 03–04', title: 'CONTAINMENT, AIRLIFT & NATO', qKey: 'card2' },
    { num: 3, range: 'pp. 12–15 • Enq 05–06', title: 'CHINA 1949, KOREA & VIETNAM', qKey: 'card3' },
    { num: 4, range: 'pp. 16–19 • Enq 07–08', title: 'ARMS, SPACE, HUNGARY & U-2', qKey: 'card4' },
    { num: 5, range: 'pp. 20–23 • Enq 09–10', title: 'BERLIN WALL & CUBAN CRISIS', qKey: 'card5' },
    { num: 6, range: 'pp. 24–27 • Enq 11–12', title: 'PRAGUE, DISSIDENTS & SALT I', qKey: 'card6' },
  ];

  const quizCardsHtml = quizCardsConfig
    .map((c) => {
      const baseNum = (c.num - 1) * 10;
      const qList = (QUIZ_QUESTIONS[c.qKey] || [])
        .map((q, qIdx) => `<li class="quiz-q-item"><span class="q-num">${baseNum + qIdx + 1}.</span><span class="q-text">${esc(q)}</span></li>`)
        .join('');
      return `<div class="quiz-card"><div class="quiz-card-head"><span class="quiz-card-title">${c.title}</span><span class="quiz-card-range">${c.range}</span></div><ol class="quiz-card-list">${qList}</ol></div>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Conflict and Tension Between East and West, 1945–1972 &bull; 28-Page Master Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  ${styleBlock}
</head>
<body>
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead" data-department-name="The History Department">
      <span class="masthead-title"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</span>
      <span class="masthead-badge">KEY STAGE 4 &bull; AQA GCSE PAPER 1B (8145/1B/C)</span>
    </header>
    <div class="cover-title-group">
      <span class="cover-spec-pill">1945 – 1972 &bull; AQA GCSE (9–1) History Paper 1 Section B (8145/1B/C)</span>
      <h1>East and West Cold War</h1>
      <p>Conflict and Tension, 1945–1972 &bull; Origins &bull; Korea, Vietnam &amp; Space Race &bull; Berlin, Cuba, Prague &amp; SALT I</p>
    </div>
    <div style="display: grid; grid-template-columns: 82mm 1fr; gap: 10px; align-items: stretch; margin-bottom: 3.5mm;">
      <div class="cover-hero-artwork-frame" style="margin-bottom: 0; display: flex; flex-direction: column;">
        <div class="cover-hero-img-box" style="height: 58mm; background: #0f172a; overflow: hidden;">
          <img src="${coverImgData}" alt="Clement Attlee, Harry S. Truman, and Joseph Stalin seated on Cecilienhof Palace terrace at the Potsdam Conference, August 1945" style="object-fit: cover; object-position: center 22%; width: 100%; height: 100%;">
        </div>
        <div class="cover-hero-caption" style="flex: 1; display: flex; align-items: center;">
          Plate I: Attlee, Truman, and Stalin at Cecilienhof Palace during the Potsdam Conference (August 1945, NARA / Public Domain) — as wartime unity gave way to atomic mistrust.
        </div>
      </div>
      <div class="cover-synopsis-card" style="margin-bottom: 0; justify-content: center;">
        <div class="cover-synopsis-header">
          <span class="cover-synopsis-badge">OVERVIEW &bull; 1945–1972</span>
          <span class="cover-synopsis-tag">SUPERPOWER RIVALRY &amp; DÉTENTE</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>
            From the shattered ruins of Potsdam and Hiroshima in 1945 to the Moscow SALT I summit in May 1972, rival capitalist democracies and Soviet communism reshaped global politics without fighting direct nuclear war.
          </p>
          <p>
            Across twelve pure narrative enquiries, trace how Yalta, the Iron Curtain, Marshall Aid, and the Berlin Airlift hardened Europe into NATO and the Warsaw Pact, how China, Korea, Vietnam, and the Space Race globalised tension, and how Berlin, Cuba, Prague, and Soviet dissidents pushed leaders towards Détente.
          </p>
        </div>
      </div>
    </div>
    <div id="cover-enquiries-grid" style="display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; gap: 6px 8px; flex: 1; min-height: 0; align-content: stretch; margin-bottom: 2.5mm;">
      ${coverTocHtml}
    </div>
    <footer class="cover-footer-meta">
      <span>Page 1 &bull; Master Cover</span>
      <span>HistoryStep &bull; Independent Publication (Not Endorsed by AQA)</span>
      <span>Course Specification Directory &bull; Inside Front Cover (p. 2)</span>
    </footer>
  </div>

  <div class="a4-page inside-cover-page" id="page-2" data-page="2">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP</span>
      <span class="header-center">AQA GCSE (9–1) HISTORY &bull; PAPER 1B (8145/1B/C)</span>
      <span class="header-right">SPEC DIRECTORY &bull; PAGE 2</span>
    </header>
    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 12 Canonical Enquiries (Parts 1–3) &bull; AQA 8145/1B/C</p>
      </div>
      <span class="ichs-badge">AQA Specification Word-Lock</span>
    </div>
    <div class="inside-cover-content">${insideCoverHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; East &amp; West Cold War, 1945&ndash;1972 (AQA 8145/1B/C) &bull; Course Specification Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP</span>
      <span class="header-center">AQA GCSE (9–1) HISTORY &bull; PAPER 1B (8145/1B/C)</span>
      <span class="header-right">MILESTONE SPINE &bull; PAGE 3</span>
    </header>
    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>16 Defining Turning Points &amp; Causal Dominoes (1945–1972) &bull; Advance Organiser</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>
    <div class="spine-container">${milestoneItemsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; East &amp; West Cold War, 1945&ndash;1972 (AQA 8145/1B/C) &bull; Master Chronological Milestone Spine</span>
      <span class="page-num">Page 3 / 28</span>
    </footer>
  </div>

  ${spreadsHtml}

  <div class="a4-page quiz-page" id="page-28" data-page="28">
    <header class="quiz-top-masthead">
      <div class="qtm-title-group">
        <h2>MASTER KNOWLEDGE RETRIEVAL QUIZ</h2>
        <p>60 Essential Recall Questions &bull; Conflict and Tension Between East and West, 1945–1972</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>
    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work systematically with a study partner or complete solo in your revision notebook. Each topic card targets 10 core specification facts, individuals, and turning points explained across the 12 narrative spreads. <em>(Zero answers printed.)</em>
    </div>
    <div class="quiz-grid">${quizCardsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; East &amp; West Cold War, 1945&ndash;1972 (AQA 8145/1B/C) &bull; Master Knowledge Retrieval Quiz</span>
      <span class="page-num">Page 28 / 28</span>
    </footer>
  </div>
  ${scriptBlock}
</body>
</html>`;
}

function registerKtBookletsInMemory(unitData) {
  const ktConfigs = [
    {
      key: 'aqa_cold_war_KT1',
      editionId: 'KT1',
      lessonIndices: [0, 1, 2, 3],
      period: '1945–1949',
      accent: '#1d4ed8', accentDark: '#1e3a8a', accentSoft: '#dbeafe', accentTint: '#eff6ff', secondary: '#b45309',
      coverTitle: 'Origins of the Cold War',
      coverSubtitle: 'Yalta & Potsdam, Hiroshima, Iron Curtain, Tito, Containment & the Berlin Airlift',
      heroImage: '/images/aqa_cold_war/l04_banner_berlin_airlift_tempelhof_1948.jpg',
      heroCaption: 'West Berlin children watching a US Air Force C-54 cargo aircraft fly into Tempelhof Airport during the 1948–1949 Berlin Airlift (USAF / Public Domain).',
      synopsis: 'Examine why the wartime Grand Alliance cracked apart across Yalta, Potsdam, and Hiroshima; trace Stalin’s Eastern European takeover and Tito’s 1948 split; compare the Truman Doctrine and Marshall Plan against Cominform and Comecon; and follow the 1948–49 Berlin Airlift to divided Germany and NATO.',
      milestones: [
        MILESTONE_SPINE[0],
        MILESTONE_SPINE[1],
        MILESTONE_SPINE[2],
        MILESTONE_SPINE[3],
        MILESTONE_SPINE[4],
        { date: '5 Mar 1946', title: 'Churchill Delivers Iron Curtain Speech in Fulton', desc: 'With President Truman seated beside him, Churchill warns that Soviet police regimes have sealed Eastern Europe from Stettin to Trieste.' },
        { date: 'Feb 1948', title: 'Communist Prague Coup Ends Last Eastern Democracy', desc: 'Klement Gottwald’s armed militias seize ministries in Prague, persuading Congress to pass $13.3bn Marshall Aid within weeks.' },
        { date: 'May & Oct 49', title: 'Creation of FRG (West) & GDR (East Germany)', desc: 'Following the Airlift triumph and April 1949 NATO treaty, Germany splits permanently into two rival Cold War states.' },
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [0, 1, 2, 3, 4, 5],
    },
    {
      key: 'aqa_cold_war_KT2',
      editionId: 'KT2',
      lessonIndices: [4, 5, 6, 7],
      period: '1949–1960',
      accent: '#047857', accentDark: '#064e3b', accentSoft: '#d1fae5', accentTint: '#ecfdf5', secondary: '#b45309',
      coverTitle: 'Development of the Cold War',
      coverSubtitle: 'China 1949, Korean War, Vietnam, Warsaw Pact, Space Race, Hungary 1956 & U-2 Crisis',
      heroImage: '/images/aqa_cold_war/l07_banner_apollo_11_launch_1969.jpg',
      heroCaption: 'NASA’s Saturn V launching Apollo 11 in July 1969 (NASA / Public Domain) — crowning technological rivalry begun with Sputnik in 1957.',
      synopsis: 'Trace the globalisation of the Cold War into Asia through Mao Zedong’s 1949 victory, the Korean War (1950–53), Dien Bien Phu, and rising US involvement in Vietnam; analyse the Arms Race, Warsaw Pact, and Space Race; and weigh Khrushchev’s ‘Thaw’ against Budapest (1956) and Gary Powers’ U-2 Crisis (1960).',
      milestones: [
        MILESTONE_SPINE[5],
        MILESTONE_SPINE[6],
        MILESTONE_SPINE[7],
        MILESTONE_SPINE[8],
        MILESTONE_SPINE[9],
        MILESTONE_SPINE[10],
        { date: '15 Sep 1950', title: 'General MacArthur’s UN Amphibious Landings at Inchon', desc: 'Bypassing the USSR’s Security Council boycott, UN forces retake Seoul before marching toward China’s Yalu River frontier.' },
        { date: '12 Apr 1961', title: 'Yuri Gagarin Orbits Earth Ahead of Apollo Moon Pledge', desc: 'Extending Moscow’s Sputnik lead, Gagarin’s spaceflight pushes Kennedy to commit NASA to the $25bn Apollo programme.' },
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [6, 7, 8, 9, 10, 11],
    },
    {
      key: 'aqa_cold_war_KT3',
      editionId: 'KT3',
      lessonIndices: [8, 9, 10, 11],
      period: '1961–1972',
      accent: '#991b1b', accentDark: '#7f1d1d', accentSoft: '#fee2e2', accentTint: '#fef2f2', secondary: '#1e3a5f',
      coverTitle: 'Transformation of the Cold War',
      coverSubtitle: 'Berlin Wall (1961), Cuban Missile Crisis (1962), Prague Spring (1968) & Détente / SALT I',
      heroImage: '/images/aqa_cold_war/l12_banner_nixon_brezhnev_salt1_1972.jpg',
      heroCaption: 'US President Richard Nixon and Soviet leader Leonid Brezhnev signing the SALT I agreements in Moscow on 26 May 1972 (White House / Public Domain).',
      synopsis: 'Follow the Cold War from the 1961 Berlin Wall and Checkpoint Charlie tank standoff through thirteen terrifying days over Cuba (1962) to the 1968 Prague Spring and Brezhnev Doctrine; then explore Soviet dissidents, Ostpolitik, Nixon’s Beijing visit, and the May 1972 SALT I summit.',
      milestones: [
        MILESTONE_SPINE[11],
        MILESTONE_SPINE[12],
        MILESTONE_SPINE[13],
        MILESTONE_SPINE[14],
        MILESTONE_SPINE[15],
        { date: '17 Apr 1961', title: 'Failed CIA-Backed Bay of Pigs Landing in Cuba', desc: '1,400 Cuban exiles surrender in three days, humiliating Kennedy and pushing Castro to request Soviet nuclear protection.' },
        { date: '1963', title: 'Moscow–Washington Hotline & Limited Test Ban Treaty', desc: 'Shaken by Cuba’s narrow escape and slow telegrams, superpowers open instant communications and ban atmospheric nuclear tests.' },
        { date: 'Feb 1972', title: 'Nixon Visits Mao in Beijing Ahead of Moscow Summit', desc: 'Playing triangular diplomacy after 1969 Sino-Soviet border clashes encourages Brezhnev to clinch SALT I in May 1972.' },
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [12, 13, 14, 15, 16, 17],
    },
  ];

  for (const kc of ktConfigs) {
    const terms = kc.lessonIndices.flatMap((li) => unitData.lessons[li].vocab.slice(0, 2)).map((v) => ({
      term: v.term,
      def: v.definition,
    }));
    const figures = kc.figIdx.map((fi) => {
      const f = unitData.key_individuals[fi];
      const shortRole = String(f.role || '').slice(0, 26).trim();
      return { name: f.name, role: shortRole, detail: f.significance };
    });

    TEXTBOOK_UNIT_REGISTRY[kc.key] = {
      key: kc.key,
      unitId: 'aqa_cold_war',
      editionId: kc.editionId,
      template: '12p_4spreads',
      lessonIndices: kc.lessonIndices,
      htmlNames: [`textbook_${kc.editionId}_PUBLISHER.html`, `textbook_${kc.editionId}.html`],
      pdfName: `aqa_cold_war_textbook_${kc.editionId}.pdf`,
      seriesKicker: `AQA GCSE (9–1) HISTORY · PAPER 1B (8145/1B/C) · PART ${kc.editionId.slice(2)}`,
      unitKicker: `EAST & WEST COLD WAR, 1945–1972 · ${kc.editionId} (${kc.period})`,
      coverTitle: kc.coverTitle,
      coverSubtitle: kc.coverSubtitle,
      period: kc.period,
      accent: kc.accent,
      accentDark: kc.accentDark,
      accentSoft: kc.accentSoft,
      accentTint: kc.accentTint,
      secondary: kc.secondary,
      heroImage: kc.heroImage,
      heroLayout: 'wide',
      heroFit: 'contain',
      heroBg: '#0f172a',
      heroCaption: kc.heroCaption,
      synopsis: kc.synopsis,
      driveTargets: [],
      desktopSandboxName: null,
      milestonesHeading: `Eight Defining Turning Points of Part ${kc.editionId.slice(2)} (${kc.period})`,
      milestonesSub: kc.coverSubtitle,
      milestones: kc.milestones,
      referencePage: {
        kicker: `SPECIFICATION DOSSIER · KEY INDIVIDUALS & CORE TERMINOLOGY (${kc.editionId})`,
        heading: `Key Historical Figures & Core Concepts (${kc.period})`,
        figures,
        terms,
      },
    };
  }
}

async function main() {
  console.log('======================================================================');
  console.log('🏛️ COMPILING 28-PAGE MASTER TEXTBOOK + 3x 12p PART TEXTBOOKS (AQA 8145/1B/C)');
  console.log('======================================================================\n');

  const unitData = loadUnitData();
  const htmlContent = buildAqaColdWarTextbookHtml();
  const htmlOutputDir = path.join(ROOT_DIR, 'public', 'units', 'aqa_cold_war');
  const rootHtmlOutputDir = path.join(ROOT_DIR, 'units', 'aqa_cold_war');
  const pdfOutputDir = path.join(ROOT_DIR, 'public', 'pdfs');

  fs.mkdirSync(htmlOutputDir, { recursive: true });
  fs.mkdirSync(rootHtmlOutputDir, { recursive: true });
  fs.mkdirSync(pdfOutputDir, { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });

  const htmlPath = path.join(htmlOutputDir, 'textbook_UNIFIED.html');
  const rootHtmlPath = path.join(rootHtmlOutputDir, 'textbook_UNIFIED.html');
  fs.writeFileSync(htmlPath, htmlContent, 'utf8');
  fs.writeFileSync(rootHtmlPath, htmlContent, 'utf8');
  fs.writeFileSync(path.join(htmlOutputDir, 'textbook.html'), htmlContent, 'utf8');
  fs.writeFileSync(path.join(rootHtmlOutputDir, 'textbook.html'), htmlContent, 'utf8');

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files', '--font-render-hinting=none'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 1697, deviceScaleFactor: 2 });
    await page.goto('file://' + htmlPath.replace(/\\/g, '/'), { waitUntil: ['load', 'networkidle0'] });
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
    fs.writeFileSync(htmlPath, calibratedHtml, 'utf8');
    fs.writeFileSync(rootHtmlPath, calibratedHtml, 'utf8');
    fs.writeFileSync(path.join(htmlOutputDir, 'textbook.html'), calibratedHtml, 'utf8');
    fs.writeFileSync(path.join(rootHtmlOutputDir, 'textbook.html'), calibratedHtml, 'utf8');

    const auditResults = await auditPageBudget(page, {
      maxPages: 28,
      exactPageCount: 28,
      footerVoidWarningThresholdPx: 45,
      pageSelector: '.a4-page',
    });
    printSpaceAuditReport(auditResults, 'aqa_cold_war/textbook_UNIFIED.html');
    if (auditResults.hasErrors) {
      throw new Error('AQA Cold War 28-page Master Textbook reprographic audit failed');
    }

    for (const pNum of [1, 2, 3, 4, 28]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `aqa_cold_war_tb_p${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }

    const pdfPath = path.join(pdfOutputDir, 'aqa_cold_war_textbook.pdf');
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    await page.close();

    const parsed = await pdfParse(fs.readFileSync(pdfPath));
    if (parsed.numpages !== 28) {
      throw new Error('Skia page count mismatch on 28p Master Textbook: expected 28, got ' + parsed.numpages);
    }
    const mb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
    console.log(`✅ Compiled & Verified 28-Page Master Textbook (${parsed.numpages}/28p, ${mb} MB) -> ${pdfPath}`);

    if (!process.argv.includes('--master-only')) {
      registerKtBookletsInMemory(unitData);
      for (const ktKey of ['aqa_cold_war_KT1', 'aqa_cold_war_KT2', 'aqa_cold_war_KT3']) {
        await compileUnit(ktKey, browser);
        const qaDir = path.join(__dirname, 'qa_screenshots', ktKey);
        if (fs.existsSync(qaDir)) fs.rmSync(qaDir, { recursive: true, force: true });
      }
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { buildAqaColdWarTextbookHtml, main };
