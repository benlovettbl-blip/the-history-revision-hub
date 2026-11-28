/**
 * src/cp_britain_whitechapel_atlas.js
 * Interactive 5-Era Britain & Whitechapel Cartography Drawer for Pearson Edexcel GCSE Paper 1 Option 10 (1HI0/10):
 * Crime and punishment in Britain, c1000–present & Whitechapel, c1870–c1900 (crime_punishment).
 *
 * Features:
 * 1. Auto-syncs to active lesson index (L1–L4 -> Era 1 Medieval c1000–c1500, L5–L8 -> Era 2 Early Modern c1500–c1700,
 *    L9–L12 -> Era 3 Industrial c1700–c1900, L13–L16 -> Era 4 Modern c1900–present, L17–L20 -> Era 5 Whitechapel c1870–c1900).
 * 2. Renders 5 bespoke d3-geo Natural Earth & street-level vector SVG maps with interactive pan & zoom.
 * 3. Interactive Key Site & Jurisdiction Hotspot Cards for each era (highlighting policing boundaries, courts, prisons,
 *    and Whitechapel inner-city sites) plus 1-click Living Chronology launch.
 */

import { getAssetUrl } from './engine/assets.js';

export const CP_ERA_ORDER = [
  'kt1_medieval',
  'kt2_early_modern',
  'kt3_industrial',
  'kt4_modern',
  'kt5_whitechapel',
];

export const CP_LESSON_ERA_MAP = {
  0: 'kt1_medieval',
  1: 'kt1_medieval',
  2: 'kt1_medieval',
  3: 'kt1_medieval',
  4: 'kt2_early_modern',
  5: 'kt2_early_modern',
  6: 'kt2_early_modern',
  7: 'kt2_early_modern',
  8: 'kt3_industrial',
  9: 'kt3_industrial',
  10: 'kt3_industrial',
  11: 'kt3_industrial',
  12: 'kt4_modern',
  13: 'kt4_modern',
  14: 'kt4_modern',
  15: 'kt4_modern',
  16: 'kt5_whitechapel',
  17: 'kt5_whitechapel',
  18: 'kt5_whitechapel',
  19: 'kt5_whitechapel',
};

