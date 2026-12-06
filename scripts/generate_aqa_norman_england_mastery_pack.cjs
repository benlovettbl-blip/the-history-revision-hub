/**
 * scripts/generate_aqa_norman_england_mastery_pack.cjs
 *
 * Compiles 3 Complete Unseen 40-Mark AQA GCSE (9-1) History Paper 2 Section B (8145/2B/A)
 * Summative Mock Papers, 3 Paired Teacher Mark Schemes & Level 4 Grade 9 WAGOLLs,
 * and the unified Complete Course Mastery Exam Pack (`public/pdfs/aqa_norman_england_mastery_pack_FULL.pdf`).
 *
 * Strictly calibrated to AQA Paper 2 Section B (8145/2B/A) Tariffs (40 Marks • 50 Mins • 0 SPaG):
 *  - Q01 (8m): How convincing is Interpretation A? (Content + Contextual Knowledge ONLY — Zero Provenance!)
 *  - Q02 (8m): Explain what was important about...
 *  - Q03 (8m): Write an account of...
 *  - Q04 (16m, 0 SPaG): Historic Environment (2027 Battle of Hastings / 2028 The White Tower / 2029 Castle Acre Priory)
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'aqa_norman_england');
const ROOT_UNIT_DIR = path.join(ROOT, 'units', 'aqa_norman_england');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'aqa_norman_england');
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
    paperId: 'aqa_norman_england_mock_1_paper',
    msId: 'aqa_norman_england_mock_1_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 1 (2027 Specified Site)',
    subtitle: '1066 Claims, Harrying & Revolts, Domesday Book & Historic Environment: Battle of Hastings (1066)',
    interpTopic: 'why Edgar Ætheling and Harald Hardrada failed to prevent Harold Godwinson taking the crown in January 1066',
    interpA: {
      label: 'Interpretation A',
      provenance: 'Adapted from an early twentieth-century constitutional survey of 1066 (1924)',
      text: 'Harold Godwinson seized the English crown in January 1066 strictly through unlawful force against the Witan’s wishes. Practically every great Anglo-Saxon earl backed fourteen-year-old Edgar Ætheling as rightful royal heir, and no English noble feared foreign invasion from Scandinavia or Normandy when Edward the Confessor died.',
    },
    q1: {
      stem: 'How convincing is Interpretation A about Harold Godwinson’s accession to the English throne in January 1066? Explain your answer based on your contextual knowledge and what it says in Interpretation A.',
      model:
        '<p>Interpretation A is convincing in noting that young Edgar Ætheling held the closest direct royal blood descent to the House of Wessex as grandson of King Edmund Ironside. Had age and military security not mattered, Wessex loyalists possessed clear dynastic grounds to favour Edgar after childless Edward the Confessor died on 5 January 1066.</p><p>However, Interpretation A is largely unconvincing because it reverses both Witan backing and urgent military reality. Far from seizing power against the council, Earl Harold of Wessex held vast lands, commanded seasoned housecarls, and won rapid endorsement from leading nobles and clergy on the Witan, receiving his crown on 6 January 1066 at Westminster Abbey. Senior nobles feared fourteen-year-old Edgar could not defend England against imminent invasion threats from Harald Hardrada in Norway—soon joined by Harold’s exiled brother Tostig—or from Duke William of Normandy, whose claim rested on an alleged earlier promise by Edward and Harold’s 1064 oath.</p>',
    },
    q2: {
      stem: 'Explain what was important about King William I’s Harrying of the North (1069–70) for Norman control of England.',
      model:
        '<p>The Harrying of the North was immediately important for shattering armed regional rebellion where military garrisons alone had failed. After northern rebels murdered Robert de Comines at Durham in 1069, allied with King Sweyn Estrithson’s Danish fleet, and wiped out Norman garrisons in York, William paid off the Danes and systematically scorched villages, crops, barns, and livestock from Yorkshire to the Tees across winter 1069–70—removing food bases so no rebel host or Viking fleet could survive inland.</p><p>In the longer term, the Harrying reshaped northern society and deterred major English-wide risings across the remainder of William’s reign. Chronicler Orderic Vitalis estimated over 100,000 perished from famine, while Domesday Book still recorded vast northern estates marked ‘waste’ sixteen years later. Combined with twin timber-and-earth castles in York and northern shire redistribution under trusted barons, brutal devastation ended coordinated English military resistance beyond the isolated 1070–71 Fenland stand under Hereward at Ely.</p>',
    },
    q3: {
      stem: 'Write an account of the ways in which King William I used feudalism to strengthen royal power between 1066 and 1087.',
      model:
        '<p>William I first transformed landholding through systematic confiscation and conditional tenure rather than hereditary freehold. Following rebellions between 1066 and 1071, around 4,000 Anglo-Saxon thegns were dispossessed in favour of roughly 200 French tenants-in-chief—led by trusted kin such as Bishop Odo and Count Robert of Mortain—whose estates were deliberately scattered across shires outside Marcher border earldoms so barons could not easily raise regional private armies.</p><p>He then bound every layer of the landowning elite into royal military service and financial dependence through homage, subinfeudation, and Domesday. Tenants-in-chief knelt unarmed in formal homage swearing fealty to the king, owed specified quotas of knight service for forty days a year alongside castle-guard, and paid heavy feudal reliefs whenever heirs inherited or wardships if heirs were minors. Culminating in the 1086 Oath of Salisbury—where major landholders and sub-vassals alike swore loyalty directly to King William above any intermediate lord—feudalism delivered a standing Norman cavalry force and unchallenged royal overlordship by 1087.</p>',
    },
    q4: {
      siteName: '2027 Specified Site: Battle of Hastings (Senlac Hill, East Sussex)',
      stem: '‘The main reason Duke William won the Battle of Hastings was his tactical leadership and preparation.’ How far does a study of the Battle of Hastings support this statement?',
      model:
        '<p>Battlefield evidence from Senlac Hill strongly confirms that Duke William’s preparation and battlefield command were decisive in winning the Battle of Hastings on 14 October 1066. Selecting a sheltered landing at Pevensey and rapidly fortifying a timber motte at Hastings port while ravaging surrounding Sussex manors provoked Harold II into marching down early to block further Norman breakout from the coastal peninsula. During the day-long clash along the steep northern ridge of Senlac Hill—flanked by marshy streams and boggy ground guarding Telham Hill below—when afternoon panic spread over rumours of William’s death, the Duke famously tipped back his nasal helmet and rallied fleeing knights before coordinating archers firing plunging volleys over interlocked English shields alongside two or three disciplined feigned retreats.</p><p>However, physical geography and Harold Godwinson’s preceding campaign equally shaped the outcome along that narrow sandstone crest. Marching north 190 miles in four days to smash Harald Hardrada and Tostig at Stamford Bridge on 25 September drained England’s housecarl elite and forced Harold into Senlac with weary men before distant shire fyrd levies arrived. Because Harold anchored a tight defensive shieldwall along roughly 700 metres of steep ridge top—where uphill cavalry charges bounced off heavy battle-axes for hours—the English stood undefeated until over-eager fyrd soldiers broke ranks down the slope chasing Norman feigned flights, punching fatal gaps in the line.</p><p>Ultimately, leadership and pre-battle attrition proved inseparable on Senlac Ridge: Harold’s brave defensive posture and favourable ridge terrain kept England intact all morning, yet William’s prepared logistics, calm helmet-rally under fire, and combined-arms use of archers with feigned cavalry retreats broke the thinned shieldwall and killed Harold late in the afternoon.</p>',
    },
  },
  {
    num: 2,
    paperId: 'aqa_norman_england_mock_2_paper',
    msId: 'aqa_norman_england_mock_2_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 2 (2028 Specified Site)',
    subtitle: 'Villages, Towns, Law & Justice & Historic Environment: The White Tower (London)',
    interpTopic: 'how much daily life changed for English villagers under Norman rule (c1066–c1100)',
    interpA: {
      label: 'Interpretation A',
      provenance: 'Adapted from a rural social history textbook (2009)',
      text: 'For English peasants working open-field strips between 1066 and 1100, the Norman Conquest brought total social revolution overnight. Norman lords immediately tore up the open-field farming year, replaced ox-ploughs with foreign crops, and freed every former Anglo-Saxon slave while lowering villager rents across every shire.',
    },
    q1: {
      stem: 'How convincing is Interpretation A about how much daily life changed for English villagers under Norman rule? Explain your answer based on your contextual knowledge and what it says in Interpretation A.',
      model:
        '<p>Interpretation A is accurate only in observing that Anglo-Saxon chattel slavery gradually declined between 1066 and 1100, especially once Archbishop Lanfranc discouraged slave exports and Domesday recorded slaves dropping below roughly 10% of rural workers in many counties.</p><p>Otherwise, Interpretation A is deeply unconvincing because it reverses both agricultural continuity and harsher economic pressures. Across England’s countryside—where over 90% of families remained peasant farmers—the seasonal rhythm of ox-ploughs, three-field strips, winter hunger, and straw huts continued virtually unchanged from Anglo-Saxon times, with Norman lords simply stepping above local reeves. Crucially, peasants experienced harsher financial burdens rather than lower rents: new Norman barons and bailiffs demanded steeper cash renders, enforced strict manor watermill monopolies taking a share of peasant grain, and pushed many once-free English sokemen down into unfree villeinage restricted from leaving the lord’s estate.</p>',
    },
    q2: {
      stem: 'Explain what was important about the Domesday Book and Forest laws for William I’s rule.',
      model:
        '<p>Commissioned at midwinter 1085 in Gloucester and enforced across 1086, the Domesday survey was immediately important for safeguarding royal finances and defending the realm against King Cnut IV of Denmark’s planned invasion. Royal inquisitors visited every shire outside the far north to verify hides, ploughs, mills, and rents in Great and Little Domesday, blocking tax avoidance on Danegeld and giving tenants-in-chief written confirmation of their Norman estates.</p><p>In parallel, harsh royal Forest laws were hugely significant both financially and politically across c1066–c1100. Placing vast tracts such as the New Forest outside regular common law reserved deer and timber strictly for royal hunts, enforced by special Forest courts and blinding or mutilation penalties recorded grimly in the <em>Anglo-Saxon Chronicle</em>. Together, Domesday’s precision and Forest courts projected intrusive royal power reaching from baronial castles down to ordinary village pastures.</p>',
    },
    q3: {
      stem: 'Write an account of the ways in which King William II Rufus overcame threats to his throne and governed England between 1087 and 1100.',
      model:
        '<p>William II Rufus survived an immediate dynastic crisis in 1088 by recruiting loyal English support against cross-Channel Norman rebels. Because William I left Normandy to eldest son Robert Curthose and England to second son Rufus, great barons holding lands in both realms backed Bishop Odo of Bayeux’s rebellion at Pevensey and Rochester to reunite the Anglo-Norman world. Calling up nearly 30,000 English fyrd soldiers with promises of lower taxes and milder Forest rules, alongside backing from Archbishop Lanfranc, Rufus besieged Rochester and forced Odo into exile.</p><p>Once secure, Rufus governed through fierce personal authority, ruthless revenue collection, and border campaigns until 1100. Breaking early pledges of mild rule, he used chief minister Ranulf Flambard to drive up feudal reliefs and drain vacant bishoprics and abbeys, enabling Rufus in 1096 to lend Curthose 10,000 marks in return for mortgaging Normandy when Robert joined the First Crusade. Meanwhile, Rufus repelled Scottish raids at Alnwick (1093) and fortified Carlisle—holding both crown and duchy firmly until his sudden arrow-death in the New Forest on 2 August 1100.</p>',
    },
    q4: {
      siteName: '2028 Specified Site: The White Tower (London)',
      stem: '‘The main function of the White Tower in London was to intimidate England’s largest city into obedience.’ How far does a study of the White Tower support this statement?',
      model:
        '<p>Archaeological location and massive limestone engineering strongly confirm that intimidating London—England’s wealthiest port and historic seat of resistance—was central to building the White Tower from c1078. Rising roughly 27 metres high inside the south-eastern corner of London’s ancient Roman wall, Bishop Gundulf of Rochester engineered three-metre-thick walls faced with pale imported Caen limestone from Normandy—creating an overwhelming fortress visible along the Thames river approach that had checked Duke William’s first crossing at London Bridge in late 1066.</p><p>However, the White Tower served far more broadly as royal palace, administrative treasury, and propaganda statement across the whole kingdom. Built across four internal levels with wide defensive crenellations, first-floor entrance above wooden steps, and an upper St John’s Chapel featuring heavy rounded Romanesque columns and vaulted ambulatory, the keep doubled as fortified sovereign residence when William I and William II Rufus held court in London alongside Westminster Hall—proclaiming permanent divine sanction rather than temporary wooden garrison occupation.</p><p>Furthermore, by commanding shipping along the Thames while guarding royal charters and armoury stores inside an unmistakable Norman tower keep (replacing William’s hasty 1066 timber enclosure), the fortress integrated economic surveillance with dynastic security well into Rufus’s reign when Ranulf Flambard raised an enclosing curtain wall in 1097. Thus, civic intimidation sparked construction, yet the White Tower quickly functioned simultaneously as royal palace, treasury stronghold, and enduring symbol of Anglo-Norman kingship.</p>',
    },
  },
  {
    num: 3,
    paperId: 'aqa_norman_england_mock_3_paper',
    msId: 'aqa_norman_england_mock_3_markscheme',
    seriesLabel: 'Hub Summative Mock Paper 3 (2029 Specified Site)',
    subtitle: 'Lanfranc, Cathedrals, Crown vs Papacy & Historic Environment: Castle Acre Priory (Norfolk)',
    interpTopic: 'relations between Norman kings and the Papacy between 1066 and 1100',
    interpA: {
      label: 'Interpretation A',
      provenance: 'Adapted from a history of the medieval Church (1998)',
      text: 'Because Pope Alexander II blessed Duke William’s 1066 invasion banner, both William the Conqueror and his son William II Rufus surrendered royal authority smoothly to Rome throughout c1066–c1100, letting English archbishops appeal freely to popes and keeping every English bishopric filled promptly.',
    },
    q1: {
      stem: 'How convincing is Interpretation A about relations between Norman kings and the Papacy between 1066 and 1100? Explain your answer based on your contextual knowledge and what it says in Interpretation A.',
      model:
        '<p>Interpretation A is convincing only in recognising that Duke William received valuable papal backing in 1066 and worked smoothly alongside Rome through Archbishop Lanfranc to reform clerical celibacy, end simony, and create separate Church courts.</p><p>However, Interpretation A is seriously unconvincing on both royal obedience and William II Rufus’s reign. Even William the Conqueror firmly guarded royal customs: in 1080 he agreed to send customary Peter’s Pence cleanly yet flatly refused Pope Gregory VII’s demand to swear fealty as a papal vassal, while insisting no English bishop could attend Roman councils or excommunicate royal officials without royal consent. Under William II Rufus (1087–1100), partnership collapsed altogether: aided by Ranulf Flambard, Rufus kept Canterbury and other sees empty for years to pocket their rents, and Clashed fiercely with Archbishop Anselm at the 1095 Council of Rockingham over recognising Pope Urban II—driving Anselm into continental exile in 1097.</p>',
    },
    q2: {
      stem: 'Explain what was important about Norman cathedrals and Romanesque building across c1066–c1100.',
      model:
        '<p>Norman Romanesque cathedral building was immediately important for announcing permanent conquest and elevating diocesan prestige across England’s urban landscape. Under Archbishop Lanfranc, remote rural bishoprics such as Sherborne, Dorchester, and Selsey were shifted into defended towns including Old Sarum, Lincoln, and Chichester, while vast stone cathedrals rose at Canterbury, Winchester, Durham, and Ely using massive rounded arches, thick clustered piers, and pale Caen limestone—dwarfed Anglo-Saxon timber churches and proclaiming divine approval of Norman rule.</p><p>Over the longer term, monumental cathedrals anchored Church wealth, regional education, and Latin administrative governance. Owning roughly a quarter of England’s surveyed Domesday land, bishops funded cathedral chapters and grammar schools teaching boys Latin literacy, canon law, and liturgy—supplying literate royal clerks and bishops across c1066–c1100 while drawing English Christianity tightly into continental European scholarship.</p>',
    },
    q3: {
      stem: 'Write an account of the ways in which Norman rule transformed English towns and commerce between 1066 and c1100.',
      model:
        '<p>Urban life at first suffered severe disruption during the initial military consolidation of 1066–71. To plant timber motte-and-bailey castles inside strategic river crossings and shire hubs, royal engineers cleared densely packed English houses—demolishing over 160 dwellings in Lincoln and burning blocks in York, Norwich, and Shrewsbury while heavy tax demands briefly shrank urban populations.</p><p>Once Norman lordship settled, however, cross-Channel trade, royal charters, and new towns sparked rapid commercial growth by 1100. French merchants settled in new boroughs beneath protective castles such as Battle, Ludlow, and Norwich, granted burgage tenure and annual fairs, while sheep-farming boomed to supply high-grade English wool to Flemish looms. Royal invitations brought small Anglo-Jewish communities from Rouen into London, Lincoln, and York to supply credit untouched by Christian usury bans, while craft guilds regulated urban weights, prices, and trades alongside Norman stone markets.</p>',
    },
    q4: {
      siteName: '2029 Specified Site: Castle Acre Priory (Norfolk)',
      stem: '‘The main reason Norman lords founded Castle Acre Priory was religious devotion.’ How far does a study of Castle Acre Priory support this statement?',
      model:
        '<p>Genuine medieval piety strongly shaped William de Warenne II’s relocation and endowment of Castle Acre Priory around 1089–90 along Norfolk’s fertile River Nar valley. Following his parents William de Warenne I and Gundrada’s pioneering Cluniac foundation at Lewes in 1077 after visiting Cluny Abbey in Burgundy, Warenne monks moved from cramped quarters inside Castle Acre castle walls onto tranquil river meadows to embrace strict daily observance under the Rule of St Benedict—dedicating seven daily Latin services in the grand Romanesque cruciform church, praying continuously for the Warenne family’s souls, copying Latin manuscripts in the cloister scriptorium, and running an infirmary and guest house.</p><p>Yet political prestige, dynastic display, and close alignment with Norman territorial control sat directly beside religious faith. Built deliberately within easy reach of Castle Acre’s soaring circular earthwork castle—raised only metres upstream along the Roman Peddars Way—the intricately carved west front displaying interlocking blind arcades of pale Barnack freestone proclaimed Warenne wealth, refinement, and hereditary legitimacy over vast conquered East Anglian estates granted after 1066.</p><p>Furthermore, linking Castle Acre directly to the European Cluniac mother-abbey in Burgundy bypassed local English bishops and tied East Anglian monasteries loyally into Continental Anglo-Norman patronage networks while welcoming travellers for hospitality. Therefore, while sincere concern for family salvation and Benedictine prayer prompted Castle Acre’s move out to quiet river meadows, architectural splendour and Warenne lordly status made the priory equally a monument of Norman power in Norfolk.</p>',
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
  <title>${esc(mock.seriesLabel)}: Norman England, c1066–c1100 (AQA 8145/2B/A) | The History Revision Hub</title>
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
  <div class="page">
    <div style="padding: 14mm 16mm; height: 100%; display: flex; flex-direction: column; justify-content: space-between;">
      <div>
        <div data-department-name="The History Department" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #000; padding-bottom: 6px; margin-bottom: 12px;">
          <div style="font-size: 10.5pt; font-weight: 700;"><span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB</div>
          <div style="font-size: 10pt; font-weight: 700; border: 1.5px solid #000; padding: 2px 8px;">8145/2B/A</div>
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
          <div style="font-size: 13pt; font-weight: 700; margin-bottom: 6px;">Option BA: Norman England, c1066–c1100</div>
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

  ${renderInteriorPage(
    9,
    `
    <div class="q-banner"><span>QUESTION 04</span><span>${esc(mock.q4.siteName.toUpperCase())} (0 SPaG)</span></div>
    <div class="q-stem"><strong>0 4</strong> &nbsp;&nbsp;${esc(mock.q4.stem)} Explain your answer using your knowledge of the site and the historical context.</div>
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

  ${renderInteriorPage(
    12,
    `
    <div class="q-banner"><span>END OF QUESTIONS</span><span>TOTAL FOR SECTION B = 40 MARKS (0 SPaG)</span></div>
    <div class="ruled-wrap" style="flex: 0 0 auto; margin-bottom: 14px;">${renderRuledLines(14)}</div>
    <div style="border: 1.5px solid #000; padding: 12px 14px; font-size: 9.5pt; line-height: 1.55; margin-top: auto;">
      <div style="font-weight: 700; text-transform: uppercase; margin-bottom: 6px;">Final 5-Minute Proofreading Checklist</div>
      <div>&#9633; <strong>Q01 (8m):</strong> Did I evaluate ONLY how convincing the claims inside Interpretation A are against contextual knowledge (ZERO provenance)?</div>
      <div>&#9633; <strong>Q02 (8m):</strong> Did I explain BOTH short-term and longer-term importance with named Norman examples?</div>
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
  <title>${esc(mock.seriesLabel)} Mark Scheme &amp; Level 4 WAGOLLs — AQA 8145/2B/A</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', Arial, sans-serif; }
    body { margin: 0 auto; padding: 20px; background: #f8fafc; color: #0f172a; max-width: 900px; }
    .banner { background: linear-gradient(135deg, #0b192e 0%, #1b365d 100%); color: #fff; padding: 18px 22px; border-radius: 8px; margin-bottom: 16px; }
    .card { background: #fff; border: 1.5px solid #cbd5e1; border-radius: 7px; padding: 14px 18px; margin-bottom: 14px; break-inside: avoid; }
    .q-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #1b365d; padding-bottom: 5px; margin-bottom: 8px; }
    .q-title { font-weight: 800; font-size: 0.95rem; color: #1b365d; text-transform: uppercase; }
    .marks { background: #eff6ff; color: #1b365d; border: 1px solid #bfdbfe; padding: 2px 8px; border-radius: 4px; font-size: 0.78rem; font-weight: 800; }
    .stem { font-weight: 700; font-size: 0.92rem; margin-bottom: 8px; }
    .ladder { background: #fffbeb; border-left: 4px solid #b45309; padding: 7px 10px; font-size: 0.8rem; line-height: 1.45; margin-bottom: 8px; }
    .wagoll { background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 13px; border-radius: 5px; font-size: 0.86rem; line-height: 1.56; }
    .wagoll p { margin: 0 0 8px 0; }
    .wagoll p:last-child { margin-bottom: 0; }
    .w-label { font-size: 0.74rem; font-weight: 800; text-transform: uppercase; color: #1b365d; margin-bottom: 4px; }
    @page { size: A4 portrait; margin: 12mm; }
    @media print { body { padding: 0; background: #fff; max-width: none; } }
  </style>
</head>
<body>
  <div class="banner" data-department-name="The History Department">
    <div style="font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: #fcd34d; letter-spacing: 0.06em;">
      <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub &bull; Independent Practice Paper (Not Endorsed by AQA)
    </div>
    <h1 style="margin: 4px 0; font-size: 1.35rem;">${esc(mock.seriesLabel)} &mdash; AQA Paper 2B (8145/2B/A)</h1>
    <div style="font-size: 0.86rem; color: #f8fafc;">Norman England, c1066–c1100 &bull; 40 Marks Total (0 SPaG) &bull; ${esc(mock.subtitle)}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 01 &bull; How Convincing Is Interpretation A?</span><span class="marks">8 Marks (AO4 &bull; 0 Provenance)</span></div>
    <div class="stem">${esc(mock.q1.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Simple assertion or basic knowledge. <strong>Level 2 (3–4m cap):</strong> Paraphrases or explains one point with simple knowledge (zero provenance marks). <strong>Level 3 (5–6m):</strong> Detailed testing of claims inside Interpretation A against accurate knowledge. <strong>Level 4 (7–8m):</strong> Complex evaluation weighing accurate and exaggerated/omitted points inside Interpretation A with crisp contextual judgement (STRICTLY zero provenance).</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>${mock.q1.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 02 &bull; Explain Importance</span><span class="marks">8 Marks (AO1/AO2)</span></div>
    <div class="stem">${esc(mock.q2.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Simple descriptive facts. <strong>Level 2 (3–4m cap):</strong> Descriptive narrative or explains one basic reason for importance. <strong>Level 3 (5–6m):</strong> Developed explanation of multiple consequences. <strong>Level 4 (7–8m):</strong> Complex explanation evaluating immediate significance and longer-term impact across Norman rule.</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>${mock.q2.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 03 &bull; Write an Account</span><span class="marks">8 Marks (AO1/AO2)</span></div>
    <div class="stem">${esc(mock.q3.stem)}</div>
    <div class="ladder"><strong>Level 1 (1–2m):</strong> Basic isolated facts. <strong>Level 2 (3–4m cap):</strong> Chronological sequence without explicit causal links. <strong>Level 3 (5–6m):</strong> Developed analytical narrative linking causes and outcomes. <strong>Level 4 (7–8m):</strong> Complex causal account tracing turning points and cumulative change across the period.</div>
    <div class="wagoll"><div class="w-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>${mock.q3.model}</div>
  </div>

  <div class="card">
    <div class="q-head"><span class="q-title">Question 04 &bull; Historic Environment (${esc(mock.q4.siteName)})</span><span class="marks">16 Marks (0 SPaG)</span></div>
    <div class="stem">${esc(mock.q4.stem)} Explain your answer using your knowledge of the site and the historical context.</div>
    <div class="ladder"><strong>Level 1 (1–4m):</strong> Simple assertions or descriptive tour. <strong>Level 2 (5–8m cap):</strong> Explains stated factor or basic site features without weighing. <strong>Level 3 (9–12m):</strong> Developed analysis weighing the stated factor and one or more other factors tied explicitly to the specified site. <strong>Level 4 (13–16m):</strong> Sustained, complex site-anchored judgement linking physical evidence, people, and historical context across multiple factors (0 SPaG).</div>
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
  console.log('📝 COMPILING 3× 40-MARK AQA PAPER 2B MASTERY EXAM PACK (8145/2B/A)');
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
      await page1.goto(pathToFileURL(pHtmlPub).href, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page1.pdf({ path: paperPdfPath, format: 'A4', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
      await page1.close();

      const parsedPaper = await pdfParse(fs.readFileSync(paperPdfPath));
      if (parsedPaper.numpages !== 12) {
        throw new Error(`❌ Mock ${mock.num} paper expected 12 pages, got ${parsedPaper.numpages}!`);
      }

      const page2 = await browser.newPage();
      await page2.goto(pathToFileURL(mHtmlPub).href, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await Promise.race([page2.evaluateHandle('document.fonts.ready'), new Promise((r) => setTimeout(r, 1500))]);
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
  const fullPackPath = path.join(PUB_PDF_DIR, 'aqa_norman_england_mastery_pack_FULL.pdf');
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
