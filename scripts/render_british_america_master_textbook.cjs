/**
 * scripts/render_british_america_master_textbook.cjs
 *
 * UNIFIED 36-PAGE MASTER CLASSROOM TEXTBOOK + 3 SLIM KEY-TOPIC TEXTBOOKS (16p / 20p / 16p)
 * Option P2: British America, 1713–83: empire and revolution (Pearson Edexcel GCSE 9–1 / 1HI0/P2)
 *
 * Pure narrative reading anthologies:
 * - Zero primary sources, zero vocab sidebars, zero exam rubrics, zero [1.1] pills, zero maps on Page 3.
 * - Reads 100% verbatim prose from data/british_america.json and spec points from public/data/specifications/paper2_p2_british_america.json.
 * - Exact saddle-stitch multiples of 4 pages verified via pdf-parse + 0px overflow:
 *     UNIFIED: 36 pages (Cover + Spec + 16-Node Spine + 16x2p Spreads + 80-Q Quiz Back Cover)
 *     KT1:     16 pages (Cover + Spec + KT1 Spine + 5x2p Spreads + Figures/Terms + Synthesis + Quiz)
 *     KT2:     20 pages (Cover + Spec + KT2 Spine + 6x2p Spreads + Figures/Terms + Synthesis + Notes + Quiz)
 *     KT3:     16 pages (Cover + Spec + KT3 Spine + 5x2p Spreads + Figures/Terms + Synthesis + Quiz)
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT_DIR, 'public', 'units', 'british_america');
const ROOT_UNIT_DIR = path.join(ROOT_DIR, 'units', 'british_america');
const PDF_DIR = path.join(ROOT_DIR, 'public', 'pdfs');

const ACCENT = '#0369a1';
const ACCENT_DARK = '#0c4a6e';
const ACCENT_SOFT = '#e0f2fe';
const ACCENT_TINT = '#f0f9ff';
const GOLD = '#b45309';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function getBase64Image(relPath) {
  const clean = String(relPath || '').replace(/^\//, '');
  const full = path.join(ROOT_DIR, 'public', clean);
  if (fs.existsSync(full) && fs.statSync(full).isFile()) {
    const ext = path.extname(full).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : ext === '.svg' ? 'image/svg+xml' : 'image/jpeg';
    return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
  }
  return relPath;
}

function cleanProse(text) {
  return String(text || '')
    .replace(/<span\s+class=["'](?:para-ref|para-pill|archival-meta-tag)["']>[^<]*<\/span>\s*/gi, '')
    .replace(/\[\d+\.\d+[A-Z]?\]\s*/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function extractParagraphs(rawHtml) {
  return String(rawHtml || '')
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>\s*<br\s*\/?>/gi, '\n\n')
    .replace(/<\/?p[^>]*>/gi, '')
    .split(/\n\s*\n|\n/)
    .map((p) => cleanProse(p))
    .filter(Boolean);
}

const MILESTONE_SPINE = [
  { kt: 1, date: '1713', title: 'Treaty of Utrecht Opens Colonial Peace', desc: 'Twelve British colonies hug the Atlantic coast with ~360,000 inhabitants before rapid Scots-Irish and German migration.' },
  { kt: 1, date: '1717–18', title: 'Piracy Act & Spotswood Hunts Blackbeard', desc: 'George I’s royal pardon, tougher courts, and Spotswood’s Ocracoke raid end Golden Age piracy along American shores.' },
  { kt: 1, date: '1733', title: 'Georgia Founded & Molasses Act Passed', desc: 'Oglethorpe bans slavery in Georgia (1735) while New England merchants dodge the heavy 6d foreign molasses duty.' },
  { kt: 1, date: '1738–39', title: 'Fort Mose & the Stono Rebellion', desc: 'Spain’s free Black sanctuary inspires Jemmy’s armed Carolina march; militia crush the uprising before nightfall.' },
  { kt: 1, date: '1740–41', title: 'Negro Act & New York Conspiracy Trials', desc: 'South Carolina outlaws drums, literacy, and gatherings; fire panic and Mary Burton’s claims execute 34 in New York.' },
  { kt: 2, date: '1734–45', title: 'Great Awakening & George Whitefield', desc: 'Outdoor revivals split Old Lights and New Lights, weakening blind deference across thirteen colonies.' },
  { kt: 2, date: '1731–54', title: 'Enlightenment, Franklin & Albany Plan', desc: 'Subscription libraries, 25+ newspapers, and Franklin’s kite experiment peak alongside his rejected 1754 unity plan.' },
  { kt: 2, date: '1744–48', title: 'King George’s War & Louisbourg Returned', desc: 'New England volunteers capture Louisbourg only to watch Britain trade it back to France for peace.' },
  { kt: 2, date: '1754–57', title: 'Braddock’s Defeat & Fort William Henry', desc: 'French alliances and ambush tactics leave divided British colonies reeling across the Ohio frontier.' },
  { kt: 2, date: '1758–60', title: 'Pitt, Treaty of Easton & Quebec Falls', desc: 'William Pitt’s naval blockade and Wolfe’s climb to the Plains of Abraham break New France permanently.' },
  { kt: 2, date: '1763–64', title: 'Treaty of Paris, Pontiac & Proclamation Act', desc: 'Britain gains Canada and £130m debt; Pontiac captures 8 forts, forcing the Appalachian land ban.' },
  { kt: 2, date: 'Dec 1763–64', title: 'Paxton Boys & Grenville’s Sugar Act', desc: 'Backcountry vigilantes murder 20 Conestoga people; Grenville ends salutary neglect with revenue taxes and Halifax courts.' },
  { kt: 3, date: '1765–70', title: 'Stamp Act, Townshend & Boston Massacre', desc: 'Boycotts force Stamp Act repeal; 4,000 redcoats enter Boston (1768) before five die on King Street.' },
  { kt: 3, date: '1773–75', title: 'Tea Party, Intolerable Acts & Lexington', desc: 'Punishing Boston unites twelve colonies in Congress, triggering gunfire at Lexington, Concord, and Bunker Hill.' },
  { kt: 3, date: '1776–78', title: 'Independence, Saratoga & Foreign Allies', desc: 'Paine’s Common Sense and the Declaration lead into Saratoga (1777), winning French and Spanish backing.' },
  { kt: 3, date: '1781–83', title: 'Yorktown, Peace of Paris & Exile', desc: 'Cornwallis surrenders 8,000 troops; independence leaves slavery intact, Indigenous lands lost, and 80,000 Loyalists exiled.' },
];

