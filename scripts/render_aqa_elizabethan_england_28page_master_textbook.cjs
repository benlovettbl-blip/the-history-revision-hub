/**
 * scripts/render_aqa_elizabethan_england_28page_master_textbook.cjs
 *
 * Compiles BOTH:
 *  1. Unified 28-Page Master Classroom Textbook -> `public/pdfs/aqa_elizabethan_england_textbook.pdf`
 *     (Page 1 Cover, Page 2 Spec Directory, Page 3 Zero-Maps 16-Milestone Spine,
 *      Pages 4–27 12 Pure Narrative Spreads [Parts 1–3], Page 28 60-Q Retrieval Quiz)
 *  2. 3 x 12-Page Slim Part/Key Topic Textbooks -> `public/pdfs/aqa_elizabethan_england_textbook_KT1..KT3.pdf`
 *     via `compile_master_textbook.cjs` (`12p_4spreads`, in-memory registry only)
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
      'HistoryStep · Independent Publication for AQA GCSE 8145/2B/C (Not Endorsed by AQA)',
    );
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', '__dirname', '__filename', src);
  fn(require, mod, mod.exports, __dirname, cmtPath);
  return mod.exports.compileUnit;
}
const compileUnit = loadAqaPatchedCompileUnit();

const ROOT_DIR = path.resolve(__dirname, '..');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\696a1b13-cefc-4888-ba93-7eddd2d0f21f\\scratch\\print_previews_aqa_eliz';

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
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'aqa_elizabethan_england.json'), 'utf8'));
}

const MILESTONE_SPINE = [
  { date: 'Nov 1558', title: 'Accession of Elizabeth I & Creation of the Privy Council', desc: 'Twenty-five-year-old Elizabeth ascends the throne after Mary I, appointing William Cecil as Secretary of State and balancing rivals inside a tight Privy Council.' },
  { date: '1559', title: 'The Religious Settlement: ‘Middle Way’ Act of Supremacy & Uniformity', desc: 'Elizabeth becomes Supreme Governor of the Church of England via a cautious Protestant settlement designed to keep loyal moderate Catholics inside the parish church.' },
  { date: '1562–1569', title: 'John Hawkins’s Slaving Voyages & Clashes in the Caribbean', desc: 'Hawkins forces West African captives into the Atlantic trade for New World profit, ending at San Juan de Ulúa when Spanish warships crush most of his fleet.' },
  { date: 'May 1568', title: 'Mary, Queen of Scots Flees to England & Triggers the Succession Dilemma', desc: 'Deposed Scottish Catholic cousin Mary Stuart crosses the Solway Firth seeking protection, creating a nineteen-year dynastic danger inside English custody.' },
  { date: 'Nov 1569', title: 'The Northern Rebellion led by Northumberland & Westmorland', desc: 'Northern Catholic earls celebrate Latin Mass in Durham Cathedral to free Mary Stuart; Elizabeth’s royal forces crush the rising and execute hundreds of rebels.' },
  { date: 'Feb 1570', title: 'Papal Bull Regnans in Excelsis Excommunicates Elizabeth', desc: 'Pope Pius V declares the heretic Queen deposed and releases Catholic subjects from obedience, hardening treason laws and dividing English Catholic loyalties.' },
  { date: '1571 & 1576', title: 'Ridolfi Plot & Archbishop Grindal Suspended Over Prophesyings', desc: 'Norfolk is executed over an assassination conspiracy while moderate Archbishop Grindal defies Elizabeth by defending Puritan sermon discussions.' },
  { date: '1576–1599', title: 'Birth of Permanent Theatres, Hardwick Hall & the Great Rebuilding', desc: 'The Theatre and later Globe draw London crowds at a penny a ticket, while gentry like Bess of Hardwick rebuild stone mansions with glass and chimneys.' },
  { date: '1577–1580', title: 'Francis Drake Circumnavigates the Globe on the Golden Hind', desc: 'Drake sacks Spanish Pacific treasure ports and completes a three-year world voyage, knighted on deck by Elizabeth despite fierce Madrid protests.' },
  { date: '1580–1585', title: 'Jesuit Missionaries, Campion’s Execution & the Bond of Association', desc: 'Edmund Campion’s secret mission, the Throckmorton Plot, and Walsingham’s counter-espionage spur Parliament to tighten anti-priest and treason statutes.' },
  { date: '1585–1587', title: 'Treaty of Nonsuch, Babington Plot & Execution at Fotheringhay', desc: 'England sends Leicester’s army to the Dutch rebels, Walsingham deciphers Mary Stuart’s death warrant at Chartley, and Mary is beheaded on 8 February 1587.' },
  { date: 'Jul–Aug 1588', title: 'Calais Fireships, Battle of Gravelines & Defeat of the Spanish Armada', desc: 'Lord Howard and Drake scatter Philip II’s crescent fleet with fireships and heavy cannon off Gravelines before Atlantic gales wreck surviving galleons.' },
  { date: '1590s', title: 'Dearth, Bad Harvests, Vagabondage & Rise of the Cecil–Essex Rivalry', desc: 'Four successive harvest failures spike bread prices, Robert Cecil inherits Burghley’s authority, and brilliant, touchy Essex fumes on the margins.' },
  { date: '1597–1601', title: 'The Elizabethan Poor Law Standardises National Parish Relief', desc: 'Drawing on Norwich and Ipswich experiments, Parliament passes the landmark 1601 Act separating the impotent, able-bodied, and idle poor nationwide.' },
  { date: 'Feb 1601', title: 'Essex’s Humiliation in Ireland & His Desperate London Rebellion', desc: 'After an unauthorised Irish truce and losing his sweet wines monopoly, the Earl of Essex fails to raise London and dies on the scaffold within weeks.' },
  { date: 'Nov 1601–1603', title: 'The Monopolies Crisis, Golden Speech & Peaceful Tudor Transition', desc: 'Disarming angry MPs with her Golden Speech, Elizabeth retains authority until dying in March 1603, when Robert Cecil secures James VI’s seamless succession.' },
];

const ENQUIRY_EDITORIAL = [
  { num: 1, ktCode: 'Part 1.1', ktGroup: 'PART 1: COURT & PARLIAMENT (c1568–1603)', title: 'Elizabeth I’s Background, Royal Court, Patronage & Key Ministers', shortTitle: 'Court, Patronage & Ministers', enquiryQuestion: 'How did Queen Elizabeth I use her court, patronage, and ministers to rule England?', versoSubtitle: 'Part I: Accession, Royal Court Display & Patronage Progresses', rectoSubtitle: 'Part II: Burghley, Hatton, Walsingham, Leicester & Balanced Rule', rectoAnchor: 'Blending glittering court patronage with deliberate division among rival councillors let Elizabeth keep personal command over policy and promotion.', densityClass: 'spread-density-medium' },
  { num: 2, ktCode: 'Part 1.2', ktGroup: 'PART 1: COURT & PARLIAMENT (c1568–1603)', title: 'The Privy Council, Parliament & Elizabethan Local Government', shortTitle: 'Council, Parliament & Localities', enquiryQuestion: 'How smoothly did Elizabeth I work with her Privy Council, Parliament, and local officials?', versoSubtitle: 'Part I: Privy Council Management, Subsidies & Parliamentary Cooperation', rectoSubtitle: 'Part II: Freedom of Speech Clashes, Monopolies & JPs in the Shires', rectoAnchor: 'Elizabeth relied on Privy Councillors to steer MPs and trusted unpaid Lords Lieutenant and JPs in every county, yielding only when Parliament unite-blocked monopolies.', densityClass: 'spread-density-medium' },
  { num: 3, ktCode: 'Part 1.3', ktGroup: 'PART 1: COURT & PARLIAMENT (c1568–1603)', title: 'Difficulties of a Female Ruler: Marriage, Suitors & Royal Propaganda', shortTitle: 'Female Rule, Marriage & Image', enquiryQuestion: 'Why did remaining unmarried pose grave dangers to Elizabeth I—and how did she turn it into strength?', versoSubtitle: 'Part I: Tudor Gender Prejudice, Philip II, Dudley & Anjou Suitors', rectoSubtitle: 'Part II: ‘Virgin Queen’ Portraits, Gloriana Myth & Diplomatic Leverage', rectoAnchor: 'By keeping European princes hoping for her hand while projecting Gloriana imagery at home, Elizabeth turned female vulnerability into royal authority.', densityClass: 'spread-density-medium' },
  { num: 4, ktCode: 'Part 1.4', ktGroup: 'PART 1: COURT & PARLIAMENT (c1568–1603)', title: 'Factional Rivalry, Essex’s Rebellion (1601) & Late Elizabethan Rule', shortTitle: 'Essex’s Rebellion & Final Years', enquiryQuestion: 'Did factional rivalry and Essex’s Rebellion expose weakness at the end of Elizabeth’s reign?', versoSubtitle: 'Part I: Ageing Court, Robert Cecil vs Essex & the 1599 Irish Disaster', rectoSubtitle: 'Part II: February 1601 London Rising, Golden Speech & Authority Intact', rectoAnchor: 'War bills, dearth, and Essex’s reckless 1601 coup strained Elizabeth’s final decade—yet swift suppression and the Golden Speech left Tudor rule secure.', densityClass: 'spread-density-medium' },
  { num: 5, ktCode: 'Part 2.1', ktGroup: 'PART 2: LIFE IN ELIZABETHAN TIMES', title: 'A ‘Golden Age’? Living Standards, Gentry & the Great Rebuilding', shortTitle: 'Gentry, Hardwick & ‘Golden Age’', enquiryQuestion: 'Was Elizabeth I’s reign really a ‘Golden Age’ for everyone in England?', versoSubtitle: 'Part I: Great Chain of Being, Rising Gentry Wealth & Fine Fashions', rectoSubtitle: 'Part II: Hardwick Hall, Smythson Architecture & Grammar Schools', rectoAnchor: 'Prosperous gentry rebuilt stone houses with wide windows and sent sons to grammar schools—while rising prices and rents squeezed poorer families.', densityClass: 'spread-density-medium' },
  { num: 6, ktCode: 'Part 2.2', ktGroup: 'PART 2: LIFE IN ELIZABETHAN TIMES', title: 'Culture, Everyday Pastimes & the Rise of the Elizabethan Theatre', shortTitle: 'Culture & Elizabethan Theatre', enquiryQuestion: 'Why did the Elizabethan theatre flourish despite fierce opposition?', versoSubtitle: 'Part I: Folk Games, Blood Sports & First Purpose-Built Playhouses', rectoSubtitle: 'Part II: Inside the Globe, Shakespeare’s Patrons & Puritan Critics', rectoAnchor: 'Penny admission, aristocratic acting company protection, and Queen Elizabeth’s love of plays helped London’s theatres thrive despite city and Puritan hostility.', densityClass: 'spread-density-medium' },
  { num: 7, ktCode: 'Part 2.3', ktGroup: 'PART 2: LIFE IN ELIZABETHAN TIMES', title: 'Poverty, Attitudes to the Poor & the 1601 Elizabethan Poor Law', shortTitle: 'Poverty & the 1601 Poor Law', enquiryQuestion: 'Why did poverty grow so sharply under Elizabeth I, and how did attitudes shift by 1601?', versoSubtitle: 'Part I: Rising Population, Enclosure, Inflation & Bad 1590s Harvests', rectoSubtitle: 'Part II: Harman’s Pamphlets, Norwich Reforms & the 1601 Poor Law', rectoAnchor: 'Rapid population growth and harvest dearth exposed limits of old monastic charity, forcing towns and then the 1601 Parliament into compulsory parish poor rates.', densityClass: 'spread-density-medium' },
  { num: 8, ktCode: 'Part 2.4', ktGroup: 'PART 2: LIFE IN ELIZABETHAN TIMES', title: 'English Sailors: Hawkins, Drake, Raleigh & Global Trading Empires', shortTitle: 'Sailors, Exploration & Empire', enquiryQuestion: 'What drove Elizabethan English sailors across the globe—trade, plunder, empire, or slavery?', versoSubtitle: 'Part I: Lateen Sails, Astrolabes, Hawkins’s Slave Voyages & Drake’s Raid', rectoSubtitle: 'Part II: Raleigh at Roanoke, Wingina’s Resistance & East India Company', rectoAnchor: 'Navigation gains launched voyages mixing silver plunder, brutal human trafficking under Hawkins, failed Roanoke colonies, and Eastern spice companies.', densityClass: 'spread-density-medium' },
  { num: 9, ktCode: 'Part 3.1', ktGroup: 'PART 3: TROUBLES AT HOME & ABROAD', title: 'Religious Matters: The Middle Way, Jesuits & the Catholic Threat', shortTitle: 'Settlement & Catholic Threat', enquiryQuestion: 'How serious a threat did English and foreign Catholics pose to Elizabeth I?', versoSubtitle: 'Part I: 1559 ‘Middle Way’, Northern Rebellion & 1570 Papal Bull', rectoSubtitle: 'Part II: Edmund Campion, Douai Priests & Escalating Recusancy Laws', rectoAnchor: 'Most English Catholics remained loyal until 1570, when papal excommunication and Jesuit missions led Elizabeth’s regime to equate Catholic priests with treason.', densityClass: 'spread-density-medium' },
  { num: 10, ktCode: 'Part 3.2', ktGroup: 'PART 3: TROUBLES AT HOME & ABROAD', title: 'The Puritan Challenge: Vestments, Grindal, Whitgift & Dissent', shortTitle: 'Puritan Challenge & Whitgift', enquiryQuestion: 'Why did Elizabeth I clash with Puritans—and why did the Puritan challenge fail to change her Church?', versoSubtitle: 'Part I: ‘Plain’ Worship Goals, Vestments Clash & Grindal’s Suspension', rectoSubtitle: 'Part II: Whitgift’s Three Articles, Separatists & Limits of Dissent', rectoAnchor: 'Refusing to concede further Protestant reform, Elizabeth used Archbishop Whitgift’s strict conformity tests to marginalise radicals without splitting the loyal gentry.', densityClass: 'spread-density-medium' },
  { num: 11, ktCode: 'Part 3.3', ktGroup: 'PART 3: TROUBLES AT HOME & ABROAD', title: 'Mary, Queen of Scots: Arrival, Plots, Walsingham & Execution', shortTitle: 'Mary Stuart & Catholic Plots', enquiryQuestion: 'Why was Mary, Queen of Scots such a deadly danger to Elizabeth I—and why did it take 19 years to execute her?', versoSubtitle: 'Part I: 1568 Flight, Ridolfi & Throckmorton Plots & Bond of Association', rectoSubtitle: 'Part II: Chartley Beer Barrels, Babington Trap & 1587 Fotheringhay', rectoAnchor: 'Holding a living Catholic heir on English soil magnetised conspiracies—yet reluctance to kill an anointed queen stopped Elizabeth until Walsingham proved regicide.', densityClass: 'spread-density-medium' },
  { num: 12, ktCode: 'Part 3.4', ktGroup: 'PART 3: TROUBLES AT HOME & ABROAD', title: 'Conflict with Spain & the Defeat of the Spanish Armada (1585–1588)', shortTitle: 'Spanish War & 1588 Armada', enquiryQuestion: 'Why did war break out with Spain—and how did England defeat Philip II’s 1588 Armada?', versoSubtitle: 'Part I: Dutch Revolt, Cadiz Raid & Medina Sidonia’s Crescent Fleet', rectoSubtitle: 'Part II: Calais Fireships, Gravelines Cannon, Tilbury Speech & Storms', rectoAnchor: 'Breaking Spain’s tight crescent at Calais and pounding heavy galleons off Gravelines left Atlantic gales to shatter Philip II’s poorly supplied invasion.', densityClass: 'spread-density-medium' },
];

function buildQuizQuestionsFromUnit() {
  return {
    card1: [
      'Why was Elizabeth I’s legitimacy questioned by Catholics in 1558?',
      'Name the grand palace Progresses system used to reward and test nobles.',
      'Which loyal statesman served Elizabeth as Secretary then Lord Treasurer?',
      'Which Puritan Principal Secretary ran Elizabeth’s European spy network?',
      'Which handsome courtier remained Elizabeth’s lifelong close favourite?',
      'How many men normally sat inside Elizabeth’s tight working Privy Council?',
      'Why did Elizabeth need to recall Parliament between 1559 and 1601?',
      'Which Puritan MP was imprisoned for demanding parliamentary free speech?',
      'What sparked the furious 1597–1601 parliamentary clash with the Crown?',
      'Which unpaid county officials enforced Tudor laws and collected poor rates?',
    ],
    card2: [
      'Why did Tudor statesmen fear a female monarch remaining unmarried?',
      'Which foreign Catholic king first proposed marriage to Elizabeth in 1559?',
      'Why did Philip II of Spain (Mary I’s widower) and Robert Dudley alarm English Protestants?',
      'Why was the 1578–81 Anjou courtship politically dangerous yet useful?',
      'Which 1590s portrait symbolism cast Elizabeth as the eternal Virgin Queen?',
      'Which two younger rivals divided Elizabeth’s court in the 1590s?',
      'Where was the Earl of Essex sent in 1599, leading to an unauthorised truce?',
      'Which profitable monopoly did Elizabeth refuse to renew for Essex in 1600?',
      'When did Essex’s desperate London rebellion collapse within a single day?',
      'How did Elizabeth’s November 1601 Golden Speech restore MPs’ loyalty?',
    ],
    card3: [
      'Which social hierarchy taught that everyone held a fixed place from God?',
      'Which rising social group bought ex-monastic land and built stone homes?',
      'Who designed glass-fronted Hardwick Hall for Bess of Hardwick in the 1590s?',
      'Why did Hardwick Hall feature huge glazed windows and grand long galleries?',
      'How did grammar schools expand boys’ literacy across Elizabethan towns?',
      'Name one violent blood sport popular with both nobles and labourers.',
      'Who built London’s first permanent purpose-built playhouse in 1576?',
      'Which 1599 Southwark playhouse was part-owned by William Shakespeare?',
      'How much did ordinary ‘groundlings’ pay to stand in the open theatre yard?',
      'Why did London’s City authorities and Puritans attack public theatres?',
    ],
    card4: [
      'How did England’s population change between 1558 and 1603, hurting wages?',
      'What rural practice fenced common fields for sheep, displacing farmhands?',
      'What happened to harvests and grain prices during the mid-1590s?',
      'Name the 1567 pamphlet author who stirred fear of ‘sturdy beggars’.',
      'Which 1570 city pioneer counted its poor and funded spinning with local tax?',
      'What three groups did the landmark 1601 Elizabethan Poor Law define?',
      'How did improved triangular lateen sails and astrolabes transform voyages?',
      'Which brutal trade did John Hawkins pioneer for England in 1562–1569?',
      'When did Francis Drake complete his circumnavigation on the Golden Hind?',
      'Which two failed 1580s colonies did Walter Raleigh sponsor in Virginia?',
    ],
    card5: [
      'Name the two 1559 Acts that formed Elizabeth’s ‘Middle Way’ settlement.',
      'What royal church title replaced ‘Supreme Head’ in 1559 to calm critics?',
      'Who led the 1569 Northern Rebellion to free Mary, Queen of Scots?',
      'Which Catholic cathedral hosted a forbidden Latin Mass during November 1569?',
      'What did Pope Pius V’s 1570 Papal Bull Regnans in Excelsis declare?',
      'Which covert Jesuit missionary was captured and executed in 1581?',
      'What severe penalty did the 1581 Act impose for weekly church absence?',
      'Which vestments garment sparked early Puritan resistance in the 1560s?',
      'Why did Elizabeth suspend Archbishop Edmund Grindal in 1577?',
      'Which Archbishop’s 1583 Three Articles broke Presbyterian dissent?',
    ],
    card6: [
      'Why did Mary, Queen of Scots flee Scotland to England in May 1568?',
      'Which English duke was executed after the 1571 Ridolfi Plot?',
      'What 1584 oath pledged loyalty against anyone backing Mary Stuart’s claim?',
      'How did Francis Walsingham trap Mary inside the 1586 Babington Plot?',
      'Where was Mary, Queen of Scots executed on 8 February 1587?',
      'Which 1585 treaty committed Elizabeth’s army to aid Protestant Dutch rebels?',
      'How did Francis Drake delay Spain’s fleet at Cadiz in April 1587?',
      'What defensive formation protected Philip II’s ships up the Channel in 1588?',
      'What tactic broke the Armada formation off Calais on 7 August 1588?',
      'Which naval battle and weather disaster sealed Spain’s defeat in August 1588?',
    ],
  };
}

function generateInsideFrontCover(unitData) {
  const specData = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', 'aqa_8145_elizabethan_england.json'), 'utf8'),
  );
  const ktTitles = [
    'Elizabeth’s court and Parliament, c1568–1603',
    'Life in Elizabethan times',
    'Troubles at home and abroad, c1568–1603',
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
        const topObj = topics.length === ktLessons.length ? topics[idx] : null;
        const specPoint = topObj ? topObj.points.join(' • ') : (l.specification_anchor || ed.rectoAnchor);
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
    :root { --accent-primary: #6b1d2f; --accent-dark: #2d0c18; --accent-gold: #b45309; }
    .front-cover { background: linear-gradient(160deg, #220912 0%, #431121 55%, #6b1d2f 100%) !important; }
    .cover-spec-pill { background: #b45309 !important; color: #fff !important; }
    .inside-kt-header, .spine-header-strip, .quiz-top-masthead { border-color: #6b1d2f !important; }
    .ikt-badge, .isr-code, .block-ref, .eq-badge, .anchor-badge { background: #6b1d2f !important; color: #ffffff !important; border-radius: 3px; }
    .isr-code { padding: 1.5px 6px !important; font-weight: 800 !important; flex-shrink: 0; }
    .ikt-badge { padding: 2px 7px !important; font-weight: 800 !important; flex-shrink: 0; }
    .isr-header { gap: 8px !important; }
    .isr-left { min-width: 0 !important; flex: 1 !important; }
    .isr-pages { white-space: nowrap !important; flex-shrink: 0 !important; color: #6b1d2f !important; }
    .cover-hero-caption, .cover-synopsis-badge, .cover-synopsis-tag { white-space: nowrap !important; font-size: 7.5pt !important; }
    .cover-hero-caption { white-space: normal !important; line-height: 1.25 !important; font-size: 7.5pt !important; padding: 4px 7px !important; }
    .masthead-title, .masthead-badge, .cover-spec-pill { font-size: 7.6pt !important; }
    .cover-title-group { margin-bottom: 2.2mm !important; }
    .cover-title-group h1 { margin: 1.5mm 0 1mm !important; }
    .cover-synopsis-body p { font-size: 9.0pt !important; line-height: 1.32 !important; }
    .aw-cov-enq-title { font-size: 8.0pt !important; }
    .aw-cov-enq-pp { font-size: 7.5pt !important; }
    .aw-cov-enq-q { font-size: 7.55pt !important; line-height: 1.18 !important; }
    .quiz-page { padding: 8mm 14mm 7mm 14mm !important; }
    .quiz-top-masthead { padding-bottom: 1.2mm !important; margin-bottom: 1.4mm !important; }
    .qtm-title-group p { font-size: 7.6pt !important; }
    .qtm-badge { font-size: 7.5pt !important; }
    .quiz-instructions-banner { font-size: 7.5pt !important; line-height: 1.22 !important; padding: 1.4mm 3mm !important; margin-bottom: 1.6mm !important; }
    .quiz-grid { gap: 2.2mm 10px !important; }
    .quiz-card { padding: 1.8mm 2.8mm !important; }
    .quiz-card-head { padding-bottom: 0.7mm !important; margin-bottom: 1mm !important; }
    .quiz-card-title { font-size: 7.6pt !important; }
    .quiz-card-range { font-size: 7.5pt !important; }
    .quiz-card-list { gap: 1px !important; }
    .quiz-q-item { font-size: 7.5pt !important; line-height: 1.14 !important; }
    .block-header, .block-header *, .sec-head, .sec-head *, .block-title { text-align: left !important; }
    .spine-date-badge { background: #6b1d2f !important; color: #fff !important; }
    .spine-dot { border-color: #6b1d2f !important; }
    .quiz-card-head { border-bottom-color: #6b1d2f !important; }
    .quiz-card-title, .q-num { color: #6b1d2f !important; }
    .spread-stage-q { break-inside: avoid; break-before: avoid; background: #fdf2f4; border-left: 2.5px solid #6b1d2f; padding: 3px 6.5px; margin: 4px 0 0 0; border-radius: 0 3px 3px 0; display: flex; align-items: baseline; gap: 5px; line-height: 1.24; }
    .spread-stage-q .sq-kicker { font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; letter-spacing: 0.05em; text-transform: uppercase; color: #6b1d2f; background: #fecdd3; padding: 1px 4px; border-radius: 2px; flex-shrink: 0; }
    .spread-stage-q .sq-text { font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 700; color: #4c1120; line-height: 1.24; text-align: left; }
    </style>`,
  );
  const patchedScript = scriptMatch[0]
    .replace('let fs = 6.5;', 'let fs = 8.2;')
    .replace('(f - 0.65).toFixed(2)', 'Math.max(7.55, f - 0.5).toFixed(2)')
    .replace('fs > 5.0', 'fs > 7.8')
    .replace('let fs = 8.8;', 'let fs = 9.2;')
    .replace('fs > 6.0', 'fs > 9.0')
    .replace("'p, h2, h3, h4, .block-header, .sec-head, .block-hdr, li'", "'p, h2, h3, h4, .block-header, .sec-head, .block-hdr, .spread-stage-q, li'");
  return { styleBlock: themedStyle, scriptBlock: patchedScript };
}

function buildAqaElizabethanTextbookHtml() {
  const unitData = loadUnitData();
  const { styleBlock, scriptBlock } = extractTemplateParts();
  const coverImgData = getBase64Image('/images/aqa_elizabethan_england/cover_unit_elizabethan.jpg');
  const insideCoverHtml = generateInsideFrontCover(unitData);
  const QUIZ_QUESTIONS = buildQuizQuestionsFromUnit(unitData);

  const coverTocHtml = ENQUIRY_EDITORIAL.map((ed, idx) => {
    const pStart = idx * 2 + 4;
    return `
      <div class="aw-cov-enq-card" style="background: rgba(255,255,255,0.97); color: #0f172a; border-radius: 4px; border-left: 3.5px solid #b45309; padding: 4px 7px; display: flex; flex-direction: column; justify-content: center;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 6px;">
          <span class="aw-cov-enq-title" style="font-family: var(--font-sans); font-size: 8.0pt; font-weight: 800; color: #0f172a;">${ed.ktCode}: ${esc(ed.shortTitle)}</span>
          <span class="aw-cov-enq-pp" style="font-family: var(--font-sans); font-size: 7.5pt; font-weight: 800; color: #6b1d2f; white-space: nowrap;">pp. ${pStart}–${pStart + 1}</span>
        </div>
        <div class="aw-cov-enq-q" style="font-family: var(--font-body); font-style: italic; font-size: 7.55pt; color: #334155; line-height: 1.18; margin-top: 1.5px;">${esc(ed.enquiryQuestion)}</div>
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
    const rawBlocks = (lesson.narrative_blocks || []).filter((b) => b.text && b.text.trim());

    const wbStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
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
        <span class="rh-left">ELIZABETHAN ENGLAND, c1568&ndash;1603 &bull; ${config.ktGroup}</span>
        <span class="rh-right">${config.ktCode} &bull; PART I</span>
      </header>
      <div class="enquiry-title-banner">
        <div class="enquiry-meta-row">
          <span class="enquiry-badge">${config.ktCode} &bull; ENQUIRY ${String(num).padStart(2, '0')} &bull; AQA 8145/2B/C</span>
          <span class="enquiry-subtitle-tag">${esc(config.versoSubtitle)}</span>
        </div>
        <h1 class="enquiry-main-title">${esc(config.title)}</h1>
        <div class="enquiry-question-box">
          <span class="eq-badge">KEY ENQUIRY QUESTION</span>
          <span class="eq-text">${esc(config.enquiryQuestion)}</span>
        </div>
      </div>
      <div class="prose-body"><div class="prose-columns">${parsedBlocks.slice(0, 3).map(renderBlock).join('')}</div></div>
      <footer class="page-running-footer">
        <span>HistoryStep &bull; Elizabethan England, c1568&ndash;1603 (AQA 8145/2B/C) &bull; Enquiry ${String(num).padStart(2, '0')} Part I</span>
        <span class="page-num">Page ${versoPage} / 28</span>
      </footer>
    </div>

    <div class="a4-page recto textbook-page ${config.densityClass}" data-page="${rectoPage}" id="page-${rectoPage}">
      <header class="page-running-header">
        <span class="rh-left">ELIZABETHAN ENGLAND, c1568&ndash;1603</span>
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
      <div class="prose-body"><div class="prose-columns">${parsedBlocks.slice(3, 5).map(renderBlock).join('')}</div></div>
      <footer class="page-running-footer">
        <span>HistoryStep &bull; Elizabethan England, c1568&ndash;1603 (AQA 8145/2B/C) &bull; Enquiry ${String(num).padStart(2, '0')} Part II</span>
        <span class="page-num">Page ${rectoPage} / 28</span>
      </footer>
    </div>`;
  });

  const quizCardsConfig = [
    { num: 1, range: 'pp. 4–7 • Enquiries 01–02', title: 'COURT, PATRONAGE, PRIVY COUNCIL & PARLIAMENT', qKey: 'card1' },
    { num: 2, range: 'pp. 8–11 • Enquiries 03–04', title: 'MARRIAGE, PROPAGANDA, ESSEX REBELLION & GOLDEN SPEECH', qKey: 'card2' },
    { num: 3, range: 'pp. 12–15 • Enquiries 05–06', title: 'GENTRY, HARDWICK HALL, EDUCATION & THEATRE', qKey: 'card3' },
    { num: 4, range: 'pp. 16–19 • Enquiries 07–08', title: 'POVERTY, 1601 POOR LAW, DRAKE, HAWKINS & ROANOKE', qKey: 'card4' },
    { num: 5, range: 'pp. 20–23 • Enquiries 09–10', title: 'MIDDLE WAY, JESUITS, PURITANS & WHITGIFT', qKey: 'card5' },
    { num: 6, range: 'pp. 24–27 • Enquiries 11–12', title: 'MARY QUEEN OF SCOTS, PLOTS & 1588 SPANISH ARMADA', qKey: 'card6' },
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
  <title>Elizabethan England, c1568–1603 &bull; 28-Page Master Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  ${styleBlock}
</head>
<body>
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead" data-department-name="The History Department">
      <span class="masthead-title"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</span>
      <span class="masthead-badge">KEY STAGE 4 &bull; AQA GCSE PAPER 2B (8145/2B/C)</span>
    </header>
    <div class="cover-title-group">
      <span class="cover-spec-pill">c1568 – 1603 &bull; AQA GCSE (9–1) History Paper 2 Section B (8145/2B/C)</span>
      <h1>Elizabethan England</h1>
      <p>c1568–1603 &bull; Court &amp; Parliament &bull; Life in Elizabethan Times &bull; Troubles at Home &amp; Abroad</p>
    </div>
    <div style="display: grid; grid-template-columns: 82mm 1fr; gap: 10px; align-items: stretch; margin-bottom: 2.5mm;">
      <div class="cover-hero-artwork-frame" style="margin-bottom: 0; display: flex; flex-direction: column;">
        <div class="cover-hero-img-box" style="height: 50mm; background: #16060b; overflow: hidden;">
          <img src="${coverImgData}" alt="The Armada Portrait of Queen Elizabeth I, c1588, showing the Queen resting her hand on a globe beside vignettes of English fireships and wrecked Spanish warships" style="object-fit: contain; width: 100%; height: 100%;">
        </div>
        <div class="cover-hero-caption" style="flex: 1; display: flex; align-items: center;">
          Plate I: The Armada Portrait of Queen Elizabeth I, c1588 (Woburn Abbey / Public Domain) — projecting imperial peace and naval triumph over Philip II’s fleet.
        </div>
      </div>
      <div class="cover-synopsis-card" style="margin-bottom: 0; justify-content: center;">
        <div class="cover-synopsis-header">
          <span class="cover-synopsis-badge">OVERVIEW &bull; c1568–1603</span>
          <span class="cover-synopsis-tag">COURT, CULTURE &amp; CRISIS</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>
            Between 1568 and 1603, Queen Elizabeth I guarded an insecure Protestant throne through patronage, careful Privy Council management, parliamentary compromise, and calculated marriage diplomacy as Europe’s Catholic powers closed ranks.
          </p>
          <p>
            Across twelve narrative enquiries, examine rising gentry mansions and Shakespeare’s playhouses alongside deepening 1590s poverty and ocean-going voyages, before tracing the Northern Rebellion, Mary Stuart’s execution, and the defeat of Spain’s 1588 Armada.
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
      <span class="header-center">AQA GCSE (9–1) HISTORY &bull; PAPER 2B (8145/2B/C)</span>
      <span class="header-right">INSIDE FRONT COVER &bull; PAGE 2</span>
    </header>
    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 12 Canonical Enquiries (Parts 1–3) &bull; AQA 8145/2B/C</p>
      </div>
      <span class="ichs-badge">AQA Specification Word-Lock</span>
    </div>
    <div class="inside-cover-content">${insideCoverHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Elizabethan England, c1568&ndash;1603 (AQA 8145/2B/C) &bull; Course Specification Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">AQA GCSE (9–1) HISTORY &bull; PAPER 2B (8145/2B/C)</span>
      <span class="header-right">CHRONOLOGICAL SPINE &bull; PAGE 3</span>
    </header>
    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>16 Defining Turning Points &amp; Causal Dominoes (c1568–1603) &bull; Advance Organiser</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>
    <div class="spine-container">${milestoneItemsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Elizabethan England, c1568&ndash;1603 (AQA 8145/2B/C) &bull; Master Chronological Milestone Spine</span>
      <span class="page-num">Page 3 / 28</span>
    </footer>
  </div>

  ${spreadsHtml}

  <div class="a4-page quiz-page" id="page-28" data-page="28">
    <header class="quiz-top-masthead">
      <div class="qtm-title-group">
        <h2>MASTER KNOWLEDGE RETRIEVAL QUIZ</h2>
        <p>60 Essential Recall Questions &bull; Elizabethan England, c1568–1603</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>
    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work systematically with a study partner or complete solo in your revision notebook. Each topic card targets 10 core specification facts, individuals, and turning points explained across the 12 narrative spreads. <em>(Zero answers printed.)</em>
    </div>
    <div class="quiz-grid">${quizCardsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Elizabethan England, c1568&ndash;1603 (AQA 8145/2B/C) &bull; Master Knowledge Retrieval Quiz</span>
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
      key: 'aqa_elizabethan_england_KT1',
      editionId: 'KT1',
      lessonIndices: [0, 1, 2, 3],
      period: 'c1568–1603',
      accent: '#6b1d2f', accentDark: '#2d0c18', accentSoft: '#fce7f3', accentTint: '#fff1f2', secondary: '#b45309',
      coverTitle: 'Elizabeth’s Court & Parliament',
      coverSubtitle: 'Royal Court, Patronage, Privy Council, Female Rule, Factional Rivalry & Essex’s Rebellion',
      heroImage: '/images/aqa_elizabethan_england/l01_banner_hampton_court.jpg',
      heroCaption: 'Hampton Court Palace on the Thames (Public Domain) — one of Elizabeth I’s principal royal residences where patronage, faction, and Privy Council business were decided.',
      synopsis: 'Trace how Elizabeth I balanced Burghley, Leicester, Hatton, and Walsingham inside her court and Privy Council; managed parliamentary taxation, Peter Wentworth’s free-speech clashes, and monopolies; turned royal marriage diplomacy into leverage; and survived Essex’s 1601 Rebellion.',
      milestones: [
        MILESTONE_SPINE[0],
        { date: '1558–1598', title: 'William Cecil, Lord Burghley Serves Forty Years', desc: 'From Secretary of State to Lord Treasurer, Burghley anchors domestic stability while Elizabeth uses Leicester and Hatton to prevent any single minister dominating policy.' },
        { date: '1566 & 1576', title: 'Parliamentary Clashes Over Succession & Free Speech', desc: 'Peter Wentworth demands open debate in 1576, forcing Elizabeth to police parliamentary royal prerogative via Council management and careful vetoes.' },
        { date: '1578–1581', title: 'French Courtship of Francis, Duke of Anjou', desc: 'Despite intense Privy Council protests against a French Catholic marriage, Elizabeth keeps Anjou courting England to deter Spanish aggression.' },
        { date: '1590s', title: 'Generational Shift: Rise of Sir Robert Cecil', desc: 'After Leicester, Walsingham, Hatton, and old Burghley die, Robert Cecil masters office paper trails while rival Robert Devereux, Earl of Essex craves war.' },
        MILESTONE_SPINE[14],
        MILESTONE_SPINE[15],
        { date: 'Mar 1603', title: 'Death of Elizabeth I & Accession of James VI', desc: 'Dying at Richmond Palace without naming an heir until her final hours, Elizabeth bequeaths a solvent, settled throne to Scotland’s Protestant King James VI.' },
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [0, 1, 2, 3, 4, 5],
    },
    {
      key: 'aqa_elizabethan_england_KT2',
      editionId: 'KT2',
      lessonIndices: [4, 5, 6, 7],
      period: 'c1568–1603',
      accent: '#047857', accentDark: '#064e3b', accentSoft: '#d1fae5', accentTint: '#ecfdf5', secondary: '#b45309',
      coverTitle: 'Life in Elizabethan Times',
      coverSubtitle: 'Gentry & Great Rebuilding, Theatre, 1601 Poor Law, Hawkins, Drake, Raleigh & Global Trade',
      heroImage: '/images/aqa_elizabethan_england/l05_banner_hardwick_hall.jpg',
      heroCaption: 'Hardwick Hall in Derbyshire, designed by Robert Smythson for Bess of Hardwick in the 1590s (CC BY-SA / Public Domain) — emblem of gentry wealth.',
      synopsis: 'Test the ‘Golden Age’ claim across gentry mansions like Hardwick Hall, grammar schools, and Shakespeare’s playhouses alongside urban poverty, Thomas Harman’s rogue pamphlets, the 1601 Poor Law, and voyages spanning Drake’s circumnavigation, Roanoke, and Hawkins’s slave trading.',
      milestones: [
        MILESTONE_SPINE[2],
        { date: '1570', title: 'Norwich Census of the Poor Pioneer Relief', desc: 'Norwich surveys 2,359 impoverished residents and taxes wealthier citizens to fund spinning work and food, providing a blueprint for national legislation.' },
        { date: '1576', title: 'James Burbage Opens The Theatre in Shoreditch', desc: 'London gains its first purpose-built playhouse beyond City aldermen’s jurisdiction, creating commercial drama later crowned by the 1599 Globe.' },
        MILESTONE_SPINE[8],
        { date: '1584–1590', title: 'Walter Raleigh Sponsors Roanoke Expeditions', desc: 'English settlers clash fatally with Chief Wingina’s Secotan Algonquian nation on Roanoke Island before returning later to find the Lost Colony vanished.' },
        { date: '1590–1597', title: 'Hardwick Hall Completed & 1590s Dearth', desc: 'Bess of Hardwick raises her glittering glass-fronted prodigy house just as four wet summers push rural and urban labourers toward starvation.' },
        MILESTONE_SPINE[13],
        { date: '31 Dec 1600', title: 'Charter of the English East India Company', desc: 'Elizabeth grants London merchants a monopoly for direct spice voyages to Asia, establishing England’s corporate entry into Asian maritime commerce.' },
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [6, 7, 9, 10, 11, 13],
    },
    {
      key: 'aqa_elizabethan_england_KT3',
      editionId: 'KT3',
      lessonIndices: [8, 9, 10, 11],
      period: 'c1568–1603',
      accent: '#1e3a5f', accentDark: '#0f172a', accentSoft: '#dbeafe', accentTint: '#eff6ff', secondary: '#b45309',
      coverTitle: 'Troubles at Home & Abroad',
      coverSubtitle: 'Religious Settlement, Catholics & Puritans, Mary Queen of Scots, Spanish War & 1588 Armada',
      heroImage: '/images/aqa_elizabethan_england/l12_banner_spanish_armada.jpg',
      heroCaption: 'The defeat of the Spanish Armada in August 1588 (National Maritime Museum / Public Domain) — ending Philip II’s invasion enterprise.',
      synopsis: 'Examine Elizabeth’s 1559 ‘Middle Way’, the 1569 Northern Rebellion, 1570 Papal Bull, and Jesuit missionaries alongside Puritan challenges under Grindal and Whitgift; follow Walsingham’s espionage against Mary Stuart through Ridolfi, Throckmorton, and Babington to Fotheringhay and the 1588 Armada.',
      milestones: [
        MILESTONE_SPINE[3],
        MILESTONE_SPINE[4],
        MILESTONE_SPINE[5],
        MILESTONE_SPINE[6],
        MILESTONE_SPINE[9],
        { date: '1583', title: 'Whitgift’s Three Articles Break Puritan Presbytery', desc: 'New Archbishop John Whitgift demands clerical subscription to the Prayer Book and bishops, driving stubborn nonconformists out of parish pulpits.' },
        MILESTONE_SPINE[10],
        MILESTONE_SPINE[11],
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [14, 15, 16, 17, 2, 0],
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
      unitId: 'aqa_elizabethan_england',
      editionId: kc.editionId,
      template: '12p_4spreads',
      lessonIndices: kc.lessonIndices,
      htmlNames: [`textbook_${kc.editionId}_PUBLISHER.html`, `textbook_${kc.editionId}.html`],
      pdfName: `aqa_elizabethan_england_textbook_${kc.editionId}.pdf`,
      seriesKicker: `AQA GCSE (9–1) HISTORY · PAPER 2B (8145/2B/C) · PART ${kc.editionId.slice(2)}`,
      unitKicker: `ELIZABETHAN ENGLAND, c1568–1603 · ${kc.editionId} (${kc.period})`,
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
      heroBg: '#16060b',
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
  console.log('🏛️ COMPILING 28-PAGE MASTER TEXTBOOK + 3x 12p PART TEXTBOOKS (AQA 8145/2B/C)');
  console.log('======================================================================\n');

  const unitData = loadUnitData();
  const htmlContent = buildAqaElizabethanTextbookHtml();
  const htmlOutputDir = path.join(ROOT_DIR, 'public', 'units', 'aqa_elizabethan_england');
  const rootHtmlOutputDir = path.join(ROOT_DIR, 'units', 'aqa_elizabethan_england');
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
    printSpaceAuditReport(auditResults, 'aqa_elizabethan_england/textbook_UNIFIED.html');
    if (auditResults.hasErrors) {
      throw new Error('AQA Elizabethan England 28-page Master Textbook reprographic audit failed');
    }

    for (const pNum of [1, 2, 3, 4, 28]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `aqa_elizabethan_tb_p${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }

    const pdfPath = path.join(pdfOutputDir, 'aqa_elizabethan_england_textbook.pdf');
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

    registerKtBookletsInMemory(unitData);
    for (const ktKey of ['aqa_elizabethan_england_KT1', 'aqa_elizabethan_england_KT2', 'aqa_elizabethan_england_KT3']) {
      await compileUnit(ktKey, browser);
      const qaDir = path.join(__dirname, 'qa_screenshots', ktKey);
      if (fs.existsSync(qaDir)) fs.rmSync(qaDir, { recursive: true, force: true });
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

module.exports = { buildAqaElizabethanTextbookHtml, main };
