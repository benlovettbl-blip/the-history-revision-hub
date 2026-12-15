#!/usr/bin/env node
/**
 * Enriches all 6 AQA Historic Environment JSONs (2027-2029 Elizabethan & Norman) with:
 *   1. masterAudioGuide (420-480w BBC documentary audio tour covering all 7 AQA 8145 criteria + Q4 tip)
 *   2. Per-hotspot audioUrl & natural spoken guideScript (41 stops)
 *   3. trap_vs_upgrade (Level 2 Tour-Guide Trap vs Level 4 Analytical Upgrade)
 *   4. Normalized isCorrect boolean on inspector_missions contextOptions
 */

const fs = require('node:fs');
const path = require('node:path');

const SITES_DIR = path.join(__dirname, '..', 'public', 'data', 'aqa_historic_environments');

const ENRICHMENTS = {
  aqa_he_elizabeth_2027_spanish_armada: {
    masterAudioGuide: {
      title: 'Full Museum Audio Guide: The Spanish Armada (2027)',
      voiceKey: 'female_historian',
      voiceLabel: 'British Female Historian',
      durationHint: '3–4 mins',
      audioUrl: '/audio/aqa_historic_environments/aqa_he_elizabeth_2027_spanish_armada/master_guide.mp3',
      script:
        'Welcome to your Audio Guide for the 2027 AQA Historic Environment: The Spanish Armada of 1588. Unlike a castle or country house, this historic environment stretches across water, shoals, and fortified coastlines—from Plymouth Sound through the narrow Strait of Dover to the shallow Flemish sands off Calais and Dunkirk, and north around the rocky Atlantic shores of Scotland and Ireland. ' +
        'Start with location. Geography dictated almost every move of the campaign. The Dover bottleneck forced Spain’s huge invasion fleet close to English home ports, while shallow coastal sandbanks off Flanders prevented deep-hulled Spanish galleons from closing in to meet the Duke of Parma’s waiting barges. Worse still, once driven past Calais into the North Sea, the Armada had not a single friendly deep-water port between Lisbon and Antwerp where battered ships could shelter or repair. ' +
        'Next, consider function and design. King Philip the Second built the Armada not simply as a battle fleet, but as a floating escort shield to protect Parma’s seventeen thousand soldiers crossing from Flanders. Their seven-mile crescent formation guarded slow supply hulks inside, designed for grappling and boarding at close range. By contrast, Sir John Hawkins had redesigned Elizabeth’s ships into sleek, low-riding race-built galleons like the Ark Royal and Revenge, fitted with compact four-wheeled gun carriages that let English crews haul cannon back, swab, and reload roughly three times faster than Spanish gunners. ' +
        'Key people also shaped the outcome. On the English side, Lord Admiral Charles Howard combined aristocratic authority with aggressive seadogs like Francis Drake and Martin Frobisher, while Dutch rebel admiral Justin of Nassau used flat-bottomed flyboats to blockade Parma inside Dunkirk under England’s 1585 Treaty of Nonsuch. On the Spanish side, the Duke of Medina Sidonia kept remarkable discipline across the Channel despite rigid royal orders from Madrid, yet failed communications with Parma doomed their timetable. ' +
        'Look too at culture, values, and wider Elizabethan events. Both monarchs saw 1588 as a sacred trial of faith after Mary, Queen of Scots was executed in 1587. Philip sailed under papal blessing to restore Catholicism, while Queen Elizabeth rallied sixteen thousand militia at Tilbury and struck victory medals proclaiming God blew and they were scattered. ' +
        'Finally, remember the golden rule for Paper 2B Question 4: beat the Tour-Guide Trap. Never just list ships, fireships, or Channel maps like a holiday brochure. Always ask, so what? Link every physical feature, such as four-wheeled carriages or shallow Flemish shoals, directly to wider Elizabethan naval reform, Privy Council organisation, Dutch alliances, or religious propaganda, and weigh at least two other factors to earn Level 4.',
    },
    hotspotScripts: {
      plymouth_breakout:
        'Look first at Plymouth Sound in late July 1588. Under cover of night, Howard and Drake hauled their ships out against the incoming tide to seize the upwind weather gauge behind the Spanish fleet. So what does this reveal about Elizabethan England? It proves Sir John Hawkins’s sleek race-built galleons could outmanoeuvre tall Spanish warships and dictate fighting range from the very start.',
      crescent_formation:
        'Now trace Medina Sidonia’s disciplined seven-mile crescent off Portland Bill, shielding slow supply hulks safely in the centre. Why did Spain sail in this defensive shape? Because Philip the Second’s strategy relied on escorting Parma’s Flanders army intact rather than fighting a naval duel, forcing English crews to probe carefully from long range.',
      isle_of_wight:
        'By the third and fourth of August, the Armada tested the sheltered Solent waters near the Isle of Wight, hoping for a temporary anchorage until Parma was ready. Concentrated English broadsides drove Spain out into the open Strait of Dover. That repulse exposed Spain’s greatest strategic flaw: the complete absence of a friendly deep-water northern port.',
      calais_fireships:
        'Picture midnight on the seventh of August at Calais Roads. Eight pitch-soaked English hulks drifted downwind straight into the crowded Spanish anchorage. Not a single Spanish vessel burned, yet terrified captains hacked through their anchor cables to escape. That moment shattered the protective crescent and left the Armada without heavy anchors when Atlantic gales struck later.',
      dutch_blockade:
        'Look east from Calais toward the shallow Flemish sandbanks off Dunkirk. Deep Spanish galleons could not cross the shoals, while Justin of Nassau’s flat-bottomed Dutch flyboats penned Parma’s seventeen thousand invasion troops inside port. This single geographic chokepoint proves how vital Elizabeth’s 1585 Treaty of Nonsuch with Dutch Protestants was to England’s survival.',
      gravelines_broadsides:
        'Off Gravelines on the eighth of August, English captains finally closed range without fear of boarding. Thanks to compact four-wheeled naval gun carriages, English gunners reloaded rapidly and battered scattered Spanish hulls, sinking or beaching five ships. Here, Tudor naval engineering turned tactical courage into decisive strategic defeat.',
      tilbury_militia:
        'Across the Thames estuary at Tilbury, the Earl of Leicester assembled sixteen thousand militia behind earthworks and a river chain boom. When Elizabeth rode among her troops on the ninth of August, she transformed coastal defence into unforgettable Protestant royal propaganda, projecting courage and national unity across Europe.',
      irish_storm_wrecks:
        'Forced north around Scotland without spare anchors or accurate charts, more than twenty-four Spanish ships smashed ashore along the jagged Atlantic coast of Ireland in September storms. Roughly a third of the fleet and half its thirty thousand men perished, inspiring Elizabeth’s famous medals declaring that God blew and they were scattered.',
    },
    trap_vs_upgrade: {
      questionFocus: '‘The main reason for the defeat of the Spanish Armada was superior English ship design and gunnery.’ How far do you agree?',
      level2Title: 'The Tour-Guide Trap (Level 2 · 6/16)',
      level2Paragraph:
        'English ships were much faster than Spanish ships during the Armada in 1588. They were race-built galleons with lower castles, and their cannons sat on four-wheeled carriages instead of two-wheeled ones. At the Battle of Gravelines on 8 August, the English sailed close to the Spanish and fired lots of broadsides. Also, the English sent eight fireships into Calais at midnight, which made the Spanish cut their anchors and scatter.',
      level2WhyCapped:
        'This stays in Level 2 because it only describes what the ships, guns, and fireships did—it never explains how they connect to wider Elizabethan naval policy, strategy, or competing factors.',
      level4Title: 'Level 4 Analytical Upgrade (15–16/16)',
      level4Paragraph:
        'Hawkins’s ship design was decisive because low-slung race-built galleons let Howard seize the upwind weather gauge off Plymouth, denying Spain the close boarding combat Philip II’s strategy depended upon. Paired with four-wheeled carriages at Gravelines, faster reloading inflicted fatal hull damage before Medina Sidonia could regroup. Yet naval engineering cannot explain the defeat alone: Elizabeth’s 1585 Treaty of Nonsuch brought Dutch flyboats to blockade Parma behind shallow Flemish shoals, while Calais panic cost Spain the anchors needed to survive September’s Atlantic storms.',
      level4WhyTopBand:
        'Every physical detail (race-built hulls, four-wheeled carriages, Flemish shoals) is explicitly bridged to wider Elizabethan politics and weighed against rival factors.',
    },
  },

  aqa_he_elizabeth_2028_kenilworth_castle: {
    masterAudioGuide: {
      title: 'Full Museum Audio Guide: Kenilworth Castle (2028)',
      voiceKey: 'male_historian',
      voiceLabel: 'British Male Historian',
      durationHint: '3–4 mins',
      audioUrl: '/audio/aqa_historic_environments/aqa_he_elizabeth_2028_kenilworth_castle/master_guide.mp3',
      script:
        'Welcome to your Audio Guide for the 2028 AQA Historic Environment: Kenilworth Castle in Warwickshire. Standing in the green Midlands heartland near Coventry, Kenilworth tells one of the clearest visual stories in Elizabethan England—how a grim medieval stone fortress was deliberately rebuilt into a dazzling Renaissance pleasure palace for Queen Elizabeth the First. ' +
        'Begin with location and function. Granted to royal favourite Robert Dudley, Earl of Leicester, in 1563, Kenilworth sat far enough from London’s summer plague to offer clean air and royal deer hunting, yet close enough for Privy Councillors and foreign ambassadors to ride swiftly between court and capital. Its surrounding valley streams were easily dammed to create the half-mile Great Mere lake. Under Dudley, the castle’s function shifted dramatically from military defence to high-stakes courtly politics, reaching its climax during Elizabeth’s nineteen-day Royal Progress in July 1575. ' +
        'Walk through its structure and design. Dudley spent roughly sixty thousand pounds transforming the site in warm red Warwickshire sandstone. He erected the towering four-storey Leicester’s Building, breaking open old defensive lines with vast grids of costly clear glass mullioned windows. He reversed the entrance from the cramped southern moat to a grand new twin-turreted northern Gatehouse facing Coventry, and laid out a symmetrical terraced Privy Garden directly below the Queen’s private chambers, complete with a marble fountain and gilded aviary. At the same time, he carefully preserved and glazed the twelfth-century Norman Keep beside John of Gaunt’s Great Hall. ' +
        'These bricks and stones illuminate key people and Elizabethan culture. Robert Dudley, Master of the Horse and lifelong rival to William Cecil, spent a reputed thousand pounds a day in 1575 staging Arthurian water pageants, fireworks, and banquets to flatter Elizabeth and make one last theatrical bid for her hand in marriage—or at least cement unmatched patronage. Meanwhile, preserving the ancient Norman Keep anchored Dudley’s new earldom in chivalric nobility, helping erase the stain of his father and grandfather’s executions for treason. ' +
        'Most importantly, Kenilworth embodies wider developments of the depth study: the Great Rebuilding, where noblemen replaced arrow slits with fragile luxury glass because Tudor government had brought domestic peace, alongside the travelling Privy Council governance of summer progresses. ' +
        'For Paper 2B Question 4, avoid the Tour-Guide Trap. Never merely describe Leicester’s windows, marble fountains, or lake barges. Link every architectural feature directly to royal patronage, courtship politics, and Elizabethan stability, and weigh status display against political ambition to hit Level 4.',
    },
    hotspotScripts: {
      leicesters_building:
        'Look up at Leicester’s Building, rising four storeys in warm red sandstone on the south-east corner of the courtyard. Dudley punched huge grids of shimmering clear glass mullioned windows straight through old castle lines. Why does fragile glass matter in 1571? It proves Elizabethan England’s growing domestic peace and the Great Rebuilding, as nobles traded thick defensive stone for royal comfort and luxury display.',
      leicesters_gatehouse:
        'Move across to Leicester’s twin-turreted northern Gatehouse, adorned with decorative battlements and Dudley’s carved ragged-staff badge. By building a ceremonial entrance facing the road from Coventry, Dudley reversed the old castle approach. This proves courtly hospitality and royal patronage had replaced medieval siege warfare at the heart of noble status.',
      great_mere:
        'Look out over the broad low-lying basin of the Great Mere beside the hundred-and-forty-metre Tiltyard causeway. During the legendary nineteen-day Royal Progress of July 1575, Dudley floated mechanical sea-nymphs and Arthurian pageants across this half-mile artificial lake. Far from mere entertainment, those water spectacles flattered Elizabeth’s majesty while making a final theatrical bid for royal marriage and court favour.',
      norman_keep:
        'Turn to the massive twelfth-century Norman Great Tower, still standing with four-metre-thick walls beside Dudley’s fashionable Tudor apartments. Why preserve an ancient fortress and fit it with modern Tudor windows? Because Dudley’s father and grandfather had been executed for treason; keeping medieval chivalry alongside Renaissance luxury projected deep ancestral legitimacy before the court.',
      great_hall:
        'Step into John of Gaunt’s Great Hall at the centre of the inner bailey, where vaulted timber ceilings looked down on Tudor banquets and state rooms. During summer progresses, Kenilworth became the temporary seat of national power—proving how Elizabeth governed on the move, binding Warwickshire gentry and Privy Councillors directly to Crown authority.',
      privy_garden:
        'Finally, picture the enclosed Privy Garden laid along a raised terrace directly beneath Elizabeth’s first-floor windows, with geometric knot beds, gravel walks, a marble fountain, and a gilded aviary. Only the Queen and her closest courtiers walked here—revealing both fashionable continental Renaissance taste and the tight politics of personal access at the Elizabethan court.',
    },
    trap_vs_upgrade: {
      questionFocus: '‘The main change demonstrated by Kenilworth Castle was the desire of Elizabethan nobles to display wealth and status.’ How far do you agree?',
      level2Title: 'The Tour-Guide Trap (Level 2 · 6/16)',
      level2Paragraph:
        'Kenilworth Castle changed a lot when Robert Dudley built Leicester’s Building in 1571. It was four storeys tall out of red sandstone and had huge clear glass bay windows. He also built a twin-turreted Gatehouse and a terraced Privy Garden with gravel paths, knot beds, a white marble fountain, and a gilded aviary. In 1575 Elizabeth visited for nineteen days and watched fireworks and pageants on the Great Mere.',
      level2WhyCapped:
        'Pure architectural sightseeing: this lists materials, gardens, and entertainments without explaining what they prove about Tudor peace, court faction, or royal governance.',
      level4Title: 'Level 4 Analytical Upgrade (15–16/16)',
      level4Paragraph:
        'Leicester’s Building and the Privy Garden clearly showcase conspicuous noble status during the Great Rebuilding, as Dudley spent roughly sixty thousand pounds to outshine rival courtiers. However, architectural display was equally a political weapon and a barometer of national security. Replacing medieval arrow slits with fragile clear glass was only safe because Tudor rule had brought domestic stability after the 1569 Northern Rebellion, while Dudley’s 1575 Great Mere pageants served hard court politics—pressing his royal marriage suit against Burghley’s Privy Council faction while Elizabeth governed the Midlands on progress.',
      level4WhyTopBand:
        'It fuses concrete physical evidence (glass windows, Gatehouse, Great Mere) directly with domestic Tudor stability, court factionalism, and Royal Progress governance.',
    },
  },

  aqa_he_elizabeth_2029_burghleys_almshouses: {
    masterAudioGuide: {
      title: 'Full Museum Audio Guide: Lord Burghley’s Almshouses (2029)',
      voiceKey: 'female_historian',
      voiceLabel: 'British Female Historian',
      durationHint: '3–4 mins',
      audioUrl: '/audio/aqa_historic_environments/aqa_he_elizabeth_2029_burghleys_almshouses/master_guide.mp3',
      script:
        'Welcome to your Audio Guide for the 2029 AQA Historic Environment: Lord Burghley’s Almshouses in Stamford, Lincolnshire. Built in 1597 by Queen Elizabeth’s veteran chief minister, William Cecil, Lord Burghley, this quiet stone range beside the River Welland opens a remarkable window onto Elizabethan poverty, religion, and social control. ' +
        'Start with location. Positioned conspicuously beside Stamford Bridge along the busy Great North Road between London and York—and barely a mile from Burghley’s own grand palace—the hospital replaced a medieval religious foundation that had decayed after Henry the Eighth’s Dissolution of the Monasteries. Every noble, merchant, and traveller crossing the bridge saw a Protestant statesman visibly repairing the welfare gap left by the old Catholic Church. ' +
        'Understand its function during the crisis of the 1590s. Between 1594 and 1597, four successive failed harvests sent wheat prices soaring while rural unemployment surged. Burghley’s Hospital offered permanent care for exactly twelve vetted, honest elderly men from Stamford aged over sixty, alongside one salaried Warden—thirteen men echoing Christ and his apostles. Residents received private rooms, firewood, blue woollen livery gowns bearing the Cecil silver badge, and two shillings and fourpence each week from permanent land endowments. ' +
        'Look closely at structure and design. Crafted in crisp Barnack limestone and Collyweston slate matching Burghley House itself, the range boasted six tall stone chimneys giving individual fireplaces to the bedsmen’s chambers, regularly spaced stone-mullioned windows, courtyard gardens, and a prominent gabled wing housing the Warden beside the street entrance. ' +
        'What does this reveal about key people and Elizabethan values? William Cecil, Lord High Treasurer for decades, believed charity must promote Christian dignity yet enforce strict moral hierarchy. His 1597 statutes banned swearing, drunkenness, and missing Church of England prayers, while strictly barring wandering vagabonds and sturdy beggars. Above all, the hospital illuminates wider national developments: built in the exact year Parliament passed the 1597 Poor Relief Act under Cecil’s guidance, Stamford acted as a working blueprint for the landmark 1601 Elizabethan Poor Law—separating the deserving impotent poor from idle rogues. ' +
        'In Paper 2B Question 4, never fall into the Tour-Guide Trap of merely listing chimneys, blue coats, or weekly shillings. Link every detail to Protestant paternalism, fear of social disorder during the 1590s famine, and the road to the 1601 Poor Law.',
    },
    hotspotScripts: {
      stamford_bridge_site:
        'Begin beside Stamford Bridge on the River Welland, right on the Great North Road. In 1597 Burghley built his hospital directly over the site of an older medieval foundation lost during Henry the Eighth’s Dissolution of the Monasteries. That location reminds historians how the Reformation removed traditional religious charity just before Tudor population growth and 1590s inflation triggered crisis.',
      almshouse_gabled_end:
        'Look at the prominent gabled end wing built in durable Barnack ashlar and coursed limestone. Inside lived the salaried Warden who inspected daily rations, curfews, and chapel behaviour. Putting a supervisor at the front gate reveals Elizabethan paternalism and deep elite anxiety over lower-class disorder—charity always arrived wrapped in strict moral discipline.',
      tall_stone_chimneys:
        'Count the six tall limestone chimney stacks rising cleanly above the Collyweston slate roof. Each stack served private fireplaces inside the bedsmen’s chambers. Far from dumping old workers into cold medieval wards, Burghley brought hallmarks of the Elizabethan Great Rebuilding to respectable elderly labourers, offering genuine warmth and personal dignity.',
      stone_mullioned_windows:
        'Notice the crisp two- and three-light stone-mullioned casement windows, carved from the same fine Northamptonshire limestone used at nearby Burghley House. Using estate-quality architecture along a major national highway advertised Cecil family prestige and taught fellow gentry that Christian duty required lasting local investment.',
      bedsmen_rooms_row:
        'Walk along the main range that housed twelve elderly Stamford men—together with the Warden, symbolising the thirteen at the Last Supper. Each man received two shillings and fourpence weekly, blue livery gowns, and strict chapel ordinances. By screening out wandering vagabonds, Burghley’s 1597 rules mirrored the 1601 Poor Law split between deserving poor and rogues.',
      gardens_and_river_meadow:
        'Look behind the range to the sheltered courtyard gardens and endowed riverside meadows. Founded during the brutal 1594 to 1597 harvest failures when bread prices trebled, Burghley’s permanent land rents funded pensions indefinitely—bridging private aristocratic philanthropy and the state’s compulsory parish poor rates finalised in 1601.',
    },
    trap_vs_upgrade: {
      questionFocus: '‘The main reason for building Lord Burghley’s Almshouses was genuine religious concern for the poor.’ How far do you agree?',
      level2Title: 'The Tour-Guide Trap (Level 2 · 6/16)',
      level2Paragraph:
        'Lord Burghley’s Almshouses were built in Stamford in 1597 out of Barnack limestone with Collyweston slate roofs and six tall chimneys. Twelve elderly men over sixty lived there with a Warden, receiving private rooms, gardens, blue gowns, and two shillings and fourpence a week. They were not allowed to swear, get drunk, or skip church services, and vagabonds were turned away.',
      level2WhyCapped:
        'This reads like a brochure of building materials and house rules; it never links those features to the 1590s famine, Cecil family prestige, or the 1601 Poor Law.',
      level4Title: 'Level 4 Analytical Upgrade (15–16/16)',
      level4Paragraph:
        'Six tall chimneys providing private heated rooms and permanent endowments paying 2s 4d weekly during the 1594–97 famine prove genuine Protestant compassion for Stamford’s elderly deserving poor—especially as Burghley rebuilt a monastic hospital lost in the 1530s Dissolution. Yet pious charity operated alongside two equally powerful motives. Positioning fine estate limestone beside the Great North Road and dressing bedsmen in Cecil blue livery projected dynastic prestige, while the resident Warden and strict exclusion of idle vagabonds reflected acute Privy Council fear of unrest that soon shaped the 1601 Poor Law.',
      level4WhyTopBand:
        'Concrete physical details (chimneys, estate stone, Warden’s wing) directly prove competing motives: Protestant charity, noble display, and social control.',
    },
  },

  aqa_he_norman_2027_battle_of_hastings: {
    masterAudioGuide: {
      title: 'Full Museum Audio Guide: The Battle of Hastings (2027)',
      voiceKey: 'male_historian',
      voiceLabel: 'British Male Historian',
      durationHint: '3–4 mins',
      audioUrl: '/audio/aqa_historic_environments/aqa_he_norman_2027_battle_of_hastings/master_guide.mp3',
      script:
        'Welcome to your Audio Guide for the 2027 AQA Historic Environment: The Battle of Hastings, fought on the fourteenth of October 1066. For AQA Norman England, this battlefield is far more than a list of events—it is a physical landscape stretching from the ruined Roman walls of Pevensey to the steep sandstone crest of Senlac Ridge and the high altar of Battle Abbey. ' +
        'Start with location and terrain. William’s fleet sailed from St-Valery and landed unopposed at Pevensey on the twenty-eighth of September, raising a wooden motte-and-bailey fort at Hastings on a peninsula ringed by marsh and thick Anderida Weald woodland. To block William from reaching London, King Harold raced south after crushing Harald Hardrada at Stamford Bridge and deployed along Senlac Ridge—a steep seven-hundred-and-fifty-metre east-west crest blocking the sole dry road inland. ' +
        'Look at how the site functioned and how its natural structure shaped the fighting. Flanked by boggy stream valleys that blocked Norman cavalry encirclements and backed by dense forest, Senlac’s two-hundred-foot slope gave Harold’s locked housecarl shieldwall a commanding defensive shield for roughly six hours. Yet opposite Senlac sat Telham Hill, allowing Duke William to deploy archers, infantry, and heavy mounted knights in coordinated waves—and once part-time fyrd soldiers chased downhill into open lower slopes, that same steep climb left them cut off from safety. ' +
        'Key people turned terrain into victory or defeat. King Harold showed ruthless speed marching roughly two hundred and fifty miles south, yet arrived exhausted without fresh northern levies from Earls Edwin and Morcar. Duke William showed extraordinary nerve: when Breton cavalry panicked on the left slope and rumours spread that he was dead, William lifted his nasal helmet to rally his line and turned spontaneous counter-attacks into deliberate feigned retreats. ' +
        'Do not miss culture, values, and legacy. William fought beneath a consecrated papal banner framing the invasion as a moral crusade against Harold’s broken oath. Years later, he built Benedictine Battle Abbey with its high altar resting directly over the spot where Harold fell—stamping Norman religious authority and royal penance permanently onto Sussex soil. ' +
        'Remember the golden rule for Paper 2B Question 4: beat the Tour-Guide Trap. Never just narrate the battle timeline from dawn to dusk. Link physical terrain—steep slopes, marshy flanks, Anderida Weald, and Battle Abbey’s altar—directly to Norman tactical flexibility, Anglo-Saxon exhaustion, and conquest legitimation, weighing at least two factors for Level 4.',
    },
    hotspotScripts: {
      pevensey_landing:
        'Begin at Pevensey on the twenty-eighth of September 1066, where William’s fleet landed unopposed inside ruined Roman stone walls before throwing up a wooden motte-and-bailey fort at Hastings. Why did coastal fortification matter? It protected William’s supply lifeline back to Normandy and baited Harold into risking a rapid decisive battle rather than starving the invaders out.',
      stamford_march:
        'Trace Harold’s exhausting forced march. After racing roughly one hundred and ninety miles north to crush Harald Hardrada at Stamford Bridge on the twenty-fifth of September, Harold’s housecarls pounded straight back through London in under two weeks. That relentless march explains why Harold faced William on Senlac Ridge with depleted ranks and without Earls Edwin and Morcar’s fresh northern troops.',
      senlac_bottleneck:
        'On the thirteenth of October, Harold halted along Senlac Ridge, a narrow seven-hundred-and-fifty-metre sandstone crest astride the only dry track emerging from Hastings toward London. Harold chose this bottleneck deliberately: William could not march round him toward the capital, forcing the Normans into an uphill fight against prepared ground.',
      senlac_shieldwall:
        'At the crest of the two-hundred-foot ridge, Harold’s elite housecarls locked kite shields shoulder to shoulder and swung two-handed Danish axes downward at climbing knights. For hours, Senlac’s steep incline blunted heavy Norman cavalry momentum, proving traditional Anglo-Saxon infantry tactics remained deadly when anchored on strong high ground.',
      marshy_flanks:
        'Examine the boggy stream valleys hemming both sides of Senlac Ridge and the dense Anderida Weald woodland behind Harold’s rear. Because muddy streams prevented sweeping flanking attacks, William’s Norman, Breton, and Franco-Flemish divisions were funnelled into exhausting frontal assaults—though the dense forest later hindered an orderly English retreat.',
      breton_rumour:
        'Early in the afternoon, Breton horsemen on William’s left slope recoiled downhill under heavy missiles and axes, sparking panic that Duke William had been killed. William rode forward and lifted his nasal helmet to prove he lived, cutting down isolated Saxon pursuers. That crisis taught William how fatal downhill pursuit could be to Harold’s wall.',
      feigned_retreats:
        'Later in the day, William ordered deliberate feigned retreats down Senlac’s Telham-facing slopes, paired with high-angle archery firing over raised Saxon shields. Twice, less experienced fyrdmen broke ranks to chase fleeing riders, opening lethal gaps until Norman knights surged onto the ridge crest.',
      battle_abbey_altar:
        'Near dusk, King Harold fell beside the dragon banner on the ridge summit. Years later, King William built Benedictine Battle Abbey with its high altar anchored directly over the exact spot where Harold died—turning battlefield slaughter into royal penance and enduring Norman religious propaganda backed by papal approval.',
      berkhamsted_coronation:
        'After Hastings, William secured coastal ports at Dover and Winchester’s royal treasury before ravaging south-east counties to force Edgar Ætheling’s submission at Berkhamsted. Losing England’s king and warrior elite in one afternoon fractured English leadership, clearing William’s path to Westminster Abbey on Christmas Day 1066.',
    },
    trap_vs_upgrade: {
      questionFocus: '‘The main reason William of Normandy won the Battle of Hastings was his superior tactics and leadership.’ How far do you agree?',
      level2Title: 'The Tour-Guide Trap (Level 2 · 6/16)',
      level2Paragraph:
        'At the Battle of Hastings on 14 October 1066, Harold’s army stood at the top of Senlac Hill in a shieldwall with marshy ground on the sides and forest behind. First William’s archers shot arrows uphill, then his infantry and cavalry charged. When the Bretons ran away, William took off his helmet to show he was alive. Later he used feigned retreats and Harold was killed near dusk.',
      level2WhyCapped:
        'This merely tells the story of the battle in chronological order without analysing how terrain, tactics, and Anglo-Saxon fatigue interacted to decide the conquest.',
      level4Title: 'Level 4 Analytical Upgrade (15–16/16)',
      level4Paragraph:
        'William’s personal leadership and combined-arms tactics were decisive because Senlac Ridge’s steep two-hundred-foot slope and boggy flanking valleys initially negated Norman cavalry speed for six hours. Only by lifting his helmet to rally shaken Breton troops and turning that rally into disciplined feigned retreats paired with high-angle archery did William lure inexperienced fyrdmen off the crest. Yet leadership operated alongside critical English handicaps: Harold’s forced march from Stamford Bridge left his housecarls depleted and missing northern levies, while William’s fortified base at Pevensey forced Harold into battle prematurely.',
      level4WhyTopBand:
        'Physical battlefield features (Senlac slope, boggy flanks, Pevensey fort) are weighed directly against Norman tactical adaptation and Saxon strategic exhaustion.',
    },
  },

  aqa_he_norman_2028_white_tower: {
    masterAudioGuide: {
      title: 'Full Museum Audio Guide: The White Tower, London (2028)',
      voiceKey: 'female_historian',
      voiceLabel: 'British Female Historian',
      durationHint: '3–4 mins',
      audioUrl: '/audio/aqa_historic_environments/aqa_he_norman_2028_white_tower/master_guide.mp3',
      script:
        'Welcome to your Audio Guide for the 2028 AQA Historic Environment: The White Tower in London. Begun by King William the Conqueror around 1078 to replace his earlier timber fort of 1066, this gleaming stone keep became the ultimate physical statement of Norman power in England. ' +
        'Begin with location. William sited the White Tower precisely inside the south-east corner of London’s ancient Roman city wall, directly overlooking the River Thames. That chokepoint achieved three goals at once: it guarded England’s richest commercial port against Viking river raids, kept watch over London’s restless Anglo-Saxon citizens, and connected smoothly to supply ships sailing from Normandy. ' +
        'Consider its function and design. Under the supervision of Bishop Gundulf of Rochester—a skilled Norman monk-architect—builders raised a towering twenty-seven-metre keep from Kentish ragstone rubble, trimmed and whitewashed with pale Caen limestone shipped across the English Channel from William’s own Norman duchy. Its walls reached four point six metres thick at the base, pierced only by narrow slits on lower floors. The main doorway sat high on the first floor above removable wooden stairs, leading to tight clockwise spiral turrets designed to hamper right-handed attackers, while a massive internal spine wall split the keep in two and vaulted basements stored grain above a deep freshwater well. ' +
        'Yet the White Tower was never just a grim barracks. Climb to the upper storeys and you find spacious state apartments, dressed stone fireplaces, wall-built latrines, a Great Banqueting Hall, and the soaring Romanesque St John’s Chapel projecting in a curved eastern apse. Here, William the First and later his son William the Second Rufus held grand royal councils, rewarded barons, and later imprisoned high-profile rivals—including Rufus’s own harsh tax minister Ranulf Flambard in 1100. ' +
        'Notice what this reveals about Norman culture and wider depth-study themes. Towering nearly ninety feet above single-storey timber Saxon houses, imported Caen stone proclaimed permanent foreign mastery while St John’s Chapel fused royal kingship visibly with Archbishop Lanfranc’s continental Church reforms. Meanwhile, Rufus’s 1097 outer stone curtain wall sparked chronicler complaints over forced labour and heavy taxation. ' +
        'For Paper 2B Question 4, defeat the Tour-Guide Trap. Never simply list wall thicknesses, spiral stairs, or chapel pillars. Connect every stone detail to Norman fear of rebellion after 1067 to 1075, feudal royal majesty, and Church legitimacy, weighing intimidation against royal prestige to hit Level 4.',
    },
    hotspotScripts: {
      council_chamber:
        'Step into the spacious upper Council Chamber and royal apartments, fitted with dressed Caen limestone fireplaces and wall-built latrines. What do luxury state rooms inside a fortress prove? They show the White Tower was far more than a border barracks—it functioned as a glittering royal palace where William I and William II Rufus displayed feudal majesty over London’s merchants and earls.',
      st_johns_chapel:
        'Examine St John’s Chapel projecting cleanly as a rounded Romanesque apse on the south-east corner, supported by heavy cylindrical stone piers and rounded arches in pale Caen stone. This chapel demonstrates the tight alliance between Norman kingship and the reformed Church, uniting royal rule visually with God’s blessing and Lanfranc’s continental architecture.',
      great_banqueting_hall:
        'Notice the massive internal stone dividing wall splitting the entire keep vertically down the middle beside the Great Hall. Even while hosting lavish royal feasts inside, Norman builders ensured defenders could seal off one half of the tower if attackers breached the other—a vivid blend of court display and siege caution.',
      thick_caen_walls:
        'Look at the four-point-six-metre-thick base walls built of Kentish ragstone and edged with cream limestone shipped across the Channel from Caen in Normandy. Whitewashed gleaming bright above London’s low timber roofs, this stone keep replaced temporary wooden castles with an unmistakable message: Norman rule was permanent.',
      spiral_staircases:
        'Inspect the corner turret clockwise spiral staircases and the original entrance perched high on the first floor above removable wooden steps. Why go to such lengths inside London? Because after the rebellions of 1067 to 1075 and Bishop Odo’s 1088 revolt, a small Norman ruling elite still feared sudden urban uprisings and baronial treachery.',
      well_basement:
        'Descend to the windowless stone-vaulted ground basements built above a deep internal freshwater well sunk straight into London’s gravel. With grain, weapons, and fresh water sealed behind four-metre walls, even a small royal garrison could survive months of siege inside England’s wealthiest city until Norman field armies arrived.',
    },
    trap_vs_upgrade: {
      questionFocus: '‘The main reason for building the White Tower was to intimidate London and crush rebellions.’ How far do you agree?',
      level2Title: 'The Tour-Guide Trap (Level 2 · 6/16)',
      level2Paragraph:
        'The White Tower was begun around 1078 by Bishop Gundulf and was 27 metres tall with walls 4.6 metres thick made from Kentish ragstone and pale Caen stone from Normandy. The entrance was on the first floor with wooden stairs that could be removed, and it had clockwise spiral staircases. Inside there was a well in the basement, a Great Hall, fireplaces, and St John’s Chapel.',
      level2WhyCapped:
        'Pure architectural inventory: listing measurements, stone types, and rooms does not evaluate whether fear of rebellion mattered more than royal status or Church links.',
      level4Title: 'Level 4 Analytical Upgrade (15–16/16)',
      level4Paragraph:
        'Intimidating England’s largest city clearly drove the Tower’s core design: positioned inside the Roman wall overlooking the Thames with 4.6-metre ragstone ramparts, a first-floor entrance, and an internal siege well, it ensured a small Norman garrison could overawe restless Londoners after the 1067–75 revolts. However, reducing the keep to pure military terror ignores its vital political and religious roles. Upper Council apartments with dressed fireplaces hosted feudal court ceremony, while importing Caen stone for St John’s Chapel visibly fused Norman kingship with continental Romanesque Church prestige.',
      level4WhyTopBand:
        'It anchors every defensive and palatial feature directly to the 1067–75 security crisis, royal court display, and Norman Church reform.',
    },
  },

  aqa_he_norman_2029_castle_acre_priory: {
    masterAudioGuide: {
      title: 'Full Museum Audio Guide: Castle Acre Priory, Norfolk (2029)',
      voiceKey: 'male_historian',
      voiceLabel: 'British Male Historian',
      durationHint: '3–4 mins',
      audioUrl: '/audio/aqa_historic_environments/aqa_he_norman_2029_castle_acre_priory/master_guide.mp3',
      script:
        'Welcome to your Audio Guide for the 2029 AQA Historic Environment: Castle Acre Priory in rural Norfolk. Founded around 1089 by the Anglo-Norman baron William de Warenne the Second—completing the religious patronage started by his parents William and Gundrada—Castle Acre gives historians a breathtaking case study of Norman religion, monastic reform, and baronial lordship. ' +
        'Begin with location. After first trying to squeeze monks inside their crowded castle bailey, the Warenne family relocated the priory half a mile down into the sheltered valley of the River Nar beside the ancient Peddars Way Roman road. This valley floor supplied fast-flowing water to flush drains and feed fishponds, while nearby Fenland rivers carried pale Barnack limestone straight from Northamptonshire quarries. ' +
        'Understand its function and design. Castle Acre was a daughter house of England’s first Cluniac monastery at Lewes, answering directly to the great Abbey of Cluny in Burgundy. The monks’ primary duty was nonstop Latin intercessory prayer for the souls of the Warenne dynasty, backed by daily almsgiving at the outer gatehouse and manuscript learning. Towering over the church stood an ornate Romanesque West Front layered with interlocking round blind arches and deep chevron zigzag carvings. Behind it lay a classic square cloister linking the chapter house, dormitory, refectory, and a sophisticated two-storey stone reredorter latrine block flushed continuously by a diverted channel of the River Nar. Beside the church sat the spacious Prior’s Lodging, complete with private fireplaces and reception rooms. ' +
        'What does this reveal about key people and Norman culture? William de Warenne the First fought loyally beside Duke William at Hastings and won vast estates across Sussex and Norfolk. Like many violent Norman knights who seized land by the sword, the Warennes feared purgatory and believed disciplined French Cluniac monks chanting day and night would secure their family’s salvation. At the same time, introducing continental Cluniac obedience reinforced Archbishop Lanfranc’s sweeping monastic reforms across post-conquest England, while the Prior’s grand lodging showed how monasteries also operated as wealthy feudal landlords entertaining travelling nobles and bishops. ' +
        'For Paper 2B Question 4, steer clear of the Tour-Guide Trap. Never just describe blind arcading, cloister walks, or river latrines. Link every stone feature directly to Norman piety, feudal patronage beside the baronial castle, and Cluniac reform to unlock Level 4.',
    },
    hotspotScripts: {
      romanesque_west_front:
        'Stand before the soaring Romanesque West Front carved in pale Barnack limestone brought via Fenland rivers, covered in tiers of interlocking rounded arches and chevron zigzag ornament. Why invest so heavily in a rural Norfolk church facade? Because Cluniac monks prized liturgical splendour to glorify God while broadcasting founder William de Warenne’s immense baronial wealth and French taste.',
      priors_lodging:
        'Look beside the west end of the church at the two-storey Prior’s Lodging, equipped with private heated chambers, stone fireplaces, and a grand reception hall separate from the monks’ shared dormitory. This building proves a Cluniac prior acted as both spiritual father and wealthy feudal landlord, entertaining visiting barons and royal officials while managing Norfolk manors.',
      cloister_chapter_house:
        'Step into the square Cloister Garth south of the church nave, linking the chapter house, dormitory, warming room, and refectory. Here, twenty to thirty monks followed strict Cluniac and Benedictine routine—eight daily Latin prayer services, silent discipline, and study—capturing Archbishop Lanfranc’s wider drive to replace older English practices with continental monastic order.',
      river_nar_drainage:
        'Trace the diverted channel of the River Nar running straight beneath the two-storey stone reredorter latrines and valley fishponds. Rather than crude pits, Norman monastic builders engineered flowing hydraulic drainage—reflecting high standards of communal hygiene, medical herb care in the infirmary, and careful estate planning.',
      monastic_gatehouse:
        'Examine the flint-and-ashlar outer Gatehouse guarding the northern boundary beside the village street. This controlled portal captured the monastery’s dual social role: monks remained strictly enclosed away from secular temptation, yet daily distributed leftover bread and alms to poor Norfolk villagers and passing pilgrims.',
      castle_priory_link:
        'Finally, look half a mile west up the slope toward the Warenne family’s massive earth-and-stone Castle Acre fortress overlooking Peddars Way. Pairing castle and priory side by side captures the essence of Norman rule: the castle enforced feudal military control over conquered villagers, while the priory’s monks prayed nonstop for the conquerors’ souls.',
    },
    trap_vs_upgrade: {
      questionFocus: '‘The main reason for founding and building Castle Acre Priory was to show the wealth and feudal status of the Norman aristocracy.’ How far does a study of Castle Acre Priory support this statement?',
      level2Title: 'The Tour-Guide Trap (Level 2 · 6/16)',
      level2Paragraph:
        'Castle Acre Priory in Norfolk was built in 1089 by William de Warenne II near his castle. The West Front was made from pale Barnack limestone and decorated with rounded Romanesque blind arches and zigzag patterns. Inside, there was a square cloister, a chapter house, a Prior’s Lodging with fireplaces, and a reredorter latrine block with water from the River Nar flowing underneath.',
      level2WhyCapped:
        'Pure site description: naming limestone, zigzag arches, and water drains without explaining Cluniac piety, purgatory anxiety, or Lanfranc’s Church reforms keeps this at Level 2.',
      level4Title: 'Level 4 Analytical Upgrade (15–16/16)',
      level4Paragraph:
        'Castle Acre’s towering Barnack-stone West Front and spacious Prior’s Lodging clearly advertised the immense feudal wealth and status of the Warenne barony just half a mile from their castle. Yet aristocratic display cannot be separated from genuine medieval piety and continental monastic reform. Fearing purgatory after the bloodshed of 1066, William de Warenne I and II endowed a daughter house of Lewes and Cluny so French-trained monks following strict cloister discipline would chant nonstop prayers for their family’s souls—simultaneously embedding Lanfranc’s European Church reforms into rural Norfolk.',
      level4WhyTopBand:
        'Architectural wealth (Barnack West Front, Prior’s Lodging) is directly balanced against spiritual salvation fears and continental Cluniac monastic reform.',
    },
  },
};