export const CP_ATLAS_ERAS = {
  kt1_medieval: {
    id: 'kt1_medieval',
    eraNum: 1,
    pillLabel: 'Era 1: Medieval (c1000–c1500)',
    shortDates: 'c1000–c1500',
    title: 'Crime & Punishment in Medieval England (c1000–c1500)',
    subtitle: 'Key Topic 1 • Lessons 1.1–1.4 • Saxon Tithings, Norman Forest Laws, Royal Assizes & the Church',
    image: '/images/crime_punishment/atlas/cp_atlas_era_1_medieval_1000_1500.svg',
    accent: '#991b1b',
    badgeBg: '#fef2f2',
    badgeBorder: '#fecaca',
    summary:
      'From Anglo-Saxon community tithings, the hue and cry, and the Saxon Wergild, trace how William I imposed harsh Norman Forest Laws and the Murdrum fine after 1066, how Henry II centralised royal courts in 1166, and how Pope Innocent III ended trial by ordeal in 1215.',
    hotspots: [
      {
        id: 'kt1_tithings',
        name: 'Shires, Hundreds & Tithings',
        region: 'Rural Shires Across England',
        badge: 'Community Enforcement',
        detail:
          'Every free male aged 12+ belonged to a ten-man tithing and had to drop tools to pursue suspects whenever the hue and cry sounded; shire reeves and later unpaid parish constables (1285) coordinated local pursuits.',
        examLink: 'Paper 1 Q3 / Q4: Continuity in community-led medieval law enforcement.',
      },
      {
        id: 'kt1_new_forest',
        name: 'New Forest & Sherwood Royal Forests',
        region: 'Hampshire & Nottinghamshire (c1079)',
        badge: 'Authority & Social Crime',
        detail:
          'William I declared ~30% of England royal hunting forest: peasants who hunted deer or gathered timber faced blinding, castration, or hanging by royal foresters—turning poaching into a classic ‘social’ crime.',
        examLink: 'Paper 1 Q4 Explain Why: How Norman authority redefined everyday survival as crime.',
      },
      {
        id: 'kt1_york_ely',
        name: 'York & Isle of Ely Resistance',
        region: 'Yorkshire & East Anglia (1069–1071)',
        badge: 'Norman Deterrence',
        detail:
          'Anglo-Saxon rebellions under Edwin, Morcar, and Hereward the Wake met devastation in the Harrying of the North and collective Murdrum fines levied on any hundred where a Norman was found slain.',
        examLink: 'Paper 1 Q5/Q6 Essay: Shift from Saxon compensation (Wergild) to royal retribution.',
      },
      {
        id: 'kt1_westminster_clarendon',
        name: 'Clarendon & Westminster Royal Courts',
        region: 'Wiltshire & London (1166–1361)',
        badge: 'Centralised Justice',
        detail:
          'Henry II’s Assize of Clarendon (1166) established travelling royal Assize judges and county gaols; fines now went to the Crown rather than victims’ families, reinforced by the Justices of the Peace Act (1361).',
        examLink: 'Paper 1 Q4: Growing role of central royal authorities over local custom.',
      },
      {
        id: 'kt1_canterbury_durham',
        name: 'Canterbury & Durham Cathedral Sanctuary',
        region: 'Kent & County Durham (c1000–1215)',
        badge: 'KT1.4 Church Case Study',
        detail:
          'Fugitives grasping a cathedral sanctuary knocker gained 40 days’ shelter before abjuring the realm; literate men claimed Benefit of Clergy via Psalm 51 (the neck-verse), while Pope Innocent III banned priest-led trial by ordeal in 1215.',
        examLink: 'Paper 1 Q4 / Q5: How Church courts and theology hindered royal justice.',
      },
    ],
    keyTakeaways: [
      '<strong>Saxon Wergild → Crown Fines:</strong> Anglo-Saxon blood-price compensation to victims’ kin was replaced under William I by fines paid directly to the King alongside harsh physical deterrence.',
      '<strong>Local Community Backbone:</strong> Despite royal sheriffs, coroners (1194), and JPs (1361), everyday policing still depended on unpaid neighbours via tithings, the hue and cry, and parish constables.',
      '<strong>1215 Turning Point:</strong> When Pope Innocent III forbade priests from blessing trials by hot iron and water at the Fourth Lateran Council, Henry III’s courts turned decisively to 12-man trial juries.',
    ],
    discussionPrompt:
      'Did the Norman Conquest in 1066 transform everyday village law enforcement, or did it mainly change punishments and crimes against royal authority?',
  },

  kt2_early_modern: {
    id: 'kt2_early_modern',
    eraNum: 2,
    pillLabel: 'Era 2: Early Modern (c1500–c1700)',
    shortDates: 'c1500–c1700',
    title: 'Crime & Punishment in Early Modern England (c1500–c1700)',
    subtitle: 'Key Topic 2 • Lessons 2.1–2.4 • Heresy, Vagabondage, Gunpowder Plotters & Witch-Hunts',
    image: '/images/crime_punishment/atlas/cp_atlas_era_2_early_modern_1500_1700.svg',
    accent: '#b45309',
    badgeBg: '#fffbeb',
    badgeBorder: '#fde68a',
    summary:
      'Trace how the Tudor Reformation fused religious heresy with political treason, how population growth and enclosures triggered panic over vagabondage, why the 1605 Gunpowder Plotters suffered public execution, and why Matthew Hopkins’s 1645–47 witch-hunt gripped Civil War East Anglia.',
    hotspots: [
      {
        id: 'kt2_smithfield_westminster',
        name: 'Smithfield Stakes & Westminster Palace',
        region: 'London (1534–1606)',
        badge: 'Heresy & High Treason',
        detail:
          'Swinging Tudor religious settlements burned heretics at Smithfield (283 under Mary I), while on 5 November 1605 Guy Fawkes was seized beneath the House of Lords with 36 barrels of gunpowder before the plotters were hanged, drawn, and quartered in January 1606.',
        examLink: 'Paper 1 KT2.3 Case Study: Maximum public deterrence against Catholic treason.',
      },
      {
        id: 'kt2_midlands_vagabonds',
        name: 'Midlands Enclosures & Highway Roads',
        region: 'Midlands & Market Towns (1495–1601)',
        badge: 'Vagabondage & Poor Laws',
        detail:
          'Rising population, bad harvests, sheep enclosures, and dissolved monasteries pushed landless labourers onto roads; pamphlet stereotypes ("sturdy beggars") drove whipping/ear-boring laws until the 1601 Poor Law separated "deserving" from "undeserving" poor.',
        examLink: 'Paper 1 Q4 Explain Why: Economic pressure + print media fear criminalising vagrancy.',
      },
      {
        id: 'kt2_bridewell_watchmen',
        name: 'London Town Watchmen & Bridewell',
        region: 'City of London (1553–1688)',
        badge: 'Enforcement & Bloody Code',
        detail:
          'Growing towns appointed bell-ringing night watchmen under parish constables, opened Bridewell Houses of Correction (1553) for hard-labour reform of vagrants, ended Church sanctuary (1623), and began the Bloody Code (50 capital crimes by 1688).',
        examLink: 'Paper 1 Q3 Similarity/Difference: Unpaid watchmen vs medieval tithings.',
      },
      {
        id: 'kt2_manningtree_bury',
        name: 'Manningtree, Chelmsford & Bury St Edmunds',
        region: 'Essex, Suffolk & Norfolk (1645–1647)',
        badge: 'KT2.4 Hopkins Witch-Hunts',
        detail:
          'Exploiting English Civil War breakdown in royal Assize oversight, Puritan fear, and James I’s Daemonologie, self-styled "Witchfinder General" Matthew Hopkins used sleep deprivation and pricking for Devil’s marks—leading to ~112–300 East Anglian hangings.',
        examLink: 'Paper 1 Q5/Q6 Essay: Religion vs Civil War chaos + economic distress in 1645–47.',
      },
      {
        id: 'kt2_bristol_atlantic',
        name: 'Bristol & Thames Atlantic Quays',
        region: 'Atlantic Ports → Virginia & Maryland (c1615)',
        badge: 'Early Transportation',
        detail:
          'From James I’s reign (c1615), Privy Council pardons shipped reprieved felons to labour for 7 or 14 years on North American tobacco plantations—removing criminals from England while supplying colonial labour.',
        examLink: 'Paper 1 Q3 / Q5: Origins of transportation as an alternative to the gallows.',
      },
    ],
    keyTakeaways: [
      '<strong>Heresy & Treason Fused:</strong> Once Henry VIII became Supreme Head of the Church (1534), religious dissent threatened royal authority directly across four shifting Tudor settlements.',
      '<strong>Print & Panic:</strong> Cheap woodcut pamphlets Fuelled elite fear of "sturdy beggars" (Harman, 1566) and witches (Hopkins, 1647), accelerating harsh statutes.',
      '<strong>Start of the Bloody Code:</strong> Capital statutes rose to 50 by 1688 even for minor property offences—though transportation to North America offered courts a new middle penalty.',
    ],
    discussionPrompt:
      'Why did witch accusations explode across Essex and Suffolk in 1645–47 rather than remaining steady across the whole early modern period?',
  },

  kt3_industrial: {
    id: 'kt3_industrial',
    eraNum: 3,
    pillLabel: 'Era 3: Industrial (c1700–c1900)',
    shortDates: 'c1700–c1900',
    title: 'Crime & Punishment in 18th- & 19th-Century Britain (c1700–c1900)',
    subtitle: 'Key Topic 3 • Lessons 3.1–3.4 • Highwaymen, Tolpuddle, Peel’s 1829 Met & Pentonville Prison',
    image: '/images/crime_punishment/atlas/cp_atlas_era_3_industrial_1700_1900.svg',
    accent: '#0369a1',
    badgeBg: '#f0f9ff',
    badgeBorder: '#bae6fd',
    summary:
      'Follow the rise and fall of highwaymen, coastal smugglers, and Bloody Code poachers; the 1834 transportation of the Tolpuddle Martyrs; the evolution from Bow Street Runners (1749) to Robert Peel’s Metropolitan Police (1829) and CID (1878); and the shift from Australia hulks to Pentonville’s Separate System (1842).',
    hotspots: [
      {
        id: 'kt3_turnpikes_waltham',
        name: 'Turnpike Heaths, Sussex Coast & Waltham Chase',
        region: 'Southern & Midlands England (1723–1831)',
        badge: 'Highwaymen, Poaching & Smuggling',
        detail:
          'Cash-laden coaches on lonely turnpikes fuelled highwaymen (Dick Turpin hanged at York, 1739) until banks, 1805 Horse Patrols, and 1830s railways ended them; 100%+ import taxes bred the Hawkhurst Gang until Pitt’s 1784 tariff cuts; the 1723 Black Act pushed Bloody Code capital crimes toward 222 by 1810.',
        examLink: 'Paper 1 Q4 Explain Why: Why highway robbery and large-scale smuggling declined.',
      },
      {
        id: 'kt3_tolpuddle',
        name: 'Tolpuddle Village & Dorchester Assizes',
        region: 'Dorset (1834–1836)',
        badge: 'Trade Union Authority Case',
        detail:
          'Terrified of rural unrest, Whig Home Secretary Lord Melbourne used a 1797 naval mutiny oath law to sentence George Loveless and five Dorset farm labourers to 7 years’ transportation in Australia—before 800,000 signatures and a Copenhagen Fields march won full pardons in 1836.',
        examLink: 'Paper 1 Q4 / Q5: How governments used the law to protect landowner authority—and how public opinion forced a U-turn.',
      },
      {
        id: 'kt3_bow_street_scotland_yard',
        name: 'Bow Street (1749) & Scotland Yard (1829 / 1878)',
        region: 'London → National 1856 Police Act',
        badge: 'KT3.2 Policing Revolution',
        detail:
          'Henry & John Fielding’s Bow Street Runners (1749) and Hue and Cry gazette pioneered crime intelligence; Home Secretary Robert Peel’s 1829 Metropolitan Police Act created 3,200 unarmed, blue-coated preventive constables, extended nationwide by the compulsory 1856 County & Borough Police Act and 1878 CID.',
        examLink: 'Paper 1 Q5/Q6 Essay: Individual reformers (Fieldings, Peel) vs urbanisation and government taxation.',
      },
      {
        id: 'kt3_bedford_newgate_portsmouth',
        name: 'Bedford Gaol, Newgate & Portsmouth Hulks',
        region: 'Bedfordshire, London & Spithead → Australia (1777–1868)',
        badge: 'Reformers & End of Bloody Code',
        detail:
          'John Howard (1777) and Elizabeth Fry at Newgate (1813) inspired Peel’s 1823 Gaols Act and 1820s repeal of over 180 capital statutes; 162,000 convicts were transported to Australia (1787–1868), and public executions ended in May 1868.',
        examLink: 'Paper 1 Q4: Why both the Bloody Code and transportation to Australia were abolished.',
      },
      {
        id: 'kt3_pentonville',
        name: 'HM Prison Pentonville',
        region: 'Islington, North London (Opened 1842)',
        badge: 'KT3.4 Separate System Case Study',
        detail:
          'Designed by Joshua Jebb with 520 single cells across five radiating wings, masks, partitioned chapel stalls, oakum-picking, and crank/treadwheel labour: built for Christian reflection and deterrence, yet extreme solitude drove psychosis and suicides before the harsher 1865 Silent System.',
        examLink: 'Paper 1 Q4 / Q5: Strengths and weaknesses of the Separate System in operation.',
      },
    ],
    keyTakeaways: [
      '<strong>End of the Bloody Code:</strong> Juries refused to hang petty thieves ("pious perjury"), prompting Robert Peel in the 1820s to slash capital statutes to murder and high treason.',
      '<strong>1829 Policing Watershed:</strong> Peel’s unarmed, top-hatted "Bobbies" deliberately wore dark blue rather than red army tunics to win public consent through crime prevention.',
      '<strong>Prisons Become Primary Punishment:</strong> Once Australia transportation ended (1868) and Pentonville set the template (1842), state-inspected cellular prisons became Britain’s main penalty.',
    ],
    discussionPrompt:
      'Was Pentonville Prison built in 1842 mainly to reform offenders’ characters or to terrify them into never offending again?',
  },

  kt4_modern: {
    id: 'kt4_modern',
    eraNum: 4,
    pillLabel: 'Era 4: Modern (c1900–Present)',
    shortDates: 'c1900–Present',
    title: 'Crime & Punishment in Modern Britain (c1900–present)',
    subtitle: 'Key Topic 4 • Lessons 4.1–4.4 • Cybercrime, DNA Forensics, Conscientious Objectors & Derek Bentley',
    image: '/images/crime_punishment/atlas/cp_atlas_era_4_modern_1900_present.svg',
    accent: '#0f766e',
    badgeBg: '#f0fdfa',
    badgeBorder: '#99f6e4',
    summary:
      'Examine how technology and social attitudes reshaped modern crime (cyber fraud, driving, drug, and hate laws); how fingerprinting (1901), DNA profiling (1984), specialist units, and Neighbourhood Watch (1982) transformed policing; and how Britain treated WWI/WWII Conscientious Objectors and abolished the death penalty after the 1953 Derek Bentley case.',
    hotspots: [
      {
        id: 'kt4_leicester_scotland_yard',
        name: 'Scotland Yard (1901) & Leicester University (1984)',
        region: 'London & Leicestershire',
        badge: 'Forensics & DNA Revolution',
        detail:
          'Scotland Yard opened its Fingerprint Branch in 1901, adopted two-way radios (1930s), PNC computers (1974), CCTV, and ANPR; in 1984 Sir Alec Jeffreys discovered DNA profiling at Leicester, solving the Enderby murders (1987) and launching the 1995 National DNA Database.',
        examLink: 'Paper 1 Q4 / Q5: Science & technology as the key driver of modern detection.',
      },
      {
        id: 'kt4_mollington_cyber',
        name: 'Mollington Neighbourhood Watch & NCA Cyber Hubs',
        region: 'Cheshire (1982) & Nationwide Digital Networks',
        badge: 'Prevention & Specialisation',
        detail:
          'Britain’s first Neighbourhood Watch launched at Mollington in 1982 alongside PCSOs (2002), while police created specialist Firearms, Dog, Fraud, Counter-Terrorism, and National Crime Agency Cyber units to tackle phishing, hacking, people-trafficking, and 1968/2005 hate crimes.',
        examLink: 'Paper 1 Q3 Similarity: Neighbourhood Watch (1982) vs medieval community policing.',
      },
      {
        id: 'kt4_dartmoor_wakefield',
        name: 'Dartmoor & Wakefield Work Centres',
        region: 'Devon & Yorkshire (1916–1918 vs 1939–1945)',
        badge: 'KT4.3 Conscientious Objectors',
        detail:
          'Under the 1916 Military Service Act, ~16,000 WWI COs faced hostile tribunals: "alternativists" did ambulance/farm work while ~1,500 "absolutists" endured solitary hard labour at Dartmoor/Wakefield (73 died). In WWII (1939–45), ~59,000+ COs faced calmer civilian tribunals as Britain fought Nazi tyranny.',
        examLink: 'Paper 1 Q3 / Q4: Changing government and public attitudes between WWI and WWII.',
      },
      {
        id: 'kt4_borstal_ford',
        name: 'Borstal (1902) & Ford Open Prison (1933)',
        region: 'Kent & West Sussex',
        badge: 'Rehabilitation & Non-Custodial',
        detail:
          'Ending hard labour and birching, 20th-century penal policy separated youths at Borstal (1902 → YOIs), opened unlocked rehabilitation prisons like New Hall/Ford (1933), and expanded probation (1907), community service orders (1972), and electronic tagging (1999) to cut recidivism.',
        examLink: 'Paper 1 Q3 / Q5: Shift from Victorian retribution to modern rehabilitation.',
      },
      {
        id: 'kt4_croydon_wandsworth',
        name: 'Croydon Warehouse & Wandsworth Prison',
        region: 'South London (1952–1953 → 1965 / 1998)',
        badge: 'KT4.4 Bentley & Death Penalty Abolition',
        detail:
          'In Jan 1953, 19-year-old Derek Bentley (learning difficulties, already under arrest; ambiguous shout "Let him have it, Chris") was hanged at Wandsworth under joint enterprise while 16-year-old shooter Christopher Craig was jailed. Alongside Timothy Evans (1950) and Ruth Ellis (1955), outrage drove the 1957 Homicide Act and Sydney Silverman’s 1965 Murder (Abolition of Death Penalty) Act (total abolition 1998; Bentley pardoned 1998).',
        examLink: 'Paper 1 Q4 / Q5: Media, miscarriages of justice, and Parliament in ending capital punishment.',
      },
    ],
    keyTakeaways: [
      '<strong>Old Crimes in New Forms:</strong> Smuggling (high-tax tobacco/drugs/people) and fraud (online phishing/ransomware) represent medieval/18th-century motives amplified by modern global technology.',
      '<strong>Science + Specialisation:</strong> DNA profiling (1984), CCTV, and specialist NCA squads revolutionised detection, while PCSOs and Neighbourhood Watch shifted policing toward community prevention.',
      '<strong>End of the Gallows (1965/1998):</strong> Miscarriages of justice (Evans, Bentley) and reformist MPs ended a thousand years of capital punishment in peacetime Britain.',
    ],
    discussionPrompt:
      'Did science and technology change 20th-century law enforcement more than any other factor across the entire thousand-year course?',
  },

  kt5_whitechapel: {
    id: 'kt5_whitechapel',
    eraNum: 5,
    pillLabel: 'Era 5: Whitechapel (c1870–c1900)',
    shortDates: 'c1870–c1900',
    title: 'Historic Environment: Whitechapel, c1870–c1900 — Crime, Policing & the Inner City',
    subtitle: 'Section A • Lessons 5.1–5.4 • H Division, Rookeries, Peabody Estate, Workhouses & 1888 Investigations',
    image: '/images/crime_punishment/atlas/cp_atlas_era_5_whitechapel_1870_1900.svg',
    accent: '#4338ca',
    badgeBg: '#eef2ff',
    badgeBorder: '#c7d2fe',
    summary:
      'Zoom directly into the one-square-mile East End district patrolled by Metropolitan Police H Division (Leman Street): explore overcrowded rookeries, 4d common lodging houses, workhouse casual wards, the 1881 Peabody Estate, Irish and Eastern European Jewish migration, and the jurisdictional and forensic barriers exposed during the 1888 Whitechapel murders.',
    hotspots: [
      {
        id: 'kt5_leman_street',
        name: 'Leman Street Station (H Division HQ)',
        region: 'Metropolitan Police H Division Headquarters',
        badge: 'Policing Command',
        detail:
          'Command hub for ~575 constables policing ~176,000 residents across Whitechapel and Spitalfields. Beat constables walked timed routes with truncheon, whistle, and bull’s-eye lantern; in 1888 Scotland Yard seconded Detective Inspector Frederick Abberline (CID) here to coordinate 80,000 house-to-house leaflets and 2,000+ lodging-house interviews.',
        examLink: 'Section A Q1 / Q2b: H Division occurrence books, charge sheets, and CID reports.',
      },
      {
        id: 'kt5_flower_dean_rookery',
        name: 'Flower & Dean Street Rookery',
        region: 'Spitalfields / Commercial Street West',
        badge: 'Housing & Overcrowding',
        detail:
          'Dense maze of crumbling courts, interconnecting alleys, and unlit passages with shared overflowing privies and up to 8–10 people per room. Shaded black ("Lowest class: Vicious, semi-criminal") on Charles Booth’s 1889 poverty map, enabling thieves and attackers to vanish before a beat constable arrived.',
        examLink: 'Section A Q1 / Q2a: Links between physical inner-city environment and crime.',
      },
      {
        id: 'kt5_dorset_millers_court',
        name: 'Dorset Street & Miller’s Court',
        region: 'Off Commercial Street ("Worst Street in London")',
        badge: '4d Common Lodging Houses',
        detail:
          'Whitechapel held ~233 registered common lodging houses ("doss-houses") housing ~8,500 transient people nightly at 4d for a single bed, 8d for a double, or 2d to lean over a stretched rope. Three shifts a day meant zero permanent community ties—making witness tracking extraordinarily difficult.',
        examLink: 'Section A Q1 / Q2a: Fluctuating population & Common Lodging Houses Inspector registers.',
      },
      {
        id: 'kt5_mitre_square',
        name: 'Mitre Square (City of London Police Border)',
        region: 'Aldgate — Western Boundary of Whitechapel',
        badge: 'Rival Police Jurisdictions',
        detail:
          'On 30 September 1888, Catherine Eddowes was murdered inside Mitre Square—just yards across the boundary inside the separate City of London Police jurisdiction (led by Major Henry Smith), exposing friction and poor intelligence-sharing between the Met, Scotland Yard CID, and City Police.',
        examLink: 'Section A Q1 / Q2a: Cooperation problems between rival police forces in 1888.',
      },
      {
        id: 'kt5_goulston_street',
        name: 'Goulston Street Doorway Graffito',
        region: 'Whitechapel (Night of 30 Sept 1888)',
        badge: 'Warren vs City Police Clash',
        detail:
          'Forty-five minutes after the Mitre Square murder, PC Alfred Long found a bloodstained piece of Eddowes’s apron beneath a chalked message ("The Juwes are the men that Will not be blamed for nothing"). Met Commissioner Sir Charles Warren ordered it washed off before a photograph could be taken, fearing an antisemitic riot—infuriating City Police detectives.',
        examLink: 'Section A Q2a / Q2b: Ethnic tensions, Warren’s military style, and lost forensic evidence.',
      },
      {
        id: 'kt5_peabody_estate',
        name: 'Royal Mint St & Commercial St Peabody Buildings',
        region: 'Opened 1881 (Royal Mint St) & 1864 (Spitalfields)',
        badge: 'Slum Clearance & Reform',
        detail:
          'Built on cleared rookery land under the 1875 Artisans’ and Labourers’ Dwellings Act by American philanthropist George Peabody’s Trust: 286 ventilated brick flats at Royal Mint Street with laundry rooms. However, rents of 3s–6s per week in advance and strict curfew/vaccination rules priced out casual dockers, pushing displaced poor into nearby slums.',
        examLink: 'Section A Q1 / Q2a: Limitations of Victorian philanthropic housing reform.',
      },
      {
        id: 'kt5_workhouse_infirmary',
        name: 'Whitechapel Workhouse & South Grove Infirmary',
        region: 'South Grove & Baker’s Row',
        badge: 'Workhouses & Casual Wards',
        detail:
          'Run on strict deterrent principles to keep Poor Rates down: permanent inmates wore uniforms and families were split, while "vagrants" in the Casual Ward had to pick oakum (tarred ship rope) or break stones and could not leave before 11 a.m.—too late for morning dock work, so many chose prostitution, theft, or 4d doss-houses instead (contrast Dr Barnardo’s Stepney homes).',
        examLink: 'Section A Q2b Follow-Up: Workhouse admission registers & Poor Law Guardians’ minutes.',
      },
      {
        id: 'kt5_docks_spitalfields',
        name: 'London Docks, Brick Lane & Berner Street',
        region: 'Thames Quays & Spitalfields Sweatshops',
        badge: 'Migration, Poverty & Tensions',
        detail:
          'Irish dock labourers competed in dawn dock "cages" alongside Eastern European Jewish refugees fleeing post-1881 Russian pogroms (working 14–18h in tailoring/bootmaking sweatshops). Language barriers, Fenian/anarchist panics (Berner St International Working Men’s Club), protection rackets (Bessarabian Tigers), and George Lusk’s Whitechapel Vigilance Committee strained H Division.',
        examLink: 'Section A Q2a / Q2b: Census returns (1881/1891), Booth notebooks, Jewish Chronicle & Old Bailey transcripts.',
      },
    ],
    keyTakeaways: [
      '<strong>Q2(a) Utility Golden Rule:</strong> Judge every Whitechapel source on BOTH what its content reveals AND how its provenance (e.g. sensationalist <em>Star</em> / <em>Illustrated Police News</em> vs satirical middle-class <em>Punch</em> vs official H Division report) shapes its usefulness for that specific enquiry.',
      '<strong>Q2(b) 4-Mark Follow-Up Formula:</strong> (1) Quote/pick 1 specific detail in Source A/B → (2) Ask 1 focused historical question → (3) Name 1 exact contemporary archive record (e.g. <em>1891 Whitechapel Census returns</em>, <em>H Division occurrence book at Leman Street</em>, <em>Whitechapel Coroner’s inquest transcript by Wynne Baxter</em>, or <em>Old Bailey session papers</em>) → (4) Explain how it answers your question.',
      '<strong>Why the Ripper Escaped in 1888:</strong> Zero DNA or fingerprint databases (pre-1901), dark rookery courts, transient lodging houses, sensationalist media + 300+ hoax letters ("Dear Boss"), and Met vs City of London boundary friction.',
    ],
    discussionPrompt:
      'Were H Division’s difficulties in 1888 caused mainly by Whitechapel’s physical environment and poverty, or by investigative weaknesses inside Victorian policing?',
  },
};

