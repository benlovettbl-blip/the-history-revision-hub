/**
 * scripts/render_british_america_workbooks.cjs
 *
 * Compiles the three Gold-Standard Pupil Workbooks AND the 64-Page Combined Master Workbook
 * for Pearson Edexcel GCSE (9–1) History Paper 2 (Option P2 / 1HI0/P2):
 * British America, 1713–83: empire and revolution:
 *   - KT1: 20 pages (5 lessons: L1–L5)
 *   - KT2: 24 pages (6 lessons: L6–L11)
 *   - KT3: 20 pages (5 lessons: L12–L16)
 *   - Master: 64 pages (KT1 + KT2 + KT3 merged)
 *
 * Uses shared Dec 2026 Gold-Standard components:
 *   - renderStandardFrontCover (multi-perspective archival covers)
 *   - renderGcseOpenVerso (All-5-at-Top Open 8.5mm Verso; worked Stage 1 example on KT1 p. 2 Row 1 ONLY)
 *   - renderGcseEditorialBackCover (examGuideKey: 'edexcel_p2_period')
 * Pure #000000 monochrome interior, single-layer mirrored margins, post-June 2025 split Q1a/Q1b + Q2/Q3.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const { renderStandardFrontCover, generateQrSvg } = require('./components/render_standard_cover.cjs');
const { renderGcseEditorialBackCover, getGcseBackCoverCss, getGcseBackCoverCustomizerScript } = require('./components/render_gcse_editorial_back_cover.cjs');
const { renderGcseOpenVerso, getGcseOpenVersoScript } = require('./components/render_gcse_open_verso.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historystep.co.uk';
const cmeGoldenSrc = fs.readFileSync(path.join(__dirname, 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const GOLDEN_STYLE = (cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/) || [''])[0];

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const cleanStem = (q) => String(q || '').replace(/^(?:\d+(?:\([a-b]\))?\.?\s*)/i, '').replace(/\s*\[\d+\s*marks?\]\s*$/i, '').trim();
const formatMarksNowrap = (text) => esc(text).replace(/(\[\d+\s*marks?\])/gi, '<span style="white-space:nowrap;">$1</span>');

function getVocab10(lesson) {
  const seen = new Set(), list = [];
  const push = (t) => {
    const c = String(t || '').trim();
    if (!c || c.length > 30 || seen.has(c.toLowerCase())) return;
    seen.add(c.toLowerCase()); list.push(c);
  };
  (lesson.vocab || []).forEach((v) => push(v.term));
  (lesson.workbook_stages || []).forEach((st) => (st.words || []).forEach(push));
  return list.slice(0, 10);
}

const KT_METADATA = {
  KT1: {
    keyTopicNum: 1, totalPages: 20, dateRange: '1713–41',
    title: 'British Settlement in North America',
    subtitle: 'Key Topic 1 Pupil Workbook • Immigration, Piracy, Slavery, Stono & Smuggling',
    lessonIndices: [0, 1, 2, 3, 4],
    runningFooterLeft: 'British America (1713–41) • KT1 Pupil Workbook',
    runningFooterRight: 'Edexcel GCSE Option P2 (1HI0/P2)',
    cover: {
      imgRel: '/images/british_america/plate_georgia_savannah_1734.jpg', mime: 'image/jpeg', cmeHeroHeightMm: 60,
      alt: 'Peter Gordon 1734 View of Savannah, Georgia', photographer: 'Peter Gordon', date: '1734',
      detailsHeading: '3 Details to Spot in This Source:',
      repository: 'Wikimedia Commons (PD)', title: 'Savannah, Georgia (1734)',
      caption: 'Planned streets on Britain’s southern frontier beside Spanish Florida and enslaved Carolina rice plantations.',
      clues: ['Cleared forest plots pushing onto Indigenous lands', 'Southern border buffer with Spain in Florida', 'Economic tensions around Georgia’s 1735 slavery ban'],
      hingeQuestion: 'Why did rapid colonial growth by 1741 deepen both prosperity and tension?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=british_america&lesson=lesson_1`,
    },
    centrefold: {
      subtitle: 'KT1 Specification Spine • 1713–41',
      titleLeft: 'From Utrecht & Piracy to Plantation Slavery (1713–35)',
      titleRight: 'From Fort Mose & Stono to Smuggling & Fur Trade (1738–41)',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=british_america&lesson=lesson_1`,
      leftBoxes: [
        { boxNum: 1, date: '1713–41', title: 'Immigration & Frontier', kt: 'KT1.1', leftCue: 'Scots-Irish & Germans', rightCue: 'Regional tensions', teacherLeft: 'Population climbs 360k→900k down Great Wagon Road.', teacherRight: 'Backcountry clashes with eastern assemblies & Indigenous nations.' },
        { boxNum: 2, date: '1717–18', title: 'Piracy Suppression', kt: 'KT1.1', leftCue: 'George I pardon', rightCue: 'Spotswood vs Blackbeard', teacherLeft: 'Piracy Act (1717) brings non-jury courts & pardons.', teacherRight: 'Ocracoke raid (Nov 1718) clears shipping lanes.' },
        { boxNum: 3, date: '1713–41', title: 'Atlantic Slave Trade', kt: 'KT1.2', leftCue: 'Middle Passage', rightCue: 'Rice & tobacco', teacherLeft: 'Bristol/Liverpool ships supply forced West African labour.', teacherRight: 'Slave codes deny marriage, land, literacy & court rights.' },
        { boxNum: 4, date: '1733–35', title: 'Georgia Slavery Ban', kt: 'KT1.2', leftCue: 'Oglethorpe buffer', rightCue: 'Planter backlash', teacherLeft: 'Founded 1733 as Spanish buffer; slavery banned 1735.', teacherRight: 'Planters pressure trustees until ban repealed later.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1738', title: 'Fort Mose Sanctuary', kt: 'KT1.3', leftCue: 'Spanish Florida', rightCue: 'Francisco Menéndez', teacherLeft: 'Spain frees runaways serving Florida against Britain.', teacherRight: 'First legal free Black town north of St. Augustine.' },
        { boxNum: 6, date: 'Sep 1739', title: 'Stono Rebellion', kt: 'KT1.3', leftCue: 'Jemmy leads march', rightCue: 'Negro Act (1740)', teacherLeft: '~80–100 fighters strike store; militia crush march.', teacherRight: '1740 Act bans drums, literacy, food plots & groups.' },
        { boxNum: 7, date: '1741', title: 'New York Conspiracy', kt: 'KT1.3', leftCue: 'Fires & Mary Burton', rightCue: '34 executed', teacherLeft: 'Fort George fires trigger panic; Burton accuses tavern & Ury.', teacherRight: 'Trials stop once wealthy citizens named.' },
        { boxNum: 8, date: '1733–41', title: 'Smuggling & Fur Trade', kt: 'KT1.3', leftCue: 'Molasses Act 1733', rightCue: 'Indigenous diplomacy', teacherLeft: 'Customs loses £5k/yr under salutary neglect.', teacherRight: 'Haudenosaunee & Cherokee balance Britain vs France.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 1 Exam Workout • Chronology & Causation', specColLabel: 'Edexcel KT1 Turning Point',
      titleLeft: 'From Utrecht to the New York Conspiracy (1713–41)', titleRight: 'Two 4-Mark Consequence Drills (Post-June 2025 Q1)',
      chronologyItems: [
        { letter: 'A', event: 'Governor Spotswood’s hired sloops defeat Blackbeard at Ocracoke Inlet.' },
        { letter: 'B', event: 'South Carolina passes the harsh Negro Act tightening plantation policing.' },
        { letter: 'C', event: 'The Treaty of Utrecht opens decades of peace across British America.' },
        { letter: 'D', event: 'Spain establishes the free Black settlement of Fort Mose in Florida.' },
        { letter: 'E', event: 'Parliament passes the heavy 6d foreign duty known as the Molasses Act.' },
        { letter: 'F', event: 'Fires and Mary Burton’s claims spark the New York Conspiracy trials.' },
        { letter: 'G', event: 'Jemmy leads the armed Stono Rebellion march south near Charleston.' },
        { letter: 'H', event: 'King George I issues the Piracy Act and royal pardon proclamation.' },
      ],
      causeConsequenceRows: [
        { cause: '1. Blackbeard’s raids (1717–18)', prompt: 'How did Britain and Virginia suppress piracy by the early 1720s?' },
        { cause: '2. Spain’s Fort Mose decree (1738)', prompt: 'Why did Florida sanctuary heighten tension across Carolina?' },
        { cause: '3. Stono Rebellion (Sep 1739)', prompt: 'What harsh new law did South Carolina pass in 1740?' },
        { cause: '4. Molasses Act (1733)', prompt: 'How did New England merchants react under salutary neglect?' },
      ],
      drill1: { question: 'Explain one consequence of the suppression of piracy in American waters by the early 1720s. [4 marks]' },
      drill2: { question: 'Explain one consequence of smuggling for British customs collection in 1713–41. [4 marks]' },
    },
    miniMock: {
      title: 'Key Topic 1 Closed-Book Mini-Mock: British Settlement (1713–41)',
      q1a: { stem: 'Explain one consequence of expansion and immigration for the pattern of settlement in 1713–41. [4 marks]' },
      q1b: { stem: 'Explain one consequence of the Stono Rebellion (1739) for the treatment of enslaved people. [4 marks]' },
      extended: { questionNum: '2', tariff: 'Question 2 • Analytical Narrative Account', type: 'narrative_8', stem: 'Write a narrative account analysing the key events of the Stono Rebellion (1739). [8 marks]', stimulus: ['Fort Mose in Spanish Florida (1738)', 'the Negro Act (1740)'] },
    },
  },
  KT2: {
    keyTopicNum: 2, totalPages: 24, dateRange: '1742–64',
    title: 'A Disrupted Society',
    subtitle: 'Key Topic 2 Pupil Workbook • Revivals, Franklin, Imperial War, Pontiac & Sugar Act',
    lessonIndices: [5, 6, 7, 8, 9, 10],
    runningFooterLeft: 'British America (1742–64) • KT2 Pupil Workbook',
    runningFooterRight: 'Edexcel GCSE Option P2 (1HI0/P2)',
    cover: {
      imgRel: '/images/british_america/l09_banner_quebec_1759.jpg', mime: 'image/jpeg', cmeHeroHeightMm: 60,
      alt: 'Benjamin West The Death of General Wolfe at Quebec 1759', photographer: 'Benjamin West', date: '1759 / 1770',
      detailsHeading: '3 Details to Spot in This Source:',
      repository: 'Wikimedia Commons (PD)', title: 'Capture of Quebec (1759)',
      caption: 'Britain’s victory over France reshaped North America—and immediately unleashed debt, Pontiac’s War, and tax clashes.',
      clues: ['Wolfe’s victory sealing New France’s collapse', 'Britain’s £130m debt driving postwar policy changes', 'End of the French threat shifting colonial confidence'],
      hingeQuestion: 'Why did total victory over France in 1763 disrupt colonial loyalty so quickly?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=british_america&lesson=lesson_9`,
    },
    centrefold: {
      subtitle: 'KT2 Specification Spine • 1742–64',
      titleLeft: 'From Great Awakening to Early War Setbacks (1734–57)',
      titleRight: 'From Quebec & Pontiac to the Sugar Act (1758–64)',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=british_america&lesson=lesson_9`,
      leftBoxes: [
        { boxNum: 1, date: '1734–45', title: 'Great Awakening', kt: 'KT2.1', leftCue: 'Whitefield tours', rightCue: 'Old vs New Lights', teacherLeft: 'Edwards & Whitefield draw outdoor crowds up to 20,000.', teacherRight: 'Weakens deference; builds shared intercolonial culture.' },
        { boxNum: 2, date: '1731–54', title: 'Enlightenment & Franklin', kt: 'KT2.2', leftCue: 'Libraries & press', rightCue: 'Albany Plan 1754', teacherLeft: '25+ newspapers, lending libraries, hospital & kite test.', teacherRight: 'Join, or Die unity plan rejected over local tax control.' },
        { boxNum: 3, date: '1744–48', title: 'King George’s War', kt: 'KT2.3', leftCue: 'Louisbourg taken', rightCue: 'Returned 1748', teacherLeft: 'New England troops seize fortress bravely.', teacherRight: 'London hands it back, angering colonists.' },
        { boxNum: 4, date: '1754–57', title: 'Braddock & Defeats', kt: 'KT2.3', leftCue: 'Ohio River forts', rightCue: 'Fort William Henry', teacherLeft: 'Ambush crushes Braddock (1755); colonies stay split.', teacherRight: 'Fort William Henry surrenders in August 1757.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1758–60', title: 'Pitt & Quebec (1759)', kt: 'KT2.4', leftCue: 'Easton Treaty', rightCue: 'Plains of Abraham', teacherLeft: 'Naval blockade + Easton Treaty cut French allies.', teacherRight: 'Wolfe breaks Montcalm; Montreal falls Sep 1760.' },
        { boxNum: 6, date: 'Feb 1763', title: 'Treaty of Paris', kt: 'KT2.4', leftCue: 'France leaves Canada', rightCue: '£130m debt', teacherLeft: 'Britain gains land east of Mississippi River.', teacherRight: 'War debt doubles; standing army stays in America.' },
        { boxNum: 7, date: '1763–64', title: 'Pontiac & Paxton Boys', kt: 'KT2.5', leftCue: '8 forts seized', rightCue: 'Conestoga killings', teacherLeft: 'Proclamation Act closes Appalachian lands (Oct 1763).', teacherRight: '20 murdered; Franklin halts Philadelphia march.' },
        { boxNum: 8, date: 'Apr 1764', title: 'Grenville’s Sugar Act', kt: 'KT2.6', leftCue: 'Halifax courts', rightCue: 'Early boycotts', teacherLeft: '3d revenue tax + Currency Act during postwar slump.', teacherRight: 'Otis coins no taxation without representation.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 2 Exam Workout • Chronology & Causation', specColLabel: 'Edexcel KT2 Turning Point',
      titleLeft: 'From Great Awakening to the Sugar Act (1742–64)', titleRight: 'Two 4-Mark Consequence Drills (Post-June 2025 Q1)',
      chronologyItems: [
        { letter: 'A', event: 'General Braddock’s army suffers heavy defeat in the Ohio woods.' },
        { letter: 'B', event: 'Parliament passes the Sugar Act to raise revenue directly from America.' },
        { letter: 'C', event: 'Major-General James Wolfe captures Quebec on the Plains of Abraham.' },
        { letter: 'D', event: 'Benjamin Franklin proposes the colonial unity plan at Albany.' },
        { letter: 'E', event: 'Pontiac’s allied forces capture eight smaller British frontier forts.' },
        { letter: 'F', event: 'Britain hands Louisbourg back to France at the end of King George’s War.' },
        { letter: 'G', event: 'Armed Paxton Boys murder peaceful Conestoga residents in Lancaster.' },
        { letter: 'H', event: 'Britain and France sign the Treaty of Paris ending French Canada.' },
      ],
      causeConsequenceRows: [
        { cause: '1. George Whitefield’s outdoor tours', prompt: 'How did the Great Awakening affect traditional colonial authority?' },
        { cause: '2. General Amherst cuts diplomatic gifts (1763)', prompt: 'What frontier uprising followed immediately across Great Lakes forts?' },
        { cause: '3. Pontiac’s Rebellion (1763)', prompt: 'What October 1763 royal law tried to stop western settlement?' },
        { cause: '4. Sugar Act (1764) & Halifax courts', prompt: 'How did Boston merchants and colonial assemblies respond?' },
      ],
      drill1: { question: 'Explain one consequence of the Great Awakening for colonial society in the 1740s. [4 marks]' },
      drill2: { question: 'Explain one consequence of opposition to the Sugar Act (1764) for colonial relations with Britain. [4 marks]' },
    },
    miniMock: {
      title: 'Key Topic 2 Closed-Book Mini-Mock: A Disrupted Society (1742–64)',
      q1a: { stem: 'Explain one consequence of Pontiac’s Rebellion for British policy in North America. [4 marks]' },
      q1b: { stem: 'Explain one consequence of the Treaty of Paris (1763) for French control in North America. [4 marks]' },
      extended: { questionNum: '2', tariff: 'Question 2 • Analytical Narrative Account', type: 'narrative_8', stem: 'Write a narrative account analysing the actions of the Paxton Boys in the years 1763–64. [8 marks]', stimulus: ['raids during Pontiac’s Rebellion (1763)', 'the march on Philadelphia (1764)'] },
    },
  },
  KT3: {
    keyTopicNum: 3, totalPages: 20, dateRange: '1765–83',
    title: 'The Loss of an Empire',
    subtitle: 'Key Topic 3 Pupil Workbook • Stamp Act, Boston, Saratoga, Yorktown & Exile',
    lessonIndices: [11, 12, 13, 14, 15],
    runningFooterLeft: 'British America (1765–83) • KT3 Pupil Workbook',
    runningFooterRight: 'Edexcel GCSE Option P2 (1HI0/P2)',
    cover: {
      imgRel: '/images/british_america/l15_banner_yorktown_1781.jpg', mime: 'image/jpeg', cmeHeroHeightMm: 60,
      alt: 'John Trumbull Surrender of Lord Cornwallis at Yorktown 1781', photographer: 'John Trumbull', date: '1781 / 1820',
      detailsHeading: '3 Details to Spot in This Source:',
      repository: 'Wikimedia Commons (PD)', title: 'Surrender at Yorktown (1781)',
      caption: 'Combined Franco-American forces trapped 8,000 redcoats on the Chesapeake peninsula, ending Britain’s war effort.',
      clues: ['French naval control cutting off Royal Navy rescue', 'American and French allies forcing Cornwallis’s surrender', 'Uneven peace outcomes for enslaved, Indigenous & Loyalist groups'],
      hingeQuestion: 'How did tax resistance in 1765 become an independent United States by 1783?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=british_america&lesson=lesson_15`,
    },
    centrefold: {
      subtitle: 'KT3 Specification Spine • 1765–83',
      titleLeft: 'From Stamp Act Protest to Independence (1765–76)',
      titleRight: 'From Saratoga to Yorktown & Uneven Peace (1777–83)',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=british_america&lesson=lesson_14`,
      leftBoxes: [
        { boxNum: 1, date: '1765–66', title: 'Stamp Act Crisis', kt: 'KT3.1', leftCue: 'Direct paper tax', rightCue: 'Repeal + Declaratory', teacherLeft: 'Nine colonies meet; Sons & Daughters of Liberty boycott.', teacherRight: 'Repealed 1766 alongside Declaratory Act claim.' },
        { boxNum: 2, date: '1767–70', title: 'Townshend & Massacre', kt: 'KT3.1', leftCue: '4,000 redcoats (1768)', rightCue: 'Crispus Attucks', teacherLeft: 'Port duties spark renewed boycotts & street friction.', teacherRight: '5 killed (5 Mar 1770); Revere print spreads anger.' },
        { boxNum: 3, date: '1773–75', title: 'Tea Party & Lexington', kt: 'KT3.1', leftCue: 'Intolerable Acts', rightCue: 'Continental Congress', teacherLeft: 'Boston Harbour closed; Quebec Act alarms colonies.', teacherRight: 'Lexington-Concord (Apr 1775); Washington leads army.' },
        { boxNum: 4, date: 'Jan–Jul 1776', title: 'Paine & Declaration', kt: 'KT3.2', leftCue: 'Common Sense', rightCue: '4 July 1776', teacherLeft: '120k plain-English copies shatter royal loyalty.', teacherRight: 'Jefferson adapts Locke; anti-slave-trade clause cut.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: 'Oct 1777', title: 'Saratoga Victory', kt: 'KT3.2', leftCue: 'Valley Forge survival', rightCue: 'Burgoyne captured', teacherLeft: 'Washington holds army alive after NY losses.', teacherRight: '6,000 troops captured; stuns European courts.' },
        { boxNum: 6, date: '1778–79', title: 'France & Spain Join', kt: 'KT3.2', leftCue: 'Global naval war', rightCue: 'Gibraltar & Gulf', teacherLeft: 'France allies Feb 1778; Spain declares war 1779.', teacherRight: 'Dutch enter 1780; Britain stretched worldwide.' },
        { boxNum: 7, date: 'Oct 1781', title: 'Yorktown Surrender', kt: 'KT3.2', leftCue: 'De Grasse seals bay', rightCue: '8,000 redcoats yield', teacherLeft: 'British mistakes + weak inland Loyalists doom south.', teacherRight: 'Lord North falls; Parliament halts offensive war.' },
        { boxNum: 8, date: '1783', title: 'Peace & Exile', kt: 'KT3.3', leftCue: 'Book of Negroes', rightCue: 'Loyalist & Native loss', teacherLeft: '3,000+ Black Loyalists reach Birchtown, Nova Scotia.', teacherRight: '700k remain enslaved; 80k Loyalists flee; lands lost.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 3 Exam Workout • Chronology & Causation', specColLabel: 'Edexcel KT3 Turning Point',
      titleLeft: 'From Stamp Act to the Peace of Paris (1765–83)', titleRight: 'Two 4-Mark Consequence Drills (Post-June 2025 Q1)',
      chronologyItems: [
        { letter: 'A', event: 'Thomas Paine publishes Common Sense attacking King George III.' },
        { letter: 'B', event: 'French and American forces trap Cornwallis’s army at Yorktown.' },
        { letter: 'C', event: 'Parliament passes the direct Stamp Act tax on colonial paper.' },
        { letter: 'D', event: 'British and American negotiators sign the Peace of Paris.' },
        { letter: 'E', event: 'Sons of Liberty dump East India Company tea in Boston Harbour.' },
        { letter: 'F', event: 'Burgoyne surrenders nearly 6,000 troops after Saratoga.' },
        { letter: 'G', event: 'British soldiers fire into a crowd on Boston’s King Street.' },
        { letter: 'H', event: 'Fighting breaks out at Lexington and Concord in Massachusetts.' },
      ],
      causeConsequenceRows: [
        { cause: '1. Intolerable Acts (1774)', prompt: 'How did twelve rival colonies respond in Philadelphia?' },
        { cause: '2. Victory at Saratoga (Oct 1777)', prompt: 'Which powerful European rivals entered against Britain?' },
        { cause: '3. Yorktown surrender (Oct 1781)', prompt: 'How did Parliament react in London during 1782?' },
        { cause: '4. Peace of Paris (Sep 1783)', prompt: 'What happened to Britain’s Haudenosaunee allies and Loyalists?' },
      ],
      drill1: { question: 'Explain one consequence of the Boston Massacre (1770) for opposition to British policies. [4 marks]' },
      drill2: { question: 'Explain one consequence of the Peace of Paris (1783) for Indigenous peoples in North America. [4 marks]' },
    },
    miniMock: {
      title: 'Key Topic 3 Closed-Book Mini-Mock: Loss of an Empire (1765–83)',
      q1a: { stem: 'Explain one consequence of the Stamp Act (1765) for opposition to British policies. [4 marks]' },
      q1b: { stem: 'Explain one consequence of the War of Independence for slavery in the southern states. [4 marks]' },
      extended: { questionNum: '3', tariff: 'Question 3 • Importance (8 Marks)', type: 'importance_8', stem: 'Explain the importance of Saratoga (1777) for the War of Independence. [8 marks]', stimulus: [] },
    },
  },
};

function renderClassicFooter(pNum, booklet, totalPages) {
  return `<div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid #000; padding-top:2px; margin-top:auto; font-family:Inter,sans-serif; font-size:7.6pt; font-weight:700; flex-shrink:0;">
    <span>${esc(booklet.runningFooterLeft)}</span>
    <span>Page ${pNum} of ${totalPages} &bull; ${esc(booklet.runningFooterRight)}</span>
  </div>`;
}

function buildBookletConfig(ktKey) {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'british_america.json'), 'utf8'));
  const meta = KT_METADATA[ktKey];
  const lessons = meta.lessonIndices.map((idx, localIdx) => {
    const l = unitData.lessons[idx];
    const qs = l.exam_practice.questions;
    const q1 = qs[0];
    const ext = qs[2];
    const leftP = ktKey === 'KT1' ? [2, 4, 6, 8, 12][localIdx] : ktKey === 'KT2' ? [2, 4, 6, 8, 12, 14][localIdx] : [2, 4, 6, 8, 12][localIdx];
    return {
      idx, lessonId: l.id, id: l.id, slug: l.slug, code: l.prefix,
      subTitle: l.title.replace(/^KT \d+\.\d+:\s*/, ''),
      inquiryQuestion: l.enquiry,
      textbookPages: `pp. ${4 + idx * 2}–${5 + idx * 2}`,
      pages: `pp. ${leftP}–${leftP + 1}`,
      leftP, rightP: leftP + 1,
      vocab: getVocab10(l),
      stages: l.workbook_stages.map((st, si) => ({
        step: st.step, date: st.date, title: st.title, question: st.question,
        focus: st.focus_clue, words: st.words,
        worked: ktKey === 'KT1' && localIdx === 0 && si === 0,
      })),
      q1a: { question: cleanStem(q1.question), marks: 4, wagoll: q1.model },
      q1b: { question: cleanStem(qs[1].question), marks: 4, wagoll: qs[1].model },
      extended: {
        tariff: /narrative/i.test(ext.question) ? 'Question 2 • Analytical Narrative' : 'Question 3 • Importance',
        type: /narrative/i.test(ext.question) ? 'narrative_8' : 'importance_8',
        stem: cleanStem(ext.question),
        stimulus: ext.bullets || [],
        wagoll: ext.model,
      },
    };
  });
  return { ...meta, lessons };
}

