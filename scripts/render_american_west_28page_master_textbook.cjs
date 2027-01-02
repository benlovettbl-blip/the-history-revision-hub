/**
 * scripts/render_american_west_28page_master_textbook.cjs
 *
 * UNIFIED 28-PAGE PURE NARRATIVE CLASSROOM TEXTBOOK COMPILER
 * Option P3: The American West, c1835–c1895 (Pearson Edexcel GCSE 9–1 / 1HI0/P3)
 *
 * Conforms strictly to the GCSE 28-Page Master Classroom Textbook Publishing Standard:
 * - Exactly 28 pages (7 folded A3 sheets, saddle-stitch), 0 blank pages, 0px overflow.
 * - Page 1: Master Front Cover (82mm x 76mm hero plate, archival caption, 2-paragraph overview, 2x6 12-Enquiry Directory)
 * - Page 2: Inside Front Cover Course Specification & Disciplinary Directory (KT1–KT3, Spreads 1–12)
 * - Page 3: Master Chronological Milestone Spine (16 defining causal turning points — Strictly Zero Maps Standard)
 * - Pages 4–27: 12 Double-Page Pure Narrative Spreads (>= 11.5pt Lora serif, 0 [1.1] pills, 0 primary source boxes)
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

function loadAwData() {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'american_west.json'), 'utf8'));
}

const MILESTONE_SPINE = [
  { date: 'Jun 1834', title: 'Trade & Intercourse Act Sets the Permanent Indian Frontier', desc: 'US Congress establishes a permanent boundary along the 95th meridian promising Plains hunting lands west of Missouri to Indigenous nations.' },
  { date: '1836–1843', title: 'Opening of the Oregon Trail & The Great Migration', desc: 'Missionaries prove wheeled wagons can cross South Pass; the 1837 eastern financial crash and 1841 Pre-emption Bill send thousands west.' },
  { date: '1846–1847', title: 'Donner Party Disaster vs Brigham Young’s Mormon Trek', desc: 'Hastings Cutoff traps the Donner Party in Sierra blizzards, while disciplined Mormon companies irrigate a thriving settlement at the Great Salt Lake.' },
  { date: '1848–1849', title: 'California Gold Rush Draws 100,000+ Forty-Niners', desc: 'Gold at Sutter’s Mill triggers global migration, churning Plains grasslands and overwhelming frontier camps with claim-jumping and vigilantes.' },
  { date: 'Feb & Sept 1851', title: 'Indian Appropriations Act & First Fort Laramie Treaty', desc: 'Washington funds bounded reservations while Plains nations grant safe trail passage in exchange for mapped territories and $50,000 annuities.' },
  { date: 'May & Jul 1862', title: 'The Homestead Act & Pacific Railroad Act', desc: 'Congress offers 160-acre family plots for $10 alongside federal loans and 45 million acres of land grants to build a transcontinental railroad.' },
  { date: '1862 & Nov 1864', title: 'Little Crow’s War in Minnesota & The Sand Creek Massacre', desc: 'Withheld rations spark the 1862 Dakota uprising; in Colorado, Colonel Chivington slaughters 150+ peaceful Cheyenne under Black Kettle at Big Sandy Creek.' },
  { date: '1866–1867', title: 'Goodnight-Loving Trail, Iliff’s Ranches & McCoy’s Abilene', desc: 'Texas Longhorns reach western forts, Colorado open range, and Joseph McCoy’s Kansas Pacific railhead at Abilene, launching the Beef Bonanza.' },
  { date: '1866–1868', title: 'Red Cloud’s War & Second Fort Laramie Treaty', desc: 'Lakota siege of Bozeman Trail forts forces the US Army to withdraw and recognise exclusive Sioux ownership of the Great Sioux Reservation including Pahá Sápa.' },
  { date: '10 May 1869', title: 'First Transcontinental Railroad Completed at Promontory', desc: 'Union Pacific and Central Pacific crews meet in Utah, shrinking transcontinental travel to one week while dividing Plains buffalo herds in two.' },
  { date: '1873–1874', title: 'Timber Culture Act, Glidden’s Barbed Wire & Black Hills Gold', desc: 'Tree-planting land grants and cheap wire fences aid homesteaders just as Custer’s 1874 expedition triggers an illegal gold rush into sacred Pahá Sápa.' },
  { date: '25 Jun 1876', title: 'Battle of the Little Bighorn (Greasy Grass) & Winter Subjugation', desc: 'Sitting Bull and Crazy Horse wipe out Custer’s detachment, provoking relentless US winter army campaigns and the 1877 seizure of the Black Hills.' },
  { date: '1879 & 1883', title: 'Kansas Exoduster Movement & Extermination of the Buffalo', desc: '40,000 African American Exodusters migrate to Kansas while commercial hide hunters destroy the last northern buffalo herds by 1883.' },
  { date: 'Oct 1881', title: 'Gunfight at the OK Corral in Tombstone', desc: 'Town lawmen Virgil, Wyatt, and Morgan Earp plus Doc Holliday kill three rural Cowboys, igniting revenge shootings and Wyatt’s Vendetta Ride.' },
  { date: '1886–1887', title: 'The Great Die-Up Winter & The Dawes Allotment Act', desc: 'Arctic -55°C blizzards end open-range ranching just as the February 1887 Dawes Act breaks tribal reservations into 160-acre individual plots.' },
  { date: '1890–1893', title: 'Wounded Knee Massacre, Johnson County War & Oklahoma Land Rush', desc: '7th Cavalry guns kill 250+ Lakota Ghost Dancers at Čhaŋkpé Ópi (Dec 1890), Wyoming settlers defeat cattle-baron Invaders (1892), and 100,000 race into Oklahoma (1893).' },
];

const ENQUIRY_EDITORIAL = [
  { num: 1, ktCode: 'KT 1.1', ktGroup: 'KEY TOPIC 1 (c1835–c1862)', title: 'Indigenous Peoples of the Plains: Beliefs & Ways of Life', shortTitle: 'Indigenous Beliefs & Ways of Life', enquiryQuestion: 'How did buffalo hunting, social structures, and spiritual beliefs sustain Indigenous nations on the Plains?', versoSubtitle: 'Part I: Bands, Councils, Tipis, Travois & Total Buffalo Survival', rectoSubtitle: 'Part II: Sacred Land (Wakan Tanka), Pahá Sápa & Counting Coup', rectoAnchor: 'Flexible band governance, horse-powered buffalo hunting, and spiritual reverence for unploughed sacred land enabled Plains nations to thrive where fixed European farming failed.', densityClass: 'spread-density-medium' },
  { num: 2, ktCode: 'KT 1.2', ktGroup: 'KEY TOPIC 1 (c1835–c1862)', title: 'Migration & Early Settlement, 1836–1850', shortTitle: 'Migration & Early Settlement', enquiryQuestion: 'Why did pioneers risk the Oregon Trail, and why did Brigham Young’s Mormons succeed?', versoSubtitle: 'Part I: 1837 Depression, Manifest Destiny, Oregon Trail & Donner Party', rectoSubtitle: 'Part II: The 1849 California Gold Rush & Mormon Settlement at Salt Lake', rectoAnchor: 'While economic hardship, Manifest Destiny, and California gold drove mass migration, Brigham Young’s disciplined organisation and communal irrigation succeeded where the Donner Party perished.', densityClass: 'spread-density-medium' },
  { num: 3, ktCode: 'KT 1.3', ktGroup: 'KEY TOPIC 1 (c1835–c1862)', title: 'Early Settlement Problems & Frontier Lawlessness', shortTitle: 'Farming Problems & Lawlessness', enquiryQuestion: 'Why was early Plains farming so hard, and why were mining camps so lawless?', versoSubtitle: 'Part I: Gold Rush Lawlessness, Claim-Jumping & Weak Federal Justice', rectoSubtitle: 'Part II: Plains Farming Obstacles, Drought, Sod Houses & Vigilance Committees', rectoAnchor: 'Harsh semi-arid ecology deterred pre-1862 Plains farmers, while remote California boomtowns overwhelmed tiny federal law forces and turned to rough vigilante lynch law.', densityClass: 'spread-density-medium' },
  { num: 4, ktCode: 'KT 1.4', ktGroup: 'KEY TOPIC 1 (c1835–c1862)', title: 'US Policy, the Permanent Indian Frontier & 1851 Treaties', shortTitle: 'US Policy & 1851 Treaties', enquiryQuestion: 'Why did mass migration break the Permanent Indian Frontier and destabilise the 1851 treaties?', versoSubtitle: 'Part I: Erosion of the 1834 Frontier & Ecological Trail Flashpoints', rectoSubtitle: 'Part II: Indian Appropriations Act & First Fort Laramie Treaty (1851)', rectoAnchor: 'Annexing Oregon and California turned Plains homelands into transit corridors; English-only treaty boundaries, Senate annuity cuts, and bounded reservations set the stage for war.', densityClass: 'spread-density-medium' },
  { num: 5, ktCode: 'KT 2.1', ktGroup: 'KEY TOPIC 2 (c1862–c1876)', title: 'Railroads, the 1862 Homestead Act & Farming Solutions', shortTitle: 'Railroads & Homesteading', enquiryQuestion: 'How far did the 1862 Acts, railroads, and new technology solve homesteaders’ problems?', versoSubtitle: 'Part I: Pacific Railroad Act, Promontory (1869) & 160-Acre Homesteads', rectoSubtitle: 'Part II: Timber Culture Act (1873), Wind Pumps, Sod-Busters & Barbed Wire', rectoAnchor: 'Federal land grants and transcontinental rail networks recruited global settlers and delivered factory wind pumps, steel ploughs, and barbed wire that unlocked prairie farming.', densityClass: 'spread-density-medium' },
  { num: 6, ktCode: 'KT 2.2', ktGroup: 'KEY TOPIC 2 (c1862–c1876)', title: 'Growth of Ranching, Cowboys & Cattle Barons', shortTitle: 'Ranching, Cowboys & Cattle Boom', enquiryQuestion: 'How did railroads, Abilene, and open-range ranching transform cowboys and the cattle industry?', versoSubtitle: 'Part I: Texas Longhorns, Goodnight-Loving (1866) & McCoy’s Abilene (1867)', rectoSubtitle: 'Part II: Iliff’s Open Range, Diverse Cowboys & Clashes with Homesteaders', rectoAnchor: 'Railroad stockyards and northern open-range grazing turned $4 Texas steers into a multi-million-dollar Beef Bonanza while pitting cattle barons against barbed-wire homesteaders.', densityClass: 'spread-density-medium' },
  { num: 7, ktCode: 'KT 2.3', ktGroup: 'KEY TOPIC 2 (c1862–c1876)', title: 'Law & Order in Cow Towns & Railroad Settlements', shortTitle: 'Cow-Town & Rail Lawlessness', enquiryQuestion: 'How effectively did marshals, gun bans, and federal courts tame cow towns by 1876?', versoSubtitle: 'Part I: Hell on Wheels, Train Robbers & Rowdy Kansas Cow Towns', rectoSubtitle: 'Part II: Gun Ordinances, Smith, Hickok, Pinkertons & Deputy Bass Reeves', rectoAnchor: 'While train gangs and saloon shootings overwhelmed early gunfighter-marshals, growing family populations and federal courts gradually curbed seasonal cowboy disorder.', densityClass: 'spread-density-medium' },
  { num: 8, ktCode: 'KT 2.4', ktGroup: 'KEY TOPIC 2 (c1862–c1876)', title: 'Plains Wars & Changing Indigenous Lives, 1862–1875', shortTitle: 'Plains Wars & 1868 Treaty', enquiryQuestion: 'Why did broken treaties and gold rushes trigger Plains wars between 1862 and 1875?', versoSubtitle: 'Part I: Little Crow’s War (1862) & The Sand Creek Massacre (1864)', rectoSubtitle: 'Part II: Bozeman Trail, Red Cloud’s War (1866–68) & Second Fort Laramie Treaty', rectoAnchor: 'Reservation starvation and gold-rush treaty breaches ignited fierce resistance; Red Cloud forced US withdrawal in 1868, yet Black Hills gold in 1874 doomed peace again.', densityClass: 'spread-density-dense' },
  { num: 9, ktCode: 'KT 3.1', ktGroup: 'KEY TOPIC 3 (c1876–c1895)', title: 'Dry Farming, End of the Open Range & Exoduster / Oklahoma Settlement', shortTitle: 'End of Open Range & Land Runs', enquiryQuestion: 'Why did the open range end while dry farming, Exodusters, and Oklahoma closed the frontier?', versoSubtitle: 'Part I: Dry Farming, Steel Windmills & The 1886–87 Great Die-Up', rectoSubtitle: 'Part II: 1879 Kansas Exodusters, 1893 Oklahoma Run & Frontier Closure', rectoAnchor: 'The 1886–87 winter ended unfenced open-range cattle empires just as dry farming, 40,000 Black Exodusters, and massive Oklahoma Land Runs closed the American frontier.', densityClass: 'spread-density-medium' },
  { num: 10, ktCode: 'KT 3.2', ktGroup: 'KEY TOPIC 3 (c1876–c1895)', title: 'Sheriffs, Billy the Kid, OK Corral & the Johnson County War', shortTitle: 'OK Corral & Johnson County War', enquiryQuestion: 'Why did rivalries between cattle barons and small settlers spark Tombstone and Johnson County violence?', versoSubtitle: 'Part I: Billy the Kid, Pat Garrett & Tombstone’s OK Corral (1881)', rectoSubtitle: 'Part II: Cattle Barons vs Homesteaders in the Johnson County War (1892)', rectoAnchor: 'Late-frontier bloodshed stemmed from corrupt economic rings and partisan lawmen, culminating in Johnson County citizens defeating 50 WSGA cattle-baron Invaders in 1892.', densityClass: 'spread-density-medium' },
  { num: 11, ktCode: 'KT 3.3', ktGroup: 'KEY TOPIC 3 (c1876–c1895)', title: 'Battle of the Little Bighorn (1876), Ghost Dance & Wounded Knee (1890)', shortTitle: 'Little Bighorn to Wounded Knee', enquiryQuestion: 'How did victory at the Little Bighorn in 1876 lead to Wounded Knee by 1890?', versoSubtitle: 'Part I: Black Hills Gold & Indigenous Triumph at Greasy Grass (June 1876)', rectoSubtitle: 'Part II: Winter Subjugation, Ghost Dance Revival & Wounded Knee Massacre (1890)', rectoAnchor: 'Defeating Custer shocked Centennial America into waging relentless winter campaigns that seized Pahá Sápa and culminated in the 1890 Wounded Knee Massacre.', densityClass: 'spread-density-dense' },
  { num: 12, ktCode: 'KT 3.4', ktGroup: 'KEY TOPIC 3 (c1876–c1895)', title: 'Extermination of the Buffalo, Reservations & the Dawes Act (1887)', shortTitle: 'Buffalo Slaughter & Dawes Act', enquiryQuestion: 'How did buffalo extermination, reservations, and the 1887 Dawes Act destroy Plains independence?', versoSubtitle: 'Part I: Commercial Hide Hunting (1871–83), Reservation Rations & Indian Police', rectoSubtitle: 'Part II: Carlisle Boarding School & The Dawes General Allotment Act (1887)', rectoAnchor: 'Wiping out the buffalo starved bands onto policed reservations, where boarding schools suppressed languages and 1887 Dawes allotments stripped away half of remaining Indigenous land.', densityClass: 'spread-density-medium' },
];

function buildQuizQuestionsFromUnit(unitData) {
  const out = {};
  for (let c = 0; c < 6; c++) {
    const lA = unitData.lessons[c * 2];
    const lB = unitData.lessons[c * 2 + 1];
    const pick5 = (l) =>
      (l.quiz || [])
        .slice(0, 5)
        .map((q) => String(q.question || q.q || '').trim());
    out['card' + (c + 1)] = [...pick5(lA), ...pick5(lB)];
  }
  return out;
}

function generateInsideFrontCover(unitData) {
  const specData = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', 'paper2_p3_american_west.json'), 'utf8'),
  );
  const ktTitles = [
    'The Early Settlement of the West, c1835–c1862',
    'Development of the Plains, c1862–c1876',
    'Later Developments in the West, c1876–c1895',
  ];
  const ktDescriptors = [
    [
      'Indigenous social & tribal structures, buffalo survival, tipi/travois life & sacred beliefs about land and war.',
      'Factors encouraging migration (1837 depression, Manifest Destiny), Oregon Trail, Donner Party, Gold Rush & Mormons.',
      'Early Plains farming problems (drought, sod, grasshoppers) alongside Gold Rush mining-camp lawlessness & vigilantes.',
      'Erosion of the 1834 Permanent Indian Frontier, Indian Appropriations Act & First Fort Laramie Treaty (1851).',
    ],
    [
      'Pacific Railroad Act (1862), Homestead Act (1862), Timber Culture Act (1873) & wind-pump/barbed-wire farming solutions.',
      'Growth of the cattle industry (Goodnight-Loving, McCoy’s Abilene, Iliff’s open range), cowboys & homesteader clashes.',
      'Law & order in rail towns and cow towns (Abilene, Dodge City), gun bans, Wild Bill Hickok, Pinkertons & Bass Reeves.',
      'Plains Wars & changing Indigenous lives: Little Crow’s War (1862), Sand Creek (1864), Red Cloud’s War & 1868 Treaty.',
    ],
    [
      'Dry farming, 1886–87 Great Die-Up ending the open range, 1879 Kansas Exodusters & 1893 Oklahoma Land Rush.',
      'Later frontier law & order: Billy the Kid, Wyatt Earp & Tombstone’s OK Corral (1881), and the Johnson County War (1892).',
      'Black Hills gold, Battle of the Little Bighorn (1876), winter subjugation, Ghost Dance & Wounded Knee Massacre (1890).',
      'Extermination of the buffalo (1871–83), reservation rations, Carlisle School & the 1887 Dawes Allotment Act.',
    ],
  ];
  let html = '';
  for (let ktIdx = 0; ktIdx < 3; ktIdx++) {
    const ktNum = ktIdx + 1;
    const ktLessons = unitData.lessons.slice(ktIdx * 4, ktIdx * 4 + 4);
    const rowsHtml = ktLessons
      .map((l, idx) => {
        const globalIdx = ktIdx * 4 + idx;
        const ed = ENQUIRY_EDITORIAL[globalIdx];
        const startP = globalIdx * 2 + 4;
        const pages = 'Spread ' + (globalIdx + 1) + ' &bull; pp. ' + startP + '–' + (startP + 1);
        const specPoint = (ktDescriptors[ktIdx] && ktDescriptors[ktIdx][idx]) || l.enquiry;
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
          <span class="ikt-badge">KEY TOPIC ${ktNum}</span>
          <span class="ikt-title">${ktTitles[ktIdx].toUpperCase()}</span>
        </div>
        <div class="inside-kt-rows">${rowsHtml}</div>
      </div>`;
  }
  return html;
}

function buildAwTextbookHtml() {
  const unitData = loadAwData();
  const coverImgData = getBase64Image('/images/american_west/unit_cover_promontory_1869.jpg');
  const insideCoverHtml = generateInsideFrontCover(unitData);
  const QUIZ_QUESTIONS = buildQuizQuestionsFromUnit(unitData);

  const coverTocHtml = ENQUIRY_EDITORIAL.map((ed, idx) => {
    const pStart = idx * 2 + 4;
    return `
      <div class="aw-cov-enq-card" style="background: rgba(255,255,255,0.96); color: #0f172a; border-radius: 3px; border-left: 3px solid #b45309; padding: 3.5px 6px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 4px;">
          <span class="aw-cov-enq-title" style="font-family: var(--font-sans); font-size: 6.4pt; font-weight: 800; color: #0f172a;">${ed.ktCode}: ${esc(ed.shortTitle)}</span>
          <span style="font-family: var(--font-sans); font-size: 5.5pt; font-weight: 700; color: #78350f; white-space: nowrap;">pp. ${pStart}–${pStart + 1}</span>
        </div>
        <div class="aw-cov-enq-q" style="font-family: var(--font-body); font-style: italic; font-size: 5.8pt; color: #334155; line-height: 1.18; margin-top: 1px;">${esc(ed.enquiryQuestion)}</div>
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
        ref: num + '.' + (bIdx + 1),
        date,
        title: rawTitle,
        paras: extractParagraphs(b.text),
        question,
      };
    });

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
        <span class="rh-left">THE AMERICAN WEST (c1835&ndash;c1895) &bull; ${config.ktGroup}</span>
        <span class="rh-right">${config.ktCode} &bull; PART I</span>
      </header>
      <div class="enquiry-title-banner">
        <div class="enquiry-meta-row">
          <span class="enquiry-badge">${config.ktCode} &bull; ENQUIRY ${String(num).padStart(2, '0')} &bull; GCSE OPTION P3</span>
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
        <span>HistoryStep &bull; The American West (c1835&ndash;c1895) &bull; Enquiry ${String(num).padStart(2, '0')} Part I</span>
        <span class="page-num">Page ${versoPage} / 28</span>
      </footer>
    </div>

    <div class="a4-page recto textbook-page ${config.densityClass}" data-page="${rectoPage}" id="page-${rectoPage}">
      <header class="page-running-header">
        <span class="rh-left">THE AMERICAN WEST (c1835&ndash;c1895)</span>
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
        <span>HistoryStep &bull; The American West (c1835&ndash;c1895) &bull; Enquiry ${String(num).padStart(2, '0')} Part II</span>
        <span class="page-num">Page ${rectoPage} / 28</span>
      </footer>
    </div>`;
  });

  const quizCardsConfig = [
    { num: 1, range: 'pp. 4–7 • Ref [1.1]–[2.5]', title: 'PLAINS NATIONS & MIGRATION', qKey: 'card1' },
    { num: 2, range: 'pp. 8–11 • Ref [3.1]–[4.5]', title: 'LAWLESSNESS & 1851 TREATIES', qKey: 'card2' },
    { num: 3, range: 'pp. 12–15 • Ref [5.1]–[6.5]', title: 'RAILROADS, HOMESTEADS & CATTLE', qKey: 'card3' },
    { num: 4, range: 'pp. 16–19 • Ref [7.1]–[8.5]', title: 'COW TOWNS & PLAINS WARS (1862–68)', qKey: 'card4' },
    { num: 5, range: 'pp. 20–23 • Ref [9.1]–[10.5]', title: 'END OF OPEN RANGE & RANGE WARS', qKey: 'card5' },
    { num: 6, range: 'pp. 24–27 • Ref [11.1]–[12.5]', title: 'LITTLE BIGHORN, DAWES & WOUNDED KNEE', qKey: 'card6' },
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
  <title>The American West, c1835–c1895 &bull; 28-Page Master Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    /* =========================================================
       MASTER COLOR PALETTE & TYPOGRAPHIC DESIGN TOKENS
       ========================================================= */
    :root {
      --font-display: 'Cinzel', Georgia, serif;
      --font-body: 'Lora', Georgia, serif;
      --font-synopsis: 'Playfair Display', Georgia, serif;
      --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      
      --cme-gold: #c5a059;
      --cme-gold-dark: #9a7b3c;
      --cme-navy: #0f172a;
      --cme-blue-accent: #1e3a8a;
      --cme-terracotta: #991b1b;
      --cme-slate-ink: #1e293b;
      --cme-border: #cbd5e1;
      --cme-parchment: #fdfbf7;
      --cme-sand: #f8fafc;
    }

    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    @page {
      size: 210mm 297mm;
      margin: 0;
    }

    html, body {
      width: 210mm;
      background: #f1f5f9;
      color: var(--cme-slate-ink);
      font-family: var(--font-body);
      font-size: 11.5pt;
      line-height: 1.58;
      -webkit-font-smoothing: antialiased;
    }

    .a4-page {
      width: 210mm;
      height: 297mm;
      max-height: 297mm;
      position: relative;
      background: #ffffff;
      padding: 11mm 15mm 9mm 15mm;
      margin: 0 auto 12mm auto;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
      break-after: page;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
    }

    @media print {
      body {
        background: transparent;
      }
      .a4-page {
        margin: 0;
        box-shadow: none;
      }
    }

    /* RUNNING HEADERS & FOOTERS */
    .page-running-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1.5px solid var(--cme-navy);
      padding-bottom: 1.8mm;
      margin-bottom: 2.2mm;
      font-family: var(--font-sans);
      font-size: 6.8pt;
      font-weight: 700;
      color: var(--cme-navy);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    .page-running-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid #cbd5e1;
      padding-top: 1.5mm;
      margin-top: 1.5mm;
      font-family: var(--font-sans);
      font-size: 6.6pt;
      font-weight: 600;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .page-num {
      font-weight: 800;
      color: var(--cme-navy);
      font-size: 7.2pt;
    }

    /* =========================================================
       PAGE 1: MASTER FRONT COVER
       ========================================================= */
    .front-cover {
      background: linear-gradient(145deg, #0b1329 0%, #0f172a 50%, #1e293b 100%);
      color: #ffffff;
      padding: 10mm 15mm 8mm 15mm !important;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .cover-top-masthead {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.2);
      padding-bottom: 1.5mm;
      font-family: var(--font-sans);
    }

    .masthead-title {
      font-size: 7.6pt;
      font-weight: 800;
      letter-spacing: 0.10em;
      color: #ffffff;
      text-transform: uppercase;
    }

    .masthead-badge {
      background: rgba(255, 255, 255, 0.15);
      color: #ffffff;
      font-size: 7.5pt;
      font-weight: 700;
      padding: 1.5px 6px;
      border-radius: 2px;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }

    .cover-title-group {
      text-align: center;
      margin-top: 1.2mm;
      margin-bottom: 1.2mm;
    }

    .cover-spec-pill {
      display: inline-block;
      background: rgba(255, 255, 255, 0.15);
      color: #e2e8f0;
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 700;
      letter-spacing: 0.08em;
      padding: 1.5px 8px;
      border-radius: 12px;
      margin-bottom: 2px;
      text-transform: uppercase;
    }

    .cover-title-group h1 {
      font-family: var(--font-display);
      font-size: 19.5pt;
      font-weight: 900;
      color: #ffffff;
      letter-spacing: 0.04em;
      line-height: 1.1;
      text-transform: uppercase;
      margin-bottom: 0.8mm;
    }

    .cover-title-group p {
      font-family: var(--font-synopsis);
      font-style: italic;
      font-size: 8.8pt;
      color: #cbd5e1;
    }

    .cover-hero-artwork-frame {
      display: flex;
      flex-direction: column;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 4px;
      overflow: hidden;
      background: #000000;
      margin-bottom: 3mm;
    }

    .cover-hero-img-box {
      width: 100%;
      height: 144mm;
      overflow: hidden;
    }

    .cover-hero-img-box img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 25%;
      display: block;
    }

    .cover-hero-caption {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      color: #94a3b8;
      background: #0b1329;
      padding: 2.5px 8px;
      text-align: center;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      font-style: italic;
    }

    .cover-synopsis-card {
      background: #fdfbf7;
      color: #1e293b;
      border-left: 4px solid var(--cme-blue-accent);
      border-radius: 4px;
      padding: 13px 16px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.25);
      margin-bottom: 3.5mm;
    }

    .cover-synopsis-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 2.5px;
    }

    .cover-synopsis-badge {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 800;
      color: var(--cme-navy);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .cover-synopsis-tag {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 700;
      color: var(--cme-terracotta);
      letter-spacing: 0.04em;
    }

    .cover-synopsis-body p {
      font-family: var(--font-body);
      font-size: 8.8pt;
      line-height: 1.50;
      color: #1e293b;
      margin-bottom: 5px;
      text-align: justify;
    }

    .cover-synopsis-body p:last-child {
      margin-bottom: 0;
    }

    .cover-curriculum-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 3px;
      padding: 4.5px 14px;
      font-family: var(--font-sans);
      font-size: 6.2pt;
      color: #cbd5e1;
      white-space: nowrap;
      margin-bottom: 2.5mm;
    }

    .ccs-item {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .ccs-code {
      font-weight: 800;
      color: #93c5fd;
      background: rgba(147, 197, 253, 0.15);
      padding: 1px 4px;
      border-radius: 2px;
    }

    .ccs-divider {
      color: rgba(255, 255, 255, 0.3);
    }

    .cover-footer-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid rgba(255, 255, 255, 0.15);
      padding-top: 1.5mm;
      font-family: var(--font-sans);
      font-size: 5.4pt;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      white-space: nowrap;
    }

    /* =========================================================
       PAGE 2: INSIDE FRONT COVER SPECIFICATION DIRECTORY
       ========================================================= */
    .inside-cover-page {
      padding: 10mm 15mm 8mm 15mm !important;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
    }

    .inside-cover-header-strip {
      border-bottom: 2px solid var(--cme-navy);
      padding-bottom: 1.8mm;
      margin-bottom: 3.0mm;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }

    .ichs-title-group h2 {
      font-family: var(--font-display);
      font-size: 11pt;
      font-weight: 800;
      color: var(--cme-navy);
      text-transform: uppercase;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    .ichs-title-group p {
      font-family: var(--font-sans);
      font-size: 6.8pt;
      color: var(--cme-terracotta);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-top: 1px;
      white-space: nowrap;
    }

    .ichs-badge {
      font-family: var(--font-sans);
      font-size: 6.0pt;
      font-weight: 800;
      color: #ffffff;
      background: var(--cme-navy);
      padding: 2px 7px;
      border-radius: 2px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    .inside-cover-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 8px;
      min-height: 0;
    }

    .inside-kt-group {
      margin-bottom: 0;
    }

    .inside-kt-group:last-child {
      margin-bottom: 0;
    }

    .inside-kt-header {
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      border-left: 3.5px solid var(--cme-navy);
      padding: 2.2px 8px;
      margin-bottom: 3px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .ikt-badge {
      font-family: var(--font-sans);
      font-size: 7.2pt;
      font-weight: 800;
      color: var(--cme-navy);
      letter-spacing: 0.04em;
    }

    .ikt-title {
      font-family: var(--font-display);
      font-size: 8.6pt;
      font-weight: 700;
      color: var(--cme-navy);
    }

    .inside-kt-rows {
      display: flex;
      flex-direction: column;
      gap: 3.5px;
    }

    .inside-spec-row {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-left: 2.5px solid var(--cme-blue-accent);
      padding: 3.5px 8px;
      border-radius: 3px;
    }

    .isr-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 1.5px;
    }

    .isr-left {
      display: flex;
      align-items: baseline;
      gap: 7px;
      flex: 1;
      min-width: 0;
    }

    .isr-code {
      font-family: var(--font-sans);
      font-size: 7.6pt;
      font-weight: 800;
      color: var(--cme-blue-accent);
      white-space: nowrap;
    }

    .isr-question {
      font-family: var(--font-sans);
      font-size: 8.6pt;
      font-weight: 700;
      color: #0f172a;
      white-space: nowrap;
    }

    .isr-pages {
      font-family: var(--font-sans);
      font-size: 7.0pt;
      font-weight: 700;
      color: #64748b;
      white-space: nowrap;
      margin-left: 8px;
    }

    .isr-blurb {
      font-family: var(--font-sans);
      font-size: 8.0pt;
      line-height: 1.30;
      color: #334155;
      margin: 0;
      text-align: justify;
      font-style: italic;
    }

    .isr-blurb strong {
      font-weight: 700;
      color: #0f172a;
      font-style: normal;
    }

    /* =========================================================
       PAGE 3: MASTER CHRONOLOGICAL MILESTONE SPINE
       ========================================================= */
    .spine-page {
      background: #ffffff;
      padding: 10mm 15mm 8mm 15mm !important;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
    }

    .spine-header-strip {
      border-bottom: 2px solid var(--cme-navy);
      padding-bottom: 1.8mm;
      margin-bottom: 2.2mm;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }

    .shs-title-group h2 {
      font-family: var(--font-display);
      font-size: 11pt;
      font-weight: 800;
      color: var(--cme-navy);
      text-transform: uppercase;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    .shs-title-group p {
      font-family: var(--font-sans);
      font-size: 6.8pt;
      color: var(--cme-terracotta);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-top: 1px;
      white-space: nowrap;
    }

    .shs-badge {
      font-family: var(--font-sans);
      font-size: 6.0pt;
      font-weight: 800;
      color: #ffffff;
      background: var(--cme-navy);
      padding: 2px 7px;
      border-radius: 2px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    .spine-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 5px;
      position: relative;
      min-height: 0;
    }

    .spine-container::before {
      content: '';
      position: absolute;
      left: 19.5mm;
      top: 5px;
      bottom: 5px;
      width: 1.5px;
      background: #cbd5e1;
      z-index: 1;
    }

    .spine-item {
      display: flex;
      align-items: flex-start;
      gap: 7px;
      position: relative;
      z-index: 2;
    }

    .spine-date-badge {
      width: 18mm;
      text-align: right;
      font-family: var(--font-sans);
      font-size: 7.2pt;
      font-weight: 800;
      color: var(--cme-terracotta);
      padding-top: 2px;
      flex-shrink: 0;
      white-space: nowrap;
    }

    .spine-dot {
      width: 7px;
      height: 7px;
      background: #ffffff;
      border: 2px solid var(--cme-navy);
      border-radius: 50%;
      margin-top: 4px;
      flex-shrink: 0;
      box-shadow: 0 0 0 1.5px #ffffff;
    }

    .spine-content {
      flex: 1;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-left: 2.5px solid var(--cme-navy);
      padding: 3.5px 8px;
      border-radius: 2px;
    }

    .spine-title-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 1.5px;
    }

    .spine-title {
      font-family: var(--font-sans);
      font-size: 8.0pt;
      font-weight: 800;
      color: #0f172a;
    }

    .spine-desc {
      font-family: var(--font-body);
      font-size: 7.4pt;
      line-height: 1.28;
      color: #334155;
      text-align: justify;
      margin: 0;
    }

    /* =========================================================
       PAGES 4–27: 12 ENQUIRY SPREADS (VERSO & RECTO)
       ========================================================= */
    .enquiry-title-banner {
      border-bottom: 2px solid var(--cme-navy);
      padding-bottom: 2.5mm;
      margin-bottom: 3.5mm;
    }

    .enquiry-meta-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 1.5mm;
    }

    .enquiry-badge {
      font-family: var(--font-sans);
      font-size: 6.8pt;
      font-weight: 800;
      color: var(--cme-navy);
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .enquiry-subtitle-tag {
      font-family: var(--font-sans);
      font-size: 6.8pt;
      font-weight: 700;
      color: var(--cme-terracotta);
      letter-spacing: 0.04em;
    }

    .enquiry-main-title {
      font-family: var(--font-display);
      font-size: 14.5pt;
      font-weight: 800;
      color: var(--cme-navy);
      line-height: 1.15;
      margin-bottom: 2mm;
    }

    .enquiry-question-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-left: 3.5px solid var(--cme-blue-accent);
      padding: 2.2mm 3.5mm;
      border-radius: 2px;
      display: flex;
      align-items: baseline;
      gap: 8px;
    }

    .eq-badge {
      font-family: var(--font-sans);
      font-size: 6.2pt;
      font-weight: 800;
      color: #ffffff;
      background: var(--cme-blue-accent);
      padding: 1.5px 5px;
      border-radius: 2px;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    .eq-text {
      font-family: var(--font-synopsis);
      font-style: italic;
      font-size: 9.2pt;
      font-weight: 600;
      color: var(--cme-navy);
      line-height: 1.25;
    }

    .recto-header-banner {
      border-bottom: 2px solid var(--cme-navy);
      padding-bottom: 2.5mm;
      margin-bottom: 3.5mm;
    }

    .recto-meta-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 1.5mm;
    }

    .recto-part-tag {
      font-family: var(--font-sans);
      font-size: 6.8pt;
      font-weight: 800;
      color: var(--cme-terracotta);
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }

    .recto-subhead {
      font-family: var(--font-sans);
      font-size: 6.8pt;
      font-weight: 700;
      color: #475569;
    }

    .recto-anchor-box {
      background: var(--cme-parchment);
      border: 1px solid #cbd5e1;
      border-left: 3.5px solid var(--cme-gold-dark);
      padding: 2.2mm 3.5mm;
      border-radius: 2px;
      display: flex;
      align-items: baseline;
      gap: 8px;
    }

    .anchor-badge {
      font-family: var(--font-sans);
      font-size: 6.2pt;
      font-weight: 800;
      color: #ffffff;
      background: var(--cme-gold-dark);
      padding: 1.5px 5px;
      border-radius: 2px;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    .anchor-text {
      font-family: var(--font-body);
      font-style: italic;
      font-size: 8.8pt;
      color: var(--cme-slate-ink);
      line-height: 1.28;
    }

    .prose-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      min-height: 0;
    }

    .prose-columns {
      column-count: 2;
      column-gap: 8mm;
      column-fill: balance;
      text-align: justify;
      hyphens: auto;
    }

    .narrative-block {
      break-inside: auto;
      margin-bottom: 3.5mm;
    }

    .block-header {
      break-after: avoid;
      break-inside: avoid;
      display: flex;
      align-items: baseline;
      gap: 5px;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 1.2px;
      margin-bottom: 2mm;
    }

    .block-ref {
      font-family: var(--font-sans);
      font-size: 6.8pt;
      font-weight: 800;
      color: #ffffff;
      background: var(--cme-navy);
      padding: 1px 4.5px;
      border-radius: 2px;
      white-space: nowrap;
    }

    .block-date {
      font-family: var(--font-sans);
      font-size: 6.6pt;
      font-weight: 700;
      color: var(--cme-terracotta);
      white-space: nowrap;
    }

    .block-title {
      font-family: var(--font-display);
      font-size: 8.6pt;
      font-weight: 700;
      color: var(--cme-navy);
      line-height: 1.15;
    }

    .prose-p {
      font-family: var(--font-body);
      font-size: 11.5pt;
      line-height: 1.58;
      color: var(--cme-slate-ink);
      margin-bottom: 2.8mm;
      text-align: justify;
      hyphens: auto;
      orphans: 2;
      widows: 2;
    }

    .prose-p:last-child {
      margin-bottom: 0;
    }

    /* FLASHPOINT SUBCARDS FOR ENQUIRY 1 RECTO */
    .flashpoints-subcard-grid {
      display: block;
    }

    .flashpoint-subcard {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 3px solid var(--cme-navy);
      padding: 2.5mm 3.5mm;
      border-radius: 2px;
      break-inside: avoid;
      margin-bottom: 3mm;
    }

    .subcard-header {
      display: flex;
      align-items: baseline;
      gap: 6px;
      margin-bottom: 1mm;
    }

    .subcard-ref {
      font-family: var(--font-sans);
      font-size: 6.4pt;
      font-weight: 800;
      color: var(--cme-blue-accent);
    }

    .subcard-title {
      font-family: var(--font-display);
      font-size: 8.2pt;
      font-weight: 700;
      color: var(--cme-navy);
    }

    .flashpoint-subcard .prose-p {
      font-size: 10.5pt;
      line-height: 1.45;
      margin-bottom: 0;
    }

    /* =========================================================
       PAGE 28: MASTER KNOWLEDGE RETRIEVAL QUIZ (BACK COVER)
       ========================================================= */
    .quiz-page {
      padding: 10mm 15mm 8mm 15mm !important;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .quiz-top-masthead {
      border-bottom: 2px solid var(--cme-navy);
      padding-bottom: 1.8mm;
      margin-bottom: 2mm;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }

    .qtm-title-group h2 {
      font-family: var(--font-display);
      font-size: 13pt;
      font-weight: 900;
      color: var(--cme-navy);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .qtm-title-group p {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      color: var(--cme-terracotta);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-top: 1px;
    }

    .qtm-badge {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 800;
      color: #ffffff;
      background: var(--cme-navy);
      padding: 2px 7px;
      border-radius: 2px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .quiz-instructions-banner {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 3px solid var(--cme-blue-accent);
      padding: 1.5mm 3mm;
      border-radius: 2px;
      font-family: var(--font-sans);
      font-size: 7.5pt;
      line-height: 1.24;
      color: #334155;
      margin-bottom: 1.6mm;
    }

    .quiz-instructions-banner strong {
      color: var(--cme-navy);
    }

    .quiz-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      grid-template-rows: repeat(3, 1fr);
      gap: 2.2mm 10px;
      flex: 1;
      min-height: 0;
    }

    .quiz-card {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-top: 2.5px solid var(--cme-navy);
      border-radius: 3px;
      padding: 1.8mm 2.8mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .quiz-card-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 0.6mm;
      margin-bottom: 1mm;
    }

    .quiz-card-title {
      font-family: var(--font-display);
      font-size: 7.5pt;
      font-weight: 800;
      color: var(--cme-navy);
      letter-spacing: 0.04em;
    }

    .quiz-card-range {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 700;
      color: #64748b;
    }

    .quiz-card-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      flex: 1;
      gap: 1.0px;
    }

    .quiz-q-item {
      display: flex;
      align-items: baseline;
      gap: 3px;
      font-size: 7.5pt;
      line-height: 1.14;
      color: #1e293b;
    }

    .q-num {
      font-weight: 700;
      color: #475569;
      min-width: 14px;
      text-align: right;
    }

    .q-text {
      flex: 1;
    }

    .spread-stage-q {
      break-inside: avoid;
      break-before: avoid;
      background: #f8fafc;
      border-left: 2.5px solid var(--accent-primary, #1e3a5f);
      padding: 2.5px 6px;
      margin: 3.5px 0 0 0;
      border-radius: 0 3px 3px 0;
      display: flex;
      align-items: baseline;
      gap: 4.5px;
      line-height: 1.22;
    }

    .spread-stage-q .sq-kicker {
      font-family: 'Inter', sans-serif;
      font-size: 5.8pt;
      font-weight: 900;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--accent-primary, #1e3a5f);
      background: #e2e8f0;
      padding: 0.8px 3.8px;
      border-radius: 2px;
      flex-shrink: 0;
    }

    .spread-stage-q .sq-text {
      font-family: 'Inter', sans-serif;
      font-size: 7.5pt;
      font-weight: 700;
      color: #0f172a;
      line-height: 1.22;
      text-align: left;
    }
  </style>
</head>
<body>
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead">
      <span class="masthead-title">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="masthead-badge">KEY STAGE 4 &bull; PEARSON EDEXCEL GCSE OPTION P3</span>
    </header>
    <div class="cover-title-group">
      <span class="cover-spec-pill">c1835 – c1895 &bull; Pearson Edexcel GCSE (9–1) History (1HI0/P3)</span>
      <h1>The American West</h1>
      <p>Indigenous Plains Nations &bull; Overland Migration &bull; Railroads &amp; Ranching &bull; Conquest of the Frontier</p>
    </div>
    <div style="display: grid; grid-template-columns: 82mm 1fr; gap: 10px; align-items: stretch; margin-bottom: 2.5mm;">
      <div class="cover-hero-artwork-frame" style="margin-bottom: 0;">
        <div class="cover-hero-img-box" style="height: 76mm; background: #0c0a09;">
          <img src="${coverImgData}" alt="Joining of the Rails at Promontory Summit, Utah (10 May 1869)" style="object-fit: contain; width: 100%; height: 100%;">
        </div>
        <div class="cover-hero-caption">
          Plate I: East and West Shaking Hands at Laying Last Rail, Promontory Summit, Utah (10 May 1869), photographed by Andrew J. Russell. Yale University Libraries (Public Domain).
        </div>
      </div>
      <div class="cover-synopsis-card" style="margin-bottom: 0; justify-content: center;">
        <div class="cover-synopsis-header">
          <span class="cover-synopsis-badge">HISTORICAL OVERVIEW &bull; c1835–c1895</span>
          <span class="cover-synopsis-tag">PLAINS, RAILS &amp; SOVEREIGNTY</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>
            In 1835, vast herds of buffalo sustained Lakota, Cheyenne, and Plains Indigenous nations across unfenced grasslands promised permanently behind the 95th meridian. Within two generations, overland Oregon Trail wagons, Mormon pioneers, California Forty-Niners, transcontinental railroads, open-range cattle barons, Black Exodusters, and 160-acre homesteaders transformed the heart of North America.
          </p>
          <p>
            Every mile of track and barbed wire intensified a profound clash of worldviews over sacred land, law, and survival—from broken Fort Laramie treaties, Sand Creek, and Little Bighorn (Greasy Grass) to Tombstone, Johnson County, the extermination of the buffalo, Dawes allotments, and Wounded Knee. Read all twelve canonical enquiries in unbroken narrative prose.
          </p>
        </div>
      </div>
    </div>
    <div id="cover-enquiries-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px 6px; flex: 1; min-height: 0; align-content: space-between; margin-bottom: 2mm;">
      ${coverTocHtml}
    </div>
    <footer class="cover-footer-meta">
      <span>Page 1 &bull; Master Cover</span>
      <span>HistoryStep &bull; Classroom Textbook</span>
      <span>Course Specification &amp; Disciplinary Directory &bull; Inside Front Cover (p. 2)</span>
    </footer>
  </div>

  <div class="a4-page inside-cover-page" id="page-2" data-page="2">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">PEARSON EDEXCEL GCSE (9–1) HISTORY &bull; OPTION P3</span>
      <span class="header-right">INSIDE FRONT COVER &bull; PAGE 2</span>
    </header>
    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 12 Canonical Lessons (Key Topics 1–3) &bull; Option P3 (1HI0/P3)</p>
      </div>
      <span class="ichs-badge">Official Specification Alignment</span>
    </div>
    <div class="inside-cover-content">${insideCoverHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; The American West (c1835&ndash;c1895) &bull; Course Specification &amp; Disciplinary Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">PEARSON EDEXCEL GCSE (9–1) HISTORY &bull; OPTION P3</span>
      <span class="header-right">CHRONOLOGICAL SPINE &bull; PAGE 3</span>
    </header>
    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>16 Defining Turning Points &amp; Causal Dominoes (1834–1893) &bull; Advance Organizer</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>
    <div class="spine-container">${milestoneItemsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; The American West (c1835&ndash;c1895) &bull; Master Chronological Milestone Spine</span>
      <span class="page-num">Page 3 / 28</span>
    </footer>
  </div>

  ${spreadsHtml}

  <div class="a4-page quiz-page" id="page-28" data-page="28">
    <header class="quiz-top-masthead">
      <div class="qtm-title-group">
        <h2>MASTER KNOWLEDGE RETRIEVAL QUIZ</h2>
        <p>60 Essential Recall Questions &bull; The American West (c1835–c1895)</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>
    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work systematically with a study partner or complete solo in your revision notebook. Each topic card targets 10 core specification facts, individuals, and turning points. Cross-referenced paragraph codes cite the exact narrative blocks where each answer is explained. <em>(Zero answers printed.)</em>
    </div>
    <div class="quiz-grid">${quizCardsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; The American West (c1835&ndash;c1895) &bull; Master Knowledge Retrieval Quiz</span>
      <span class="page-num">Page 28 / 28</span>
    </footer>
  </div>

  <script>
    // Browser auto-fit algorithms
    function autoFitCoverEnquiries() {
      const page = document.querySelector('#page-1');
      const grid = document.querySelector('#cover-enquiries-grid');
      const footer = page ? page.querySelector('.cover-footer-meta') : null;
      if (!page || !grid || !footer) return;
      const cards = Array.from(grid.querySelectorAll('.aw-cov-enq-card'));
      const titles = Array.from(grid.querySelectorAll('.aw-cov-enq-title'));
      const qs = Array.from(grid.querySelectorAll('.aw-cov-enq-q'));
      let fs = 6.5;
      let pad = 3.5;
      let gap = 4.0;
      const apply = (f, p, g) => {
        grid.style.gap = g.toFixed(1) + 'px 6px';
        cards.forEach(c => { c.style.padding = p.toFixed(1) + 'px 6px'; });
        titles.forEach(t => { t.style.fontSize = f.toFixed(2) + 'pt'; });
        qs.forEach(q => { q.style.fontSize = (f - 0.65).toFixed(2) + 'pt'; });
      };
      apply(fs, pad, gap);
      while ((page.scrollHeight > page.clientHeight || grid.getBoundingClientRect().bottom > footer.getBoundingClientRect().top - 6) && fs > 5.0) {
        fs -= 0.1;
        pad = Math.max(1.8, pad - 0.15);
        gap = Math.max(2.0, gap - 0.2);
        apply(fs, pad, gap);
      }
    }
    function autoFitCoverBlurb() {
      const page = document.querySelector('#page-1');
      const body = document.querySelector('#cover-synopsis-body');
      if (!page || !body) return;

      let fs = 8.8;
      while (page.scrollHeight > page.clientHeight && fs > 6.0) {
        fs -= 0.1;
        body.querySelectorAll('p').forEach(p => {
          p.style.fontSize = fs.toFixed(1) + 'pt';
          p.style.lineHeight = '1.38';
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

      // Ensure natural vertical flow without artificial space-between voids
      content.style.justifyContent = 'flex-start';
      page.style.justifyContent = 'flex-start';

      const footerTop = footer.getBoundingClientRect().top;
      function getLastBottom() {
        const last = page.querySelector('.inside-kt-group:last-child .inside-spec-row:last-child') || page.querySelector('.inside-spec-row:last-child');
        return last ? last.getBoundingClientRect().bottom : 0;
      }

      let fs = 8.0;
      let padY = 3.6;
      let rowGap = 3.5;
      let groupGap = 8.0;

      function applyStyles(testFs, testPadY, testRowGap, testGroupGap) {
        content.style.gap = testGroupGap.toFixed(1) + 'px';
        page.querySelectorAll('.inside-kt-rows').forEach(r => {
          r.style.gap = testRowGap.toFixed(1) + 'px';
        });
        rows.forEach(r => {
          r.style.padding = testPadY.toFixed(1) + 'px 8px';
        });
        blurbs.forEach(b => {
          b.style.fontSize = testFs.toFixed(2) + 'pt';
          b.style.lineHeight = '1.30';
        });
        questions.forEach(q => q.style.fontSize = (testFs + 0.8).toFixed(2) + 'pt');
        codes.forEach(c => c.style.fontSize = (testFs).toFixed(2) + 'pt');
        pages.forEach(p => p.style.fontSize = (testFs - 0.6).toFixed(2) + 'pt');
        ktTitles.forEach(t => t.style.fontSize = (testFs + 0.8).toFixed(2) + 'pt');
        ktBadges.forEach(b => b.style.fontSize = (testFs - 0.6).toFixed(2) + 'pt');
      }

      applyStyles(fs, padY, rowGap, groupGap);

      // 1. Scale down if overflowing
      while ((page.scrollHeight > page.clientHeight || getLastBottom() > footerTop - 8) && fs > 6.0) {
        fs -= 0.1;
        padY = Math.max(2.0, padY - 0.1);
        rowGap = Math.max(2.0, rowGap - 0.1);
        groupGap = Math.max(5.0, groupGap - 0.2);
        applyStyles(fs, padY, rowGap, groupGap);
      }

      // 2. Scale up if generous clearance
      let clearance = footerTop - getLastBottom();
      if (clearance > 14 && page.scrollHeight <= page.clientHeight) {
        let bestFs = fs;
        let bestPadY = padY;
        let bestRowGap = rowGap;
        let bestGroupGap = groupGap;

        for (let testFs = fs + 0.1; testFs <= 8.6; testFs += 0.1) {
          const testPadY = padY + (testFs - fs) * 0.5;
          const testRowGap = rowGap + (testFs - fs) * 0.4;
          const testGroupGap = groupGap + (testFs - fs) * 0.8;
          applyStyles(testFs, testPadY, testRowGap, testGroupGap);

          if (getLastBottom() <= footerTop - 8 && page.scrollHeight <= page.clientHeight) {
            bestFs = testFs;
            bestPadY = testPadY;
            bestRowGap = testRowGap;
            bestGroupGap = testGroupGap;
          } else {
            break;
          }
        }
        applyStyles(bestFs, bestPadY, bestRowGap, bestGroupGap);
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
      function getLastBottom() {
        const last = page.querySelector('.spine-item:last-child');
        return last ? last.getBoundingClientRect().bottom : 0;
      }

      function apply(fs, gap, padY) {
        spineContainer.style.gap = gap.toFixed(1) + 'px';
        descs.forEach(d => {
          d.style.fontSize = fs.toFixed(1) + 'pt';
          d.style.lineHeight = '1.28';
        });
        titles.forEach(t => t.style.fontSize = (fs + 0.6).toFixed(1) + 'pt');
        badges.forEach(b => b.style.fontSize = (fs - 0.2).toFixed(1) + 'pt');
        contents.forEach(c => {
          c.style.paddingTop = padY.toFixed(1) + 'px';
          c.style.paddingBottom = padY.toFixed(1) + 'px';
        });
      }

      let fs = 7.4;
      let gap = 5.0;
      let padY = 3.5;
      apply(fs, gap, padY);

      // 1. Scale down if overflowing
      while ((page.scrollHeight > page.clientHeight || getLastBottom() > footerTop - 6) && fs > 6.0) {
        fs -= 0.1;
        gap = Math.max(2.5, gap - 0.2);
        padY = Math.max(1.8, padY - 0.15);
        apply(fs, gap, padY);
      }

      // 2. Scale up if room permits to maximize legibility and fill space evenly
      let clearance = footerTop - getLastBottom();
      if (clearance > 12 && page.scrollHeight <= page.clientHeight) {
        let bestFs = fs;
        let bestGap = gap;
        let bestPadY = padY;
        for (let testFs = fs + 0.1; testFs <= 8.8; testFs += 0.1) {
          const testGap = gap + (testFs - fs) * 0.9;
          const testPadY = padY + (testFs - fs) * 0.4;
          apply(testFs, testGap, testPadY);

          if (getLastBottom() <= footerTop - 8 && page.scrollHeight <= page.clientHeight) {
            bestFs = testFs;
            bestGap = testGap;
            bestPadY = testPadY;
          } else {
            break;
          }
        }
        apply(bestFs, bestGap, bestPadY);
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
        if (pageNum >= 4 && pageNum <= 27) {
          const prose = page.querySelector('.prose-columns');
          if (!prose) return;
          const paragraphs = Array.from(page.querySelectorAll('.prose-p'));
          const blocks = Array.from(page.querySelectorAll('.narrative-block, .flashpoint-subcard'));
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

          // 1. Deterministic upward search from 11.5pt to 14.6pt (100% idempotent)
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
            } else {
              break;
            }
          }

          // 2. Downward fallback ONLY if 11.5pt fails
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

            // 3. Micro-tuner Stage 1: spacing/line-height up to clearance <= 28px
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

            // 4. Micro-tuner Stage 2: Sparse-Page Editorial Measure (ONLY if clearance > 48px)
            step = 0;
            while (step < 36) {
              const curGap = footerTop - measureLeafBottom(prose);
              if (curGap <= 42) break;
              const nextState = {
                ...bestState,
                padX: Math.min(15.5, bestState.padX + 0.45),
                colGap: Math.min(15.5, bestState.colGap + 0.25),
                padTop: Math.min(28.0, bestState.padTop + 0.8),
                lh: Math.min(2.04, bestState.lh + 0.015),
                mb: Math.min(26.0, bestState.mb + 0.45),
                blockMb: Math.min(38.0, bestState.blockMb + 0.6),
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
                // Try single-axis vertical settle if horizontal wrap caused column jump
                const vState = { ...bestState, padTop: Math.min(36.0, bestState.padTop + 1.5), blockMb: Math.min(44.0, bestState.blockMb + 1.5) };
                if (vState.padTop === bestState.padTop && vState.blockMb === bestState.blockMb) {
                  applySpread(bestState);
                  break;
                }
                applySpread(vState);
                if (fitsClean()) {
                  bestState = vState;
                } else {
                  applySpread(bestState);
                  break;
                }
              }
              step++;
            }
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
  console.log('🏛️ COMPILING UNIFIED 28-PAGE MASTER TEXTBOOK: THE AMERICAN WEST');
  console.log('================================================================\n');

  const htmlContent = buildAwTextbookHtml();
  const htmlOutputDir = path.join(ROOT_DIR, 'public', 'units', 'american_west');
  const rootHtmlOutputDir = path.join(ROOT_DIR, 'units', 'american_west');
  const pdfOutputDir = path.join(ROOT_DIR, 'public', 'pdfs');

  fs.mkdirSync(htmlOutputDir, { recursive: true });
  fs.mkdirSync(rootHtmlOutputDir, { recursive: true });
  fs.mkdirSync(pdfOutputDir, { recursive: true });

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
      // Ensure all Page 1 Cover TOC and metadata elements meet >= 7.5pt legibility gate
      const p1 = document.querySelector('#page-1');
      if (p1) {
        p1.querySelectorAll('.aw-cov-enq-title').forEach((el) => { el.style.fontSize = '7.7pt'; });
        p1.querySelectorAll('.aw-cov-enq-q').forEach((el) => { el.style.fontSize = '7.5pt'; el.style.lineHeight = '1.14'; });
        p1.querySelectorAll('.aw-cov-enq-card span').forEach((el) => {
          if (!el.classList.contains('aw-cov-enq-title')) el.style.fontSize = '7.5pt';
        });
        p1.querySelectorAll('.cover-curriculum-strip, .cover-footer-meta').forEach((el) => {
          el.style.fontSize = '7.5pt';
          el.style.whiteSpace = 'normal';
          el.style.flexWrap = 'wrap';
          el.style.gap = '3px 8px';
        });
        p1.querySelectorAll('.cover-curriculum-strip span, .cover-footer-meta span').forEach((s) => {
          s.style.whiteSpace = 'normal';
        });
        const grid = p1.querySelector('#cover-enquiries-grid');
        if (grid) grid.style.gap = '2.5px 6px';
        p1.querySelectorAll('.aw-cov-enq-card').forEach((c) => { c.style.padding = '2px 5px'; });
        const hero = p1.querySelector('.cover-hero-img-box, .cover-hero-wrap');
        const syn = p1.querySelector('.cover-synopsis-card');
        if (syn) syn.style.padding = '8px 12px';
        p1.querySelectorAll('.cover-synopsis-body p').forEach((p) => { p.style.fontSize = '9.0pt'; p.style.lineHeight = '1.34'; p.style.marginBottom = '3px'; });
        if (hero && p1.scrollHeight > p1.clientHeight) {
          hero.style.height = '62mm';
        }
      }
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
    printSpaceAuditReport(auditResults, 'american_west/textbook_UNIFIED.html');
    if (auditResults.hasErrors) {
      throw new Error('American West 28-page reprographic audit failed');
    }

    const pdfPath = path.join(pdfOutputDir, 'american_west_textbook.pdf');
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });

    const parsed = await pdfParse(fs.readFileSync(pdfPath));
    if (parsed.numpages !== 28) {
      throw new Error('Skia page count mismatch: expected 28, got ' + parsed.numpages);
    }
    console.log('✅ Compiled & Verified 28-Page Master Textbook -> ' + pdfPath);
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

module.exports = { buildAwTextbookHtml, loadAwData, main };