const atlasState = {
  isOpen: false,
  activeEraId: 'kt1_medieval',
  selectedHotspotId: null,
  scale: 1,
  tx: 0,
  ty: 0,
  isPanning: false,
  startX: 0,
  startY: 0,
};

function injectCpAtlasStyles() {
  if (typeof document === 'undefined' || document.getElementById('cp-britain-atlas-styles')) return;
  const style = document.createElement('style');
  style.id = 'cp-britain-atlas-styles';
  style.textContent = `
    #cp-atlas-modal-overlay {
      position: fixed;
      inset: 0;
      z-index: 99998;
      background: rgba(15, 23, 42, 0.84);
      backdrop-filter: blur(5px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    #cp-atlas-modal-overlay.is-open {
      display: flex;
    }
    .cp-atlas-shell {
      width: min(1420px, 98vw);
      height: min(910px, 94vh);
      background: #ffffff;
      border-radius: 16px;
      border: 1.5px solid #cbd5e1;
      box-shadow: 0 28px 64px rgba(0, 0, 0, 0.45);
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .cp-atlas-topbar {
      background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #312e81 100%);
      color: #f8fafc;
      padding: 12px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      border-bottom: 2px solid #f59e0b;
    }
    .cp-atlas-brand {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .cp-atlas-brand-badge {
      background: rgba(245, 158, 11, 0.18);
      color: #fde68a;
      border: 1px solid rgba(251, 191, 36, 0.55);
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      padding: 3px 9px;
      border-radius: 999px;
      text-transform: uppercase;
    }
    .cp-atlas-era-tabs {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .cp-era-tab {
      background: rgba(255, 255, 255, 0.08);
      color: #cbd5e1;
      border: 1px solid rgba(255, 255, 255, 0.18);
      padding: 6px 11px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .cp-era-tab:hover {
      background: rgba(255, 255, 255, 0.16);
      color: #ffffff;
    }
    .cp-era-tab.is-active {
      background: #f59e0b;
      color: #0f172a;
      border-color: #fde68a;
      font-weight: 800;
      box-shadow: 0 2px 8px rgba(245, 158, 11, 0.4);
    }
    .cp-atlas-actions {
      display: flex;
      align-items: center;
      gap: 7px;
    }
    .cp-ctrl-btn {
      background: rgba(255, 255, 255, 0.11);
      color: #f8fafc;
      border: 1px solid rgba(255, 255, 255, 0.22);
      border-radius: 8px;
      padding: 6px 10px;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      transition: background 0.15s ease;
    }
    .cp-ctrl-btn:hover {
      background: rgba(255, 255, 255, 0.22);
    }
    .cp-ctrl-btn.close-btn {
      background: rgba(220, 38, 38, 0.85);
      border-color: #f87171;
    }
    .cp-ctrl-btn.close-btn:hover {
      background: #dc2626;
    }
    .cp-atlas-body {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr) 390px;
      background: #f1f5f9;
    }
    .cp-map-viewport {
      position: relative;
      overflow: hidden;
      background: #e8eef5;
      cursor: grab;
      display: flex;
      align-items: center;
      justify-content: center;
      user-select: none;
    }
    .cp-map-viewport.is-panning {
      cursor: grabbing;
    }
    .cp-map-stage {
      transform-origin: center center;
      transition: transform 0.08s ease-out;
      max-width: 97%;
      max-height: 97%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .cp-map-stage img {
      max-width: 100%;
      max-height: calc(94vh - 86px);
      width: auto;
      height: auto;
      object-fit: contain;
      border-radius: 8px;
      box-shadow: 0 8px 28px rgba(15, 23, 42, 0.16);
      pointer-events: none;
      background: #f8fafc;
    }
    .cp-zoom-hud {
      position: absolute;
      bottom: 14px;
      left: 14px;
      background: rgba(15, 23, 42, 0.84);
      color: #f8fafc;
      padding: 5px 11px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 600;
      pointer-events: none;
      letter-spacing: 0.02em;
    }
    .cp-atlas-sidebar {
      background: #ffffff;
      border-left: 1.5px solid #cbd5e1;
      padding: 16px 18px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .cp-sidebar-era-pill {
      display: inline-block;
      font-size: 0.7rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 3px 9px;
      border-radius: 999px;
      width: fit-content;
    }
    .cp-sidebar-title {
      margin: 4px 0 2px 0;
      font-family: 'Lora', Georgia, serif;
      font-size: 1.08rem;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.28;
    }
    .cp-sidebar-sub {
      margin: 0;
      font-size: 0.75rem;
      font-weight: 700;
      color: #64748b;
    }
    .cp-sidebar-summary {
      margin: 0;
      font-size: 0.82rem;
      line-height: 1.52;
      color: #334155;
      background: #f8fafc;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid #e2e8f0;
    }
    .cp-hotspot-grid {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .cp-hotspot-card {
      text-align: left;
      width: 100%;
      background: #ffffff;
      border: 1.5px solid #e2e8f0;
      border-radius: 10px;
      padding: 9px 11px;
      cursor: pointer;
      transition: all 0.14s ease;
      font-family: inherit;
    }
    .cp-hotspot-card:hover {
      border-color: #94a3b8;
      background: #f8fafc;
    }
    .cp-hotspot-card.is-selected {
      border-color: #4f46e5;
      background: #eef2ff;
      box-shadow: 0 2px 8px rgba(79, 70, 229, 0.14);
    }
    .cp-hotspot-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .cp-hotspot-name {
      font-size: 0.82rem;
      font-weight: 800;
      color: #0f172a;
    }
    .cp-hotspot-badge {
      font-size: 0.65rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 2px 7px;
      border-radius: 999px;
      background: #f1f5f9;
      color: #334155;
      border: 1px solid #cbd5e1;
      flex-shrink: 0;
    }
    .cp-hotspot-region {
      font-size: 0.72rem;
      font-weight: 600;
      color: #64748b;
      margin-top: 2px;
    }
    .cp-hotspot-detail {
      margin-top: 7px;
      padding-top: 7px;
      border-top: 1px dashed #cbd5e1;
      font-size: 0.78rem;
      line-height: 1.48;
      color: #1e293b;
    }
    .cp-hotspot-exam {
      margin-top: 5px;
      font-size: 0.72rem;
      font-weight: 700;
      color: #3730a3;
    }
    .cp-takeaway-list {
      margin: 0;
      padding: 0;
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .cp-takeaway-item {
      font-size: 0.79rem;
      line-height: 1.46;
      color: #1e293b;
      padding: 8px 11px;
      border-radius: 9px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-left: 3.5px solid #4338ca;
    }
    .cp-discussion-box {
      background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
      border: 1px solid #fcd34d;
      border-radius: 10px;
      padding: 10px 12px;
    }
    .cp-discussion-label {
      font-size: 0.68rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #b45309;
      margin-bottom: 4px;
    }
    .cp-discussion-q {
      margin: 0;
      font-size: 0.81rem;
      font-weight: 700;
      color: #78350f;
      line-height: 1.45;
    }
    @media (max-width: 980px) {
      .cp-atlas-body {
        grid-template-columns: 1fr;
        grid-template-rows: minmax(280px, 48vh) 1fr;
      }
      .cp-atlas-sidebar {
        border-left: none;
        border-top: 1.5px solid #cbd5e1;
      }
      .cp-map-stage img {
        max-height: 44vh;
      }
    }
  `;
  document.head.appendChild(style);
}