const VISUAL_OVERRIDES = {
  aqa_he_elizabeth_2028_kenilworth_castle: {
    imageUrl: '/images/aqa_elizabethan_england/he_2028_kenilworth_castle_focused.jpg',
    caption:
      'Kenilworth Castle, Warwickshire (focused aerial): Norman Keep, John of Gaunt’s Great Hall, Leicester’s Building, outer Gatehouse, and green Great Mere valley (CC BY-SA 2.0).',
  },
};

const COORDS_OVERRIDES = {
  aqa_he_elizabeth_2027_spanish_armada: {
    plymouth_breakout: [30, 56],
    crescent_formation: [46, 48],
    isle_of_wight: [58, 45],
    calais_fireships: [46, 56],
    dutch_blockade: [60, 46],
    gravelines_broadsides: [68, 81],
    tilbury_militia: [55, 73],
    irish_storm_wrecks: [35, 60],
  },
  aqa_he_elizabeth_2028_kenilworth_castle: {
    leicesters_building: [65, 34],
    leicesters_gatehouse: [86, 38],
    great_mere: [29, 68],
    norman_keep: [51, 24],
    great_hall: [40, 34],
    privy_garden: [33, 21],
  },
  aqa_he_elizabeth_2029_burghleys_almshouses: {
    stamford_bridge_site: [37, 83],
    stone_mullioned_windows: [54, 68],
  },
  aqa_he_norman_2027_battle_of_hastings: {
    pevensey_landing: [52, 69],
    stamford_march: [49, 21],
    senlac_bottleneck: [64, 59],
    senlac_shieldwall: [51, 41],
    marshy_flanks: [64, 52],
    breton_rumour: [38, 52],
    feigned_retreats: [74, 62],
    battle_abbey_altar: [60, 73],
    berkhamsted_coronation: [42, 35],
  },
};

