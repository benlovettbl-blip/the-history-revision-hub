#!/usr/bin/env node
/**
 * scripts/patch_eee_cinema.mjs
 *
 * Updates `data/quick_story_cinema/eee.json` (12 lessons, 120 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (works 100% audio-only AND on screen)
 *   - Zero spoken "Source A-F" labels
 *   - 100% Grade 9 spec facts, dates, stats, and causal detail retained
 *   - Rotating Cast A (KT1 & KT3) and Cast B (KT2)
 *   - Resolves 12 b7.image --strict-visuals repeat violations
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'eee.json');

const B7_IMAGE_FIXES = {
  lesson_1_1: '/images/aqa_elizabethan_england/cinema/c05_allegory_tudor_succession.jpg',
  lesson_1_2: '/images/eee/museum/museum_01_elizabethan_communion_cup_1584.jpg',
  lesson_1_3: '/images/aqa_elizabethan_england/cinema/c22_geneva_bible_1560.jpg',
  lesson_1_4: '/images/eee/museum/museum_02_mary_stuart_silver_casket.jpg',
  lesson_2_1: '/images/aqa_elizabethan_england/cinema/c21_verstegan_catholic_martyrs_1587.jpg',
  lesson_2_2: '/images/eee/museum/museum_03_philip_ii_philipsdaalder_1558.jpg',
  lesson_2_3: '/images/aqa_elizabethan_england/cinema/c26_adams_armada_chart_1588.jpg',
  lesson_2_4: '/images/elizabeth_armada_thanksgiving_st_pauls.png',
  lesson_3_1: '/images/aqa_elizabethan_england/cinema/c15_elizabeth_hawking_1575.jpg',
  lesson_3_2: '/images/aqa_elizabethan_england/cinema/c17_bridewell_hospital_wellcome.jpg',
  lesson_3_3: '/images/aqa_elizabethan_england/cinema/c28_west_africa_guinea_map.jpg',
  lesson_3_4: '/images/aqa_elizabethan_england/l08_roanoke_colony_chart.jpg',
};

const BEATS_BY_LESSON = {
  lesson_1_1: [
    'Step into the royal court of November 1558. How secure was Elizabeth I’s crown when she first took the throne?',
    'Picture a young queen carried shoulder-high beneath a silk canopy. <short pause> Mary I died on 17 November 1558. Twenty-five-year-old Elizabeth took over a kingdom scarred by religious conflict, lost wars, and doubts about female rule.',
    'To devout Catholics, Henry VIII’s divorce made Elizabeth unfit to inherit. Critics also claimed women were too weak to rule alone. <short pause> Many pointed to Catholic Mary, Queen of Scots, already wed to the French heir.',
    'At Whitehall, Elizabeth cut her Privy Council to nineteen trusted ministers under Secretary William Cecil. <short pause> Outside court, she needed Parliament to vote taxes and pass laws. Even so, she banned MPs from debating her marriage.',
    'Crown finances stood near ruin. Mary’s wars left £300,000 of debt, much owed to Antwerp bankers at fourteen percent interest. <short pause> Meanwhile, debased coins and rising prices squeezed ordinary English families.',
    'Abroad, losing Calais in January 1558 had bruised national pride. France’s Auld Alliance with Scotland also threatened a two-front invasion. <short pause> Peace at Cateau-Cambrésis in April 1559 finally ended that costly war.',
    'Without a standing army or police, Elizabeth ruled counties through unpaid Justices of the Peace. <short pause> She kept nobles loyal through royal patronage, granting titles, jobs, and trade favours while refusing to name an heir.',
    'Set royal bloodlines beside crushing debt and foreign invasion threats. <short pause> Elizabeth survived her opening months by cutting spending, trusting skilled ministers like Cecil, and making peace with France.',
    'Look back at that royal procession. Outward splendour hid real danger. A young unmarried queen could not survive foreign defeat, runaway debt, or an angry nobility.',
    'Elizabeth steadied her government through Cecil, patronage, and peace at Cateau-Cambrésis. Yet two huge tests lay ahead: settling England’s divided Church and guarding a throne with no named heir.',
  ],
  lesson_1_2: [
    'Step into Tudor London in 1559. How did Elizabeth’s Religious Settlement craft a cautious middle way for a divided land?',
    'Picture Elizabeth enthroned between Justice and Mercy with sword and olive branch. <short pause> In 1559 she ruled a divided realm. The north and west stayed strongly Catholic, while London, East Anglia, and south-eastern ports were Protestant.',
    'During her coronation ride on 14 January 1559, crowds cheered as Elizabeth kissed an English Bible at Cheapside. <short pause> Yet she avoided extreme Puritan change, knowing Philip II of Spain and France’s king watched every move.',
    'Catholic peers fought hard in the House of Lords, yet two key laws passed in May 1559. <short pause> The Act of Supremacy named Elizabeth Supreme Governor, not Head. Then the Act of Uniformity imposed one legal English Church service.',
    'The 1559 Prayer Book blended 1549 and 1552 Communion words so both Catholics and Protestants could share bread in peace. <short pause> Missing Sunday service brought a modest one-shilling recusancy fine.',
    'Forty-seven Royal Injunctions ordered every parish to buy an English Bible and banned fake relics and pilgrimages. <short pause> Clergy could marry, yet churches kept traditional music, robes, and bishops to calm conservative fears.',
    'Royal visitors rode out across 125 churches and dioceses to demand oaths of loyalty. <short pause> All but one Marian bishop refused and lost office. Yet around 8,000 of 9,000 parish priests swore, keeping parishes calm.',
    'Compare the Supremacy law, the Prayer Book, and the Royal Injunctions. <short pause> The Settlement was clearly Protestant in core belief, yet kept robes, bishops, and light fines so most subjects could conform.',
    'Think back to that Bible title page and its promise of Justice and Mercy. Was 1559 a true via media? It built a Protestant national Church, yet used careful grey areas to keep peace.',
    'Eight thousand loyal priests gave Elizabeth vital time in 1559. Still, strict Puritans pushed to strip away every Catholic trace, while northern Catholics waited for Rome to speak.',
  ],
  lesson_1_3: [
    'Step into a troubled Europe in the 1560s. Why did challenges from Puritans and Catholics turn into a national crisis by 1569?',
    'Picture Protestant crowds hauling down stone statues inside Antwerp’s great cathedral. <short pause> Religious riots across the Channel alarmed Elizabeth. At home, Puritans called her Church half-Catholic, while Catholic powers armed across Europe.',
    'Memories of Mary I’s burnings drove returning Puritans to purge every Catholic sign. <short pause> Puritan bishops threatened to quit over crucifixes, forcing Elizabeth to remove parish crosses while keeping one in her own chapel.',
    'Puritans demanded plain whitewashed church walls and simple black gowns instead of white surplices. <short pause> When Archbishop Matthew Parker enforced vestments in 1566, thirty-seven London priests refused and lost their jobs, though Puritans lacked noble power.',
    'Catholics posed a sharper danger. Up to a third of English gentry and angry northern earls protected secret Masses. <short pause> In 1566, Pope Pius V also told Catholics to stay away from Protestant parish churches.',
    'Rome’s Counter-Reformation soon turned local defiance into military danger. <short pause> After England’s failed French expedition in 1562, Spain’s Duke of Alva marched 10,000 tough troops into the nearby Netherlands in 1567.',
    'In November 1568, Elizabeth seized £85,000 in Genoese gold coins bound for Alva’s army. <short pause> Alva hit back by freezing Antwerp’s English cloth market, turning cold suspicion with Spain into open hostility.',
    'Set Puritan gown disputes beside Rome’s orders and northern Catholic gentry. <short pause> Puritans argued over worship while staying loyal to Elizabeth. Catholic defiance grew far deadlier once Alva’s army stood across the Channel.',
    'Look back at Antwerp’s broken church statues. Before 1568, Elizabeth kept both Puritans and Catholics in check through mild fines and selective sackings.',
    'By 1569, three dangers crashed together: Alva’s army in Flanders, the 1566 papal order, and a living Catholic rival. Mary, Queen of Scots had just arrived on English soil.',
  ],
  lesson_1_4: [
    'Step back into Edinburgh in February 1567. How did Mary, Queen of Scots become Elizabeth’s sharpest danger by 1568?',
    'Picture a stark crime-scene sketch where infant Prince James cries out for vengeance for his father. <short pause> In February 1567, Mary’s husband Lord Darnley was strangled after gunpowder blew up his lodging. Soon Mary wed the chief suspect, Bothwell.',
    'At Holyroodhouse, Mary held a bloodline that haunted Elizabeth. <short pause> As Henry VII’s legitimate great-granddaughter, she drew devout Catholics—especially after her marriage to fellow claimant Henry Darnley ended in murder.',
    'Outraged by Mary’s hasty wedding to Bothwell, Protestant Scottish lords seized her and locked her in Lochleven Castle. <short pause> In July 1567 she gave up her crown to baby James VI, leaving her Protestant half-brother Moray as regent.',
    'On 2 May 1568, Mary escaped Lochleven in disguise and raised 6,000 loyal troops. <short pause> Eleven days later, Regent Moray smashed her army at Langside, leaving Mary nowhere to flee except south into England.',
    'Mary crossed the Solway Firth on 16 May 1568, hoping her cousin Elizabeth would restore her throne. <short pause> Instead, Elizabeth held her at Carlisle Castle, then moved her inland to Bolton and Tutbury under tight guard.',
    'At hearings in York and Westminster from late 1568 to early 1569, Moray showed Casket Letters linking Mary to Darnley’s murder. <short pause> Elizabeth ruled nothing proven, refusing to free Mary yet fearing to execute an anointed queen.',
    'Trace Mary’s flight from Holyroodhouse to Lochleven and on to Carlisle. <short pause> Every path carried risk. Freeing Mary invited invasion, and backing her broke Scottish ties. Yet keeping her in England put a match beside dry powder.',
    'Look back at that 1567 murder sketch. By leaving the Casket Letters neither proved nor cleared, Elizabeth kept Mary shamed yet alive under the Earl of Shrewsbury’s watch.',
    'Indefinite prison solved Elizabeth’s short-term dilemma in 1568, yet sparked a nineteen-year crisis. Within months of the York talks ending, northern earls and foreign envoys began plotting to marry Mary and seize the crown.',
  ],
  lesson_2_1: [
    'Step inside Francis Walsingham’s secret code room in 1586. Why did every Catholic plot fail before Mary’s execution in 1587?',
    'Picture coded symbols beside a tiny drawn gallows on an intercepted letter. <short pause> In July 1586, Mary backed Anthony Babington’s murder plot. Spymaster Walsingham’s codebreaker Thomas Phelippes then added a fake note asking for the six assassins’ names.',
    'Rebellion first flared in November 1569. Northern earls Northumberland and Westmorland held illegal Mass in Durham Cathedral with 4,600 men. <short pause> No Spanish ships landed at Hartlepool, so royal troops crushed the rising and hanged 450 rebels.',
    'In April 1570, Pope Pius V issued the Papal Bull Regnans in Excelsis, urging English Catholics to overthrow Elizabeth. <short pause> In 1571, banker Roberto Ridolfi plotted a Spanish landing until Cecil uncovered it and executed the Duke of Norfolk.',
    'Jesuit priest Edmund Campion revived fears in 1580, prompting fierce 1581 laws and £20 monthly recusancy fines. <short pause> In 1583, Francis Throckmorton planned a French Guise invasion until torture broke him, leading to the 1584 Bond of Association.',
    'Once Babington’s beer-barrel letters at Chartley were cracked, Mary faced trial at Fotheringhay Castle on 14–15 October 1586. <short pause> Burghley’s courtroom plan showed an empty English throne, stern commissioners, and Mary cornered for treason.',
    'Elizabeth still stalled over killing a fellow queen until her Privy Council quietly sent out the signed warrant. <short pause> On 8 February 1587, Mary was beheaded at Fotheringhay, ending home plots yet giving Philip II his excuse to invade.',
    'Compare the northern rising’s route with Fotheringhay’s courtroom and scaffold. <short pause> Plotters misjudged ordinary English Catholics, who stayed loyal while Walsingham’s network broke every conspiracy from within.',
    'Look back at Phelippes’s decoded trap. Across eighteen tense years, neither papal orders nor foreign cash united English Catholics behind treason.',
    'Walsingham’s spies, Burghley’s 1581–85 laws, and Protestant loyalty crushed Ridolfi, Throckmorton, and Babington. Executing Mary in 1587 closed the threat at home—only to bring Philip II’s Armada straight towards England.',
  ],
  lesson_2_2: [
    'Sail out into the Pacific Ocean in March 1579. How did sea raids and the Dutch Revolt push England and Spain towards open war?',
    'Picture Francis Drake’s Golden Hind closing fast on a towering Spanish galleon in open water. <short pause> In March 1579, Drake seized the treasure ship Cacafuego packed with twenty-six tons of silver, while Elizabeth quietly shared the spoils.',
    'Spain shut foreign traders out of its American empire through Seville. <short pause> Spanish warships ambushed John Hawkins and Drake at San Juan de Ulúa in 1568. Drake hit back in 1572, seizing £40,000 of Panama silver.',
    'Backed secretly by Elizabeth’s courtiers, Drake sailed round the world from 1577 to 1580 and returned with £400,000 in loot. <short pause> Instead of punishing him, Elizabeth knighted Drake on Golden Hind’s deck in 1581.',
    'Nearer home, Elizabeth’s 1572 ban on Dutch Sea Beggars led rebels to seize Brill and spark the Dutch Revolt. <short pause> To tie down Spanish troops without open war, Elizabeth sent money, volunteers, and the French Duke of Alençon.',
    'From El Escorial palace, Philip II’s grip grew stronger. <short pause> Seizing Portugal in 1580 gave Spain Lisbon’s ocean fleet. Then in July 1584 an assassin shot Dutch leader William of Orange, leaving Protestant Flanders near collapse.',
    'In December 1584, Spain allied with France’s Catholic League at Joinville, while the Duke of Parma starved Antwerp into surrender. <short pause> Cornered at Nonsuch in August 1585, Elizabeth promised direct Dutch help, making war certain.',
    'Compare Seville’s silver fleets with the Sea Beggars and Antwerp’s siege. <short pause> For sixteen years Elizabeth dodged formal war despite Drake’s raids. Once Antwerp fell and France joined Philip, England could stay neutral no longer.',
    'Think back to Golden Hind’s blazing broadsides. Trade rivalry, Drake’s knighthood, and religious fear poisoned every tie between London and Madrid.',
    'Piracy and religion sharpened hostility between 1569 and 1585, yet panic in Flanders lit the fuse. Signing the 1585 Treaty of Nonsuch sent English troops to Holland and triggered full war with Spain.',
  ],
  lesson_2_3: [
    'Step beside Cádiz harbour in April 1587. How did fighting in Holland and at sea shape the outbreak of war before 1588?',
    'Picture thick black smoke pouring from burning Spanish supply ships along Cádiz bay. <short pause> In April 1587, Drake swept into port and sank over thirty vessels. He also torched seasoned oak barrel staves meant for Armada food and water.',
    'Formal war began at Nonsuch Palace in August 1585. Elizabeth pledged 7,400 troops under Robert Dudley, Earl of Leicester. <short pause> Yet she starved his army of cash and sought peace, while Dutch allies wanted full freedom.',
    'In Holland, Leicester’s campaign stalled badly. <short pause> Unpaid English soldiers died hungry outside Zutphen in 1586, and key officers defected to Spain. Even so, stubborn defence kept vital ports like Ostend and Brill out of Parma’s hands.',
    'At sea, Elizabeth first backed Drake’s twenty-five-ship raid across the West Indies in 1585 and 1586. <short pause> Sacking Santo Domingo and Cartagena rattled Spanish banks. Yet those raids only hardened Philip II’s resolve to invade England.',
    'Drake called Cádiz singeing the King of Spain’s beard. Spain was forced to pack food in green timber barrels that soon rotted. <short pause> That vital one-year delay let John Hawkins finish fast, sleek galleons led by Ark Royal.',
    'When Spain’s veteran admiral Santa Cruz died in February 1588, Philip gave the 130-ship Armada to land-general Medina Sidonia. <short pause> His orders were to sail up-Channel and meet Parma’s army. Yet lacking a deep-water Flemish port proved fatal.',
    'Compare Flanders’s muddy sieges with Caribbean raids and Plymouth’s shipyards. <short pause> While Leicester struggled on land, holding Dutch ports pinned down Parma, and Drake’s 1587 strike bought England crucial time at sea.',
    'Look back at Cádiz burning in 1587. Historians note that ruining Spain’s water barrels mattered just as much as sinking thirty ships, spoiling provisions before battle began.',
    'From 1585 to May 1588, land campaigns stalled while naval strikes tipped the scales. With fast race-built galleons ready at Plymouth and Dutch ships watching Dunkirk, Spain’s Armada sailed towards a deadly trap.',
  ],
  lesson_2_4: [
    'Sail into the English Channel in August 1588. Why did Spain’s mighty Armada suffer total defeat off Gravelines?',
    'Picture dense cannon smoke swirling between splintered wooden hulls in rough Channel swells. <short pause> On 8 August 1588, fast English galleons closed to a hundred yards and fired broadsides for eight hours to shatter Spanish order.',
    'Spotted off Cornwall on 29 July, Medina Sidonia’s 130 ships held a tight seven-mile crescent from Plymouth to Calais until 6 August. <short pause> Howard and Drake stayed upwind with the weather gauge, yet inflicted light early damage.',
    'Everything snapped at midnight on 7–8 August off Calais. <short pause> English captains sent eight blazing fireships racing downwind. Fearing floating gunpowder bombs, Spanish crews cut their anchor cables and scattered east into the dark.',
    'Dawn on 8 August caught Spain’s fleet broken off Gravelines. <short pause> Four-wheeled English gun carriages reloaded fast while Spanish guns jammed and shot ran short. Meanwhile, Justin of Nassau’s shallow Dutch boats trapped Parma’s army inside Dunkirk.',
    'Driven north, Medina Sidonia ordered a desperate voyage home around Scotland and western Ireland. <short pause> Fierce summer gales, poor sea charts, and rotten casks wrecked around fifty ships, leaving barely sixty-five survivors.',
    'While invasion fears still lingered, Elizabeth rallied troops at Tilbury, claiming the heart and stomach of a king. <short pause> Her victory medal thanked God’s Protestant wind, lifting national pride even as the Spanish war dragged on until 1604.',
    'Compare the early Channel crescent with Calais’s fireships and the northern storm wrecks. <short pause> Irish rocks sank the most vessels, yet England’s fireships, quick gunnery, and Dutch blockaders had already wrecked Spain’s plan.',
    'Look back at Gravelines’s smoking sea. Victory belonged to many forces: Hawkins’s sleek ships, Howard and Drake’s fireship gamble, Dutch shallow boats, and Philip II’s impossible orders.',
    'Beating the 1588 Armada did not break Spain—war raged sixteen more years. Still, it ended Philip’s invasion dream, saved England’s Protestant Church, and sealed Elizabeth’s lasting fame.',
  ],
  lesson_3_1: [
    'Walk through Southwark’s noisy Bankside before 1588. Who truly gained from Elizabethan schools, printing, and theatres?',
    'Picture timber playhouses and round bear-baiting rings rising just south of London’s city walls. <short pause> Between 1558 and 1588, humanism, Protestantism, and cheap printing boosted schooling and stagecraft—yet social rank decided who took part.',
    'Tradesmen’s sons started at petty schools, chanting letters from wooden hornbooks to read the English Bible. <short pause> Poor labourers still needed children in the fields. By 1603, roughly thirty percent of men—yet only ten percent of women—could read.',
    'Elizabethans opened forty-two new grammar schools in the 1560s, drilling boys in Latin, Greek, and speech from dawn till five. <short pause> Printed books widened middle-rank chances, yet fierce beatings and fees barred poor cottagers.',
    'From grammar schools, richer youths moved on to Oxford—where Elizabeth backed Jesus College in 1571—Cambridge, and London’s Inns of Court. <short pause> Educated Protestant clergy, justices, and MPs transformed how gentry ran local government.',
    'Wealth split leisure sharply too. Nobles played real tennis, hunted deer, and heard lutes inside grand homes like Hardwick Hall. <short pause> Labourers played rough parish football or gambled at bear-baiting and cockfighting rings.',
    'One novelty drew every rank together. London built permanent playhouses: The Red Lion in 1567, The Theatre in 1576, and The Rose in 1587. <short pause> Penny groundlings stood beside gallery lords, though Puritans blamed theatres for crime and plague.',
    'Compare the wooden hornbook, the Tudor classroom, and Bankside’s crowded stage. <short pause> Formal schooling stayed mostly male and fee-paying, lifting merchants and gentry, while playhouses created London’s first shared mass culture.',
    'Look back over Southwark’s bustling riverbank. Schooling clearly grew among merchants and yeomen, driven by humanist learning and Protestant Bible reading.',
    'Even with forty-two new grammar schools and thriving playhouses, wealth and gender still limited opportunity. Most working families stayed unschooled, while poor harvests and rising poverty posed far sterner tests.',
  ],
  lesson_3_2: [
    'Step out into Tudor grain fields during a hard summer. Why did poverty and vagabondage worry Elizabeth’s government so deeply?',
    'Picture weary farmhands resting beneath tall golden wheat on a hot afternoon. <short pause> England’s population jumped from three million to four million under Elizabeth, stretching food tight when closed monasteries no longer offered shelter.',
    'Rich landlords fenced open village strips for profitable sheep pastures—a change called enclosure. <short pause> One shepherd replaced dozens of ploughmen, forcing evicted farm workers onto roads towards Norwich and London in search of work.',
    'Even after Elizabeth restored pure silver shillings, rising prices outpaced daily wages and bad harvests drove bread costs high. <short pause> When disputes with Spain halted Antwerp’s cloth trade in 1568, thousands of English spinners lost work.',
    'Writers like Kent magistrate Thomas Harman in 1567 stirred panic over sturdy beggars faking wounds to trick towns. <short pause> Fearing riots, officials split the deserving sick or elderly poor from supposedly idle vagabonds.',
    'Parliament’s 1572 Vagabonds Act stayed brutal on wandering beggars. It ordered whipping, ear-boring with hot iron, and hanging for repeat offenders. <short pause> Yet the same law forced every parish to collect a compulsory Poor Rate.',
    'Guided by Norwich’s 1570 survey, Parliament passed the 1576 Act for Setting the Poor on Work. Justices of the Peace had to supply wool and hemp. <short pause> Jobless folk earned honest pay, while work-refusers went to houses of correction like Bridewell.',
    'Set falling real wages beside Harman’s beggar pamphlet and Bridewell’s workhouse yard. <short pause> Early Tudor laws blamed poverty on sin alone, whereas 1576 balanced harsh deterrence with parish taxes and paid relief.',
    'Look back at those sun-baked harvest fields. Population growth, sheep enclosure, and the 1568 Antwerp trade slump made old abbey charity powerless.',
    'Though fear of roaming vagabonds kept whippings brutal, Elizabeth’s 1563, 1572, and 1576 laws marked a turning point. Local parish taxes and steady work—not bans alone—now formed the law’s answer to poverty.',
  ],
  lesson_3_3: [
    'Sail out onto rolling Atlantic swells. Why did Elizabethan sailors push trade and daring raids far beyond Europe?',
    'Picture tall oak masts creaking beneath billowing canvas far from safe home ports. <short pause> Once disputes with Spain closed Antwerp’s cloth market, English merchants hunted new buyers across Russia, the Levant, and Spain’s guarded Americas.',
    'Ortelius’s 1570 world atlas fired young gentlemen’s ambition. <short pause> Younger sons blocked from inheriting family land joined merchants chasing silk, spices, and silver—hoping to enrich England while striking Catholic Spain.',
    'Sharper navigation tools turned wild gambles into repeatable voyages. Triangular lateen sails beat headwinds, while astrolabes and log lines tracked latitude and speed. <short pause> Mercator’s 1569 map projection also let captains plot straight ocean bearings.',
    'Joint-stock backers funded Anthony Jenkinson’s 1562 Muscovy trade route through Russia to Persia. <short pause> Meanwhile, John Hawkins dragged England violently into the transatlantic slave trade between 1562 and 1568. He enriched backers before Spain ambushed his fleet at San Juan de Ulúa.',
    'In December 1577, Francis Drake sailed with five ships to raid Spain’s Pacific coast, returning a staggering 4,700 percent profit. <short pause> Cape Horn storms wrecked or turned back four ships, leaving only Golden Hind to plunder unarmed ports.',
    'After repairing in California—calling it New Albion—and buying Moluccan spices, Drake reached Plymouth in September 1580. <short pause> Two-thirds of his crew died, yet £400,000 in treasure proved English skill across every ocean.',
    'Compare the brass astrolabe with Jenkinson’s Russian map and Drake’s Pacific route. <short pause> Better instruments turned lost European cloth sales into worldwide sea power, filling Crown coffers and proving English ships could outrun Spain.',
    'Think back to those towering ocean-going galleons. Tudor voyages brought lasting leaps in maps, ship design, and seamanship, though stained deeply by Hawkins’s slave-trading cruelty.',
    'Even after Drake’s £400,000 triumph in 1580, England still held zero permanent towns overseas. Plundering Spanish bullion proved far easier than keeping settlers alive—a test Walter Raleigh soon faced in Virginia.',
  ],
  lesson_3_4: [
    'Approach North Carolina’s shifting barrier islands in the 1580s. Why did Walter Raleigh’s Virginia colonies fail twice before 1588?',
    'Picture shallow foaming sandbars guarding low pine woods around Roanoke Island. <short pause> Heavy English supply ships struggled to cross narrow inlets without running aground. That coastal hazard helped doom two costly settlements between 1585 and 1588.',
    'Given a royal charter in March 1584, Walter Raleigh was barred from sailing himself. He funded Amadas and Barlowe’s scouting trip instead. <short pause> Returning with Indigenous envoys Manteo and Wanchese, they promised backers timber, dyes, gold, and a base near Spanish fleets.',
    'Raleigh’s 1585 fleet under Ralph Lane carried 107 men—mostly gentlemen soldiers, miners, and apothecaries, with far too few farmers. <short pause> When flagship Tiger hit a sandbank, seawater spoiled seed corn and food before Fort Raleigh was built.',
    'Hungry soldiers soon demanded corn from Chief Wingina’s well-farmed Secotan villages while European germs hit local hosts. <short pause> Settlers ambushed and killed Wingina in June 1586. Soon after, Drake’s passing ships carried every surviving colonist home.',
    'Raleigh tried again in 1587, sending artist John White with around 115 men, women, and children. <short pause> His pilot dumped them on tense Roanoke instead of deep Chesapeake Bay. Then England’s 1588 Armada ban trapped White in London.',
    'Blocked from returning until August 1590, White found Fort Raleigh stripped, empty, and silent. <short pause> Carved cleanly into a wooden post without a distress cross was one word—CROATOAN—pointing south towards friendly Hatteras allies.',
    'Compare Thomas Harriot’s survey report with Secotan’s cornfields and the carved post. <short pause> No single blow sank Roanoke. Too few farmers and Tiger’s wreck starved 1585, Wingina’s murder broke trust, and Spain’s Armada cut 1587’s lifeline.',
    'Look back at those windswept Outer Banks sandbars. Elizabeth saved money for the Spanish war and refused direct Crown funding. Private backers like Raleigh simply lacked the resources to sustain distant colonies.',
    'Elizabeth’s reign ended with zero lasting English settlements in North America. Yet John White’s maps and Thomas Harriot’s surveys taught vital lessons on deep ports, skilled farmers, and diplomacy that guided later settlers.',
  ],
};

function applyEeePhonetics(s) {
  return String(s || '')
    // Roman numerals & titles
    .replace(/Elizabeth I’s/g, 'Elizabeth the First’s')
    .replace(/Elizabeth I's/g, 'Elizabeth the First’s')
    .replace(/Elizabeth I\b/g, 'Elizabeth the First')
    .replace(/Mary I’s/g, 'Mary the First’s')
    .replace(/Mary I's/g, 'Mary the First’s')
    .replace(/Mary I\b/g, 'Mary the First')
    .replace(/Henry VIII’s/g, 'Henry the Eighth’s')
    .replace(/Henry VIII's/g, 'Henry the Eighth’s')
    .replace(/Henry VIII\b/g, 'Henry the Eighth')
    .replace(/Henry VII’s/g, 'Henry the Seventh’s')
    .replace(/Henry VII's/g, 'Henry the Seventh’s')
    .replace(/Henry VII\b/g, 'Henry the Seventh')
    .replace(/Philip II’s/g, 'Philip the Second’s')
    .replace(/Philip II's/g, 'Philip the Second’s')
    .replace(/Philip II\b/g, 'Philip the Second')
    .replace(/James VI\b/g, 'James the Sixth')
    .replace(/Pope Pius V\b/g, 'Pope Pius the Fifth')
    // Currency & big spoken numbers
    .replace(/£300,000/g, 'three hundred thousand pounds')
    .replace(/£400,000 triumph/g, 'four hundred thousand pound triumph')
    .replace(/£400,000/g, 'four hundred thousand pounds')
    .replace(/£85,000/g, 'eighty-five thousand pounds')
    .replace(/£40,000/g, 'forty thousand pounds')
    .replace(/£20\b/g, 'twenty pounds')
    .replace(/8,000/g, 'eight thousand')
    .replace(/9,000/g, 'nine thousand')
    .replace(/10,000/g, 'ten thousand')
    .replace(/7,400/g, 'seven thousand four hundred')
    .replace(/6,000/g, 'six thousand')
    .replace(/4,700/g, 'four thousand seven hundred')
    .replace(/4,600/g, 'four thousand six hundred')
    // Abbreviations & date spans
    .replace(/\bMPs\b/g, 'M Ps')
    .replace(/\bJPs\b/g, 'Justices of the Peace')
    .replace(/1558–88/g, 'fifteen fifty-eight to eighty-eight')
    .replace(/1581–85/g, 'fifteen eighty-one to eighty-five')
    .replace(/1585–88/g, 'fifteen eighty-five to eighty-eight')
    .replace(/1577–80/g, 'fifteen seventy-seven to eighty')
    .replace(/1562–68/g, 'fifteen sixty-two to sixty-eight')
    // Tricky Tudor / European / Indigenous names & terms
    .replace(/Cateau-Cambrésis/g, 'Cat-oh Cam-bray-zee')
    .replace(/via media/gi, 'vee-ah may-dee-ah')
    .replace(/recusancy/gi, 'reck-yoo-zan-see')
    .replace(/recusants/gi, 'reck-yoo-zants')
    .replace(/Burghley’s/g, 'Bur-lee’s')
    .replace(/Burghley/g, 'Bur-lee')
    .replace(/Calais’s/g, 'Cal-ay’s')
    .replace(/Calais/g, 'Cal-ay')
    .replace(/Genoese/g, 'Jen-oh-eez')
    .replace(/Lochleven/g, 'Lock-lee-ven')
    .replace(/\bMoray\b/g, 'Murray')
    .replace(/Regnans in Excelsis/g, 'Reg-nanz in Ex-chel-sis')
    .replace(/Ridolfi/g, 'Ri-dol-fee')
    .replace(/Phelippes’s/g, 'Fill-ips’s')
    .replace(/Phelippes/g, 'Fill-ips')
    .replace(/Fotheringhay’s/g, 'Foth-er-ing-gay’s')
    .replace(/Fotheringhay/g, 'Foth-er-ing-gay')
    .replace(/\bGuise\b/g, 'Geez')
    .replace(/Cacafuego/g, 'Cah-cah-fway-go')
    .replace(/San Juan de Ulúa/g, 'San Hwan day Oo-loo-ah')
    .replace(/Alençon/g, 'Al-on-son')
    .replace(/El Escorial/g, 'El Es-cor-ee-al')
    .replace(/Joinville/g, 'Zhwahn-veel')
    .replace(/Cádiz/g, 'Cah-diz')
    .replace(/Zutphen/g, 'Zut-fen')
    .replace(/Cartagena/g, 'Car-ta-hay-na')
    .replace(/Santa Cruz/g, 'Santa Crooz')
    .replace(/Medina Sidonia’s/g, 'Me-dee-na Si-doh-nee-ah’s')
    .replace(/Medina Sidonia/g, 'Me-dee-na Si-doh-nee-ah')
    .replace(/Gravelines’s/g, 'Grav-leen’s')
    .replace(/Gravelines/g, 'Grav-leen')
    .replace(/Bruegel/g, 'Broy-gel')
    .replace(/Ortelius’s/g, 'Or-tee-lee-us’s')
    .replace(/Ortelius/g, 'Or-tee-lee-us')
    .replace(/Mercator’s/g, 'Mer-kay-ter’s')
    .replace(/Mercator/g, 'Mer-kay-ter')
    .replace(/Moluccan/g, 'Mo-luck-an')
    .replace(/Raleigh’s/g, 'Raw-lee’s')
    .replace(/Raleigh/g, 'Raw-lee')
    .replace(/Roanoke/g, 'Roh-a-noke')
    .replace(/Manteo/g, 'Man-tee-oh')
    .replace(/Wanchese/g, 'Won-cheez')
    .replace(/Wingina’s/g, 'Win-gee-na’s')
    .replace(/Wingina/g, 'Win-gee-na')
    .replace(/Secotan’s/g, 'Sec-o-tan’s')
    .replace(/Secotan/g, 'Sec-o-tan')
    .replace(/CROATOAN/g, 'Croh-a-toh-an')
    .replace(/Croatoan/g, 'Croh-a-toh-an')
    .replace(/Chesapeake/g, 'Chess-a-peek');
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
    const useCastA = lIdx < 4 || lIdx >= 8;
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = expandBritishDatesForSpeech(applyEeePhonetics(text));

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
  console.log('📊 EEE 12-Step Unit Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(`  ${l.lessonId.padEnd(11)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`);
  });

  if (stats.avgWps > 14.5 || stats.maxSentWords > 24 || stats.readingAge > 14.5) {
    throw new Error(`Readability gate failed: avgWps=${stats.avgWps}, maxSent=${stats.maxSentWords}, RA=${stats.readingAge}`);
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 120-beat EEE Cinema JSON (rotating Cast A KT1/KT3 & Cast B KT2).');
}

main();
