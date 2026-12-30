#!/usr/bin/env node
/**
 * scripts/patch_richard_and_john_cinema.mjs
 *
 * Updates `data/quick_story_cinema/richard_and_john.json` (12 lessons, 120 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (works 100% audio-only AND on screen)
 *   - Zero spoken "Source A-F" labels
 *   - 100% Grade 9 spec facts, dates, stats, and causal detail retained
 *   - Rotating Cast A (KT1 & KT3) and Cast B (KT2)
 *   - Resolves 12 b7.image hero-reuse --strict-visuals violations & 5 number-sync notes
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'richard_and_john.json');

const B7_IMAGE_FIXES = {
  lesson_1: '/images/richard_and_john/unit_cover_richard_john_ms.jpg',
  lesson_2: '/images/richard_and_john/l08_src_b_caen_castle_normandy.jpg',
  lesson_3: '/images/richard_and_john/l01_src_a_richard_i_silver_penny.jpg',
  lesson_4: '/images/richard_and_john/kt1_cover_three_estates_ms.jpg',
  lesson_5: '/images/richard_and_john/l06_b2_siege_of_acre_ms.jpg',
  lesson_6: '/images/richard_and_john/l05_b3_crusaders_embarking_ms.jpg',
  lesson_7: '/images/richard_and_john/l08_b2_gisors_castle_normandy.jpg',
  lesson_8: '/images/richard_and_john/l03_banner_dover_castle_great_tower.jpg',
  lesson_9: '/images/richard_and_john/l01_src_c_salisbury_chapter_house.jpg',
  lesson_10: '/images/richard_and_john/l11_b4_rochester_castle_keep.jpg',
  lesson_11: '/images/richard_and_john/l10_b1_bramber_medieval_castle.jpg',
  lesson_12: '/images/richard_and_john/l08_b4_chinon_castle_loire.jpg',
};

const BEATS_BY_LESSON = {
  lesson_1: [
    'Step inside Canterbury Cathedral around 1189. How did feudal loyalty and the medieval Church hold England together?',
    'Picture Canterbury’s soaring stonework, the seat of England’s richest churchmen. <short pause> Around 1189, society rested on two pillars. Every acre belonged to the king in a feudal pyramid, while the Church ruled daily faith from cradle to grave.',
    'No baron owned English land outright. <short pause> Roughly two hundred tenants-in-chief knelt bareheaded in homage before the king. They clasped his hands and swore lifelong loyalty for vast fiefs, supporting 5,000 knight’s fees across the realm.',
    'Each knight’s fee owed forty days of unpaid combat and castle-guard duty. <short pause> Peasant villeins did two or three days of unpaid week-work to fund knights’ horses and armour. Yet kings increasingly took scutage cash to hire paid mercenaries.',
    'Two royal weapons kept proud barons in check. <short pause> Primogeniture passed whole estates to the eldest son so knight quotas held firm. Meanwhile, treason triggered forfeiture, stripping rebels of every castle while the Crown kept one-fifth of English land.',
    'Even so, no king ruled human souls alone. <short pause> The Church owned one-fifth of English farmland, gathered ten per cent tithes, and trained Latin clerks. Priests warned sinners of Purgatory and claimed bishops answered first to Rome.',
    'From Dover’s cliffs north to York and Carlisle, feudal oaths and parish altars worked together. <short pause> While a king defended the realm and respected custom, lords and clergy kept shire life steady.',
    'Compare kneeling homage, silver scutage pennies, and monastic scriptoria. <short pause> Peasant grain paid for knights, shield-money bought mercenaries, and literate churchmen wrote royal writs while guarding salvation.',
    'Think back to Canterbury’s stone arches. Feudal landholding and Church faith steadied two million people across 5,000 fees. Yet that order broke down fast if a king bullied barons or defied bishops.',
    'This system served warrior King Richard well because he respected loyal lords. Once King John stretched feudal dues and fought Pope Innocent III, that ancient pyramid cracked toward revolt.',
  ],
  lesson_2: [
    'Step inside Winchester Cathedral in 1189. Why did Richard inspire fierce loyalty while John’s succession haunted his reign?',
    'Picture crowned brothers walking down Winchester’s tall limestone nave. <short pause> Holy chrism oil marked a king as God’s earthly deputy. In return, he swore three coronation vows: protect the Church, uphold justice, and crush evil.',
    'Richard I took those oaths at Westminster in September 1189 as Henry II’s clear heir. <short pause> Released from captivity, his sixty-seven-year-old mother Eleanor of Aquitaine rallied the shires. Richard spent barely six months in England as king.',
    'Chroniclers grumbled that Richard joked he would sell London to pay for his Crusade. <short pause> Even so, nobles admired him. Fearless in battle, generous to allies, and even forgiving toward treacherous brother John in 1194, Richard fitted medieval chivalry.',
    'When a crossbow bolt killed Richard at Châlus in April 1199, law clashed with power. <short pause> Twelve-year-old Arthur of Brittany was elder brother Geoffrey’s son. Yet Hubert Walter, William Marshal, and Eleanor backed grown brother John for the crown.',
    'John’s finest military moment soon turned into his darkest stain. <short pause> Racing eighty miles to seize Arthur at Mirebeau in 1202, John starved twenty-two captive knights at Corfe. Arthur vanished at Falaise and Rouen around Easter 1203, likely murdered.',
    'John worked tirelessly in royal law courts and administration. <short pause> Yet he never washed away Arthur’s blood. Distrusting every baron, he seized noble children as hostages, driving lords across Anjou, Normandy, and England into dread.',
    'Compare Richard’s Great Seal with Rouen’s tower and Corfe’s grim ruins. <short pause> Kingship hung on trust. Richard’s fame excused long absences, while starving prisoners and killing a nephew ruined John’s moral standing.',
    'Look back at Winchester’s stone aisle. Both Plantagenet brothers wore the same sacred crown and swore identical oaths. Yet medieval subjects forgave heavy taxes to a brave Lionheart far more easily than broken faith under John.',
    'By Easter 1203, dark rumours from Rouen had shattered John’s support on both sides of the Channel. He now stood exposed to King Philip II of France and angry English barons.',
  ],
  lesson_3: [
    'Stand beside Dover’s limestone keep between 1189 and 1216. How did royal government work without Richard, then under John?',
    'Picture Dover’s cliff-top fortress where unpopular regent William Longchamp tried to flee in 1191. <short pause> After Longchamp angered the earls, Richard chose Archbishop Hubert Walter. Hubert ran absent England calmer and more profitably than any ruler before him.',
    'Hubert Walter, and later Justiciar Geoffrey FitzPeter, governed through steady routine. <short pause> After Normandy fell in 1204, John stayed in England for 660 days and more across his shires. He sat in law courts and watched officials closely.',
    'Clerks notched wooden tally sticks and logged every penny on Exchequer Pipe Rolls. <short pause> John also launched permanent Charter, Patent, and Close Rolls. Yet sheriffs bought offices or came from Poitou, squeezing locals to make a profit.',
    'To replace lost Norman taxes, John turned feudal rights into weapons. <short pause> He demanded eleven heavy scutages and charged earls 7,000 to 20,000 marks to inherit or marry. Nobles watched ancient customs harden into sheer extortion.',
    'John’s 1205 recoinage improved silver purity, and poor people praised his swift royal justice. <short pause> Meanwhile, the 1207 Thirteenth tax raised £60,000 for Corfe’s vaults. Yet huge Exchequer tally debts trapped proud northern barons into forced obedience.',
    'From Winchester’s treasury north to Lincoln and York, John’s clerks left no shire uncounted. <short pause> His mastery of written records meant England’s elite felt the royal squeeze everywhere at once.',
    'Compare notched Pipe Rolls, Corfe’s stone vaults, and John’s silver pennies. <short pause> Richard’s ministers raised vast sums quietly through trust. John built lasting Chancery archives, yet burned political goodwill by squeezing nobles face-to-face.',
    'Think back to Dover’s tall tower. Royal government grew far sharper between 1189 and 1216. Yet when an unpopular king stayed inside England driving forest fines and scutages, he had no absentee shield to blame.',
    'John proved a present king could pack silver chests faster than ever before. Yet turning royal law into unpredictable extortion slowly destroyed his crown’s support.',
  ],
  lesson_4: [
    'Step beneath York’s steep castle mound around 1190. How did village peasants, chartered towns, and English Jews experience this era?',
    'Picture York’s steep earthwork mound rising above crowded timber lanes. <short pause> Around ninety per cent of people laboured in quiet farming villages. Meanwhile, chartered market towns and small Jewish communities inside cathedral cities lived very different lives.',
    'Across nine-tenths of England, life followed the harvest calendar. <short pause> Villages farmed three open fields of wheat, barley, and fallow land. Tied villeins ate pottage stew, paid to use the lord’s watermill, and owed unpaid harvest boon-work.',
    'Inside walled boroughs like York, Lincoln, or London, feudal chains loosened. <short pause> Buying royal charters let townsmen elect mayors, hold town courts, and form merchant guilds. Any runaway peasant living unclaimed for a year and a day won freedom.',
    'Barred from Christian guilds and land, small Jewish communities worked in finance because Church law banned Christian usury. <short pause> As royal wards, they had no local allies. In March 1190, crusading fury and noble debt drove 150 York Jews to die atop Clifford’s Tower.',
    'Because rioters burned Jewish loan deeds in York Minster, Richard set up locked Archae chests in 1194 to guard tax records. <short pause> Under John, royal greed turned brutal. In 1210 he demanded the 66,000-mark Bristol Tallage, jailing families and seizing estates.',
    'The gap between Christian burghers and Jewish neighbours could hardly be wider. <short pause> Townsmen bought royal charters protecting permanent market rights. By contrast, Jewish lenders lost legal shelter whenever the Crown craved fast silver.',
    'Compare rural ox-ploughs, York’s timber markets, and medieval stone houses. <short pause> Villages stayed tied to the seasons and towns grew freer, while Anglo-Jewry faced deadly danger between angry debtors and royal tax collectors.',
    'Look back over York’s rooftops. Cash from busy towns helped fund Plantagenet armies. Yet whenever indebted knights or desperate kings struck out, vulnerable minority families paid first.',
    'Even worse, once John crushed Anglo-Jewry in 1210, he seized their unpaid noble bonds himself. Indebted northern barons now hated the king directly, helping spark rebellion.',
  ],
  lesson_5: [
    'Stand outside London’s Temple Church in 1188. Why did thousands take the red cross, and how did Richard build his crusading army?',
    'Picture the round stone church built by the Knights Templar to echo Jerusalem’s Holy Sepulchre. <short pause> Medieval Christians saw a crusade as armed pilgrimage. Fighting to free Christ’s tomb earned Pope Gregory VIII’s plenary indulgence, wiping away every sin.',
    'Shock swept Europe after Sultan Saladin crushed the crusaders at Hattin in July 1187. <short pause> Archbishop Baldwin toured Wales winning three thousand recruits. England also levied a ten-per-cent Saladin Tithe on goods and income to fund the host meeting at Vézelay.',
    'Richard took the cross in late 1187, before he even became king. <short pause> Deep faith blended smoothly with royal pride. Defeating a famed commander like Saladin promised eternal salvation and unmatched glory across Europe.',
    'No ragged crowd marched under Richard’s banner. <short pause> Around 17,000 soldiers, bowmen, and sailors boarded over one hundred hired supply ships to dodge dangerous land routes. Heavy knights, Welsh archers, Genoese crossbowmen, engineers, and paid clerks all served for steady wages.',
    'Warrior monks of the Templars and Hospitallers brought vital local knowledge of Syria. <short pause> At Chinon, Richard issued harsh fleet laws: killers were tied to their victims and thrown overboard, keeping tough troops disciplined.',
    'Cash powered faith at every step. <short pause> Draining England through the Saladin Tithe and 1189 office sales, Richard bought grain, timber, siege engines, and sea supplies that past crusaders sorely lacked.',
    'Compare Vézelay’s vast abbey, ocean transport fleets, and Templar seals. <short pause> Religious zeal brought volunteers forward, while sharp tax planning and sea logistics forged an unstoppable expedition.',
    'Think back to London’s round Temple Church. For medieval knights and villagers alike, crusading meant deadly war, heavy sacrifice, and the surest passport to heaven.',
    'As sails filled southward from Marseille, Richard led England’s finest overseas army. Yet winning Sicily, Acre, and the road to Jerusalem would test every nerve.',
  ],
  lesson_6: [
    'Stand on Acre’s surf-washed walls in 1191. Why did Richard defeat Saladin in battle yet stop short of Jerusalem?',
    'Picture white waves breaking beneath Acre’s limestone ramparts. <short pause> After wedding Berengaria, conquering Cyprus as a rich grain base, and breaking Acre’s two-year siege in July 1191, Richard seemed unbeatable. Yet bitter rivalries already poisoned his own camp.',
    'From Sicily’s winter camps to Cyprus, Richard clashed fiercely with King Philip II of France. <short pause> Richard jilted Philip’s sister Alice, dazzled knights with gold, and backed rival Guy of Lusignan. Six weeks after Acre fell, furious Philip sailed home.',
    'After ransom talks collapsed and 700 men had died, Richard killed 2,700 Muslim captives outside Acre and marched south along the coast. <short pause> At Arsuf in September 1191, disciplined foot soldiers shielded knights from arrows until Richard unleashed one shattering charge.',
    'Even after defeat at Arsuf, Saladin refused another open battle. <short pause> He poisoned inland wells and burned crops around Jerusalem. Winter rain and mud twice halted Richard at Beit Nuba, since any small Christian garrison would starve once crusaders sailed home.',
    'Barely twelve miles from Jerusalem, grim news of Prince John’s plots forced caution. <short pause> After wading feverish into the surf to rescue Jaffa in August 1192, Richard signed the Treaty of Jaffa. A three-year truce left Christians the coast and safe pilgrim access.',
    'Follow the coastal campaign on the map. <short pause> Wherever supply ships anchored at Cyprus, Acre, Arsuf, and Jaffa, Richard triumphed. Only twelve dry inland miles without Philip’s troops proved one step too far.',
    'Compare Acre’s storming, Chertsey’s royal tiles, and Jerusalem’s high stone walls. <short pause> Neither great commander broke the other. Yet Richard saved coastal Outremer for a century and won Saladin’s deep respect.',
    'Think back to Acre’s sunlit seawall. Judging the Third Crusade solely by Jerusalem misses how close to ruin Christian lands stood in 1187. Winning every battle from Cyprus to Jaffa made Richard a legend.',
    'Yet in October 1192, Richard sailed from Acre to guard Normandy from Philip and John. Winter storms in the Adriatic soon hurled him into enemy hands.',
  ],
  lesson_7: [
    'Climb Trifels’ steep sandstone crag in Germany. Why was Richard captured in 1192, and how did England pay his giant ransom?',
    'Picture sheer cliffs isolating this grim imperial fortress. <short pause> Sailing home from Acre in late 1192, winter storms wrecked Richard’s ship in the Adriatic. Europe’s most famous warrior had to creep disguised across hostile Austrian roads.',
    'A jewelled ring exposed the disguised king at a Vienna inn in December 1192. <short pause> Richard had torn down Duke Leopold V’s flag at Acre. In revenge, Leopold locked him in Dürnstein above the Danube, then sold him to Emperor Henry VI.',
    'Philip II and treacherous Prince John offered bribes to keep Richard chained for life. <short pause> Instead, Henry VI demanded a huge ransom: 150,000 marks, or £100,000. Seventy-year-old Eleanor and Hubert Walter moved fast to wring silver from every shire.',
    'Townsfolk and knights paid a quarter of annual income and goods. <short pause> Monasteries melted gold chalices, while Cistercian abbeys surrendered one full year’s wool. Hearing payment was ready, Philip warned John: “Look to yourself, the devil is loose.”',
    'Freed in February and landing in Kent in March 1194, Richard stormed Nottingham Castle by 28 March 1194 to crush John’s last rebels. <short pause> At Winchester’s April crown-wearing, he wiped away his captivity and gently forgave tearful John before sailing for Normandy.',
    'Raising four years of normal tax overnight drained England’s silver deeply. <short pause> Yet because subjects admired Richard and trusted Hubert Walter’s steady rule, the kingdom paid without breaking into revolt.',
    'Compare Dürnstein’s river keep, Gisors’ frontier towers, and Winchester’s royal nave. <short pause> Even breaking crusading immunity could not shatter Angevin rule, proving how deeply barons and clergy backed Richard.',
    'Look back at Trifels’ red sandstone walls. Richard walked free, yet English coffers stood bare just as Philip II grabbed key Norman castles along the River Seine.',
    'Leaving Hubert Walter to rebuild royal finances, Richard crossed to Normandy in May 1194. He was determined to build Europe’s deadliest stone fortress above the Seine.',
  ],
  lesson_8: [
    'Stand atop Château Gaillard’s chalk cliff in Normandy. Why was this fortress built, and why did John lose Normandy in 1204?',
    'Picture curved stone towers jutting like ribs above a bend in the Seine. <short pause> Returning from Germany in 1194, Richard fought Philip II for five years to protect his family’s Norman homeland along this vital river.',
    'Having lost border forts like Gisors while imprisoned, Richard needed a new shield blocking French barges from Rouen. <short pause> At Les Andelys between 1196 and 1198, he raised Château Gaillard for £12,000, locking three stepped stone rings onto chalk rock.',
    'Richard’s death in 1199 handed that masterpiece to King John, whose blunders wrecked his stone shield. <short pause> He paid Philip 20,000 marks at Le Goulet and stole Hugh de Lusignan’s bride Isabella. After Arthur’s 1203 disappearance, Philip declared John’s French lands forfeit.',
    'Even brave Constable Roger de Lacy could not hold forever without rescue. <short pause> John sailed back to England in December 1203, leaving allies behind. On 6 March 1204, French troops climbed a chapel latrine chute inside Gaillard and opened Normandy.',
    'Shock spread through every Norman town. <short pause> With no English rescue fleet coming and nobles disgusted by Arthur’s fate, proud capitals like Caen and Rouen surrendered peacefully by midsummer 1204.',
    'Follow the continental map to measure the collapse. <short pause> Losing Normandy, Anjou, and Poitou robbed English barons of French family estates and earned the king a mocking name: John Lackland.',
    'Compare Gaillard’s high cliff with Philip’s royal knights and Dover’s stout keep. <short pause> Stone held for six months, yet once John lost Norman trust and sent no army, masonry alone could not save a duchy.',
    'Think back to Château Gaillard’s chalk rock. Historians see June 1204 as John’s great turning point. Losing his £12,000 fortress trapped an angry king inside England chasing silver to win Normandy back.',
    'Within months of Normandy’s fall, John was home across the Channel. He soon drained English pockets dry while starting a bitter clash with Pope Innocent III.',
  ],
  lesson_9: [
    'Step beneath Canterbury’s soaring Corona tower in 1205. Why did John fight Pope Innocent III, and how did the Interdict strike England?',
    'Picture England’s holiest cathedral in Kent. <short pause> When Archbishop Hubert Walter died in July 1205, secret monk votes clashed with John’s push for loyal clerk John de Grey. Both sides dragged the row before Europe’s strongest pope.',
    'In 1207 Pope Innocent III rejected both candidates and consecrated brilliant English scholar Stephen Langton instead. <short pause> Furious at losing control of his chief adviser’s post, John banned Langton from England and threatened to slit papal messengers’ noses.',
    'On 23 March 1208 Innocent III placed all England under Interdict. <short pause> Parish doors locked, church bells fell silent, weddings halted at the porch, and corpses were buried outside holy ground. Most priests backed Rome while bishops fled into exile.',
    'Surprisingly, John held out for years, even after personal excommunication in November 1209. <short pause> He seized abbey and bishopric rents worth nearly £100,000. Only when a 1212 assassination plot met a papal-backed French invasion fleet did John suddenly switch sides.',
    'Kneeling at Dover on 15 May 1213, John handed England over as a papal fief for 1,000 marks a year. <short pause> Though it looked humiliating, John scored a clever victory. Innocent III halted Philip’s fleet at once and became John’s strongest defender.',
    'Trace the sudden shift across southern England from Dover to Winchester. <short pause> Cleansed of excommunication in July 1213, John prepared to invade France. Yet returning Archbishop Langton was already showing barons an old coronation charter of liberties.',
    'Compare Lincoln’s cloister arches, quiet parish towers, and Dover’s homage scene. <short pause> Five years of closed churches scarred John’s name, yet bowing at Dover brilliantly flipped Rome onto his side.',
    'Look back at Canterbury’s Corona tower. The Interdict tested who truly governed English souls, forcing John into papal homage even as church rents filled his war chests.',
    'With the Pope now backing him, John gambled 200,000 marks on one 1214 strike in France. Disaster at Bouvines would soon set England ablaze.',
  ],
  lesson_10: [
    'Step onto the field of Bouvines in July 1214. How did heavy taxes, royal terror, and French defeat spark baronial rebellion?',
    'Picture French royal banners breaking through John’s European allies. <short pause> For ten years after losing Normandy, John squeezed England with eleven scutages, huge fines, and Poitevin soldiers. Every penny paid for this one grand continental gamble.',
    'Barons felt milked without mercy. <short pause> Almost every year brought fresh scutage demands, crushing inheritance reliefs, and forest penalties. Worse still, John handed English castles and sheriffs’ posts to Poitevin favourites like Peter des Roches.',
    'Fear ran deeper than debt. <short pause> William de Braose fell behind on Irish debts, and his wife Maud refused hostages over Arthur’s death. In 1210 John starved Maud and her son at Windsor, igniting the northern Plot of 1212.',
    'In 1214 John staked 200,000 marks on a two-front pincer attack. <short pause> He landed in Poitou while German Emperor Otto IV struck from Flanders. Poitevin lords bolted at La Roche-aux-Moines before Philip II smashed Otto at Bouvines, wasting every sacrifice.',
    'Returning broke and demanding another three-mark scutage pushed northern barons over the brink. <short pause> Under Robert FitzWalter’s “Army of God”, rebels renounced homage, seized Lincoln, and marched straight into open London on 17 May 1215.',
    'With England’s richest city in rebel hands and moderate earls urging peace, John ran out of options. <short pause> Bouvines turned years of private dread into one united coalition demanding written limits on royal power.',
    'Compare John’s silver pennies, Framlingham’s walls, and Rochester’s towering stone keep. <short pause> Financial greed, terror over murdered families, and defeat at Bouvines forced John straight toward Runnymede.',
    'Think back to the Bouvines battlefield. Had John won Normandy back in 1214, rich estates and war plunder might have silenced critics. Defeat left the king stripped bare.',
    'With rebels holding London and Stephen Langton pressing reform, a cornered John rode out to Runnymede in June 1215. Parchment, wax, and baronial swords were about to meet.',
  ],
  lesson_11: [
    'Step inside Lincoln’s vaulted Chapter House, keeper of Magna Carta. Why did peace at Runnymede shatter into civil war inside ten weeks?',
    'Picture the priceless 1215 Magna Carta still kept at Lincoln today. <short pause> Later ages praised it as freedom’s bedrock. Yet at Runnymede in June 1215, neither King John nor rebel extremists trusted the other to keep one promise.',
    'Between 10 and 15 June 1215, armed barons and mediators led by Stephen Langton hammered out terms at Runnymede. <short pause> Magna Carta capped reliefs at £100 and required common counsel for taxes. It also gave free men Clauses 39 and 40: fair trial and honest justice.',
    'Yet Clause 61 proved political dynamite. Twenty-five barons could legally seize royal castles if John broke faith. <short pause> Secretly hiring mercenaries, John appealed to Rome. On 24 August 1215, Pope Innocent III declared the charter “shameful and void”.',
    'Hardline rebels refused to yield London or Rochester Castle, plunging England into the First Barons’ War. <short pause> Marching south in autumn 1215, John besieged Rochester’s great keep. He burned forty fat pigs beneath mine-props to bring down its corner tower.',
    'John ravaged the north over Christmas 1215. Desperate rebels then offered England’s crown to Prince Louis of France. <short pause> Landing unopposed in Kent in May 1216, Louis took London and half of England. Only stubborn strongholds like Dover Castle halted him.',
    'Remember how fragile Magna Carta first looked in 1215. <short pause> Later ages prized Clauses 39 and 40 as universal rights. That summer, however, the charter covered mainly free men and failed inside ten weeks to stop French invasion.',
    'Compare Runnymede’s parchment, Rochester’s shattered keep, and Bramber’s castle walls. <short pause> Neither John nor rebel lords trusted written words alone. Their distrust trapped England in bitter siege warfare.',
    'Look back inside Lincoln’s Chapter House. Strangely, Magna Carta died within ten weeks yet gained lasting life. Without its promise of lawful rule, William Marshal could never have rescued the throne later.',
    'By October 1216, half of England obeyed Prince Louis. Then fever-stricken John lost baggage across the Wash and collapsed at Newark, snapping the deadlock.',
  ],
  lesson_12: [
    'Step inside Gloucester’s Norman abbey in October 1216. How did John’s death and William Marshal save young Henry III’s crown?',
    'Picture Gloucester’s huge drum-shaped columns standing firm in the loyal west. <short pause> Ten days before nine-year-old Henry III was crowned here in October 1216, all seemed lost. Prince Louis of France held London, Westminster, and half the shires.',
    'Sick with dysentery in Lincolnshire, John watched packhorses vanish into rising Wash tides. <short pause> Reaching Newark Castle on the Trent, he died aged forty-nine on 18 October 1216. His dying words begged loyal barons to guard his nine-year-old son Henry.',
    'England had not seen a child king since 1066. <short pause> With rebels holding Westminster’s real crown, bishops placed Queen Isabella’s gold circlet on Henry’s head at Gloucester. They then named seventy-year-old knight William Marshal as Protector.',
    'Marshal struck with clever politics before drawing a sword. <short pause> Why fight an innocent child now hated John lay buried? Reissuing Magna Carta at Bristol in November 1216, minus Clause 61, persuaded dozens of rebel lords to abandon a French prince.',
    'Brave castellan Nicola de la Haye held Lincoln Castle open against Franco-rebel siege engines. <short pause> In May 1217, elderly Marshal led knights through Lincoln’s narrow lanes to capture rebel earls. That August, Hubert de Burgh scattered French ships off Sandwich with quicklime.',
    'Follow the stunning royalist comeback from Gloucester eastward to Lincoln and Sandwich. <short pause> In September 1217, the generous Treaty of Lambeth gave Prince Louis 10,000 marks to sail home. Henry III stood secure beside a lasting Magna Carta.',
    'Compare Newark’s gatehouse, Marshal’s Bristol charter, and Chinon’s Loire stronghold. <short pause> Swords alone could never have won. Pairing Bristol’s generous charter reissue with sharp timing at Lincoln broke rebel ranks and saved the dynasty.',
    'Think back to Gloucester’s sunlit stones. Between 1189 and 1216, England moved from an absentee crusader king to a distrusted tax-obsessed monarch. Yet the kingdom emerged anchored in written law under Magna Carta.',
    'As French sails vanished across the Channel in 1217, England stood battered yet united. Both Richard’s costly absences and John’s arbitrary rule taught one enduring lesson: even a crowned king stood beneath the law.',
  ],
};

function applyRichardAndJohnPhonetics(s) {
  return String(s || '')
    // Roman numerals (possessives before bare forms)
    .replace(/Richard I[’']s/g, 'Richard the First’s')
    .replace(/\bRichard I\b/g, 'Richard the First')
    .replace(/Henry II[’']s/g, 'Henry the Second’s')
    .replace(/\bHenry II\b/g, 'Henry the Second')
    .replace(/Henry III[’']s/g, 'Henry the Third’s')
    .replace(/\bHenry III\b/g, 'Henry the Third')
    .replace(/Philip II[’']s/g, 'Philip the Second’s')
    .replace(/\bPhilip II\b/g, 'Philip the Second')
    .replace(/Innocent III[’']s/g, 'Innocent the Third’s')
    .replace(/\bInnocent III\b/g, 'Innocent the Third')
    .replace(/Gregory VIII[’']s/g, 'Gregory the Eighth’s')
    .replace(/\bGregory VIII\b/g, 'Gregory the Eighth')
    .replace(/\bLeopold V\b/g, 'Leopold the Fifth')
    .replace(/\bHenry VI\b/g, 'Henry the Sixth')
    .replace(/\bOtto IV\b/g, 'Otto the Fourth')
    // Currencies & large figures
    .replace(/£100,000/g, 'one hundred thousand pounds')
    .replace(/£60,000/g, 'sixty thousand pounds')
    .replace(/£12,000/g, 'twelve thousand pounds')
    .replace(/£100\b/g, 'one hundred pounds')
    .replace(/\b200,000\b/g, 'two hundred thousand')
    .replace(/\b150,000\b/g, 'one hundred and fifty thousand')
    .replace(/\b66,000\b/g, 'sixty-six thousand')
    .replace(/\b20,000\b/g, 'twenty thousand')
    .replace(/\b17,000\b/g, 'seventeen thousand')
    .replace(/\b10,000\b/g, 'ten thousand')
    .replace(/\b7,000\b/g, 'seven thousand')
    .replace(/\b5,000\b/g, 'five thousand')
    .replace(/\b2,700\b/g, 'two thousand seven hundred')
    .replace(/\b1,000\b/g, 'one thousand')
    // Year ranges
    .replace(/\b1189[–-]1216\b/g, '1189 to 1216')
    .replace(/\b1196[–-]98\b/g, '1196 to 1198')
    // Proper nouns & medieval terminology
    .replace(/\bPrimogeniture\b/g, 'Pry-moh-jen-i-cher')
    .replace(/\bprimogeniture\b/g, 'pry-moh-jen-i-cher')
    .replace(/\bvilleins\b/g, 'vill-uhnz')
    .replace(/\bvillein\b/g, 'vill-uhn')
    .replace(/\bscutages\b/g, 'skyoo-tij-iz')
    .replace(/\bscutage\b/g, 'skyoo-tij')
    .replace(/\bfiefs\b/g, 'feefs')
    .replace(/\bfief\b/g, 'feef')
    .replace(/\bdemesne\b/g, 'de-main')
    .replace(/\bchrism\b/g, 'kriz-um')
    .replace(/\bChâlus\b/g, 'Shah-loo')
    .replace(/\bMirebeau\b/g, 'Meer-boh')
    .replace(/\bFalaise\b/g, 'Fa-lez')
    .replace(/\bRouen\b/g, 'Roo-on')
    .replace(/\bAnjou\b/g, 'On-zhoo')
    .replace(/\bPoitevins\b/g, 'Pwat-vanz')
    .replace(/\bPoitevin\b/g, 'Pwat-van')
    .replace(/\bPoitou\b/g, 'Pwa-too')
    .replace(/\bLongchamp\b/g, 'Long-shomp')
    .replace(/\bAngevin\b/g, 'An-je-vin')
    .replace(/\bPlantagenets\b/g, 'Plan-taj-e-nets')
    .replace(/\bPlantagenet\b/g, 'Plan-taj-e-net')
    .replace(/\bArchae\b/g, 'Ar-kee')
    .replace(/\btallages\b/g, 'tal-ij-iz')
    .replace(/\btallage\b/gi, 'tal-ij')
    .replace(/\bburghers\b/g, 'bur-gerz')
    .replace(/\bVézelay\b/g, 'Vay-zuh-lay')
    .replace(/\bHattin\b/g, 'Ha-teen')
    .replace(/\bGenoese\b/g, 'Jen-oh-eez')
    .replace(/\bChinon\b/g, 'Shee-non')
    .replace(/\bMarseille\b/g, 'Mar-say')
    .replace(/\bBerengaria\b/g, 'Ber-en-gar-ee-a')
    .replace(/Guy of Lusignan/g, 'Gee of Loo-zeen-yon')
    .replace(/\bLusignan\b/g, 'Loo-zeen-yon')
    .replace(/\bAcre\b/g, 'Ah-ker')
    .replace(/\bArsuf\b/g, 'Ar-soof')
    .replace(/Beit Nuba/g, 'Bayt Noo-ba')
    .replace(/\bOutremer\b/g, 'Oo-tre-mair')
    .replace(/\bTrifels\b/g, 'Tree-felz')
    .replace(/\bDürnstein\b/g, 'Deern-shtine')
    .replace(/\bCistercian\b/g, 'Sis-ter-shun')
    .replace(/\bRievaulx\b/g, 'Ree-voh')
    .replace(/Château Gaillard/g, 'Shat-oh Gye-ar')
    .replace(/\bGaillard\b/g, 'Gye-ar')
    .replace(/Les Andelys/g, 'Lay Zon-de-lee')
    .replace(/\bGisors\b/g, 'Zhee-zor')
    .replace(/Le Goulet/g, 'Le Goo-lay')
    .replace(/\bCaen\b/g, 'Kahn')
    .replace(/Peter des Roches/g, 'Peter day Rosh')
    .replace(/de Braose/g, 'de Brooz')
    .replace(/La Roche-aux-Moines/g, 'La Rosh-oh-Mwan')
    .replace(/\bBouvines\b/g, 'Boo-veen')
    .replace(/\bLouis\b/g, 'Loo-ee')
    .replace(/Nicola de la Haye/g, 'Nicola de la Hay')
    .replace(/Hubert de Burgh/g, 'Hubert de Berg');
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
      const ttsText = expandBritishDatesForSpeech(applyRichardAndJohnPhonetics(text));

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
  console.log('📊 Richard & John 12-Step Unit Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(`  ${l.lessonId.padEnd(10)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`);
  });

  if (stats.avgWps > 14.5 || stats.maxSentWords > 24 || stats.readingAge > 14.5) {
    throw new Error(`Readability gate failed: avgWps=${stats.avgWps}, maxSent=${stats.maxSentWords}, RA=${stats.readingAge}`);
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 120-beat Richard & John Cinema JSON (rotating Cast A KT1/KT3 & Cast B KT2).');
}

main();