function resolveDefaultEraId(lessonIndex) {
  if (typeof lessonIndex === 'number' && CP_LESSON_ERA_MAP[lessonIndex]) {
    return CP_LESSON_ERA_MAP[lessonIndex];
  }
  if (
    typeof window !== 'undefined' &&
    typeof window.currentLessonIndex === 'number' &&
    CP_LESSON_ERA_MAP[window.currentLessonIndex]
  ) {
    return CP_LESSON_ERA_MAP[window.currentLessonIndex];
  }
  return 'kt1_medieval';
}

function applyStageTransform() {
  const stage = document.getElementById('cp-atlas-map-stage');
  const hud = document.getElementById('cp-atlas-zoom-hud');
  if (stage) {
    stage.style.transform = `translate(${atlasState.tx}px, ${atlasState.ty}px) scale(${atlasState.scale})`;
  }
  if (hud) {
    hud.textContent = `${Math.round(atlasState.scale * 100)}% • Drag to pan • Scroll to zoom • Keys 1–5 switch Era`;
  }
}

function renderAtlasContent() {
  const overlay = document.getElementById('cp-atlas-modal-overlay');
  if (!overlay) return;

  const era = CP_ATLAS_ERAS[atlasState.activeEraId] || CP_ATLAS_ERAS.kt1_medieval;
  const imgSrc = getAssetUrl(era.image);
  const hotspots = Array.isArray(era.hotspots) ? era.hotspots : [];
  const activeHotspotId =
    atlasState.selectedHotspotId && hotspots.some((h) => h.id === atlasState.selectedHotspotId)
      ? atlasState.selectedHotspotId
      : hotspots[0]?.id || null;

  const tabsHtml = CP_ERA_ORDER.map((id) => {
    const item = CP_ATLAS_ERAS[id];
    const isActive = id === era.id;
    return `<button type="button" class="cp-era-tab ${isActive ? 'is-active' : ''}" onclick="window.switchCpBritainAtlasEra('${id}')">${item.pillLabel}</button>`;
  }).join('');

  const hotspotsHtml = hotspots
    .map((spot) => {
      const selected = spot.id === activeHotspotId;
      return `
        <button type="button" class="cp-hotspot-card ${selected ? 'is-selected' : ''}" onclick="window.selectCpAtlasHotspot('${spot.id}')">
          <div class="cp-hotspot-head">
            <span class="cp-hotspot-name"><i class="fa-solid fa-location-dot" style="color:${era.accent}; margin-right:5px;"></i>${spot.name}</span>
            <span class="cp-hotspot-badge">${spot.badge}</span>
          </div>
          <div class="cp-hotspot-region">${spot.region}</div>
          ${
            selected
              ? `<div class="cp-hotspot-detail">
                  <div>${spot.detail}</div>
                  <div class="cp-hotspot-exam"><i class="fa-solid fa-graduation-cap" style="margin-right:4px;"></i>${spot.examLink}</div>
                </div>`
              : ''
          }
        </button>
      `;
    })
    .join('');

  const takeawaysHtml = era.keyTakeaways
    .map(
      (item) =>
        `<li class="cp-takeaway-item" style="border-left-color: ${era.accent};">${item}</li>`
    )
    .join('');

  overlay.innerHTML = `
    <div class="cp-atlas-shell" role="dialog" aria-modal="true" aria-label="Britain and Whitechapel Interactive 5-Era Atlas">
      <div class="cp-atlas-topbar">
        <div class="cp-atlas-brand">
          <i class="fa-solid fa-map-location-dot" style="color: #fbbf24; font-size: 1.15rem;"></i>
          <strong style="font-size: 0.92rem; letter-spacing: 0.01em;">Britain &amp; Whitechapel 5-Era Atlas</strong>
          <span class="cp-atlas-brand-badge">Paper 1 • 1HI0/10</span>
        </div>
        <div class="cp-atlas-era-tabs" role="tablist">
          ${tabsHtml}
        </div>
        <div class="cp-atlas-actions">
          <button type="button" class="cp-ctrl-btn" onclick="window.zoomCpBritainAtlas(0.25)" title="Zoom In (+)">
            <i class="fa-solid fa-magnifying-glass-plus"></i>
          </button>
          <button type="button" class="cp-ctrl-btn" onclick="window.zoomCpBritainAtlas(-0.25)" title="Zoom Out (-)">
            <i class="fa-solid fa-magnifying-glass-minus"></i>
          </button>
          <button type="button" class="cp-ctrl-btn" onclick="window.resetCpBritainAtlasZoom()" title="Reset View (0)">
            <i class="fa-solid fa-arrows-rotate"></i> Reset
          </button>
          <button type="button" class="cp-ctrl-btn" onclick="window.launchCpTimelineFromAtlas()" title="Open Living Chronology (c1000–Present)">
            <i class="fa-solid fa-timeline" style="color:#fde68a;"></i> Living Timeline
          </button>
          <button type="button" class="cp-ctrl-btn close-btn" onclick="window.closeCpBritainAtlasModal()" title="Close Atlas (Esc)">
            <i class="fa-solid fa-xmark"></i> Close
          </button>
        </div>
      </div>
      <div class="cp-atlas-body">
        <div class="cp-map-viewport" id="cp-atlas-viewport">
          <div class="cp-map-stage" id="cp-atlas-map-stage">
            <img src="${imgSrc}" alt="${era.title} Historical Map" draggable="false" />
          </div>
          <div class="cp-zoom-hud" id="cp-atlas-zoom-hud">100% • Drag to pan • Scroll to zoom • Keys 1–5 switch Era</div>
        </div>
        <aside class="cp-atlas-sidebar">
          <div>
            <span class="cp-sidebar-era-pill" style="background: ${era.badgeBg}; color: ${era.accent}; border: 1px solid ${era.badgeBorder};">
              ${era.shortDates}
            </span>
            <h3 class="cp-sidebar-title">${era.title}</h3>
            <p class="cp-sidebar-sub">${era.subtitle}</p>
          </div>
          <p class="cp-sidebar-summary">${era.summary}</p>
          <div>
            <div style="font-size: 0.71rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #475569; margin-bottom: 7px;">
              Key Sites &amp; Jurisdictions (Tap to Inspect)
            </div>
            <div class="cp-hotspot-grid">${hotspotsHtml}</div>
          </div>
          <div>
            <div style="font-size: 0.71rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #475569; margin-bottom: 7px;">
              Specification Mechanisms on This Map
            </div>
            <ul class="cp-takeaway-list">${takeawaysHtml}</ul>
          </div>
          <div class="cp-discussion-box">
            <div class="cp-discussion-label"><i class="fa-solid fa-comments"></i> Class Discussion</div>
            <p class="cp-discussion-q">${era.discussionPrompt}</p>
          </div>
        </aside>
      </div>
    </div>
  `;

  bindViewportInteractions();
  applyStageTransform();
}