const CLOSEUP_OVERRIDES = {
  aqa_he_elizabeth_2027_spanish_armada: {
    plymouth_breakout: {
      closeupImage: '/images/aqa_elizabethan_england/l12_banner_spanish_armada.jpg',
      closeupCaption: 'Sixteenth-century painting of the English fleet engaging Spanish galleons in the Channel, 1588 (Public Domain).',
    },
    crescent_formation: {
      closeupImage: '/images/aqa_elizabethan_england/l12_pine_armada_crescent.jpg',
      closeupCaption: 'John Pine’s 1739 engraving after the Armada Tapestries showing the tight Spanish crescent facing nimble English squadrons (Public Domain).',
    },
    isle_of_wight: {
      closeupImage: '/images/aqa_elizabethan_england/armada_phase1_channel_crescent.webp',
      closeupCaption: 'Phase 1 tactical chart: the English breakout from Plymouth and Channel running battles toward the Isle of Wight (HistoryStep Cartography).',
    },
    calais_fireships: {
      closeupImage: '/images/aqa_elizabethan_england/l12_pine_armada_calais.jpg',
      closeupCaption: 'John Pine engraving of the midnight English fireship attack breaking the Armada’s anchorage off Calais, August 1588 (Public Domain).',
    },
    dutch_blockade: {
      closeupImage: '/images/aqa_elizabethan_england/armada_phase2_calais_fireships.webp',
      closeupCaption: 'Phase 2 tactical chart: shallow Flemish shoals and Dutch flyboats blocking the Duke of Parma’s Dunkirk invasion barges (HistoryStep Cartography).',
    },
    gravelines_broadsides: {
      closeupImage: '/images/aqa_elizabethan_england/l12_gravelines_broadsides.jpg',
      closeupCaption: 'Sixteenth-century English painting of close-range broadsides during the Battle of Gravelines, 8 August 1588 (Public Domain).',
    },
    tilbury_militia: {
      closeupImage: '/images/aqa_elizabethan_england/l12_elizabeth_tilbury_speech.jpg',
      closeupCaption: 'Queen Elizabeth I addressing assembled militia troops at Tilbury Fort on the Thames estuary, 9 August 1588 (Public Domain).',
    },
    irish_storm_wrecks: {
      closeupImage: '/images/aqa_elizabethan_england/armada_phase3_gravelines_storm_route.webp',
      closeupCaption: 'Phase 3 tactical chart: Atlantic gales driving battered Spanish galleons around Scotland onto the rocky Irish coast (HistoryStep Cartography).',
    },
  },
  aqa_he_elizabeth_2028_kenilworth_castle: {
    leicesters_building: {
      closeupImage: '/images/aqa_elizabethan_england/he_2028_kenilworth_leicesters_building.jpg',
      closeupCaption: 'Leicester’s Building (1571): four storeys of warm red Warwickshire sandstone pierced by huge clear glass mullioned bay windows (CC BY-SA).',
    },
    leicesters_gatehouse: {
      closeupImage: '/images/aqa_elizabethan_england/he_2028_kenilworth_gatehouse.jpg',
      closeupCaption: 'Leicester’s Twin-Turreted Gatehouse: octagonal turrets, mock crenellations, and luxury glass transforming Kenilworth’s north wall into a grand processional entry (CC BY-SA 4.0).',
    },
    great_mere: {
      closeupImage: '/images/aqa_elizabethan_england/he_2028_kenilworth_tiltyard.jpg',
      closeupCaption: 'The elevated Tiltyard Causeway stretching across the Great Mere basin, where Elizabeth’s 1575 procession witnessed water pageants and jousts (CC BY-SA 2.0).',
    },
    norman_keep: {
      closeupImage: '/images/aqa_elizabethan_england/he_2028_kenilworth_keep.jpg',
      closeupCaption: 'The soaring Norman Great Tower (Caesar’s Tower), deliberately fitted with wide Elizabethan mullioned windows to fuse lineage with modernity (CC BY-SA 4.0).',
    },
    great_hall: {
      closeupImage: '/images/aqa_elizabethan_england/he_2028_kenilworth_great_hall.jpg',
      closeupCaption: 'John of Gaunt’s 14th-century Great Hall ruins: towering Gothic tracery windows where Dudley hosted lavish court banquets and masques (CC BY-SA 4.0).',
    },
    privy_garden: {
      closeupImage: '/images/aqa_elizabethan_england/he_2028_kenilworth_privy_garden.jpg',
      closeupCaption: 'Reconstructed Elizabethan Privy Garden below the keep: symmetrical Renaissance parterres, carved obelisks, marble fountain, and wooden aviary (CC BY-SA 2.0).',
    },
  },
  aqa_he_elizabeth_2029_burghleys_almshouses: {
    stamford_bridge_site: {
      closeupImage: '/images/aqa_elizabethan_england/he_2029_burghley_town_bridge.jpg',
      closeupCaption: 'Stamford’s stone Town Bridge crossing the River Welland directly beside Lord Burghley’s 1597 Almshouses (CC BY-SA 2.0).',
    },
    almshouse_gabled_end: {
      closeupImage: '/images/aqa_elizabethan_england/he_2029_burghleys_almshouses_exterior.jpg',
      closeupCaption: 'Banded Northamptonshire limestone gable overlooking the busy Great North Road bridgehead, showcasing Cecil status and permanence (CC BY 4.0).',
    },
    tall_stone_chimneys: {
      closeupImage: '/images/aqa_elizabethan_england/he_2029_burghley_chimneys.jpg',
      closeupCaption: 'Six tall individual dressed-stone chimneys rising along the River Welland facade—proving each elderly bedesman received a heated private chamber (CC BY-SA 2.0).',
    },
    stone_mullioned_windows: {
      closeupImage: '/images/aqa_elizabethan_england/he_2029_burghley_windows.jpg',
      closeupCaption: 'Stone-mullioned glazed casement window in durable Barnack/Collyweston ashlar masonry built to preserve the foundation in perpetuity (CC BY-SA 4.0).',
    },
    bedsmen_rooms_row: {
      closeupImage: '/images/aqa_elizabethan_england/he_2029_burghleys_almshouses_historic.jpg',
      closeupCaption: 'Individual oak doorways and ground-floor chambers for twelve vetted local bedesmen governed by Burghley’s 1597 ordinances (CC BY-SA 4.0).',
    },
    gardens_and_river_meadow: {
      closeupImage: '/images/aqa_elizabethan_england/he_2029_burghley_south_gable.jpg',
      closeupCaption: 'South-facing courtyard garden plot beside the cottages, paired with endowed farmland rents funding weekly silver allowances (CC BY-SA 4.0).',
    },
  },
  aqa_he_norman_2027_battle_of_hastings: {
    pevensey_landing: {
      closeupImage: '/images/aqa_norman_england/l02_pevensey_castle.jpg',
      closeupCaption: 'Surviving Roman and Norman masonry at Pevensey Castle, where Duke William’s fleet landed unopposed on 28 September 1066 (CC BY-SA).',
    },
    stamford_march: {
      closeupImage: '/images/aqa_norman_england/l02_stamford_bridge_derwent.jpg',
      closeupCaption: 'The River Derwent crossing at Stamford Bridge, where Harold Godwinson’s depleted army shattered the Viking invasion on 25 September 1066 (CC BY-SA 2.0).',
    },
    senlac_bottleneck: {
      closeupImage: '/images/aqa_norman_england/hastings_phase1_landing_march.webp',
      closeupCaption: 'Phase 1 tactical map: William’s coastal march from Pevensey and Hastings along the tight forest ridgeway toward Senlac Hill (HistoryStep Cartography).',
    },
    senlac_shieldwall: {
      closeupImage: '/images/aqa_norman_england/l02_bayeux_infantry_cavalry.jpg',
      closeupCaption: 'The Bayeux Tapestry (c1077): Anglo-Saxon housecarls locking kite shields atop the ridge against charging Norman knights (Public Domain).',
    },
    marshy_flanks: {
      closeupImage: '/images/aqa_norman_england/hastings_phase2_senlac_shieldwall.svg',
      closeupCaption: 'Phase 2 battlefield contour diagram: steep marshy streams flanking Senlac Ridge forced Norman cavalry into exhausting uphill frontal charges (HistoryStep Cartography).',
    },
    breton_rumour: {
      closeupImage: '/images/aqa_norman_england/l02_bayeux_william_unmasks.jpg',
      closeupCaption: 'Bayeux Tapestry: Duke William lifting his nasal helmet mid-battle to rally panicking Norman and Breton cavalry (Public Domain).',
    },
    feigned_retreats: {
      closeupImage: '/images/aqa_norman_england/l02_bayeux_harold_death.jpg',
      closeupCaption: 'Bayeux Tapestry finale ("Harold Rex Interfectus Est"): disciplined Norman feigned retreats broke the shieldwall before Harold fell late in the afternoon (Public Domain).',
    },
    battle_abbey_altar: {
      closeupImage: '/images/aqa_norman_england/he_2027_battle_abbey_senlac_ridge.jpg',
      closeupCaption: 'View uphill toward Senlac Ridge and the ruins of Battle Abbey, whose high altar stood over the spot where King Harold fell (CC BY-SA).',
    },
    berkhamsted_coronation: {
      closeupImage: '/images/aqa_norman_england/hastings_phase3_feigned_retreat_victory.webp',
      closeupCaption: 'Phase 3 conquest map: William’s post-Hastings intimidation loop via Dover, Winchester, and Berkhamsted to seize London and Westminster Abbey (HistoryStep Cartography).',
    },
  },
  aqa_he_norman_2028_white_tower: {
    council_chamber: {
      closeupImage: '/images/aqa_norman_england/he_2028_white_tower_interior_hall.jpg',
      closeupCaption: 'Upper ceremonial timber hall inside the White Tower, showcasing grand royal state apartments used for Norman crown councils (CC BY 4.0).',
    },
    st_johns_chapel: {
      closeupImage: '/images/aqa_norman_england/he_2028_st_johns_chapel.jpg',
      closeupCaption: 'Inside St John’s Chapel: heavy cylindrical Romanesque piers and rounded Caen limestone arches inside the White Tower (CC BY-SA).',
    },
    great_banqueting_hall: {
      closeupImage: '/images/aqa_norman_england/he_2028_white_tower_vault.png',
      closeupCaption: 'Architectural cross-section of the White Tower revealing the massive central stone dividing wall separating eastern and western chambers across every floor (Public Domain).',
    },
    thick_caen_walls: {
      closeupImage: '/images/aqa_norman_england/he_2028_white_tower_thames.jpg',
      closeupCaption: 'The White Tower rising behind London’s riverside defences beside the Thames, faced with pale imported Caen stone (CC BY-SA).',
    },
    spiral_staircases: {
      closeupImage: '/images/aqa_norman_england/he_2028_white_tower_exterior.jpg',
      closeupCaption: 'Exterior corner stair turret and Caen stone buttresses of the White Tower keep (CC BY 2.0).',
    },
    well_basement: {
      closeupImage: '/images/aqa_norman_england/he_2028_white_tower_first_floor.jpg',
      closeupCaption: 'Inside the White Tower’s thick-walled subterranean basement vault, engineered for secure provisions, siege stores, and internal water protection (CC BY 4.0).',
    },
  },
  aqa_he_norman_2029_castle_acre_priory: {
    romanesque_west_front: {
      closeupImage: '/images/aqa_norman_england/he_2029_castle_acre_west_front.jpg',
      closeupCaption: 'Close-up of Castle Acre Priory’s Barnack-stone Romanesque West Front layered with interlocking blind arches and chevron carving (CC BY 3.0).',
    },
    priors_lodging: {
      closeupImage: '/images/aqa_norman_england/he_2029_castle_acre_priors_lodging.jpg',
      closeupCaption: 'Interior of the Prior’s Lodging: private fireplace and heated timber-roofed upper hall for entertaining noble Warenne patrons (CC BY-SA).',
    },
    cloister_chapter_house: {
      closeupImage: '/images/aqa_norman_england/he_2029_castle_acre_cloister.jpg',
      closeupCaption: 'The square Cloister Garth and monastic precinct walls south of Castle Acre’s church nave (CC BY-SA).',
    },
    river_nar_drainage: {
      closeupImage: '/images/aqa_norman_england/he_2029_castle_acre_water_precinct.jpg',
      closeupCaption: 'Arched flint-and-stone drainage culvert beside Castle Acre’s domestic range, flushed continuously by a diverted channel of the River Nar (CC BY-SA 4.0).',
    },
    monastic_gatehouse: {
      closeupImage: '/images/aqa_norman_england/he_2029_castle_acre_gatehouse.jpg',
      closeupCaption: 'Flint-and-brick outer Gatehouse at Castle Acre Priory, controlling enclosure between monks and Norfolk villagers seeking daily alms (CC BY-SA 2.0).',
    },
    castle_priory_link: {
      closeupImage: '/images/aqa_norman_england/he_2029_castle_acre_castle.jpg',
      closeupCaption: 'Aerial view of Warenne’s earth-and-stone Castle Acre fortress on the ridge half a mile west of the priory (CC BY 2.0).',
    },
  },
};