function renderLessonSpread(cfg, leftP, rightP, booklet, totalPages) {
  const isWorked = cfg.leftP === 2 && booklet.keyTopicNum === 1;
  const versoHtml = renderGcseOpenVerso({
    unitId: 'british_america',
    lessonId: cfg.lessonId,
    pageNum: leftP,
    totalPages,
    code: cfg.code,
    subTitle: cfg.subTitle,
    inquiryQuestion: cfg.inquiryQuestion,
    textbookPages: cfg.textbookPages,
    stages: cfg.stages,
    vocabBank: cfg.vocab,
    workedCue: isWorked ? 'Q1.' : '',
    workedNote: isWorked ? '1713 Utrecht peace → 12 colonies (+Georgia 1733); pop 360k on coast; 3 regions: NE ships, Mid grain, South tobacco/rice.' : '',
    footerHtml: renderClassicFooter(leftP, booklet, totalPages),
  });
  const rx = cfg.extended;
  const stim = rx.type === 'narrative_8' && rx.stimulus.length >= 2
    ? `<div style="background:#f4f4f5; border:1px solid #000; border-left:3px solid #000; padding:2px 6px; margin-top:2px; font-family:Inter,sans-serif; font-size:6.8pt;"><strong>You may use:</strong> &bull; ${esc(rx.stimulus[0])} &bull; ${esc(rx.stimulus[1])} <em>(plus own knowledge).</em></div>` : '';
  const rectoHtml = `
  <div class="page page-container recto-page interior-monochrome" id="page-${rightP}" style="padding:7mm 6mm 7mm 9mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%;">
      <div style="display:flex; justify-content:space-between; align-items:baseline; border-bottom:2px solid #000; padding-bottom:2px; margin-bottom:3.5px; flex-shrink:0;">
        <span style="font-family:Inter,sans-serif; font-size:7.3pt; font-weight:900; text-transform:uppercase;">${esc(cfg.code)} &bull; Edexcel Paper 2 (Option P2) Post-2025 Format</span>
        <span style="font-family:Inter,sans-serif; font-size:6.9pt; font-weight:800; text-transform:uppercase;">16 Marks Total &bull; 25 Mins</span>
      </div>
      <div style="margin-bottom:4px; flex-shrink:0;">
        <div style="display:flex; justify-content:space-between; align-items:baseline; border-bottom:1.2px solid #000; padding-bottom:1px; margin-bottom:2px;">
          <strong style="font-family:Inter,sans-serif; font-size:7.2pt; text-transform:uppercase;">Q1(a) &bull; Explain One Consequence (5 mins)</strong>
          <span style="font-family:Inter,sans-serif; font-size:7.2pt; font-weight:900;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="font-family:'Playfair Display',Georgia,serif; font-size:8.7pt; font-weight:800; margin-bottom:2px;">${formatMarksNowrap(cfg.q1a.question)} [4 marks]</div>
        <div class="task-line" style="height:8.5mm;"></div><div class="task-line" style="height:8.5mm;"></div><div class="task-line" style="height:8.5mm;"></div><div class="task-line" style="height:8.5mm;"></div>
      </div>
      <div style="margin-bottom:5px; flex-shrink:0;">
        <div style="display:flex; justify-content:space-between; align-items:baseline; border-bottom:1.2px solid #000; padding-bottom:1px; margin-bottom:2px;">
          <strong style="font-family:Inter,sans-serif; font-size:7.2pt; text-transform:uppercase;">Q1(b) &bull; Explain One Consequence (5 mins)</strong>
          <span style="font-family:Inter,sans-serif; font-size:7.2pt; font-weight:900;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="font-family:'Playfair Display',Georgia,serif; font-size:8.7pt; font-weight:800; margin-bottom:2px;">${formatMarksNowrap(cfg.q1b.question)} [4 marks]</div>
        <div class="task-line" style="height:8.5mm;"></div><div class="task-line" style="height:8.5mm;"></div><div class="task-line" style="height:8.5mm;"></div><div class="task-line" style="height:8.5mm;"></div>
      </div>
      <div style="border:1.2px solid #000; border-radius:2.5px; padding:3.5px 7px; margin-bottom:2px; background:#fff; flex-shrink:0;">
        <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:1.5px;">
          <strong style="font-family:Inter,sans-serif; font-size:7.2pt; text-transform:uppercase;">${esc(rx.tariff)} (15 mins)</strong>
          <span style="font-family:Inter,sans-serif; font-size:7.2pt; font-weight:900;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
        </div>
        <div style="font-family:'Playfair Display',Georgia,serif; font-size:8.7pt; font-weight:800;">${formatMarksNowrap(rx.stem)} [8 marks]</div>
        ${stim}
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between; margin:1px 0 3px;"></div>
      ${renderClassicFooter(rightP, booklet, totalPages)}
    </div>
  </div>`;
  return versoHtml + rectoHtml;
}