function bindViewportInteractions() {
  const viewport = document.getElementById('cp-atlas-viewport');
  if (!viewport) return;

  viewport.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.18 : -0.18;
      zoomCpBritainAtlas(delta);
    },
    { passive: false }
  );

  viewport.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    atlasState.isPanning = true;
    atlasState.startX = e.clientX - atlasState.tx;
    atlasState.startY = e.clientY - atlasState.ty;
    viewport.classList.add('is-panning');
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!atlasState.isPanning) return;
    atlasState.tx = e.clientX - atlasState.startX;
    atlasState.ty = e.clientY - atlasState.startY;
    applyStageTransform();
  });

  const endPan = (e) => {
    if (!atlasState.isPanning) return;
    atlasState.isPanning = false;
    viewport.classList.remove('is-panning');
    try {
      viewport.releasePointerCapture(e.pointerId);
    } catch (_) {
      // ignore
    }
  };

  viewport.addEventListener('pointerup', endPan);
  viewport.addEventListener('pointercancel', endPan);
}

export function openCpBritainAtlasModal(options = {}) {
  if (typeof document === 'undefined') return;
  injectCpAtlasStyles();

  let overlay = document.getElementById('cp-atlas-modal-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'cp-atlas-modal-overlay';
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeCpBritainAtlasModal();
    });
    document.body.appendChild(overlay);
  }

  const requestedEra =
    options.eraId && CP_ATLAS_ERAS[options.eraId]
      ? options.eraId
      : resolveDefaultEraId(options.lessonIndex);

  atlasState.activeEraId = requestedEra;
  atlasState.selectedHotspotId = options.hotspotId || null;
  atlasState.scale = 1;
  atlasState.tx = 0;
  atlasState.ty = 0;
  atlasState.isOpen = true;

  renderAtlasContent();
  overlay.classList.add('is-open');
}

