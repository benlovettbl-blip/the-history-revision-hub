/**
 * scripts/generate_british_america_mastery_pack.cjs
 *
 * Compiles 4 Edexcel Paper 2 Option P2 (1HI0/P2) 32-Mark Summative Mock Papers
 * (post-June 2025 split Q1a/Q1b format), 4 paired Grade 9 Teacher Mark Schemes,
 * and the unified Complete Course Mastery Exam Pack (`british_america_mastery_pack_FULL.pdf`).
 *
 * Strictly independent branding: "HistoryStep • Independent Practice Paper • Not endorsed by Pearson Education Ltd".
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'british_america');
const ROOT_UNIT_DIR = path.join(ROOT, 'units', 'british_america');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'british_america');
const PUB_PDF_DIR = path.join(ROOT, 'public', 'pdfs');

function esc(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const MOCK_PAPERS = [
  {
    id: 'british_america_mock_a',
    seriesLabel: 'Hub Summative Mock Paper A',
    subtitle: 'Piracy, Pontiac’s Rebellion & Saratoga',
    q1a: {
      tag: 'Key Topic 1: Atlantic Trade & Maritime Order (1713–22)',
      stem: 'Explain one consequence of the suppression of piracy in American waters by the early 1720s.',
      model: 'One consequence of the suppression of piracy was safer Atlantic shipping and steadier colonial trade with Britain. After King George I offered pardons in 1717 and Virginia Governor Spotswood funded the attack that killed Blackbeard at Ocracoke Inlet in November 1718, major pirate fleets disappeared. Consequently, Chesapeake tobacco convoys sailed with lower insurance costs and greater royal confidence.',
    },
    q1b: {
      tag: 'Key Topic 2: Frontier Crisis (1763–64)',
      stem: 'Explain one consequence of Pontiac’s Rebellion for British policy in North America.',
      model: 'One consequence of Pontiac’s Rebellion was the Royal Proclamation of October 1763 closing lands west of the Appalachian Mountains to colonial settlement. Seeing allied Great Lakes nations capture eight smaller British forts within weeks alarmed London ministers about the high cost of frontier war. Consequently, Britain also stationed ten thousand troops permanently in America and searched for new colonial tax revenue.',
    },
    q2: {
      tag: 'Key Topic 3: War of Independence (1776–79)',
      stem: 'Write a narrative account analysing the key events in the War of Independence in the years 1776–79.',
      stimulus: ['the Declaration of Independence (1776)', 'Saratoga (1777)'],
      model: 'The conflict turned sharply toward separation in early 1776 when Thomas Paine’s Common Sense mocked monarchy in plain English and sold over 120,000 copies. Soon afterwards, Congress adopted the Declaration of Independence on 4 July 1776, grounding separation in natural rights and government by consent. However, Britain’s massive fleet seized New York City that summer, pushing George Washington’s ragged army across New Jersey in freezing snow.<br><br>Washington saved Patriot morale with a surprise raid at Trenton before surviving the bitter winter at Valley Forge, where Baron von Steuben drilled recruits into disciplined soldiers. Meanwhile, in autumn 1777, British General Burgoyne marched south from Canada expecting General Howe to join him along the Hudson River. When Howe sailed for Philadelphia instead, Burgoyne ran low on supplies and surrendered nearly 6,000 soldiers at Saratoga on 17 October 1777.<br><br>Saratoga proved the decisive turning point that brought global allies into the war. Seeing America capture a full British army, France signed a formal alliance in February 1778, supplying ships, gunpowder, and troops under Rochambeau. Spanish involvement widened the war further in 1779 alongside attacks on Gibraltar and the Gulf Coast, stretching British power across the globe.',
    },
    q3: [
      {
        letter: 'Option A',
        stem: 'The importance of expansion and immigration for the pattern of settlement in 1713–41.',
        model: 'First, rapid immigration reshaped colonial towns and pushed British America far beyond older coastal estates. Between 1713 and 1741, tens of thousands of Scots-Irish and German families sailed through ports such as Philadelphia, pushing population from 360,000 to over 900,000. As prime coastal plots filled, newcomers moved down the Great Wagon Road to clear farms across the Appalachian backcountry.<br><br>Second, this inland growth sharpened regional and social divisions across the colonies. Frontier settlers frequently clashed with wealthy eastern assemblies over taxes, roads, and border forts, while pushing onto hunting lands claimed by Cherokee and Haudenosaunee nations. Consequently, expansion built a wealthier yet more divided colonial society.',
      },
      {
        letter: 'Option B',
        stem: 'The importance of the Enlightenment for colonial society in the years 1742–64.',
        model: 'First, Enlightenment ideas transformed how colonists accessed knowledge and debated public affairs. Rising literacy supported more than twenty-five busy newspapers by 1763, while subscription lending libraries let ordinary tradesmen borrow expensive history and science books. Benjamin Franklin combined printing, practical invention, and civic projects such as Philadelphia’s first public hospital to encourage problem-solving through reason.<br><br>Second, print culture gave colonists a shared language for questioning authority and promoting unity. Even though colonial assemblies rejected Franklin’s 1754 Albany Plan to guard local tax power, ideas of natural rights and civic debate laid the intellectual foundation Patriots later used against British taxation.',
      },
      {
        letter: 'Option C',
        stem: 'The importance of Saratoga (1777) for the War of Independence.',
        model: 'First, Saratoga restored Patriot confidence at the exact moment Britain seemed capable of splitting the rebellion in two. General Burgoyne’s surrender of nearly 6,000 British soldiers on 17 October 1777 proved the Continental Army could defeat and capture a professional royal force in open campaign.<br><br>Second, Saratoga unlocked the foreign alliances Britain feared most. France signed a formal alliance in February 1778, followed by Spanish involvement in 1779 and Dutch entry in 1780. Overnight, Britain’s colonial rebellion became a global naval war stretching from the Caribbean to Gibraltar, making decisive victory in North America far harder to achieve.',
      },
    ],
  },
  {
    id: 'british_america_mock_b',
    seriesLabel: 'Hub Summative Mock Paper B',
    subtitle: 'Stono Rebellion, Sugar Act & Loyalists',
    q1a: {
      tag: 'Key Topic 1: Slavery & Resistance (1739–40)',
      stem: 'Explain one consequence of the Stono Rebellion (1739) for the treatment of enslaved people in the Carolinas.',
      model: 'One consequence of the Stono Rebellion was the passage of South Carolina’s harsh Negro Act of 1740. After Jemmy led roughly eighty to one hundred enslaved fighters south toward Spanish Florida, terrified planters lost confidence in existing controls. Consequently, the new law banned enslaved people from reading, growing food, assembling in groups, or using drums while taxing new slave imports.',
    },
    q1b: {
      tag: 'Key Topic 2: Aftermath of War (1763–64)',
      stem: 'Explain one consequence of opposition to the Sugar Act (1764) for colonial relations with Britain.',
      model: 'One consequence of opposition to the Sugar Act was the spread of organised protests, boycotts, and political slogans across the colonies. Angry over non-jury vice-admiralty courts in Halifax and new revenue duties during a postwar slump, Boston merchants halted luxury imports while nine assemblies protested to London. Consequently, James Otis’s warning against taxation without representation shaped later Stamp Act resistance.',
    },
    q2: {
      tag: 'Key Topic 1: Slave Revolts & Fear (1738–41)',
      stem: 'Write a narrative account analysing the key events behind slave revolts and colonial fear in the years 1738–41.',
      stimulus: ['the Stono Rebellion (1739)', 'the New York Conspiracy (1741)'],
      model: 'Colonial anxiety sharpened sharply in 1738 when Spanish officials built Fort Mose just north of St. Augustine, promising freedom and land to Carolina runaways who served Spain. News reached enslaved communities across Lowcountry rice plantations, convincing Kongolese leader Jemmy that liberty lay less than two hundred miles south. On Sunday 9 September 1739, roughly twenty fighters raided weapons along the Stono River and marched south shouting for freedom.<br><br>By afternoon nearly one hundred rebels joined the march before mounted White colonial militia surrounded and defeated them, leaving over twenty colonists and forty enslaved fighters dead. Panicked South Carolina lawmakers answered swiftly with the sweeping Negro Act of 1740, outlawing drums, literacy, self-grown food, and unpaid gatherings while trying to slow the Black majority through heavy import taxes.<br><br>Fear crossed northward into New York City in spring 1741 after a bitter winter, a tavern burglary, and ten sudden fires including Fort George. Promised freedom and cash, sixteen-year-old witness Mary Burton accused poor whites, enslaved Africans, and teacher John Ury of plotting revolt. Special courts executed thirty Black men and four whites and banished seventy more before magistrates abruptly halted trials once Burton accused wealthy elites.',
    },
    q3: [
      {
        letter: 'Option A',
        stem: 'The importance of the Atlantic trade triangle for colonial society in 1713–41.',
        model: 'First, the Atlantic trade triangle fuelled massive commercial growth across British and colonial ports. British ships traded cloth, iron, and guns along West Africa for kidnapped captives, carrying millions across the brutal Middle Passage to supply tobacco, sugar, and rice plantations across America.<br><br>Second, this forced labour system reshaped colonial law and daily society everywhere. Northern merchants built ships and traded provisions to plantations while southern assemblies wrote harsh slave codes stripping enslaved Africans of legal marriage, land, and literacy. Wealth and racial bondage grew tightly linked across the entire empire.',
      },
      {
        letter: 'Option B',
        stem: 'The importance of the Sugar Act (1764) for relations between Britain and the colonies.',
        model: 'First, the Sugar Act marked the abrupt end of salutary neglect by openly declaring Britain’s goal of raising direct revenue from America. Even though Grenville cut the molasses duty from sixpence to threepence, pairing stricter naval patrols with the 1764 Currency Act struck colonial ports during a deep postwar downturn.<br><br>Second, sending accused smugglers to distant non-jury vice-admiralty courts in Halifax convinced colonists that ancient British legal rights were under attack. Early petitions from nine assemblies and merchant boycotts in Boston rehearsed the exact tactics deployed against the Stamp Act one year later.',
      },
      {
        letter: 'Option C',
        stem: 'The importance of the War of Independence for Loyalists and Indigenous peoples by 1783.',
        model: 'First, defeat left roughly one in five white colonists exposed as Loyalists after Patriots seized property and ignored 1783 Paris refund pledges. Fear of revenge pushed between 60,000 and 80,000 Loyalists into exile across Britain, the Caribbean, Nova Scotia, and Upper Canada, while over 3,000 freed Black Loyalists evacuated on the Book of Negroes to build Birchtown.<br><br>Second, the Peace of Paris devastated Indigenous nations who had allied with Britain to protect ancestral homelands. Britain surrendered all land east of the Mississippi without consulting Haudenosaunee or western allies, destroying the Proclamation Line and opening Ohio and Kentucky to rapid settler dispossession.',
      },
    ],
  },
  {
    id: 'british_america_mock_c',
    seriesLabel: 'Hub Summative Mock Paper C',
    subtitle: 'Great Awakening, French & Indian War & Boston Massacre',
    q1a: {
      tag: 'Key Topic 2: Cultural Developments (1730s–40s)',
      stem: 'Explain one consequence of the Great Awakening for colonial churches in the years 1734–50.',
      model: 'One consequence of the Great Awakening was a sharp split between traditional Old Light clergy and enthusiastic New Light congregations. Travelling preachers such as George Whitefield drew outdoor crowds of up to 20,000, urging ordinary people to seek personal faith and judge ministers themselves. Consequently, Baptists and Methodists expanded rapidly while older churches lost unchallenged authority.',
    },
    q1b: {
      tag: 'Key Topic 3: Growing Opposition (1765–70)',
      stem: 'Explain one consequence of the Boston Massacre (1770) for opposition to British policies.',
      model: 'One consequence of the Boston Massacre was a surge in anti-British propaganda uniting colonists across regional borders. When cornered redcoats killed five civilians including Crispus Attucks on 5 March 1770, Paul Revere’s famous engraving pictured helpless citizens shot in cold blood. Consequently, even though John Adams won mostly acquittals in court, trust in British troops collapsed across Massachusetts and beyond.',
    },
    q2: {
      tag: 'Key Topic 2: The French and Indian War (1754–63)',
      stem: 'Write a narrative account analysing the key events in the French and Indian War in the years 1754–63.',
      stimulus: ['early British defeats (1754–57)', 'the Treaty of Paris (1763)'],
      model: 'Conflict erupted in 1754 when rival British and French claims clashed inside the fertile Ohio River Valley around Fort Duquesne. Early British campaigns went disastrously: General Braddock’s rigid marching columns suffered bloody ambush defeat in July 1755, colonial assemblies argued over taxes, and France captured key frontier forts including Fort William Henry in August 1757.<br><br>Everything flipped once William Pitt took charge in late 1757 and poured borrowed British wealth directly into North America. Naval blockades starved New France of supplies, while the October 1758 Treaty of Easton detached key Indigenous allies from France. Capturing Louisbourg opened the St. Lawrence River, setting up Major-General James Wolfe’s bold climb onto Quebec’s Plains of Abraham in September 1759 to break Montcalm’s line.<br><br>With Quebec lost, three British armies converged on Montreal to seal New France’s surrender in September 1760. Finally, the 1763 Treaty of Paris ended French control across Canada and lands east of the Mississippi. Yet total victory brought £130 million in debt, bolder colonists, and furious Indigenous nations—sparking crisis within months.',
    },
    q3: [
      {
        letter: 'Option A',
        stem: 'The importance of smuggling and customs revenue for colonial relations with Britain in 1713–41.',
        model: 'First, weak customs enforcement encouraged widespread colonial smuggling and undermined British trade laws. After the 1733 Molasses Act taxed foreign sugar heavily, New England rum makers bribed poorly paid collectors while local juries refused to convict neighbouring captains. London ended up spending roughly £7,000 a year running customs offices that collected only £2,000.<br><br>Second, decades of salutary neglect conditioned colonists to expect minimal interference from Parliament. When British ministers abruptly ended light enforcement after 1763 to pay off war debt, American merchants treated ordinary tax collection as an unbearable attack on customary liberty.',
      },
      {
        letter: 'Option B',
        stem: 'The importance of British victory in the French and Indian War (1754–63) for North America.',
        model: 'First, British victory shattered French power in Canada and handed London vast new territory east of the Mississippi River under the 1763 Treaty of Paris. With the French threat gone, American colonists felt safer, more confident, and far less dependent on British military protection than ever before.<br><br>Second, victory ironically created the exact debts and frontier clashes that later broke the empire apart. Doubling Britain’s national debt past £130 million pushed George Grenville to station peacetime redcoats and tax America directly, while Indigenous nations alarmed by rising settler pressure struck back swiftly during Pontiac’s Rebellion.',
      },
      {
        letter: 'Option C',
        stem: 'The importance of the Boston Tea Party (1773) for relations between Britain and the colonies.',
        model: 'First, dumping East India Company tea into Boston Harbour on 16 December 1773 turned tax resistance into an open act of defiance against private British property. Furious ministers under King George III decided peaceful compromise had failed and resolved to crush Massachusetts as an example to the other colonies.<br><br>Second, Britain’s harsh Coercive or Intolerable Acts of 1774 backfired completely by uniting rival colonies behind Boston. Closing the harbour and extending Quebec into Ohio lands drove twelve colonies into the First Continental Congress, setting the direct path toward armed conflict at Lexington and Concord.',
      },
    ],
  },
  {
    id: 'british_america_mock_d',
    seriesLabel: 'Hub Summative Mock Paper D',
    subtitle: 'Slavery Laws, Paxton Boys & Yorktown',
    q1a: {
      tag: 'Key Topic 1: Colonial Trade & Governance (1733–41)',
      stem: 'Explain one consequence of smuggling for British attempts to collect customs revenue in 1713–41.',
      model: 'One consequence of widespread smuggling was that British customs collection ran at a heavy financial loss across colonial ports. Because merchants bribed underpaid officers and friendly local juries acquitted neighbours, London paid roughly £7,000 a year running customs offices that collected only £2,000. Consequently, salutary neglect deepened until Parliament cracked down in 1764.',
    },
    q1b: {
      tag: 'Key Topic 3: Loss of Empire (1775–83)',
      stem: 'Explain one consequence of the Peace of Paris (1783) for Indigenous peoples in North America.',
      model: 'One consequence of the Peace of Paris was devastating land loss for Britain’s Indigenous allies east of the Mississippi River. London surrendered vast western territories to the United States without consulting Haudenosaunee or Ohio Valley nations. Consequently, the 1763 Proclamation Line vanished overnight and white settlers surged into Ohio and Kentucky.',
    },
    q2: {
      tag: 'Key Topic 2: Frontier Unrest (1763–64)',
      stem: 'Write a narrative account analysing the actions of the Paxton Boys in the years 1763–64.',
      stimulus: ['raids during Pontiac’s Rebellion (1763)', 'the march on Philadelphia (1764)'],
      model: 'The actions of the Paxton Boys began in late 1763 during fear triggered by Pontiac’s Rebellion along the Pennsylvania frontier. Scots-Irish backcountry settlers grew furious with Philadelphia’s pacifist Quaker Assembly, blaming eastern leaders for refusing to build enough forts while holding far more assembly seats than western counties. Misdirecting that rage against peaceful neighbours, armed vigilantes targeted local Indigenous converts.<br><br>In December 1763, the Paxton Boys raided Conestoga village in Lancaster County and murdered six unarmed residents. When magistrates locked fourteen surviving men, women, and children inside the Lancaster workhouse for safety, fifty riders broke in two weeks later and killed every person. Because juries and courts feared backcountry retaliation, nobody was ever convicted of the killings.<br><br>Emboldened by silence, roughly two hundred and fifty armed Paxton Boys marched on Philadelphia in February 1764 to threaten Indigenous converts sheltering inside the city. Panic gripped colonial leaders until Benjamin Franklin rode out to Germantown and persuaded the crowd to retreat peacefully. The ensuing pamphlet war exposed deep ethnic and class hatred while proving Pennsylvania’s government could barely enforce the law.',
    },
    q3: [
      {
        letter: 'Option A',
        stem: 'The importance of the position of enslaved people within colonial society in 1713–41.',
        model: 'First, enslaved labour underpinned the rapid economic expansion of Britain’s North American colonies and Atlantic trade. Tobacco estates in the Chesapeake and wet rice plantations in South Carolina relied heavily on kidnapped West Africans whose agricultural skills generated huge wealth for both planters and British ports.<br><br>Second, maintaining that profitable workforce shaped harsh legal systems and deep white fear across the colonies. Strict slave codes denied enslaved families legal marriage, land, and literacy, while resistance such as the 1739 Stono Rebellion drove even tighter policing through the Negro Act of 1740.',
      },
      {
        letter: 'Option B',
        stem: 'The importance of the Stamp Act (1765) for opposition to British policies.',
        model: 'First, the Stamp Act provoked unprecedented intercolonial unity because it was Britain’s first direct internal tax affecting everyday paper in every colony. Lawyers, printers, merchants, and tavern-goers responded together through the nine-colony Stamp Act Congress, while the Sons of Liberty frightened tax sellers into resigning.<br><br>Second, the crisis proved coordinated consumer boycotts could force Parliament to retreat. Economic pressure from Daughters of Liberty homespun cloth and halted imports compelled London to repeal the Stamp Act in 1766—yet Parliament paired repeal with the Declaratory Act, setting the stage for fresh clashes.',
      },
      {
        letter: 'Option C',
        stem: 'The importance of British mistakes for the outcome of the War of Independence (1775–83).',
        model: 'First, logistical burdens and divided British leadership wasted Britain’s superior wealth and trained armies. Sending supplies across three thousand miles of ocean took months, while rival generals Howe, Clinton, and Burgoyne failed to coordinate—directly producing Burgoyne’s stranded surrender at Saratoga in 1777.<br><br>Second, political blunders steadily strengthened Patriot resistance inland. Hiring German Hessian mercenaries alienated undecided neighbours, capturing coastal cities failed to hold the countryside, and Cornwallis’s flawed Southern Strategy overestimated Loyalist support—leaving him trapped at Yorktown in 1781 when French ships blocked rescue.',
      },
    ],
  },
];

function renderPaperHtml(mock) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(mock.seriesLabel)} — British America</title>
  <style>
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; background: #fff; }
    .page { width: 210mm; height: 297mm; padding: 14mm 15mm; page-break-after: always; position: relative; display: flex; flex-direction: column; overflow: hidden; }
    .page:last-child { page-break-after: auto; }
    .cover { background: #fff; border: 2px solid #0f172a; margin: 0; padding: 16mm 18mm; }
    .brand { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f172a; padding-bottom: 3mm; font-size: 8.5pt; font-weight: 800; letter-spacing: 0.6px; }
    .title-box { border: 2px solid #0f172a; background: #f8fafc; padding: 6mm; margin: 10mm 0 6mm; text-align: center; }
    .q-head { background: #0f172a; color: #fff; padding: 2.2mm 3.5mm; font-size: 9pt; font-weight: 800; display: flex; justify-content: space-between; margin-bottom: 3mm; }
    .line { border-bottom: 0.7px solid #64748b; height: 8.2mm; }
    .stim { border: 1.2px solid #334155; background: #f8fafc; padding: 3mm 4mm; font-size: 9pt; margin: 2mm 0 3mm; }
    .foot { position: absolute; bottom: 8mm; left: 15mm; right: 15mm; display: flex; justify-content: space-between; font-size: 7.5pt; color: #475569; border-top: 0.6px solid #cbd5e1; padding-top: 1.5mm; }
    table.meta { width: 100%; border-collapse: collapse; margin: 4mm 0; font-size: 9pt; }
    table.meta td, table.meta th { border: 1px solid #0f172a; padding: 2.2mm 3mm; text-align: left; }
  </style></head><body>
  <div class="page cover">
    <div class="brand"><span>HISTORYSTEP • INDEPENDENT PRACTICE PAPER</span><span>PAPER REFERENCE: 1HI0/P2 STYLE</span></div>
    <div class="title-box">
      <div style="font-size:9pt; font-weight:800; color:#0369a1; letter-spacing:0.8px; text-transform:uppercase;">GCSE (9–1) History • Paper 2: Period Study</div>
      <h1 style="margin:3mm 0 1mm; font-size:19pt; color:#0f172a;">Option P2: British America, 1713–83:<br>empire and revolution</h1>
      <div style="font-size:11pt; font-weight:700; color:#334155; margin-top:2mm;">${esc(mock.seriesLabel)} — ${esc(mock.subtitle)}</div>
    </div>
    <table class="meta">
      <tr><th style="width:45%;">Time Allowed</th><td><strong>55 minutes</strong> (recommended share of Paper 2)</td></tr>
      <tr><th>Total Marks</th><td><strong>32 marks</strong> (Q1a: 4m • Q1b: 4m • Q2: 8m • Q3: 2 × 8m)</td></tr>
      <tr><th>Materials Needed</th><td>Black ink or ball-point pen. Answer inside this booklet.</td></tr>
    </table>
    <table class="meta" style="margin-top:6mm;">
      <tr><th>Candidate Surname</th><th colspan="2">First Name(s)</th></tr>
      <tr><td style="height:10mm;"></td><td colspan="2" style="height:10mm;"></td></tr>
      <tr><th>Centre / School</th><th>Class / Set</th><th>Date</th></tr>
      <tr><td style="height:10mm;"></td><td style="height:10mm;"></td><td style="height:10mm;"></td></tr>
    </table>
    <div style="border:1.2px solid #0f172a; padding:4mm; margin-top:5mm; font-size:9pt; line-height:1.5;">
      <strong>Instructions to Candidates:</strong><br>
      • Answer <strong>Question 1(a)</strong>, <strong>Question 1(b)</strong>, and <strong>Question 2</strong>.<br>
      • For <strong>Question 3</strong>, answer <strong>TWO</strong> of the three options (do NOT answer all three).<br>
      • Support every paragraph with exact dates, people, laws, and causal links (no parentheses needed).
    </div>
    <div style="margin-top:auto; text-align:center; font-size:7.5pt; color:#475569; border-top:1px solid #cbd5e1; padding-top:2.5mm;">
      HistoryStep • Independent classroom resource aligned to Pearson Edexcel GCSE (9–1) History (1HI0) • Not endorsed by Pearson Education Ltd.
    </div>
  </div>

  <div class="page">
    <div class="q-head"><strong>QUESTION 1 • CONSEQUENCES (SPLIT POST-JUNE 2025 FORMAT) [8 MARKS]</strong><span>10 Mins Total</span></div>
    <div style="font-size:10.5pt; font-weight:700; margin-bottom:2mm;">1(a) ${esc(mock.q1a.stem)} [4 marks]</div>
    <div style="display:flex; flex-direction:column; gap:1mm; margin-bottom:7mm;">${'<div class="line"></div>'.repeat(11)}</div>
    <div style="font-size:10.5pt; font-weight:700; margin-bottom:2mm;">1(b) ${esc(mock.q1b.stem)} [4 marks]</div>
    <div style="display:flex; flex-direction:column; gap:1mm;">${'<div class="line"></div>'.repeat(11)}</div>
    <div class="foot"><span>${esc(mock.seriesLabel)} • British America, 1713–83: empire and revolution</span><span>Page 2 of 6</span></div>
  </div>

  <div class="page">
    <div class="q-head"><strong>QUESTION 2 • ANALYTICAL NARRATIVE [8 MARKS]</strong><span>15 Mins</span></div>
    <div style="font-size:10.5pt; font-weight:700; margin-bottom:2mm;">2. ${esc(mock.q2.stem)} [8 marks]</div>
    <div class="stim"><strong>You may use the following in your answer:</strong><ul style="margin:2mm 0 2mm 6mm;"><li>${esc(mock.q2.stimulus[0])}</li><li>${esc(mock.q2.stimulus[1])}</li></ul><em>You must also use information of your own.</em></div>
    <div style="display:flex; flex-direction:column; gap:1mm;">${'<div class="line"></div>'.repeat(23)}</div>
    <div class="foot"><span>${esc(mock.seriesLabel)} • Continue on extra paper if needed</span><span>Page 3 of 6</span></div>
  </div>

  <div class="page">
    <div class="q-head"><strong>QUESTION 3 • IMPORTANCE (CHOOSE TWO OF THREE) [16 MARKS]</strong><span>25 Mins</span></div>
    <div style="font-size:10pt; margin-bottom:3mm;">Explain <strong>two</strong> of the following (8 marks each):</div>
    <ul style="font-size:10pt; font-weight:700; line-height:1.45; margin:0 0 4mm 6mm;">
      ${mock.q3.map((o) => `<li>${esc(o.letter)}: ${esc(o.stem)}</li>`).join('')}
    </ul>
    <div style="font-size:9.5pt; font-weight:800; margin-bottom:1mm;">First Chosen Option: ______________________ [8 marks]</div>
    <div style="display:flex; flex-direction:column; gap:1mm;">${'<div class="line"></div>'.repeat(22)}</div>
    <div class="foot"><span>${esc(mock.seriesLabel)} • British America, 1713–83: empire and revolution</span><span>Page 4 of 6</span></div>
  </div>

  <div class="page">
    <div class="q-head"><strong>QUESTION 3 • SECOND CHOSEN OPTION [8 MARKS]</strong><span>12–13 Mins</span></div>
    <div style="font-size:9.5pt; font-weight:800; margin-bottom:2mm;">Second Chosen Option: ______________________ [8 marks]</div>
    <div style="display:flex; flex-direction:column; gap:1mm;">${'<div class="line"></div>'.repeat(26)}</div>
    <div class="foot"><span>${esc(mock.seriesLabel)} • British America, 1713–83: empire and revolution</span><span>Page 5 of 6</span></div>
  </div>

  <div class="page">
    <div class="q-head"><strong>EXTRA LINED CONTINUATION &amp; SELF-REVIEW CHECKLIST</strong><span>End of Paper</span></div>
    <div style="display:flex; flex-direction:column; gap:1mm; margin-bottom:6mm;">${'<div class="line"></div>'.repeat(20)}</div>
    <div style="border:1.5px solid #0f172a; padding:4mm; background:#f0f9ff; font-size:9pt; line-height:1.55;">
      <strong>Final Check Before Handing In:</strong><br>
      &#9633; Q1(a) &amp; Q1(b): Two separate consequences backed by specific dates, names, and outcomes.<br>
      &#9633; Q2 Narrative: Clear beginning &rarr; middle &rarr; outcome sequence with explicit causal links &amp; own knowledge.<br>
      &#9633; Q3 Importance: EXACTLY two options answered, each with two distinct explained reasons.
    </div>
    <div class="foot"><span>HistoryStep &bull; Independent Practice Paper &bull; Not endorsed by Pearson Education Ltd</span><span>Page 6 of 6</span></div>
  </div>
  </body></html>`;
}

function renderMarkSchemeHtml(mock) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(mock.seriesLabel)} — Mark Scheme</title>
  <style>
    @page { size: A4 portrait; margin: 12mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; line-height: 1.5; max-width: 900px; margin: 0 auto; }
    .banner { background: linear-gradient(135deg, #0c4a6e, #0369a1); color: #fff; padding: 16px 20px; border-radius: 6px; margin-bottom: 14px; }
    .card { border: 1px solid #cbd5e1; border-radius: 6px; padding: 14px 16px; margin-bottom: 14px; page-break-inside: avoid; }
    .tag { display: inline-block; background: #e0f2fe; color: #0369a1; font-size: 8pt; font-weight: 800; padding: 2px 7px; border-radius: 3px; margin-bottom: 5px; }
    .model { background: #f8fafc; border-left: 4px solid #0369a1; padding: 10px 12px; font-size: 9.5pt; margin-top: 6px; }
    h2 { font-size: 11.5pt; margin: 2px 0 6px; color: #0c4a6e; }
  </style></head><body>
  <div class="banner"><div style="font-size:8pt; font-weight:800; color:#bae6fd; letter-spacing:0.6px;">HISTORYSTEP TEACHER MARK SCHEME • NOT ENDORSED BY PEARSON</div><h1 style="margin:4px 0 2px; font-size:16pt;">${esc(mock.seriesLabel)}: British America, 1713–83</h1><div style="font-size:9.5pt; color:#e0f2fe;">Edexcel Paper 2 Option P2 (1HI0/P2) &bull; 32 Marks Total &bull; ${esc(mock.subtitle)}</div></div>
  <div class="card"><span class="tag">${esc(mock.q1a.tag)}</span><h2>1(a) ${esc(mock.q1a.stem)} [4m]</h2><div class="model"><strong>Level 2 Model (4/4):</strong> ${mock.q1a.model}</div></div>
  <div class="card"><span class="tag">${esc(mock.q1b.tag)}</span><h2>1(b) ${esc(mock.q1b.stem)} [4m]</h2><div class="model"><strong>Level 2 Model (4/4):</strong> ${mock.q1b.model}</div></div>
  <div class="card"><span class="tag">${esc(mock.q2.tag)}</span><h2>2. ${esc(mock.q2.stem)} [8m]</h2><div style="font-size:8.5pt; color:#334155;">AO1 (4m) + AO2 (4m) • 0 SPaG • Level 3 (6–8m) requires cohesive beginning–middle–outcome causal links &amp; own knowledge.</div><div class="model"><strong>Level 3 Model (8/8):</strong><br>${mock.q2.model}</div></div>
  <div class="card"><span class="tag">Question 3 • Two of Three Options (16m Total)</span><h2>3. Explain the importance of two of the following [2 × 8m]</h2>
    ${mock.q3.map((o) => `<div style="margin-top:8px;"><strong>${esc(o.letter)}: ${esc(o.stem)}</strong><div class="model">${o.model}</div></div>`).join('')}
  </div>
  <div style="text-align:center; font-size:7.5pt; color:#475569; border-top:1px solid #cbd5e1; padding-top:6px;">HistoryStep &bull; Independent Practice Material &bull; Not endorsed by Pearson Education Ltd</div>
  </body></html>`;
}

async function main() {
  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(ROOT_UNIT_DIR, { recursive: true });
  fs.mkdirSync(MOCK_PDF_DIR, { recursive: true });
  fs.mkdirSync(PUB_PDF_DIR, { recursive: true });

  const qaDir = 'C:/Users/fives/.gemini/antigravity/brain/0616245d-7a45-4917-82f6-d47f148bff96/scratch/wave3_qa';
  fs.mkdirSync(qaDir, { recursive: true });

  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe') ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await puppeteer.launch({ headless: true, executablePath: chromePath, args: ['--no-sandbox', '--disable-setuid-sandbox'] });

  const packPdfs = [];
  try {
    for (const mock of MOCK_PAPERS) {
      const pHtml = renderPaperHtml(mock);
      const msHtml = renderMarkSchemeHtml(mock);
      const pubP = path.join(PUB_UNIT_DIR, `${mock.id}.html`);
      const pubMs = path.join(PUB_UNIT_DIR, `${mock.id}_mark_scheme.html`);
      fs.writeFileSync(pubP, pHtml, 'utf8');
      fs.writeFileSync(path.join(ROOT_UNIT_DIR, `${mock.id}.html`), pHtml, 'utf8');
      fs.writeFileSync(pubMs, msHtml, 'utf8');
      fs.writeFileSync(path.join(ROOT_UNIT_DIR, `${mock.id}_mark_scheme.html`), msHtml, 'utf8');

      const p1 = await browser.newPage();
      await p1.goto('file:///' + pubP.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
      const pdfP = path.join(MOCK_PDF_DIR, `${mock.id}.pdf`);
      await p1.pdf({ path: pdfP, format: 'A4', printBackground: true, preferCSSPageSize: true });
      if (mock.id === 'british_america_mock_a') {
        await p1.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
        const el = await p1.$('.page.cover');
        if (el) await el.screenshot({ path: path.join(qaDir, 'mock_a_p01.png') });
      }
      await p1.close();
      const parsedP = await pdfParse(fs.readFileSync(pdfP));
      if (parsedP.numpages !== 6) throw new Error(`Mock ${mock.id} expected 6p, got ${parsedP.numpages}`);

      const p2 = await browser.newPage();
      await p2.goto('file:///' + pubMs.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
      const pdfMs = path.join(MOCK_PDF_DIR, `${mock.id}_mark_scheme.pdf`);
      await p2.pdf({ path: pdfMs, format: 'A4', printBackground: true });
      await p2.close();
      const parsedMs = await pdfParse(fs.readFileSync(pdfMs));

      packPdfs.push(pdfP, pdfMs);
      console.log(`✅ ${mock.id}: paper ${parsedP.numpages}p | mark scheme ${parsedMs.numpages}p`);
    }
  } finally {
    await browser.close();
  }

  const merged = await PDFDocument.create();
  for (const pf of packPdfs) {
    const doc = await PDFDocument.load(fs.readFileSync(pf));
    (await merged.copyPages(doc, doc.getPageIndices())).forEach((pg) => merged.addPage(pg));
  }
  const fullPath = path.join(PUB_PDF_DIR, 'british_america_mastery_pack_FULL.pdf');
  fs.writeFileSync(fullPath, await merged.save());
  const fullParsed = await pdfParse(fs.readFileSync(fullPath));
  console.log(`✅ Complete Course Mastery Pack: ${fullParsed.numpages} pages | ${Math.round(fs.statSync(fullPath).size / 1024)} KB -> ${fullPath}`);
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