const KT_META = {
  1: {
    keyTopicNum: 1, pages: 16, dateRange: '1713–41', title: 'British Settlement in North America',
    subtitle: 'Immigration, Atlantic Trade, Piracy Suppression, Slavery & Early Revolts',
    specTitle: 'Key Topic 1: British settlement in North America, 1713–41',
    heroImg: '/images/british_america/plate_georgia_savannah_1734.jpg',
    heroCaption: 'Peter Gordon’s 1734 view of Savannah, Georgia, illustrating planned colonial expansion on Britain’s southern frontier.',
    lessonIndices: [0, 1, 2, 3, 4],
    synopsis: [
      'Between 1713 and 1741, British North America more than doubled in population as Scots-Irish, German, and enslaved African arrivals transformed coastal towns and backcountry valleys. Britain cleared pirate fleets along Atlantic lanes through royal pardons, naval patrols, and Governor Spotswood’s 1718 expedition against Blackbeard.',
      'Beneath growing prosperity lay harsh dependence on racial slavery and smuggling. Enslaved Africans faced brutal Middle Passage crossings, Carolina rice swamps, and strict slave codes—sparking resistance from Jemmy’s Stono march (1739) to Spain’s free Black fort at Fort Mose and panic trials in New York (1741).',
    ],
    figures: [
      { name: 'Governor Alexander Spotswood', role: 'Lieutenant Governor of Virginia', detail: 'Privately funded the sloop raid that killed Blackbeard at Ocracoke Inlet in November 1718.' },
      { name: 'Edward Teach (‘Blackbeard’)', role: 'Pirate Captain', detail: 'Blockaded Charleston harbour in 1718 before dying in deck fighting against Lieutenant Maynard.' },
      { name: 'James Oglethorpe', role: 'Founder of Georgia (1733)', detail: 'Established a southern buffer against Spain with an early 1735 ban on slavery.' },
      { name: 'Francisco Menéndez', role: 'Commander of Fort Mose', detail: 'Escaped Carolina slavery to lead Spain’s free Black garrison north of St. Augustine.' },
      { name: 'Jemmy (Cato)', role: 'Stono Rebellion Leader', detail: 'Organised armed Kongolese fighters marching south toward Spanish Florida in September 1739.' },
      { name: 'Mary Burton', role: '1741 New York Witness', detail: 'Sixteen-year-old indentured servant whose shifting claims drove the 1741 conspiracy trials.' },
    ],
    terms: [
      { term: 'Great Wagon Road', def: 'Inland migration route carrying Scots-Irish and German families into the backcountry.' },
      { term: 'Piracy Act (1717)', def: 'Allowed non-jury vice-admiralty trials and bounties to break Atlantic pirate crews.' },
      { term: 'Middle Passage', def: 'Deadly forced ocean voyage carrying kidnapped West Africans to American plantations.' },
      { term: 'Negro Act (1740)', def: 'South Carolina law banning drums, reading, self-grown food, and group meetings after Stono.' },
      { term: 'Molasses Act (1733)', def: 'Heavy 6d foreign sugar duty widely evaded by New England rum smugglers.' },
      { term: 'Salutary neglect', def: 'Walpole’s unofficial light-touch enforcement allowing merchants decades of low interference.' },
    ],
    synthesisNote: 'By 1741, British America looked wealthier and safer on paper than in 1713—pirate fleets were gone and ports boomed. Yet three fault lines already threatened future stability: restless backcountry settlers angry at coastal elites, white planters terrified of enslaved resistance, and merchants trained by salutary neglect to treat strict British tax collection as an outrage.',
  },
  2: {
    keyTopicNum: 2, pages: 20, dateRange: '1742–64', title: 'A Disrupted Society',
    subtitle: 'Great Awakening, Enlightenment, French & Indian War, Pontiac & Sugar Act',
    specTitle: 'Key Topic 2: A disrupted society, 1742–64',
    heroImg: '/images/british_america/l09_banner_quebec_1759.jpg',
    heroCaption: 'Benjamin West’s painting of the fall of Quebec (1759), the turning point that reshaped North America’s balance of power.',
    lessonIndices: [5, 6, 7, 8, 9, 10],
    synopsis: [
      'Between 1742 and 1764, ideas and global war permanently disrupted colonial obedience. Travelling preachers like George Whitefield ignited the Great Awakening while Benjamin Franklin linked rising literacy, libraries, and science to Enlightenment debate.',
      'Imperial warfare with France culminated in Pitt and Wolfe capturing Quebec (1759) and the 1763 Treaty of Paris—yet total victory unleashed immediate crisis. Pontiac’s Rebellion, the Proclamation Act, the Paxton Boys murders, £130m of war debt, and Grenville’s 1764 Sugar Act shattered trust between London and the colonies.',
    ],
    figures: [
      { name: 'George Whitefield', role: 'Revivalist Preacher', detail: 'Drew outdoor crowds up to 20,000 across seven tours, creating America’s first shared cultural moment.' },
      { name: 'Benjamin Franklin', role: 'Printer, Scientist & Civic Leader', detail: 'Founded America’s first lending library, hospital, and kite experiment, plus the 1754 Albany Plan.' },
      { name: 'William Pitt', role: 'British War Minister', detail: 'Borrowed heavily to starve New France at sea and capture Louisbourg, Quebec, and Montreal.' },
      { name: 'Major-General James Wolfe', role: 'Commander at Quebec', detail: 'Scaled cliffs to the Plains of Abraham on 13 September 1759, breaking Montcalm’s line.' },
      { name: 'Neolin & Chief Pontiac', role: 'Lenape Prophet & Odawa Leader', detail: 'United Great Lakes nations in 1763, seizing eight smaller British forts after Amherst cut gifts.' },
      { name: 'George Grenville', role: 'British Prime Minister', detail: 'Ended salutary neglect with the 1764 Sugar Act, Currency Act, and non-jury Halifax courts.' },
    ],
    terms: [
      { term: 'Old vs. New Lights', def: 'Established church traditionalists split against enthusiastic revivalist congregations.' },
      { term: 'Albany Plan (1754)', def: 'Franklin’s failed unity scheme backed by his iconic Join, or Die newspaper woodcut.' },
      { term: 'Treaty of Easton (1758)', def: 'Promised Indigenous nations western land protection, weakening France’s frontier allies.' },
      { term: 'Proclamation Act (1763)', def: 'Closed lands west of the Appalachian ridge to colonial farmers after Pontiac’s War.' },
      { term: 'Paxton Boys (1763–64)', def: 'Scots-Irish vigilantes who killed 20 peaceful Conestoga people and marched on Philadelphia.' },
      { term: 'Sugar Act (1764)', def: 'Revenue tax cutting molasses to 3d while enforcing strict Halifax non-jury trials.' },
    ],
    synthesisNote: 'Defeating France in 1763 looked like Britain’s greatest triumph—yet it removed the single fear that had kept colonies clinging to London for protection. Simultaneously, Britain’s £130 million debt pushed Grenville to abandon salutary neglect right during a postwar slump. By 1764, colonists already knew the rallying cry of no taxation without representation.',
  },
  3: {
    keyTopicNum: 3, pages: 16, dateRange: '1765–83', title: 'The Loss of an Empire',
    subtitle: 'Tax Resistance, Revolution, Saratoga, Yorktown & Uneven Aftermath',
    specTitle: 'Key Topic 3: The loss of an empire, 1765–83',
    heroImg: '/images/british_america/l15_banner_yorktown_1781.jpg',
    heroCaption: 'John Trumbull’s depiction of Cornwallis’s surrender at Yorktown (October 1781), ending Britain’s will to continue the war.',
    lessonIndices: [11, 12, 13, 14, 15],
    synopsis: [
      'From the Stamp Act of 1765 to the Intolerable Acts of 1774, every British effort to assert parliamentary authority united rival colonies more tightly. Boycotts, Sons and Daughters of Liberty, the Boston Massacre, and the Tea Party spiralled into gunfire at Lexington and Concord in April 1775.',
      'Thomas Paine’s Common Sense and the Declaration of Independence recast rebellion as a fight for natural rights. American survival at Valley Forge and victory at Saratoga (1777) drew France and Spain into a global war, trapping Cornwallis at Yorktown (1781). Peace in 1783 delivered independence—yet left southern slavery intact, Indigenous lands exposed, and up to 80,000 Loyalists exiled.',
    ],
    figures: [
      { name: 'Crispus Attucks', role: 'Dockworker & Massacre Victim', detail: 'Sailor of African and Wampanoag heritage, first killed on King Street (5 March 1770).' },
      { name: 'Mercy Otis Warren', role: 'Patriot Writer & Boycott Advocate', detail: 'Mocked royal officials in plays and championed homespun cloth against British duties.' },
      { name: 'Thomas Paine', role: 'Author of Common Sense', detail: 'Sold over 120,000 plain-English copies attacking monarchy and urging total independence.' },
      { name: 'George Washington', role: 'Continental Army Commander', detail: 'Held an exhausted army alive from Trenton and Valley Forge through Yorktown (1781).' },
      { name: 'Thayendanegea (Joseph Brant)', role: 'Mohawk Diplomat & Leader', detail: 'Backed Britain to defend Haudenosaunee homelands before leading followers to Niagara.' },
      { name: 'Boston King', role: 'Black Loyalist Memoirist', detail: 'Evacuated on the 1783 Book of Negroes; helped build Birchtown before sailing to Sierra Leone.' },
    ],
    terms: [
      { term: 'Stamp Act (1765)', def: 'First direct internal tax on colonial paper, uniting nine colonies at Congress.' },
      { term: 'Declaratory Act (1766)', def: 'Paired Stamp Act repeal with London’s claim to bind colonies in all cases.' },
      { term: 'Intolerable Acts (1774)', def: 'Shut Boston Harbour and stripped Massachusetts self-rule, uniting twelve colonies.' },
      { term: 'Saratoga (Oct 1777)', def: 'Burgoyne’s surrender of 6,000 troops, unlocking French (1778) and Spanish (1779) aid.' },
      { term: 'Yorktown (Oct 1781)', def: 'De Grasse’s fleet and allied guns trapped 8,000 redcoats, breaking Britain’s war will.' },
      { term: 'Book of Negroes (1783)', def: 'British ledger recording over 3,000 freed Black Loyalists evacuated from New York.' },
    ],
    synthesisNote: 'Independence came from two colliding forces: Britain’s own strategic mistakes across three thousand miles of ocean, and decisive French sea power after Saratoga. Yet the 1783 Peace of Paris distributed liberty unevenly—launching northern abolition and a loyal Canadian refuge while leaving 700,000 enslaved in the south and stripping Indigenous nations of the Proclamation Line.',
  },
};