let totalHotspotsUpdated = 0;
for (const [siteId, extra] of Object.entries(ENRICHMENTS)) {
  const filePath = path.join(SITES_DIR, `${siteId}.json`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  data.masterAudioGuide = extra.masterAudioGuide;
  data.trap_vs_upgrade = extra.trap_vs_upgrade;
  if (VISUAL_OVERRIDES[siteId] && data.visual) {
    Object.assign(data.visual, VISUAL_OVERRIDES[siteId]);
  }

  const coordsMap = COORDS_OVERRIDES[siteId] || {};
  const closeupsMap = CLOSEUP_OVERRIDES[siteId] || {};

  const updateHotspot = (h) => {
    const script = extra.hotspotScripts[h.id];
    if (!script) {
      throw new Error(`Missing hotspot script for ${siteId} -> ${h.id}`);
    }
    h.audioUrl = `/audio/aqa_historic_environments/${siteId}/stop_${h.id}.mp3`;
    h.guideScript = script;
    if (Array.isArray(coordsMap[h.id])) {
      h.xPct = coordsMap[h.id][0];
      h.yPct = coordsMap[h.id][1];
    }
    if (closeupsMap[h.id]) {
      h.closeupImage = closeupsMap[h.id].closeupImage;
      h.closeupCaption = closeupsMap[h.id].closeupCaption;
    }
    totalHotspotsUpdated += 1;
  };

  if (data.mode === 'battle' && Array.isArray(data.phases)) {
    data.phases.forEach((p) => {
      (p.hotspots || []).forEach(updateHotspot);
    });
  } else if (Array.isArray(data.hotspots)) {
    data.hotspots.forEach(updateHotspot);
  }

  // Normalize isCorrect on inspector_missions contextOptions
  if (Array.isArray(data.inspector_missions)) {
    data.inspector_missions.forEach((m) => {
      if (Array.isArray(m.contextOptions)) {
        m.contextOptions.forEach((opt) => {
          if (typeof opt.isCorrect !== 'boolean' && typeof opt.correct === 'boolean') {
            opt.isCorrect = opt.correct;
            delete opt.correct;
          }
        });
      }
    });
  }

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
  console.log(`[ENRICHED] ${siteId}.json | masterAudioGuide=${data.masterAudioGuide.script.split(/\s+/).length}w | hotspotCount=${data.mode === 'battle' ? data.phases.reduce((a, p) => a + p.hotspots.length, 0) : data.hotspots.length}`);
}

console.log(`Done! Total sites: ${Object.keys(ENRICHMENTS).length}, total hotspots updated: ${totalHotspotsUpdated}`);