export function closeCpBritainAtlasModal() {
  atlasState.isOpen = false;
  const overlay = document.getElementById('cp-atlas-modal-overlay');
  if (overlay) overlay.classList.remove('is-open');
}

export function switchCpBritainAtlasEra(eraId) {
  if (!CP_ATLAS_ERAS[eraId]) return;
  atlasState.activeEraId = eraId;
  atlasState.selectedHotspotId = null;
  atlasState.scale = 1;
  atlasState.tx = 0;
  atlasState.ty = 0;
  renderAtlasContent();
}

export function selectCpAtlasHotspot(hotspotId) {
  atlasState.selectedHotspotId =
    atlasState.selectedHotspotId === hotspotId ? null : hotspotId;
  renderAtlasContent();
}

export function zoomCpBritainAtlas(delta) {
  const next = Math.min(3.5, Math.max(0.75, +(atlasState.scale + delta).toFixed(2)));
  atlasState.scale = next;
  if (next === 1) {
    atlasState.tx = 0;
    atlasState.ty = 0;
  }
  applyStageTransform();
}

export function resetCpBritainAtlasZoom() {
  atlasState.scale = 1;
  atlasState.tx = 0;
  atlasState.ty = 0;
  applyStageTransform();
}

export function launchCpTimelineFromAtlas() {
  closeCpBritainAtlasModal();
  if (typeof window !== 'undefined') {
    if (typeof window.saveUnitReturnOrigin === 'function') {
      window.saveUnitReturnOrigin();
    }
    if (typeof window.switchView === 'function') {
      window.switchView('timeline', 'crime_punishment');
    }
  }
}