function loadUnit() {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'british_america.json'), 'utf8'));
}
function loadSpec() {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', 'paper2_p2_british_america.json'), 'utf8'));
}

function buildQuizCards(lessons, isUnified) {
  const perLesson = isUnified ? 3 : 5;
  const cards = [];
  for (let i = 0; i < lessons.length; i += 2) {
    const lA = lessons[i], lB = lessons[i + 1];
    if (lB) {
      cards.push({
        title: `${lA.prefix} & ${lB.prefix}`,
        sub: `${lA.prefix}–${lB.prefix} Active Recall`,
        qs: [
          ...(lA.quiz || []).slice(0, perLesson).map((q) => String(q.question || q.q || '').trim()),
          ...(lB.quiz || []).slice(0, perLesson).map((q) => String(q.question || q.q || '').trim()),
        ],
      });
    } else {
      cards.push({
        title: `${lA.prefix} Retrieval`,
        sub: lA.title.replace(/^KT \d+\.\d+:\s*/, '').replace(/\s*\([^)]*\)\s*$/, '').trim(),
        qs: (lA.quiz || []).slice(0, Math.min(10, perLesson * 2)).map((q) => String(q.question || q.q || '').trim()),
      });
    }
  }
  return cards;
}

function baseCss() {
  return `<style>
    @page { size: A4 portrait; margin: 0; }
    :root { --accent:${ACCENT}; --accent-dark:${ACCENT_DARK}; --accent-soft:${ACCENT_SOFT}; --accent-tint:${ACCENT_TINT}; --gold:${GOLD}; --ink:#1e293b; --muted:#475569; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { background: #e2e8f0; color: var(--ink); font-family: 'Lora', Georgia, serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .a4-page { width: 210mm; height: 297mm; background: #fff; position: relative; overflow: hidden; page-break-after: always; display: flex; flex-direction: column; }
    .a4-page:last-child { page-break-after: avoid; }
    .run-head { display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 700; letter-spacing: 0.4px; text-transform: uppercase; color: var(--accent-dark); border-bottom: 1.5px solid var(--accent); padding-bottom: 2mm; margin-bottom: 3.5mm; }
    .run-foot { display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 600; color: #475569; border-top: 0.8px solid #cbd5e1; padding-top: 1.8mm; margin-top: auto; }
    .interior-pad { flex: 1; display: flex; flex-direction: column; padding: 11mm 14mm 9mm; min-height: 0; }
    .verso-pad { padding-right: 16mm; padding-left: 12mm; }
    .recto-pad { padding-left: 16mm; padding-right: 12mm; }
    .spread-banner { background: linear-gradient(135deg, var(--accent-dark), var(--accent)); color: #fff; border-radius: 5px; padding: 3.5mm 4.5mm; margin-bottom: 3.5mm; }
    .badge-row { display: flex; gap: 6px; align-items: center; margin-bottom: 1.5mm; }
    .pill { font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; letter-spacing: 0.5px; text-transform: uppercase; background: rgba(255,255,255,0.18); color: #fff; padding: 1mm 2.2mm; border-radius: 3px; }
    .eq-box { background: var(--accent-tint); border-left: 3.5px solid var(--accent); padding: 2.2mm 3.5mm; margin-bottom: 3.5mm; font-size: 9pt; line-height: 1.35; }
    .eq-lbl { font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800; letter-spacing: 0.6px; text-transform: uppercase; color: var(--accent-dark); display: block; margin-bottom: 0.6mm; }
    .nar-cols { flex: 1; column-count: 2; column-gap: 7mm; column-rule: 0.6px solid #e2e8f0; column-fill: balance; min-height: 0; overflow: hidden; }
    .blk-section { break-inside: auto; margin-bottom: 3.5mm; }
    .blk-section:last-child { margin-bottom: 0; }
    .blk-head { break-after: avoid; break-inside: avoid; font-family: 'Cinzel', Georgia, serif; font-size: 9.8pt; font-weight: 800; color: var(--accent-dark); border-bottom: 1.5px solid var(--accent-soft); padding-bottom: 0.8mm; margin: 0 0 1.4mm; }
    .nar-p { font-size: 11.4pt; line-height: 1.56; text-align: left; margin-bottom: 2.2mm; color: #1e293b; }
    .nar-p:last-child { margin-bottom: 0; }
    .spread-stage-q { break-inside: avoid; break-before: avoid; background: var(--accent-tint); border-left: 2.5px solid var(--accent-dark); padding: 3.5px 7px; margin: 4.5px 0 0 0; border-radius: 0 3px 3px 0; display: flex; align-items: baseline; gap: 5px; line-height: 1.26; }
    .spread-stage-q .sq-kicker { font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 900; letter-spacing: 0.06em; text-transform: uppercase; color: var(--accent-dark); background: #bae6fd; padding: 1px 4.5px; border-radius: 2px; flex-shrink: 0; }
    .spread-stage-q .sq-text { font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 700; color: var(--accent-dark); line-height: 1.26; text-align: left; }
    .cov-top { background: var(--accent-dark); color: #fff; padding: 4mm 12mm; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800; letter-spacing: 0.8px; display: flex; justify-content: space-between; border-bottom: 3px solid var(--gold); }
    .cov-body { flex: 1; padding: 5.5mm 12mm 4.5mm; display: flex; flex-direction: column; min-height: 0; }
    .cov-hero { background: #0f172a; padding: 2.6mm; border-radius: 5px; text-align: center; margin: 3mm 0 1.8mm; }
    .cov-hero img { width: 100%; height: 78mm; object-fit: contain; display: block; margin: 0 auto; }
    .cov-hero.is-unified img { height: 70mm; }
    .cov-cap { font-size: 8.2pt; font-style: italic; color: #475569; text-align: center; margin-bottom: 3.2mm; }
    .cov-syn-body { background: var(--accent-tint); border: 1px solid #bae6fd; border-left: 4px solid var(--accent); padding: 3.2mm 4.4mm; margin-bottom: 3.2mm; border-radius: 3px; }
    .cov-syn-body p { font-size: 9.2pt; line-height: 1.44; margin-bottom: 1.6mm; }
    .cov-syn-body p:last-child { margin-bottom: 0; }
    .cov-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 2.2mm 2.8mm; align-content: start; }
    .cov-card { border: 0.9px solid #cbd5e1; border-left: 3.5px solid var(--accent); border-radius: 3px; padding: 2.2mm 3mm; background: #fff; }
    .cov-card-t { font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 800; color: var(--accent-dark); display: flex; justify-content: space-between; line-height: 1.22; }
    .cov-card-q { font-size: 8.0pt; color: #334155; line-height: 1.28; margin-top: 1.0mm; }
    .cov-strip { margin-top: auto; background: #f8fafc; border: 1px solid #cbd5e1; border-top: 3px solid var(--accent-dark); border-radius: 4px; padding: 2.8mm 3.6mm; }
    .cov-strip-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; }
    .cov-strip-grid.is-kt { grid-template-columns: repeat(4, 1fr); gap: 2.2mm; }
    .cov-strip-box { border-right: 0.7px solid #cbd5e1; padding-right: 2.6mm; font-family: 'Inter', sans-serif; font-size: 7.7pt; line-height: 1.32; color: #334155; }
    .cov-strip-box:last-child { border-right: none; padding-right: 0; }
    .cov-strip-box strong { display: block; color: var(--accent-dark); font-size: 7.9pt; margin-bottom: 0.6mm; }
    .cov-foot { background: #f1f5f9; border-top: 1.5px solid var(--accent-dark); padding: 2.6mm 12mm; font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 700; color: #334155; display: flex; justify-content: space-between; }
    .spine-item { display: flex; gap: 3mm; align-items: flex-start; padding: 1.2mm 0; border-bottom: 0.5px dotted #cbd5e1; }
    .spine-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); margin-top: 4px; flex-shrink: 0; }
    .spine-date { font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: var(--accent-dark); width: 22mm; flex-shrink: 0; }
    .spec-kt { margin-bottom: 3mm; border: 0.8px solid #cbd5e1; border-radius: 4px; overflow: hidden; }
    .spec-kt-h { background: var(--accent-dark); color: #fff; font-family: 'Inter', sans-serif; font-size: 8pt; font-weight: 800; padding: 1.6mm 3mm; }
    .spec-kt-b { padding: 1.8mm 3mm; font-size: 7.6pt; line-height: 1.32; }
    .quiz-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.9mm 2.6mm; align-content: start; min-height: 0; }
    .quiz-card { border: 0.9px solid #94a3b8; border-top: 2.5px solid var(--accent-dark); border-radius: 3px; padding: 1.8mm 2.5mm; background: #f8fafc; }
    .quiz-card h4 { font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 800; color: var(--accent-dark); border-bottom: 0.8px solid #cbd5e1; padding-bottom: 0.7mm; margin-bottom: 1.0mm; }
    .quiz-card ol { margin-left: 4.2mm; font-size: 7.6pt; line-height: 1.24; }
    .quiz-card li { margin-bottom: 0.58mm; }
    .quiz-grid.is-kt { gap: 2.6mm 3mm; }
    .quiz-grid.is-kt .quiz-card { padding: 2.3mm 2.9mm; }
    .quiz-grid.is-kt .quiz-card h4 { font-size: 8.1pt; padding-bottom: 0.9mm; margin-bottom: 1.3mm; }
    .quiz-grid.is-kt .quiz-card ol { font-size: 8.3pt; line-height: 1.36; }
    .quiz-grid.is-kt .quiz-card li { margin-bottom: 1.2mm; }
    .quiz-protocol { margin-top: auto; background: var(--accent-tint); border: 1px solid #bae6fd; border-left: 4px solid var(--accent-dark); border-radius: 4px; padding: 2.4mm 3.8mm; font-family: 'Inter', sans-serif; font-size: 7.7pt; line-height: 1.34; color: #1e293b; }
    .ref-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 2.5mm; margin-bottom: 4mm; }
    .ref-card { border: 0.8px solid #cbd5e1; border-left: 3.5px solid var(--accent); padding: 2.5mm 3mm; border-radius: 3px; }
    .note-line { border-bottom: 0.6px solid #94a3b8; height: 8.5mm; }
  </style>`;
}

