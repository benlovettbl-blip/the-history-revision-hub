/**
 * scripts/generate_richard_and_john_mastery_pack.cjs
 *
 * Compiles the 4 Edexcel Paper 2 Booklet B Option B2 (1HI0/B2) 32-Mark Summative Mock Papers,
 * their 4 paired Teacher Mark Schemes & Grade 9 WAGOLLs, and the unified
 * Complete Course Mastery Exam Pack (`richard_and_john_mastery_pack_FULL.pdf`).
 *
 * Strictly calibrated to Paper 2 Booklet B British Depth Tariffs (32 Marks Total, 0 SPaG):
 * - Q4(a): Describe two features of... (4 marks: 2 × 2m)
 * - Q4(b): Explain why... (12 marks + 2 stimulus bullets + own knowledge)
 * - Q4(c)(i) / Q4(c)(ii): "[Statement]." How far do you agree? (16 marks, choice of two, 0 SPaG)
 *
 * Strictly grounded in taught `richard_and_john` specification content.
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'richard_and_john');
const ROOT_UNIT_DIR = path.join(ROOT, 'units', 'richard_and_john');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'richard_and_john');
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
      H R H - 1 H I 0 - B 2 - M O C K
    </div>
  </div>`;

const MOCK_PAPERS = [
  {
    num: 1,
    paperId: 'richard_and_john_mock_1_paper',
    msId: 'richard_and_john_mock_1_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 1',
    subtitle: 'Feudal Society, Jewish Communities, Third Crusade Stalemate & Magna Carta',
    q4a: {
      tag: 'Key Topic 1.1: Feudalism & Obligations',
      stem: 'Describe two features of feudal duties and forfeiture in England between 1189 and 1216.',
      f1: 'One feature was knight service performed by around 5,000 mounted knights in return for manors held from tenants-in-chief or the Crown. Barons owed fixed quotas of armed horsemen for forty days’ royal campaign annually, or increasingly paid cash scutage instead.',
      f2: 'A second feature was labour service combined with royal forfeiture. Tied villeins owed two to three days of unpaid week-work plus extra harvest boon-work on their lord’s demesne, while the king enforced loyalty by threatening barons with forfeiture—confiscating lands and castles for treason or unpaid debts.',
    },
    q4b: {
      tag: 'Key Topic 1.4: Antisemitism & Crown Exploitation',
      stem: 'Explain why Jewish communities in England suffered violence and royal exploitation between 1189 and 1216.',
      stimulus: ['antisemitic hostility during the 1189–90 crusading atmosphere', 'King John’s financial demands, including the 1210 Bristol Tallage'],
      model:
        'Jewish communities in England faced lethal pogroms and ruinous taxation because rising Christian religious prejudice collided with indebtedness among the gentry and aggressive royal exploitation.<br><br>First, religious antisemitism surged sharply during the crusading fever surrounding Richard I’s September 1189 coronation and the launch of the Third Crusade. Ignorant riots began outside Westminster Abbey after Jewish notables bearing gifts were turned away, before spreading to Norwich, Stamford, and Lincoln, culminating at York in March 1190 when 150 Jews perished inside Clifford’s Tower rather than submit to forced baptism. Crucially, religious hatred alone would not have struck so clinically had Christian debtors not exploited the chaos to wipe out IOUs.<br><br>Second, King John transformed legal royal protection into ruthless financial extortion after 1199. Under the Charter of the Jews, Jewish residents counted as the king’s special property (‘royal wards’), barred from owning land yet vital for financing Crown and baronial loans when canon law forbade Christians from usury. Seeking cash after the Interdict, John arrested wealthy Jews across England in 1210 and demanded the catastrophic 66,000-mark Bristol Tallage, torturing dissenters and forcing leading financiers like Isaac of Norwich to pay crippling sums.<br><br>Finally, from my own knowledge, the crown’s own tax machinery exposed Jews directly to public resentment before and after 1190. After Richard Malebisse led indebted Yorkshire nobles to burn debt bonds in York Minster in 1190, Justiciar Hubert Walter created the 1194 Archae—locked public registries copying every Jewish bond so the Exchequer could never lose Crown revenue again. Because royal sheriffs ruthlessly collected defaulted estates and inherited Jewish bonds, borrowers directed burning hostility at the Jewish families collecting on the king’s behalf.',
    },
    q4c1: {
      tag: 'Key Topic 2.2: The Third Crusade (1189–92)',
      stem: '‘The main reason King Richard I failed to recapture Jerusalem during the Third Crusade was Saladin’s leadership.’ How far do you agree? Explain your answer.',
      stimulus: ['Saladin’s scorched-earth tactics and defence of Jerusalem', 'arguments among Christian leaders and concern about holding the city'],
      model:
        'Sultan Saladin’s skilled strategic defence around Jerusalem inflicted severe supply difficulties upon advancing crusaders in 1191–92, yet Richard’s refusal to besiege Jerusalem ultimately stemmed even more from crusader disunity and his accurate military judgement that any captured city could not be held once European armies sailed home.<br><br>Powerful evidence underlines why Saladin’s leadership proved decisive inside Judaea’s hills. Although Saladin lost Acre in July 1191 and suffered cavalry defeat at Arsuf in September, he kept his Ayyubid field army intact, demolished coastal fortresses like Ascalon to deny Richard secure bases, and strengthened Jerusalem’s Tower of David walls. Even more effectively, Saladin ordered a merciless scorched-earth strategy before winter 1191–92: his horsemen poisoned wells, stripped pastures, and harried convoys struggling inland through rainstorms from Jaffa. Consequently, twice halting at Beit Nuba twelve miles shy of Jerusalem, Richard faced dying pack horses, drenched biscuit rations, and soaring siege risks.<br><br>However, divisions among Christian crusader leaders crippled Richard’s strength long before supply lines cracked at Beit Nuba. After bitter quarrels over Conrad of Montferrat and Sicilian gold, French King Philip II Augustus sailed home right after Acre fell in July 1191, taking vital troops and siege engineers, while insulted Duke Leopold V of Austria abandoned the army soon after. Remaining French knights under the Duke of Burgundy still sniped at Richard—refusing co-operation during spring 1192 raids.<br><br>Above all, from my own knowledge, Richard judged rightly that taking Jerusalem would only guarantee a catastrophic defeat months later. As seasoned Knights Templar and Hospitaller advisors warned in June 1192—and with Prince John actively conspiring in England alongside Philip II—once European pilgrim knights returned home, an isolated inland Christian garrison would face immediate encirclement by Saladin’s Egyptian and Syrian armies, just as in 1187. Overall, Saladin’s scorched earth created the immediate tactical barrier, yet Richard’s strategic foresight regarding a weak, departing garrison was the decisive reason he bypassed Jerusalem to secure the coastal Treaty of Jaffa in September 1192.',
    },
    q4c2: {
      tag: 'Key Topic 3.3: Magna Carta & Civil War (1215–16)',
      stem: '‘Clause 61 was the main reason Magna Carta failed to prevent civil war in England in 1215.’ How far do you agree? Explain your answer.',
      stimulus: ['the security committee of twenty-five barons under Clause 61', 'Pope Innocent III’s annulment and baronial distrust of King John'],
      model:
        'Clause 61’s twenty-five-baron enforcement mechanism stripped King John of royal sovereignty in a way no medieval monarch could long tolerate, yet deep mutual bad faith—reinforced by Pope Innocent III’s August 1215 annulment and northern rebels’ determination to depose John—was equally fatal because both sides treated Runnymede merely as a tactical pause.<br><br>Strong evidence supports Clause 61’s central role in wrecking the Runnymede settlement. Designed after decades of broken royal promises, the "security clause" empowered twenty-five elected barons—many of them radical "Army of God" rebels like Robert FitzWalter—to audit John’s governance, seize royal castles, and wage lawful war against the Crown if grievances stayed uncorrected for forty days. To an anointed Angevin king, submitting to armed subjects amounted to constitutional humiliation and perpetual hostage-taking, prompting John to hire Flemish mercenaries silently before Magna Carta’s wax dried.<br><br>Nevertheless, Pope Innocent III’s condemnation and pre-existing baronial suspicion ensured peace had virtually zero chance regardless of individual clauses. Because John had surrendered England as a papal fief at Dover in May 1213, Innocent III viewed Magna Carta as an illegal assault on his royal vassal squeezed under duress—issuing a bull on 24 August 1215 declaring the charter "null and void" and excommunicating rebellious barons. Simultaneously, militant northern barons refused to surrender occupied London, suspicious after John’s record with Arthur of Brittany and Maud de Braose.<br><br>Furthermore, from my own knowledge, the sheer scale of economic and military escalation already in motion in summer 1215 turned local disputes directly into siege warfare. Before autumn, royalist defenders faced open rebellion at Rochester Castle—which John brutally mined with burning pig fat in November 1215—while English rebels crossed an irreversible Rubicon by inviting French Prince Louis to claim the English throne. Overall, Clause 61 gave John his loudest constitutional outrage, yet profound mutual distrust between king and rebels combined with Innocent III’s papal annulment meant civil war erupted primarily because neither side ever intended to compromise permanently.',
    },
  },
  {
    num: 2,
    paperId: 'richard_and_john_mock_2_paper',
    msId: 'richard_and_john_mock_2_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 2',
    subtitle: 'Richard’s Ransom, Loss of Normandy (1204), Papal Interdict & Baronial Revolt',
    q4a: {
      tag: 'Key Topic 2.3: Richard I’s Ransom (1193–94)',
      stem: 'Describe two features of how England paid King Richard I’s 150,000-mark ransom.',
      f1: 'One feature was emergency direct taxation across lay society organised by Queen Eleanor and Chief Justiciar Hubert Walter: every landowner and freeman owed a quarter (25%) of their annual income and moveable goods alongside a 20-shilling scutage on every knight’s fee.',
      f2: 'A second feature was requisitioning ecclesiastical silver and monastic wool: Cistercian houses surrendered a whole year’s wool clip while cathedrals and parish churches melted gold chalices and crosses to meet Emperor Henry VI’s 100,000-mark down payment by February 1194.',
    },
    q4b: {
      tag: 'Key Topic 3.1: King John & Pope Innocent III (1205–13)',
      stem: 'Explain why King John eventually submitted and reconciled with Pope Innocent III in May 1213.',
      stimulus: ['fear of a French crusade led by King Philip II', 'domestic baronial plots and the five-year Papal Interdict'],
      model:
        'King John reconciled humiliatingly at Dover in May 1213 because an imminent French invasion authorised by Pope Innocent III converged fatally with domestic baronial assassination plots.<br><br>First, the immediate foreign trigger was Philip II Augustus preparing an enormous invasion fleet at Boulogne with full papal blessing. Once John ignored both the March 1208 Interdict and his personal November 1209 Excommunication, Innocent III issued a bull deposing John from the English throne in 1212–13 and invited Capetian France to launch a holy crusade across the Channel. Having already lost Normandy in 1204, John knew France possessed seasoned ships and knights that could overthrow his divided realm.<br><br>Second, creeping baronial disloyalty at home meant John dared not trust his own feudal levy to fight off France under a papal curse. During 1212 John’s Welsh campaign collapsed suddenly when intelligence exposed a dangerous Plot of 1212 among northern peers—including Robert FitzWalter and Eustace de Vesci—to murder or hand John over to Welsh enemies, proving five years of locked churches, unburied dead, and confiscated clerical wealth had eroded royal authority.<br><br>Finally, from my own knowledge, surrendering to papal legate Pandulf offered John a shrewd diplomatic masterstroke that turned his greatest enemy into his strongest shield. By resigning England and Ireland to Innocent III as a papal fief for an annual 1,000-mark tribute on 15 May 1213 and accepting Stephen Langton as Archbishop of Canterbury, John instantly transformed England into protected papal soil—forcing Philip II to halt his Channel fleet and winning vital papal backing right before the 1214 Poitou campaign and Magna Carta.',
    },
    q4c1: {
      tag: 'Key Topic 2.4: Loss of Normandy (1204)',
      stem: '‘Financial exhaustion after Richard I’s reign was more important than King John’s mistakes in causing the loss of Normandy in 1204.’ How far do you agree? Explain your answer.',
      stimulus: ['high royal debts and English resistance to French war taxes', 'John’s marriage to Isabella of Angoulême and the murder of Arthur'],
      model:
        'King Richard I’s ransom and costly fortification left England financially strained and France’s treasury richer, yet King John’s personal political errors—especially alienating the Lusignan nobles and killing Prince Arthur—were more decisive in collapsing Normandy because loyal vassals surrendered strong castles rather than fight for an untrusted lord.<br><br>Strong evidence shows the structural financial disadvantage John inherited in 1199. Richard’s 150,000-mark ransom and spending £12,000–£20,000 on Château Gaillard had squeezed English towns and barons near breaking point, whereas French King Philip II Augustus boosted Capetian royal revenues after 1198 until France outspent the Angevin crown, enabling a relentless eight-month blockade of Les Andelys without bankrupting Paris.<br><br>Even so, finances alone never forced John out of Rouen; Normandy’s stone fortresses stayed formidable in 1202—and John’s own diplomatic blunders destroyed baronial loyalty before Philip won a pitched battle. By signing the 20,000-mark Treaty of Le Goulet in 1200, John accepted Philip’s legal overlordship over Angevin fiefs, and within months he stole Hugh de Lusignan’s twelve-year-old fiancée Isabella of Angoulême without compensation—giving injured Poitevin lords lawful cause to appeal straight to Paris.<br><br>Worse still, from my own knowledge, John threw away military victory after rescuing Queen Eleanor and capturing nephew Arthur of Brittany at Mirebeau in July 1202. Instead of sparing prisoners generously, John starved knights at Corfe and oversaw Arthur’s unexplained disappearance at Rouen around April 1203—driving Breton and Norman barons straight into Philip’s arms. While Roger de Lacy starved courageously inside Château Gaillard until March 1204, John abandoned Normandy to England rather than relieve them, proving political alienation was the decisive catalyst behind Normandy’s swift fall.',
    },
    q4c2: {
      tag: 'Key Topic 1.2: Kingship — Richard vs John',
      stem: '‘King Richard I was a far more successful king of England than King John.’ How far do you agree? Explain your answer.',
      stimulus: ['Richard’s military reputation, crusading prestige, and delegation to Hubert Walter', 'John’s hands-on legal supervision compared with the loss of Normandy and Magna Carta'],
      model:
        'Richard I mastered medieval kingship’s central expectations of battlefield prowess and baronial harmony—leaving his realm intact under trusted Justiciar Hubert Walter—whereas John worked harder on daily royal courts and shires yet ruined his reign through cruelty, extortion, and territorial collapse, making the statement largely convincing.<br><br>Strong arguments affirm Richard I’s success despite spending just six months of his ten-year reign inside England. Medieval peers judged monarchs primarily as chivalric war-leaders and defenders of justice and lands: Richard won towering European fame at Acre and Arsuf, crushed John’s 1194 rebellion effortlessly, held a prestigious second crown-wearing at Winchester, and rebuilt Angevin security via Château Gaillard while Archbishop Hubert Walter kept shires peaceful via knights of the peace and Archae registries.<br><br>On the other hand, critics rightly note Richard’s success came at heavy cost while John displayed genuine administrative skill in peaceful years. Treating England chiefly as a treasury bank, Richard sold sheriffdoms and charters in 1189 ("I would sell London if I could find a buyer"), sparked a crushing 150,000-mark ransom, and died suddenly in 1199 without a legitimate heir or lasting security. John, by contrast, personally heard Shire Eyre cases, tightened Exchequer audits, founded naval docks at Portsmouth, and raised £60,000 via the 1207 Thirteenth.<br><br>Crucially, however, from my own knowledge, a king’s ultimate duty was preserving lands, baronial trust, and peace—where John failed catastrophically while Richard triumphed. John’s murder of Prince Arthur (1203), starvation of Maud de Braose (1210), five-year Interdict (1208–13), loss of Normandy (1204) and Bouvines (1214), and civil war after Runnymede shattered his kingdom. Overall, Richard had clear flaws as an absentee financier, yet he succeeded overwhelmingly as a respected medieval monarch compared to John’s disastrous collapse.',
    },
  },
  {
    num: 3,
    paperId: 'richard_and_john_mock_3_paper',
    msId: 'richard_and_john_mock_3_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 3',
    subtitle: 'Third Crusade Army, Chateau Gaillard, 1204–15 Baronial Revolt & Regency of 1216',
    q4a: {
      tag: 'Key Topic 1.3: Royal Government Under John',
      stem: 'Describe two features of how King John’s presence in England changed royal government after 1204.',
      f1: 'One feature was constant royal travelling and direct supervision of courts: unlike absent Richard, John accompanied judicial Eyres personally through counties, selling costly writs, forest exemptions, and royal pardons directly into the King’s Chamber.',
      f2: 'A second feature was harsher exploitation of sheriffs and Poitevin favourites: replacing some trusted English officials with foreign mercenaries like Peter des Roches and Engelard de Cigogné, John demanded steep annual sheriff ‘increments’ and crushed debtors with arbitrary fines.',
    },
    q4b: {
      tag: 'Key Topic 2.4: Fortress Normandy (1196–98)',
      stem: 'Explain why King Richard I built Chateau Gaillard between 1196 and 1198 and why it fell to Philip II in 1204.',
      stimulus: ['innovative concentric stone engineering overlooking the Seine', 'eight-month blockade and King John’s failure to relieve the castle'],
      model:
        'Richard built Château Gaillard to shield Rouen against French river attacks using advanced crusader engineering, yet it fell in March 1204 when Philip II sustained an eight-month siege while demoralised King John failed to relieve the garrison.<br><br>First, following his 1194 release, Richard identified Les Andelys on a steep cliff loop above the River Seine as the indispensable bottleneck protecting Normandy’s capital Rouen after Philip seized border castles like Gisors. Pouring £12,000–£20,000 into completing the fortress in barely two years (1196–98), Richard combined lessons from Outremer: three concentric rings of ditches and courtyards, curved fluted donjon walls deflecting catapult stones, and overhanging stone machicolations for dropping scalding missiles.<br><br>Second, Château Gaillard fell in 1203–04 not because stone architecture failed, but because Philip II sealed off every lifeline during an eight-month river blockade. Cutting river chain booms and fortifying nearby meadows with wooden palisades after autumn 1203, Philip starved Constable Roger de Lacy’s garrison—forcing de Lacy to expel 400 screaming civilians—before French miners crept through a chapel latrine chute to open the outer and inner baileys by 6 March 1204.<br><br>Finally, from my own knowledge, King John’s political isolation after Prince Arthur’s 1203 murder prevented any English rescue force reaching Les Andelys. A brief amphibious attack across the Seine stalled clumsily in August 1203, and rather than rallying loyal barons for a field relief, John fled back to England in December 1203—leaving brave Roger de Lacy stranded until Normandy capitulated.',
    },
    q4c1: {
      tag: 'Key Topic 3.2: Collapse of Crown–Baron Relations (1204–15)',
      stem: '‘Military defeat at Bouvines in 1214 was more important than King John’s financial demands in causing the 1215 baronial rebellion.’ How far do you agree? Explain your answer.',
      stimulus: ['Philip II’s triumph at the Battle of Bouvines (July 1214)', 'eleven scutages, feudal reliefs, and arbitrary power'],
      model:
        'The crushing defeat at Bouvines in July 1214 proved the decisive immediate trigger that united rebellious barons around armed action, yet John’s ten-year financial extortion and arbitrary cruelty were more fundamental causes because they had created widespread anger and distrust long before 1214.<br><br>Strong evidence confirms Bouvines’ decisive role as the spark for 1215 revolt. Having bled England white for a grand two-pronged alliance against France—costing roughly 200,000 marks raised from scutages, Church confiscations, and Jews—John himself fled at Roche-au-Moine while Philip II Augustus annihilated Otto IV’s Anglo-Flemish coalition at Bouvines on 27 July 1214. Returning empty-handed, John suffered a humiliating tax strike when northern barons openly refused his fresh 1214 Poitou scutage.<br><br>Equally clear, however, is that Bouvines fell on explosive dry tinder soaked by a decade of relentless fiscal exploitation since 1204. Rather than sharing war losses or consulting peers, John demanded eleven scutages in sixteen years, charged ruinous inheritance reliefs (such as 7,000 marks from Nicholas de Stuteville), raised sheriff increments, and imposed the national 1207 Thirteenth—convincing barons John used England purely as a war-chest.<br><br>Moreover, from my own knowledge, arbitrary cruelty toward noble families turned fiscal anger into mortal fear even before 1214. Starving Maud de Braose and her son at Windsor in 1210 over unpaid debts, demanding barons’ children as hostages, and advancing greedy Poitevin mercenaries alienated peers—proven when rebels already plotted John’s assassination in 1212. Overall, Bouvines snapped baronial patience by proving taxes bought defeat rather than Normandy, yet financial extortion and arbitrary power built the coalition that marched on London in May 1215.',
    },
    q4c2: {
      tag: 'Key Topic 3.4: 1216 Succession & William Marshal',
      stem: '‘William Marshal’s Bristol reissue of Magna Carta was the main reason England rejected Prince Louis’s invasion in 1216–17.’ How far do you agree? Explain your answer.',
      stimulus: ['reissuing Magna Carta in November 1216 for nine-year-old Henry III', 'King John’s death and royalist victories at Lincoln and Sandwich (1217)'],
      model:
        'Reissuing Magna Carta at Bristol in November 1216 gave William Marshal the crucial political weapon that fractured Prince Louis’s baronial alliance, though that conciliation only became decisive alongside King John’s death in October 1216 and royalist military victories at Lincoln and Sandwich in 1217.<br><br>Powerful evidence demonstrates the political genius of Marshal’s Bristol Charter. Crowned hastily at Gloucester Abbey on 28 October 1216 with his mother’s gold circlet, young Henry III inherited a kingdom half-occupied by French Prince Louis and rebel English lords. Serving as veteran "Rector" (Protector) alongside Papal Legate Guala, Marshal reissued Magna Carta on 12 November 1216—dropping controversial Clause 61 yet guaranteeing traditional baronial liberties—which removed rebels’ remaining moral excuse to obey a foreign Capetian prince.<br><br>Equally essential, however, was King John’s unexpected death at Newark Castle on 18–19 October 1216 after losing his baggage train crossing the Wash. English barons had invited Louis largely out of deep personal hatred and terror of John’s cruelty; once an innocent nine-year-old child wore the crown, French arrogance inside Louis’s camp looked far more threatening than loyal English regents.<br><br>Finally, from my own knowledge, sharp steel settled the civil war in summer 1217 where parchment left diehard rebels stubborn. Castellan Nicola de la Haye held Lincoln Castle heroically until seventy-year-old William Marshal stormed Lincoln’s streets in the May 1217 "Fair of Lincoln", before Hubert de Burgh’s ships crippled Eustace the Monk’s French supply fleet off Sandwich in August 1217—forcing Louis to abandon England under the Treaty of Lambeth. Overall, John’s death opened the door and Lincoln/Sandwich sealed victory, yet Marshal’s Bristol Charter was pivotal in peeling English barons back to Henry III.',
    },
  },
  {
    num: 4,
    paperId: 'richard_and_john_mock_4_paper',
    msId: 'richard_and_john_mock_4_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 4',
    subtitle: 'Crusade Motives, Interdict Impact, Magna Carta Clauses & Barons’ War',
    q4a: {
      tag: 'Key Topic 2.1: Motives for the Third Crusade',
      stem: 'Describe two features of why people in England took the cross for the Third Crusade in 1188–90.',
      f1: 'One feature was deep religious devotion after Jerusalem fell in 1187: following Pope Gregory VIII’s bull Audita Tremendi and Archbishop Baldwin’s 1188 preaching tour, crusaders swore armed pilgrimage vows to earn a full papal indulgence remitting sins.',
      f2: 'A second feature was chivalric prestige alongside practical social or financial incentives: nobles sought honour fighting under warrior-king Richard I while ordinary soldiers and serfs joined for paid wages, family kinship, or temporary protection against debt collectors.',
    },
    q4b: {
      tag: 'Key Topic 3.1: Impact of the Papal Interdict (1208–13)',
      stem: 'Explain how the Papal Interdict and King John’s reaction affected English life between 1208 and 1213.',
      stimulus: ['closure of churches and suspension of sacraments across parishes', 'John’s seizure of Church lands and bishoprics'],
      model:
        'Pope Innocent III’s five-year Interdict deeply disrupted spiritual life for ordinary English parishioners while handing King John a lucrative opportunity to confiscate wealthy Church estates until domestic unrest threatened his throne.<br><br>First, from March 1208 until 1213, the Interdict silenced public worship across almost every parish church in England and Wales. Believing eternal salvation depended directly on Church sacraments, fearful villagers saw church doors locked, bells stilled, public Mass halted, and marriages moved to church porches—while worst of all, corpses were barred from consecrated churchyard burial, forcing grieving families to bury kin silently in ditches or roadside fields.<br><br>Second, John’s furious counter-attack transformed a religious quarrel into massive Crown financial gain. Declaring recalcitrant bishops traitors after all but Winchester’s Peter des Roches fled to France, John confiscated the income of Archbishoprics like Canterbury and Lincoln alongside abbey estates—pocketing roughly £100,000 in seized ecclesiastical revenue over five years to subsidise his mercenary army and foreign coalitions.<br><br>Finally, from my own knowledge, Innocent III’s personal Excommunication of John in November 1209 deepened elite anxiety even though it initially failed to break John’s stubbornness. Loyal administrators slowly melted away or grew uneasy serving an outcast king, leaving England demoralised and spiritually isolated right as Philip II Augustus marshalled French ships and northern peers plotted John’s removal in 1212.',
    },
    q4c1: {
      tag: 'Key Topic 1.3 & 3.2: Royal Governance & Crown Finance',
      stem: '‘King John’s quarrel with the Papacy damaged his authority more severely than his financial impositions.’ How far do you agree? Explain your answer.',
      stimulus: ['the 1208–13 Interdict, Excommunication, and surrender as a papal fief', 'scutages, feudal reliefs, the 1207 Thirteenth, and Jewish tallages'],
      model:
        'King John’s bitter conflict with Pope Innocent III over Stephen Langton exposed him to French invasion threats and humiliating vassalage in 1213, yet relentless financial impositions from 1204 onward proved even more damaging to his English kingship because they alienated barons permanently into armed rebellion by 1215.<br><br>Strong evidence underlines how seriously the papal dispute wounded John’s standing. Refusing innocent III’s English-born candidate Stephen Langton provoked the 1208 Interdict, personal 1209 Excommunication, and Innocent’s 1212 threat to depose John via a French crusade—forcing John to kneel before legate Pandulf at Dover in May 1213 and pay an annual 1,000-mark tribute as a papal fief.<br><br>Crucially, however, John outmanoeuvred the Papacy diplomatically in May 1213—gaining Innocent III as an ally who later annulled Magna Carta in August 1215! By contrast, John’s relentless fiscal impositions alienated the very barons and townsfolk whose taxes funded his survival. Charging eleven scutages, imposing exorbitant 7,000-to-10,000-mark reliefs, levying the 1207 Thirteenth, and extracting the 1210 Bristol Tallage bankrupted estates right as John lost Normandy (1204) and Bouvines (1214).<br><br>Furthermore, from my own knowledge, it was clauses capping reliefs (Clause 2), prohibiting justice sales (Clause 40), and restricting scutage without counsel (Clause 12) that filled Magna Carta—not Church grievances alone once Langton took Canterbury. Overall, while the Interdict briefly crippled John’s moral legitimacy, unremitting financial exactions destroyed his baronial coalition and caused civil war.',
    },
    q4c2: {
      tag: 'Key Topic 3.3–3.4: First Barons’ War (1215–17)',
      stem: '‘Prince Louis’s invasion nearly conquered England mainly because rebellious English barons hated King John.’ How far do you agree? Explain your answer.',
      stimulus: ['rebel barons offering the English crown after Magna Carta failed', 'Louis’s military strength, French knightly support, and London’s backing'],
      model:
        'Hatred and fear of King John unquestionably drove militant barons like Robert FitzWalter to cross the ultimate line and invite Capetian Prince Louis to invade England in 1216, though Louis’s near-conquest also depended heavily on his disciplined French army, possession of wealthy London, and rebel defections until John’s death transformed politics.<br><br>Strong evidence explains why hatred of John powered Louis’s rapid initial advances. Having seen John starve Maud de Braose (1210), disregard Magna Carta within weeks, secure papal annulment, and bombard Rochester Castle into submission using Flemish mercenaries (Nov 1215), rebel barons concluded peace with John was impossible—solemnly renouncing homage and offering England’s crown to Philip II’s son Louis despite strong traditional distrust of French rule.<br><br>At the same time, Louis came remarkably close to victory because of tangible French military and strategic assets. Landing unopposed at Thanet in May 1216 after royal ships were scattered by storms, Louis marched straight into rebel-held London—receiving rich merchants’ money alongside Winchester and eastern castles—while controlling over half of England’s shires.<br><br>Nevertheless, from my own knowledge, two stubborn royalist fortresses and the sudden reversal following John’s October 1216 death proved that hatred of John himself—not genuine loyalty to Capetian France—kept the invasion alive. Constable Hubert de Burgh held Dover Castle’s cliff tunnels throughout summer 1216 and Nicola de la Haye defended Lincoln, so once John died and William Marshal reissued Magna Carta at Bristol, patriotic English lords abandoned Louis swiftly before Lincoln and Sandwich (1217). Overall, French military strength enabled Louis’s landing, yet hatred of John was the essential glue holding the Anglo-French rebel coalition together.',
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
  <title>${esc(mock.seriesLabel)}: The reigns of King Richard I and King John, 1189–1216 | The History Revision Hub</title>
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

      <div style="font-size: 18pt; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 8px;">The History Revision Hub &bull; GCSE (9&ndash;1) Practice</div>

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
            <div style="font-size: 14pt; font-weight: 900; letter-spacing: 0.5px;">1HI0/B2</div>
          </div>
        </div>
        <div style="border-top: 1.5px solid #000; padding-top: 8px;">
          <div style="font-size: 18pt; font-weight: 900; margin: 0; line-height: 1.1;">History</div>
          <div style="font-size: 10.5pt; font-weight: 800; margin-top: 2px;">
            BOOKLET B2: The reigns of King Richard I and King John, 1189&ndash;1216 (${esc(mock.subtitle)})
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
            <li>There are two booklets in Paper 2. <strong>This is booklet B2.</strong></li>
            <li>Answer <strong>Questions 4(a) and 4(b)</strong>, and <strong>EITHER</strong> Question <strong>4(c)(i) OR 4(c)(ii)</strong>.</li>
            <li>Answer the questions in the spaces provided &mdash; <em>there may be more space than you need.</em></li>
          </ul>
        </div>
        <div style="margin-bottom: 6px;">
          <strong>Information</strong>
          <ul style="margin: 2px 0 0 0; padding-left: 18px;">
            <li>The total mark for this booklet is <strong>32</strong> (4(a) = 4 marks, 4(b) = 12 marks, 4(c) = 16 marks; zero SPaG marks).</li>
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

  ${renderInteriorPage(
    2,
    `
    <div style="text-align: center; margin-bottom: 12px;">
      <div style="font-size: 12pt; font-weight: 800; margin-bottom: 3px;">The reigns of King Richard I and King John, 1189&ndash;1216</div>
      <div style="font-size: 9.5pt; font-weight: 700;">Answer Questions 4(a) and 4(b). Then answer EITHER Question 4(c)(i) OR Question 4(c)(ii).</div>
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
        (Total for Question 4(a) = 4 marks)
      </div>
    </div>`,
    false,
  )}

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

  ${renderInteriorPage(4, `<div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">(Question 4(b) continued)</div>${renderRuledLines(25)}`, false)}

  ${renderInteriorPage(
    5,
    `<div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">(Question 4(b) continued)</div>${renderRuledLines(23)}<div style="text-align: right; font-weight: 700; font-size: 9.5pt; margin-top: 10px;">(Total for Question 4(b) = 12 marks)</div>`,
    true,
  )}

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
        Indicate which question you are answering on page 7 and write your answer across pages 7&ndash;11.
      </div>
    </div>`,
    false,
  )}

  ${renderInteriorPage(
    7,
    `
    <div>
      <div style="font-size: 8.8pt; color: #18181b; margin-bottom: 8px; line-height: 1.35;">
        Indicate which question you are answering by marking a cross in the box &#9744;. If you change your mind, put a line through the box &#9745; and then indicate your new question with a cross &#9744;.
      </div>
      <div style="display: flex; gap: 28px; align-items: center; margin-bottom: 12px; font-size: 9.5pt; font-weight: 800;">
        <div style="display: flex; align-items: center; gap: 8px;"><span>Chosen question number:</span></div>
        <div style="display: flex; align-items: center; gap: 6px;"><span>4(c)(i)</span><div style="width: 16px; height: 16px; border: 1.5px solid #000;"></div></div>
        <div style="display: flex; align-items: center; gap: 6px;"><span>4(c)(ii)</span><div style="width: 16px; height: 16px; border: 1.5px solid #000;"></div></div>
      </div>
      ${renderRuledLines(22)}
    </div>`,
    true,
  )}

  ${renderInteriorPage(8, `<div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">(Question 4(c) continued)</div>${renderRuledLines(25)}`, false)}
  ${renderInteriorPage(9, `<div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">(Question 4(c) continued)</div>${renderRuledLines(25)}`, true)}
  ${renderInteriorPage(10, `<div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">(Question 4(c) continued)</div>${renderRuledLines(25)}`, false)}

  ${renderInteriorPage(
    11,
    `
    <div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">(Question 4(c) continued)</div>
    ${renderRuledLines(19)}
    <div style="text-align: right; font-weight: 700; font-size: 9.5pt; margin-top: 10px;">(Total for Question 4(c) = 16 marks)</div>
    <div style="text-align: center; font-weight: 900; font-size: 11pt; letter-spacing: 0.5px; margin-top: 14px; border-top: 2px solid #000; padding-top: 10px;">
      TOTAL FOR BOOKLET B2 = 32 MARKS<br>
      <span style="font-size: 8.5pt; font-weight: 700; color: #52525b;">END OF PAPER 2 BOOKLET B2</span>
    </div>`,
    true,
  )}

  ${renderInteriorPage(12, `<div style="margin: auto 0; text-align: center;"><h2 style="font-size: 16pt; font-weight: 800; letter-spacing: 2px; color: #18181b;">BLANK PAGE</h2></div>`, false)}
</body>
</html>`;
}

function buildMockMarkSchemeHtml(mock) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Teacher Mark Scheme: ${esc(mock.seriesLabel)} — King Richard I &amp; King John | The History Revision Hub</title>
  <style>
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif; }
    body { margin: 0 auto; padding: 24px; background: #f8fafc; color: #0f172a; max-width: 920px; }
    .banner { background: linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 100%); color: white; padding: 22px 24px; border-radius: 10px; margin-bottom: 22px; }
    .q-card { background: white; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 20px; margin-bottom: 20px; box-shadow: 0 2px 6px rgba(0,0,0,0.04); }
    .q-title { font-weight: 800; font-size: 1.08rem; color: #1e3a8a; margin-bottom: 8px; }
    .clue-box { background: #eff6ff; border-left: 4px solid #2563eb; padding: 10px 14px; border-radius: 4px; font-size: 0.88rem; margin-bottom: 12px; line-height: 1.45; }
    .radar-tag { display: inline-block; background: #dbeafe; color: #1e3a8a; border: 1px solid #bfdbfe; padding: 3px 8px; border-radius: 4px; font-size: 0.76rem; font-weight: 700; margin-bottom: 8px; }
    .model-box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 6px; font-size: 0.91rem; line-height: 1.62; }
    .level-table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 0.83rem; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 7px 10px; text-align: left; }
    .level-table th { background: #f1f5f9; color: #1e293b; font-weight: 700; }
    .print-btn { background: #1e3a8a; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 600; }
    @media print { .no-print { display: none !important; } body { padding: 10mm; background: white; max-width: none; } .q-card { box-shadow: none; border: 1px solid #cbd5e1; page-break-inside: avoid; } }
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
    <a href="/?unit=richard_and_john&view=mock-exams" style="color: #1e3a8a; text-decoration: none; font-weight: bold;">&larr; Back to GCSE Mock Exams Hub</a>
    <button class="print-btn" onclick="window.print()">Print Teacher Mark Scheme</button>
  </div>

  <div class="banner" data-department-name="The History Department">
    <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #bfdbfe; font-weight: 700;"><span class="school-brand-target">The History Department</span> &bull; The History Revision Hub Teacher Mark Scheme</div>
    <h1 style="margin: 6px 0 0 0; font-size: 1.45rem;">${esc(mock.seriesLabel)}: King Richard I &amp; King John, 1189&ndash;1216</h1>
    <div style="margin-top: 6px; font-size: 0.9rem; color: #dbeafe;">Pearson Edexcel GCSE Paper 2 Option B2 (1HI0/B2) &bull; 32 Marks Total (Zero SPaG) &bull; ${esc(mock.subtitle)}</div>
  </div>

  <div class="q-card">
    <div class="radar-tag">${esc(mock.q4a.tag)}</div>
    <div class="q-title">4(a) ${esc(mock.q4a.stem)} [4 Marks]</div>
    <div class="clue-box"><strong>Target:</strong> AO1 (4 marks: 2 &times; 2 marks). Award 1 mark for identifying each valid feature and a 2nd mark for accurate supporting historical detail.</div>
    <div class="model-box">
      <strong>Feature 1 (2 / 2 Marks):</strong><br>${mock.q4a.f1}<br><br>
      <strong>Feature 2 (2 / 2 Marks):</strong><br>${mock.q4a.f2}
    </div>
  </div>

  <div class="q-card">
    <div class="radar-tag">${esc(mock.q4b.tag)}</div>
    <div class="q-title">4(b) ${esc(mock.q4b.stem)} [12 Marks]</div>
    <div class="clue-box"><strong>Target:</strong> AO1 (6 marks) &amp; AO2 (6 marks). Responses relying solely on the two stimulus bullets without own knowledge are capped at Level 2 (max 6/12 marks).</div>
    <table class="level-table">
      <tr><th>Level</th><th>Marks</th><th>Descriptor</th></tr>
      <tr><td>Level 4</td><td>10&ndash;12</td><td>Analytical explanation of causation consistently directed at the conceptual focus, deploying precise B2 detail and independent own knowledge across 3 coherent aspects.</td></tr>
      <tr><td>Level 3</td><td>7&ndash;9</td><td>Clear causal explanation supported by accurate factual detail beyond the stimulus (capped at 8/12 without own knowledge).</td></tr>
      <tr><td>Level 2</td><td>4&ndash;6</td><td>Some causal explanation or narrative description with implicit links (max 6/12 if stimulus-only).</td></tr>
      <tr><td>Level 1</td><td>1&ndash;3</td><td>Simple or generalised assertions of causation with limited factual support.</td></tr>
    </table>
    <div class="model-box">
      <strong>Grade 9 Exemplar Model Answer (Level 4 &mdash; 12 / 12 Marks):</strong><br>
      ${mock.q4b.model}
    </div>
  </div>

  <div class="q-card">
    <div class="radar-tag">${esc(mock.q4c1.tag)} &bull; Choice (c)(i) [16 Marks &mdash; Zero SPaG]</div>
    <div class="q-title">4(c)(i) ${esc(mock.q4c1.stem)} [16 Marks]</div>
    <div class="clue-box"><strong>Target:</strong> AO1 (6 marks) &amp; AO2 (10 marks). Note: Paper 2 Booklet B carries <strong>0 SPaG marks</strong>. Responses without own knowledge beyond the stimulus bullets cannot progress above Level 2 (max 8/16 marks).</div>
    <table class="level-table">
      <tr><th>Level</th><th>Marks</th><th>Descriptor</th></tr>
      <tr><td>Level 4</td><td>13&ndash;16</td><td>Sustained evaluative judgement applying explicit criteria throughout to weigh the stated factor against counter-factors, supported by precise wide-ranging B2 knowledge.</td></tr>
      <tr><td>Level 3</td><td>9&ndash;12</td><td>Balanced explanation analysing both sides with accurate own knowledge and an overall judgement.</td></tr>
      <tr><td>Level 2</td><td>5&ndash;8</td><td>Some analytical explanation with implicit evaluation (stimulus-only responses capped at 8/16).</td></tr>
      <tr><td>Level 1</td><td>1&ndash;4</td><td>Simple or generalised assertions with little supporting detail.</td></tr>
    </table>
    <div class="model-box">
      <strong>Grade 9 Exemplar Model Answer (Level 4 &mdash; 16 / 16 Marks):</strong><br>
      ${mock.q4c1.model}
    </div>
  </div>

  <div class="q-card">
    <div class="radar-tag">${esc(mock.q4c2.tag)} &bull; Choice (c)(ii) [16 Marks &mdash; Zero SPaG]</div>
    <div class="q-title">4(c)(ii) ${esc(mock.q4c2.stem)} [16 Marks]</div>
    <div class="clue-box"><strong>Target:</strong> AO1 (6 marks) &amp; AO2 (10 marks). Mark using the identical 16-mark Level 1&ndash;4 tariff above (0 SPaG marks).</div>
    <div class="model-box">
      <strong>Grade 9 Exemplar Model Answer (Level 4 &mdash; 16 / 16 Marks):</strong><br>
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
  const fullBytes = await merged.save({ useObjectStreams: true });
  const fullPdfPath = path.join(PUB_PDF_DIR, 'richard_and_john_mastery_pack_FULL.pdf');
  fs.writeFileSync(fullPdfPath, fullBytes);
  fs.writeFileSync(path.join(PUB_UNIT_DIR, 'mastery_pack_full.html'), fullHtmlParts[0], 'utf8');
  fs.writeFileSync(path.join(ROOT_UNIT_DIR, 'mastery_pack_full.html'), fullHtmlParts[0], 'utf8');
  const fullParsed = await pdfParse(fs.readFileSync(fullPdfPath));
  console.log(`✅ Merged unified richard_and_john_mastery_pack_FULL.pdf (${fullParsed.numpages} pages)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