function renderCentrefoldTimeline(booklet, leftP, rightP, totalPages) {
  const cf = booklet.centrefold;
  const qr = generateQrSvg(cf.qrUrl);
  const nodes = (boxes) => boxes.map((b) => `<div style="position:relative; z-index:2; flex:1; display:flex; flex-direction:column; justify-content:center; padding:6px 0;"><div style="display:flex; align-items:center; gap:7px; width:100%;"><div style="flex:1; text-align:right; font-family:Inter,sans-serif; font-size:6.1pt; font-weight:800; text-transform:uppercase;">&#9666; ${esc(b.leftCue)}</div><div style="background:#000; color:#fff; padding:4px 9px; border-radius:20px; font-family:Inter,sans-serif; font-size:7.1pt; font-weight:900; white-space:nowrap; display:inline-flex; align-items:center; gap:5px; box-shadow:0 0 0 6px #fff; border:1.5px solid #000;"><span style="background:#fff; color:#000; padding:1px 5px; border-radius:10px; font-size:6.1pt;">${esc(b.date)}</span><span>${esc(b.title)}</span><span style="font-size:6.0pt;">(${esc(b.kt)})</span></div><div style="flex:1; text-align:left; font-family:Inter,sans-serif; font-size:6.1pt; font-weight:800; text-transform:uppercase;">${esc(b.rightCue)} &#9656;</div></div></div>`).join('');
  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftP}" style="padding:7mm 9mm 7mm 6mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%;"><div style="border-bottom:2px solid #000; padding-bottom:2.5px; margin-bottom:4px;"><span style="font-family:Inter,sans-serif; font-size:7.4pt; font-weight:900; background:#000; color:#fff; padding:1px 6px;">CENTREFOLD &bull; PART 1</span><h2 style="font-family:'Playfair Display',serif; font-size:10.5pt; margin:2px 0;">${esc(cf.titleLeft)}</h2></div><div style="position:relative; flex:1; display:flex; flex-direction:column;"><div style="position:absolute; left:50%; top:15px; bottom:15px; width:2.5px; background:#000; transform:translateX(-50%); z-index:1;"></div>${nodes(cf.leftBoxes)}</div>${renderClassicFooter(leftP, booklet, totalPages)}</div></div>
  <div class="page page-container recto-page interior-monochrome" id="page-${rightP}" style="padding:7mm 6mm 7mm 9mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%;"><div style="display:flex; justify-content:space-between; border-bottom:2px solid #000; padding-bottom:2.5px; margin-bottom:4px;"><div><span style="font-family:Inter,sans-serif; font-size:7.4pt; font-weight:900; background:#000; color:#fff; padding:1px 6px;">CENTREFOLD &bull; PART 2</span><h2 style="font-family:'Playfair Display',serif; font-size:10.5pt; margin:2px 0;">${esc(cf.titleRight)}</h2></div><div style="width:12.5mm; height:12.5mm; border:1px solid #000; padding:1px;">${qr}</div></div><div style="position:relative; flex:1; display:flex; flex-direction:column;"><div style="position:absolute; left:50%; top:15px; bottom:15px; width:2.5px; background:#000; transform:translateX(-50%); z-index:1;"></div>${nodes(cf.rightBoxes)}</div>${renderClassicFooter(rightP, booklet, totalPages)}</div></div>`;
}

function renderWorkoutSpread(booklet, leftP, rightP, totalPages) {
  const wk = booklet.workout;
  const seqRows = wk.chronologyItems.map((it) => `<tr style="border-bottom:1px solid #000;"><td style="width:9mm; text-align:center; font-family:Inter,sans-serif; font-size:7.5pt; font-weight:900; border-right:1px solid #000; padding:3px;">${it.letter}</td><td style="padding:3px 6px; font-family:Georgia,serif; font-size:7.5pt; border-right:1px solid #000;">${esc(it.event)}</td><td style="width:22mm; border-right:1px solid #000; padding:2px 4px;"><div style="border-bottom:1.1px solid #000; height:13px;"></div></td><td style="width:16mm; text-align:center;"><span style="display:inline-block; width:18px; height:16px; border:1.2px solid #000;"></span></td></tr>`).join('');
  const ccRows = wk.causeConsequenceRows.map((r) => `<div style="border-top:1px solid #000; padding:3px 0; flex:1; min-height:0; display:flex; flex-direction:column;"><strong style="font-family:Inter,sans-serif; font-size:7.1pt;">${esc(r.cause)}</strong><span style="font-family:Inter,sans-serif; font-size:6.3pt; font-style:italic;">${esc(r.prompt)}</span><div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-evenly;"></div></div>`).join('');
  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftP}" style="padding:7mm 9mm 7mm 6mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%;"><div style="border-bottom:2px solid #000; padding-bottom:2.5px; margin-bottom:4px;"><div style="display:flex; justify-content:space-between;"><span style="font-family:Inter,sans-serif; font-size:7.1pt; font-weight:900; background:#000; color:#fff; padding:1px 6px;">${esc(wk.kicker)}</span><span style="font-family:Inter,sans-serif; font-size:7pt; font-weight:900;">Score: &nbsp;&nbsp;&nbsp;&nbsp; / 12</span></div><h2 style="font-family:'Playfair Display',serif; font-size:10.3pt; margin:2px 0 0;">${esc(wk.titleLeft)}</h2></div><div style="border:1.2px solid #000; margin-bottom:4px;"><table style="width:100%; border-collapse:collapse;"><thead><tr style="background:#000; color:#fff; font-family:Inter,sans-serif; font-size:6.1pt;"><th style="padding:2px;">ID</th><th style="padding:2px 6px; text-align:left;">${esc(wk.specColLabel)}</th><th style="padding:2px;">Month / Year</th><th style="padding:2px;">Order</th></tr></thead><tbody>${seqRows}</tbody></table></div><div style="flex:1; min-height:0; display:flex; flex-direction:column;">${ccRows}</div>${renderClassicFooter(leftP, booklet, totalPages)}</div></div>
  <div class="page page-container recto-page interior-monochrome" id="page-${rightP}" style="padding:7mm 6mm 7mm 9mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%;"><div style="border-bottom:2px solid #000; padding-bottom:2.5px; margin-bottom:4px;"><h2 style="font-family:'Playfair Display',serif; font-size:10.3pt; margin:0;">${esc(wk.titleRight)}</h2></div><div style="flex:1; min-height:0; display:flex; flex-direction:column; gap:8px;">${[wk.drill1, wk.drill2].map((dr, i) => `<div style="flex:1; min-height:0; display:flex; flex-direction:column;"><div style="display:flex; justify-content:space-between; border-bottom:1.2px solid #000; padding-bottom:2px; margin-bottom:2px;"><strong style="font-family:Inter,sans-serif; font-size:7.3pt;">Consequence Drill ${i + 1} (5 mins)</strong><strong style="font-family:Inter,sans-serif; font-size:7.2pt;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</strong></div><div style="font-family:'Playfair Display',serif; font-size:9pt; font-weight:800; margin-bottom:2px;">${formatMarksNowrap(dr.question)}</div><div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;"></div></div>`).join('')}</div>${renderClassicFooter(rightP, booklet, totalPages)}</div></div>`;
}

function renderColdMiniMockSpread(booklet, leftP, rightP, totalPages) {
  const mm = booklet.miniMock;
  const stim = mm.extended.stimulus && mm.extended.stimulus.length >= 2 ? `<div style="background:#f4f4f5; border:1px solid #000; padding:2.5px 7px; margin-top:2px; font-family:Inter,sans-serif; font-size:6.9pt;"><strong>You may use:</strong> &bull; ${esc(mm.extended.stimulus[0])} &bull; ${esc(mm.extended.stimulus[1])}</div>` : '';
  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftP}" style="padding:7mm 9mm 7mm 6mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%;"><div style="border:1.5px solid #000; padding:4px 8px; margin-bottom:5px; background:#f4f4f5;"><strong style="font-family:Inter,sans-serif; font-size:7.3pt;">CLOSED-BOOK MINI-MOCK &bull; 25 MINS &bull; / 16</strong><div style="font-family:'Playfair Display',serif; font-size:9.5pt; font-weight:900;">${esc(mm.title)}</div></div><div style="flex:1; min-height:0; display:flex; flex-direction:column; gap:8px;">${[['1(a)', mm.q1a.stem], ['1(b)', mm.q1b.stem]].map(([lbl, st]) => `<div style="flex:1; min-height:0; display:flex; flex-direction:column;"><div style="display:flex; justify-content:space-between; border-bottom:1.2px solid #000; padding-bottom:2px;"><strong>${lbl}</strong><strong>Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</strong></div><div style="font-family:'Playfair Display',serif; font-size:8.9pt; font-weight:800; margin:2px 0;">${formatMarksNowrap(st)}</div><div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;"></div></div>`).join('')}</div>${renderClassicFooter(leftP, booklet, totalPages)}</div></div>
  <div class="page page-container recto-page interior-monochrome" id="page-${rightP}" style="padding:7mm 6mm 7mm 9mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%;"><div style="border:1.4px solid #000; padding:4px 8px; margin-bottom:3px;"><div style="display:flex; justify-content:space-between;"><strong>${esc(mm.extended.tariff)}</strong><strong>Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 8</strong></div><div style="font-family:'Playfair Display',serif; font-size:9pt; font-weight:900; margin-top:2px;">${formatMarksNowrap(mm.extended.stem)}</div>${stim}</div><div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between; margin:2px 0 4px;"></div><div style="border:1.2px solid #000; padding:3px 7px; background:#f4f4f5; font-family:Inter,sans-serif; font-size:6.6pt; font-weight:800;">WWW: ___________________________________________ &nbsp;&nbsp; EBI: ___________________________________________</div>${renderClassicFooter(rightP, booklet, totalPages)}</div></div>`;
}

