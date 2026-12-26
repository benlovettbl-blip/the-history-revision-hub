/**
 * scripts/render_henry_viii_ministers_28page_master_textbook.cjs
 *
 * Compiles BOTH:
 *  1. Unified 28-Page Master Classroom Textbook -> `public/pdfs/henry_viii_ministers_textbook.pdf`
 *     (Page 1 Cover, Page 2 Spec Directory, Page 3 Zero-Maps 16-Milestone Spine, Pages 4–27 12 Pure Narrative Spreads, Page 28 60-Q Quiz)
 *  2. 3 x 12-Page Slim Key Topic Textbooks -> `public/pdfs/henry_viii_ministers_textbook_KT1..KT3.pdf`
 *     via `compile_master_textbook.cjs` (`12p_4spreads`, 20/20 verbatim block sync each, zero shared registry edits)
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
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\3ff96914-9134-41e4-8ee7-63a48f4b1feb\\scratch\\print_previews';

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
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'henry_viii_ministers.json'), 'utf8'));
}

const MILESTONE_SPINE = [
  { date: 'Apr–Jun 1509', title: 'Accession of Eighteen-Year-Old Henry VIII & Spanish Marriage', desc: 'Henry inherits £300,000, cancels 175 harsh bonds, arrests Empson and Dudley, weds Catherine of Aragon, and delegates routine paperwork.' },
  { date: '1513–1518', title: 'Wolsey’s Rise to Lord Chancellor, Cardinal & Papal Legate', desc: 'Organising the 1513 French expedition propels Ipswich butcher’s son Thomas Wolsey to supreme Church-state power and Hampton Court wealth.' },
  { date: '1518–1520', title: 'Treaty of London (1518) & Field of the Cloth of Gold (1520)', desc: 'Wolsey unites 20 Christian powers in Universal Peace and stages the £15,000 golden summit with Francis I while balancing Charles V.' },
  { date: '1515–1523', title: 'Tudor Subsidy, Star Chamber Justice & 1517 Enclosure Inquiry', desc: 'Income-assessed subsidies raise £322,000 and Star Chamber hears 120 cases yearly, while prosecuting 264 enclosing landlords alienates gentry.' },
  { date: 'Feb–May 1525', title: 'Battle of Pavia & the Amicable Grant Crisis at Lavenham', desc: 'Snubbed by Charles V after Pavia, Henry’s unparliamentary war tax triggers 4,000 Suffolk clothworkers to resist, forcing cancellation.' },
  { date: '1526–1527', title: 'Eltham Ordinances, King’s Great Matter & Sack of Rome', desc: 'Wolsey halves the Privy Chamber (1526), yet Charles V’s May 1527 Sack of Rome traps Pope Clement VII right as Henry seeks an annulment.' },
  { date: 'Jun–Oct 1529', title: 'Blackfriars Collapse, Cambrai Isolation & Fall of Wolsey', desc: 'Catherine kneels and appeals to Rome; Campeggio adjourns Blackfriars (30 July), and Boleyn/Norfolk pressure brings Wolsey’s Praemunire fall.' },
  { date: '1529–1533', title: 'Cromwell’s Rise, Restraint of Appeals & Dunstable Annulment', desc: 'Taunton MP Thomas Cromwell forces the 1532 Submission of the Clergy and 1533 Appeals Act (‘this realm is an empire’), crowning Anne Boleyn.' },
  { date: 'Mar–Nov 1534', title: 'Acts of Succession, Supremacy & Spoken-Word Treason Law', desc: 'Parliament recognises Henry unconditionally as Supreme Head of the Church of England, enforced by Cromwell’s Oath and November Treason Act.' },
  { date: '1534–1535', title: 'Execution of Barton, Carthusian Monks, Fisher & Thomas More', desc: 'Cromwell crushes Catholic dissent via Barton’s Attainder (1534) and summer 1535 executions of Charterhouse monks, Cardinal Fisher, and More.' },
  { date: '1535–1536', title: 'Valor Ecclesiasticus, Visitations & First Dissolution Act', desc: 'Valuing Church income and compiling Layton and Legh’s Compendium Compertorum enables closing ~300 lesser monasteries worth under £200.' },
  { date: '1536–1537', title: 'Fall of Anne Boleyn, Jane Seymour & Birth of Prince Edward', desc: 'After Anne’s Jan 1536 miscarriage, Cromwell’s coup executes Anne (19 May); Jane Seymour delivers Prince Edward (12 Oct 1537) and dies.' },
  { date: 'Oct 1536–37', title: 'Lincolnshire Rising & Yorkshire’s 30,000-Strong Pilgrimage of Grace', desc: 'Outnumbered Norfolk stalls Robert Aske with December promises at Doncaster; Bigod’s Jan 1537 rising lets Henry hang 178 rebels including Aske.' },
  { date: '1536–1540', title: 'Court of Augmentations, Compact Privy Council & Welsh Union', desc: 'Cromwell establishes audited revenue courts, unites Wales into shires, reorganises York’s Council of the North, and streamlines the Privy Council.' },
  { date: '1538–1539', title: 'English Great Bible vs Conservative Act of Six Articles', desc: 'Cromwell and Cranmer chain the 1539 English Great Bible in parishes and smash shrines, before Henry’s Six Articles enforce transubstantiation.' },
  { date: 'Jan–Jul 1540', title: 'Anne of Cleves Fiasco, Norfolk’s Trap & Execution of Cromwell', desc: 'Humiliated at Rochester (1 Jan), Henry turns on Cromwell as Norfolk promotes Catherine Howard; attainted Cromwell is beheaded on 28 July 1540.' },
];

const ENQUIRY_EDITORIAL = [
  { num: 1, ktCode: 'KT 1.1', ktGroup: 'KEY TOPIC 1 (1509–1529)', title: 'Tudor England in 1509 — Society, Government & the Young Henry VIII', shortTitle: '1509 Society & Young Henry', enquiryQuestion: 'What kind of kingdom did the eighteen-year-old Henry VIII inherit in April 1509, and how did he choose to rule it?', versoSubtitle: 'Part I: Great Chain of Being, Council, Chamber, Parliament & Accession', rectoSubtitle: 'Part II: Renaissance Character, Delegation & Divine-Right Sovereignty', rectoAnchor: 'Dislike of routine state paperwork alongside fierce divine-right and French war ambitions created space for towering Chief Ministers.', densityClass: 'spread-density-medium' },
  { num: 2, ktCode: 'KT 1.2', ktGroup: 'KEY TOPIC 1 (1509–1529)', title: 'Cardinal Wolsey’s Rise to Power, Domestic Reforms & the Amicable Grant', shortTitle: 'Wolsey’s Rise & Amicable Grant', enquiryQuestion: 'How did an Ipswich butcher’s son become ‘alter rex’, and how successful were Wolsey’s domestic reforms?', versoSubtitle: 'Part I: Rise to Power, Tudor Subsidy (£322k), Star Chamber & Enclosures', rectoSubtitle: 'Part II: Eltham Ordinances (1526) & Amicable Grant Resistance (1525)', rectoAnchor: 'While the Tudor subsidy and Star Chamber modernised royal administration, the 1525 Amicable Grant rising at Lavenham cracked Wolsey’s standing.', densityClass: 'spread-density-medium' },
  { num: 3, ktCode: 'KT 1.3', ktGroup: 'KEY TOPIC 1 (1509–1529)', title: 'Wolsey’s Foreign Policy — Treaty of London, Cloth of Gold & 1520s Shifts', shortTitle: 'Cloth of Gold & Foreign Policy', enquiryQuestion: 'How successfully did Wolsey steer England between Valois France and Habsburg Emperor Charles V from 1514 to 1529?', versoSubtitle: 'Part I: Early French Campaigns, 1518 Treaty of London & Cloth of Gold', rectoSubtitle: 'Part II: Pavia Snub (1525), Sack of Rome (1527) & Cambrai Isolation (1529)', rectoAnchor: 'England’s modest treasury and Antwerp trade dependence left Wolsey isolated once Charles V crushed France at Pavia and sacked Rome.', densityClass: 'spread-density-medium' },
  { num: 4, ktCode: 'KT 1.4', ktGroup: 'KEY TOPIC 1 (1509–1529)', title: 'Catherine of Aragon, the Succession, the Annulment & Wolsey’s Fall', shortTitle: 'Annulment Crisis & Wolsey’s Fall', enquiryQuestion: 'Why did Henry VIII seek an annulment by 1527, why did it stall, and why did failure destroy Cardinal Wolsey?', versoSubtitle: 'Part I: Tudor Succession, Anne Boleyn, Leviticus & Captive Clement VII', rectoSubtitle: 'Part II: Blackfriars Collapse (July 1529), Boleyn Faction & Praemunire', rectoAnchor: 'Once Charles V held Rome and Campeggio adjourned Blackfriars in July 1529, Anne Boleyn and noble rivals swiftly destroyed Wolsey.', densityClass: 'spread-density-medium' },
  { num: 5, ktCode: 'KT 2.1', ktGroup: 'KEY TOPIC 2 (1529–1540)', title: 'Thomas Cromwell’s Rise to Power, Handling the Annulment & Chief Minister', shortTitle: 'Cromwell’s Rise & Appeals Act', enquiryQuestion: 'How did a Putney blacksmith’s son solve Henry VIII’s annulment deadlock and become Chief Minister?', versoSubtitle: 'Part I: Early Career, Taunton MP, Council Seat & 1533 Appeals Statute', rectoSubtitle: 'Part II: ‘This Realm Is an Empire’ & Principal Secretary / Vicegerent', rectoAnchor: 'Shifting jurisdiction from Rome to King-in-Parliament solved the annulment in 1533 and made Principal Secretary Cromwell indispensable.', densityClass: 'spread-density-medium' },
  { num: 6, ktCode: 'KT 2.2', ktGroup: 'KEY TOPIC 2 (1529–1540)', title: 'The Fall of Anne Boleyn, Jane Seymour & Birth of Prince Edward, 1536–37', shortTitle: 'Anne Boleyn & Jane Seymour', enquiryQuestion: 'Why did Queen Anne Boleyn fall so suddenly in May 1536, and why did Jane Seymour’s brief queenship matter so deeply?', versoSubtitle: 'Part I: Jan 1536 Miscarriage, Cromwell’s Coup & Jane Seymour’s Marriage', rectoSubtitle: 'Part II: Birth of Prince Edward (Oct 1537) & Jane’s Postnatal Death', rectoAnchor: 'Jane Seymour delivered Henry’s undisputed male heir in October 1537, yet her sudden death pushed Cromwell into a fatal foreign bride search.', densityClass: 'spread-density-medium' },
  { num: 7, ktCode: 'KT 2.3', ktGroup: 'KEY TOPIC 2 (1529–1540)', title: 'Cromwell & Government — Royal Finance, the Privy Council & Parliament', shortTitle: 'Finance, Privy Council & Statute', enquiryQuestion: 'Did Thomas Cromwell carry out a ‘Tudor Revolution’ in royal finance, the Privy Council, and Parliament between 1534 and 1540?', versoSubtitle: 'Part I: First Fruits, Valor (1535), Augmentations, Privy Council & Wales', rectoSubtitle: 'Part II: Managing the Reformation Parliament & Assessing Institutional Change', rectoAnchor: 'Audited revenue courts, sovereign statute law, and a 20-man Privy Council outlived Cromwell—even while court faction still ruled Henry.', densityClass: 'spread-density-medium' },
  { num: 8, ktCode: 'KT 2.4', ktGroup: 'KEY TOPIC 2 (1529–1540)', title: 'The Cleves Marriage, the Duke of Norfolk & the Fall of Cromwell, 1538–40', shortTitle: 'Anne of Cleves & Cromwell’s Fall', enquiryQuestion: 'Why did the Anne of Cleves marriage backfire so disastrously in 1540, and how did the Duke of Norfolk destroy Thomas Cromwell?', versoSubtitle: 'Part I: Truce of Nice, Six Articles Backlash & Rochester Humiliation', rectoSubtitle: 'Part II: Norfolk, Catherine Howard, Attainder & 28 July 1540 Execution', rectoAnchor: 'Rochester wounded Henry’s vanity, allowing Norfolk and Gardiner to dangle Catherine Howard and attaint Cromwell as a Calais heretic.', densityClass: 'spread-density-medium' },
  { num: 9, ktCode: 'KT 3.1', ktGroup: 'KEY TOPIC 3 (1529–1540)', title: 'Defender of the Faith, the Break with Rome, Oaths & Treason Laws', shortTitle: 'Act of Supremacy & Treason Act', enquiryQuestion: 'Why did Pope Leo X’s ‘Defender of the Faith’ break permanently with Rome by 1534, and how did Cromwell enforce obedience?', versoSubtitle: 'Part I: 1521 Assertio, 1529–33 Campaign & 1534 Supremacy / Succession', rectoSubtitle: 'Part II: Oath of Succession, Nov 1534 Spoken Treason & Catholic Schism', rectoAnchor: 'November 1534’s unconditional Supremacy and Treason by Words policed consciences nationwide while keeping parish Latin Mass intact.', densityClass: 'spread-density-medium' },
  { num: 10, ktCode: 'KT 3.2', ktGroup: 'KEY TOPIC 3 (1529–1540)', title: 'Opposition & Doctrinal Impact — Barton, Fisher, More & Cranmer, 1533–39', shortTitle: 'More, Fisher & Great Bible', enquiryQuestion: 'Why did high-profile Catholics die opposing Supremacy, and how far did Cranmer and Cromwell reform the English Church?', versoSubtitle: 'Part I: Elizabeth Barton, Bishop Fisher, Thomas More & Charterhouse Monks', rectoSubtitle: 'Part II: Ten Articles, Royal Injunctions, 1539 Great Bible vs Six Articles', rectoAnchor: 'Executing More and Fisher cowed elite critics; by 1540 every parish held an English Great Bible yet bowed before Henry’s Catholic Mass.', densityClass: 'spread-density-medium' },
  { num: 11, ktCode: 'KT 3.3', ktGroup: 'KEY TOPIC 3 (1529–1540)', title: 'The Dissolution of the Monasteries — Role, Commissions, Winners & Losers', shortTitle: 'Dissolution of the Monasteries', enquiryQuestion: 'Why did Henry and Cromwell dissolve over 800 monasteries in five years, and who gained or lost when the abbeys fell?', versoSubtitle: 'Part I: Community Role, 1535 Visitations & 1536–40 Two-Wave Closures', rectoSubtitle: 'Part II: Crown & Gentry Beneficiaries vs Displaced Nuns, Poor & Culture', rectoAnchor: 'Seizing £1.3m in monastic lands tied gentry buyers permanently against Rome while leaving 2,000 nuns and rural paupers destitute.', densityClass: 'spread-density-medium' },
  { num: 12, ktCode: 'KT 3.4', ktGroup: 'KEY TOPIC 3 (1529–1540)', title: 'The Pilgrimage of Grace, 1536–37 — Lincolnshire, Yorkshire, Aske & Norfolk', shortTitle: 'The Pilgrimage of Grace (1536)', enquiryQuestion: 'Why did 40,000 northerners rise in autumn 1536, how close did they come to victory, and how did Henry and Norfolk crush them?', versoSubtitle: 'Part I: Religious/Economic Causes, Louth, Robert Aske & Doncaster Truce', rectoSubtitle: 'Part II: Bigod’s Jan 1537 Rising, 178 Executions & Lasting Significance', rectoAnchor: 'Outnumbered Norfolk disarmed 30,000 Pilgrims with false promises at Doncaster; Bigod’s rising then let Henry hang Aske and close every abbey.', densityClass: 'spread-density-medium' },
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
    fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', 'paper2_b3_henry_viii_ministers.json'), 'utf8'),
  );
  const ktTitles = [
    'Henry VIII and Wolsey, 1509–29',
    'Henry VIII and Cromwell, 1529–40',
    'The Reformation and its Impact, 1529–40',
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
        const specPoint = (topObj ? topObj.points.join(' • ') : l.specification_anchor).replace(
          /\bt he\b/gi,
          (m) => (m[0] === 'T' ? 'The' : 'the'),
        );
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

function extractTemplateParts() {
  const awSrc = fs.readFileSync(path.join(__dirname, 'render_american_west_28page_master_textbook.cjs'), 'utf8');
  const styleMatch = awSrc.match(/<style>[\s\S]*?<\/style>/);
  const scriptMatch = awSrc.match(/<script>[\s\S]*?<\/script>/);
  if (!styleMatch || !scriptMatch) throw new Error('Could not extract CSS/JS from 28p master textbook template');
  return { styleBlock: styleMatch[0], scriptBlock: scriptMatch[0] };
}

function buildH8TextbookHtml() {
  const unitData = loadUnitData();
  const { styleBlock, scriptBlock } = extractTemplateParts();
  const coverImgData = getBase64Image('/images/henry_viii_ministers/unit_cover_field_of_cloth_of_gold_1520.jpg');
  const insideCoverHtml = generateInsideFrontCover(unitData);
  const QUIZ_QUESTIONS = buildQuizQuestionsFromUnit(unitData);

  const coverTocHtml = ENQUIRY_EDITORIAL.map((ed, idx) => {
    const pStart = idx * 2 + 4;
    return `
      <div class="aw-cov-enq-card" style="background: rgba(255,255,255,0.96); color: #0f172a; border-radius: 3px; border-left: 3px solid #991b1b; padding: 3.5px 6px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 4px; min-width: 0;">
          <span class="aw-cov-enq-title" style="font-family: var(--font-sans); font-size: 7.6pt; font-weight: 800; color: #0f172a; min-width: 0; white-space: normal;">${ed.ktCode}: ${esc(ed.shortTitle)}</span>
          <span style="font-family: var(--font-sans); font-size: 7.5pt; font-weight: 700; color: #7f1d1d; white-space: nowrap; flex-shrink: 0;">pp. ${pStart}–${pStart + 1}</span>
        </div>
        <div class="aw-cov-enq-q" style="font-family: var(--font-body); font-style: italic; font-size: 7.5pt; color: #334155; line-height: 1.14; margin-top: 1px;">${esc(ed.enquiryQuestion)}</div>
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
        <span class="rh-left">HENRY VIII &amp; HIS MINISTERS (1509&ndash;40) &bull; ${config.ktGroup}</span>
        <span class="rh-right">${config.ktCode} &bull; PART I</span>
      </header>
      <div class="enquiry-title-banner">
        <div class="enquiry-meta-row">
          <span class="enquiry-badge">${config.ktCode} &bull; ENQUIRY ${String(num).padStart(2, '0')} &bull; GCSE OPTION B3</span>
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
        <span>HistoryStep &bull; Henry VIII &amp; his Ministers (1509&ndash;40) &bull; Enquiry ${String(num).padStart(2, '0')} Part I</span>
        <span class="page-num">Page ${versoPage} / 28</span>
      </footer>
    </div>

    <div class="a4-page recto textbook-page ${config.densityClass}" data-page="${rectoPage}" id="page-${rectoPage}">
      <header class="page-running-header">
        <span class="rh-left">HENRY VIII &amp; HIS MINISTERS (1509&ndash;40)</span>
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
        <span>HistoryStep &bull; Henry VIII &amp; his Ministers (1509&ndash;40) &bull; Enquiry ${String(num).padStart(2, '0')} Part II</span>
        <span class="page-num">Page ${rectoPage} / 28</span>
      </footer>
    </div>`;
  });

  const quizCardsConfig = [
    { num: 1, range: 'pp. 4–7 • Enquiries 01–02', title: 'RENAISSANCE PRINCE & WOLSEY’S REFORMS', qKey: 'card1' },
    { num: 2, range: 'pp. 8–11 • Enquiries 03–04', title: 'CLOTH OF GOLD, BLACKFRIARS & WOLSEY’S FALL', qKey: 'card2' },
    { num: 3, range: 'pp. 12–15 • Enquiries 05–06', title: 'CROMWELL’S RISE, ANNE BOLEYN & JANE SEYMOUR', qKey: 'card3' },
    { num: 4, range: 'pp. 16–19 • Enquiries 07–08', title: 'PRIVY COUNCIL, ANNE OF CLEVES & CROMWELL’S FALL', qKey: 'card4' },
    { num: 5, range: 'pp. 20–23 • Enquiries 09–10', title: 'ACT OF SUPREMACY, MORE, FISHER & GREAT BIBLE', qKey: 'card5' },
    { num: 6, range: 'pp. 24–27 • Enquiries 11–12', title: 'DISSOLUTION OF ABBEYS & PILGRIMAGE OF GRACE', qKey: 'card6' },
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
  <title>Henry VIII and his Ministers, 1509–40 &bull; 28-Page Master Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  ${styleBlock}
  <style>
    .masthead-title { font-size: 7.6pt !important; letter-spacing: 0.03em !important; }
    .masthead-badge { font-size: 7.5pt !important; letter-spacing: 0.02em !important; padding: 1.5px 5px !important; }
    .cover-title-group { margin-top: 0.8mm !important; margin-bottom: 1.0mm !important; }
    .cover-title-group h1 { font-size: 24pt !important; margin: 1px 0 !important; }
    .cover-title-group p { font-size: 8.2pt !important; margin-top: 1px !important; }
    .cover-spec-pill { font-size: 7.6pt !important; padding: 1.5px 7px !important; }
    .cover-hero-caption { font-size: 7.5pt !important; line-height: 1.15 !important; padding: 3px 6px !important; }
    .cover-synopsis-card { padding: 6px 8px !important; }
    .cover-synopsis-badge, .cover-synopsis-tag { font-size: 7.5pt !important; }
    .cover-synopsis-body p { font-size: 8.3pt !important; line-height: 1.32 !important; margin-bottom: 3px !important; }
    .cover-footer-meta { font-size: 7.5pt !important; gap: 6px !important; flex-wrap: nowrap !important; }
    .cover-footer-meta span { white-space: nowrap; }
    .quiz-top-masthead { padding: 5px 10px !important; margin-bottom: 4px !important; }
    .qtm-title-group h2 { font-size: 11.5pt !important; }
    .qtm-title-group p { font-size: 7.6pt !important; }
    .qtm-badge { font-size: 7.5pt !important; }
    .quiz-instructions-banner { font-size: 7.5pt !important; line-height: 1.18 !important; padding: 3px 6px !important; margin-bottom: 4px !important; }
    .quiz-grid { gap: 4px 6px !important; }
    .quiz-card { padding: 4px 6px !important; }
    .quiz-card-head { margin-bottom: 2px !important; padding-bottom: 1.5px !important; }
    .quiz-card-title { font-size: 7.7pt !important; }
    .quiz-card-range { font-size: 7.5pt !important; }
    .quiz-card-list { gap: 1px !important; }
    .quiz-q-item { font-size: 7.5pt !important; line-height: 1.12 !important; }
  </style>
</head>
<body>
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead" data-department-name="The History Department">
      <span class="masthead-title"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</span>
      <span class="masthead-badge">KEY STAGE 4 &bull; PEARSON EDEXCEL GCSE OPTION B3</span>
    </header>
    <div class="cover-title-group">
      <span class="cover-spec-pill">1509 – 1540 &bull; Pearson Edexcel GCSE (9–1) History (1HI0/B3)</span>
      <h1>Henry VIII &amp; his Ministers</h1>
      <p>Cardinal Wolsey &bull; Annulment Crisis &bull; Thomas Cromwell &bull; Break with Rome, Monasteries &amp; 1536 Rising</p>
    </div>
    <div style="display: grid; grid-template-columns: 82mm 1fr; gap: 10px; align-items: stretch; margin-bottom: 2.5mm;">
      <div class="cover-hero-artwork-frame" style="margin-bottom: 0;">
        <div class="cover-hero-img-box" style="height: 55mm; background: #0c0a09;">
          <img src="${coverImgData}" alt="Royal Collection Tudor painting of The Field of the Cloth of Gold (June 1520) showing Henry VIII’s mounted retinue and temporary palace outside Calais" style="object-fit: contain; width: 100%; height: 100%;">
        </div>
        <div class="cover-hero-caption">
          Plate I: The Field of the Cloth of Gold (c1545, Royal Collection, Public Domain) — King Henry VIII and Cardinal Wolsey’s glittering June 1520 Anglo-French summit near Calais.
        </div>
      </div>
      <div class="cover-synopsis-card" style="margin-bottom: 0; justify-content: center;">
        <div class="cover-synopsis-header">
          <span class="cover-synopsis-badge">HISTORICAL OVERVIEW &bull; 1509–1540</span>
          <span class="cover-synopsis-tag">DYNASTY, STATECRAFT &amp; REFORMATION</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>
            In April 1509, eighteen-year-old Henry VIII inherited a peaceful Catholic kingdom of 2.3 million people, £300,000 in treasury reserves, and dazzling acclaim as a Renaissance Prince. Yet because he craved French glory and hated routine desk work, daily government passed first to Cardinal Thomas Wolsey—until the 1525 Amicable Grant, Pavia, and Blackfriars destroyed him.
          </p>
          <p>
            Across the 1530s, Putney lawyer Thomas Cromwell unlocked Henry’s annulment via statute law, enacted the 1534 Break with Rome, executed More, Fisher, and Anne Boleyn, dissolved 800 monasteries, and survived the 30,000-strong Pilgrimage of Grace—before Anne of Cleves and the Duke of Norfolk sent Cromwell himself to Tower Hill in July 1540.
          </p>
        </div>
      </div>
    </div>
    <div id="cover-enquiries-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px 6px; flex: 1; min-height: 0; align-content: space-between; margin-bottom: 2mm;">
      ${coverTocHtml}
    </div>
    <footer class="cover-footer-meta">
      <span>Page 1 &bull; Master Cover</span>
      <span>HistoryStep &bull; Independent Publication</span>
      <span>Specification Directory &bull; Inside Cover (p. 2)</span>
    </footer>
  </div>

  <div class="a4-page inside-cover-page" id="page-2" data-page="2">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">PEARSON EDEXCEL GCSE (9–1) HISTORY &bull; OPTION B3</span>
      <span class="header-right">INSIDE FRONT COVER &bull; PAGE 2</span>
    </header>
    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 12 Canonical Enquiries (Key Topics 1–3) &bull; Option B3 (1HI0/B3)</p>
      </div>
      <span class="ichs-badge">Official Specification Alignment</span>
    </div>
    <div class="inside-cover-content">${insideCoverHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Henry VIII &amp; his Ministers (1509&ndash;40) &bull; Course Specification Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">PEARSON EDEXCEL GCSE (9–1) HISTORY &bull; OPTION B3</span>
      <span class="header-right">CHRONOLOGICAL SPINE &bull; PAGE 3</span>
    </header>
    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>16 Defining Turning Points &amp; Causal Dominoes (1509–1540) &bull; Advance Organizer</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>
    <div class="spine-container">${milestoneItemsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Henry VIII &amp; his Ministers (1509&ndash;40) &bull; Master Chronological Milestone Spine</span>
      <span class="page-num">Page 3 / 28</span>
    </footer>
  </div>

  ${spreadsHtml}

  <div class="a4-page quiz-page" id="page-28" data-page="28">
    <header class="quiz-top-masthead">
      <div class="qtm-title-group">
        <h2>MASTER KNOWLEDGE RETRIEVAL QUIZ</h2>
        <p>60 Essential Recall Questions &bull; Henry VIII and his Ministers (1509–40)</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>
    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work systematically with a study partner or complete solo in your revision notebook. Each topic card targets 10 core specification facts, individuals, and turning points explained across the 12 narrative spreads. <em>(Zero answers printed.)</em>
    </div>
    <div class="quiz-grid">${quizCardsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Henry VIII &amp; his Ministers (1509&ndash;40) &bull; Master Knowledge Retrieval Quiz</span>
      <span class="page-num">Page 28 / 28</span>
    </footer>
  </div>
  ${scriptBlock}
  <script>
    function autoFitCoverEnquiries() {
      const page = document.querySelector('#page-1');
      const grid = document.querySelector('#cover-enquiries-grid');
      const footer = page ? page.querySelector('.cover-footer-meta') : null;
      if (!page || !grid || !footer) return;
      const cards = Array.from(grid.querySelectorAll('.aw-cov-enq-card'));
      const titles = Array.from(grid.querySelectorAll('.aw-cov-enq-title'));
      const qs = Array.from(grid.querySelectorAll('.aw-cov-enq-q'));
      let fs = 7.7;
      let pad = 2.8;
      let gap = 3.2;
      const apply = (f, p, g) => {
        grid.style.gap = g.toFixed(1) + 'px 6px';
        cards.forEach(c => { c.style.padding = p.toFixed(1) + 'px 6px'; });
        titles.forEach(t => { t.style.fontSize = Math.max(7.5, f).toFixed(2) + 'pt'; });
        qs.forEach(q => { q.style.fontSize = Math.max(7.5, f - 0.15).toFixed(2) + 'pt'; q.style.lineHeight = '1.12'; });
      };
      apply(fs, pad, gap);
      while ((page.scrollHeight > page.clientHeight || grid.getBoundingClientRect().bottom > footer.getBoundingClientRect().top - 5) && pad > 1.5) {
        pad = Math.max(1.5, pad - 0.15);
        gap = Math.max(2.0, gap - 0.2);
        apply(fs, pad, gap);
      }
    }
    function autoFitCoverBlurb() {}
  </script>
</body>
</html>`;
}

function registerKtBookletsInMemory(unitData) {
  const ktConfigs = [
    {
      key: 'henry_viii_ministers_KT1',
      editionId: 'KT1',
      lessonIndices: [0, 1, 2, 3],
      period: '1509–1529',
      accent: '#991b1b', accentDark: '#7f1d1d', accentSoft: '#fee2e2', accentTint: '#fef2f2', secondary: '#b45309',
      coverTitle: 'Henry VIII & Wolsey',
      coverSubtitle: 'Renaissance Prince, Star Chamber, Amicable Grant, Cloth of Gold & Blackfriars',
      heroImage: '/images/henry_viii_ministers/unit_cover_field_of_cloth_of_gold_1520.jpg',
      heroCaption: 'The Field of the Cloth of Gold (June 1520): Henry VIII and Cardinal Wolsey’s glittering Anglo-French summit near Calais (Royal Collection, Public Domain).',
      synopsis: 'Explore Tudor society and government in 1509, trace how Ipswich butcher’s son Thomas Wolsey rose to dominate Church, Star Chamber, and European diplomacy, and analyse why the 1525 Amicable Grant, Pavia, and 1529 Blackfriars collapse brought Wolsey down.',
      milestones: MILESTONE_SPINE.slice(0, 7).concat([MILESTONE_SPINE[7]]).map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [0, 1, 2, 3, 5, 8],
    },
    {
      key: 'henry_viii_ministers_KT2',
      editionId: 'KT2',
      lessonIndices: [4, 5, 6, 7],
      period: '1529–1540',
      accent: '#1e3a8a', accentDark: '#172554', accentSoft: '#dbeafe', accentTint: '#eff6ff', secondary: '#991b1b',
      coverTitle: 'Henry VIII & Cromwell',
      coverSubtitle: 'Annulment Breakthrough, Anne Boleyn, Jane Seymour, Privy Council & Anne of Cleves',
      heroImage: '/images/henry_viii_ministers/l05_banner_whitehall_westminster_hollar.jpg',
      heroCaption: 'Whitehall and Westminster on the Thames (Wenceslaus Hollar, CC0), seat of Thomas Cromwell’s parliamentary and financial administration.',
      synopsis: 'Follow Thomas Cromwell’s rise from Putney and Wolsey’s household to Chief Minister via the 1533 Appeals Act, his role in destroying Anne Boleyn, Jane Seymour and Prince Edward’s birth, bureaucratic reforms in finance and Parliament, and Cromwell’s 1540 execution after Cleves.',
      milestones: [MILESTONE_SPINE[7], MILESTONE_SPINE[8], MILESTONE_SPINE[10], MILESTONE_SPINE[11], MILESTONE_SPINE[13], MILESTONE_SPINE[14], MILESTONE_SPINE[15], MILESTONE_SPINE[9]].slice(0, 8).map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [4, 5, 6, 7, 8, 0],
    },
    {
      key: 'henry_viii_ministers_KT3',
      editionId: 'KT3',
      lessonIndices: [8, 9, 10, 11],
      period: '1529–1540',
      accent: '#065f46', accentDark: '#064e3b', accentSoft: '#d1fae5', accentTint: '#ecfdf5', secondary: '#92400e',
      coverTitle: 'The Reformation & Impact',
      coverSubtitle: 'Act of Supremacy, Oaths, More & Fisher, Dissolution of Abbeys & Pilgrimage of Grace',
      heroImage: '/images/henry_viii_ministers/l11_banner_rievaulx_abbey_ruins.jpg',
      heroCaption: 'Ruined choir arches of Cistercian Rievaulx Abbey in North Yorkshire, surrendered and unroofed in December 1538 (CC BY-SA 3.0).',
      synopsis: 'Investigate how Defender of the Faith Henry VIII enacted the 1534 Break with Rome, enforced obedience via oaths and spoken treason against Barton, Fisher, and More, dissolved 800 monasteries, chained the 1539 Great Bible in parishes, and crushed the 1536 Pilgrimage of Grace.',
      milestones: MILESTONE_SPINE.slice(8, 16).map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [9, 10, 11, 12, 13, 14],
    },
  ];

  const shortRoleMap = {
    'King Henry VIII': 'Tudor Monarch (1509–40)',
    'Cardinal Thomas Wolsey': 'Lord Chancellor & Legate',
    'Queen Catherine of Aragon': 'First Queen Consort',
    'John Grene & the Suffolk Clothworkers of 1525': '1525 Lavenham Resisters',
    'Thomas Cromwell, Earl of Essex': 'Chief Minister (1532–40)',
    'Queen Anne Boleyn': 'Second Queen Consort',
    'Queen Jane Seymour': 'Third Queen & Heir’s Mother',
    'Queen Anne of Cleves': 'Fourth Queen Consort',
    'Thomas Howard, 3rd Duke of Norfolk': 'Conservative Premier Peer',
    'Elizabeth Barton (‘the Nun of Kent’)': 'Kentish Catholic Visionary',
    'Bishop John Fisher of Rochester': 'Martyred Bishop (1535)',
    'Sir Thomas More': 'Humanist & Ex-Chancellor',
    'Margaret Roper': 'Humanist Scholar & Daughter',
    'Archbishop Thomas Cranmer': 'Evangelical Archbishop',
    'Robert Aske & the Northern Pilgrims of 1536': '1536 Pilgrim Chief Captain',
    'Displaced Nuns, Friars & Alms-Poor of the Dissolutions': 'Monastic Losers (1536–40)',
  };

  for (const kc of ktConfigs) {
    const terms = kc.lessonIndices.flatMap((li) => unitData.lessons[li].vocab.slice(0, 2)).map((v) => ({
      term: v.term,
      def: v.definition,
    }));
    const figures = kc.figIdx.map((fi) => {
      const f = unitData.key_individuals[fi];
      const shortRole = shortRoleMap[f.name] || String(f.role || '').slice(0, 22).trim();
      return { name: f.name, role: shortRole, detail: f.significance };
    });

    TEXTBOOK_UNIT_REGISTRY[kc.key] = {
      key: kc.key,
      unitId: 'henry_viii_ministers',
      editionId: kc.editionId,
      template: '12p_4spreads',
      lessonIndices: kc.lessonIndices,
      htmlNames: [`textbook_${kc.editionId}_PUBLISHER.html`, `textbook_${kc.editionId}.html`],
      pdfName: `henry_viii_ministers_textbook_${kc.editionId}.pdf`,
      seriesKicker: `PEARSON EDEXCEL GCSE (9–1) · PAPER 2 OPTION B3 · KEY TOPIC ${kc.editionId.slice(2)}`,
      unitKicker: `HENRY VIII & HIS MINISTERS · ${kc.editionId} (${kc.period})`,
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
      heroBg: '#1c1917',
      heroCaption: kc.heroCaption,
      synopsis: kc.synopsis,
      driveTargets: [],
      desktopSandboxName: null,
      milestonesHeading: `Eight Defining Turning Points of ${kc.editionId} (${kc.period})`,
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
  console.log('🏛️ COMPILING 28-PAGE MASTER TEXTBOOK + 3x 12p KT TEXTBOOKS (1HI0/B3)');
  console.log('======================================================================\n');

  const unitData = loadUnitData();
  const htmlContent = buildH8TextbookHtml();
  const htmlOutputDir = path.join(ROOT_DIR, 'public', 'units', 'henry_viii_ministers');
  const rootHtmlOutputDir = path.join(ROOT_DIR, 'units', 'henry_viii_ministers');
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
    printSpaceAuditReport(auditResults, 'henry_viii_ministers/textbook_UNIFIED.html');
    if (auditResults.hasErrors) {
      throw new Error('Henry VIII & his Ministers 28-page reprographic audit failed');
    }

    for (const pNum of [1, 2, 3, 4, 28]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `tb_p${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }

    const pdfPath = path.join(pdfOutputDir, 'henry_viii_ministers_textbook.pdf');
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
    console.log(`✅ Compiled & Verified 28-Page Master Textbook (${parsed.numpages}/28p) -> ${pdfPath}`);

    if (!process.argv.includes('--master-only')) {
      registerKtBookletsInMemory(unitData);
      for (const ktKey of ['henry_viii_ministers_KT1', 'henry_viii_ministers_KT2', 'henry_viii_ministers_KT3']) {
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

module.exports = { buildH8TextbookHtml, main };
