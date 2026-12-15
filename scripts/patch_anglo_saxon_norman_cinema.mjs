#!/usr/bin/env node
/**
 * scripts/patch_anglo_saxon_norman_cinema.mjs
 *
 * Updates `data/quick_story_cinema/anglo_saxon_norman.json` (12 lessons, 120 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (works 100% audio-only AND on screen)
 *   - Zero spoken "Source A-F" labels
 *   - 100% Grade 9 spec facts, dates, stats, and causal detail retained
 *   - Rotating Cast A (KT1 & KT3) and Cast B (KT2)
 *   - Resolves 12 b7.image repeats & 2 unregistered image --strict-visuals violations
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'anglo_saxon_norman.json');

const PLOUGH_OLD = '/images/anglo_saxon_norman/l01_b1_saxon_ploughmen_ms.jpg';
const PLOUGH_NEW = '/images/anglo_saxon_norman/l01_b1_cotton_tiberius_plough_c1050.jpg';

const B7_IMAGE_FIXES = {
  lesson_1: '/images/aqa_norman_england/l06_trial_by_ordeal_ms.jpg',
  lesson_2: '/images/anglo_saxon_norman/ki_harold_godwinson_penny.jpg',
  lesson_3: '/images/anglo_saxon_norman/unit_cover_bayeux_hastings_wide.jpg',
  lesson_4: '/images/aqa_norman_england/he_2027_battle_abbey_senlac_ridge.jpg',
  lesson_5: '/images/aqa_norman_england/he_2029_castle_acre_castle.jpg',
  lesson_6: '/images/aqa_norman_england/l10_peterborough_cathedral_nave.jpg',
  lesson_7: '/images/anglo_saxon_norman/l11_b4_domesday_chest_kew.jpg',
  lesson_8: '/images/aqa_norman_england/l11_council_rockingham_king_bishops.jpg',
  lesson_9: '/images/aqa_norman_england/l07_watermill_ms.jpg',
  lesson_10: '/images/aqa_norman_england/he_2029_castle_acre_west_front.jpg',
  lesson_11: '/images/aqa_norman_england/l12_medieval_scriptorium_monk.jpg',
  lesson_12: '/images/aqa_norman_england/he_2028_white_tower_exterior.jpg',
};

const BEATS_BY_LESSON = {
  lesson_1: [
    'Step inside King Edward’s court around 1060. How did one monarch govern two million people without a modern police force?',
    'Picture King Edward holding his sceptre beside a kneeling earl. <short pause> Though pious Edward rarely led armies himself, his crown ran forty shires through writs, geld taxes, and sixty royal silver mints.',
    'Most of England’s two million people worked the land behind ox-ploughs. <short pause> Free ceorls could switch lords, tied peasants owed week-work, and slaves formed one-tenth. Yet any rich ceorl holding five hides could rise to become a warrior thegn.',
    'No medieval rival matched England’s royal reach. <short pause> Clerks sent Old English writs with Edward’s wax seal to every sheriff. Sheriffs gathered geld taxes, called one select fyrd soldier per five hides, and enforced pure silver coins.',
    'Without paid police, neighbours watched each other. <short pause> Every free male aged twelve joined a ten-man tithing and answered the hue and cry. Killers paid wergild to stop blood feuds, while priests tested guilt by hot-iron ordeal.',
    'Power still balanced uneasily between Westminster and local lords. <short pause> Great earls ruled Wessex, Mercia, Northumbria, and East Anglia. They led paid housecarls and kept one-third of shire court fines, so wise kings ruled with Witan consent.',
    'Six thousand farming villages fed busy market burhs like Winchester and London. <short pause> Prized English wool drew foreign silver, while rich bishops sat on the Witan. Yet married English priests angered papal reformers abroad, making wealthy England tempting.',
    'Compare Edward’s sealed writs, Wareham’s earth burh walls, and Saxon parish towers. <short pause> Tight royal tax rules, village policing, and booming wool towns made England rich—yet great earls still held huge regional power.',
    'Look back at Edward’s throne room. No English king owned enough royal land to rule by force alone. Even a strong crown needed trusted earls and the Witan to keep order across the shires.',
    'Around 1060, Anglo-Saxon England was rich, tightly taxed, and well governed from village tithings up to sixty mints. Yet its wealth—and an ageing king’s reliance on rival earls—invited fierce competition for the crown.',
  ],
  lesson_2: [
    'Step into Bayeux in 1064. How did Godwin power, Tostig’s exile, and one oath spark England’s succession crisis?',
    'Picture Harold touching two holy relic chests while Duke William watches closely. <short pause> Norman writers claimed Harold swore freely to back William’s claim to England. English defenders insisted a forced oath held no weight against the Witan.',
    'For a decade, the House of Godwin overshadowed King Edward himself. <short pause> Harold became Earl of Wessex in 1053, while brothers Tostig, Gyrth, and Leofwine held key earldoms. Their family estates earned £7,500 a year—beating the Crown’s £6,000.',
    'Why Harold sailed from Bosham in 1064 stays disputed. <short pause> English writers said he sought hostage kinsmen; Normans claimed Edward sent him to confirm William as heir. Storm winds blew Harold into Ponthieu, where William ransomed him.',
    'Riding against Duke Conan II of Brittany, Harold pulled Normans from quicksand and fought at Dinan. <short pause> William gave him weapons and armour, which Normans saw as feudal duty. Then Harold swore his pledge over Bayeux’s sacred bones.',
    'In October 1065, Godwin unity snapped. <short pause> Southern-born Earl Tostig taxed Northumbria hard, ignored Scottish raids, and murdered local nobles. Two hundred northern thegns seized York for Morcar; refusing civil war, Harold backed Tostig’s exile.',
    'Days after opening Westminster Abbey, childless Edward died on 5 January 1066, naming Harold to guard Queen Edith and England. <short pause> Judging fourteen-year-old Edgar Aethling too young for war, the Witan crowned Harold II the next morning.',
    'Compare Harold’s Breton campaign, Edward’s hasty burial, and next-day coronation. <short pause> Each move made sense inside England. Together, they handed William an oath-breaker, gave Tostig a grudge, and left young Edgar pushed aside.',
    'Think back to Bayeux’s stitched scene. Made for Normans after Hastings, it framed William’s case to Europe. Harold had broken a holy relic vow, winning papal backing for war.',
    'Tostig’s 1065 exile split the Godwin family while Harold’s 1064 oath armed Normandy. Above all, Edward’s childless death left England’s throne open to whichever leader proved strongest in war.',
  ],
  lesson_3: [
    'Watch England’s skies in April 1066. How did twin northern battles leave Harold’s kingdom open to William’s landing?',
    'Picture a fiery comet blazing above pointing crowds while ghost ships haunt Harold’s throne. <short pause> Chroniclers read Halley’s Comet as a sign of doom. Across two seas, two rival warlords were already building fleets.',
    'Four rivals eyed England’s throne in January 1066. <short pause> Crowned on 6 January, Harold II wed Edwin and Morcar’s sister to hold the north. Edgar Aethling lacked troops, William won a papal banner, and Norway’s Harald Hardrada listened to Tostig.',
    'In Normandy, Duke William felled woods to build 700 ships, yet north winds pinned him in port. <short pause> For four months, Harold held England’s fyrd and fleet on the coast. Running short of food, he sent them home on 8 September.',
    'Days later, Harald Hardrada and Tostig sailed 300 longships up the Ouse with 9,000 warriors. <short pause> Rather than hold York’s walls, Earls Edwin and Morcar met them at Gate Fulford on 20 September. Viking flankers trapped their 5,000 English troops in marsh.',
    'Racing 185 miles north in five days, Harold surprised the unarmoured Vikings at Stamford Bridge on 25 September. <short pause> Hardrada and Tostig died beside their banner, and just 24 ships of 300 escaped. Yet fierce fighting bled Harold’s elite housecarls.',
    'While Harold rested 250 miles north in Yorkshire, Channel winds turned south on 27 September. <short pause> Next morning, 700 Norman ships landed unopposed at Pevensey. England had no southern fleet left, and northern earls could not march.',
    'Compare Fulford’s marsh trap, Stamford Bridge’s clash, and Pevensey’s open shore. <short pause> In eight days, Harold crushed Norway’s army yet lost fresh earldom forces and the coastal shield he needed in Sussex.',
    'Look back at Harold’s worried hall. Fighting two trained invasions in three weeks pushed England’s fyrd past breaking point. Yet Stamford Bridge’s miracle tempted Harold to gamble on fast surprise one time too many.',
    'Gate Fulford and Stamford Bridge ended Norwegian hopes forever. Yet they left Harold’s housecarls drained, Edwin and Morcar stranded north, and Sussex wide open to Normandy’s landing.',
  ],
  lesson_4: [
    'Step onto Senlac Ridge on 14 October 1066. Why did Duke William defeat King Harold and win England?',
    'Picture overlapping round shields and two-handed axes braced against charging warhorses. <short pause> Around 7,000 Englishmen stood shoulder to shoulder uphill. Below them, William lined up archers, foot soldiers, and 2,000 mounted knights in three ranks.',
    'Fortifying Pevensey’s Roman walls, William burned Sussex villages inside Harold’s own earldom. <short pause> Ignoring brother Gyrth’s plea to starve the Normans, Harold rushed south on 12 October. His tired men had few archers, and Norman scouts spotted them.',
    'Two armies of roughly 7,000 men each fought on Senlac Hill from nine o’clock. <short pause> Norman arrows bounced off shields while housecarl axes cut down knights. Yet deep saddles and stirrups kept Norman cavalry deadly whenever English ranks cracked.',
    'Around noon, William’s Breton left wing panicked and fled, shouting the Duke was dead. <short pause> Eager fyrdmen broke ranks down the hill, while Harold on foot could not stop them. Lifting his helmet, William rallied knights and cut them down.',
    'Seeing how fast English flanks chased runners, William ordered two faked retreats. <short pause> Shrinking English lines raised shields against high arrows as Gyrth and Leofwine fell. By dusk, King Harold lay slain beneath his banner.',
    'Victory still did not hand William London, where the Witan named teenage Edgar Aethling king. <short pause> Avoiding London Bridge, William seized Winchester’s gold, burned Southwark, crossed at Wallingford, and starved London into surrender at Berkhamsted.',
    'Compare Pevensey’s camp, William’s midday helmet rally, and Harold’s death at dusk. <short pause> Norman archers and cavalry broke the shield wall, yet Harold’s rushed march without northern armies first gave William his chance.',
    'Think back to Senlac’s bloody ridge. William fought on horseback where he could read every wing and turn panic into fake retreats. Fighting on foot beside his banner, Harold could not hold back eager pursuers.',
    'Clever tactics, luck at noon, and Harold’s rushed march won Hastings. Yet it was William’s harsh ring of burned shires around London that forced surviving earls to submit at Berkhamsted.',
  ],
  lesson_5: [
    'Step onto a Norman building site between 1066 and 1068. How did submission, Marcher earls, and castles lock England down?',
    'Picture local workers piling striped earth beneath a timber wall while armed overseers watch. <short pause> Fewer than ten thousand Normans faced two million English people. So William built roughly five hundred motte-and-bailey castles across key crossroads.',
    'At Berkhamsted in December 1066, Edgar Aethling, Edwin, Morcar, and Archbishop Ealdred swore loyalty and gave hostages. <short pause> Crowned at Westminster on Christmas Day, William promised fair rule—yet nervous guards burned nearby homes when loud cheers sounded like revolt.',
    'Calling anyone who fought beside Harold a traitor, William seized Godwin estates to reward barons and raised heavy geld taxes. <short pause> Yet he spared yielding earls, kept London’s trade rights, and took Edwin, Morcar, and Edgar to Normandy as hostages.',
    'When Welsh princes backed Mercian rebels in 1067, William split the border into three Marcher earldoms: Hereford, Shrewsbury, and Chester. <short pause> Friends FitzOsbern, Montgomery, and Hugh d’Avranches held shires tax-free and built border castles without royal permission.',
    'Built fast with forced local labour, motte-and-bailey castles mixed earth and timber skill. <short pause> Villagers dug a deep ditch and piled a five-to-ten-metre motte with a wood tower. A movable bridge linked it to a fenced bailey of stables.',
    'Unlike Saxon burhs sheltering whole towns from Vikings, Norman castles were private forts built to rule locals. <short pause> Clearing 166 houses in Lincoln and 113 in Norwich, thirty mounted knights could patrol twenty miles or retreat behind steep ditches.',
    'Compare Berkhamsted’s oath, Chepstow’s Marcher keep, and Old Sarum’s earthworks. <short pause> Conciliation bought William peaceful breathing room in 1066. Then Marcher freedom and five hundred quick castles gave his few knights firm local control.',
    'Look back at those timber castle builders. Chronicler Orderic Vitalis noted England’s lack of private castles left locals unable to fight small Norman patrols. Flattened English homes under new mottes also stirred bitter anger.',
    'Between 1066 and 1068, William mixed lawful crown promises with Marcher border earls and five hundred castles. Yet heavy geld taxes and harsh regents soon pushed conquered shires into fierce rebellion.',
  ],
  lesson_6: [
    'Picture York’s steep castle mound between 1068 and 1071. Why did four years of Anglo-Saxon rebellions all end in defeat?',
    'Two tall earth mottes rose over York’s rooftops to guard England’s northern capital. <short pause> Raised in timber in 1068, they were rebuilt after rebels killed 3,000 Normans in 1069. York’s forts showed William’s iron will to hold the north.',
    'Angry at steep geld taxes and harsh regents, walled Exeter rallied behind Harold’s mother Gytha in early 1068. <short pause> Calling out English fyrd troops beside knights, William dug under Exeter’s walls. He then offered soft terms while building Rougemont Castle.',
    'That summer, shrinking earldoms and a broken marriage pledge pushed Earls Edwin and Morcar into revolt with Edgar Aethling. <short pause> Marching fast north to raise Warwick Castle, William broke their nerve. Both brothers gave up before one fight.',
    'Worse danger struck in 1069 as Durham folk burned Norman earl Robert Cumin alive. Soon King Sweyn Estrithson’s 240 Danish ships joined Edgar Aethling. <short pause> Rebels wiped out York’s garrison, yet William quietly paid Sweyn silver to sail home.',
    'In 1070–71, landless thegn Hereward the Wake joined Danes to loot Peterborough Abbey. He then held the marshy Isle of Ely with Morcar. <short pause> Norman siege roads sank in peat until local monks showed William’s men secret paths.',
    'Across four stormy years, English rebels lacked one shared plan. Exeter fought alone, Edwin and Morcar stalled, and Danes left once paid silver. <short pause> When Earl Edwin was killed fleeing north in 1071, native English resistance died.',
    'Compare Exeter’s soft surrender, York’s Danish payout, and Ely’s betrayed marsh camp. <short pause> At each crisis, William switched smoothly between mercy, silver bribes, rapid castles, and winter forced marches.',
    'Think back to York’s steep mound. Calling southern English fyrdmen to crush Exeter proved locals still followed regional ties. Meanwhile, Danish kings cared far more for silver coin than crowning Edgar Aethling.',
    'Local splits, greedy Danish fleets, and William’s fast shifts crushed English revolt by 1071. Yet the harshest price of that northern war was already burned across Yorkshire.',
  ],
  lesson_7: [
    'Open Yorkshire’s Domesday pages from 1086. How did the Harrying of the North and land seizures secure William’s throne?',
    'Neat Latin lines and red pen marks record the grim aftermath of 1069–70. <short pause> Sixteen years after William’s winter raids, around sixty per cent of Yorkshire land stayed wasta, or empty waste. Eighty thousand fewer people lived there than in 1066.',
    'Furious over York’s killings and unable to catch hill rebels, William bribed Denmark’s fleet and marched north in winter 1069–70. <short pause> Troops burned barns, killed plough-oxen, and torched spring seed-corn. William then wore his crown in ruined York on Christmas Day.',
    'Even pro-Norman writer Orderic Vitalis slammed this cruelty, claiming over 100,000 starved. <short pause> Families ate horses, sold themselves as slaves, or begged at Evesham Abbey. Broken by hunger, Northumbria stayed quiet as Norman lords took northern estates.',
    'Across England, revolts sparked sweeping land theft. <short pause> Four thousand Saxon thegns gave way to roughly 190 Norman tenants-in-chief holding grouped castleries. By 1086, under five per cent of England’s land value stayed in English hands.',
    'William also changed English land law. <short pause> Under Edward, nobles owned permanent charter bookland; under William, the King owned every acre. Barons held land only conditionally, heirs paid stiff reliefs, and treason meant instant loss.',
    'Terror alone never ruled for twenty-one years. <short pause> William toured shires endlessly and held three grand crown-wearings yearly at Winchester, Westminster, and Gloucester. He kept sealed writs working and stamped his crowned head onto every penny.',
    'Compare Yorkshire’s burned map, Warwickshire’s Norman fiefs, and William’s silver coins. <short pause> Famine broke northern defiance in 1070, and land law tied every heir to the Crown. Meanwhile, royal pomp dressed conquest as lawful English kingship.',
    'Look back at Domesday’s ink entries. Scholars still debate how much Yorkshire waste came from William’s winter raids versus Scottish raids. Yet the political effect was clear: northern rebellion ended forever.',
    'Between 1069 and 1087, scorched earth crushed English revolt. At the same time, conditional land tenure meant future threats to William’s crown would come from his own barons.',
  ],
  lesson_8: [
    'Step beneath Norwich Castle in 1075. Why did William’s own earls rebel, and why did his government hold firm?',
    'Tall limestone walls now crown Norwich’s steep ditch where timber stood in 1075. <short pause> Inside that fort, newlywed Countess Emma held out for three months while husband Ralph de Gael sought Danish help. She won fair terms before surrender.',
    'Unlike earlier English revolts, 1075 began inside William’s own top circle while he stayed in Normandy. <short pause> Angry at shrunk lands and meddling sheriffs, Roger de Breteuil wed Emma to East Anglia’s Ralph at Exning. They soon drew in Saxon Earl Waltheof.',
    'Losing his nerve, Waltheof told Regent Archbishop Lanfranc the whole plot. <short pause> Lanfranc urged Waltheof to seek royal pardon, banned Roger from the Church, and warned castle guards. Bishop Wulfstan and Sheriff Urse led the English fyrd to block the Severn.',
    'Prince Cnut’s 200 Danish ships reached England too late, looting York Minster before sailing home. <short pause> Normans rarely killed peers, so Roger got life in jail and Bretons were blinded. Yet England’s last Saxon earl, Waltheof, was beheaded on 31 May 1076.',
    'Crucially, English townsfolk and bishops fought beside Bishop Odo to beat Ralph near Cambridge. <short pause> Ordinary communities backed Lanfranc’s royal law over baronial war. Leaving Hereford and East Anglia empty, William shrank great earldoms for good.',
    'Compare 1068–71 with 1075: earlier English revolts forced wintry royal marches. <short pause> In 1075, castles, sheriffs, and Lanfranc beat two earls before William even boarded a ship. England saw zero revolts from 1076 to 1087.',
    'Compare Lanfranc’s quick regency, Waltheof’s Crowland grave, and peaceful maps from 1076 to 1087. <short pause> Betrayed from inside and blocked by English fyrdmen, the earls’ revolt proved William’s system ran smoothly even in his absence.',
    'Think back to Norwich’s steep castle. Ironically, the 1075 earls rebelled because royal sheriffs and castle commanders were cutting noble power. Yet their defeat gave William the perfect excuse to end East Anglia and Hereford’s earldoms altogether.',
    'Waltheof’s confession, English fyrd loyalty, and Lanfranc’s swift regency crushed the 1075 revolt. Eleven peaceful years followed, letting William rule England firmly from across the Channel.',
  ],
  lesson_9: [
    'Step into William’s court. How did Norman feudalism and old Saxon institutions forge a stronger royal state?',
    'Picture William holding his upright sword between half-brothers Odo and Robert of Mortain. <short pause> Keeping one-fifth of England as royal demesne, the King stood atop a strict feudal pyramid. Around 190 tenants-in-chief held land directly from him.',
    'Every baron and abbot knelt bareheaded in homage to swear loyalty to William. <short pause> For their fiefs, tenants-in-chief owed mounted knights, wise counsel, and cash reliefs on inheritance. Any disloyalty triggered total forfeiture of every estate.',
    'Tenants-in-chief owed roughly 5,000 knights, each serving forty unpaid days a year with horse and mail. <short pause> To fund them, barons squeezed free ceorls down from forty per cent to twelve per cent into tied villeins owing unpaid week-work.',
    'Breaking up giant earldoms like Wessex and Mercia, William curbed barons and scattered their manors across shires. <short pause> Whenever war pulled William to Normandy, trusted regents—above all Archbishop Lanfranc after 1075—ran England cleanly through sealed writs.',
    'By 1071, tough Normans like Urse d’Abetot and Picot replaced English shire reeves. <short pause> With earls shrunk and church courts split off, the Norman sheriff stood supreme. Sheriffs held castles, enforced writs, and pocketed spare tax cash.',
    'Cleverly, William kept Saxon hundred courts, tithings, hue and cry, heavy geld, and pure PAXS pennies. <short pause> Yet he added Latin writs, eldest-son inheritance, trial by battle, and a heavy 46-mark murdrum fine whenever a Norman died secretly.',
    'Compare London’s stone keep, knightly chessmen, and Lincoln’s silver penny. <short pause> Norman rule neither swept English law away nor left it intact. William grafted feudal loyalty onto Europe’s sharpest royal tax machine.',
    'Look back at William’s raised sword. Villagers still knew tithings and ox-ploughs. Yet Domesday records in Cambridgeshire show free ceorls dropping from nine hundred to two hundred as lords demanded harsher week-work.',
    'Norman feudalism crushed peasant freedom and lifted French-speaking barons to power. Yet by keeping Saxon sheriffs, geld, and coinage under firm royal command, William built a far stronger English state.',
  ],
  lesson_10: [
    'Step beneath Durham’s stone arches. How did Lanfranc’s Church reforms and French culture transform Norman England?',
    'Tall carved stone piers tower down Durham’s nave in bold Norman style. <short pause> From 1070 on, Normans matched castles with grand stone cathedrals. They replaced native leaders until only pious Bishop Wulfstan of Worcester stayed English by 1080.',
    'After papal envoys sacked Stigand in 1070, Italian scholar Lanfranc became Archbishop of Canterbury. <short pause> Claiming rank over York, Lanfranc banned buying church posts, priest marriages, and mixed trials. He named archdeacons and created separate Church courts in 1076.',
    'At the 1075 Council of London, Lanfranc moved rural Saxon bishoprics into walled cities like Lincoln, Norwich, and Old Sarum. <short pause> Norman builders tore down old Saxon minsters to raise huge stone abbeys and Cluniac priories like Lewes.',
    'Because bishops held a quarter of England’s land as knight-owing barons, William kept strict grip over Church power. <short pause> He picked bishops himself, checked Church rulings, and in 1080 paid Peter’s Pence while flatly refusing fealty to Pope Gregory VII.',
    'Proudly French, Norman nobles flaunted stone halls, hawking, deer hunts, and chivalry—ransoming captured knights instead of killing them. <short pause> Latin replaced Old English on writs after 1070, while spoken French ruled castles over an unwritten peasant tongue.',
    'No career showed Norman ambition like Bishop Odo of Bayeux. <short pause> Made Earl of Kent worth £3,000 a year, Odo ordered the Bayeux Tapestry yet robbed Church lands. When Odo hired knights in 1082 to seize Rome, William jailed him.',
    'Compare Winchester’s stone arches, Castle Acre’s Cluniac front, and Odo’s Pevensey feast. <short pause> Lanfranc tightened Church discipline and remade England’s skyline, yet William made sure neither Pope nor half-brother ever outranked the English throne.',
    'Think back down Durham’s vast nave. Latin charters and French bishops transformed cathedrals and abbey life. Still, poor parish priests kept speaking Old English, and many village clergy quietly kept their wives.',
    'Lanfranc’s reforms and French noble culture reshaped England’s Church, language, and stone skylines. Yet by refusing papal fealty and jailing Bishop Odo, William kept crown supremacy intact above both.',
  ],
  lesson_11: [
    'Open Great Domesday Book in 1086. Why did William impose the Forest Laws and order England’s greatest survey?',
    'Neat ink columns compare every manor’s value before 1066 and in 1086. <short pause> Sparked by a Danish invasion scare in 1085, royal teams toured seven circuits. They left a written judgement with no appeal that English folk called Domesday.',
    'Before counting farms, William carved out huge legal hunting zones called royal Forest. <short pause> Around 1079, he cleared roughly thirty hamlets in Hampshire’s New Forest. Strict laws guarded deer and woods—banning bows, tree cutting, and unclipped dogs.',
    'Robbed of firewood and pasture, locals risked blinding for killing a royal stag. Chroniclers sighed William loved tall deer like a father. <short pause> Yet Forest fines poured steady silver into Winchester and checked even Norman barons.',
    'When King Knut IV of Denmark threatened war in 1085, William hired costly troops and called Domesday at Gloucester. <short pause> Outsider teams toured seven circuits, swearing local priests, reeves, three Frenchmen, and three Englishmen on each manor.',
    'For money, Domesday ended unfair tax breaks and revealed richer estates, boosting geld and feudal reliefs. <short pause> In law, mixed English-French juries settled twenty years of sheriff land grabs in special clamores notes without appeal.',
    'For war, Domesday counted how many soldiers every estate could fund—even after mutineers killed Knut IV in July 1086. <short pause> On 1 August at Old Sarum, William took the Oath of Salisbury, tying sub-tenant knights directly to him.',
    'Compare the New Forest’s strict woods, Domesday’s bound books, and a medieval scribe at work. <short pause> Together they turned royal forests into steady income, locked land titles in ink, and bound every warrior to the King.',
    'Look back at Great Domesday’s thick pages. Leaving out London, Winchester, and the far north, one Winchester scribe distilled seven circuits into one book. He turned a war scare into a lasting royal title deed.',
    'Domesday Book began as an urgent tax and defence check in 1085. Yet by fixing land claims for good alongside the Oath of Salisbury, it handed William total royal control.',
  ],
  lesson_12: [
    'Step beside William’s tomb at Caen. Why did his death in 1087 trigger the barons’ rebellion of 1088?',
    'A plain marble slab marks Caen’s abbey floor where servants robbed William’s deathbed and fires marred his funeral. <short pause> Normandy went to eldest son Robert Curthose and England to William Rufus. Barons holding lands in both realms faced a hard choice.',
    'Born out of wedlock around 1028, William survived murdered guardians to forge iron will and lifelong love for Queen Matilda. <short pause> His 1087 praise noted safe roads and daily faith. Yet chroniclers slammed his greed, Forest cruelty, and refusal to share power.',
    'William refused to give eldest son Robert Curthose castles or cash, snapping he would not undress before bed. <short pause> After Rufus and Henry dumped foul water on Robert in 1077, Robert rebelled. He even unhorsed his hidden father at Gerberoy in 1079.',
    'Hurt while burning Mantes in July 1087, sixty-year-old William died at Rouen on 9 September, freeing Odo reluctantly. <short pause> Leaving Normandy to Robert and £5,000 silver to Henry, he sent Rufus to Lanfranc. Rufus seized Winchester’s gold and Westminster’s crown on 26 September.',
    'Refusing to serve two warring brothers, freed Bishop Odo rallied six of England’s ten richest barons at Easter 1088, including Robert of Mortain. <short pause> As Odo and Mortain held Rochester and Pevensey, Rufus won over Roger de Montgomery and called the fyrd.',
    'Vowing lower taxes, fair laws, and softer Forest rules, Rufus drew Lanfranc, Wulfstan, and 30,000 fyrdmen. <short pause> English ships sank Robert’s vanguard while Robert stayed in Normandy. Starved Pevensey and Rochester fell, and jeering English horns drove banished Odo out.',
    'Compare Robert Curthose’s delay, Rochester’s starved castle, and London’s looming White Tower. <short pause> Rufus grabbed Winchester’s gold first, rallied bishops and English levies with promises, and picked off lone castles while Robert never sailed.',
    'Think back to Caen’s quiet abbey. Chronicler Orderic Vitalis wrote that 30,000 Englishmen cheered at Rochester to hang traitor Odo. Native bishops and fyrdmen helped save William’s dynasty, even though Rufus soon broke his tax vows.',
    'William Rufus kept the throne in 1088 through speed, Lanfranc’s backing, English fyrd support, and Robert Curthose’s delay. Norman rule stayed firmly rooted in England past the Conqueror’s grave.',
  ],
};

function applyAngloSaxonNormanPhonetics(s) {
  return String(s || '')
    .replace(/wergild/gi, 'were-gild')
    .replace(/Harold II’s/g, 'Harold the Second’s')
    .replace(/Harold II's/g, 'Harold the Second’s')
    .replace(/\bHarold II\b/g, 'Harold the Second')
    .replace(/William I’s/g, 'William the First’s')
    .replace(/William I's/g, 'William the First’s')
    .replace(/\bWilliam I\b/g, 'William the First')
    .replace(/\bConan II\b/g, 'Conan the Second')
    .replace(/\bGregory VII\b/g, 'Gregory the Seventh')
    .replace(/\bKnut IV\b/g, 'Canute the Fourth')
    .replace(/\bCnut\b/g, 'Canute')
    .replace(/£7,500/g, 'seven thousand five hundred pounds')
    .replace(/£6,000/g, 'six thousand pounds')
    .replace(/£5,000/g, 'five thousand pounds')
    .replace(/£3,000/g, 'three thousand pounds')
    .replace(/\b1069[–-]70\b/g, '1069 to 1070')
    .replace(/\b1070[–-]71\b/g, '1070 to 1071')
    .replace(/\b1068[–-]71\b/g, '1068 to 1071')
    .replace(/\b1076[–-]87\b/g, '1076 to 1087')
    .replace(/\b1066[–-]87\b/g, '1066 to 1087')
    .replace(/\b1066[–-]88\b/g, '1066 to 1088')
    .replace(/\bgeld\b/g, 'gueld')
    .replace(/\bGeld\b/g, 'Gueld')
    .replace(/\bceorls\b/g, 'churls')
    .replace(/\bceorl\b/g, 'churl')
    .replace(/\bthegns\b/g, 'thanes')
    .replace(/\bthegn\b/g, 'thane')
    .replace(/\bfyrdmen\b/g, 'feerd-men')
    .replace(/\bfyrd\b/g, 'feerd')
    .replace(/\bWitan\b/g, 'Wit-an')
    .replace(/\bburhs\b/g, 'burras')
    .replace(/\bburh\b/g, 'burra')
    .replace(/\bAethling\b/g, 'Eth-el-ing')
    .replace(/\bwasta\b/g, 'wass-ta')
    .replace(/\bdemesne\b/g, 'de-main')
    .replace(/\bPAXS\b/g, 'Paks')
    .replace(/\bmurdrum\b/g, 'mur-drum')
    .replace(/\bclamores\b/g, 'cla-mor-ays')
    .replace(/\bDomesday\b/g, 'Doomsday')
    .replace(/\bTostig\b/g, 'Tos-tig')
    .replace(/\bGyrth\b/g, 'Gurth')
    .replace(/\bLeofwine\b/g, 'Leh-off-win')
    .replace(/\bBosham\b/g, 'Boz-am')
    .replace(/\bPonthieu\b/g, 'Pon-tyoo')
    .replace(/\bHardrada\b/g, 'Har-drah-da')
    .replace(/\bSenlac\b/g, 'Sen-lak')
    .replace(/\bEaldred\b/g, 'Eeld-red')
    .replace(/\bFitzOsbern\b/g, 'Fits-Os-bern')
    .replace(/Hugh d[’']Avranches/g, 'Hugh dav-rahnsh')
    .replace(/\bGytha\b/g, 'Gith-a')
    .replace(/Sweyn Estrithson/g, 'Swain Es-trith-son')
    .replace(/\bSweyn\b/g, 'Swain')
    .replace(/\bHereward\b/g, 'Herra-wud')
    .replace(/Ralph de Gael/g, 'Ralph de Gahl')
    .replace(/Roger de Breteuil/g, 'Roger de Bre-toy')
    .replace(/\bWaltheof\b/g, 'Wal-thee-off')
    .replace(/\bLanfranc\b/g, 'Lan-frank')
    .replace(/\bOdo\b/g, 'Oh-doh')
    .replace(/Urse d[’']Abetot/g, 'Urse dab-e-toh')
    .replace(/\bStigand\b/g, 'Stig-and')
    .replace(/\bCaen\b/g, 'Kahn')
    .replace(/\bCurthose\b/g, 'Curt-hose')
    .replace(/\bGerberoy\b/g, 'Zher-bwa')
    .replace(/\bMantes\b/g, 'Mahnt')
    .replace(/\bRouen\b/g, 'Roo-on');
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

function fixImagePath(p) {
  return p === PLOUGH_OLD ? PLOUGH_NEW : p;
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
    if (lesson.cover?.image) {
      lesson.cover.image = fixImagePath(lesson.cover.image);
    }

    // Cast A on KT1 (lesson_1..4) & KT3 (lesson_9..12); Cast B on KT2 (lesson_5..8)
    const useCastA = lIdx < 4 || lIdx >= 8;
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = expandBritishDatesForSpeech(applyAngloSaxonNormanPhonetics(text));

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
        image: fixImagePath(b.image),
      };
      if (nextBeat.midImage) {
        nextBeat.midImage = fixImagePath(nextBeat.midImage);
      }
      if (Array.isArray(nextBeat.compareImages)) {
        nextBeat.compareImages = nextBeat.compareImages.map((ci) => ({
          ...ci,
          src: fixImagePath(ci.src),
        }));
      }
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
  console.log('📊 Anglo-Saxon & Norman 12-Step Unit Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(`  ${l.lessonId.padEnd(10)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`);
  });

  if (stats.avgWps > 14.5 || stats.maxSentWords > 24 || stats.readingAge > 14.5) {
    throw new Error(`Readability gate failed: avgWps=${stats.avgWps}, maxSent=${stats.maxSentWords}, RA=${stats.readingAge}`);
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 120-beat Anglo-Saxon & Norman Cinema JSON (rotating Cast A KT1/KT3 & Cast B KT2).');
}

main();