function renderGeneralNotesSpread(booklet, leftP, rightP, totalPages) {
  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftP}" style="padding:7mm 9mm 7mm 6mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%;"><div style="border-bottom:2px solid #000; padding-bottom:2px; margin-bottom:4px;"><h2 style="font-family:'Playfair Display',serif; font-size:10.8pt; margin:0;">General Notes &amp; Revision Space (KT${booklet.keyTopicNum})</h2></div><div style="flex:1; min-height:0; display:flex; position:relative;"><div style="position:absolute; left:24mm; top:0; bottom:0; width:1px; background:#000;"></div><div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;"></div></div>${renderClassicFooter(leftP, booklet, totalPages)}</div></div>
  <div class="page page-container recto-page interior-monochrome" id="page-${rightP}" style="padding:7mm 6mm 7mm 9mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%;"><div style="border-bottom:2px solid #000; padding-bottom:2px; margin-bottom:4px;"><h2 style="font-family:'Playfair Display',serif; font-size:10.8pt; margin:0;">Continuation Notes &amp; Exam Practice</h2></div><div style="flex:1; min-height:0; display:flex; position:relative;"><div style="position:absolute; left:24mm; top:0; bottom:0; width:1px; background:#000;"></div><div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;"></div></div>${renderClassicFooter(rightP, booklet, totalPages)}</div></div>`;
}

