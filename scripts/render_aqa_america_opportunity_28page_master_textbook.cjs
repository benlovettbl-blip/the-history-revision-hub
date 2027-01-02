/**
 * scripts/render_aqa_america_opportunity_28page_master_textbook.cjs
 *
 * Compiles BOTH:
 *  1. Unified 28-Page Master Classroom Textbook -> `public/pdfs/aqa_america_opportunity_textbook.pdf`
 *     (Page 1 Cover, Page 2 Spec Directory, Page 3 Zero-Maps 16-Milestone Spine,
 *      Pages 4–27 12 Pure Narrative Spreads, Page 28 60-Q Retrieval Quiz)
 *  2. 3 x 12-Page Slim Part/Key Topic Textbooks -> `public/pdfs/aqa_america_opportunity_textbook_KT1..KT3.pdf`
 *     via `compile_master_textbook.cjs` (`12p_4spreads`, in-memory registry only — ZERO shared file edits)
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { auditPageBudget, printSpaceAuditReport } = require('./audit_page_budget.cjs');
const { TEXTBOOK_UNIT_REGISTRY } = require('./components/master_textbook_registry.cjs');
const { compileUnit } = require('./compile_master_textbook.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\9f9b443e-e31a-4404-a38d-f14cbd0eea81\\scratch\\print_previews';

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

function loadUnitData() {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'aqa_america_opportunity.json'), 'utf8'));
}

const MILESTONE_SPINE = [
  { date: '1920–1929', title: 'Ford Assembly Line, Hire Purchase & Left-Behind Farmers', desc: 'Ford’s Model T assembly line, electricity, and credit fuel consumer sales while tariffs and overproduction trap Midwest wheat farmers and coal miners.' },
  { date: '1920–1929', title: 'Jazz Age, Cinema Talkies & Divided Lives for American Women', desc: 'Radio, Bessie Smith’s blues, The Jazz Singer (1927), and the 19th Amendment thrill cities while rural women and minority workers see slower change.' },
  { date: '1920–1933', title: '18th Amendment Prohibition, Speakeasies & Al Capone’s Outfit', desc: 'Dry agents fail to police speakeasies and bootleggers; Al Capone dominates Chicago crime until the 1933 21st Amendment repeals Prohibition.' },
  { date: '1920–1927', title: 'First Red Scare, Sacco & Vanzetti, Immigration Quotas & KKK', desc: '1921/1924 quota acts shut southern and eastern European immigration; Sacco and Vanzetti die in 1927 while Jim Crow and the Klan terrorise minorities.' },
  { date: 'Oct 1929–32', title: 'Wall Street Crash, Bank Collapses, Hoovervilles & Dust Bowl', desc: 'Margin-buying speculation ends on Black Tuesday; bank runs leave 13 million jobless while Dust Bowl droughts displace Plains farmers.' },
  { date: 'Jun–Nov 1932', title: 'Bonus Army Eviction & FDR’s Presidential Landslide Victory', desc: 'Troops evicting 20,000 WWI veterans in Washington doom Hoover’s rugged individualism, sweeping Democrat Franklin D. Roosevelt into the White House.' },
  { date: 'Mar–Jun 1933', title: 'FDR’s Hundred Days, Fireside Chats & Early Alphabet Agencies', desc: 'The Emergency Banking Act restores trust before the CCC, AAA, NRA, and TVA create jobs, dam rivers, and pay farmers to reduce surpluses.' },
  { date: '1935–1938', title: 'Second New Deal: WPA Construction, Wagner Act & Social Security', desc: 'The WPA builds schools and murals, the Wagner Act protects trade unions, and the 1935 Social Security Act introduces federal pensions and relief.' },
  { date: '1933–1939', title: 'Black Cabinet, Indian Reorganization Act & Supreme Court Battles', desc: 'Frances Perkins, Mary McLeod Bethune, and John Collier widen support, yet Black sharecroppers face exclusion while Huey Long and judges attack FDR.' },
  { date: '1939–1945', title: 'Swing Escapism, Lend-Lease Arms Boom & Home-Front Shifts', desc: 'War orders and Lend-Lease end unemployment while 6 million women ("Rosie the Riveter") and A. Philip Randolph’s Double V push reshape workplaces.' },
  { date: '1945–1960', title: 'GI Bill Suburbs, Teenage Rock ’n’ Roll & Senator McCarthy', desc: 'Levittown suburbs and rock ’n’ roll spark post-war prosperity even as racial housing covenants exclude Black families and HUAC hunts Communists.' },
  { date: '1954–1957', title: 'Brown v. Board, Emmett Till, Montgomery Boycott & Little Rock', desc: 'Rosa Parks, Jo Ann Robinson, and King sustain a 381-day boycott while Eisenhower sends 101st Airborne soldiers to enforce school integration.' },
  { date: '1960–1965', title: 'Sit-Ins, Freedom Rides, Washington March & Civil Rights Acts', desc: 'Student sit-ins, Birmingham protests, 250,000 Washington marchers, and Selma-to-Montgomery win the 1964 Civil Rights and 1965 Voting Rights Acts.' },
  { date: '1964–1970', title: 'Malcolm X, Watts & Detroit Unrest, Black Power & Panthers', desc: 'Northern ghetto poverty fuels Carmichael’s 1966 Black Power slogan, Black Panther community clinics, the 1968 Kerner Report, and Mexico City fists.' },
  { date: '1961–1968', title: 'JFK’s New Frontier & LBJ’s Great Society Anti-Poverty Reforms', desc: 'Peace Corps idealism widens into Johnson’s War on Poverty, creating Medicare, Medicaid, and Head Start preschool funding for poor families.' },
  { date: '1963–1973', title: 'Betty Friedan, NOW, Equal Pay, Title IX, ERA & Roe v. Wade', desc: 'The 1963 Equal Pay Act and The Feminine Mystique spark NOW (1966), 1972 Title IX sports/college equality, the ERA vote, and Roe v. Wade (1973).' },
];

const ENQUIRY_EDITORIAL = [
  { num: 1, ktCode: 'Part 1.1', ktGroup: 'PART 1: THE ‘BOOM’ (1920–1929)', title: 'The 1920s Economic ‘Boom’, Mass Production & Inequality', shortTitle: '1920s Boom & Left-Behind Groups', enquiryQuestion: 'Why did the 1920s economic ‘boom’ enrich millions of Americans while leaving farmers and old industries behind?', versoSubtitle: 'Part I: Ford Assembly Line, Electrification, Hire Purchase & Republican Policy', rectoSubtitle: 'Part II: Overproduction, Tariffs & Struggling Farmers, Miners and Mills', rectoAnchor: 'Mass production and easy credit turned Model Ts and radios into middle-class essentials while falling crop prices trapped rural farmers in debt.', densityClass: 'spread-density-medium' },
  { num: 2, ktCode: 'Part 1.2', ktGroup: 'PART 1: THE ‘BOOM’ (1920–1929)', title: 'Roaring Twenties Culture, Jazz, Cinema & Changing Lives of Women', shortTitle: 'Jazz, Cinema & Changing Women', enquiryQuestion: 'How far did 1920s jazz, cinema, and ‘flapper’ fashions genuinely liberate American women?', versoSubtitle: 'Part I: Commercial Radio, Talkies, Babe Ruth & African American Jazz Pioneers', rectoSubtitle: 'Part II: 19th Amendment, Urban Flappers & Rural Working-Class Reality', rectoAnchor: 'Radio networks and urban flappers symbolised modern freedom, yet low wages, domestic labour, and rural conservatism limited liberation.', densityClass: 'spread-density-medium' },
  { num: 3, ktCode: 'Part 1.3', ktGroup: 'PART 1: THE ‘BOOM’ (1920–1929)', title: 'Prohibition, Speakeasies & Al Capone’s Organised Crime', shortTitle: 'Prohibition & Organised Crime', enquiryQuestion: 'Why did Prohibition fail to stop drinking and instead unleash organised crime across America?', versoSubtitle: 'Part I: Temperance Campaigns, 18th Amendment & Undermanned Enforcement', rectoSubtitle: 'Part II: Speakeasies, Bootleggers, Al Capone & 1933 21st Amendment Repeal', rectoAnchor: 'Starved of agents and public consent, Prohibition enriched Al Capone’s violent Chicago Outfit until Depression tax needs drove 1933 repeal.', densityClass: 'spread-density-medium' },
  { num: 4, ktCode: 'Part 1.4', ktGroup: 'PART 1: THE ‘BOOM’ (1920–1929)', title: 'A Divided Society: Quotas, Red Scare, Jim Crow & the KKK', shortTitle: 'Quotas, Red Scare & Jim Crow', enquiryQuestion: 'Why did racism, fear of immigrants, and intolerance surge inside 1920s "Land of Opportunity"?', versoSubtitle: 'Part I: 1919 Red Scare, Palmer Raids, Sacco & Vanzetti & Quota Acts', rectoSubtitle: 'Part II: Jim Crow Laws, Lynching, Resurgent KKK, Great Migration & NAACP', rectoAnchor: 'Post-war anti-immigrant prejudice closed America’s gates with ethnic quotas while four million Klansmen fought Black migration and NAACP civil rights parades.', densityClass: 'spread-density-medium' },
  { num: 5, ktCode: 'Part 2.1', ktGroup: 'PART 2: BUST & NEW DEAL (1929–1945)', title: 'The Wall Street Crash (1929) & Great Depression (1929–1932)', shortTitle: 'Crash, Hoovervilles & Dust Bowl', enquiryQuestion: 'Why did the 1929 Wall Street Crash spiral into the Great Depression and sweep Herbert Hoover from office?', versoSubtitle: 'Part I: Buying on the Margin, Black Tuesday & 5,000 Bank Failures', rectoSubtitle: 'Part II: 13 Million Jobless, Hoovervilles, Dust Bowl & 1932 Bonus Army', rectoAnchor: 'Speculative debt and collapsing banks threw a quarter of workers out of jobs, sealing Hoover’s defeat after army evictions of WWI veterans.', densityClass: 'spread-density-medium' },
  { num: 6, ktCode: 'Part 2.2', ktGroup: 'PART 2: BUST & NEW DEAL (1929–1945)', title: 'Franklin D. Roosevelt, Hundred Days & the Alphabet Agencies', shortTitle: 'FDR & Alphabet Agencies', enquiryQuestion: 'How did Franklin D. Roosevelt’s New Deal transform the role of the US government between 1933 and 1938?', versoSubtitle: 'Part I: Banking Holiday, Fireside Chats, CCC Forestry Camps & AAA/NRA', rectoSubtitle: 'Part II: TVA Hydroelectric Dams, WPA Public Works, Wagner & Social Security', rectoAnchor: 'Combining urgent relief agencies with long-term union rights and Social Security pensions permanently expanded federal responsibility.', densityClass: 'spread-density-medium' },
  { num: 7, ktCode: 'Part 2.3', ktGroup: 'PART 2: BUST & NEW DEAL (1929–1945)', title: 'Effectiveness & Opposition to the New Deal (1933–1939)', shortTitle: 'New Deal Limits & Critics', enquiryQuestion: 'Who benefited most from the New Deal—and why did it provoke fierce opposition from left, right, and the Supreme Court?', versoSubtitle: 'Part I: Sit-Down Strikes, Black Cabinet, Sharecroppers & Indian Act', rectoSubtitle: 'Part II: Liberty League, Huey Long, Father Coughlin & Supreme Court Clash', rectoAnchor: 'Flint strikers and Black Cabinet leaders won real breakthroughs even as southern exclusions, Huey Long, and judges challenged FDR’s reach.', densityClass: 'spread-density-medium' },
  { num: 8, ktCode: 'Part 2.4', ktGroup: 'PART 2: BUST & NEW DEAL (1929–1945)', title: '1930s Popular Culture & the Impact of the Second World War', shortTitle: '1930s Culture & WWII Home Front', enquiryQuestion: 'Why did the Second World War finally end the Great Depression—and how far did wartime work transform life for women and African Americans?', versoSubtitle: 'Part I: Golden-Age Cinema, Superman Comics, Swing Music & Grapes of Wrath', rectoSubtitle: 'Part II: Lend-Lease Arsenal, Rosie the Riveter & Black Double V Campaign', rectoAnchor: 'Military contracts erased Depression unemployment overnight while six million female war workers and Executive Order 8802 reshaped expectations.', densityClass: 'spread-density-medium' },
  { num: 9, ktCode: 'Part 3.1', ktGroup: 'PART 3: POST-WAR AMERICA (1945–1973)', title: 'Post-War Affluence, Levittown Suburbs, Teens & McCarthyism', shortTitle: 'Suburbs, Teens & McCarthyism', enquiryQuestion: 'Why did 1950s America combine booming consumer prosperity with anxious fears of youth rebellion and Communism?', versoSubtitle: 'Part I: GI Bill Housing, Levittown Covenants & American Dream Consumerism', rectoSubtitle: 'Part II: Rock ’n’ Roll Generation Gap, HUAC & McCarthy’s Witch-Hunt', rectoAnchor: 'Rising wages and suburban TVs spread consumer comfort alongside racial housing bars, youth anxieties, and Senator McCarthy’s red-scare purges.', densityClass: 'spread-density-medium' },
  { num: 10, ktCode: 'Part 3.2', ktGroup: 'PART 3: POST-WAR AMERICA (1945–1973)', title: 'The Civil Rights Movement: Boycotts, Marches & Federal Laws', shortTitle: 'Civil Rights Campaigns (1954–65)', enquiryQuestion: 'How did non-violent grassroots campaigns force federal lawmakers to dismantle southern Jim Crow laws by 1965?', versoSubtitle: 'Part I: Brown (1954), Emmett Till, Montgomery Bus Boycott & Little Rock', rectoSubtitle: 'Part II: Sit-Ins, Freedom Rides, 1963 March, Selma & 1964–65 Federal Acts', rectoAnchor: 'Televised courage from Montgomery to Selma exposed southern brutality worldwide, compelling Congress to pass the 1964 and 1965 Acts.', densityClass: 'spread-density-medium' },
  { num: 11, ktCode: 'Part 3.3', ktGroup: 'PART 3: POST-WAR AMERICA (1945–1973)', title: 'Malcolm X, Black Power, Urban Unrest & the Black Panthers', shortTitle: 'Malcolm X & Black Power (1965–70)', enquiryQuestion: 'Why did many younger African Americans reject non-violence for Black Power—and why did northern cities erupt between 1965 and 1968?', versoSubtitle: 'Part I: Malcolm X, Nation of Islam, Stokely Carmichael & Black Power', rectoSubtitle: 'Part II: Watts & Detroit Riots, Kerner Report, Black Panthers & 1968 Games', rectoAnchor: 'Northern poverty and police violence pushed militant youth toward Black Power pride and self-defence clinics despite the 1964–65 statutes.', densityClass: 'spread-density-medium' },
  { num: 12, ktCode: 'Part 3.4', ktGroup: 'PART 3: POST-WAR AMERICA (1945–1973)', title: 'New Frontier, Great Society & the Women’s Movement (1960–73)', shortTitle: 'Great Society & Feminism (1960–73)', enquiryQuestion: 'How far did federal reforms under JFK and LBJ—and the rise of second-wave feminism—transform equality in America by 1973?', versoSubtitle: 'Part I: JFK’s New Frontier & LBJ’s Great Society (Medicare & Head Start)', rectoSubtitle: 'Part II: Betty Friedan, NOW, Equal Pay, Title IX, ERA & Roe v. Wade (1973)', rectoAnchor: 'Medicare and Head Start widened social security amid intense 1960s domestic political pressures, while Friedan and NOW drove landmark 1963–73 gender rulings.', densityClass: 'spread-density-medium' },
];

function buildQuizQuestionsFromUnit(unitData) {
  const out = {};
  for (let c = 0; c < 6; c++) {
    const lA = unitData.lessons[c * 2];
    const lB = unitData.lessons[c * 2 + 1];
    const pick5 = (l) => {
      const qs = (l.quiz || []).map((q) => String(q.question || q.q || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
      const concise = qs.filter((q) => q.length <= 92);
      const chosen = concise.length >= 5 ? concise.slice(0, 5) : qs.slice(0, 5);
      return chosen;
    };
    out['card' + (c + 1)] = [...pick5(lA), ...pick5(lB)];
  }
  return out;
}

function generateInsideFrontCover(unitData) {
  const specData = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', 'aqa_8145_america_opportunity.json'), 'utf8'),
  );
  const ktTitles = [
    'American People and the ‘Boom’, 1920–1929',
    'Bust — Americans’ Experiences of the Depression and New Deal, 1929–1945',
    'Post-War America, 1945–1973',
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
    .isr-code { padding: 1.5px 6px !important; font-weight: 800 !important; }
    .ikt-badge { padding: 2px 7px !important; font-weight: 800 !important; }
    .block-header, .block-header *, .sec-head, .sec-head *, .block-title { text-align: left !important; }
    .masthead-title, .masthead-badge, .cover-spec-pill, .cover-title-group p, .cover-hero-caption, .cover-synopsis-badge, .cover-synopsis-tag { font-size: 7.6pt !important; }
    .aw-cov-enq-title { font-size: 7.7pt !important; }
    .aw-cov-enq-q { font-size: 7.55pt !important; line-height: 1.14 !important; }
    .cover-title-group h1 { font-size: 18pt !important; margin-bottom: 1px !important; }
    .cover-hero-img-box { height: 50mm !important; }
    .aw-cov-enq-card { padding: 3.5px 6px !important; }
    .quiz-page { padding: 9mm 11mm 8mm 11mm !important; }
    .qtm-title-group p, .qtm-badge, .quiz-instructions-banner, .quiz-card-title, .quiz-card-range, .quiz-q-item { font-size: 7.55pt !important; }
    .quiz-instructions-banner { padding: 1.4mm 2.8mm !important; margin-bottom: 1.6mm !important; line-height: 1.24 !important; }
    .quiz-grid { gap: 2.2mm 9px !important; }
    .quiz-card { padding: 1.8mm 2.8mm !important; }
    .quiz-card-head { padding-bottom: 0.6mm !important; margin-bottom: 1mm !important; }
    .quiz-q-item { line-height: 1.13 !important; }
    </style>`,
  );
  return { styleBlock: themedStyle, scriptBlock: scriptMatch[0] };
}

function buildAqaAmericaTextbookHtml() {
  const unitData = loadUnitData();
  const { styleBlock, scriptBlock } = extractTemplateParts();
  const coverImgData = getBase64Image('/images/aqa_america_opportunity/unit_cover_america_opportunity.jpg');
  const insideCoverHtml = generateInsideFrontCover(unitData);
  const QUIZ_QUESTIONS = buildQuizQuestionsFromUnit(unitData);

  const coverTocHtml = ENQUIRY_EDITORIAL.map((ed, idx) => {
    const pStart = idx * 2 + 4;
    return `
      <div class="aw-cov-enq-card" style="background: rgba(255,255,255,0.97); color: #0f172a; border-radius: 4px; border-left: 3.5px solid #b45309; padding: 6px 8px; display: flex; flex-direction: column; justify-content: center;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 6px;">
          <span class="aw-cov-enq-title" style="font-family: var(--font-sans); font-size: 7.4pt; font-weight: 800; color: #0f172a;">${ed.ktCode}: ${esc(ed.shortTitle)}</span>
          <span style="font-family: var(--font-sans); font-size: 6.3pt; font-weight: 800; color: #1e3a5f; white-space: nowrap;">pp. ${pStart}–${pStart + 1}</span>
        </div>
        <div class="aw-cov-enq-q" style="font-family: var(--font-body); font-style: italic; font-size: 6.5pt; color: #334155; line-height: 1.24; margin-top: 2px;">${esc(ed.enquiryQuestion)}</div>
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
      const rawTitle = String(b.heading || b.theme_heading || b.title || (spStages[bIdx] && spStages[bIdx].title) || 'Section')
        .replace(/^\d+\.\s*/, '')
        .trim();
      const date = b.period || (spStages[bIdx] && spStages[bIdx].date) || '';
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
        <span class="rh-left">AMERICA, 1920&ndash;1973: OPPORTUNITY &amp; INEQUALITY &bull; ${config.ktGroup}</span>
        <span class="rh-right">${config.ktCode} &bull; PART I</span>
      </header>
      <div class="enquiry-title-banner">
        <div class="enquiry-meta-row">
          <span class="enquiry-badge">${config.ktCode} &bull; ENQUIRY ${String(num).padStart(2, '0')} &bull; AQA 8145/1A/D</span>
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
        <span>HistoryStep &bull; America, 1920&ndash;1973 (AQA 8145/1A/D) &bull; Enquiry ${String(num).padStart(2, '0')} Part I</span>
        <span class="page-num">Page ${versoPage} / 28</span>
      </footer>
    </div>

    <div class="a4-page recto textbook-page ${config.densityClass}" data-page="${rectoPage}" id="page-${rectoPage}">
      <header class="page-running-header">
        <span class="rh-left">AMERICA, 1920&ndash;1973: OPPORTUNITY &amp; INEQUALITY</span>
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
        <span>HistoryStep &bull; America, 1920&ndash;1973 (AQA 8145/1A/D) &bull; Enquiry ${String(num).padStart(2, '0')} Part II</span>
        <span class="page-num">Page ${rectoPage} / 28</span>
      </footer>
    </div>`;
  });

  const quizCardsConfig = [
    { num: 1, range: 'pp. 4–7', title: '1920S BOOM, FARMERS & WOMEN', qKey: 'card1' },
    { num: 2, range: 'pp. 8–11', title: 'PROHIBITION, QUOTAS & JIM CROW', qKey: 'card2' },
    { num: 3, range: 'pp. 12–15', title: '1929 CRASH & FDR NEW DEAL', qKey: 'card3' },
    { num: 4, range: 'pp. 16–19', title: 'CRITICS, CULTURE & WWII BOOM', qKey: 'card4' },
    { num: 5, range: 'pp. 20–23', title: 'SUBURBS, RED SCARE & RIGHTS', qKey: 'card5' },
    { num: 6, range: 'pp. 24–27', title: 'BLACK POWER & 1970S FEMINISM', qKey: 'card6' },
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
  <title>America, 1920–1973: Opportunity and Inequality &bull; 28-Page Master Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  ${styleBlock}
</head>
<body>
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead" data-department-name="The History Department">
      <span class="masthead-title"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</span>
      <span class="masthead-badge">KEY STAGE 4 &bull; AQA GCSE PAPER 1A (8145/1A/D)</span>
    </header>
    <div class="cover-title-group">
      <span class="cover-spec-pill">1920 – 1973 &bull; AQA GCSE (9–1) History Paper 1 Section A (8145/1A/D)</span>
      <h1>America, 1920–1973</h1>
      <p>Opportunity and Inequality &bull; 1920s Boom &amp; Prohibition &bull; Great Depression &amp; New Deal &bull; Post-War Civil Rights &amp; Feminism</p>
    </div>
    <div style="display: grid; grid-template-columns: 82mm 1fr; gap: 10px; align-items: stretch; margin-bottom: 2.5mm;">
      <div class="cover-hero-artwork-frame" style="margin-bottom: 0; display: flex; flex-direction: column;">
        <div class="cover-hero-img-box" style="height: 50mm; background: #0f172a; overflow: hidden;">
          <img src="${coverImgData}" alt="Marchers carrying placards and US flags during the August 1963 March on Washington for Jobs and Freedom beside the Lincoln Memorial Reflecting Pool" style="object-fit: cover; object-position: center 40%; width: 100%; height: 100%;">
        </div>
        <div class="cover-hero-caption" style="flex: 1; display: flex; align-items: center; font-size: 7.6pt; line-height: 1.2;">
          Plate I: The August 1963 March on Washington (NARA / LOC, Public Domain) — citizens pressing for equal opportunity.
        </div>
      </div>
      <div class="cover-synopsis-card" style="margin-bottom: 0; justify-content: center;">
        <div class="cover-synopsis-header" style="display: flex; justify-content: space-between; align-items: center; gap: 6px; white-space: nowrap;">
          <span class="cover-synopsis-badge" style="white-space: nowrap;">OVERVIEW &bull; 1920–73</span>
          <span class="cover-synopsis-tag" style="white-space: nowrap;">BOOM, BUST &amp; RIGHTS</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>
            Between 1920 and 1973, the United States swung from roaring industrial expansion and speakeasy defiance through the trauma of the 1929 Wall Street Crash and Franklin D. Roosevelt’s bold New Deal transformation of federal government, before Second World War production lifted America into superpower affluence.
          </p>
          <p>
            Across twelve narrative enquiries, examine who shared in consumer prosperity and who was left behind—tracing Midwest farm debt, 1920s anti-immigrant prejudice, New Deal opposition, McCarthyism, the grassroots battles of the Civil Rights Movement and Black Power, Lyndon Johnson’s Great Society, and Second-Wave Feminism through 1973.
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
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">AQA GCSE (9–1) HISTORY &bull; PAPER 1A (8145/1A/D)</span>
      <span class="header-right">INSIDE FRONT COVER &bull; PAGE 2</span>
    </header>
    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 12 Canonical Enquiries (Parts 1–3) &bull; AQA 8145/1A/D</p>
      </div>
      <span class="ichs-badge">AQA Specification Word-Lock</span>
    </div>
    <div class="inside-cover-content">${insideCoverHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; America, 1920&ndash;1973 (AQA 8145/1A/D) &bull; Course Specification Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">AQA GCSE (9–1) HISTORY &bull; PAPER 1A (8145/1A/D)</span>
      <span class="header-right">CHRONOLOGICAL SPINE &bull; PAGE 3</span>
    </header>
    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>16 Defining Turning Points &amp; Causal Dominoes (1920–1973) &bull; Advance Organiser</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>
    <div class="spine-container">${milestoneItemsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; America, 1920&ndash;1973 (AQA 8145/1A/D) &bull; Master Chronological Milestone Spine</span>
      <span class="page-num">Page 3 / 28</span>
    </footer>
  </div>

  ${spreadsHtml}

  <div class="a4-page quiz-page" id="page-28" data-page="28">
    <header class="quiz-top-masthead">
      <div class="qtm-title-group">
        <h2>MASTER KNOWLEDGE RETRIEVAL QUIZ</h2>
        <p>60 Essential Recall Questions &bull; America, 1920–1973: Opportunity and Inequality</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>
    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work systematically with a study partner or complete solo in your revision notebook. Each topic card targets 10 core specification facts, individuals, and turning points explained across the 12 narrative spreads. <em>(Zero answers printed.)</em>
    </div>
    <div class="quiz-grid">${quizCardsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; America, 1920&ndash;1973 (AQA 8145/1A/D) &bull; Master Knowledge Retrieval Quiz</span>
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
      key: 'aqa_america_opportunity_KT1',
      editionId: 'KT1',
      lessonIndices: [0, 1, 2, 3],
      period: '1920–1929',
      accent: '#0369a1', accentDark: '#0c4a6e', accentSoft: '#e0f2fe', accentTint: '#f0f9ff', secondary: '#b45309',
      coverTitle: 'The ‘Boom’ & Divided Society',
      coverSubtitle: 'Ford Assembly Line, Jazz & Flappers, Prohibition, Red Scare, Quotas & Jim Crow',
      heroImage: '/images/aqa_america_opportunity/l01_banner_ford_assembly_line.jpg',
      heroCaption: 'Workers on Henry Ford’s moving assembly line in Michigan, turning standardised cars into mass consumer goods (Public Domain).',
      synopsis: 'Examine how mass production, hire purchase, and Republican tariffs fuelled urban prosperity while leaving farmers and old industries behind; evaluate jazz, cinema, and flappers; trace why Prohibition enriched Al Capone; and confront quotas, Sacco and Vanzetti, Jim Crow, and the KKK.',
      milestones: [
        MILESTONE_SPINE[0],
        MILESTONE_SPINE[1],
        MILESTONE_SPINE[2],
        MILESTONE_SPINE[3],
        { date: '1921 & 1924', title: 'Emergency Quota & National Origins Immigration Acts', desc: 'Congress slashes immigration from southern and eastern Europe to 2% of 1890 census totals while barring Asian immigrants.' },
        { date: 'Aug 1927', title: 'Execution of Italian Anarchists Sacco and Vanzetti', desc: 'Despite international protests over judicial bias during the Red Scare, both immigrant workers are executed in Massachusetts.' },
        { date: 'Feb 1929', title: 'St Valentine’s Day Massacre Shocks Chicago', desc: 'Al Capone’s gunmen murder seven rival gangsters, turning national opinion decisively against failing Prohibition enforcement.' },
        { date: '1920–1929', title: 'Great Migration & NAACP Silent Parades', desc: 'Over a million Black southerners move north for jobs and safety while the NAACP fights lynching and segregation.' },
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [0, 1, 2, 3],
    },
    {
      key: 'aqa_america_opportunity_KT2',
      editionId: 'KT2',
      lessonIndices: [4, 5, 6, 7],
      period: '1929–1945',
      accent: '#b45309', accentDark: '#78350f', accentSoft: '#fef3c7', accentTint: '#fffbeb', secondary: '#1e3a5f',
      coverTitle: 'Depression, New Deal & War',
      coverSubtitle: 'Wall Street Crash, Dust Bowl, FDR’s Alphabet Agencies, Critics & WWII Recovery',
      heroImage: '/images/aqa_america_opportunity/l05_banner_wall_street_crash_1929.jpg',
      heroCaption: 'Anxious investors and crowds gather outside the New York Stock Exchange on Wall Street in October 1929 (LOC, Public Domain).',
      synopsis: 'Trace how buying on the margin led to Black Tuesday, 5,000 bank failures, Hoovervilles, and the 1932 Bonus Army; examine FDR’s Hundred Days, CCC, AAA, NRA, TVA, WPA, and Social Security; weigh opposition from Huey Long and judges; and explore 1930s escapism alongside WWII’s arsenal boom.',
      milestones: [
        MILESTONE_SPINE[4],
        MILESTONE_SPINE[5],
        MILESTONE_SPINE[6],
        MILESTONE_SPINE[7],
        MILESTONE_SPINE[8],
        MILESTONE_SPINE[9],
        { date: '1935–1937', title: 'Supreme Court Strikes Down NRA/AAA & Court-Packing Row', desc: 'Conservative justices declare early agencies unconstitutional before retreating when FDR proposes expanding the bench.' },
        { date: 'Jun 1941', title: 'A. Philip Randolph Forces Executive Order 8802', desc: 'Threatening a mass march on Washington, Black unionists win a federal ban on racial discrimination inside defence industries.' },
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [4, 5, 6, 7, 8, 9, 10, 11],
    },
    {
      key: 'aqa_america_opportunity_KT3',
      editionId: 'KT3',
      lessonIndices: [8, 9, 10, 11],
      period: '1945–1973',
      accent: '#991b1b', accentDark: '#7f1d1d', accentSoft: '#fee2e2', accentTint: '#fef2f2', secondary: '#1e3a5f',
      coverTitle: 'Post-War America',
      coverSubtitle: 'Suburbs & McCarthyism, Civil Rights, Black Power, Great Society & 1970s Feminism',
      heroImage: '/images/aqa_america_opportunity/l10_banner_march_washington_1963.jpg',
      heroCaption: 'Dr Martin Luther King Jr. alongside civil rights leaders during the August 1963 March on Washington (NARA, Public Domain).',
      synopsis: 'Contrast 1950s GI Bill suburban affluence and teenage rock ’n’ roll with racial exclusion and McCarthy’s witch-hunts; follow Civil Rights breakthroughs from Brown v. Board to the 1964–65 Acts; examine Malcolm X, urban riots, and Black Power; and weigh the Great Society and feminist gains through 1973.',
      milestones: [
        MILESTONE_SPINE[10],
        MILESTONE_SPINE[11],
        MILESTONE_SPINE[12],
        MILESTONE_SPINE[13],
        MILESTONE_SPINE[14],
        MILESTONE_SPINE[15],
        { date: 'Aug 1965–68', title: 'Watts, Detroit & the 1968 Kerner Commission Report', desc: 'Deadly northern urban unrest prompts a federal report warning America is splitting into two unequal societies.' },
        { date: 'Jan 1973', title: 'Supreme Court Decides Roe v. Wade & Feminists Push ERA', desc: 'Following Title IX and Congressional passage of the Equal Rights Amendment, Roe v. Wade establishes constitutional abortion rights.' },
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
      unitId: 'aqa_america_opportunity',
      editionId: kc.editionId,
      template: '12p_4spreads',
      lessonIndices: kc.lessonIndices,
      htmlNames: [`textbook_${kc.editionId}_PUBLISHER.html`, `textbook_${kc.editionId}.html`],
      pdfName: `aqa_america_opportunity_textbook_${kc.editionId}.pdf`,
      seriesKicker: `AQA GCSE (9–1) HISTORY · PAPER 1A (8145/1A/D) · PART ${kc.editionId.slice(2)}`,
      unitKicker: `AMERICA, 1920–1973 · ${kc.editionId} (${kc.period})`,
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
  console.log('🏛️ COMPILING 28-PAGE MASTER TEXTBOOK + 3x 12p PART TEXTBOOKS (AQA 8145/1A/D)');
  console.log('======================================================================\n');

  const unitData = loadUnitData();
  const htmlContent = buildAqaAmericaTextbookHtml();
  const htmlOutputDir = path.join(ROOT_DIR, 'public', 'units', 'aqa_america_opportunity');
  const rootHtmlOutputDir = path.join(ROOT_DIR, 'units', 'aqa_america_opportunity');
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
    printSpaceAuditReport(auditResults, 'aqa_america_opportunity/textbook_UNIFIED.html');
    if (auditResults.hasErrors) {
      throw new Error('AQA America 28-page Master Textbook reprographic audit failed');
    }

    for (const pNum of [1, 2, 3, 4, 28]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `aqa_america_opportunity_tb_p${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }

    const pdfPath = path.join(pdfOutputDir, 'aqa_america_opportunity_textbook.pdf');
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
      for (const ktKey of ['aqa_america_opportunity_KT1', 'aqa_america_opportunity_KT2', 'aqa_america_opportunity_KT3']) {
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

module.exports = { buildAqaAmericaTextbookHtml, main };