function renderSpecPage(unitData, specData, ktFilter, pNum, totalPages, bookLabel) {
  const sections = (specData.sections || []).filter((s) => !ktFilter || s.title.includes(`Key topic ${ktFilter}`));
  const html = sections.map((sec) => {
    const body = (sec.topics || []).map((t) => `<div style="margin-bottom:1.2mm;"><strong>${esc(t.title)}:</strong> ${(t.points || []).map(esc).join(' • ')}</div>`).join('');
    return `<div class="spec-kt"><div class="spec-kt-h">${esc(sec.title)}</div><div class="spec-kt-b">${body}</div></div>`;
  }).join('');
  return `<div class="a4-page" id="page-${pNum}"><div class="interior-pad verso-pad">
    <div class="run-head"><span>${esc(bookLabel)}</span><span>Specification Directory</span></div>
    <h2 style="font-family:'Cinzel',serif; font-size:14pt; color:var(--accent-dark); margin-bottom:1.5mm;">Official Course Specification &amp; Enquiry Map</h2>
    <p style="font-size:8.4pt; color:#475569; margin-bottom:3mm;">Aligned verbatim to Pearson Edexcel GCSE (9–1) History Option P2 (1HI0/P2) — Independent classroom resource, not endorsed by Pearson.</p>
    <div data-autofit-page style="flex:1; min-height:0; overflow:hidden;">${html}</div>
    <div class="run-foot"><span>HistoryStep • Key Figures &amp; Terminology</span><span>Page ${pNum} / ${totalPages}</span></div>
  </div></div>`;
}

function renderSpinePage(ktFilter, pNum, totalPages, bookLabel) {
  const items = MILESTONE_SPINE.filter((m) => !ktFilter || m.kt === ktFilter);
  const rows = items.map((m) => `<div class="spine-item"><div class="spine-dot"></div><div class="spine-date">${esc(m.date)}</div><div style="flex:1;"><strong style="font-family:'Inter',sans-serif; font-size:8.5pt; color:#0f172a;">${esc(m.title)}</strong><div style="font-size:7.9pt; color:#334155; line-height:1.28;">${esc(m.desc)}</div></div></div>`).join('');
  return `<div class="a4-page" id="page-${pNum}"><div class="interior-pad recto-pad">
    <div class="run-head"><span>${esc(bookLabel)}</span><span>Chronological Milestone Spine</span></div>
    <h2 style="font-family:'Cinzel',serif; font-size:14pt; color:var(--accent-dark); margin-bottom:1.2mm;">${ktFilter ? `Key Topic ${ktFilter} Turning Points` : 'Sixteen Defining Turning Points (1713–1783)'}</h2>
    <p style="font-size:8.2pt; color:#475569; margin-bottom:3mm;">Sixteen defining causal turning points arranged chronologically — 1713 to 1783.</p>
    <div data-autofit-page style="flex:1; min-height:0; overflow:hidden; border-left:2px solid var(--accent-soft); padding-left:3mm;">${rows}</div>
    <div class="run-foot"><span>HistoryStep • Key Figures &amp; Terminology</span><span>Page ${pNum} / ${totalPages}</span></div>
  </div></div>`;
}