function buildBookletHtml(ktKey) {
  const booklet = buildBookletConfig(ktKey);
  const { lessons, totalPages } = booklet;
  const coverB64 = `data:${booklet.cover.mime};base64,${fs.readFileSync(path.join(ROOT, 'public', booklet.cover.imgRel.replace(/^\//, ''))).toString('base64')}`;
  let html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>British America (${booklet.dateRange}) — KT${booklet.keyTopicNum} Pupil Workbook</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">${GOLDEN_STYLE}<style>${getGcseBackCoverCss()} .page.verso-page { padding: 4mm 9mm 4mm 6mm !important; } .page.recto-page { padding: 4mm 6mm 4mm 9mm !important; } .page.cover-page, #page-1, #page-20, #page-24 { padding: 4mm 6mm !important; } .task-line { border-bottom: 0.7px solid #000; width: 100%; flex: none; }</style></head><body>\n`;
  html += renderStandardFrontCover({
    unitId: 'british_america', keyTopicNum: booklet.keyTopicNum, dateRange: booklet.dateRange,
    title: booklet.title, subtitle: booklet.subtitle,
    heroImage: { src: coverB64, ...booklet.cover },
    footerQuip: `${booklet.runningFooterLeft} • ${booklet.runningFooterRight}`,
    totalPageCount: totalPages,
    renderFooterStrip: (p, _q, tot) => renderClassicFooter(p, booklet, tot),
  });
  if (ktKey === 'KT1' || ktKey === 'KT3') {
    html += renderLessonSpread(lessons[0], 2, 3, booklet, totalPages);
    html += renderLessonSpread(lessons[1], 4, 5, booklet, totalPages);
    html += renderLessonSpread(lessons[2], 6, 7, booklet, totalPages);
    html += renderLessonSpread(lessons[3], 8, 9, booklet, totalPages);
    html += renderCentrefoldTimeline(booklet, 10, 11, totalPages);
    html += renderLessonSpread(lessons[4], 12, 13, booklet, totalPages);
    html += renderWorkoutSpread(booklet, 14, 15, totalPages);
    html += renderColdMiniMockSpread(booklet, 16, 17, totalPages);
    html += renderGeneralNotesSpread(booklet, 18, 19, totalPages);
  } else {
    html += renderLessonSpread(lessons[0], 2, 3, booklet, totalPages);
    html += renderLessonSpread(lessons[1], 4, 5, booklet, totalPages);
    html += renderLessonSpread(lessons[2], 6, 7, booklet, totalPages);
    html += renderLessonSpread(lessons[3], 8, 9, booklet, totalPages);
    html += renderCentrefoldTimeline(booklet, 10, 11, totalPages);
    html += renderLessonSpread(lessons[4], 12, 13, booklet, totalPages);
    html += renderLessonSpread(lessons[5], 14, 15, booklet, totalPages);
    html += renderWorkoutSpread(booklet, 16, 17, totalPages);
    html += renderColdMiniMockSpread(booklet, 18, 19, totalPages);
    html += renderGeneralNotesSpread(booklet, 20, 21, totalPages);
    html += renderGeneralNotesSpread(booklet, 22, 23, totalPages);
  }
  const anchors = [0, 1, 3, 4, 6, 7].map((i) => [...booklet.centrefold.leftBoxes, ...booklet.centrefold.rightBoxes][i]).filter(Boolean).map((b) => ({ date: b.date, event: b.title }));
  html += renderGcseEditorialBackCover({
    unitId: 'british_america', examCode: 'Edexcel GCSE (1HI0/P2)', keyTopicNum: booklet.keyTopicNum, title: booklet.title,
    examGuideKey: 'edexcel_p2_period',
    lessons: lessons.map((l) => ({ ...l, id: l.lessonId, code: l.code, pages: l.pages })),
    anchorDates: anchors, totalPages, footerHtml: renderClassicFooter(totalPages, booklet, totalPages),
  });
  html += `<script>${getGcseOpenVersoScript()}\n${getGcseBackCoverCustomizerScript()}</script></body></html>`;
  return html;
}

