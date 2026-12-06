/**
 * scripts/generate_anglo_saxon_norman_mastery_pack.cjs
 *
 * Compiles the 4 Edexcel Paper 2 Booklet B Option B1 (1HI0/B1) 32-Mark Summative Mock Papers,
 * their 4 paired Teacher Mark Schemes & Grade 9 WAGOLLs, and the unified
 * Complete Course Mastery Exam Pack (`anglo_saxon_norman_mastery_pack_FULL.pdf`).
 *
 * Strictly calibrated to Paper 2 Booklet B British Depth Tariffs (32 Marks Total, 0 SPaG):
 * - Q1(a) & Q1(b): Describe one feature of... (2 × 2m)
 * - Q2: Explain why... (12 marks + 2 stimulus bullets + own knowledge)
 * - Q3 / Q4: "[Statement]." How far do you agree? (16 marks, choice of two, 0 SPaG)
 *
 * Outputs (100% URL-matched to `data/anglo_saxon_norman.json`):
 * - public/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_{1..4}_paper.pdf (12/12 pages verified via pdf-parse)
 * - public/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_{1..4}_markscheme.pdf
 * - public/pdfs/anglo_saxon_norman_mastery_pack_FULL.pdf
 * - HTML mirrors in public/units/anglo_saxon_norman/ & units/anglo_saxon_norman/
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'anglo_saxon_norman');
const ROOT_UNIT_DIR = path.join(ROOT, 'units', 'anglo_saxon_norman');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'anglo_saxon_norman');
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
      H R H - 1 H I 0 - B 1 - M O C K
    </div>
  </div>`;

const MOCK_PAPERS = [
  {
    num: 1,
    paperId: 'anglo_saxon_norman_mock_1_paper',
    msId: 'anglo_saxon_norman_mock_1_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 1',
    subtitle: 'Anglo-Saxon Law, the 1066 Battles, Northern Resistance & Feudalism',
    q4a: {
      tag: 'Key Topic 1.1: Anglo-Saxon Local Government & Law (c1060)',
      stem: 'Describe two features of Anglo-Saxon local law enforcement in c1060.',
      f1: 'One feature of Anglo-Saxon law enforcement was collective neighbourhood policing through ten-man tithings and the hue and cry. Every free male aged twelve or older belonged to a tithing bound to bring an offending member to court, and anyone hearing the hue and cry had to pursue the suspect immediately or face a communal fine.',
      f2: 'A second feature was blood-price compensation called wergild alongside trial by ordeal. Rather than allowing destructive blood-feuds, hundred courts enforced fixed cash wergild tariffs set by social rank (1,200 shillings for a thegn; 200 shillings for a ceorl), or relied on parish priests to test guilt before God with hot iron or boiling water.',
    },
    q4b: {
      tag: 'Key Topic 2.2: Anglo-Saxon Resistance, 1068–71',
      stem: 'Explain why Anglo-Saxon rebellions between 1068 and 1071 failed to overthrow King William I.',
      stimulus: ['lack of unity among Anglo-Saxon rebels', 'motte-and-bailey castles'],
      model:
        'First, Anglo-Saxon resistance between 1068 and 1071 failed because risings erupted separately across isolated regions rather than as one coordinated national campaign. Exeter rebelled first under Gytha in early 1068, Earls Edwin and Morcar rose briefly in Mercia that summer, Edgar Aethling and northern rebels struck York in 1069, and Hereward the Wake held Ely only in 1070–71. Because rebels lacked a single undisputed leader and Danish King Sweyn Estrithsson repeatedly accepted William’s silver bribes to sail away, William could concentrate his royal army against one region at a time.<br><br>Second, William’s rapid construction of roughly 500 motte-and-bailey castles gave small mounted Norman garrisons permanent military control over key towns and river crossings. Built in weeks by forced English labour at strategic centres such as Exeter, Warwick, Nottingham, Lincoln, and twin castles astride the Ouse at York, raised earthen mottes and timber stockades sheltered knights until royal relief columns arrived and launched swift cavalry raids across surrounding shires.<br><br>Finally, William combined decisive personal speed and flexible diplomacy with ruthless winter terror during the Harrying of the North (1069–70). While pardoning wavering earls in 1068 and paying off Danish fleets in 1069–70 split enemy coalitions, systematically burning crops, plough-teams, and barns between the Humber and Tees starved Yorkshire into wasteland so future rebel armies or Danes could no longer live off northern land.',
    },
    q4c1: {
      tag: 'Key Topic 1.3–1.4: Rival Claimants & Battle of Hastings (1066)',
      stem: '‘King Harold’s march north to fight Harald Hardrada at Stamford Bridge was the main reason why William won the Battle of Hastings.’ How far do you agree? Explain your answer.',
      stimulus: ['exhaustion of the English army', 'Norman knights and feigned retreats'],
      model:
        'Harold’s gruelling northern campaign to crush Harald Hardrada at Stamford Bridge gravely weakened English fighting strength and timing, yet Duke William’s tactical command and combined-arms feigned retreats on 14 October 1066 were ultimately the decisive reason he broke the Senlac shield wall.<br><br>On one hand, Hardrada’s September invasion crippled Harold’s strategic position before Hastings even began. Forced to disband his southern fyrd on 8 September when provisions ran out, Harold had to march 185 miles north in five days after Gate Fulford (20 September). Although his surprise victory at Stamford Bridge (25 September) killed Hardrada and Tostig, fierce hand-to-hand combat cost elite housecarls, left Edwin and Morcar’s northern levies behind, and pulled Harold 250 miles from Sussex just as Channel winds shifted on 27 September—tempting him to rush south before full fyrd reinforcements gathered.<br><br>On the other hand, exhaustion alone did not lose Hastings: for over six hours on 14 October Harold’s dense uphill shield wall repelled every frontal Norman assault. When panic spread along William’s left wing that the Duke was dead, only William’s personal leadership—pushing back his nasal helmet and rallying knights to encircle pursuing English footmen—saved his army from rout.<br><br>Above all, Norman combined-arms flexibility proved decisive where Saxon infantry stood fixed on foot. Turning morning panic into two deliberate afternoon feigned retreats lured English fyrdmen and housecarls off Senlac ridge onto open slopes where mailed heavy cavalry cut them down, while high-angled arrow volleys thinned defenders around Harold until the King and his brothers Gyrth and Leofwine were slain. Overall, Stamford Bridge denied Harold fresh numbers, yet William’s battlefield adaptability converted an uphill stalemate into total victory.',
    },
    q4c2: {
      tag: 'Key Topic 3.1: Feudal System & Scale of Social Change (1066–88)',
      stem: '‘The introduction of the feudal system completely transformed life for everyone in England after 1066.’ How far do you agree? Explain your answer.',
      stimulus: ['tenants-in-chief and knight service', 'peasant farming life in villages'],
      model:
        'The introduction of conditional feudalism revolutionised landownership, military service, and elite power at the top of English society, yet daily farming routines and heavy obligations at the base of ordinary villages showed striking continuity—meaning feudalism transformed England unevenly rather than identically for everyone.<br><br>At the summit of society, change was total and irreversible. Whereas over 4,000 Anglo-Saxon thegns had held inheritable bookland in 1066, by 1086 King William claimed ultimate ownership of all English soil, keeping roughly 20 per cent as royal demesne and granting half to ~190 overwhelmingly Norman baronial tenants-in-chief (leaving just two significant English tenants-in-chief). Every fief now depended on sworn homage, strict forfeiture for treason, costly feudal reliefs on inheritance, and supplying part of a fixed ~5,000-knight quota for 40 days’ service a year.<br><br>Within rural manors, ordinary English villagers also experienced harsher legal subordination and downward pressure on status. Independent free ceorls shrank sharply between 1066 and 1086 as French lords and Domesday commissioners reclassified thousands into legally tied villeins, bordars, and cottars bound to perform unpaid week-work on the lord’s demesne under Norman bailiffs and newly imposed Forest laws.<br><br>Nevertheless, everyday village life was not completely overturned for everyone. Ploughing open strip fields, grinding grain at the village mill, paying tithes to the parish church, and answering ten-man tithings and the hue and cry continued much as under Edward the Confessor, while enslaved thralls actually fell by ~25 per cent under Church criticism and estate economics. Overall, feudalism swept away the entire Anglo-Saxon ruling class, whereas peasant villagers experienced intensified exploitation within familiar agrarian routines.',
    },
  },
  {
    num: 2,
    paperId: 'anglo_saxon_norman_mock_2_paper',
    msId: 'anglo_saxon_norman_mock_2_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 2',
    subtitle: '1064 Normandy Embassy, Marcher Earldoms, Harrying of the North & Lanfranc',
    q4a: {
      tag: 'Key Topic 1.2: Harold Godwinson’s Embassy to Normandy (1064)',
      stem: 'Describe two features of Harold Godwinson’s embassy to Normandy in 1064.',
      f1: 'One feature of the 1064 embassy was Harold’s capture in Ponthieu and joint military campaign with Duke William. Blown ashore by Channel storms and held prisoner by Count Guy of Ponthieu, Harold was rescued on William’s orders, fought bravely alongside him against Conan of Brittany, and received Norman arms and armour.',
      f2: 'A second feature was Harold’s public oath sworn over sacred Christian relics. As shown on the Bayeux Tapestry, Harold placed both hands upon two reliquary altars and swore to uphold William’s claim to succeed Edward the Confessor—allowing William to brand Harold a perjurer before Pope Alexander II in 1066.',
    },
    q4b: {
      tag: 'Key Topic 2.1: Securing the Kingdom — Marcher Earldoms & Castles (1066–68)',
      stem: 'Explain why the creation of the Marcher earldoms and castle building were important for securing William I’s control of England.',
      stimulus: ['Chester, Shrewsbury, and Hereford', 'features of motte-and-bailey castles'],
      model:
        'First, creating the three compact Marcher earldoms of Chester (Hugh d’Avranches), Shrewsbury (Roger de Montgomery), and Hereford (William FitzOsbern) neutralised raids across the volatile Welsh border while rewarding William’s most trusted Norman companions. Unlike vast Anglo-Saxon earldoms that could rival the Crown, Marcher earldoms were geographically compact yet enjoyed special frontier powers: Marcher earls kept shire court profits, controlled their own sheriffs, paid no royal geld tax so revenues funded defence, and held licence to build castles rapidly without prior royal permission.<br><br>Second, the physical design of motte-and-bailey castles allowed tiny Norman garrisons to dominate large hostile populations quickly and cheaply. Raised earthen mottes topped by timber keeps and wooden palisades above deep ditches could be thrown up in weeks using conscripted local English labour, while enclosed outer baileys stabled warhorses, smithies, and supplies so mounted knights could sally out swiftly to crush trouble across surrounding shires.<br><br>Finally, castles delivered an unmistakable psychological and administrative revolution compared with communal Anglo-Saxon burhs. Whereas burhs had sheltered whole towns against Viking raids, urban castles at London, York, Lincoln, and Warwick demolished hundreds of English houses to tower directly over subject townsfolk, serving simultaneously as sheriff headquarters, tax treasuries, and prisons.',
    },
    q4c1: {
      tag: 'Key Topic 2.3: Legacy of Resistance — Harrying & Landownership (1069–87)',
      stem: '‘The Harrying of the North (1069–70) had a greater impact on securing William I’s hold on England than changes in landownership.’ How far do you agree? Explain your answer.',
      stimulus: ['destruction and waste in Yorkshire', 'forfeiture and Norman tenants-in-chief'],
      model:
        'The winter Harrying of the North in 1069–70 permanently shattered Anglo-Danish rebellion north of the Humber through catastrophic physical destruction, yet the nationwide transfer of landownership from Anglo-Saxon thegns to conditional Norman tenants-in-chief had the deeper, more enduring impact on securing every shire of England down to 1087.<br><br>Unquestionably, the Harrying solved William’s gravest military emergency after rebels and 240 Danish ships wiped out 3,000 Normans at York in September 1069. Ordering columns to burn crops, seed-corn, livestock, and farm tools across freezing winter months triggered famine in which chronicler Orderic Vitalis estimated up to 100,000 perished and starving refugees walked south to Evesham Abbey. Even sixteen years later in the 1086 Domesday Book, roughly 60 per cent of Yorkshire holdings stood recorded as uncultivated ‘waste’, removing any northern supply base for future rebellions or Viking landings.<br><br>However, scorched earth was regionally confined to northern shires, whereas the revolution in landownership dismantled Anglo-Saxon rebel capacity across the entire kingdom. Invoking forfeiture against all who fought at Hastings or joined 1068–71 risings, William dispossessed over 4,000 English thegns so Anglo-Saxon elite landholding collapsed from nearly 100 per cent in 1066 to under 5 per cent by 1086.<br><br>More fundamentally, replacing independent Saxon bookland with conditional feudal tenure bound ~190 new Norman barons directly to royal survival. Every tenant-in-chief held scattered estates across multiple shires—preventing compact regional powerbases as seen when the 1075 Revolt of the Earls fizzled out—and owed knight service, feudal reliefs, and loyalty on pain of instant forfeiture. Overall, while the Harrying crushed northern separatism by terror, land transfer embedded loyal Norman garrisons and self-policing lordship across every hundred in England.',
    },
    q4c2: {
      tag: 'Key Topic 3.1 & 3.3: Lanfranc’s Church Reforms & Normanisation (1070–88)',
      stem: '‘Archbishop Lanfranc’s reforms of the English Church were aimed mainly at strengthening royal control rather than improving spiritual standards.’ How far do you agree? Explain your answer.',
      stimulus: ['replacing Anglo-Saxon bishops and abbots', 'synods, celibacy, and Church courts'],
      model:
        'Archbishop Lanfranc’s reorganisation of the English Church after 1070 served as an indispensable pillar of Norman royal control across every parish and bishopric, yet reducing his work solely to political domination ignores his genuine papal-inspired commitment to monastic discipline, clerical celibacy, and canon law.<br><br>On one hand, Lanfranc’s reforms powerfully reinforced William I’s political and military grip on conquered England. After papal legates deposed pluralist Archbishop Stigand in 1070, Anglo-Saxon prelates were steadily replaced until by 1087 Bishop Wulfstan of Worcester stood as the sole surviving English bishop; new Norman bishops and abbots were feudal tenants-in-chief owing knight quotas and overseeing monumental Romanesque stone cathedrals at Canterbury, Durham, and Lincoln alongside castles. Moving rural sees to fortified urban centres (such as Dorchester to Lincoln and Selsey to Chichester), asserting Canterbury’s primacy over York, and acting as loyal regent who excommunicated rebel earls in 1075 directly protected the Crown.<br><br>On the other hand, Lanfranc was a distinguished Benedictine scholar from Bec whose synods at Winchester (1070, 1076) and London (1075) tackled genuine spiritual abuses criticised across Europe. He outlawed simony (buying Church offices) and pluralism, banned future clerical marriage while pragmatically letting existing married rural priests stay in post, revised monastic constitutions, and multiplied archdeacons to enforce parish discipline.<br><br>Crucially, creating separate spiritual Church courts in 1076 removed moral and clerical cases from secular hundred courts so canon law operated more consistently, even as William and Lanfranc guarded royal supremacy by requiring royal consent before papal letters or excommunications took effect. Overall, for both William and Lanfranc spiritual purity and obedient Norman hierarchy were inseparable halves of one reform vision: godly canon order and royal security reinforced each other.',
    },
  },
  {
    num: 3,
    paperId: 'anglo_saxon_norman_mock_3_paper',
    msId: 'anglo_saxon_norman_mock_3_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 3',
    subtitle: 'Rising Against Tostig, Berkhamsted, 1075 Earls’ Revolt & Domesday Book',
    q4a: {
      tag: 'Key Topic 2.4: Revolt of the Earls (1075)',
      stem: 'Describe two features of the Revolt of the Earls in 1075.',
      f1: 'One feature of the 1075 Revolt was its multi-ethnic leadership hatched at the Exning wedding feast. Anglo-Breton Earl Ralph de Gael of East Anglia and Norman Earl Roger de Breteuil of Hereford conspired with the last English earl, Waltheof of Northumbria, while King William was absent in Normandy, hoping for support from a 200-ship Danish fleet.',
      f2: 'A second feature was its swift defeat by Regent Lanfranc and combined Anglo-Norman forces before the Danes arrived. Waltheof confessed the plot to Lanfranc, while English fyrd troops alongside Bishop Wulfstan of Worcester blocked Roger at the River Severn and besieged Ralph’s bride Emma at Norwich Castle.',
    },
    q4b: {
      tag: 'Key Topic 1.2: Rising Against Earl Tostig (1065)',
      stem: 'Explain why there was a rising against Earl Tostig Godwinson in Northumbria in October 1065.',
      stimulus: ['taxation and Danelaw customs', 'assassination of northern nobles'],
      model:
        'First, Tostig Godwinson provoked deep resentment as a southern West Saxon outsider who ignored Northumbria’s distinct Anglo-Danish laws and imposed heavy geld taxation. Appointed Earl of Northumbria in 1055 after Earl Siward’s death, Tostig spent much of his time at Edward the Confessor’s southern court while overriding traditional northern Danelaw customs and levying far steeper geld assessments than Northumbrian thegns were accustomed to paying.<br><br>Second, Tostig’s use of treacherous political violence shattered trust among leading northern families. Rather than governing by consensus with regional nobles, Tostig had prominent Northumbrian rivals Gospatric and Gamal murdered—reportedly even after promising safe-conduct—convincing northern thegns that no landowner’s life or inheritance was safe under his rule.<br><br>Finally, Tostig’s failure to defend Northumbria against Scottish raids by his personal ally King Malcolm III pushed anger into armed rebellion. When Malcolm ravaged northern England in 1061 while Tostig was away on pilgrimage to Rome, Tostig refused to retaliate; in October 1065 two hundred armed thegns seized York, killed Tostig’s housecarls, outlawed him, and invited Mercian noble Morcar to become their earl.',
    },
    q4c1: {
      tag: 'Key Topic 1.4 & 2.1: Submission of the Earls at Berkhamsted (Late 1066)',
      stem: '‘William’s brutal devastation during the March on London was the main reason why English leaders submitted to him at Berkhamsted in December 1066.’ How far do you agree? Explain your answer.',
      stimulus: ['harrying around London and seizing Winchester', 'weaknesses of Edgar Aethling and the surviving earls'],
      model:
        'William’s calculated devastation along his wide loop around London applied decisive military and economic pressure, yet English leaders submitted at Berkhamsted in December 1066 primarily because Hastings had decapitated English military command, leaving teenager Edgar Aethling and divided earls unable to organise resistance.<br><br>Undoubtedly, William’s post-Hastings campaign combined strategic brilliance with intimidating force. Delayed briefly by dysentery at Dover, William secured Channel supply ports, accepted Canterbury’s surrender, and seized the royal treasury at Winchester from Queen Edith. Rather than storming fortified London Bridge head-on after a sharp skirmish at Southwark, he marched west across the Thames at Wallingford—winning Archbishop Stigand’s submission—and burned villages north-east to Berkhamsted, starving London of supplies and threatening noble estates.<br><br>Equally, however, English resistance crumbled from within due to irreplaceable leadership losses on 14 October. Because King Harold and both adult brothers Gyrth and Leofwine had died alongside their finest housecarls at Hastings, the London Witan elected fourteen-year-old Edgar Aethling—who possessed royal blood yet zero military experience, personal wealth, or armed retinue.<br><br>Furthermore, political hesitation among Earls Edwin and Morcar plus medieval religious beliefs tipped the balance toward accommodation. Having already suffered heavy casualties at Gate Fulford in September, Edwin and Morcar shrank from risking ruin for an untried boy, while churchmen led by Archbishop Ealdred of York feared that resisting a papal-blessed victor meant defying God’s judgement—especially when William promised gracious lordship at Berkhamsted. Overall, William’s scorched encirclement tightened the noose, yet shattered English leadership made surrender unavoidable.',
    },
    q4c2: {
      tag: 'Key Topic 3.2: Domesday Survey & Norman Government (1085–86)',
      stem: '‘The main significance of the Domesday Book (1086) was financial.’ How far do you agree? Explain your answer.',
      stimulus: ['maximising geld tax and feudal reliefs', 'resolving land disputes and military security'],
      model:
        'Extracting maximum royal revenue through geld taxation and feudal valuations lay at the heart of King William’s December 1085 Gloucester inquest, yet Domesday Book proved equally significant as a legal title-register settling twenty years of chaotic land seizures and as a military audit culminating in the Oath of Salisbury.<br><br>Financial motives were unmistakably central. Shaken by the costly 1085 invasion threat from King Knut IV of Denmark and Count Robert of Flanders—when billeting thousands of French mercenaries strained royal coffers—William sent commissioners across seven circuits asking how many hides, ploughs, villeins, mills, and fishponds each of 13,418 settlements held in 1066, when granted, and in 1086, plus whether estates could yield more. Exposing hidden tax exemptions and recording exact cash values allowed royal officials to raise heavy geld taxes and price feudal reliefs, wardships, and royal demesne rents accurately.<br><br>Yet Domesday’s legal and political significance was just as transformative. Testified under oath before mixed hundred juries of four Frenchmen and four English villagers, Domesday immortalised the 95 per cent transfer of English land into written Latin law, resolving thousands of bitter boundary and tenure disputes while giving no right of appeal—hence English onlookers nicknamed it ‘Domesday’, like Christ’s Last Judgement.<br><br>Finally, the survey underpinned military security and personal fealty to the Crown. Knowing every tenant-in-chief’s exact land wealth enabled William to summon not only barons but all major sub-tenant landholders to Old Sarum on 1 August 1086 to swear the Oath of Salisbury directly to him above any intermediate lord. Overall, while urgent tax needs triggered the survey, Domesday functioned simultaneously as treasury ledger, supreme legal deed, and feudal security charter.',
    },
  },
  {
    num: 4,
    paperId: 'anglo_saxon_norman_mock_4_paper',
    msId: 'anglo_saxon_norman_mock_4_markscheme',
    seriesLabel: 'Hub Predicted Radar Mock Paper 4',
    subtitle: 'High-Yield Specification Targets: Forest Laws, Sheriffs, Bishop Odo & 1088',
    q4a: {
      tag: 'Key Topic 3.2: Norman Government — The Royal Forest',
      stem: 'Describe two features of William I’s Forest laws.',
      f1: 'One feature of William I’s Forest laws was the vast extension of special royal hunting reserves across roughly eighteen per cent of England, including Hampshire’s New Forest where villages and farms were cleared. Inside royal ‘forest’, special courts protected both ‘venison’ (red, fallow, and roe deer plus wild boar) and ‘vert’ (the trees and undergrowth feeding them).',
      f2: 'A second feature was harsh physical punishment and lucrative fines that applied even on private land inside forest boundaries. Ordinary villagers were banned from carrying bows, keeping un-lawed hunting dogs, or clearing woodland, while poachers caught killing the King’s deer faced blinding, mutilation, or heavy cash fines paid straight into the royal treasury.',
    },
    q4b: {
      tag: 'Key Topic 3.3–3.4: Bishop Odo & the Disputed Succession of 1088',
      stem: 'Explain why Bishop Odo’s rebellion against King William II (Rufus) failed in 1088.',
      stimulus: ['support from Archbishop Lanfranc and the English fyrd', 'Duke Robert Curthose’s failure to invade'],
      model:
        'First, King William Rufus moved swiftly upon his father’s September 1087 death to secure England’s levers of legitimacy and cash before rebels could organise. Crossing quickly from Rouen with his dying father’s letter to Archbishop Lanfranc, Rufus won immediate coronation at Westminster alongside control of the royal treasury at Winchester, giving him sacred royal authority, Church backing, and silver to pay loyal garrisons.<br><br>Second, Rufus rallied overwhelming English support—including roughly 30,000 English fyrd militia and English bishops led by Wulfstan of Worcester—by promising fair taxation, honest courts, and relief from harsh Forest abuses. Seeing arrogant Norman barons led by hated former regent Odo of Bayeux as their worst oppressors, English shire levies marched eagerly for Rufus to storm Tonbridge, capture Pevensey after six weeks, and starve Odo out of Rochester Castle when summer heat and flies bred disease inside the walls.<br><br>Finally, Odo’s rebellion collapsed because its figurehead claimant, Duke Robert Curthose, failed to cross the Channel from Normandy. Although cross-Channel magnates such as Odo and Robert of Mortain rebelled precisely to reunite Normandy and England under one pliable ruler, Curthose squandered money, delayed mustering ships, and sent only a tiny advance force intercepted at sea by English sailors—leaving Rochester isolated until Odo surrendered in disgrace and perpetual exile.',
    },
    q4c1: {
      tag: 'Key Topic 3.2: Norman Government — Centralisation, Earls & Sheriffs',
      stem: '‘Norman government under William I relied mainly on keeping Anglo-Saxon institutions rather than introducing changes.’ How far do you agree? Explain your answer.',
      stimulus: ['shires, writs, and the geld tax', 'castles, Norman sheriffs, and reduced earldoms'],
      model:
        'William I shrewdly preserved the lucrative administrative machinery of Anglo-Saxon shires, writs, and silver mints, yet Norman government ultimately relied on radical structural changes—replacing great earls with powerful castle-holding baronial sheriffs, feudal tenure, regents, and Latin royal centralisation.<br><br>On one hand, England’s pre-1066 state was already Europe’s most sophisticated tax-raising system, so William kept its core tools intact. Forty shires subdivided into hundreds and ten-man tithings continued policing villages through the hue and cry; royal moneyers still struck high-grade silver pennies on periodic cycles (such as the 1083–86 PAXS issue); hide-based geld taxes were levied even heavier and more frequently than under Edward; and sealed royal writs continued carrying direct Crown orders into shire courts.<br><br>On the other hand, William transformed who wielded local power and removed every counterweight to the Crown. Whereas great Anglo-Saxon earls of Wessex, Mercia, and Northumbria had rivalled Edward the Confessor, William broke up giant earldoms into much smaller units, leaving numerous shires with no earl at all. Consequently, newly appointed Norman sheriffs—such as Picot of Cambridgeshire and Urse d’Abetot of Worcestershire—became unchecked royal enforcers answering only to the King while commanding urban castles, managing the 20 per cent royal demesne, and pocketing surplus tax farms.<br><br>Moreover, cross-Channel rule introduced entirely new Norman instruments of control: regents (Odo, FitzOsbern, and Lanfranc) governing during William’s long absences in Normandy, Latin replacing Old English in royal chancery writs after 1070, harsh Forest laws, the collective murdrum fine protecting Normans, and the 1086 Domesday inquest. Overall, William kept the efficient Anglo-Saxon engine, yet rebuilt its drivers, castles, and centralized royal controls completely.',
    },
    q4c2: {
      tag: 'Key Topic 1.2–1.3: Causes of the 1066 Succession Crisis',
      stem: '‘Edward the Confessor’s childlessness was the main reason for the succession crisis of 1066.’ How far do you agree? Explain your answer.',
      stimulus: ['death of Edward without an heir (5 January 1066)', 'rival claims of Harold Godwinson, Duke William, and Harald Hardrada'],
      model:
        'Edward the Confessor’s failure to father a son created the underlying dynastic vacuum on 5 January 1066, yet childlessness only exploded into a three-way military crisis because of Edward’s contradictory promises, Godwin over-mightiness, and exiled Tostig’s alliance with Harald Hardrada.<br><br>Unquestionably, Edward’s childless marriage to Edith of Wessex removed the normal expectation of an undisputed adult royal son. Furthermore, the nearest blood heir of the ancient West Saxon royal line—Edgar Aethling, grandson of Edmund Ironside returned from Hungary in 1057—was only about fourteen years old in January 1066, lacking adult military experience or wealthy estates just when England braced for foreign attack.<br><br>However, Edward’s own political zigzags turned a manageable succession into irreconcilable rival claims. Raised in Normandy until 1041, Edward had reportedly promised the English throne to his cousin Duke William during the Godwins’ 1051–52 exile—a claim reinforced when Harold swore his 1064 relic oath in Normandy—before reversing course on his deathbed on 5 January 1066 by entrusting protection of the kingdom to his brother-in-law Earl Harold.<br><br>Crucially, the ambition and internal split of the House of Godwin made peaceful compromise impossible. Commanding £7,500 of estates across southern England, Harold secured immediate election and coronation by the Witan on 6 January so England had a proven warrior-king, instantly provoking William’s papal-backed invasion fleet. Simultaneously, Harold’s 1065 decision to exile his unpopular brother Tostig from Northumbria drove Tostig to recruit Norwegian warrior-king Harald Hardrada (claiming via a 1038 Harthacnut–Magnus pact). Overall, Edward’s childlessness loaded the crisis, yet contradictory royal promises and Godwin rivalries lit the fuse.',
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
  <title>${esc(mock.seriesLabel)}: Anglo-Saxon and Norman England, c1060–88 | The History Revision Hub</title>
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
            <div style="font-size: 14pt; font-weight: 900; letter-spacing: 0.5px;">1HI0/B1</div>
          </div>
        </div>
        <div style="border-top: 1.5px solid #000; padding-top: 8px;">
          <div style="font-size: 18pt; font-weight: 900; margin: 0; line-height: 1.1;">History</div>
          <div style="font-size: 10.5pt; font-weight: 800; margin-top: 2px;">
            BOOKLET B1: Anglo-Saxon and Norman England, c1060–88 (${esc(mock.subtitle)})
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
            <li>There are two booklets in Paper 2. <strong>This is booklet B1.</strong></li>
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
      <div style="font-size: 12pt; font-weight: 800; margin-bottom: 3px;">Anglo-Saxon and Norman England, c1060–88</div>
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
      TOTAL FOR BOOKLET B1 = 32 MARKS<br>
      <span style="font-size: 8.5pt; font-weight: 700; color: #52525b;">END OF PAPER 2 BOOKLET B1</span>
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
  <title>Teacher Mark Scheme: ${esc(mock.seriesLabel)} — Anglo-Saxon &amp; Norman England | The History Revision Hub</title>
  <style>
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif; }
    body { margin: 0 auto; padding: 24px; background: #f8fafc; color: #0f172a; max-width: 920px; }
    .banner { background: linear-gradient(135deg, #78350f 0%, #92400e 100%); color: white; padding: 22px 24px; border-radius: 10px; margin-bottom: 22px; }
    .q-card { background: white; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 20px; margin-bottom: 20px; box-shadow: 0 2px 6px rgba(0,0,0,0.04); }
    .q-title { font-weight: 800; font-size: 1.08rem; color: #78350f; margin-bottom: 8px; }
    .clue-box { background: #fffbeb; border-left: 4px solid #d97706; padding: 10px 14px; border-radius: 4px; font-size: 0.88rem; margin-bottom: 12px; line-height: 1.45; }
    .radar-tag { display: inline-block; background: #fef3c7; color: #92400e; border: 1px solid #fde68a; padding: 3px 8px; border-radius: 4px; font-size: 0.76rem; font-weight: 700; margin-bottom: 8px; }
    .model-box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 6px; font-size: 0.91rem; line-height: 1.62; }
    .level-table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 0.83rem; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 7px 10px; text-align: left; }
    .level-table th { background: #f1f5f9; color: #1e293b; font-weight: 700; }
    .print-btn { background: #78350f; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 600; }
    @media print { .no-print { display: none !important; } body { padding: 10mm; background: white; max-width: none; } .q-card { box-shadow: none; border: 1px solid #cbd5e1; page-break-inside: avoid; } }
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
    <a href="/?unit=anglo_saxon_norman&view=mock-exams" style="color: #92400e; text-decoration: none; font-weight: bold;">&larr; Back to GCSE Mock Exams Hub</a>
    <button class="print-btn" onclick="window.print()">Print Teacher Mark Scheme</button>
  </div>

  <div class="banner" data-department-name="The History Department">
    <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #fde68a; font-weight: 700;"><span class="school-brand-target">The History Department</span> &bull; The History Revision Hub Teacher Mark Scheme</div>
    <h1 style="margin: 6px 0 0 0; font-size: 1.45rem;">${esc(mock.seriesLabel)}: Anglo-Saxon &amp; Norman England, c1060–88</h1>
    <div style="margin-top: 6px; font-size: 0.9rem; color: #fef3c7;">Pearson Edexcel GCSE Paper 2 Option B1 (1HI0/B1) &bull; 32 Marks Total (Zero SPaG) &bull; ${esc(mock.subtitle)}</div>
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
      <tr><td>Level 4</td><td>10–12</td><td>Analytical explanation of causation consistently directed at the conceptual focus, deploying precise B1 detail and independent own knowledge across 3 coherent aspects.</td></tr>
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
      <tr><td>Level 4</td><td>13–16</td><td>Sustained evaluative judgement applying explicit criteria throughout to weigh the stated factor against counter-factors, supported by precise wide-ranging B1 knowledge.</td></tr>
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

  // Merge all 4 Mock Papers + 4 Mark Schemes into unified Mastery Exam Pack PDF
  const merged = await PDFDocument.create();
  for (const p of allMergedPaths) {
    const src = await PDFDocument.load(fs.readFileSync(p));
    const copied = await merged.copyPages(src, src.getPageIndices());
    copied.forEach((pg) => merged.addPage(pg));
  }
  const fullBytes = await merged.save();
  const fullPdfPath = path.join(PUB_PDF_DIR, 'anglo_saxon_norman_mastery_pack_FULL.pdf');
  fs.writeFileSync(fullPdfPath, fullBytes);
  fs.writeFileSync(path.join(PUB_UNIT_DIR, 'mastery_pack_full.html'), fullHtmlParts[0], 'utf8');
  fs.writeFileSync(path.join(ROOT_UNIT_DIR, 'mastery_pack_full.html'), fullHtmlParts[0], 'utf8');
  const fullParsed = await pdfParse(fs.readFileSync(fullPdfPath));
  console.log(`✅ Merged unified anglo_saxon_norman_mastery_pack_FULL.pdf (${fullParsed.numpages} pages)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