function renderSpreadPages(lesson, lessonNum, pLeft, totalPages, bookLabel) {
  const pRight = pLeft + 1;
  const blocks = lesson.narrative_blocks || [];
  const wbStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
  const cdStages = Array.isArray(lesson.causal_domino_spine?.stages) ? lesson.causal_domino_spine.stages : [];
  const getStageQ = (idx, b) => {
    const raw = (wbStages[idx] && wbStages[idx].question) || (cdStages[idx] && cdStages[idx].question) || b?.question || '';
    return String(raw).replace(/^["'“\s]+|["'”\s]+$/g, '').trim();
  };
  const renderBlock = (b, idx) => {
    const paras = extractParagraphs(b.text || b.content).map((p) => `<p class="nar-p">${p}</p>`).join('');
    const q = getStageQ(idx, b);
    const qHtml = q ? `<div class="spread-stage-q spread-stage-q-bottom"><span class="sq-kicker">Check</span><span class="sq-text">${esc(q)}</span></div>` : '';
    return `<section class="blk-section"><div class="blk-head">[${lessonNum}.${b.act || idx + 1}] ${esc(b.title)}</div>${paras}${qHtml}</section>`;
  };
  const leftHtml = blocks.slice(0, 3).map((b, i) => renderBlock(b, i)).join('');
  const rightHtml = blocks.slice(3).map((b, i) => renderBlock(b, i + 3)).join('');
  return `
  <div class="a4-page" id="page-${pLeft}"><div class="interior-pad verso-pad">
    <div class="run-head"><span>${esc(bookLabel)}</span><span>Enquiry ${lessonNum} • Part I</span></div>
    <div class="spread-banner">
      <div class="badge-row"><span class="pill">Enquiry ${lessonNum}</span><span class="pill">${esc(lesson.prefix || '')}</span></div>
      <div style="font-family:'Cinzel',serif; font-size:12.5pt; font-weight:800;">${esc(lesson.title.replace(/^KT \d+\.\d+:\s*/, ''))}</div>
    </div>
    <div class="eq-box"><span class="eq-lbl">Key Enquiry Question</span><em>${esc(lesson.enquiry)}</em></div>
    <div class="nar-cols" data-spread-cols>${leftHtml}</div>
    <div class="run-foot"><span>HistoryStep · ${esc(lesson.prefix)}: ${esc(lesson.title.replace(/^KT \d+\.\d+:\s*/, ''))}</span><span>Page ${pLeft} / ${totalPages}</span></div>
  </div></div>
  <div class="a4-page" id="page-${pRight}"><div class="interior-pad recto-pad">
    <div class="run-head"><span>${esc(bookLabel)}</span><span>Enquiry ${lessonNum} • Part II</span></div>
    <div class="eq-box"><span class="eq-lbl">Key Idea</span>${esc(lesson.causal_domino_spine?.title || lesson.enquiry)}</div>
    <div class="nar-cols" data-spread-cols>${rightHtml}</div>
    <div class="run-foot"><span>HistoryStep · ${esc(lesson.prefix)}: ${esc(lesson.title.replace(/^KT \d+\.\d+:\s*/, ''))}</span><span>Page ${pRight} / ${totalPages}</span></div>
  </div></div>`;
}

function renderReferencePage(meta, pNum, totalPages, bookLabel) {
  const figs = meta.figures.map((f) => `<div class="ref-card"><div style="font-family:'Inter',sans-serif; font-size:8.4pt; font-weight:800; color:var(--accent-dark);">${esc(f.name)}</div><div style="font-family:'Inter',sans-serif; font-size:7pt; font-weight:700; color:var(--gold); margin-bottom:1mm;">${esc(f.role)}</div><div style="font-size:8pt; line-height:1.3;">${esc(f.detail)}</div></div>`).join('');
  const terms = meta.terms.map((t) => `<div class="ref-card"><div style="font-family:'Inter',sans-serif; font-size:8.2pt; font-weight:800; color:var(--accent-dark); margin-bottom:0.8mm;">${esc(t.term)}</div><div style="font-size:8pt; line-height:1.3;">${esc(t.def)}</div></div>`).join('');
  return `<div class="a4-page" id="page-${pNum}"><div class="interior-pad verso-pad">
    <div class="run-head"><span>${esc(bookLabel)}</span><span>Key Figures &amp; Core Terms</span></div>
    <h2 style="font-family:'Cinzel',serif; font-size:13pt; color:var(--accent-dark); margin-bottom:2.5mm;">Key Topic ${meta.keyTopicNum}: Key Individuals</h2>
    <div class="ref-grid">${figs}</div>
    <h2 style="font-family:'Cinzel',serif; font-size:13pt; color:var(--accent-dark); margin-bottom:2.5mm;">Essential Specification Vocabulary</h2>
    <div class="ref-grid">${terms}</div>
    <div class="run-foot"><span>HistoryStep • Key Figures &amp; Terminology</span><span>Page ${pNum} / ${totalPages}</span></div>
  </div></div>`;
}

function renderSynthesisPage(meta, pNum, totalPages, bookLabel) {
  return `<div class="a4-page" id="page-${pNum}"><div class="interior-pad recto-pad">
    <div class="run-head"><span>${esc(bookLabel)}</span><span>Thematic Overview</span></div>
    <h2 style="font-family:'Cinzel',serif; font-size:14pt; color:var(--accent-dark); margin-bottom:3mm;">Big-Picture Synthesis: Key Topic ${meta.keyTopicNum} (${esc(meta.dateRange)})</h2>
    <div style="background:var(--accent-tint); border:1px solid #bae6fd; border-left:4px solid var(--accent); padding:5mm; font-size:10.5pt; line-height:1.65; margin-bottom:5mm;">${esc(meta.synthesisNote)}</div>
    <h3 style="font-family:'Inter',sans-serif; font-size:8.5pt; text-transform:uppercase; color:var(--accent-dark); margin-bottom:2mm;">Independent Reading Notes</h3>
    <div style="flex:1;">${'<div class="note-line"></div>'.repeat(16)}</div>
    <div class="run-foot"><span>HistoryStep • Key Figures &amp; Terminology</span><span>Page ${pNum} / ${totalPages}</span></div>
  </div></div>`;
}

function renderNotesPage(pNum, totalPages, bookLabel) {
  return `<div class="a4-page" id="page-${pNum}"><div class="interior-pad">
    <div class="run-head"><span>${esc(bookLabel)}</span><span>Classroom Reading Notes</span></div>
    <h2 style="font-family:'Cinzel',serif; font-size:13pt; color:var(--accent-dark); margin-bottom:3mm;">Reading Notes &amp; Timeline Jottings</h2>
    <div style="flex:1;">${'<div class="note-line"></div>'.repeat(27)}</div>
    <div class="run-foot"><span>HistoryStep • Key Figures &amp; Terminology</span><span>Page ${pNum} / ${totalPages}</span></div>
  </div></div>`;
}

function renderQuizBackCover(lessons, pNum, totalPages, bookLabel, heading) {
  const isUnified = lessons.length > 8;
  const rawCards = buildQuizCards(lessons, isUnified);
  const cards = rawCards.map((c) => `<div class="quiz-card"><h4>${esc(c.title)} <span style="font-weight:500; color:#475569;">• ${esc(c.sub)}</span></h4><ol>${c.qs.map((q) => `<li>${esc(q)}</li>`).join('')}</ol></div>`).join('');
  const ktNumBack = isUnified ? null : (lessons[0]?.prefix?.match(/KT\s*(\d)/)?.[1] || '1');
  const ktMetaBack = ktNumBack ? KT_META[ktNumBack] : null;
  const balanceCard = rawCards.length % 2 === 1 && ktMetaBack
    ? `<div class="quiz-card" style="background:var(--accent-tint); border-top:2.5px solid var(--accent-dark); display:flex; flex-direction:column; justify-content:flex-start; gap:2.4mm;">
        <div>
          <h4>How to Revise With This Quiz</h4>
          <p style="font-family:'Lora',Georgia,serif; font-size:8.0pt; line-height:1.36; color:#1e293b;"><strong>1.</strong> Close your workbook and quiz a partner on one card for 3 minutes.<br/><strong>2.</strong> Circle every missed question and re-read its exact spread inside this booklet.<br/><strong>3.</strong> Retest 48 hours later to lock names, dates, and causes into long-term memory.</p>
        </div>
        <div style="border-top:0.8px solid #bae6fd; padding-top:2mm;">
          <h4 style="border-bottom:none; padding-bottom:0; margin-bottom:1.1mm; font-size:7.9pt;">${esc(`Key Topic ${ktNumBack} Anchor Dates (${ktMetaBack.dateRange})`)}</h4>
          <div style="font-family:'Inter',sans-serif; font-size:7.7pt; line-height:1.45; color:#1e293b;">
            ${(KT_COVER_DATES[ktNumBack] || []).map((x) => `<strong>${esc(x.d)}</strong> ${esc(x.t)} — ${esc(x.s)}`).join('<br/>')}
          </div>
        </div>
        <div style="border-top:0.8px solid #bae6fd; padding-top:2mm;">
          <h4 style="border-bottom:none; padding-bottom:0; margin-bottom:1.1mm; font-size:7.9pt;">Key Figures to Name in Answers</h4>
          <div style="font-family:'Lora',Georgia,serif; font-size:7.8pt; line-height:1.38; color:#1e293b;">
            ${ktMetaBack.figures.map((f) => `<strong>${esc(f.name)}</strong> (${esc(f.role)})`).join(' &bull; ')}
          </div>
        </div>
        <div style="border-top:0.8px dashed #94a3b8; padding-top:1.6mm; font-family:'Inter',sans-serif; font-size:7.6pt; line-height:1.35; color:var(--accent-dark);">
          <strong>Exam Tip:</strong> Always explain <em>consequence</em> and <em>causation</em> — link each event forward to the next turning point.
        </div>
      </div>`
    : '';
  const protocolBar = isUnified
    ? `<div class="quiz-protocol">
        <div style="display:flex; justify-content:space-between; gap:4mm; align-items:center;">
          <div style="flex:1;"><strong style="color:var(--accent-dark); text-transform:uppercase; font-size:7.6pt; letter-spacing:0.4px;">3-Step Partner Recall Protocol</strong><br/><strong>1.</strong> Cover the spreads &bull; quiz a partner for 3 mins per card. <strong>2.</strong> Re-read missed dates &amp; causes immediately. <strong>3.</strong> Re-test 48 hours later.</div>
          <div style="flex:1.1; border-left:1px solid #bae6fd; padding-left:4mm; font-size:7.7pt;"><strong>8 Anchor Dates:</strong> <strong>1713</strong> Utrecht &bull; <strong>1718</strong> Blackbeard &bull; <strong>1739</strong> Stono &bull; <strong>1740</strong> Negro Act &bull; <strong>1759</strong> Quebec &bull; <strong>1763</strong> Proclamation &bull; <strong>1776</strong> Independence &bull; <strong>1781</strong> Yorktown</div>
        </div>
      </div>`
    : `<div class="quiz-protocol">
        <strong style="color:var(--accent-dark); text-transform:uppercase; font-size:7.6pt; letter-spacing:0.4px;">Active Recall Routine:</strong> Work in pairs without opening your notes. Score out of ${rawCards.reduce((n, c) => n + c.qs.length, 0)} questions, re-read any weak spread in this Key Topic booklet, then complete the matching Retrieval Companion check and closed-book Mini-Mock inside your Pupil Workbook.
      </div>`;
  return `<div class="a4-page" id="page-${pNum}"><div class="interior-pad">
    <div class="run-head"><span>${esc(bookLabel)}</span><span>Back Cover Retrieval Challenge</span></div>
    <h2 style="font-family:'Cinzel',serif; font-size:14pt; color:var(--accent-dark); margin-bottom:1.2mm;">${esc(heading)}</h2>
    <p style="font-family:'Inter',sans-serif; font-size:7.9pt; color:#475569; margin-bottom:2.8mm;">Partner quiz or solo recall — zero answers printed. Verify every answer inside your lesson spreads after closing your notebook.</p>
    <div class="quiz-grid${isUnified ? '' : ' is-kt'}">${cards}${balanceCard}</div>
    ${protocolBar}
    <div class="run-foot" style="margin-top:2.8mm;"><span>HistoryStep • Independent Classroom Resource • Not endorsed by Pearson Education Ltd</span><span>Page ${pNum} of ${totalPages}</span></div>
  </div></div>`;
}

const KT_COVER_DATES = {
  1: [
    { d: '1713–41', t: 'Great Wagon Road', s: 'Population rises 360k→900k' },
    { d: '1717–18', t: 'Piracy Crushed', s: 'Piracy Act & Blackbeard raid' },
    { d: '1738–39', t: 'Fort Mose & Stono', s: 'Sanctuary sparks armed march' },
    { d: '1740–41', t: 'Negro Act & NY', s: 'Slave codes & trial panic' },
  ],
  2: [
    { d: '1734–45', t: 'Great Awakening', s: 'Whitefield draws 20k crowds' },
    { d: '1754', t: 'Albany Plan', s: 'Franklin’s Join, or Die plea' },
    { d: '1759–60', t: 'Quebec & Montreal', s: 'Wolfe breaks New France' },
    { d: '1763–64', t: 'Pontiac & Sugar Act', s: 'Proclamation & £130m debt' },
  ],
  3: [
    { d: '1765–70', t: 'Stamp & Massacre', s: 'Boycotts & King Street clash' },
    { d: '1773–75', t: 'Tea & Lexington', s: 'Intolerable Acts unite 12' },
    { d: '1776–77', t: 'Paine & Saratoga', s: 'Declaration wins French ally' },
    { d: '1781–83', t: 'Yorktown & Exile', s: 'Peace leaves uneven liberty' },
  ],
};

function buildCover(title, subtitle, dateRange, heroImg, heroCap, synParas, lessons, startIdx, totalPages, editionLabel) {
  const isUnified = lessons.length > 8;
  const ktNum = isUnified ? null : (lessons[0]?.prefix?.match(/KT\s*(\d)/)?.[1] || '1');
  const cards = lessons.map((l, i) => {
    const pL = 4 + i * 2;
    const sub = isUnified ? '' : `<div class="cov-card-q">${esc(l.enquiry)}</div>`;
    return `<div class="cov-card"><div class="cov-card-t"><span>${esc(l.prefix)}: ${esc(l.title.replace(/^KT \d+\.\d+:\s*/, '').replace(/\s*\([^)]*\)\s*$/, ''))}</span><span style="white-space:nowrap; margin-left:4px;">pp. ${pL}–${pL + 1}</span></div>${sub}</div>`;
  }).join('');
  const stripHtml = isUnified
    ? `<div class="cov-strip">
        <div style="font-family:'Inter',sans-serif; font-size:7.6pt; font-weight:800; letter-spacing:0.7px; color:var(--gold); text-transform:uppercase; margin-bottom:1.6mm;">Course Arc &amp; Key Turning Points Across Three Key Topics</div>
        <div class="cov-strip-grid">
          <div class="cov-strip-box"><strong>KT 1 · 1713–41 (pp. 4–13)</strong>Settlement, piracy suppression (1718), slavery, Fort Mose &amp; Stono (1739), Negro Act (1740), smuggling &amp; fur trade.</div>
          <div class="cov-strip-box"><strong>KT 2 · 1742–64 (pp. 14–25)</strong>Great Awakening, Franklin &amp; Albany Plan (1754), Quebec (1759), Pontiac &amp; Proclamation (1763), Paxton Boys &amp; Sugar Act (1764).</div>
          <div class="cov-strip-box"><strong>KT 3 · 1765–83 (pp. 26–35)</strong>Stamp Act (1765), Boston Massacre (1770), Tea Party (1773), Independence (1776), Saratoga (1777), Yorktown (1781) &amp; exile.</div>
        </div>
      </div>`
    : `<div class="cov-strip">
        <div style="font-family:'Inter',sans-serif; font-size:7.6pt; font-weight:800; letter-spacing:0.7px; color:var(--gold); text-transform:uppercase; margin-bottom:1.6mm;">Key Topic ${ktNum} Anchor Dates &amp; Reading Companion Guide</div>
        <div class="cov-strip-grid is-kt">
          ${(KT_COVER_DATES[ktNum] || KT_COVER_DATES[1]).map((x) => `<div class="cov-strip-box"><strong>${esc(x.d)} · ${esc(x.t)}</strong>${esc(x.s)}</div>`).join('')}
        </div>
        <div style="border-top:0.7px solid #cbd5e1; margin-top:2mm; padding-top:1.5mm; font-family:'Lora',Georgia,serif; font-size:7.9pt; color:#334155;"><strong>How to Read:</strong> Pure narrative spreads pair side-by-side with your <em>Pupil Workbook</em> — read each numbered block carefully before writing concise Cornell answers and tackling the back-cover recall quiz.</div>
      </div>`;
  return `<div class="a4-page" id="page-1">
    <div class="cov-top"><span>HISTORYSTEP • MASTER CURRICULUM SERIES</span><span>${esc(editionLabel)}</span></div>
    <div class="cov-body">
      <div style="text-align:center;">
        <div style="font-family:'Inter',sans-serif; font-size:7.9pt; font-weight:800; color:var(--gold); letter-spacing:1.2px; text-transform:uppercase;">${esc(dateRange)} • PEARSON EDEXCEL GCSE (9–1) 1HI0/P2</div>
        <h1 style="font-family:'Cinzel',serif; font-size:22pt; font-weight:900; color:var(--accent-dark); line-height:1.12; margin:1.8mm 0;">${esc(title)}</h1>
        <div style="font-size:10.8pt; font-style:italic; color:#334155;">${esc(subtitle)}</div>
      </div>
      <div class="cov-hero${isUnified ? ' is-unified' : ''}"><img src="${getBase64Image(heroImg)}" alt="${esc(title)}"></div>
      <div class="cov-cap">${esc(heroCap)}</div>
      <div class="cov-syn-body"><div style="font-family:'Inter',sans-serif; font-size:7.7pt; font-weight:800; letter-spacing:0.8px; color:var(--accent-dark); text-transform:uppercase; margin-bottom:1.1mm;">Historical Overview • ${esc(dateRange)}</div>${synParas.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
      <div class="cov-grid">${cards}</div>
      ${stripHtml}
    </div>
    <div class="cov-foot"><span>${totalPages}-Page Saddle-Stitch Classroom Edition</span><span>Independent Resource • Not endorsed by Pearson</span></div>
  </div>`;
}

function autoFitScript() {
  return `<script>
    window.runAutoFit = function () {
      const p1 = document.getElementById('page-1');
      if (p1 && p1.scrollHeight > p1.clientHeight + 1) {
        const heroImg = p1.querySelector('.cov-hero img');
        for (const h of [66, 62, 58, 54, 50, 44]) {
          if (heroImg) heroImg.style.height = h + 'mm';
          if (p1.scrollHeight <= p1.clientHeight + 1) break;
        }
        p1.querySelectorAll('.cov-card').forEach(c => { c.style.padding = '1.5mm 2.3mm'; });
      }
      document.querySelectorAll('[id^="page-"]').forEach(pg => {
        if (pg.id === 'page-1') return;
        const grid = pg.querySelector('.quiz-grid');
        if (grid && pg.scrollHeight > pg.clientHeight + 1) {
          for (const fs of [7.9, 7.7, 7.5]) {
            grid.querySelectorAll('ol').forEach(ol => { ol.style.fontSize = fs + 'pt'; ol.style.lineHeight = '1.22'; });
            grid.querySelectorAll('li').forEach(li => { li.style.marginBottom = '0.55mm'; });
            grid.querySelectorAll('.quiz-card').forEach(c => { c.style.padding = '1.7mm 2.3mm'; });
            if (pg.scrollHeight <= pg.clientHeight + 1) break;
          }
        }
      });
      document.querySelectorAll('[data-spread-cols]').forEach(col => {
        const paras = Array.from(col.querySelectorAll('.nar-p'));
        const secs = Array.from(col.querySelectorAll('.blk-section'));
        const qTexts = Array.from(col.querySelectorAll('.spread-stage-q .sq-text'));
        if (!paras.length) return;
        const apply = (fs, lh, pMb, sMb, qFs) => {
          paras.forEach(p => {
            p.style.fontSize = fs.toFixed(2) + 'pt';
            p.style.lineHeight = lh.toFixed(2);
            const nextIsQ = p.nextElementSibling && p.nextElementSibling.classList.contains('spread-stage-q');
            p.style.marginBottom = nextIsQ ? Math.max(4, pMb * 0.7).toFixed(1) + 'px' : (p.nextElementSibling ? pMb.toFixed(1) + 'px' : '0px');
          });
          secs.forEach((s, i) => { s.style.marginBottom = i < secs.length - 1 ? sMb.toFixed(1) + 'px' : '0px'; });
          qTexts.forEach(qt => { qt.style.fontSize = qFs.toFixed(2) + 'pt'; });
        };
        const getGap = () => {
          const limit = col.getBoundingClientRect().bottom;
          let maxB = 0;
          col.querySelectorAll('.nar-p, .blk-head, .spread-stage-q').forEach(el => {
            for (const r of el.getClientRects()) { if (r.width > 0 && r.height > 0 && r.bottom > maxB) maxB = r.bottom; }
          });
          return limit - maxB;
        };
        const fits = () => col.scrollHeight <= col.clientHeight + 1 && col.scrollWidth <= col.clientWidth + 2 && getGap() >= 6;
        let best = null;
        for (let fs = 9.4; fs <= 13.0 + 0.001; fs += 0.08) {
          const t = (fs - 9.4) / 3.6;
          const p = { fs, lh: 1.40 + t * 0.34, pMb: 4.5 + t * 7.5, sMb: 7.5 + t * 13.0, qFs: 7.5 + t * 1.1 };
          apply(p.fs, p.lh, p.pMb, p.sMb, p.qFs);
          if (fits()) best = { ...p, gap: getGap() };
        }
        if (best) {
          let cur = { ...best };
          for (let step = 0; step < 18 && cur.gap > 22; step++) {
            const nxt = { ...cur, lh: Math.min(1.88, cur.lh + 0.015), pMb: Math.min(18, cur.pMb + 0.8), sMb: Math.min(30, cur.sMb + 2.0) };
            apply(nxt.fs, nxt.lh, nxt.pMb, nxt.sMb, nxt.qFs);
            if (fits()) cur = { ...nxt, gap: getGap() };
            else break;
          }
          apply(cur.fs, cur.lh, cur.pMb, cur.sMb, cur.qFs);
        }
      });
      document.querySelectorAll('[data-autofit-page]').forEach(pad => {
        let scale = 1.0;
        while (pad.scrollHeight > pad.clientHeight + 1 && scale > 0.72) {
          scale -= 0.02; pad.style.zoom = scale.toFixed(2);
        }
      });
    };
    window.addEventListener('load', () => window.runAutoFit());
  </script>`;
}

function buildUnifiedHtml(unitData, specData) {
  const totalPages = 36;
  const bookLabel = 'British America, 1713–83 • Unified Master Textbook';
  const cover = buildCover(
    'British America, 1713–83',
    'Empire, Slavery, Rebellion and Revolution',
    '1713–1783',
    '/images/british_america/cover_british_america.jpg',
    'John Trumbull’s Declaration of Independence (1819), depicting Congress adopting separation from Britain in July 1776.',
    [
      'Across seventy dramatic years, thirteen Atlantic coastal colonies grew from ~360,000 scattered subjects into an independent republic and a loyal British Canada. Follow settlement, piracy suppression, transatlantic slavery, Stono, and Fort Mose.',
      'Then trace how the Great Awakening, Enlightenment print culture, victory over France in 1763, Pontiac’s Rebellion, the Paxton Boys, taxation, Saratoga, and Yorktown broke Britain’s first North American empire.',
    ],
    unitData.lessons, 0, totalPages, 'EDEXCEL PAPER 2 OPTION P2'
  );
  const body =
    renderSpecPage(unitData, specData, null, 2, totalPages, bookLabel) +
    renderSpinePage(null, 3, totalPages, bookLabel) +
    unitData.lessons.map((l, i) => renderSpreadPages(l, i + 1, 4 + i * 2, totalPages, bookLabel)).join('') +
    renderQuizBackCover(unitData.lessons, 36, totalPages, bookLabel, 'Master 48-Question Knowledge Retrieval Quiz');
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>British America, 1713–83 — Master Classroom Textbook</title><link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800;900&family=Inter:wght@500;600;700;800;900&family=Lora:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap" rel="stylesheet">${baseCss()}</head><body>${cover}${body}${autoFitScript()}</body></html>`;
}

function buildKtHtml(unitData, specData, ktNum) {
  const meta = KT_META[ktNum];
  const lessons = meta.lessonIndices.map((i) => unitData.lessons[i]);
  const totalPages = meta.pages;
  const bookLabel = `British America • Key Topic ${ktNum} (${meta.dateRange})`;
  const cover = buildCover(meta.title, meta.subtitle, meta.dateRange, meta.heroImg, meta.heroCaption, meta.synopsis, lessons, meta.lessonIndices[0], totalPages, `KEY TOPIC ${ktNum} • 1HI0/P2`);
  const spreads = lessons.map((l, idx) => renderSpreadPages(l, meta.lessonIndices[idx] + 1, 4 + idx * 2, totalPages, bookLabel)).join('');
  let tail = '';
  if (ktNum === 2) {
    tail = renderReferencePage(meta, 16, totalPages, bookLabel) + renderSynthesisPage(meta, 17, totalPages, bookLabel) + renderNotesPage(18, totalPages, bookLabel) + renderNotesPage(19, totalPages, bookLabel) + renderQuizBackCover(lessons, 20, totalPages, bookLabel, `Key Topic 2 Retrieval Quiz`);
  } else {
    tail = renderReferencePage(meta, 14, totalPages, bookLabel) + renderSynthesisPage(meta, 15, totalPages, bookLabel) + renderQuizBackCover(lessons, 16, totalPages, bookLabel, `Key Topic ${ktNum} Retrieval Quiz`);
  }
  const body = renderSpecPage(unitData, specData, ktNum, 2, totalPages, bookLabel) + renderSpinePage(ktNum, 3, totalPages, bookLabel) + spreads + tail;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>British America — Key Topic ${ktNum} Textbook</title><link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800;900&family=Inter:wght@500;600;700;800;900&family=Lora:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap" rel="stylesheet">${baseCss()}</head><body>${cover}${body}${autoFitScript()}</body></html>`;
}

async function compileBook(browser, { label, html, htmlNames, pdfName, expectedPages, screenshotPages }) {
  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(ROOT_UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDF_DIR, { recursive: true });
  const primaryHtml = path.join(PUB_UNIT_DIR, htmlNames[0]);
  for (const name of htmlNames) {
    fs.writeFileSync(path.join(PUB_UNIT_DIR, name), html, 'utf8');
    fs.writeFileSync(path.join(ROOT_UNIT_DIR, name), html, 'utf8');
  }
  const page = await browser.newPage();
  await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
  await page.emulateMediaType('print');
  await page.goto('file:///' + primaryHtml.replace(/\\/g, '/'), { waitUntil: ['load', 'networkidle0'], timeout: 60000 });
  const fontsCssPath = path.resolve(__dirname, '..', 'public', 'fonts', 'editorial-fonts.css');
  if (fs.existsSync(fontsCssPath)) {
    const fontsDirUrl = 'file:///' + path.resolve(__dirname, '..', 'public', 'fonts').replace(/\\/g, '/') + '/';
    const localFontsCss = fs.readFileSync(fontsCssPath, 'utf8').replace(/url\(\/fonts\//g, `url(${fontsDirUrl}`);
    await page.evaluate((cssText) => {
      const st = document.createElement('style');
      st.id = 'puppeteer-local-fonts-temp';
      st.textContent = cssText;
      document.head.appendChild(st);
    }, localFontsCss);
  }
  await page.evaluateHandle('document.fonts.ready');
  await page.evaluate(() => { if (typeof window.runAutoFit === 'function') window.runAutoFit(); });
  await new Promise((r) => setTimeout(r, 350));
  const overflows = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('.a4-page').forEach((el) => {
      if (el.scrollHeight > el.clientHeight + 2) out.push({ id: el.id, px: el.scrollHeight - el.clientHeight });
    });
    return out;
  });
  // Bake calibrated inline typography into published HTML targets so Flipbook matches PDF 1:1
  const calibratedHtml = await page.evaluate(() => {
    const tmp = document.getElementById('puppeteer-local-fonts-temp');
    const saved = tmp ? tmp.textContent : null;
    if (tmp) tmp.remove();
    const out = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
    if (saved !== null) {
      const re = document.createElement('style');
      re.id = 'puppeteer-local-fonts-temp';
      re.textContent = saved;
      document.head.appendChild(re);
    }
    return out;
  });
  if (!calibratedHtml.includes('file:///')) {
    for (const name of htmlNames) {
      fs.writeFileSync(path.join(PUB_UNIT_DIR, name), calibratedHtml, 'utf8');
      fs.writeFileSync(path.join(ROOT_UNIT_DIR, name), calibratedHtml, 'utf8');
    }
  }
  const pdfPath = path.join(PDF_DIR, pdfName);
  await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  await page.close();
  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  if (parsed.numpages !== expectedPages) throw new Error(`${label}: expected ${expectedPages}p, got ${parsed.numpages}p`);
  if (overflows.length) throw new Error(`${label}: overflows ${JSON.stringify(overflows)}`);
  console.log(`✅ ${label}: ${parsed.numpages}/${expectedPages} pages | ${Math.round(fs.statSync(pdfPath).size / 1024)} KB | 0px overflow -> ${pdfName}`);
}

async function main() {
  const unitData = loadUnit(), specData = loadSpec();
  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH || (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe') ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await puppeteer.launch({ headless: true, executablePath: chromePath, args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files'] });
  try {
    await compileBook(browser, { label: 'TB_UNIFIED', html: buildUnifiedHtml(unitData, specData), htmlNames: ['textbook_UNIFIED.html', 'textbook.html'], pdfName: 'british_america_textbook.pdf', expectedPages: 36, screenshotPages: [1, 3, 4, 36] });
    for (const ktNum of [1, 2, 3]) {
      await compileBook(browser, { label: `TB_KT${ktNum}`, html: buildKtHtml(unitData, specData, ktNum), htmlNames: [`textbook_KT${ktNum}_PUBLISHER.html`], pdfName: `british_america_textbook_KT${ktNum}.pdf`, expectedPages: KT_META[ktNum].pages, screenshotPages: [1, KT_META[ktNum].pages] });
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