async function compileAll() {
  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH || (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe') ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await puppeteer.launch({ headless: true, executablePath: chromePath, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const qaDir = 'C:/Users/fives/.gemini/antigravity/brain/0616245d-7a45-4917-82f6-d47f148bff96/scratch/wave3_qa';
  fs.mkdirSync(qaDir, { recursive: true });
  const compiledPdfs = [], combinedChunks = [];
  try {
    for (const ktKey of ['KT1', 'KT2', 'KT3']) {
      const expected = KT_METADATA[ktKey].totalPages;
      const html = buildBookletHtml(ktKey);
      const pubHtml = path.join(ROOT, 'public', 'units', 'british_america', `pupil_workbook_${ktKey}.html`);
      const srcHtml = path.join(ROOT, 'units', 'british_america', `pupil_workbook_${ktKey}.html`);
      fs.mkdirSync(path.dirname(pubHtml), { recursive: true }); fs.mkdirSync(path.dirname(srcHtml), { recursive: true });
      fs.writeFileSync(pubHtml, html, 'utf8'); fs.writeFileSync(srcHtml, html, 'utf8');
      combinedChunks.push((html.match(/<body>([\s\S]*?)<script>/) || [])[1] || '');
      const page = await browser.newPage();
      await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      await page.evaluateHandle('document.fonts.ready');
      await page.evaluate(() => { if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines(); });
      execSync(`node "${path.join(ROOT, 'scripts', 'check_overflows.cjs')}" "${pubHtml}" --strict`, { stdio: 'inherit' });
      const pdfPath = path.join(ROOT, 'public', 'pdfs', `british_america_pupil_workbook_${ktKey}.pdf`);
      await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true, timeout: 120000 });
      await page.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
      const shots = ktKey === 'KT1' ? [1, 2, 3, 10, 14, 16, 20] : [1];
      for (const pNum of shots) {
        const el = await page.$(`#page-${pNum}`);
        if (el) await el.screenshot({ path: path.join(qaDir, `wb_${ktKey.toLowerCase()}_p${String(pNum).padStart(2, '0')}.png`) });
      }
      await page.close();
      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      if (parsed.numpages !== expected) throw new Error(`${ktKey}: got ${parsed.numpages}p (expected ${expected}p)`);
      compiledPdfs.push(pdfPath);
      console.log(`✅ Compiled ${ktKey}: ${parsed.numpages}/${expected}p | ${Math.round(fs.statSync(pdfPath).size / 1024)} KB`);
    }
  } finally { await browser.close(); }
  const merged = await PDFDocument.create();
  for (const p of compiledPdfs) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    (await merged.copyPages(doc, doc.getPageIndices())).forEach((pg) => merged.addPage(pg));
  }
  const bytes = await merged.save();
  const masterPdf = path.join(ROOT, 'public', 'pdfs', 'british_america_pupil_workbook_master.pdf');
  fs.writeFileSync(masterPdf, bytes);
  fs.writeFileSync(path.join(ROOT, 'public', 'pdfs', 'british_america_pupil_workbook.pdf'), bytes);
  const parsedMaster = await pdfParse(fs.readFileSync(masterPdf));
  if (parsedMaster.numpages !== 64) throw new Error(`Master Workbook: expected 64p, got ${parsedMaster.numpages}p`);
  const kt1Sample = fs.readFileSync(path.join(ROOT, 'public', 'units', 'british_america', 'pupil_workbook_KT1.html'), 'utf8');
  const masterHtml = `${kt1Sample.split('<body>')[0]}<body>\n${combinedChunks.join('\n')}\n<script>${kt1Sample.split('<script>')[1]}`;
  fs.writeFileSync(path.join(ROOT, 'public', 'units', 'british_america', 'pupil_workbook.html'), masterHtml, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'units', 'british_america', 'pupil_workbook.html'), masterHtml, 'utf8');
  console.log(`✅ Merged Master Workbook: ${parsedMaster.numpages}/64p | ${Math.round(fs.statSync(masterPdf).size / 1024)} KB`);
}

module.exports = { KT_METADATA, buildBookletConfig, buildBookletHtml, compileAll };
if (require.main === module) compileAll().catch((e) => { console.error(e); process.exit(1); });
