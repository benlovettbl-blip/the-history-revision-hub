/**
 * scripts/generate_henry_viii_ministers_mastery_pack.cjs
 *
 * Compiles the 4 Edexcel Paper 2 Booklet B Option B3 (1HI0/B3) 32-Mark Summative Mock Papers,
 * their 4 paired Teacher Mark Schemes & Grade 9 WAGOLLs, and the unified
 * Complete Course Mastery Exam Pack (`henry_viii_ministers_mastery_pack_FULL.pdf`).
 *
 * Strictly calibrated to Paper 2 Booklet B British Depth Tariffs (32 Marks Total, 0 SPaG):
 * - Q1(a) & Q1(b): Describe one feature of... (2 × 2m)
 * - Q2: Explain why... (12 marks + 2 stimulus bullets + own knowledge)
 * - Q3 / Q4: "[Statement]." How far do you agree? (16 marks, choice of two, 0 SPaG)
 *
 * Outputs (100% URL-matched to `data/henry_viii_ministers.json`):
 * - public/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_{1..4}_paper.pdf (12/12 pages verified via pdf-parse)
 * - public/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_{1..4}_markscheme.pdf
 * - public/pdfs/henry_viii_ministers_mastery_pack_FULL.pdf
 * - HTML mirrors in public/units/henry_viii_ministers/ & units/henry_viii_ministers/
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'henry_viii_ministers');
const ROOT_UNIT_DIR = path.join(ROOT, 'units', 'henry_viii_ministers');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'henry_viii_ministers');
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
    <svg width="220" height="28" viewBox="0 0 220 28" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="220" height="28" fill="#ffffff"/>
      <rect x="5" y="0" width="3" height="28" fill="#000000"/>
      <rect x="11" y="0" width="2" height="28" fill="#000000"/>
      <rect x="18" y="0" width="4" height="23" fill="#000000"/>
      <rect x="25" y="0" width="2" height="23" fill="#000000"/>
      <rect x="31" y="0" width="5" height="23" fill="#000000"/>
      <rect x="40" y="0" width="2" height="23" fill="#000000"/>
      <rect x="46" y="0" width="3" height="23" fill="#000000"/>
      <rect x="54" y="0" width="5" height="23" fill="#000000"/>
      <rect x="63" y="0" width="2" height="23" fill="#000000"/>
      <rect x="69" y="0" width="4" height="23" fill="#000000"/>
      <rect x="78" y="0" width="2" height="23" fill="#000000"/>
      <rect x="84" y="0" width="5" height="23" fill="#000000"/>
      <rect x="94" y="0" width="3" height="23" fill="#000000"/>
      <rect x="101" y="0" width="2" height="23" fill="#000000"/>
      <rect x="108" y="0" width="4" height="23" fill="#000000"/>
      <rect x="116" y="0" width="3" height="23" fill="#000000"/>
      <rect x="124" y="0" width="5" height="23" fill="#000000"/>
      <rect x="133" y="0" width="2" height="23" fill="#000000"/>
      <rect x="139" y="0" width="4" height="23" fill="#000000"/>
      <rect x="148" y="0" width="3" height="23" fill="#000000"/>
      <rect x="155" y="0" width="2" height="23" fill="#000000"/>
      <rect x="162" y="0" width="5" height="23" fill="#000000"/>
      <rect x="171" y="0" width="3" height="23" fill="#000000"/>
      <rect x="178" y="0" width="4" height="23" fill="#000000"/>
      <rect x="186" y="0" width="2" height="23" fill="#000000"/>
      <rect x="193" y="0" width="5" height="23" fill="#000000"/>
      <rect x="202" y="0" width="2" height="23" fill="#000000"/>
      <rect x="208" y="0" width="2" height="28" fill="#000000"/>
      <rect x="213" y="0" width="3" height="28" fill="#000000"/>
    </svg>
    <div style="font-family: 'Courier New', monospace; font-size: 7.5pt; font-weight: bold; letter-spacing: 2px;">
      H R H - 1 H I 0 - B 3 - M O C K
    </div>
  </div>`;

const MOCK_PAPERS = [
  {
    num: 1,
    paperId: 'henry_viii_ministers_mock_1_paper',
    msId: 'henry_viii_ministers_mock_1_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 1',
    subtitle: 'English Society in 1509, the Amicable Grant, Cromwell’s Annulment & Monastic Beneficiaries',
    q4a: {
      tag: 'Key Topic 1.1: Tudor England in 1509 — Society',
      stem: 'Describe two features of English society in 1509.',
      f1: 'One feature of English society in 1509 was its strict God-ordained hierarchy known as the Great Chain of Being. Around 2.3 million subjects stood ranked beneath the monarch—led by roughly fifty noble peers and 5,000 landed gentry families above rural yeomen, tenant husbandmen, and landless labourers.',
      f2: 'A second feature was its overwhelmingly rural economy linked to booming overseas wool-cloth exports. Over ninety per cent of people lived in villages farming grain or sheep, while London, Norwich, and Bristol grew wealthy exporting woven woollen cloth to Antwerp.',
    },
    q4b: {
      tag: 'Key Topic 1.2: Reactions to the Amicable Grant (1525)',
      stem: 'Explain why there was strong opposition to the Amicable Grant in 1525.',
      stimulus: ['unparliamentary taxation and unpaid forced loans', 'unemployment in the cloth trade at Lavenham'],
      model:
        'First, the Amicable Grant provoked fierce constitutional and financial resentment because Wolsey demanded up to one-sixth of lay property and one-third of clerical wealth without summoning Parliament, inside a punishing ten-week deadline. Coming on top of £322,000 in Tudor subsidies and £260,000 in forced loans from 1522–23 that the Crown had still not repaid, gentry, merchants, and clergy complained bitterly that unparliamentary taxation violated ancient English liberties and left households stripped of coin.<br><br>Second, the tax triggered acute economic distress and mass unemployment across East Anglia’s woollen cloth industry, culminating at Lavenham in May 1525. Deprived of cash reserves by Wolsey’s demand, Suffolk clothiers could no longer pay weekly wages to rural weavers, spinners, and fullers; when 4,000 unarmed clothworkers gathered at Lavenham, spokesman John Grene told the Duke of Norfolk their captain’s name was ‘Poverty’ and his cousin ‘Necessity’.<br><br>Finally, beyond the prompts, taxpayers across Essex, Kent, and Cambridgeshire saw zero defensive emergency justifying another ruinous French war, while local nobles sympathised with protestors rather than enforcing collection. Although Charles V’s victory at Pavia had tempted Henry VIII to invade France for personal glory, England faced no invasion threat—so when Norfolk and Suffolk pleaded for mercy on the Lavenham weavers’ behalf, Henry cancelled the Grant completely.',
    },
    q4c1: {
      tag: 'Key Topic 2.1: Cromwell’s Handling of the King’s Annulment (1532–33)',
      stem: '‘Thomas Cromwell’s skill in managing Parliament was the main reason why Henry VIII secured his annulment from Catherine of Aragon by May 1533.’ How far do you agree? Explain your answer.',
      stimulus: ['the Act in Restraint of Appeals (March 1533)', 'Anne Boleyn’s pregnancy and Archbishop Thomas Cranmer'],
      model:
        'Thomas Cromwell’s parliamentary strategy—culminating in the March 1533 Act in Restraint of Appeals—supplied the indispensable legal mechanism that broke four years of papal deadlock, yet it only produced an annulment by May 1533 because Anne Boleyn’s pregnancy created an unbreakable deadline and Archbishop Thomas Cranmer delivered the courtroom verdict.<br><br>Unquestionably, Cromwell’s statutory brilliance succeeded where Wolsey, Norfolk, and Sir Thomas More had failed completely since 1529. Recognising Pope Clement VII dared never offend Charles V, Cromwell transferred final jurisdiction from Rome to King-in-Parliament: steering the March 1532 Supplication Against the Ordinaries to force the May 1532 Submission of the Clergy, threatening papal annates, and drafting the landmark March 1533 Act in Restraint of Appeals. By proclaiming from ancient chronicles that ‘this realm of England is an empire’ and outlawing marriage appeals to Rome, Cromwell gave English Church courts unchallengeable legal authority.<br><br>However, parliamentary management alone would never have moved so fast without Anne Boleyn’s pregnancy and Henry VIII’s own inflexible royal will. Having already embraced imperial kingship ideas in the 1530 Collectanea Satis Copiosa, Henry married pregnant Anne secretly on 25 January 1533—creating an urgent nine-month clock so their unborn child (Princess Elizabeth, born September 1533) would be born legitimate.<br><br>Equally vital was the timely death of conservative Archbishop William Warham in August 1532 and Henry’s appointment of reformist Cambridge scholar Thomas Cranmer to Canterbury. Consecrated in March 1533, Cranmer convened the quiet legatine-free court at Dunstable Priory in May 1533, declared non-attending Catherine contumacious, and pronounced the 1509 marriage void on 23 May. Overall, while Anne’s pregnancy set the urgent timetable and Cranmer pronounced sentence, Cromwell’s parliamentary statutes were the main reason because neither Henry nor Cranmer possessed legal power to bypass Rome until Cromwell forged it.',
    },
    q4c2: {
      tag: 'Key Topic 3.3: Impact of the Dissolution of the Monasteries — Winners & Losers',
      stem: '‘The gentry were the main group who benefited from the Dissolution of the Monasteries by 1540.’ How far do you agree? Explain your answer.',
      stimulus: ['purchases of monastic estates by gentry families', 'financial and political gains made by King Henry VIII'],
      model:
        'Between 1536 and 1540, King Henry VIII and the Tudor Crown captured the largest immediate windfall in cash, silver plate, and coastal defences, yet over the medium and long term county gentry buyers emerged as the deepest, most enduring beneficiaries because royal war sales transferred monastic land permanently into gentry hands.<br><br>Strong evidence supports viewing the gentry—alongside ambitious royal lawyers and London merchants—as the ultimate social winners. With monasteries previously holding nearly a quarter of cultivated English land, Crown leases and sales through the Court of Augmentations allowed families such as Sir William Sharington at Lacock Abbey (bought for £783 in 1540) to double county estates, convert vaulted cloisters into country manors, collect former monastic tithes, and cement local dominance as Justices of the Peace. Crucially, owning ex-monastic land gave England’s gentry a permanent financial stake against ever restoring papal Catholicism.<br><br>By contrast, between 1536 and 1540 King Henry VIII himself appeared the supreme beneficiary. Seizing over 800 houses doubled ordinary Crown revenue past £250,000 a year and yielded roughly £1.3 million by 1547. Henry melted abbey bells for cannon, funded stone Channel artillery forts at Deal and Walmer during the 1538–39 invasion scare, crushed monastic resistance to the Royal Supremacy, and gained a permanent lay majority in the House of Lords once ~30 mitred abbots vanished.<br><br>From my own knowledge, leading aristocratic peers also reaped enormous immediate rewards before selling parcels onward: Charles Brandon (Duke of Suffolk), Thomas Howard (Duke of Norfolk), Sir Richard Rich, and John Russell acquired dozens of monastic manors at favourable prices. Yet because Henry rapidly sold off two-thirds of the Crown’s newly seized estates in the 1540s to fund wars against France and Scotland—squandering permanent financial independence—local gentry families kept the land for generations. Overall, Henry won the largest immediate cash prize by 1540, but the gentry secured the lasting landed revolution.',
    },
  },
  {
    num: 2,
    paperId: 'henry_viii_ministers_mock_2_paper',
    msId: 'henry_viii_ministers_mock_2_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 2',
    subtitle: 'Cloth of Gold, Annulment Deadlock, Cromwell’s Government Reforms & Catholic Opposition',
    q4a: {
      tag: 'Key Topic 1.3: Wolsey’s Foreign Policy — Field of the Cloth of Gold (1520)',
      stem: 'Describe two features of the Field of the Cloth of Gold in June 1520.',
      f1: 'One feature of the Field of the Cloth of Gold was lavish Renaissance chivalric display organised by Cardinal Wolsey outside Calais (between Guînes and Ardres). Costing roughly £15,000, temporary palaces of brick and painted canvas, silk tents sewn with gold thread, wine fountains, and eighteen days of jousts and banquets projected Tudor magnificence alongside King Francis I.',
      f2: 'A second feature was its limited diplomatic impact due to rival Habsburg talks. Despite vows of Anglo-French brotherhood—and an impromptu wrestling match where Francis threw Henry—Henry met Emperor Charles V privately at Dover beforehand and Gravelines immediately afterwards, allying with Charles against France by 1521.',
    },
    q4b: {
      tag: 'Key Topic 1.4: Opposition to the Annulment (1527–29)',
      stem: 'Explain why Henry VIII failed to gain a papal annulment of his marriage to Catherine of Aragon by 1529.',
      stimulus: ['Queen Catherine of Aragon’s opposition', 'Emperor Charles V and Pope Clement VII'],
      model:
        'First, Queen Catherine of Aragon mounted unyielding legal, theological, and personal resistance to protect both her honour as lawful wife and eighteen-year-old Princess Mary’s right to the English throne. Refusing Wolsey’s pressure to retire quietly into a nunnery—which would automatically bastardise Mary—Catherine knelt dramatically before Henry at Blackfriars on 21 June 1529, swore before God that her brief teenage union with Prince Arthur had never been consummated, cited Deuteronomy 25:5 against Henry’s Leviticus claim, and lodged a formal appeal directly to Rome.<br><br>Second, international power politics after the May 1527 Sack of Rome left Pope Clement VII completely unable to grant Henry’s wish. Because Imperial troops of Holy Roman Emperor Charles V—Catherine’s loyal nephew—had sacked Rome and held Clement virtual prisoner at Castel Sant’Angelo (reinforced by French defeat and the June 1529 Treaty of Barcelona), terrified Clement sent aged Cardinal Campeggio to London with secret orders to delay and revoked the case to Rome in July 1529.<br><br>Finally, beyond the prompts, technical weaknesses in Henry’s own canon-law case and widespread domestic sympathy for Catherine hampered Wolsey’s campaign. Pope Julius II’s 1503 dispensation had already anticipated potential impediments, canon lawyers hated overturning papal infallibility, Bishop John Fisher defended Catherine openly at Blackfriars, and London women cheered Catherine in the streets.',
    },
    q4c1: {
      tag: 'Key Topic 2.3: Cromwell and Royal Government, 1534–40',
      stem: '‘The creation of specialised financial courts was the most important change in royal government under Thomas Cromwell between 1534 and 1540.’ How far do you agree? Explain your answer.',
      stimulus: ['the Court of Augmentations (1536)', 'reform of the Privy Council and use of Parliament'],
      model:
        'Establishing permanent, audited financial courts such as the 1536 Court of Augmentations modernised Tudor fiscal machinery decisively, yet Cromwell’s elevation of King-in-Parliament statute law and creation of a compact professional Privy Council were ultimately more important because they reshaped England’s constitution and executive government permanently.<br><br>On one hand, Cromwell’s financial courts solved an urgent structural crisis when First Fruits and Tenths (£40,000/yr) and dissolved monastic lands pushed annual Crown income from ~£100,000 past £250,000. Replacing informal one-man household accounting inside the King’s Privy Chamber, Cromwell founded statutory courts of record—above all April 1536’s Court of Augmentations under Sir Richard Rich alongside First Fruits and the 1540 Court of Wards—staffed by salaried treasurers, auditors, and receivers whose institutional routines functioned independently of any single minister.<br><br>On the other hand, transforming the sprawling 50-plus-member Royal Council into a streamlined ~20-man Privy Council revolutionised daily central decision-making. Dominated by working lawyer-administrators rather than honorary peers and equipped by 1540 with its own clerk and formal minute book—paired regionally with the 1536 Laws in Wales Act, Liberties Act, and 1537 Council of the North—this Privy Council proved so effective that after executing Cromwell in July 1540 Henry never needed another Chief Minister.<br><br>Above all, Cromwell’s management and constitutional elevation of Parliament altered the very nature of English sovereignty. Sitting through seven sessions of the Reformation Parliament (1529–36) to pass 137 statutes, Cromwell established that no area of life—not papal authority, royal succession, treason, or Church property—stood beyond statute law enacted by King, Lords, and Commons, while removing ~30 abbots gave lay peers a permanent Lords majority. Overall, while Augmentations managed Tudor wealth, King-in-Parliament and the Privy Council forged the lasting constitutional state.',
    },
    q4c2: {
      tag: 'Key Topic 3.1–3.2: Opposition to the Break with Rome & Enforcement (1533–35)',
      stem: '‘Opposition inside England to the Break with Rome between 1533 and 1535 posed very little threat to Henry VIII.’ How far do you agree? Explain your answer.',
      stimulus: ['Elizabeth Barton (the Nun of Kent)', 'Sir Thomas More, Bishop John Fisher, and Cromwell’s treason laws'],
      model:
        'Measured purely by armed rebellion or episcopal defection between 1533 and 1535, opposition to the Break with Rome never came close to toppling Henry VIII, yet dismissing it as harmless overlooks why Cromwell needed unprecedented oaths, Attainders, and spoken-word treason executions to stop moral giants like Barton, Fisher, and More igniting wider popular sympathy for Catherine of Aragon.<br><br>Strong evidence suggests early opposition stayed fragmented, non-violent, and tightly contained. Out of twenty-six English bishops, twenty-five swore the 1534 Oath (leaving elderly John Fisher completely isolated); Queen Catherine herself conscientiously refused Ambassador Chapuys’s hints to endorse armed revolt lest civil war cost Princess Mary’s life; and inside 9,000 village churches familiar Latin Mass, seven sacraments, and candles continued unchanged in 1534–35, muting everyday lay anger until monasteries closed in 1536.<br><br>Nevertheless, popular visionary Elizabeth Barton (‘the Nun of Kent’) posed a genuine domestic danger in 1533–34 precisely because she bridged humble villagers and senior Catholics. Speaking in vivid plain English rather than scholarly Latin, Barton prophesied Henry would lose his crown within a month if he wed Anne Boleyn, attracting friars, Carthusians, and Bishop Fisher—forcing Cromwell to stage her public St Paul’s Cross humiliation, burn every copy of her printed book, and hang her via Attainder in April 1534.<br><br>Similarly, principled resistance from internationally revered scholar Sir Thomas More, Bishop Fisher, and London’s austere Charterhouse Carthusians threatened the moral legitimacy of Royal Supremacy across Christendom. Only by steering the compulsory 1534 Oath of Succession and November 1534 Treason Act—making malicious spoken words capital high treason—and executing eighteen Carthusians, Fisher (June 1535), and silent More via Richard Rich’s testimony (July 1535) did Henry cow hesitant nobles and clergy into silence. Overall, opposition failed to threaten Henry’s throne militarily in 1533–35 primarily because Cromwell crushed its leaders with swift statutory terror before they could unite.',
    },
  },
  {
    num: 3,
    paperId: 'henry_viii_ministers_mock_3_paper',
    msId: 'henry_viii_ministers_mock_3_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 3',
    subtitle: 'Wolsey’s Justice Reforms, Causes of the 1536 Uprising, Wolsey’s Fall & Evangelical Change',
    q4a: {
      tag: 'Key Topic 1.2: Wolsey’s Domestic Policies — Justice',
      stem: 'Describe two features of Cardinal Wolsey’s reforms to the justice system.',
      f1: 'One feature was expanding the Court of Star Chamber at Westminster to deliver cheap, impartial equity justice against corrupt nobles and gentry. Under Lord Chancellor Wolsey, Star Chamber’s caseload rose tenfold from roughly 12 cases a year under Henry VII to 120 a year, punishing peers who bribed juries or intimidated neighbours.',
      f2: 'A second feature was championing poorer subjects through the Court of Requests (nicknamed the ‘Poor Men’s Court’), where widows and tenant farmers too poor to afford common-law fees could submit English petitions directly—though immense popularity eventually created severe case backlogs.',
    },
    q4b: {
      tag: 'Key Topic 3.4: Reasons for the Pilgrimage of Grace (Autumn 1536)',
      stem: 'Explain why the Pilgrimage of Grace broke out in Lincolnshire and northern England in autumn 1536.',
      stimulus: ['the dissolution of the lesser monasteries (1536)', 'taxation, enclosures, and hatred of Thomas Cromwell'],
      model:
        'First, closing ~300 lesser monasteries worth under £200 a year—combined with evangelical parish changes and wild rumours—struck at the spiritual and charitable heart of northern communities. Across sparsely populated northern dales, religious houses provided indispensable traveller lodging, hospital care, poor alms, and purgatory prayers; when royal commissioners arrived alongside July 1536’s Ten Articles (cutting saint’s days), panic erupted at Louth on 1 October 1536 that parish silver chalices would be seized and christenings, weddings, and burials taxed.<br><br>Second, painful economic grievances after wet 1535–36 harvests united northern yeomen and tenant farmers in anger. Peasant families resented landlords fencing off common pasture with sheep enclosures and demanding steep upfront entry fines called gressums on farm leases, right as commissioners arrived simultaneously to collect Cromwell’s rare peacetime 1534 Parliamentary subsidy tax.<br><br>Finally, aristocratic and dynastic hostility toward ‘low-born heretic’ Thomas Cromwell brought vital gentry and noble leadership into the rising. Conservative northern lords such as Lord Darcy of Templehurst resented losing ancient feudal liberties under Cromwell’s 1536 centralising statutes, mourned Queen Catherine’s treatment and June 1536’s bastardisation of Lady Mary, and believed marching under the Five Wounds of Christ would persuade Henry to dismiss ‘evil councillors’ Cromwell, Cranmer, and Rich.',
    },
    q4c1: {
      tag: 'Key Topic 1.4: Reasons for Cardinal Wolsey’s Fall from Power (1529)',
      stem: '‘The failure of the Blackfriars legatine court in July 1529 was the main reason for Cardinal Wolsey’s fall from power.’ How far do you agree? Explain your answer.',
      stimulus: ['failure of the divorce proceedings in London (1529)', 'the influence of the Boleyns and noble enemies'],
      model:
        'The collapse of the Blackfriars legatine court on 30 July 1529 was the decisive trigger that cost Cardinal Wolsey Henry VIII’s royal protection, yet it only produced swift ruin because fifteen years of domestic grievances and the Boleyn–Norfolk court faction stood ready to destroy him the moment royal favour cracked.<br><br>Compelling evidence proves Blackfriars was the non-negotiable breaking point. Throughout his fifteen-year ministry as ‘alter rex’, Wolsey survived every setback purely because he delivered whatever Henry wanted; by 1527–29 Henry wanted one thing above all—annulment from Catherine of Aragon to marry Anne Boleyn and father a male heir. Once Catherine appealed to Rome, Campeggio adjourned Blackfriars for summer recess on 30 July, and Habsburg-dominated Pope Clement VII recalled the case permanently to Rome, Papal Legate Wolsey became a political liability.<br><br>Closely linked to Blackfriars, Wolsey’s foreign policy lay in complete ruins by August 1529. Having gambled on a French alliance after Pavia (1525) and the Sack of Rome (1527) to free Clement VII from Charles V, Wolsey was humiliated when Francis I and Charles V signed the Peace of Cambrai behind England’s back in August 1529, leaving England isolated with zero diplomatic leverage over Rome.<br><br>Nevertheless, failure abroad need not have meant Praemunire and treason arrest without the relentless court campaign of Anne Boleyn and Wolsey’s aristocratic enemies. Blaming Wolsey personally for stalling her crown, Anne joined her father Wiltshire and uncles/allies the Dukes of Norfolk and Suffolk during the autumn 1529 Grafton progress to block Wolsey seeing Henry and whisper that the Cardinal favoured the Pope—while gentry and peers gladly avenged Star Chamber humiliations, 1517 enclosure prosecutions, and the 1525 Amicable Grant. Overall, noble hatred and Boleyn intrigue sharpened the axe, yet Blackfriars was the main reason because while Henry trusted Wolsey to deliver his will, no faction could touch him.',
    },
    q4c2: {
      tag: 'Key Topic 3.2: Impact of the Reformation on the English Church (1534–40)',
      stem: '‘Between 1536 and 1540, Thomas Cranmer and Thomas Cromwell succeeded in making the Church of England genuinely Protestant.’ How far do you agree? Explain your answer.',
      stimulus: ['the Royal Injunctions (1536 and 1538) and the Great Bible (1539)', 'Henry VIII’s religious beliefs and the Act of Six Articles (1539)'],
      model:
        'Between 1536 and 1539 Archbishop Thomas Cranmer and Vicegerent Thomas Cromwell achieved landmark evangelical breakthroughs—above all chaining an English Great Bible inside every parish church and stripping medieval shrines—yet they failed to make the Church of England genuinely Protestant by 1540 because King Henry VIII enforced core Catholic Mass and celibacy through the 1539 Act of Six Articles.<br><br>On one hand, Cranmer and Cromwell transformed everyday visual piety and access to Scripture dramatically across 9,000 parishes. Doctrinally, July 1536’s Act of Ten Articles explicitly defended only three sacraments as necessary for salvation (Baptism, Eucharist, Penance), questioned purgatory’s certainty, and cut dozens of saint’s days. Practically, Cromwell’s 1536 and 1538 Royal Injunctions attacked relics and pilgrimages as ‘superstition’, snuffed out candles before saints’ statues, carted away St Thomas Becket’s jewelled Canterbury shrine, Dissolved 800 monasteries, and placed the authorised April 1539 English Great Bible (built quietly on Tyndale’s prose) on every parish lectern.<br><br>On the other hand, Henry VIII himself never abandoned orthodox Catholic sacramental theology—proudly keeping his 1521 anti-Lutheran title Defender of the Faith. Already in 1537’s Bishops’ Book, Henry restored the four missing Catholic sacraments, and in November 1538 he personally presided in white satin over the heresy trial and burning of Protestant teacher John Lambert for denying transubstantiation.<br><br>Decisively, June 1539’s conservative Act of Six Articles (‘the whip with six strings’) slammed the brakes on doctrinal Protestantism. Backed by Henry, Norfolk, and Gardiner, it reaffirmed transubstantiation on pain of mandatory burning alongside communion in one kind, private Masses, auricular confession, and clerical celibacy—forcing evangelical bishops Latimer and Shaxton to resign and married Cranmer to send his German wife secretly abroad! Overall, by July 1540 England’s Church stood as a unique hybrid—stripped of monasteries, shrines, and Pope while reading an English Bible, yet strictly Catholic in Latin Mass and sacrament.',
    },
  },
  {
    num: 4,
    paperId: 'henry_viii_ministers_mock_4_paper',
    msId: 'henry_viii_ministers_mock_4_markscheme',
    seriesLabel: 'Hub Predicted Radar Mock Paper 4',
    subtitle: 'High-Yield Specification Targets: 1535 Visitations, Break with Rome, 1536 Defeat & 1540 Fall',
    q4a: {
      tag: 'Key Topic 3.3: Cromwell’s Monastic Commissions of 1535',
      stem: 'Describe two features of Thomas Cromwell’s monastic visitation commissions in 1535.',
      f1: 'One feature was the rapid whirlwind inspection carried out in autumn 1535 under Vicegerent Cromwell’s authority by aggressive royal lawyers Dr Richard Layton and Dr Thomas Legh, who galloped round dozens of monasteries in weeks asking leading questions to uncover scandal.',
      f2: 'A second feature was compiling the biased dossier known as the Compendium Compertorum (‘Summary of Findings’), which alleged widespread sexual immorality, broken vows, and ‘superstitious’ fake relics (such as vials of the Virgin’s milk) to persuade MPs to pass the March 1536 Dissolution Act.',
    },
    q4b: {
      tag: 'Key Topic 3.1: Reasons for Henry’s Campaign Against the Pope & Break with Rome (1529–34)',
      stem: 'Explain why Henry VIII’s campaign against the Pope and the Catholic Church escalated into a permanent Break with Rome between 1529 and 1534.',
      stimulus: ['the need for an annulment and legitimate male heir', 'imperial kingship ideas and Church wealth'],
      model:
        'First, the dynastic urgency of securing an annulment and legitimate male heir—sharpened when Anne Boleyn became pregnant in late 1532—turned diplomatic pressure into irreversible statutory severance. Initially between 1529 and early 1532 (such as capping probate fees and passing the conditional Restraint of Annates), Henry hoped financial blackmail might bully Habsburg-trapped Pope Clement VII into yielding; once Anne married Henry secretly in January 1533 while carrying a child, waiting on Rome became impossible, forcing March 1533’s Appeals Act and 1534’s Succession and Supremacy Acts.<br><br>Second, new intellectual arguments for imperial kingship and tempting clerical wealth convinced Henry that governing the English Church belonged rightfully—and profitably—to the Crown. Presented with Cranmer and Foxe’s 1530 Collectanea Satis Copiosa, Henry embraced the claim that English kings answered to God alone as emperors inside their realm, while fining the clergy £118,840 in 1531 and redirecting £40,000 a year in First Fruits and Tenths (1534) enriched a cash-hungry monarchy.<br><br>Finally, beyond the prompts, Thomas Cromwell’s parliamentary skill harnessed existing lay anticlericalism in the House of Commons to turn royal grievances into binding statute law. London lawyers and MPs—long resentful of high burial fees, pluralism, and clerical court abuses remembered from Richard Hunne’s 1514 prison death—eagerly backed the 1532 Supplication Against the Ordinaries and 1534 Supremacy statutes.',
    },
    q4c1: {
      tag: 'Key Topic 3.4: Failure of the Pilgrimage of Grace (1536–37)',
      stem: '‘Robert Aske’s trust in King Henry VIII’s promises was the main reason why the Pilgrimage of Grace failed in 1536–37.’ How far do you agree? Explain your answer.',
      stimulus: ['Robert Aske’s leadership and the Doncaster truce (December 1536)', 'the role of the Duke of Norfolk and Bigod’s rising (January 1537)'],
      model:
        'Chief Captain Robert Aske’s sincere conservative faith in his anointed King’s honour fatally surrendered the Pilgrims’ overwhelming four-to-one military advantage in December 1536, yet that mistake only proved lethal alongside the Duke of Norfolk’s ruthless duplicity, Sir Francis Bigod’s January 1537 rising, and southern England’s loyalty to the Crown.<br><br>Unquestionably, Aske’s political naivety threw away a position of near-certain military victory. By late October 1536 Aske commanded 30,000–40,000 disciplined northern men holding York and Pontefract Castle against barely 8,000 royal levies at Doncaster Bridge. Because Aske’s Pilgrim Oath swore loyalty to Henry’s person and blamed only ‘evil councillors’ like Cromwell, he refused to march south when London lay exposed, accepted Norfolk’s 6 December Doncaster verbal pledges (pardon, York Parliament, abbey pause), tore off his Five Wounds badge to disband the host, and let Henry flatter him at Whitehall over Christmas.<br><br>Equally essential, however, was the Duke of Norfolk’s ice-cold stalling diplomacy followed by Sir Francis Bigod’s premature January 1537 rising. Acting on Henry’s secret orders to promise anything necessary until winter dispersed the rebels, Norfolk outmanoeuvred Aske without losing a soldier—and when suspicious knight Sir Francis Bigod raised 1,000 men against Hull and Scarborough in January 1537, Bigod handed Henry the exact legal pretext needed to tear up the Doncaster pardon.<br><br>Furthermore, from my own knowledge, strategic fragmentation between Lincolnshire and Yorkshire and total lack of southern noble support doomed northern resistance once disarmed. Lincolnshire’s 10,000 rebels collapsed by 18 October before Yorkshire marched, while loyal southern peers gave Henry reinforcements so Norfolk could return under martial law in spring 1537 to hang ~178 rebels including Darcy and Aske. Overall, Norfolk’s trap and Bigod’s rising delivered the final blow, yet Aske’s trust in Henry was the main reason because once 30,000 armed Pilgrims walked home in December, the rebellion’s sole lever of power vanished forever.',
    },
    q4c2: {
      tag: 'Key Topic 2.4: Fall of Thomas Cromwell (1540)',
      stem: '‘The Duke of Norfolk and conservative court faction were more important than the Cleves marriage in causing Thomas Cromwell’s fall in 1540.’ How far do you agree? Explain your answer.',
      stimulus: ['the Duke of Norfolk, Bishop Gardiner, and heresy charges', 'Henry VIII’s reaction to Anne of Cleves (1540)'],
      model:
        'The Duke of Norfolk, Bishop Stephen Gardiner, and conservative religious rivals engineered the lethal heresy trap and June 1540 arrest that sent Thomas Cromwell to the block, yet the humiliating collapse of the Anne of Cleves marriage was ultimately more important because Norfolk’s faction had failed to touch Cromwell until Rochester shattered Henry VIII’s trust in his Chief Minister.<br><br>Powerful evidence highlights the ruthless skill of Norfolk and court conservatives in spring–summer 1540. Having already pushed through the Catholic June 1539 Act of Six Articles, Norfolk and Gardiner hated ‘low-born’ evangelical Vicegerent Cromwell. Replaying his exact 1529 Anne Boleyn tactic, Norfolk and Gardiner hosted conservative court suppers at Winchester Palace to turn Henry against Cromwell, fed the orthodox King dossiers accusing Cromwell of shielding Sacramentarian heretics in English Calais, tore the St George medal from Cromwell’s neck on 10 June, and used an Act of Attainder to deny him a trial.<br><br>Crucially, however, conservative plotting had got nowhere while Cromwell still solved Henry’s problems—proven when Henry created Cromwell Earl of Essex as late as April 1540! What stripped away Cromwell’s royal shield was the personal and diplomatic fiasco of Anne of Cleves.<br><br>Having promoted the October 1539 Cleves alliance via Holbein’s portrait after the 1538 Truce of Nice, Cromwell bore direct blame when disguised Henry humiliated himself before startled Anne at Rochester on 1 January 1540 (‘I like her not!’). Forced into an unconsummated wedding on 6 January—only for Charles V and Francis I to quarrel again by spring, making the hated German alliance diplomatically useless—furious Henry wanted out of the Cleves union and suspected Cromwell of dragging his feet. Tellingly, Henry kept Cromwell alive in the Tower solely to write Cleves annulment testimony (9 July) and regretted killing his ‘most faithful servant’ within months! Overall, Norfolk supplied the fatal heresy dagger, but the Cleves marriage unlocked the door by destroying Henry’s confidence in Cromwell first.',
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
      <div class="pearson-frame">${innerHtml}</div>
      <div class="pearson-page-footer">
        <div class="pearson-page-num">${pageNum}</div>
        <div class="pearson-barcode-block">${BARCODE_SVG}</div>
        <div class="pearson-footer-right">
          ${turnOver ? '<span class="pearson-turn-over">Turn over &#9654;</span>' : '<span class="reg-squares">&#9632; &#9632; &#9632;</span>'}
        </div>
      </div>
    </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(mock.seriesLabel)}: Henry VIII and his Ministers, 1509–40 | The History Revision Hub</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0; padding: 0; background: #f1f5f9; color: #000000;
      font-family: Arial, Helvetica, sans-serif;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    @page { size: A4 portrait; margin: 0; }
    .page {
      width: 210mm; height: 296.4mm; max-height: 296.4mm;
      background: #ffffff; margin: 12mm auto; padding: 12mm 14mm 14mm 14mm;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15); position: relative;
      page-break-after: always; break-after: page;
      display: flex; flex-direction: column; overflow: hidden;
    }
    .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    @media print {
      body { background: #ffffff !important; margin: 0 !important; padding: 0 !important; }
      .page {
        margin: 0 !important; padding: 12mm 14mm 14mm 14mm !important; box-shadow: none !important;
        width: 210mm !important; height: 296.4mm !important; max-height: 296.4mm !important;
      }
      .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    }
    .corner-reg-mark { position: absolute; top: 7mm; left: 12mm; width: 26px; height: 4.5px; background: #000000; }
    .pearson-frame {
      border: 1.2px solid #52525b; border-radius: 8px; padding: 16px 20px; margin-right: 12mm;
      flex: 1; display: flex; flex-direction: column; position: relative; background: #ffffff; overflow: hidden;
    }
    .scanner-margin-zone {
      position: absolute; right: 3mm; top: 12mm; bottom: 16mm; width: 10mm;
      display: flex; flex-direction: column; justify-content: space-around; align-items: center;
      border-left: 1px dotted #a1a1aa; padding-left: 2px; pointer-events: none;
    }
    .scanner-text {
      writing-mode: vertical-rl; transform: rotate(180deg); font-size: 8pt; font-weight: 700;
      color: #71717a; letter-spacing: 1.5px; white-space: nowrap; user-select: none;
    }
    .pearson-page-footer {
      height: 17mm; margin-top: 3.5mm; margin-right: 12mm;
      display: flex; align-items: center; justify-content: space-between; position: relative;
    }
    .pearson-page-num { font-size: 11pt; font-weight: 800; width: 40px; }
    .pearson-barcode-block { flex: 1; display: flex; justify-content: center; }
    .pearson-footer-right { width: 100px; text-align: right; }
    .pearson-turn-over { font-size: 8.5pt; font-weight: 800; font-style: italic; }
    .reg-squares { font-size: 10pt; letter-spacing: 2px; }
    .ruled-line { height: 7.4mm; border-bottom: 1px solid #71717a; }
  </style>
</head>
<body>
  <!-- Page 1: Cover -->
  <div class="page cover-page" style="justify-content: space-between; padding: 10mm 15mm 12mm 15mm;">
    <div>
      <div style="font-size: 8pt; font-weight: 700; text-align: center; margin-bottom: 4px; color: #27272a;" data-department-name="The History Department">
        <span class="school-brand-target">The History Department</span> &bull; Please check the examination details below before entering your candidate information
      </div>
      <div style="border: 2px solid #000; border-radius: 10px; padding: 10px 14px; margin-bottom: 12px; background: #fff;">
        <div style="display: flex; gap: 12px; margin-bottom: 8px;">
          <div style="flex: 1;">
            <div style="font-size: 8pt; margin-bottom: 2px; font-weight: 600;">Candidate surname</div>
            <div style="border: 1.5px solid #000; border-radius: 4px; height: 28px;"></div>
          </div>
          <div style="flex: 1.2;">
            <div style="font-size: 8pt; margin-bottom: 2px; font-weight: 600;">Other names</div>
            <div style="border: 1.5px solid #000; border-radius: 4px; height: 28px;"></div>
          </div>
        </div>
        <div style="display: flex; gap: 12px;">
          <div>
            <div style="font-size: 8pt; margin-bottom: 2px; font-weight: 600;">Centre Number</div>
            <div style="display: flex; gap: 3px;">
              ${Array(5).fill('<div style="border: 1.5px solid #000; border-radius: 3px; width: 24px; height: 28px;"></div>').join('')}
            </div>
          </div>
          <div>
            <div style="font-size: 8pt; margin-bottom: 2px; font-weight: 600;">Candidate Number</div>
            <div style="display: flex; gap: 3px;">
              ${Array(4).fill('<div style="border: 1.5px solid #000; border-radius: 3px; width: 24px; height: 28px;"></div>').join('')}
            </div>
          </div>
        </div>
      </div>

      <div style="font-size: 18pt; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 8px;">The History Revision Hub &bull; GCSE (9–1) Practice</div>

      <div style="border: 2px solid #000; border-radius: 10px; padding: 12px 14px; margin-bottom: 10px; background: #fff;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
          <div>
            <div style="font-size: 13.5pt; font-weight: 800; margin-bottom: 2px;">${esc(mock.seriesLabel)}</div>
            <div style="font-size: 8.5pt; color: #18181b;">
              Recommended British Depth Time: <strong>55 minutes</strong> (1 hour 50 minutes total for Paper 2 Booklets P &amp; B)
            </div>
          </div>
          <div style="border: 1.5px solid #000; border-radius: 6px; padding: 4px 10px; text-align: right; background: #f4f4f5;">
            <div style="font-size: 7pt; font-weight: 700; text-transform: uppercase;">Paper reference</div>
            <div style="font-size: 14pt; font-weight: 900; letter-spacing: 0.5px;">1HI0/B3</div>
          </div>
        </div>
        <div style="border-top: 1.5px solid #000; padding-top: 8px;">
          <div style="font-size: 18pt; font-weight: 900; margin: 0; line-height: 1.1;">History</div>
          <div style="font-size: 10.5pt; font-weight: 800; margin-top: 2px;">
            BOOKLET B3: Henry VIII and his Ministers, 1509–40 (${esc(mock.subtitle)})
          </div>
        </div>
      </div>

      <div style="display: flex; gap: 10px; margin-bottom: 12px;">
        <div style="flex: 1; border: 1.5px solid #000; border-radius: 8px; padding: 8px 12px; font-size: 8.5pt;">
          <strong>You must have:</strong><br>
          The corresponding Period Study booklet P (if sitting full Paper 2)
        </div>
        <div style="width: 90px; border: 1.5px solid #000; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 8.5pt; font-weight: 700; text-align: center; padding: 4px;">
          Total Marks<br>32
        </div>
      </div>

      <div style="font-size: 8.5pt; line-height: 1.45; color: #18181b;">
        <div style="margin-bottom: 6px;">
          <strong>Instructions</strong>
          <ul style="margin: 2px 0 0 0; padding-left: 18px;">
            <li>Use <strong>black</strong> ink or ball-point pen.</li>
            <li><strong>Fill in the boxes</strong> at the top of this page with your name, centre number and candidate number.</li>
            <li>There are two booklets in Paper 2. <strong>This is booklet B3.</strong></li>
            <li>Answer <strong>Questions 1(a), 1(b) and 2</strong>, and <strong>EITHER</strong> Question <strong>3 OR Question 4</strong>.</li>
            <li>Answer the questions in the spaces provided &mdash; <em>there may be more space than you need.</em></li>
          </ul>
        </div>
        <div style="margin-bottom: 6px;">
          <strong>Information</strong>
          <ul style="margin: 2px 0 0 0; padding-left: 18px;">
            <li>The total mark for this booklet is <strong>32</strong> (1(a) = 2m, 1(b) = 2m, Q2 = 12m, Q3/4 = 16m; zero SPaG marks).</li>
            <li>The marks for <strong>each</strong> question are shown in brackets &mdash; <em>use this as a guide as to how much time to spend on each question.</em></li>
          </ul>
        </div>
        <div>
          <strong>Advice</strong>
          <ul style="margin: 2px 0 0 0; padding-left: 18px;">
            <li>Read each question carefully before you start to answer it.</li>
            <li>Check your answers if you have time at the end.</li>
          </ul>
        </div>
      </div>
    </div>

    <div style="display: flex; justify-content: space-between; align-items: flex-end; padding-top: 8px;">
      <div style="font-size: 7.5pt; color: #52525b; line-height: 1.3;">
        The History Revision Hub &bull; Independent Practice Paper<br>Not endorsed by Pearson Education Ltd
      </div>
      <div>${BARCODE_SVG}</div>
      <div style="display: flex; align-items: center; gap: 14px;">
        <span style="font-size: 9pt; font-weight: 800; font-style: italic;">Turn over &#9654;</span>
      </div>
    </div>
  </div>

  <!-- Page 2: Question 1(a)/(b) Two Features (4 marks) -->
  ${renderInteriorPage(
    2,
    `
    <div style="text-align: center; margin-bottom: 12px;">
      <div style="font-size: 12pt; font-weight: 800; margin-bottom: 3px;">Henry VIII and his Ministers, 1509–40</div>
      <div style="font-size: 9.5pt; font-weight: 700;">Answer Questions 1(a), 1(b) and 2. Then answer EITHER Question 3 OR Question 4.</div>
    </div>
    <div>
      <div style="display: flex; align-items: flex-start; justify-content: space-between; font-weight: 700; font-size: 10pt; margin-bottom: 12px;">
        <div><span style="font-weight: 900; margin-right: 8px;">4</span> (a) ${esc(mock.q4a.stem)}</div>
        <div style="font-weight: 700; color: #3f3f46; margin-left: 8px;">(4)</div>
      </div>
      <div style="font-weight: 700; font-size: 9.5pt; margin-bottom: 4px;">Feature 1</div>
      ${renderRuledLines(8)}
      <div style="font-weight: 700; font-size: 9.5pt; margin: 14px 0 4px 0;">Feature 2</div>
      ${renderRuledLines(8)}
      <div style="text-align: right; font-weight: 700; font-size: 9.5pt; margin-top: 14px;">
        (Total for Question 1 = 4 marks)
      </div>
    </div>`,
    false,
  )}

  <!-- Page 3: Question 2 Explain Why (12 marks) -->
  ${renderInteriorPage(
    3,
    `
    <div>
      <div style="display: flex; align-items: flex-start; justify-content: space-between; font-weight: 700; font-size: 10pt; margin-bottom: 8px;">
        <div><span style="visibility: hidden; margin-right: 8px;">4</span> (b) ${esc(mock.q4b.stem)}</div>
        <div style="font-weight: 700; color: #3f3f46; margin-left: 8px;">(12)</div>
      </div>
      <div style="border: 1.2px solid #52525b; border-radius: 6px; padding: 9px 14px; background: #fafafa; font-size: 9pt; line-height: 1.4; margin-bottom: 10px;">
        <div style="font-style: italic; margin-bottom: 4px;">You <strong>may</strong> use the following in your answer:</div>
        <ul style="margin: 0; padding-left: 18px;">
          ${mock.q4b.stimulus.map((s) => `<li>${esc(s)}</li>`).join('')}
        </ul>
        <div style="font-style: italic; margin-top: 4px;">You <strong>must</strong> also use information of your own.</div>
      </div>
      ${renderRuledLines(19)}
    </div>`,
    true,
  )}

  <!-- Page 4: Question 2 continued -->
  ${renderInteriorPage(
    4,
    `
    <div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">
      (Question 2 continued)
    </div>
    ${renderRuledLines(25)}`,
    false,
  )}

  <!-- Page 5: Question 2 conclusion -->
  ${renderInteriorPage(
    5,
    `
    <div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">
      (Question 2 continued)
    </div>
    ${renderRuledLines(23)}
    <div style="text-align: right; font-weight: 700; font-size: 9.5pt; margin-top: 10px;">
      (Total for Question 2 = 12 marks)
    </div>`,
    true,
  )}

  <!-- Page 6: Question Question 3 OR Question 4 Stem Choice Page -->
  ${renderInteriorPage(
    6,
    `
    <div>
      <div style="font-weight: 800; font-size: 10.5pt; text-align: center; border-bottom: 1.5px solid #000; padding-bottom: 8px; margin-bottom: 14px;">
        Answer EITHER (c)(i) OR (c)(ii)
      </div>

      <div style="font-weight: 800; font-size: 9.5pt; margin-bottom: 6px;">EITHER</div>
      <div style="display: flex; align-items: flex-start; justify-content: space-between; font-weight: 700; font-size: 9.8pt; margin-bottom: 8px;">
        <div>(c)(i) ${esc(mock.q4c1.stem)}</div>
        <div style="font-weight: 700; color: #3f3f46; margin-left: 8px; white-space: nowrap;">(16)</div>
      </div>
      <div style="border: 1.2px solid #52525b; border-radius: 6px; padding: 9px 14px; background: #fafafa; font-size: 9pt; line-height: 1.4; margin-bottom: 18px;">
        <div style="font-style: italic; margin-bottom: 4px;">You <strong>may</strong> use the following in your answer:</div>
        <ul style="margin: 0; padding-left: 18px;">
          ${mock.q4c1.stimulus.map((s) => `<li>${esc(s)}</li>`).join('')}
        </ul>
        <div style="font-style: italic; margin-top: 4px;">You <strong>must</strong> also use information of your own.</div>
      </div>

      <div style="font-weight: 800; font-size: 9.5pt; margin-bottom: 6px;">OR</div>
      <div style="display: flex; align-items: flex-start; justify-content: space-between; font-weight: 700; font-size: 9.8pt; margin-bottom: 8px;">
        <div>(c)(ii) ${esc(mock.q4c2.stem)}</div>
        <div style="font-weight: 700; color: #3f3f46; margin-left: 8px; white-space: nowrap;">(16)</div>
      </div>
      <div style="border: 1.2px solid #52525b; border-radius: 6px; padding: 9px 14px; background: #fafafa; font-size: 9pt; line-height: 1.4; margin-bottom: 18px;">
        <div style="font-style: italic; margin-bottom: 4px;">You <strong>may</strong> use the following in your answer:</div>
        <ul style="margin: 0; padding-left: 18px;">
          ${mock.q4c2.stimulus.map((s) => `<li>${esc(s)}</li>`).join('')}
        </ul>
        <div style="font-style: italic; margin-top: 4px;">You <strong>must</strong> also use information of your own.</div>
      </div>

      <div style="border-top: 1px dashed #71717a; padding-top: 12px; font-size: 8.8pt; color: #27272a; font-style: italic;">
        Indicate which question you are answering on page 7 and write your answer across pages 7–11.
      </div>
    </div>`,
    false,
  )}

  <!-- Page 7: Question 3 / 4 Choice Box + Writing Start -->
  ${renderInteriorPage(
    7,
    `
    <div>
      <div style="font-size: 8.8pt; color: #18181b; margin-bottom: 8px; line-height: 1.35;">
        Indicate which question you are answering by marking a cross in the box &#9744;. If you change your mind, put a line through the box &#9745; and then indicate your new question with a cross &#9744;.
      </div>
      <div style="display: flex; gap: 28px; align-items: center; margin-bottom: 12px; font-size: 9.5pt; font-weight: 800;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span>Chosen question number:</span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span>Question 3</span>
          <div style="width: 16px; height: 16px; border: 1.5px solid #000;"></div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span>Question 4</span>
          <div style="width: 16px; height: 16px; border: 1.5px solid #000;"></div>
        </div>
      </div>
      ${renderRuledLines(22)}
    </div>`,
    true,
  )}

  <!-- Pages 8, 9, 10: Question 3 / 4 continued -->
  ${renderInteriorPage(
    8,
    `<div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">(Question 3 / Question 4 continued)</div>${renderRuledLines(25)}`,
    false,
  )}
  ${renderInteriorPage(
    9,
    `<div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">(Question 3 / Question 4 continued)</div>${renderRuledLines(25)}`,
    true,
  )}
  ${renderInteriorPage(
    10,
    `<div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">(Question 3 / Question 4 continued)</div>${renderRuledLines(25)}`,
    false,
  )}

  <!-- Page 11: Question 3 / 4 end + Booklet Total -->
  ${renderInteriorPage(
    11,
    `
    <div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">
      (Question 3 / Question 4 continued)
    </div>
    ${renderRuledLines(19)}
    <div style="text-align: right; font-weight: 700; font-size: 9.5pt; margin-top: 10px;">
      (Total for Question 3 / 4 = 16 marks)
    </div>
    <div style="text-align: center; font-weight: 900; font-size: 11pt; letter-spacing: 0.5px; margin-top: 14px; border-top: 2px solid #000; padding-top: 10px;">
      TOTAL FOR BOOKLET B3 = 32 MARKS<br>
      <span style="font-size: 8.5pt; font-weight: 700; color: #52525b;">END OF PAPER 2 BOOKLET B3</span>
    </div>`,
    true,
  )}

  <!-- Page 12: Blank Page -->
  ${renderInteriorPage(
    12,
    `<div style="margin: auto 0; text-align: center;"><h2 style="font-size: 16pt; font-weight: 800; letter-spacing: 2px; color: #18181b;">BLANK PAGE</h2></div>`,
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
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Teacher Mark Scheme: ${esc(mock.seriesLabel)} — Henry VIII &amp; his Ministers | The History Revision Hub</title>
  <style>
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif; }
    body { margin: 0 auto; padding: 24px; background: #f8fafc; color: #0f172a; max-width: 920px; }
    .banner { background: linear-gradient(135deg, #7f1d1d 0%, #991b1b 100%); color: white; padding: 22px 24px; border-radius: 10px; margin-bottom: 22px; }
    .q-card { background: white; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 20px; margin-bottom: 20px; box-shadow: 0 2px 6px rgba(0,0,0,0.04); }
    .q-title { font-weight: 800; font-size: 1.08rem; color: #7f1d1d; margin-bottom: 8px; }
    .clue-box { background: #fef2f2; border-left: 4px solid #dc2626; padding: 10px 14px; border-radius: 4px; font-size: 0.88rem; margin-bottom: 12px; line-height: 1.45; }
    .radar-tag { display: inline-block; background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; padding: 3px 8px; border-radius: 4px; font-size: 0.76rem; font-weight: 700; margin-bottom: 8px; }
    .model-box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 6px; font-size: 0.91rem; line-height: 1.62; }
    .level-table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 0.83rem; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 7px 10px; text-align: left; }
    .level-table th { background: #f1f5f9; color: #1e293b; font-weight: 700; }
    .print-btn { background: #7f1d1d; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 600; }
    @media print { .no-print { display: none !important; } body { padding: 10mm; background: white; max-width: none; } .q-card { box-shadow: none; border: 1px solid #cbd5e1; page-break-inside: avoid; } }
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
    <a href="/?unit=henry_viii_ministers&view=mock-exams" style="color: #991b1b; text-decoration: none; font-weight: bold;">&larr; Back to GCSE Mock Exams Hub</a>
    <button class="print-btn" onclick="window.print()">Print Teacher Mark Scheme</button>
  </div>

  <div class="banner" data-department-name="The History Department">
    <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #fecaca; font-weight: 700;"><span class="school-brand-target">The History Department</span> &bull; The History Revision Hub Teacher Mark Scheme</div>
    <h1 style="margin: 6px 0 0 0; font-size: 1.45rem;">${esc(mock.seriesLabel)}: Henry VIII &amp; his Ministers, 1509–40</h1>
    <div style="margin-top: 6px; font-size: 0.9rem; color: #fee2e2;">Pearson Edexcel GCSE Paper 2 Option B3 (1HI0/B3) &bull; 32 Marks Total (Zero SPaG) &bull; ${esc(mock.subtitle)}</div>
  </div>

  <div class="q-card">
    <div class="radar-tag">${esc(mock.q4a.tag)}</div>
    <div class="q-title">1(a)/(b) ${esc(mock.q4a.stem)} [4 Marks]</div>
    <div class="clue-box"><strong>Target:</strong> AO1 (4 marks: 2 &times; 2 marks). Award 1 mark for identifying each valid feature and a 2nd mark for accurate supporting historical detail.</div>
    <div class="model-box">
      <strong>Feature 1 (2 / 2 Marks):</strong><br>${mock.q4a.f1}<br><br>
      <strong>Feature 2 (2 / 2 Marks):</strong><br>${mock.q4a.f2}
    </div>
  </div>

  <div class="q-card">
    <div class="radar-tag">${esc(mock.q4b.tag)}</div>
    <div class="q-title">2 ${esc(mock.q4b.stem)} [12 Marks]</div>
    <div class="clue-box"><strong>Target:</strong> AO1 (6 marks) &amp; AO2 (6 marks). Responses relying solely on the two stimulus bullets without own knowledge are capped at Level 2 (max 6/12 marks).</div>
    <table class="level-table">
      <tr><th>Level</th><th>Marks</th><th>Descriptor</th></tr>
      <tr><td>Level 4</td><td>10–12</td><td>Analytical explanation of causation consistently directed at the conceptual focus, deploying precise B3 detail and independent own knowledge across 3 coherent aspects.</td></tr>
      <tr><td>Level 3</td><td>7–9</td><td>Clear causal explanation supported by accurate factual detail beyond the stimulus (capped at 8/12 without own knowledge).</td></tr>
      <tr><td>Level 2</td><td>4–6</td><td>Some causal explanation or narrative description with implicit links (stimulus cap removed June 2024).</td></tr>
      <tr><td>Level 1</td><td>1–3</td><td>Simple or generalised assertions of causation with limited factual support.</td></tr>
    </table>
    <div class="model-box">
      <strong>Grade 9 Exemplar Model Answer (Level 4 — 12 / 12 Marks):</strong><br>
      ${mock.q4b.model}
    </div>
  </div>

  <div class="q-card">
    <div class="radar-tag">${esc(mock.q4c1.tag)} &bull; Question 3 [16 Marks — Zero SPaG]</div>
    <div class="q-title">Question 3 ${esc(mock.q4c1.stem)} [16 Marks]</div>
    <div class="clue-box"><strong>Target:</strong> AO1 (6 marks) &amp; AO2 (10 marks). Note: Paper 2 Booklet B carries <strong>0 SPaG marks</strong>. Responses without own knowledge beyond the stimulus bullets cannot progress above Level 2 (max 8/16 marks).</div>
    <table class="level-table">
      <tr><th>Level</th><th>Marks</th><th>Descriptor</th></tr>
      <tr><td>Level 4</td><td>13–16</td><td>Sustained evaluative judgement applying explicit criteria throughout to weigh the stated factor against counter-factors, supported by precise wide-ranging B3 knowledge.</td></tr>
      <tr><td>Level 3</td><td>9–12</td><td>Balanced explanation analysing both sides with accurate own knowledge and an overall judgement.</td></tr>
      <tr><td>Level 2</td><td>5–8</td><td>Some analytical explanation with implicit evaluation (no Level 2 stimulus cap under 2024+ mark schemes; 11/16 Level 3 ceiling applies if &lt;3 aspects).</td></tr>
      <tr><td>Level 1</td><td>1–4</td><td>Simple or generalised assertions with little supporting detail.</td></tr>
    </table>
    <div class="model-box">
      <strong>Grade 9 Exemplar Model Answer (Level 4 — 16 / 16 Marks):</strong><br>
      ${mock.q4c1.model}
    </div>
  </div>

  <div class="q-card">
    <div class="radar-tag">${esc(mock.q4c2.tag)} &bull; Question 4 [16 Marks — Zero SPaG]</div>
    <div class="q-title">Question 4 ${esc(mock.q4c2.stem)} [16 Marks]</div>
    <div class="clue-box"><strong>Target:</strong> AO1 (6 marks) &amp; AO2 (10 marks). Mark using the identical 16-mark Level 1–4 tariff above (0 SPaG marks).</div>
    <div class="model-box">
      <strong>Grade 9 Exemplar Model Answer (Level 4 — 16 / 16 Marks):</strong><br>
      ${mock.q4c2.model}
    </div>
  </div>

  <footer style="margin-top: 18px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 0.76rem; color: #64748b; text-align: center;">
    Edexcel &amp; Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent publication authored by The History Revision Hub; not endorsed by Pearson.
  </footer>
</body>
</html>`;
}

async function main() {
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

  const allMergedPaths = [];
  const fullHtmlParts = [];

  try {
    for (const mock of MOCK_PAPERS) {
      const qHtml = buildMockQuestionBookletHtml(mock);
      const msHtml = buildMockMarkSchemeHtml(mock);
      fullHtmlParts.push(msHtml);

      const qPubHtml = path.join(PUB_UNIT_DIR, `${mock.paperId}.html`);
      const qRootHtml = path.join(ROOT_UNIT_DIR, `${mock.paperId}.html`);
      const msPubHtml = path.join(PUB_UNIT_DIR, `${mock.msId}.html`);
      const msRootHtml = path.join(ROOT_UNIT_DIR, `${mock.msId}.html`);

      fs.writeFileSync(qPubHtml, qHtml, 'utf8');
      fs.writeFileSync(qRootHtml, qHtml, 'utf8');
      fs.writeFileSync(msPubHtml, msHtml, 'utf8');
      fs.writeFileSync(msRootHtml, msHtml, 'utf8');

      const qPdfPath = path.join(MOCK_PDF_DIR, `${mock.paperId}.pdf`);
      const msPdfPath = path.join(MOCK_PDF_DIR, `${mock.msId}.pdf`);

      const page = await browser.newPage();
      await page.setViewport({ width: 794, height: 1123 });
      await page.goto(pathToFileURL(qPubHtml).href, { waitUntil: 'networkidle0' });
      await page.emulateMediaType('print');
      await page.pdf({
        path: qPdfPath,
        format: 'A4',
        printBackground: true,
        margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
      });

      const parsedQ = await pdfParse(fs.readFileSync(qPdfPath));
      if (parsedQ.numpages !== 12) {
        throw new Error(`Expected 12 pages for ${mock.paperId}.pdf, got ${parsedQ.numpages}`);
      }

      await page.goto(pathToFileURL(msPubHtml).href, { waitUntil: 'networkidle0' });
      await page.emulateMediaType('print');
      await page.pdf({
        path: msPdfPath,
        format: 'A4',
        printBackground: true,
        margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' },
      });
      await page.close();

      allMergedPaths.push(qPdfPath, msPdfPath);
      console.log(`✅ Compiled ${mock.paperId}.pdf (12/12 pages) + ${mock.msId}.pdf`);
    }
  } finally {
    await browser.close();
  }

  const merged = await PDFDocument.create();
  for (const p of allMergedPaths) {
    const src = await PDFDocument.load(fs.readFileSync(p));
    const copied = await merged.copyPages(src, src.getPageIndices());
    copied.forEach((pg) => merged.addPage(pg));
  }
  const fullBytes = await merged.save();
  const fullPdfPath = path.join(PUB_PDF_DIR, 'henry_viii_ministers_mastery_pack_FULL.pdf');
  fs.writeFileSync(fullPdfPath, fullBytes);
  fs.writeFileSync(path.join(PUB_UNIT_DIR, 'mastery_pack_full.html'), fullHtmlParts[0], 'utf8');
  fs.writeFileSync(path.join(ROOT_UNIT_DIR, 'mastery_pack_full.html'), fullHtmlParts[0], 'utf8');
  const fullParsed = await pdfParse(fs.readFileSync(fullPdfPath));
  console.log(`✅ Merged unified henry_viii_ministers_mastery_pack_FULL.pdf (${fullParsed.numpages} pages)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