export function initCpBritainAtlasHotkeys() {
  if (typeof window === 'undefined' || window.__cpBritainAtlasHotkeysBound) return;
  window.__cpBritainAtlasHotkeysBound = true;

  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    const isTyping =
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      (e.target && e.target.isContentEditable);

    if (atlasState.isOpen) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeCpBritainAtlasModal();
      } else if (!isTyping && (e.key === '+' || e.key === '=')) {
        e.preventDefault();
        zoomCpBritainAtlas(0.25);
      } else if (!isTyping && e.key === '-') {
        e.preventDefault();
        zoomCpBritainAtlas(-0.25);
      } else if (!isTyping && e.key === '0') {
        e.preventDefault();
        resetCpBritainAtlasZoom();
      } else if (!isTyping && ['1', '2', '3', '4', '5'].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        if (CP_ERA_ORDER[idx]) {
          e.preventDefault();
          switchCpBritainAtlasEra(CP_ERA_ORDER[idx]);
        }
      }
      return;
    }

    if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'm' || e.key === 'M') {
      if (window.currentUnitId === 'crime_punishment') {
        e.preventDefault();
        openCpBritainAtlasModal();
      }
    }
  });
}

if (typeof window !== 'undefined') {
  window.openCpBritainAtlasModal = openCpBritainAtlasModal;
  window.closeCpBritainAtlasModal = closeCpBritainAtlasModal;
  window.switchCpBritainAtlasEra = switchCpBritainAtlasEra;
  window.selectCpAtlasHotspot = selectCpAtlasHotspot;
  window.zoomCpBritainAtlas = zoomCpBritainAtlas;
  window.resetCpBritainAtlasZoom = resetCpBritainAtlasZoom;
  window.launchCpTimelineFromAtlas = launchCpTimelineFromAtlas;
}
