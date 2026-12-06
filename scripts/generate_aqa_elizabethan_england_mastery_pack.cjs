/**
 * scripts/generate_aqa_elizabethan_england_mastery_pack.cjs
 *
 * Compiles 3 Complete Unseen 40-Mark AQA GCSE (9-1) History Paper 2 Section B (8145/2B/C)
 * Summative Mock Papers, 3 Paired Teacher Mark Schemes & Level 4 Grade 9 WAGOLLs,
 * and the unified Complete Course Mastery Exam Pack (`public/pdfs/aqa_elizabethan_england_mastery_pack_FULL.pdf`).
 *
 * Strictly calibrated to AQA Paper 2 Section B (8145/2B/C) Tariffs (40 Marks • 50 Mins • 0 SPaG):
 *  - Q01 (8m): How convincing is Interpretation A? (Content + Contextual Knowledge ONLY — Zero Provenance!)
 *  - Q02 (8m): Explain what was important about...
 *  - Q03 (8m): Write an account of...
 *  - Q04 (16m, 0 SPaG): Historic Environment (2027 Armada / 2028 Kenilworth Castle / 2029 Burghley's Almshouses)
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'aqa_elizabethan_england');
const ROOT_UNIT_DIR = path.join(ROOT, 'units', 'aqa_elizabethan_england');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'aqa_elizabethan_england');
const PUB_PDF_DIR = path.join(ROOT, 'public', 'pdfs');

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const BARCODE_SVG = `
  <div style="display: flex; flex-direction: column; align-items: center; gap: 2px;">
    <svg width="220" height="26" viewBox="0 0 220 26" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="220" height="26" fill="#ffffff"/>
      <rect x="6" y="0" width="3" height="26" fill="#000000"/>
      <rect x="12" y="0" width="2" height="26" fill="#000000"/>
      <rect x="19" y="0" width="4" height="21" fill="#000000"/>
      <rect x="27" y="0" width="2" height="21" fill="#000000"/>
      <rect x="33" y="0" width="5" height="21" fill="#000000"/>
      <rect x="42" y="0" width="2" height="21" fill="#000000"/>
      <rect x="49" y="0" width="4" height="21" fill="#000000"/>
      <rect x="57" y="0" width="2" height="21" fill="#000000"/>
      <rect x="64" y="0" width="5" height="21" fill="#000000"/>
      <rect x="74" y="0" width="3" height="21" fill="#000000"/>
      <rect x="82" y="0" width="2" height="21" fill="#000000"/>
      <rect x="89" y="0" width="4" height="21" fill="#000000"/>
      <rect x="98" y="0" width="5" height="21" fill="#000000"/>
      <rect x="108" y="0" width="2" height="21" fill="#000000"/>
      <rect x="115" y="0" width="4" height="21" fill="#000000"/>
      <rect x="124" y="0" width="3" height="21" fill="#000000"/>
      <rect x="132" y="0" width="5" height="21" fill="#000000"/>
      <rect x="142" y="0" width="2" height="21" fill="#000000"/>
      <rect x="149" y="0" width="4" height="21" fill="#000000"/>
      <rect x="158" y="0" width="3" height="21" fill="#000000"/>
      <rect x="166" y="0" width="5" height="21" fill="#000000"/>
      <rect x="176" y="0" width="2" height="21" fill="#000000"/>
      <rect x="183" y="0" width="4" height="21" fill="#000000"/>
      <rect x="192" y="0" width="3" height="21" fill="#000000"/>
      <rect x="200" y="0" width="2" height="26" fill="#000000"/>
      <rect x="206" y="0" width="4" height="26" fill="#000000"/>
    </svg>
    <div style="font-family: 'Courier New', monospace; font-size: 6.8pt; font-weight: bold; letter-spacing: 1.4px;">
      INDEPENDENT PRACTICE PAPER &bull; NOT ENDORSED BY AQA
    </div>
  </div>`;

const MOCK_PAPERS = [
  {
    num: 1,
    paperId: 'aqa_elizabethan_england_mock_1_paper',
    msId: 'aqa_elizabethan_england_mock_1_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 1 (2027 Specified Site)',
    subtitle: 'Court & Parliament, Patronage, Theatre & Historic Environment: The Spanish Armada (1588)',
    interpTopic: 'Elizabeth I’s relationship with Parliament and her Privy Council',
    interpA: {
      label: 'Interpretation A',
      provenance: 'Adapted from a twentieth-century constitutional survey (1988)',
      text: 'Throughout her reign, Elizabeth I was forced into constant retreat before an assertive House of Commons that steadily seized control of national policy. MPs dictated religious reform, forced Elizabeth’s hand over royal taxation, and stripped away Crown monopolies, while her divided Privy Council looked on helplessly.',
    },
    q1: {
      stem: 'How convincing is Interpretation A about Elizabeth I’s relationship with Parliament and her Privy Council? Explain your answer based on your contextual knowledge and what it says in Interpretation A.',
      model:
        '<p>Interpretation A is convincing in recognising that Parliament did assert itself more boldly on economic and constitutional grievances during Elizabeth’s final years. MPs protested sharply in 1597 and erupted in November 1601 against abusive royal monopolies on essentials such as salt, iron, and starch, forcing Elizabeth to cancel patents and win back goodwill through her Golden Speech. Likewise, figures such as Puritan MP Peter Wentworth repeatedly demanded freedom of speech on religion and the succession in 1576 and 1593.</p><p>However, Interpretation A is largely unconvincing overall because it ignores Elizabeth’s tight mastery of both institutions for over forty years. Parliament sat only thirteen times in forty-five years and met largely when the Queen needed war subsidies. Privy Councillors led by William Cecil (Lord Burghley) and Sir Christopher Hatton managed Commons debates from the front bench, Elizabeth vetoed dozens of parliamentary bills, and when Wentworth overstepped royal prerogative in 1576 and 1593 she sent him straight to the Tower of London. Far from looking on helplessly, Elizabeth balanced rival ministers—Cecil, Hatton, Walsingham, and Leicester—while reserving final decisions on religion, marriage, and war strictly to the Crown.</p>',
    },
    q2: {
      stem: 'Explain what was important about royal progresses and patronage in Elizabethan England.',
      model:
        '<p>Royal patronage and summer progresses were immediately important because they preserved political obedience without a standing English army or massive royal bureaucracy. By guarding lucrative offices, land grants, customs farms, and knighthoods exclusively inside her own gift, Elizabeth bound ambitious gentry and noblemen to compete in service at Whitehall and Hampton Court rather than plotting rebellion in the provinces. Annual progresses through southern and Midland counties—stopping at houses such as Robert Dudley’s Kenilworth Castle—reinforced loyalty while transferring heavy royal hospitality costs onto hosts.</p><p>In the longer term, controlled patronage shaped court faction and helped secure the regime’s survival until 1603. When Elizabeth excluded Robert Devereux, Earl of Essex and refused to renew his sweet wines monopoly in 1600, she reminded the entire nobility that prestige depended strictly on royal favour—contributing to Essex’s desperate failure to rally London in February 1601. Thus, patronage functioned simultaneously as reward, political discipline, and public display of Tudor majesty.</p>',
    },
    q3: {
      stem: 'Write an account of the ways in which the Elizabethan theatre flourished between 1574 and 1603 despite fierce opposition.',
      model:
        '<p>Public theatre survived fierce civic and Puritan hostility first because court protection shielded actors legally. In 1574, London’s Lord Mayor restricted plays inside city walls on grounds of plague, pickpockets, and apprentice truancy, while Puritan writers denounced playhouses as ungodly dens of sin. Rather than folding, theatre entrepreneurs bypassed City authority by building purpose-built playhouses in liberty suburbs north and south of the Thames, beginning with James Burbage’s The Theatre in Shoreditch in 1576, followed by The Rose and the landmark 1599 Globe in Southwark under aristocratic patron protection such as the Lord Chamberlain’s Men.</p><p>Commercial access and royal enthusiasm then turned drama into a thriving mass industry. Groundlings paid a single penny to stand in the open yard while wealthier citizens bought seated gallery tickets, creating steady profits that funded playwrights like William Shakespeare and Christopher Marlowe alongside rich costumes and trapdoor special effects. Queen Elizabeth’s own fondness for plays at Whitehall prevented Privy Council bans, proving that noble patronage and broad popular demand overcame both municipal regulation and religious condemnation by 1603.</p>',
    },
    q4: {
      siteName: '2027 Specified Site: The Spanish Armada (English Channel & North Sea)',
      stem: '‘The main reason for the defeat of the Spanish Armada was superior English ship design and gunnery.’ How far does a study of the Spanish Armada support this statement?',
      model:
        '<p>Superior English ship design and naval gunnery decisively shaped combat along the English Channel and off Gravelines. Under John Hawkins’s shipbuilding programme, Lord Charles Howard commanded low, sleek ‘race-built’ galleons such as the <em>Ark Royal</em> and <em>Revenge</em> that sailed faster, turned tighter, and held the crucial upwind weather gauge against Medina Sidonia’s towering troop transports. Compact four-wheeled English gun carriages allowed crews to reload and fire devastating rapid broadsides off Gravelines on 8 August 1588, whereas awkward Spanish two-wheeled land carriages clogged gun decks after single shots and left Philip II’s fleet relying unsuccessfully on close-quarter grappling hooks.</p><p>However, ship design worked alongside bold English leadership, fireship tactics, strategic Dutch geography, and catastrophic Spanish supply failures. Because Medina Sidonia held his tight defensive crescent intact up the Channel, Lord Howard and Sir Francis Drake launched eight blazing fireships into Calais anchorage at midnight on 7 August 1588—forcing terrified Spanish captains to slip anchors and scatter into chaotic exposure before Gravelines could even begin. Meanwhile, shallow Flemish sandbanks and Justin of Nassau’s flat-bottomed Dutch flyboats blockaded the Duke of Parma’s 17,000 invasion troops inside Dunkirk, meaning Spain had no safe deep-water port to embark its army.</p><p>Finally, Drake’s April 1587 raid on Cadiz destroyed ships and seasoned water-barrel staves, leaving the 1588 fleet with rotting provisions before Atlantic gales dashed dozens of surviving hulls against Scottish and western Irish rocks. Therefore, while race-built galleons and rapid broadsides broke Spanish hulls at Gravelines, defeat ultimately rested equally on the Calais fireship gamble, Dutch shallow-water blockade, and Atlantic storms ruining an already strained enterprise.</p>',
    },
  },
  {
    num: 2,
    paperId: 'aqa_elizabethan_england_mock_2_paper',
    msId: 'aqa_elizabethan_england_mock_2_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 2 (2028 Specified Site)',
    subtitle: 'Living Standards, Religion, Poverty & Historic Environment: Kenilworth Castle (Warwickshire)',
    interpTopic: 'whether Elizabeth I’s reign was a ‘Golden Age’ for people across England',
    interpA: {
      label: 'Interpretation A',
      provenance: 'Adapted from a cultural history essay (2015)',
      text: 'Elizabeth I’s reign transformed English society into a true Golden Age enjoyed from top to bottom. Gentry families moved into light, airy stone houses, grammar schools opened opportunity across market towns, and ordinary villagers shared in unprecedented stability, diet improvements, and booming theatre culture.',
    },
    q1: {
      stem: 'How convincing is Interpretation A about whether Elizabeth I’s reign was a ‘Golden Age’ for people across England? Explain your answer based on your contextual knowledge and what it says in Interpretation A.',
      model:
        '<p>Interpretation A is convincing in describing genuine cultural expansion and rising comfort for gentry and yeoman elites. Benefiting from ex-monastic land sales, rising wool prices, and higher rents, Elizabeth’s reign witnessed the Great Rebuilding exemplified by Robert Smythson’s Hardwick Hall built for Bess of Hardwick with tall glass windows and warm chimneys. New grammar schools such as Shrewsbury and Harrow doubled literacy among middling sons, while London’s permanent playhouses brought affordable entertainment to thousands.</p><p>Yet Interpretation A is seriously unconvincing for England’s labouring majority and poorest families. England’s population swelled from around three million in 1558 to four million by 1603, pushing wages down while food inflation and enclosure for sheep squeezed cottagers off common grazing. Following four consecutive bad harvests between 1594 and 1597, grain prices rocketed, malnutrition struck rural parishes, and Thomas Harman’s pamphlets stirred harsh whipping laws before the 1601 Poor Law tackled rising destitution. Thus, the ‘Golden Age’ enriched gentry and upper merchants far more than struggling labourers.</p>',
    },
    q2: {
      stem: 'Explain what was important about the 1570 Papal Bull (Regnans in Excelsis) and Jesuit missionaries for Elizabethan England.',
      model:
        '<p>Pope Pius V’s February 1570 Papal Bull <em>Regnans in Excelsis</em> and the later Jesuit mission were immediately important because they turned religious loyalty into a test of political treason. By excommunicating Elizabeth as a heretic and ordering Catholics to disobey her laws, the Papal Bull followed directly on the heels of the 1569 Northern Rebellion—convincing William Cecil and Parliament that English Catholics could no longer safely maintain quiet dual loyalty to both Rome and the Queen.</p><p>Across the 1580s, covert seminary priests from Douai and Jesuits like Edmund Campion—who printed secret tracts before his 1581 execution—sharpened government repression into lasting statute law. Fear of foreign-backed assassination during the Throckmorton and Babington Plots prompted Parliament to raise recusancy fines to £20 per month (1581), make harbouring Catholic priests high treason (1585), and pass the 1593 Five-Mile Act restricting recusants’ movement—permanently reducing active English Catholicism to a small guarded gentry minority.</p>',
    },
    q3: {
      stem: 'Write an account of the ways in which poverty increased and government responses changed between 1568 and 1601.',
      model:
        '<p>Poverty deepened steadily after 1558 as demographic and economic shocks overwhelmed older monastic and parish charity. Rapid population growth outpaced grain supplies and jobs, wages lagged behind inflation, cloth trade slumps hit urban weavers, and landlords enclosed common fields to graze profitable sheep. Mid-reign harvest failures—culminating in four catastrophic wet summers between 1594 and 1597—pushed thousands onto roads in search of bread, while pamphlets such as Thomas Harman’s 1567 <em>Caveat for Common Cursitors</em> fuelled magistrate fear of violent ‘sturdy beggars’.</p><p>Government policy consequently evolved from harsh punishment toward structured national welfare. The 1572 Vagabonds Act ordered idle beggars whipped and bored through the ear, yet progressive towns led by Norwich (1570 census and compulsory spinning tax) and Ipswich proved local classification worked far better than whipping alone. Adopting urban lessons nationally, Parliament passed the landmark 1601 Elizabethan Poor Law—appointing parish Overseers of the Poor to raise compulsory rates supporting the impotent poor, setting able-bodied unemployed to work, and sending persistent vagrants to Houses of Correction.</p>',
    },
    q4: {
      siteName: '2028 Specified Site: Kenilworth Castle (Warwickshire)',
      stem: '‘The main change demonstrated by Kenilworth Castle was the desire of Elizabethan nobles to display wealth and status.’ How far does a study of Kenilworth Castle support this statement?',
      model:
        '<p>Kenilworth Castle strongly demonstrates how Elizabethan nobles rebuilt medieval fortresses into Renaissance palaces to advertise immense personal wealth and court status. After Elizabeth gifted Kenilworth to Robert Dudley, Earl of Leicester in 1563, Dudley spent roughly £60,000 transforming cramped defensive stone into an opulent showcase: erecting four-storey Leicester’s Building flooded with expensive clear glass windows, raising a symmetrical twin-turreted Gatehouse, and laying out a formal Italianate Privy Garden complete with marble fountain, gilded aviary, and geometric beds—clearly reflecting the wider gentry ‘Great Rebuilding’.</p><p>However, display at Kenilworth was never mere vanity: Dudley engineered every arch and spectacle for fierce political survival and royal courtship. During Elizabeth’s nineteen-day visit in July 1575—costing an estimated £1,000 daily in banquets, hunting, fireworks, and a floating ‘Lady of the Lake’ pageant across the artificial Great Mere—Dudley used grand hospitality to lobby Elizabeth personally on his stalled marriage suit and foreign Protestant policy against rival William Cecil. By staging medieval chivalry inside glittering modern architecture, Dudley projected himself as an indispensable great magnate worthy of the Queen’s hand.</p><p>At the same time, Kenilworth illustrates military caution and architectural transition alongside luxury: Dudley expanded stables and retained medieval keep strength as a regional power base in Warwickshire. Overall, while architectural comfort and conspicuous status visibly transformed Kenilworth’s skyline, those changes functioned inseparably as a high-stakes political stage for pursuing royal patronage and favour.</p>',
    },
  },
  {
    num: 3,
    paperId: 'aqa_elizabethan_england_mock_3_paper',
    msId: 'aqa_elizabethan_england_mock_3_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 3 (2029 Specified Site)',
    subtitle: 'Mary Stuart, Voyages, Puritans & Historic Environment: Lord Burghley’s Almshouses (Stamford)',
    interpTopic: 'why Elizabeth I waited nineteen years before executing Mary, Queen of Scots',
    interpA: {
      label: 'Interpretation A',
      provenance: 'Adapted from a historical biography of Mary Stuart (2011)',
      text: 'Elizabeth I spared Mary, Queen of Scots for nineteen years purely out of personal affection for her royal cousin and sentimental refusal to shed blood. Throughout the 1570s and 1580s, English Privy Councillors urged Mary’s immediate death, yet Elizabeth dismissed every plot as harmless gossip until sudden panic gripped Fotheringhay in 1587.',
    },
    q1: {
      stem: 'How convincing is Interpretation A about why Elizabeth I waited nineteen years before executing Mary, Queen of Scots in 1587? Explain your answer based on your contextual knowledge and what it says in Interpretation A.',
      model:
        '<p>Interpretation A is convincing only in recognising that Privy Councillors such as William Cecil and Sir Francis Walsingham pressed repeatedly for Mary Stuart’s execution while Elizabeth resisted killing a fellow monarch. After Mary fled Scotland in 1568, Elizabeth genuinely disliked executing an anointed queen, fearing it set a dangerous precedent teaching rebellious subjects how to kill sovereigns.</p><p>However, Interpretation A is largely unconvincing because it mistakes shrewd political calculation for mere family affection and underestimates how seriously Elizabeth treated earlier plots. Executing the Duke of Norfolk after the 1571 Ridolfi Plot and tightening security through the 1584 Bond of Association after Throckmorton proved Elizabeth took conspiracies gravely—yet killing Mary openly risked immediate war with Catholic Spain and Guise France while leaving no clear proof of Mary’s direct regicide orders. Only when Walsingham’s double agent Gilbert Gifford and cipher expert Thomas Phelippes trapped Mary’s clear written approval inside Chartley beer barrels during the 1586 Babington Plot did Elizabeth sign the Fotheringhay death warrant in February 1587—and even then furiously blamed Secretary Davison for despatching it.</p>',
    },
    q2: {
      stem: 'Explain what was important about Sir Francis Drake’s voyages and maritime warfare for Elizabethan England.',
      model:
        '<p>Sir Francis Drake’s voyages were immediately important for financing Elizabeth’s fragile treasury and boosting Protestant morale without raising taxes. Completing England’s first circumnavigation aboard the <em>Golden Hind</em> (1577–80) brought home plundered Spanish Pacific silver worth over £400,000, delivering investors a 4,700% return and earning Drake a public knighthood at Deptford in defiance of King Philip II of Spain.</p><p>In the longer term, Drake reshaped European diplomacy and naval warfare. His fierce 1585–86 Caribbean raids, coupled with his bold April 1587 strike on Cadiz—destroying thirty ships and seasoned barrel staves—crippled Philip II’s Armada logistics by a year and forced open war into England’s favour. Alongside John Hawkins’s dark early entry into the transatlantic slave trade (1562–69), Walter Raleigh’s Roanoke ventures, and the 1600 East India Company charter, Drake’s seamanship forged English ocean-going confidence and laid foundations for global empire.</p>',
    },
    q3: {
      stem: 'Write an account of how Elizabeth I’s government responded to the Puritan challenge between 1568 and 1593.',
      model:
        '<p>Conflict with Puritans grew out of dissatisfaction with Elizabeth’s 1559 Religious Settlement and hardened gradually into decisive royal suppression. Early Puritan clergy returning from Protestant Geneva pushed for further reform, resisting ornate surplices during the 1560s Vestments Controversy under Archbishop Matthew Parker and forming local preaching ‘prophesyings’. When moderate Archbishop Edmund Grindal refused Elizabeth’s 1576 order to ban prophesyings, the Queen suspended Grindal from office—demonstrating zero tolerance for clerical defiance of her royal supremacy.</p><p>Following Grindal’s death in 1583, Elizabeth’s firm backing for hardline Archbishop John Whitgift decisively broke Puritan organisation. Whitgift’s Three Articles forced ministers to endorse bishops and the Book of Common Prayer or lose their parishes, driving several hundred out of office. When radical Presbyterian MPs failed in Parliament and the anonymous 1588–89 Marprelate Tracts alienated moderate gentry with abusive satire, Parliament’s 1593 Seditious Sectaries Act crushed stubborn Separatists via imprisonment and execution of leaders like Henry Barrow—neutralising the Puritan political threat by 1603.</p>',
    },
    q4: {
      siteName: '2029 Specified Site: Lord Burghley’s Almshouses (Stamford)',
      stem: '‘The main reason for building Lord Burghley’s Almshouses was genuine Christian concern for the poor.’ How far does a study of Burghley’s Almshouses support this statement?',
      model:
        '<p>Lord Burghley’s Almshouses, founded at Stamford in 1597, provide clear physical and documentary evidence of Protestant Christian compassion at the height of late Elizabethan hardship. During four devastating harvest failures (1594–97) that doubled bread prices across Lincolnshire, William Cecil (Lord Burghley) endowed comfortable stone accommodation for twelve elderly poor men plus one Warden—symbolising Christ and his disciples at the Last Supper—complete with six tall chimneys, private heated rooms, a peaceful courtyard garden, and weekly cash pensions of 2s 4d plus annual clothing. Burghley’s strict statutes barred vagrants yet treated deserving impotent townsmen with far greater dignity than harsh Houses of Correction, echoing the charitable civic model soon codified nationally in the 1601 Poor Law.</p><p>However, authentic piety coexisted closely with dynasty prestige, social order, and family political display. Positioned prominently beside the Great North Road crossing the River Welland in Burghley’s ancestral town of Stamford, the handsome stone hospital required bedsmen to wear blue liveries bearing the Cecil silver badge and pray regularly—publicly proclaiming Cecil loyalty, civic authority, and benevolent stewardship to royal couriers and Midlands gentry alike at the very close of Burghley’s forty-year career.</p><p>Furthermore, by restricting entry strictly to sober, Church-going men of good character while turning away idle wanderers, Burghley’s hospital reinforced Tudor hierarchy and parish discipline just as Parliament drafted the 1597 and 1601 Poor Laws. Therefore, while genuine Protestant charity toward the deserving elderly drove the foundation’s generous comfort, Stamford’s almshouses equally projected enduring Cecil dynasty reputation and Tudor social order.</p>',
    },
  },
];

function buildMockQuestionBookletHtml(mock) {
  const renderRuledLines = (n) => Array(n).fill('<div class="ruled-line"></div>').join('');

  const renderInteriorPage = (pageNum, innerHtml, turnOver) => `
    <div class="page">
      <div class="corner-reg-mark"></div>
      <div class="scanner-margin-zone">
        <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
        <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
        <div class="scanner-text">DO NOT WRITE IN THIS AREA</div>
      </div>
      <div class="exam-frame">${innerHtml}</div>
      <div class="exam-page-footer">
        <div class="exam-page-num">${pageNum}</div>
        <div class="exam-barcode-block">${BARCODE_SVG}</div>
        <div class="exam-footer-right">
          ${turnOver ? '<span class="exam-turn-over">Turn over &#9654;</span>' : '<span class="reg-squares">&#9632; &#9632; &#9632;</span>'}
        </div>
      </div>
    </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)}: Elizabethan England, c1568–1603 (AQA 8145/2B/C) | The History Revision Hub</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; background: #f1f5f9; color: #000000; font-family: Arial, Helvetica, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .page {
      width: 210mm; height: 296.8mm; max-height: 296.8mm;
      background: #ffffff; margin: 0 auto; position: relative; overflow: hidden;
      page-break-after: always; break-after: page;
    }
    .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    .corner-reg-mark { position: absolute; top: 8mm; left: 8mm; width: 5mm; height: 5mm; border-top: 2px solid #000; border-left: 2px solid #000; }
    .scanner-margin-zone {
      position: absolute; top: 22mm; bottom: 22mm; left: 3mm; width: 11mm;
      display: flex; flex-direction: column; justify-content: space-around; align-items: center;
    }
    .scanner-text { writing-mode: vertical-rl; transform: rotate(180deg); font-size: 6.5pt; font-weight: 700; color: #555; letter-spacing: 1px; }
    .exam-frame { position: absolute; top: 14mm; left: 17mm; right: 14mm; bottom: 20mm; display: flex; flex-direction: column; }
    .exam-page-footer {
      position: absolute; bottom: 6mm; left: 17mm; right: 14mm; height: 12mm;
      display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #000; padding-top: 2px;
    }
    .exam-page-num { font-size: 10pt; font-weight: 700; }
    .exam-turn-over { font-size: 9pt; font-weight: 700; }
    .reg-squares { font-size: 9pt; letter-spacing: 3px; }
    .q-banner { background: #000000; color: #ffffff; padding: 4px 10px; font-size: 9.5pt; font-weight: 700; margin-bottom: 6px; display: flex; justify-content: space-between; }
    .q-stem { font-size: 10.5pt; line-height: 1.38; margin-bottom: 6px; }
    .q-marks { text-align: right; font-weight: 700; font-size: 10pt; margin: 2px 0 6px 0; }
    .ruled-wrap { flex: 1; display: flex; flex-direction: column; justify-content: flex-start; }
    .ruled-line { height: 8.5mm; border-bottom: 1px dotted #000000; width: 100%; }
    .interp-box { border: 1.5px solid #000000; padding: 12px 15px; margin-bottom: 14px; background: #fafafa; }
    .interp-head { font-size: 10.5pt; font-weight: 700; border-bottom: 1px solid #000; padding-bottom: 4px; margin-bottom: 6px; }
    .interp-prov { font-size: 9.2pt; font-style: italic; margin-bottom: 8px; color: #111; }
    .interp-body { font-family: Georgia, serif; font-size: 11pt; line-height: 1.55; }
    .total-box { border: 1.5px solid #000; padding: 3px 10px; font-weight: 700; font-size: 9.5pt; align-self: flex-end; margin-top: 6px; }
    @page { size: A4 portrait; margin: 0; }
    @media print { body { background: #fff; } }
  </style>
</head>
<body>
  <!-- PAGE 1: AUTHENTIC PAPER 2B COVER -->
  <div class="page">
    <div style="padding: 14mm 16mm; height: 100%; display: flex; flex-direction: column; justify-content: space-between;">
      <div>
        <div data-department-name="The History Department" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #000; padding-bottom: 6px; margin-bottom: 12px;">
          <div style="font-size: 10.5pt; font-weight: 700;"><span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB</div>
          <div style="font-size: 10pt; font-weight: 700; border: 1.5px solid #000; padding: 2px 8px;">8145/2B/C</div>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 9.5pt;">
          <tr>
            <td style="border: 1.2px solid #000; padding: 6px 8px; width: 50%;"><strong>Surname:</strong></td>
            <td style="border: 1.2px solid #000; padding: 6px 8px; width: 50%;"><strong>Other names:</strong></td>
          </tr>
          <tr>
            <td style="border: 1.2px solid #000; padding: 6px 8px;"><strong>Centre / Class:</strong></td>
            <td style="border: 1.2px solid #000; padding: 6px 8px;"><strong>Date:</strong></td>
          </tr>
        </table>

        <div style="border: 2px solid #000; padding: 12px 16px; margin-bottom: 14px;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
            <span style="font-size: 9.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">GCSE (9–1) History Practice Examination &bull; ${esc(mock.seriesLabel)}</span>
            <span style="font-size: 7.8pt; font-weight: 700; text-transform: uppercase; border: 1.2px solid #000; padding: 1.5px 6px; letter-spacing: 0.4px;">Independent Practice Paper &bull; Not Endorsed by AQA</span>
          </div>
          <h1 style="font-size: 20pt; margin: 6px 0 4px 0;">Paper 2 Section B: British Depth Studies</h1>
          <div style="font-size: 13pt; font-weight: 700; margin-bottom: 6px;">Option BC: Elizabethan England, c1568–1603</div>
          <div style="font-size: 9.5pt; color: #222;">Focus: ${esc(mock.subtitle)}</div>
          <div style="margin-top: 12px; display: flex; justify-content: space-between; border-top: 1.5px solid #000; padding-top: 8px; font-size: 10.5pt; font-weight: 700;">
            <span>Time allowed: 50 minutes</span>
            <span>Total marks: 40 (0 SPaG marks)</span>
          </div>
        </div>

        <div style="border: 1.2px solid #000; padding: 10px 14px; margin-bottom: 12px; font-size: 9.5pt; line-height: 1.48;">
          <div style="font-weight: 700; margin-bottom: 4px; text-transform: uppercase;">Instructions</div>
          <ul style="margin: 0; padding-left: 18px;">
            <li>Use black ink or black ball-point pen.</li>
            <li>Answer <strong>ALL FOUR questions</strong> (Questions 01 to 04).</li>
            <li>Read <strong>Interpretation A</strong> on Page 2 carefully before answering Question 01 (strictly evaluate what it says against your knowledge — zero provenance).</li>
            <li>Write your answers inside the spaces provided in this booklet.</li>
          </ul>
        </div>

        <div style="border: 1.2px solid #000; padding: 10px 14px; font-size: 9.5pt; line-height: 1.48;">
          <div style="font-weight: 700; margin-bottom: 4px; text-transform: uppercase;">Information &amp; Mark Allocation</div>
          <table style="width: 100%; border-collapse: collapse; font-size: 9pt; margin-top: 4px;">
            <tr style="background: #f1f5f9;">
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: left;">Question</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: left;">AQA Paper 2B Skill Focus</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: center;">Marks</th>
              <th style="border: 1px solid #000; padding: 4px 6px; text-align: center;">Score</th>
            </tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>01</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">How convincing is Interpretation A? (Contextual Knowledge ONLY)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">8</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>02</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">Explain what was important about... (Consequences &amp; Significance)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">8</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>03</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">Write an account of... (Analytical Narrative &amp; Change)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">8</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr><td style="border: 1px solid #000; padding: 4px 6px;"><strong>04</strong></td><td style="border: 1px solid #000; padding: 4px 6px;">Historic Environment Essay (${esc(mock.q4.siteName)} • 0 SPaG)</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">16</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
            <tr style="font-weight: 700; background: #f1f5f9;"><td colspan="2" style="border: 1px solid #000; padding: 4px 6px;">TOTAL FOR PAPER 2 SECTION B</td><td style="border: 1px solid #000; padding: 4px 6px; text-align: center;">40</td><td style="border: 1px solid #000; padding: 4px 6px;"></td></tr>
          </table>
        </div>
      </div>

      <div style="text-align: center; border-top: 1px solid #000; padding-top: 8px;">
        ${BARCODE_SVG}
        <div style="font-size: 7.2pt; color: #333; margin-top: 6px;">
          AQA is a registered trademark of AQA Education. The History Revision Hub is an independent educational publisher and is not affiliated with or endorsed by AQA.
        </div>
      </div>
    </div>
  </div>

  <!-- PAGE 2: INTERPRETATION A BOOKLET INSERT -->
  ${renderInteriorPage(
    2,
    `
    <div class="q-banner"><span>INTERPRETATION BOOKLET INSERT</span><span>USE FOR QUESTION 01</span></div>
    <div style="font-size: 9.8pt; margin-bottom: 14px;">Read <strong>Interpretation A</strong> carefully. It gives one historian&rsquo;s view about <strong>${esc(mock.interpTopic)}</strong>.</div>
    <div class="interp-box">
      <div class="interp-head">${esc(mock.interpA.label)} &mdash; Contextual Interpretation</div>
      <div class="interp-prov">${esc(mock.interpA.provenance)}</div>
      <div class="interp-body">&ldquo;${esc(mock.interpA.text)}&rdquo;</div>
    </div>
    <div style="border: 1.4px solid #000; padding: 10px 14px; font-size: 9.2pt; line-height: 1.5; background: #f8f8f8; margin-top: 12px;">
      <strong>Strict AQA Paper 2B Q1 Law:</strong> Do <strong>NOT</strong> write about who wrote Interpretation A, when they wrote it, or author bias/provenance. Question 01 marks <strong>ONLY</strong> how convincing the claims inside the text are when tested against your contextual historical knowledge.
    </div>`,
    true,
  )}

  <!-- PAGES 3–4: Q01 (8m) -->
  ${renderInteriorPage(
    3,
    `
    <div class="q-banner"><span>QUESTION 01</span><span>INTERPRETATION PLAUSIBILITY (ZERO PROVENANCE)</span></div>
    <div class="q-stem"><strong>0 1</strong> &nbsp;&nbsp;${esc(mock.q1.stem)}</div>
    <div class="q-marks">[8 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(24)}</div>`,
    true,
  )}
  ${renderInteriorPage(
    4,
    `
    <div style="font-size: 8.5pt; font-weight: 700; margin-bottom: 4px;">Question 01 continued...</div>
    <div class="ruled-wrap">${renderRuledLines(24)}</div>
    <div class="total-box">End of Question 01 [8 marks]</div>`,
    true,
  )}

  <!-- PAGES 5–6: Q02 (8m) -->
  ${renderInteriorPage(
    5,
    `
    <div class="q-banner"><span>QUESTION 02</span><span>CONSEQUENCES &amp; SIGNIFICANCE</span></div>
    <div class="q-stem"><strong>0 2</strong> &nbsp;&nbsp;${esc(mock.q2.stem)}</div>
    <div class="q-marks">[8 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(24)}</div>`,
    true,
  )}
  ${renderInteriorPage(
    6,
    `
    <div style="font-size: 8.5pt; font-weight: 700; margin-bottom: 4px;">Question 02 continued...</div>
    <div class="ruled-wrap">${renderRuledLines(24)}</div>
    <div class="total-box">End of Question 02 [8 marks]</div>`,
    true,
  )}

  <!-- PAGES 7–8: Q03 (8m) -->
  ${renderInteriorPage(
    7,
    `
    <div class="q-banner"><span>QUESTION 03</span><span>ANALYTICAL NARRATIVE ACCOUNT</span></div>
    <div class="q-stem"><strong>0 3</strong> &nbsp;&nbsp;${esc(mock.q3.stem)}</div>
    <div class="q-marks">[8 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(24)}</div>`,
    true,
  )}
  ${renderInteriorPage(
    8,
    `
    <div style="font-size: 8.5pt; font-weight: 700; margin-bottom: 4px;">Question 03 continued...</div>
    <div class="ruled-wrap">${renderRuledLines(24)}</div>
    <div class="total-box">End of Question 03 [8 marks]</div>`,
    true,
  )}

  <!-- PAGES 9–11: Q04 (16m, 0 SPaG) -->
  ${renderInteriorPage(
    9,
    `
    <div class="q-banner"><span>QUESTION 04</span><span>${esc(mock.q4.siteName.toUpperCase())} (0 SPaG)</span></div>
    <div class="q-stem"><strong>0 4</strong> &nbsp;&nbsp;${esc(mock.q4.stem)} Explain your answer. You should refer to ${esc(mock.q4.siteName)} and your contextual knowledge.</div>
    <div class="q-marks">[16 marks]</div>
    <div class="ruled-wrap">${renderRuledLines(23)}</div>`,
    true,
  )}
  ${renderInteriorPage(
    10,
    `
    <div style="font-size: 8.5pt; font-weight: 700; margin-bottom: 4px;">Question 04 continued...</div>
    <div class="ruled-wrap">${renderRuledLines(26)}</div>`,
    true,
  )}
  ${renderInteriorPage(
    11,
    `
    <div style="font-size: 8.5pt; font-weight: 700; margin-bottom: 4px;">Question 04 continued...</div>
    <div class="ruled-wrap">${renderRuledLines(24)}</div>
    <div class="total-box">End of Question 04 [16 marks]</div>`,
    true,
  )}

  <!-- PAGE 12: END OF PAPER & CHECKLIST -->
  ${renderInteriorPage(
    12,
    `
    <div class="q-banner"><span>END OF QUESTIONS</span><span>TOTAL FOR SECTION B = 40 MARKS (0 SPaG)</span></div>
    <div class="ruled-wrap" style="flex: 0 0 auto; margin-bottom: 14px;">${renderRuledLines(14)}</div>
    <div style="border: 1.5px solid #000; padding: 12px 14px; font-size: 9.5pt; line-height: 1.55; margin-top: auto;">
      <div style="font-weight: 700; text-transform: uppercase; margin-bottom: 6px;">Final 5-Minute Proofreading Checklist</div>
      <div>&#9633; <strong>Q01 (8m):</strong> Did I evaluate ONLY how convincing the claims inside Interpretation A are against contextual knowledge (ZERO provenance)?</div>
      <div>&#9633; <strong>Q02 (8m):</strong> Did I explain BOTH short-term and longer-term importance with named Elizabethan examples?</div>
      <div>&#9633; <strong>Q03 (8m):</strong> Did I write an analytical causal account linking causes, turning points, and changes across stages?</div>
      <div>&#9633; <strong>Q04 (16m • 0 SPaG):</strong> Did I anchor my site essay in the specified site’s physical features/location AND weigh the stated factor against two other historical factors?</div>
    </div>`,
    false,
  )}
</body>
</html>`;
}

function buildMockMarkSchemeHtml(mock) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)} Mark Scheme &amp; Level 4 WAGOLLs — AQA 8145/2B/C</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', Arial, sans-serif; }
    body { margin: 0 auto; padding: 20px; background: #f8fafc; color: #0f172a; max-width: 900px; }
    .banner { background: linear-gradient(135deg, #2d0c18 0%, #6b1d2f 100%); color: #fff; padding: 18px 22px; border-radius: 8px; margin-bottom: 16px; }
    .card { background: #fff; border: 1.5px solid #cbd5e1; border-radius: 7px; padding: 14px 18px; margin-bottom: 14px; break-inside: avoid; }
    .q-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #6b1d2f; padding-bottom: 5px; margin-bottom: 8px; }
    .q-title { font-weight: 800; font-size: 0.95rem; color: #6b1d2f; text-transform: uppercase; }
    .marks { background: #fdf2f4; color: #6b1d2f; border: 1px solid #fbcfe8; padding: 2px 8px; border-radius: 4px; font-size: 0.78rem; font-weight: 800; }
    .stem { font-weight: 700; font-size: 0.92rem; margin-bottom: 8px; }
    .ladder { background: #fffbeb; border-left: 4px solid #b45309; padding: 7px 10px; font-size: 0.8rem; line-height: 1.45; margin-bottom: 8px; }
    .wagoll { background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 13px; border-radius: 5px; font-size: 0.86rem; line-height: 1.56; }
    .wagoll p { margin: 0 0 8px 0; }
    .wagoll p:last-child { margin-bottom: 0; }
    .w-label { font-size: 0.74rem; font-weight: 800; text-transform: uppercase; color: #6b1d2f; margin-bottom: 4px; }
    @page { size: A4 portrait; margin: 12mm; }
    @media print { body { padding: 0; background: #fff; max-width: none; } }
  </style>
</head>
<body>
  <div class="banner" data-department-name="The History Department">
    <div style="font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: #fcd34d; letter-spacing: 0.06em;">
      <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub &bull; Independent Practice Paper (Not Endorsed by AQA)
    </div>
    <h1 style="margin: 4px 0; font-size: 1.35rem;">${esc(mock.seriesLabel)} &mdash; AQA Paper 2B (8145/2B/C)</h1>
    <div style="font-size: 0.86rem; color: #f8fafc;">Elizabethan England, c1568–1603 &bull; 40 Marks Total (0 SPaG) &bull; ${esc(mock.subtitle)}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 01 &bull; How Convincing Is Interpretation A?</span><span class="marks">8 Marks (AO4 &bull; 0 Provenance)</span></div>
    <div class="stem">${esc(mock.q1.stem)}</div>
    <div class="ladder"><strong>Level 2 (3–4m):</strong> Simple one-sided explanation using content OR basic knowledge (no sustained evaluation). <strong>Level 3 (5–6m):</strong> Detailed testing of claims inside Interpretation A against accurate knowledge. <strong>Level 4 (7–8m):</strong> Complex evaluation weighing accurate and exaggerated/omitted points inside Interpretation A with crisp contextual judgement (STRICTLY zero provenance).</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>${mock.q1.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 02 &bull; Explain Importance</span><span class="marks">8 Marks (AO1/AO2)</span></div>
    <div class="stem">${esc(mock.q2.stem)}</div>
    <div class="ladder"><strong>Level 2 (3–4m):</strong> Explains one reason for importance. <strong>Level 3 (5–6m):</strong> Developed explanation of multiple consequences. <strong>Level 4 (7–8m):</strong> Complex explanation evaluating immediate significance and longer-term impact across Elizabeth’s reign.</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>${mock.q2.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 03 &bull; Write an Account</span><span class="marks">8 Marks (AO1/AO2)</span></div>
    <div class="stem">${esc(mock.q3.stem)}</div>
    <div class="ladder"><strong>Level 2 (3–4m):</strong> Chronological narrative capped at max 4/8 without developed causal links. <strong>Level 3 (5–6m):</strong> Developed analytical narrative linking causes and outcomes. <strong>Level 4 (7–8m):</strong> Complex causal account tracing turning points and cumulative change across the period.</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>${mock.q3.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 04 &bull; Historic Environment (${esc(mock.q4.siteName)})</span><span class="marks">16 Marks (0 SPaG)</span></div>
    <div class="stem">${esc(mock.q4.stem)} Explain your answer using your knowledge of the site and the historical context.</div>
    <div class="ladder"><strong>Level 2 (5–8m):</strong> Simple explanation of stated factor or site features. <strong>Level 3 (9–12m):</strong> Developed analysis weighing the stated factor and one or more other factors tied explicitly to the specified site. <strong>Level 4 (13–16m):</strong> Sustained, complex site-anchored judgement linking physical evidence, people, and historical context across multiple factors (0 SPaG).</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (16 / 16 Marks):</div>${mock.q4.model}</div>
  </div>

  <footer style="text-align: center; font-size: 0.72rem; color: #64748b; border-top: 1px solid #cbd5e1; padding-top: 8px;">
    AQA is a registered trademark of AQA Education. The History Revision Hub is an independent educational publisher; not endorsed by AQA.
  </footer>
</body>
</html>`;
}

async function main() {
  console.log('======================================================================');
  console.log('📝 COMPILING 3× 40-MARK AQA PAPER 2B MASTERY EXAM PACK (8145/2B/C)');
  console.log('======================================================================\n');

  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(ROOT_UNIT_DIR, { recursive: true });
  fs.mkdirSync(MOCK_PDF_DIR, { recursive: true });
  fs.mkdirSync(PUB_PDF_DIR, { recursive: true });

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

  const mergedPaths = [];

  try {
    for (const mock of MOCK_PAPERS) {
      const paperHtml = buildMockQuestionBookletHtml(mock);
      const msHtml = buildMockMarkSchemeHtml(mock);

      const pHtmlPub = path.join(PUB_UNIT_DIR, `${mock.paperId}.html`);
      const pHtmlRoot = path.join(ROOT_UNIT_DIR, `${mock.paperId}.html`);
      const mHtmlPub = path.join(PUB_UNIT_DIR, `${mock.msId}.html`);
      const mHtmlRoot = path.join(ROOT_UNIT_DIR, `${mock.msId}.html`);

      fs.writeFileSync(pHtmlPub, paperHtml, 'utf8');
      fs.writeFileSync(pHtmlRoot, paperHtml, 'utf8');
      fs.writeFileSync(mHtmlPub, msHtml, 'utf8');
      fs.writeFileSync(mHtmlRoot, msHtml, 'utf8');

      const paperPdfPath = path.join(MOCK_PDF_DIR, `${mock.paperId}.pdf`);
      const msPdfPath = path.join(MOCK_PDF_DIR, `${mock.msId}.pdf`);

      const page1 = await browser.newPage();
      await page1.goto(pathToFileURL(pHtmlPub).href, { waitUntil: 'networkidle0' });
      await page1.pdf({ path: paperPdfPath, format: 'A4', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
      await page1.close();

      const parsedPaper = await pdfParse(fs.readFileSync(paperPdfPath));
      if (parsedPaper.numpages !== 12) {
        throw new Error(`❌ Mock ${mock.num} paper expected 12 pages, got ${parsedPaper.numpages}!`);
      }

      const page2 = await browser.newPage();
      await page2.goto(pathToFileURL(mHtmlPub).href, { waitUntil: 'networkidle0' });
      await page2.evaluateHandle('document.fonts.ready');
      await page2.pdf({ path: msPdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true });
      await page2.close();

      const parsedMs = await pdfParse(fs.readFileSync(msPdfPath));
      console.log(`✅ Mock ${mock.num}: Paper (${parsedPaper.numpages}/12p) + Mark Scheme (${parsedMs.numpages}p) compiled.`);
      mergedPaths.push(paperPdfPath, msPdfPath);
    }
  } finally {
    await browser.close();
  }

  const mergedDoc = await PDFDocument.create();
  for (const pdfFile of mergedPaths) {
    const src = await PDFDocument.load(fs.readFileSync(pdfFile));
    const copied = await mergedDoc.copyPages(src, src.getPageIndices());
    copied.forEach((pg) => mergedDoc.addPage(pg));
  }
  const fullPackPath = path.join(PUB_PDF_DIR, 'aqa_elizabethan_england_mastery_pack_FULL.pdf');
  fs.writeFileSync(fullPackPath, await mergedDoc.save());

  const parsedFull = await pdfParse(fs.readFileSync(fullPackPath));
  const sizeBytes = fs.statSync(fullPackPath).size;
  if (sizeBytes >= 25 * 1024 * 1024) {
    throw new Error(`❌ Mastery pack exceeds 25 MiB (${sizeBytes} bytes)!`);
  }
  const mb = (sizeBytes / (1024 * 1024)).toFixed(2);
  console.log(`✅ Merged Complete Mastery Exam Pack: ${parsedFull.numpages}p (${mb} MB) -> ${fullPackPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
