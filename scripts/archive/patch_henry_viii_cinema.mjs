#!/usr/bin/env node
/**
 * scripts/patch_henry_viii_cinema.mjs
 *
 * Updates `data/quick_story_cinema/henry_viii_ministers.json` (12 lessons, 120 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (works 100% audio-only AND on screen)
 *   - Zero spoken "Source A-F" labels
 *   - 100% Grade 9 spec facts, dates, stats, and causal detail retained
 *   - Rotating Cast A (KT1 & KT3) and Cast B (KT2)
 *   - Resolves all 12 b7.image --strict-visuals repeat violations & 8 figure-sync notes
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'henry_viii_ministers.json');

const B7_IMAGE_FIXES = {
  lesson_1: '/images/henry_viii_ministers/l05_b4_great_seal_henry_viii.jpg',
  lesson_2: '/images/henry_viii_ministers/l07_b3_parliament_of_henry_viii_1523.jpg',
  lesson_3: '/images/eee/kt1/antwerp_bourse_1531_borcht.jpg',
  lesson_4: '/images/henry_viii_ministers/l05_banner_whitehall_westminster_hollar.jpg',
  lesson_5: '/images/henry_viii_ministers/l07_b3_parliament_of_henry_viii_1523.jpg',
  lesson_6: '/images/family_of_henry_viii_c1545.jpg',
  lesson_7: '/images/henry_viii_ministers/l02_b3_court_of_star_chamber_westminster.jpg',
  lesson_8: '/images/henry_viii_ministers/l04_src_b_hever_castle_kent.jpg',
  lesson_9: '/images/henry_viii_ministers/atlas/h8_atlas_era_2_break_with_rome_1529_36.svg',
  lesson_10: '/images/eee/kt1/banner_l2_kings_college_chapel_tudor.jpg',
  lesson_11: '/images/monastic_scriptorium.jpg',
  lesson_12: '/images/aqa_norman_england/l03_cliffords_tower_york.jpg',
};

const BEATS_BY_LESSON = {
  lesson_1: [
    'Step into London in June 1509. How did eighteen-year-old Henry VIII rule two million subjects without a standing army or police?',
    'Picture young Henry crowned beneath the Tudor Rose beside Catherine of Aragon. <short pause> Ending eighty years of rival claims peacefully, he cancelled 175 noble bonds. He also locked his father’s hated tax enforcers, Empson and Dudley, inside the Tower.',
    'Around 2.3 million people lived in England, over ninety percent in the countryside. <short pause> Preachers taught a strict Great Chain of Being beneath fifty nobles and five thousand gentry. Yet London’s court employed Black trumpeter John Blanke, who petitioned for double wages.',
    'Tudor power revolved around the royal court, Privy Chamber, and Royal Council. <short pause> Parliament met rarely, only for war taxes or major statutes. With no standing army or paid police, local order rested on unpaid gentry serving as Justices of the Peace.',
    'Educated as a spare second son before Prince Arthur died in 1502, Henry dazzled the court. <short pause> He spoke French and Latin, wrote music, and heard three Masses daily. Yet he preferred hunting stags and tiltyard jousts to reading treasury papers.',
    'Watchful Henry VII had checked every ledger line himself, leaving roughly £300,000 in reserve. <short pause> By contrast, his athletic son left daily paperwork to ministers. Yet Henry struck swiftly and dangerously whenever court routine crossed his pride.',
    'Henry’s gold sovereign stamped his belief in divine right. Wearing a closed imperial crown, he answered to God alone. <short pause> Ignoring cautious elder councillors, he longed to win French battle fame like Henry V at Agincourt.',
    'Set court pageantry beside Parliament’s lawmaking and Henry’s great warship Mary Rose. <short pause> England was rich and peaceful. Even so, it relied on unpaid county gentry and a king eager to delegate routine rule.',
    'Look back at that 1509 coronation. At age 18, Henry inherited £300,000 and loyal nobles. Yet with 0 police or standing troops, royal commands still depended on Parliament’s tax grants and cooperative shire gentry.',
    'In 1509, England handed a confident young king peace and full coffers. Henry’s boredom with desk work and hunger for French glory soon opened the door for a tireless minister.',
  ],
  lesson_2: [
    'Approach Hampton Court Palace between 1509 and 1526. How did an Ipswich butcher’s son outshine the nobility until the 1525 Amicable Grant?',
    'Picture Wolsey’s grand brick gatehouse rising beside the Thames to rival royal palaces. <short pause> Earning over £35,000 a year from stacked Church offices, Thomas Wolsey lived almost like another king. That dazzling show stirred deep noble anger.',
    'Born to an Ipswich butcher, Oxford-educated Wolsey became Royal Almoner in 1509. <short pause> After supplying 30,000 troops invading France in 1513, his rise proved unstoppable. Within five years, he became Archbishop of York, Lord Chancellor, Cardinal, and lifelong Papal Legate.',
    'Outdated medieval fifteenths and tenths starved the Crown. <short pause> Wolsey’s Tudor subsidy taxed real yearly income, raising over £320,000. Yet demanding £260,000 in 1522 forced loans sparked fierce resistance from MPs in 1523.',
    'In Star Chamber, Wolsey boosted cases tenfold to 120 a year, punishing nobles who bribed juries. <short pause> In 1517, he sued 264 landlords over illegal sheep enclosures. Brief fence removals won praise, yet left bitter landlord grudges.',
    'In January 1526, Wolsey issued seventy-nine household economy rules called the Eltham Ordinances. <short pause> On the surface, they trimmed kitchen waste and court dogs. In truth, he halved Henry’s mocking Privy Chamber minions from twelve to six and planted allies.',
    'Wolsey’s worst crisis hit in spring 1525 when Henry wanted French war without funds. <short pause> Bypassing Parliament, the Amicable Grant demanded a sixth of lay wealth. Around 4,000 clothworkers gathered at Lavenham, forcing Henry to cancel the tax and blame Wolsey.',
    'Set Henry’s 1523 Parliament beside Wolsey’s Star Chamber and Lavenham’s guildhall. <short pause> Wolsey built durable tax machinery, yet unfinished enclosure drives, huge court backlogs, and the unparliamentary Grant eroded trust.',
    'Look back at Hampton Court’s gatehouse. Though Venetian envoys called Wolsey almost another king, he had no independent power. When 4,000 rebels met at Lavenham, Henry protected himself and pinned failure on his minister.',
    'Between 1509 and 1526, Wolsey raised £320,000 in subsidies, sued 264 enclosers, and reshaped royal justice. Yet his Eltham purge and Amicable Grant left powerful enemies waiting for his first foreign stumble.',
  ],
  lesson_3: [
    'Arrive outside Calais in June 1520. Why did Wolsey’s foreign policy swing from the 1518 Treaty of London to 1529 isolation?',
    'Picture Henry VIII riding beneath gilded tents and red-wine fountains for eighteen theatrical days beside Francis I. <short pause> Costing £15,000, the Field of the Cloth of Gold projected royal pride. Yet Henry met Emperor Charles V secretly at Dover and Gravelines.',
    'England’s tax base was dwarfed by Valois France and Habsburg Spain. <short pause> Although 1513’s Battle of the Spurs won Thérouanne and Tournai, it burned £900,000. Once Francis I seized Milan in 1515, Wolsey turned to peacemaking.',
    'Wolsey’s diplomatic peak arrived in October 1518. <short pause> Turning a papal crusade call into a London summit, he drew twenty European rulers to St Paul’s. The Treaty of London won Henry prestige while selling back expensive Tournai.',
    'When war returned in 1521, Antwerp cloth and Queen Catherine’s ties pulled Wolsey toward Charles V’s Treaty of Bruges. <short pause> Yet Suffolk’s 1522–23 marches on Paris received no Imperial support and wasted £430,000.',
    'On 24 February 1525, Charles V crushed France at Pavia and captured Francis I. <short pause> Henry’s call to carve up France sparked the failed Amicable Grant. Worse still, Charles freed Francis for ransom and jilted Princess Mary.',
    'Wolsey pivoted to France’s League of Cognac without war cash. <short pause> After Imperial troops sacked Rome in May 1527 and trapped Pope Clement VII, Wolsey’s 1528 Antwerp embargo hurt weavers. France and Spain then signed the 1529 Peace of Cambrai alone.',
    'Set Antwerp’s bustling cloth exchange beside Dover’s fleet and Pavia’s battle. <short pause> While France and Spain stayed balanced, Wolsey shone as peacemaker. Once Charles V ruled Europe after 1525, England lacked cash to sway events.',
    'Look back at Guînes’s golden camp. Even after spending over £1.3 million on French wars, theatre could not hide how small England’s population and tax base stayed beside giant rivals.',
    'From dazzling 20-ruler summits in 1518 to isolation in August 1529, Wolsey’s foreign policy lay in ruins. Rome was sacked, trade stalled, and Cambrai shut England out—just as Henry demanded an annulment.',
  ],
  lesson_4: [
    'Open Henry VIII’s handwritten love letters around 1527. Why could Wolsey not deliver the annulment, and why did he fall in 1529?',
    'Picture seventeen surviving letters penned by Henry to Anne Boleyn. <short pause> Henry vowed to overcome every hurdle by my lord cardinal’s means. That promise staked Wolsey’s entire career on overturning a 1503 papal dispensation.',
    'Loyal Queen Catherine had governed victoriously during Flodden in 1513, yet only Princess Mary survived six pregnancies. <short pause> By 1525, forty-year-old Catherine could have no more children. England still feared civil war like twelfth-century Matilda’s reign.',
    'Shrewd Anne Boleyn refused mistress status like her sister Mary, holding out for a crown. <short pause> Meanwhile, Henry read Leviticus 20:21 and feared God cursed his marriage. Catherine cited Deuteronomy and swore her match with Arthur remained unconsummated.',
    'Wolsey’s legal efforts hit immovable European power. <short pause> After May 1527’s Sack of Rome, Catherine’s nephew Charles V dominated Italy. Fearful of angering Charles, Pope Clement VII sent elderly Cardinal Campeggio slowly to London with orders to stall.',
    'Blackfriars court opened in June 1529, where Catherine knelt, swore twenty years of fidelity, and appealed to Rome. <short pause> After Charles V made papal peace at Barcelona, Campeggio adjourned the court on 30 July. Rome then recalled the case.',
    'Anne Boleyn and Norfolk whispered Papal Legate Wolsey served Rome first. <short pause> Charged with Praemunire in October 1529, Wolsey lost the Great Seal and York Place. Arrested up north for treason, he died at Leicester Abbey on 29 November 1530.',
    'Set surrendered Whitehall Palace beside Hever Castle, Catherine’s crown, and Rome’s fortress. <short pause> No legate could beat an Emperor who held Italy. Once Blackfriars collapsed, envious nobles and Boleyn allies swiftly struck Wolsey down.',
    'Look back at Henry’s parchment letter. Wolsey fell not through treason. Instead, Henry’s urgent desire for an heir met Charles V’s iron grip on Rome since May 1527.',
    'After July 1529’s adjournment and October 1529’s Praemunire charge, Wolsey’s disgrace taught Henry a clear lesson. Papal diplomacy would never free him—England needed a minister bold enough to break Rome’s power.',
  ],
  lesson_5: [
    'Stand beside Whitehall Palace after Wolsey’s 1529 fall. How did Thomas Cromwell rise from Putney blacksmith’s son to Chief Minister by 1534?',
    'Picture Whitehall’s riverside chimneys, seized from fallen Wolsey in 1529. <short pause> Unlike the scarlet Cardinal, Wolsey’s quiet lawyer Thomas Cromwell wore plain black wool. Avoiding rival palaces, he called himself a humble clerk carrying out Henry’s genius.',
    'Born in Putney to a blacksmith and brewer, Cromwell fought in Italy, clerked in Florence, and traded cloth in Antwerp. <short pause> Fluent in three languages, he served Wolsey from 1524, closing twenty-nine tiny priories for Oxford and Ipswich colleges.',
    'Elected MP for Taunton in November 1529, Cromwell bravely defended Wolsey in the Commons. <short pause> As Norfolk and More stalled, Cromwell’s statutory bills won a Royal Council seat. Soon he helped fine English clergy £118,840 in 1531.',
    'Seeing Charles V would block any Roman annulment, Cromwell turned to Parliament. <short pause> May 1532’s Submission of the Clergy drove Thomas More to resign. March 1533’s Appeals Act then let Archbishop Cranmer annul Catherine’s union on 23 May 1533.',
    'Stamped with Henry’s Great Seal, the 1533 Appeals Act declared this realm of England is an empire. <short pause> Claiming ancient kings answered to nobody beneath God flattered Henry’s pride. It also barred Catherine from appealing to Rome.',
    'By 1534, lay lawyer Cromwell stood firmly as Chief Minister. <short pause> He stacked flexible posts: Exchequer Chancellor, Principal Secretary, Master of the Rolls, Vicegerent in Spirituals, and Privy Seal. His Austin Friars desk became England’s nerve centre.',
    'Set Henry’s 1523 Parliament beside Ipswich’s college gate, the Great Seal, and Canterbury Cathedral. <short pause> Cromwell rose by using Parliamentary statute to sever Rome’s courts while crediting every triumph to Henry.',
    'Look back at Whitehall’s riverside walls. From 1529 to 1534, the March 1533 Appeals Act broke the impasse. Four core lay offices gave a Putney merchant sweeping administrative reach.',
    'Yet unlike a noble dynasty, Cromwell ruled solely while Henry prized his answers. Within two years, court survival would push him straight toward Anne Boleyn’s destruction.',
  ],
  lesson_6: [
    'Look over the Tower of London in May 1536. Why did Anne Boleyn fall, and how did Jane Seymour’s marriage reshape the succession?',
    'Picture the inner fortress beside St Peter’s chapel, where a Calais swordsman beheaded Anne Boleyn on 19 May 1536. <short pause> Just three years after breaking with Rome to crown her, Henry stood betrothed to Jane Seymour twenty-four hours later.',
    'After Elizabeth’s birth, Anne suffered a 1534 miscarriage while Henry tired of her sharp tongue and courted Jane Seymour. <short pause> On 7 January 1536, Catherine of Aragon died. Days after Henry’s jousting coma, Anne miscarried a son.',
    'Allies clashed in spring 1536: Anne opposed Cromwell’s Imperial talks and wanted abbey wealth kept for charity. <short pause> Fearing ruin, Cromwell tortured musician Mark Smeaton on 30 April. He arrested five men including George Boleyn and destroyed innocent Anne.',
    'Wed on 30 May 1536, Jane Seymour chose the motto Bound to obey and serve. She banned French gowns and promoted brother Edward Seymour. <short pause> Backed by conservatives, she reconciled Henry with Mary while June’s Succession Act bastardised both princesses.',
    'After long labour at Hampton Court, Jane delivered Prince Edward on 12 October 1537. <short pause> Tower cannon fired two thousand salutes while wine flowed in Cheapside. With Catherine and Anne dead, Europe accepted Edward as lawful heir.',
    'Twelve days later, Jane died of postnatal infection on 24 October 1537. <short pause> Grieving Henry wore black until spring and buried her at Windsor. Still, one fragile infant left the dynasty exposed—pushing Cromwell to seek a fourth bride.',
    'Set the Tudor family hall painting beside Tower Hill, Hampton Court, and the White Tower. <short pause> In eighteen months, Henry traded a divisive queen for an undisputed male heir. Yet Jane’s death reopened succession fear.',
    'Look back over the Tower’s stone moat. Anne Boleyn died on 19 May 1536. Her fall proved even a crowned queen stood one faction defeat away from treason when Henry snapped.',
    'Prince Edward’s birth on 12 October 1537 ended twenty-eight years of waiting. Yet Jane’s death on 24 October left Cromwell picking a foreign fourth queen. That fatal duty set the Cleves trap ahead.',
  ],
  lesson_7: [
    'Open the 1535 Valor Ecclesiasticus tax roll. Did Thomas Cromwell create a Tudor Revolution in finance, council rule, and Parliament?',
    'Picture Henry enthroned inside the opening letter of the 1535 Valor Ecclesiasticus. <short pause> Before 1534, ordinary Crown income sat near £100,000. First Fruits and Tenths added £40,000, and this survey revealed £160,000 in abbey land. Royal income soon passed £250,000.',
    'Once abbey cash pushed royal income past £250,000, Privy Chamber cash bags broke down. <short pause> Cromwell built salaried state courts run by permanent auditors. These were the 1536 Court of Augmentations, First Fruits and Tenths, and 1540 Court of Wards.',
    'Cromwell trimmed the fifty-man Royal Council into a twenty-member Privy Council with a clerk and minute book. <short pause> Beyond Westminster, 1536 laws ended private liberties like Durham, gave Wales shires and MPs, and strengthened northern rule.',
    'Wolsey called Parliament twice in fifteen years. Cromwell sat through seven sessions of the Reformation Parliament to pass 137 statutes. <short pause> Because King-in-Parliament outranked any court, statute reshaped Church and succession—yet MPs were no silent rubber stamp.',
    'To manage Parliament, Cromwell printed persuasive pamphlets, guided Commons committees, and watched county by-elections. <short pause> MPs still fought back. When they resisted royal decrees in 1539’s Act of Proclamations, Cromwell compromised to pass the bill.',
    'Did Cromwell build a Tudor Revolution? <short pause> The Traditional View highlights audited courts, unified borders, sovereign statutes, and a Privy Council ruling smoothly after 1540. The Modern View counters that 1536 crises forced hasty fixes—and court faction stayed lethal.',
    'Set Star Chamber’s panelled room beside silver coins, 137 statutes, and Westminster Hall. <short pause> Audited courts, unified Welsh and northern shires, and a Privy Council reshaped central rule. Even so, Henry’s 1540s wars spent abbey wealth.',
    'Look back at Henry on the Valor parchment. Twenty Privy Councillors and 137 Acts gave England durable state machinery that outlived Cromwell after 1540.',
    'Even so, salaried minute books never tamed court patronage. They could not stop Henry burning abbey wealth on 1540s wars. In 1540, personal access to the King’s ear stayed deadlier than any office.',
  ],
  lesson_8: [
    'Stand on Tower Hill in July 1540. How did the Anne of Cleves marriage and conservative faction destroy Thomas Cromwell?',
    'Picture the Tower’s fortress walls beside Tower Hill’s river quay. <short pause> On 10 June 1540, guards arrested Cromwell at Council as Norfolk ripped off his St George badge. Cromwell died on 28 July—the morning Henry wed teenage Catherine Howard.',
    'When Francis I and Charles V made a ten-year Nice truce in June 1538, Pope Paul III urged a crusade. <short pause> Seeking German allies near the Netherlands, Cromwell arranged the October 1539 treaty to wed Anne of Cleves.',
    'Meanwhile, radical preachers mocking Mass in London and Calais alarmed orthodox Henry. <short pause> In June 1539, Henry backed the harsh Act of Six Articles. Denying transubstantiation meant death, lifting Norfolk and Bishop Gardiner.',
    'On 1 January 1540 at Rochester, disguised Henry burst into Anne’s room expecting courtly romance. <short pause> Startled Anne froze, wounding Henry’s pride: I like her not! Wed unconsummated on 6 January, France and Charles split again—making Cleves pointless.',
    'Replaying his 1529 Boleyn tactic, Norfolk placed niece Catherine Howard in Anne’s household. Bishop Gardiner fed Henry heresy files. <short pause> Though made Earl of Essex in April, Cromwell was arrested for treason on 10 June.',
    'Fearing Cromwell’s courtroom skill, enemies condemned him unheard by an Act of Attainder. <short pause> Spared just to help annul Cleves on 9 July, Cromwell died on 28 July. Within months, Henry bitterly missed his ablest servant.',
    'Set Hever Castle, granted to Anne of Cleves, beside Channel diplomacy, Lewes, and the Tower. <short pause> European shifts made Cleves useless, Six Articles fears armed conservatives, and Catherine Howard turned royal pride into treason.',
    'Look back at Tower Hill’s quay. After Rochester on 1 January 1540 and arrest on 10 June 1540, Parliament’s master faced Attainder alone. Enemies executed him without trial on 28 July 1540.',
    'Bitterly missing Cromwell within months, Henry never trusted one Chief Minister again. He leaned on Cromwell’s own Privy Council while England’s religious split kept shifting.',
  ],
  lesson_9: [
    'Examine Henry VIII’s 1521 book before marriage broke Rome’s hold. How did Defender of the Faith enact the 1534 Break with Rome?',
    'Picture Tudor Roses embossed on Henry’s 1521 Latin reply to Martin Luther, Assertio Septem Sacramentorum. <short pause> Helped by More and Fisher, Henry won Pope Leo X’s title Defender of the Faith. He kept it on coins even after 1534.',
    'Four pressures drove Henry’s 1529–33 assault on Rome: the annulment, fee anger, the 1530 Collectanea Satis Copiosa, and cash. <short pause> Fining clergy £118,840, halting annates, and Anne’s pregnancy turned financial pressure into permanent severance.',
    'In 1534, Cromwell’s laws ended Peter’s Pence and papal dispensations. <short pause> March’s Act of Succession made Elizabeth heir. November’s unconditional Act of Supremacy then dropped 1531’s loophole, naming Henry Supreme Head of England’s Church.',
    'Statutes meant little without enforcement across shires and cloisters. <short pause> From spring 1534, commissioners forced peers, clergy, and men to swear the Oath of Succession aloud. November’s Treason Act made calling Henry a heretic punishable by death.',
    'Across 9,000 English parishes by Christmas 1534, priests scratched Rome from prayer books. The Pope became mere Bishop of Rome. <short pause> Inside village pews, however, people still heard Latin Mass and prayed for souls in purgatory.',
    'Though Henry hated Lutheran ideas, Royal Supremacy gave Archbishop Cranmer and Vicegerent Cromwell power over every diocese. <short pause> Soon pressure mounted for English Bibles, shrine closures, and dissolving England’s monasteries.',
    'Set the Break with Rome atlas beside Old St Paul’s, Coverdale’s Bible, and Canterbury’s nave. <short pause> By late 1534, England staged a constitutional break backed by oaths, while everyday worship stayed deeply Catholic.',
    'Look back at Henry’s 1521 binding. Breaking with Rome in November 1534 never made Henry Protestant. He despised Luther, yet believed God made an English king supreme.',
    'Across 9,000 parishes, people still heard Latin Mass under royal supremacy. Yet policing spoken-word treason and oaths soon drove principled Catholic resisters into direct collision.',
  ],
  lesson_10: [
    'Examine the 1539 Great Bible frontispiece. Who opposed the Break with Rome, and how far did parish worship change by 1539?',
    'Picture Henry VIII enthroned below God, handing English Bibles down through Cranmer and Cromwell to cheering crowds. <short pause> Built on William Tyndale’s work, this 1539 triumph still sat beside Henry’s strict Catholic Six Articles.',
    'Open dissent began with Kent visionary Elizabeth Barton, hanged by Attainder with five priests in April 1534. <short pause> Alone among twenty-six bishops, John Fisher refused the Oath. Beheaded on 22 June 1535, he had just been named Cardinal.',
    'Weightier still across Europe was former Lord Chancellor Thomas More, painted with learned daughter Margaret Roper. <short pause> Silent for 15 months, More fell when Richard Rich swore against him. He died bravely on 6 July 1535.',
    'Six Carthusian monks of London Charterhouse were butchered at Tyburn, while nine starved chained inside Newgate. <short pause> Why did wider revolt wait? Executions terrified bishops, Catherine refused revolt, and familiar Latin Mass kept parishes calm before 1536.',
    'Between 1536 and 1538, Cranmer and Cromwell reshaped parish worship. <short pause> July 1536’s Ten Articles highlighted three sacraments and questioned purgatory. Royal Injunctions ordered English prayers, parish registers, snuffed shrine candles, and stripped Becket’s Canterbury tomb.',
    'Evangelicals won one lasting prize: the 1539 Great Bible open in every parish church. <short pause> Yet Henry pulled the theological brake. He restored seven sacraments in 1537’s Bishops’ Book and enforced Mass and celibacy via 1539’s Six Articles.',
    'Set King’s College Chapel beside More’s household, London’s Charterhouse, and Becket’s reliquary. <short pause> Brutal 1535 terror crushed elite dissent and cleared space for English Bibles, yet Henry’s faith blocked full Protestantism.',
    'Look back at the Great Bible woodcut. Even after More died on 6 July 1535, crowds shouted Vivat Rex. Cranmer and Cromwell pushed only as far as Henry allowed.',
    'By 1539, executing Barton, Fisher, More, and Carthusians had quieted elite protest. Parishes read the 1539 Great Bible yet bowed under the 6 Articles’ Mass—just as monasteries faced ruin.',
  ],
  lesson_11: [
    'Stand before Fountains Abbey’s roofless Yorkshire arches in 1539. Why were England’s monasteries dissolved, and who gained or lost?',
    'Picture Fountains Abbey’s empty bell tower and sky-lit choir. <short pause> In 1535, over 800 houses held ten thousand monks, nuns, and friars plus a quarter of English farmland. Five years later, every single house stood closed.',
    'Religious houses were spiritual and local anchors. <short pause> Choirs sang Masses day and night for souls in purgatory. Locally, abbeys gave food alms, tended sick patients, taught children, hired lay staff, and hosted northern travellers.',
    'Money, loyalty, and dislike of relics sealed their fate. <short pause> After 1535’s Valor Ecclesiasticus topped £160,000, visitors Layton and Legh rushed the Compendium Compertorum. That report backed March 1536’s First Dissolution Act closing houses under £200.',
    'Praising great and solemn abbeys in 1536 split opposition at first. <short pause> Yet northern abbots aided the 1536 Pilgrimage of Grace. Agents then forced houses like Rievaulx into surrender before 1539’s Second Act, hanging Glastonbury, Reading, and Colchester abbots.',
    'By 1547, rents, silver, and sales netted the Crown £1.3 million, funding coastal forts before 1540s wars. <short pause> Biggest long-term winners were gentry buyers like Sir William Sharington at Lacock Abbey for £783, tying landowners against Rome.',
    'Monks got £5 pensions or parish livings, whereas 2,000 nuns scraped by on £2 a year. <short pause> Barred from priesthood or marriage, they suffered beside landless friars, sacked servants, rack-rented tenants, sick Londoners, and ruined libraries.',
    'Set a medieval monastic scriptorium beside Glastonbury’s walls, Lacock’s manor, and Roche’s stripped stone. <short pause> Royal agents auctioned lead and roofs swiftly. They enriched Crown and gentry while erasing northern charity, hospitals, and books.',
    'Look back across Fountains’ valley. Closing 800+ houses netted £1.3 million and moved a quarter of English land into Crown and gentry pockets, blocking papal return.',
    'Yet 2,000 nuns on £2 pensions, landless friars, and destitute northern poor paid a bitter price. That shock helped ignite England’s largest Tudor rising in autumn 1536.',
  ],
  lesson_12: [
    'Ride to Pontefract Castle in autumn 1536. Why did 40,000 northerners rise in the Pilgrimage of Grace, and why did they fail?',
    'Picture Pontefract’s towering keep, yielded by veteran commander Lord Darcy on 21 October 1536. <short pause> Facing 30,000 northern bowmen at Doncaster, royal commander Norfolk held barely 8,000 troops. Even so, Henry survived without fighting.',
    'Faith, hardship, and politics ignited together across northern shires. <short pause> Closing lesser abbeys threatened charity and prayers, while rumours warned agents would seize Louth’s parish silver. Wet 1535 harvests, enclosures, gressums, and the 1534 subsidy targeted Cromwell.',
    'On 1 October 1536, cobbler Nicholas Melton raised 10,000 Lincolnshire rebels before gentry dispersed by 18 October. <short pause> Across the Humber, one-eyed lawyer Robert Aske led 30,000 Yorkshire Pilgrims. Wearing Five Wounds badges, they paid cash and took York.',
    'Opposite 30,000 Pilgrims with barely 8,000 men at Doncaster, Norfolk stalled on royal orders. <short pause> Aske’s 24 Pontefract Articles sought papal headship, Mary’s rights, spared abbeys, and Cromwell’s exit. Promised pardons and a York Parliament on 6 December 1536, Aske dispersed.',
    'Loyal Pilgrims blamed evil councillors rather than Henry, who flattered Aske with a crimson coat while rearming. <short pause> Lincolnshire and Yorkshire stayed divided. Sir Francis Bigod’s January 1537 rising then gave Henry his pretext to execute 178 rebels.',
    'Hanging Aske in iron chains at York in July 1537 sealed a striking paradox. <short pause> England’s largest rising proved fierce northern devotion. Yet defeat kept Cromwell in office, shut every great abbey by 1540, and strengthened York’s Council of the North.',
    'Set Clifford’s Tower at York Castle beside Louth’s spire, Beverley Minster, and Jervaulx Abbey. <short pause> Disciplined restraint won gentry backing in October. Yet trusting Henry’s word in December threw away the Pilgrims’ sole leverage.',
    'Look back at Pontefract’s towers. Despite 40,000 rebels rising, southern peers stayed loyal. Norfolk bought time on 6 December 1536, and Aske refused to depose an anointed king.',
    'After executing 178 rebels and hanging Aske above York, defeat brought the opposite of rebel aims. Every great abbey fell by 1540, leaving Crown-in-Parliament supreme across England.',
  ],
};

function applyHenryPhonetics(s) {
  return String(s || '')
    // Royal & papal Roman numerals
    .replace(/Henry VIII’s/g, 'Henry the Eighth’s')
    .replace(/Henry VIII's/g, 'Henry the Eighth’s')
    .replace(/\bHenry VIII\b/g, 'Henry the Eighth')
    .replace(/Henry VII’s/g, 'Henry the Seventh’s')
    .replace(/Henry VII's/g, 'Henry the Seventh’s')
    .replace(/\bHenry VII\b/g, 'Henry the Seventh')
    .replace(/\bHenry V\b/g, 'Henry the Fifth')
    .replace(/Francis I’s/g, 'Francis the First’s')
    .replace(/\bFrancis I\b/g, 'Francis the First')
    .replace(/Charles V’s/g, 'Charles the Fifth’s')
    .replace(/Charles V's/g, 'Charles the Fifth’s')
    .replace(/\bCharles V\b/g, 'Charles the Fifth')
    .replace(/Leo X’s/g, 'Leo the Tenth’s')
    .replace(/\bLeo X\b/g, 'Leo the Tenth')
    .replace(/Clement VII’s/g, 'Clement the Seventh’s')
    .replace(/\bClement VII\b/g, 'Clement the Seventh')
    .replace(/Paul III’s/g, 'Paul the Third’s')
    .replace(/\bPaul III\b/g, 'Paul the Third')
    // Currency & large numbers
    .replace(/£1\.3 million/g, 'one point three million pounds')
    .replace(/£35,000/g, 'thirty-five thousand pounds')
    .replace(/£300,000/g, 'three hundred thousand pounds')
    .replace(/£320,000/g, 'three hundred and twenty thousand pounds')
    .replace(/£260,000/g, 'two hundred and sixty thousand pounds')
    .replace(/£900,000/g, 'nine hundred thousand pounds')
    .replace(/£15,000/g, 'fifteen thousand pounds')
    .replace(/£430,000/g, 'four hundred and thirty thousand pounds')
    .replace(/£118,840/g, 'one hundred and eighteen thousand eight hundred and forty pounds')
    .replace(/£100,000/g, 'one hundred thousand pounds')
    .replace(/£40,000/g, 'forty thousand pounds')
    .replace(/£160,000\+/g, 'over one hundred and sixty thousand pounds')
    .replace(/£160,000/g, 'one hundred and sixty thousand pounds')
    .replace(/£250,000/g, 'two hundred and fifty thousand pounds')
    .replace(/£783/g, 'seven hundred and eighty-three pounds')
    .replace(/£200\b/g, 'two hundred pounds')
    .replace(/£5\b/g, 'five pounds')
    .replace(/£2\b/g, 'two pounds')
    .replace(/\b40,000\b/g, 'forty thousand')
    .replace(/\b30,000\b/g, 'thirty thousand')
    .replace(/\b10,000\b/g, 'ten thousand')
    .replace(/\b9,000\b/g, 'nine thousand')
    .replace(/\b8,000\b/g, 'eight thousand')
    .replace(/\b4,000\b/g, 'four thousand')
    .replace(/\b2,000\b/g, 'two thousand')
    .replace(/2\.3 million/g, 'two point three million')
    .replace(/\bage 18\b/g, 'age eighteen')
    .replace(/\b0 police\b/g, 'zero police')
    .replace(/\b15 months\b/g, 'fifteen months')
    .replace(/\b24 Pontefract\b/g, 'twenty-four Pontefract')
    .replace(/\bSt\s+/g, 'Saint ')
    .replace(/\b800\+/g, 'over eight hundred')
    .replace(/\b800\b/g, 'eight hundred')
    .replace(/\b264\b/g, 'two hundred and sixty-four')
    .replace(/\b178\b/g, 'one hundred and seventy-eight')
    .replace(/\b175\b/g, 'one hundred and seventy-five')
    .replace(/\b137\b/g, 'one hundred and thirty-seven')
    .replace(/\b120\b/g, 'one hundred and twenty')
    .replace(/Leviticus 20:21/g, 'Leviticus chapter twenty, verse twenty-one')
    // Date spans & abbreviations
    .replace(/1509–26/g, 'fifteen oh-nine to twenty-six')
    .replace(/1522–23/g, 'fifteen twenty-two to twenty-three')
    .replace(/1529–33/g, 'fifteen twenty-nine to thirty-three')
    .replace(/1529–34/g, 'fifteen twenty-nine to thirty-four')
    .replace(/1536–38/g, 'fifteen thirty-six to thirty-eight')
    .replace(/1540s/g, 'fifteen forties')
    .replace(/\bJPs\b/g, 'Justices of the Peace')
    .replace(/\bMPs\b/g, 'Members of Parliament')
    .replace(/\bMP\b/g, 'Member of Parliament')
    // Tudor, French & Latin proper nouns
    .replace(/Wolsey’s/g, 'Wool-zee’s')
    .replace(/Wolsey's/g, 'Wool-zee’s')
    .replace(/\bWolsey\b/g, 'Wool-zee')
    .replace(/Boleyn’s/g, 'Bull-in’s')
    .replace(/Boleyn's/g, 'Bull-in’s')
    .replace(/\bBoleyn\b/g, 'Bull-in')
    .replace(/\bCleves\b/g, 'Kleevz')
    .replace(/\bEltham\b/g, 'Elt-am')
    .replace(/Lavenham’s/g, 'Lav-en-am’s')
    .replace(/\bLavenham\b/g, 'Lav-en-am')
    .replace(/Guînes’s/g, 'Gheen’s')
    .replace(/\bGuînes\b/g, 'Gheen')
    .replace(/\bCalais\b/g, 'Cal-ay')
    .replace(/\bGravelines\b/g, 'Grav-leen')
    .replace(/\bThérouanne\b/g, 'Ter-oo-ahn')
    .replace(/\bTournai\b/g, 'Toor-nay')
    .replace(/\bBruges\b/g, 'Broozh')
    .replace(/Pavia’s/g, 'Pah-vee-ah’s')
    .replace(/\bPavia\b/g, 'Pah-vee-ah')
    .replace(/\bCognac\b/g, 'Kon-yak')
    .replace(/\bCambrai\b/g, 'Kam-bray')
    .replace(/\bCampeggio\b/g, 'Cam-pedge-oh')
    .replace(/\bPraemunire\b/g, 'prem-yoo-nigh-ree')
    .replace(/\bLeicester\b/g, 'Less-ter')
    .replace(/\bTaunton\b/g, 'Tawn-ton')
    .replace(/Valor Ecclesiasticus/g, 'Vah-lor Ek-lee-zee-as-tik-uss')
    .replace(/\bValor\b/g, 'Vah-lor')
    .replace(/Compendium Compertorum/g, 'Com-pen-dee-um Com-per-tor-um')
    .replace(/Collectanea Satis Copiosa/g, 'Col-lek-tah-nee-ah Sat-iss Co-pee-oh-sah')
    .replace(/Assertio Septem Sacramentorum/g, 'As-ser-tee-oh Sep-tem Sak-rah-men-tor-um')
    .replace(/Vivat Rex/g, 'Vee-vat Rex')
    .replace(/\bannates\b/g, 'an-ayts')
    .replace(/\bLegh\b/g, 'Lee')
    .replace(/\bRievaulx\b/g, 'Ree-voh')
    .replace(/Lacock’s/g, 'Lay-cock’s')
    .replace(/\bLacock\b/g, 'Lay-cock')
    .replace(/Roche’s/g, 'Roach’s')
    .replace(/\bRoche\b/g, 'Roach')
    .replace(/\bJervaulx\b/g, 'Jer-voh')
    .replace(/Aske’s/g, 'Ahsk’s')
    .replace(/\bAske\b/g, 'Ahsk')
    .replace(/Bigod’s/g, 'Big-ud’s')
    .replace(/\bBigod\b/g, 'Big-ud')
    .replace(/\bBeverley\b/g, 'Bev-er-lee')
    .replace(/Louth’s/g, 'Lowth’s')
    .replace(/\bLouth\b/g, 'Lowth')
    .replace(/\bgressums\b/g, 'gress-ums')
    .replace(/\bLewes\b/g, 'Loo-iss')
    .replace(/6 Articles’/g, 'Six Articles’')
    .replace(/6 Articles/g, 'Six Articles')
    .replace(/20-ruler/g, 'twenty-ruler');
}

function countSyllables(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const m = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function measureReadability(text) {
  const clean = String(text || '').replace(/<[^>]+>/g, ' ').replace(/[—–]/g, ' ').replace(/\s+/g, ' ').trim();
  const sentenceWords = (s) => (s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []);
  const sents = clean.split(/[.!?]+/).map((s) => s.trim()).filter((s) => sentenceWords(s).length >= 2);
  const words = clean.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  let syls = 0;
  for (const w of words) syls += countSyllables(w);
  const wps = words.length / Math.max(1, sents.length);
  const spw = syls / Math.max(1, words.length);
  const fkGrade = 0.39 * wps + 11.8 * spw - 15.59;
  const maxSentWords = sents.reduce((mx, s) => Math.max(mx, sentenceWords(s).length), 0);
  return {
    words: words.length,
    sents: sents.length,
    avgWps: Number(wps.toFixed(1)),
    maxSentWords,
    fkGrade: Number(fkGrade.toFixed(1)),
    readingAge: Number((fkGrade + 5).toFixed(1)),
  };
}

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  const deicticRe = /\b(zoom\s+(?:in|onto|down|right)|move\s+close|look\s+closely|standing\s+here|pull\s+back\s+to|step\s+back\s+to|shown\s+here|this\s+poster|this\s+photo)\b/i;

  const badBeats = [];
  spec.lessons.forEach((lesson, lIdx) => {
    const rewritten = BEATS_BY_LESSON[lesson.lessonId];
    if (!Array.isArray(rewritten) || rewritten.length !== lesson.beats.length) {
      throw new Error(`Missing or mismatched rewritten beats for ${lesson.lessonId}`);
    }

    // Cast A on KT1 (lIdx 0..3) & KT3 (lIdx 8..11); Cast B on KT2 (lIdx 4..7)
    const useCastA = lIdx < 4 || lIdx >= 8;
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = expandBritishDatesForSpeech(applyHenryPhonetics(text));

      if (deicticRe.test(text)) {
        badBeats.push(`${lesson.lessonId}/b${bIdx}: camera deictic -> ${text}`);
      }
      if (/\bSource\s+[A-F]\b/i.test(text) || /\bSource\s+[A-F]\b/i.test(ttsText)) {
        badBeats.push(`${lesson.lessonId}/b${bIdx}: spoken Source X label`);
      }

      const nextBeat = {
        ...b,
        speaker,
        voiceKey,
        style,
        pauseBeforeSec: bIdx === 0 ? 0.12 : 0.08,
        pauseAfterSec: bIdx === lesson.beats.length - 1 ? 1.5 : 0.16,
        text,
        ttsText,
      };
      if (bIdx === 7 && B7_IMAGE_FIXES[lesson.lessonId]) {
        nextBeat.image = B7_IMAGE_FIXES[lesson.lessonId];
      }
      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 Henry VIII 12-Step Unit Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(`  ${l.lessonId.padEnd(10)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`);
  });

  if (stats.avgWps > 14.5 || stats.maxSentWords > 24 || stats.readingAge > 14.5) {
    throw new Error(`Readability gate failed: avgWps=${stats.avgWps}, maxSent=${stats.maxSentWords}, RA=${stats.readingAge}`);
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 120-beat Henry VIII Cinema JSON (rotating Cast A KT1/KT3 & Cast B KT2).');
}

main();
