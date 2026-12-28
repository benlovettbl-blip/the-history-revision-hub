/**
 * HistoryStep — Schemes of Work Data Manifest
 *
 * Provides structured syllabus matrices and enquiry data for the interactive
 * Department Portal & Disciplinary Operations Command Center.
 *
 * Standards Enforced:
 * 1. 100% Institutional Neutrality & School Anonymity.
 * 2. Authentic Disciplinary History (5-Stage Narrative Enquiry Framework).
 * 3. Real Historical Figures with verified primary records (Zero AI imagery).
 * 4. Clean, universal KEY FIGURE badge.
 * 5. Single Canonical PDF Standard (/pdfs/<unit_id>_textbook.pdf & /pdfs/<unit_id>_pupil_workbook.pdf).
 *
 * GCSE datasets are split into ./data/sow_gcse_edexcel.js and ./data/sow_gcse_other.js
 * so every Vite chunk stays comfortably below 500 kB.
 */

import { SOW_GCSE_EDEXCEL } from './data/sow_gcse_edexcel.js';
import { SOW_GCSE_OTHER } from './data/sow_gcse_other.js';

const SOW_KS123 = {
  "medieval_england": {
    "unitId": "medieval_england",
    "yearGroup": "Key Stage 3",
    "keyStage": "KS3",
    "title": "Medieval England & The Struggle for Power (1066–1381)",
    "subtitle": "Conquest, Feudal Control, Crown vs Church, Demography & Popular Revolt",
    "overarchingEnquiry": "How was royal power constructed, contested, and transformed in medieval England from Hastings to the Peasants’ Revolt?",
    "textbookPdf": "/pdfs/medieval_england_textbook.pdf",
    "workbookPdf": "/pdfs/medieval_england_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "1066 & The Battle of Hastings",
        "enquiryQuestion": "Why did William of Normandy win the Battle of Hastings in 1066?",
        "disciplinaryFocus": "Change & Continuity / Causal Interaction",
        "sources": "Bayeux Tapestry; Anglo-Saxon Chronicle (MS C); William of Poitiers",
        "keyFigure": "Duke William of Normandy",
        "figureRole": "Duke of Normandy & King of England",
        "vocabulary": [
          "Housecarl",
          "Fyrd",
          "Witan",
          "Feigned Retreat",
          "Succession Crisis",
          "Shield Wall"
        ]
      },
      {
        "num": 2,
        "title": "Castles, Terror & Domesday",
        "enquiryQuestion": "How did William the Conqueror establish and maintain control over a hostile Anglo-Saxon population?",
        "disciplinaryFocus": "Dual-Source Utility & Provenance",
        "sources": "Bayeux Tapestry (Hastings motte); Orderic Vitalis; Domesday Book (Portchester)",
        "keyFigure": "Orderic Vitalis",
        "figureRole": "Anglo-Norman Monk & Chronicler",
        "vocabulary": [
          "Motte-and-Bailey",
          "Castellan",
          "Harrying of the North",
          "Domesday Book",
          "Norman Control",
          "Feudal Tenure"
        ]
      },
      {
        "num": 3,
        "title": "Crown vs Church: Henry II & Becket",
        "enquiryQuestion": "Why did the legal dispute between Henry II and Thomas Becket culminate in murder in Canterbury Cathedral?",
        "disciplinaryFocus": "Causation & Transformation",
        "sources": "Clause 3 Constitutions of Clarendon (1164); Edward Grim Eyewitness Account (1170)",
        "keyFigure": "Thomas Becket",
        "figureRole": "Archbishop of Canterbury & Martyr",
        "vocabulary": [
          "Benefit of Clergy",
          "Criminous Clerks",
          "Excommunication",
          "Martyrdom",
          "Papal Supremacy",
          "Penance"
        ]
      },
      {
        "num": 4,
        "title": "Magna Carta (1215): Liberty or Grab?",
        "enquiryQuestion": "Was Magna Carta a revolutionary charter of human rights or a selfish baronial tax treaty?",
        "disciplinaryFocus": "Historical Significance & Anachronism",
        "sources": "Roger of Wendover; Magna Carta Clauses 12, 39, 61; Papal Annulment Bull",
        "keyFigure": "King John (\"Lackland\")",
        "figureRole": "King of England & Angevin Monarch",
        "vocabulary": [
          "Scutage",
          "Baronial Oligarchy",
          "Due Process",
          "Habeas Corpus",
          "Annulment",
          "Constitutional Monarchy"
        ]
      },
      {
        "num": 5,
        "title": "The Black Death (1348) & The Peasants’ Revolt (1381)",
        "enquiryQuestion": "How did demographic plague catastrophe and the 1381 Peasants’ Revolt shatter feudalism in England?",
        "disciplinaryFocus": "Turning Point Analysis & Social Consequence",
        "sources": "Henry Knighton Chronicle (1348); Statute of Labourers (1351); Jean Froissart (John Ball’s Sermon); Anonimalle Chronicle (Smithfield, 1381)",
        "keyFigure": "Wat Tyler & John Ball",
        "figureRole": "Leaders of the 1381 Peasants’ Revolt",
        "vocabulary": [
          "Bubonic Plague",
          "Miasma",
          "Statute of Labourers",
          "Poll Tax",
          "Villein / Serfdom",
          "Peasants’ Revolt"
        ]
      }
    ]
  },
  "water_and_sanitation": {
    "unitId": "water_and_sanitation",
    "yearGroup": "Key Stage 3",
    "keyStage": "KS3",
    "title": "Water & Sanitation Through Time (c. 43–Present)",
    "subtitle": "Public Health, Civil Infrastructure, Urban Growth & Scientific Epidemiology",
    "overarchingEnquiry": "How and why did public health, water supply, and waste disposal fluctuate from Roman Britain to the Modern Sanitary State?",
    "textbookPdf": "/pdfs/water_and_sanitation_textbook.pdf",
    "workbookPdf": "/pdfs/water_and_sanitation_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Roman Engineering & Hygiene",
        "enquiryQuestion": "How much progress did the Romans make in public health and municipal water supply?",
        "disciplinaryFocus": "Historical Utility & Technological Infrastructure",
        "sources": "Housesteads Fort latrines; Seneca's Epistles on public baths; Vitruvius De Architectura",
        "keyFigure": "Frontinus",
        "figureRole": "Roman Water Commissioner & Engineer",
        "vocabulary": [
          "Aqueduct",
          "Cloaca Maxima",
          "Hypocaust",
          "Latrina",
          "Cistern",
          "Miasma"
        ]
      },
      {
        "num": 2,
        "title": "Medieval Hygiene & Monasteries",
        "enquiryQuestion": "Why did public health decline during the Middle Ages, and why were monasteries cleaner than towns?",
        "disciplinaryFocus": "Change & Continuity / Institutional Contrast",
        "sources": "Canterbury Cathedral Waterworks Plan (c. 1165); London Sanitary Ordinance of 1357; Reredorter excavations",
        "keyFigure": "Prior Wibert of Canterbury",
        "figureRole": "Monastic Prior & Hydraulic Architect",
        "vocabulary": [
          "Conduit",
          "Reredorter",
          "Cesspit",
          "Gongfermer",
          "Open Sewer",
          "Fluvial Pollution"
        ]
      },
      {
        "num": 3,
        "title": "Early Modern Towns & Stagnation",
        "enquiryQuestion": "To what extent did towns become filthier during the Early Modern period despite the flush toilet?",
        "disciplinaryFocus": "Evidence & Forensic Evaluation",
        "sources": "Sir John Harington's 1596 Ajax diagram; Samuel Pepys' 1660 Diary; Cowdray Portsmouth Engraving",
        "keyFigure": "Sir John Harington",
        "figureRole": "Tudor Courtier & Inventor of the Valve Water Closet",
        "vocabulary": [
          "Water Closet",
          "Cellar Privy",
          "Night Soil",
          "Plague Order",
          "Scavenger",
          "Overcrowding"
        ]
      },
      {
        "num": 4,
        "title": "Industrial Growth, The Great Stink & Modern Sewers",
        "enquiryQuestion": "How did industrial growth and the 1858 \"Great Stink\" force Britain to build modern intercepting sewers?",
        "disciplinaryFocus": "Causation & Infrastructure Turning Points",
        "sources": "Chadwick's 1842 Sanitary Report; Leech (A Court for King Cholera, 1852); Punch 'The Silent Highwayman' (1858); Bazalgette's Sewer Blueprints",
        "keyFigure": "Sir Edwin Chadwick & Sir Joseph Bazalgette",
        "figureRole": "Public Health Reformer & Chief Engineer of London’s Sewers",
        "vocabulary": [
          "Back-to-Back Housing",
          "Sanitary Report",
          "Laissez-Faire",
          "Great Stink (1858)",
          "Intercepting Sewers",
          "Pumping Stations"
        ]
      },
      {
        "num": 5,
        "title": "Dr John Snow, Germ Theory & The 1875 Public Health Act",
        "enquiryQuestion": "How did Dr John Snow, Germ Theory, and the 1875 Public Health Act conquer water-borne disease?",
        "disciplinaryFocus": "Scientific Epidemiology & Legislative Reform",
        "sources": "Dr John Snow's 1854 Soho Spot Map; Broad Street Pump Records; Louis Pasteur's 1861 Germ Theory; 1875 Public Health Act",
        "keyFigure": "Dr John Snow & Louis Pasteur",
        "figureRole": "Pioneering Epidemiologist & Founder of Germ Theory",
        "vocabulary": [
          "Cholera",
          "Broad Street Pump",
          "Epidemiology",
          "Germ Theory (1861)",
          "Vibrio Cholerae",
          "Public Health Act 1875"
        ]
      },
      {
        "num": 6,
        "title": "Summative Assessment Masterclass: Rapid Progress in Public Health (1800–1900)",
        "enquiryQuestion": "Which factor—scientific discovery, engineering infrastructure, or government reform—drove 19th-century public health progress?",
        "disciplinaryFocus": "Synoptic Causal Evaluation",
        "sources": "Comparative Mortality Tables (1840–1900); Bazalgette Embankment Plans; 1867 Reform Act & 1875 Public Health Act Statutes",
        "keyFigure": "Dr John Snow, Joseph Bazalgette & Benjamin Disraeli",
        "figureRole": "Architects of Britain’s Sanitary Revolution",
        "vocabulary": [
          "Sanitary Revolution",
          "Compulsory Reform",
          "Working-Class Franchise",
          "Clean Mains Water",
          "Mortality Decline",
          "Causal Synthesis"
        ]
      }
    ]
  },
  "monarchy_religion_power": {
    "unitId": "monarchy_religion_power",
    "yearGroup": "Key Stage 3",
    "keyStage": "KS3",
    "title": "Crown, Church & Parliament (1517–1689)",
    "subtitle": "Reformation, Via Media, Spanish Armada, Civil War, Regicide & Constitutional Monarchy",
    "overarchingEnquiry": "Who had the right to rule Britain: King, Church, or Parliament?",
    "textbookPdf": "/pdfs/monarchy_religion_power_textbook.pdf",
    "workbookPdf": "/pdfs/monarchy_religion_power_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "The Reformation & The Break with Rome (1517–1547)",
        "enquiryQuestion": "Why did Henry VIII break with Rome, and how was Royal Supremacy established?",
        "disciplinaryFocus": "Causation & Motivation",
        "sources": "Cranach (Martin Luther, 1529); Holbein (Family of Henry VIII, 1545); Act of Supremacy (1534); Fountains Abbey Ruins",
        "keyFigure": "King Henry VIII",
        "figureRole": "King of England & Supreme Head of the Church",
        "vocabulary": [
          "Reformation",
          "Indulgence",
          "Purgatory",
          "Heresy",
          "Dynastic",
          "Royal Supremacy"
        ]
      },
      {
        "num": 2,
        "title": "Elizabeth I & The Middle Way (1558–1588)",
        "enquiryQuestion": "How did Elizabeth I navigate religious divisions through the 1559 Via Media?",
        "disciplinaryFocus": "Historical Significance & Compromise",
        "sources": "Act of Uniformity (1559); Armada Portrait (1588); Papal Bull Regnans in Excelsis (1570)",
        "keyFigure": "Queen Elizabeth I",
        "figureRole": "Queen of England & Supreme Governor of the Church",
        "vocabulary": [
          "Via Media",
          "Supreme Governor",
          "Act of Uniformity",
          "Recusancy",
          "Excommunication",
          "Puritanism"
        ]
      },
      {
        "num": 3,
        "title": "The Spanish Armada & Naval Warfare (1588)",
        "enquiryQuestion": "Why was Philip II’s Armada defeated, and how did naval strategy transform warfare?",
        "disciplinaryFocus": "Causation & Strategic Evaluation",
        "sources": "Medina Sidonia Dispatch (1588); Tilbury Speech of Elizabeth I; Pine Tapestries; Armada Commemorative Medal",
        "keyFigure": "Sir Francis Drake",
        "figureRole": "Vice Admiral of the English Fleet & Privateer",
        "vocabulary": [
          "Galleon",
          "Fireships",
          "Broadside",
          "Culverin",
          "Gravelines",
          "Naval Logistics"
        ]
      },
      {
        "num": 4,
        "title": "The Civil War, Regicide & The Bill of Rights (1642–1689)",
        "enquiryQuestion": "Why did the collision over Divine Right lead to the trial and execution of Charles I?",
        "disciplinaryFocus": "Causation & Constitutional Transformation",
        "sources": "Charles I Death Warrant (1649); Putney Debates Record (1647); 1689 Bill of Rights Statute",
        "keyFigure": "Oliver Cromwell & Edward Sexby",
        "figureRole": "Lord Protector & New Model Army Agitator",
        "vocabulary": [
          "Divine Right of Kings",
          "Ship Money",
          "New Model Army",
          "Regicide",
          "Levellers",
          "Bill of Rights 1689"
        ]
      },
      {
        "num": 5,
        "title": "Crown, Church, or Parliament? (1517–1689)",
        "enquiryQuestion": "Which turning point decisively transformed the English state between 1517 and 1689?",
        "disciplinaryFocus": "Synoptic Evaluation & Historical Verdict",
        "sources": "Great Seal of the Commonwealth (1651); 1688 Glorious Revolution Declaration; 1689 Coronation Oath",
        "keyFigure": "King William III & Queen Mary II",
        "figureRole": "Constitutional Co-Monarchs of England",
        "vocabulary": [
          "Parliamentary Sovereignty",
          "Constitutional Monarchy",
          "Absolutism",
          "Statute Law",
          "Glorious Revolution",
          "Habeas Corpus"
        ]
      }
    ]
  },
  "first_british_empire": {
    "unitId": "first_british_empire",
    "yearGroup": "Key Stage 3",
    "keyStage": "KS3",
    "title": "The First British Empire: Slavery, Resistance & Abolition (1600–1838)",
    "subtitle": "Chartered Monopolies, Mughal Bengal, The Transatlantic Slave Trade, Maroon Resistance & The American Revolution",
    "overarchingEnquiry": "How did trade, slavery, and rebellion shape the First British Empire?",
    "textbookPdf": "/pdfs/first_british_empire_textbook.pdf",
    "workbookPdf": "/pdfs/first_british_empire_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "The East India Company & Mughal Bengal (1600–1757)",
        "enquiryQuestion": "How did a private chartered trading company seize sovereign military control of Bengal?",
        "disciplinaryFocus": "Causation & Commercial Motivation",
        "sources": "Royal Charter of 1600; Robert Clive and Mir Jafar after Plassey (1760); 1765 Treaty of Allahabad (Diwani Grant)",
        "keyFigure": "Robert Clive",
        "figureRole": "Major-General & Governor of Bengal (East India Company)",
        "vocabulary": [
          "Chartered Monopoly",
          "Factory Fort",
          "Sepoy",
          "Nawab of Bengal",
          "Battle of Plassey",
          "Diwani"
        ]
      },
      {
        "num": 2,
        "title": "The Transatlantic Slave Trade, Middle Passage & The Zong Trial (1619–1783)",
        "enquiryQuestion": "What were the economic mechanics and human horrors of the Triangular Trade?",
        "disciplinaryFocus": "Source Utility & Forensic Evidence",
        "sources": "Alexander Falconbridge Account (1788); Royal African Company Guinea (1686); Surf-Canoes off Elmina (1747, after Jean Barbot); Charleston Slave Auction Broadside (1769); Lord Mansfield Zong Ruling (1783)",
        "keyFigure": "Alexander Falconbridge",
        "figureRole": "Slave Ship Surgeon & Eyewitness Abolitionist",
        "vocabulary": [
          "Transatlantic Trade",
          "Middle Passage",
          "Chattel Slavery",
          "Barracoon",
          "Asiento",
          "Triangular Trade"
        ]
      },
      {
        "num": 3,
        "title": "Plantation Reality, Queen Nanny & Maroon Resistance (1655–1740)",
        "enquiryQuestion": "How did enslaved Africans actively resist colonial bondage in the Caribbean?",
        "disciplinaryFocus": "Historical Interpretations & Agency",
        "sources": "1739 British-Maroon Peace Treaty; Olaudah Equiano Autobiography (1789); Jamaican Plantation Slave Codes",
        "keyFigure": "Queen Nanny of the Maroons",
        "figureRole": "Leader of the Jamaican Windward Maroons & Guerrilla Strategist",
        "vocabulary": [
          "Maroon Communities",
          "Plantation Economy",
          "Gang System",
          "Guerrilla Warfare",
          "Abeng",
          "Resistance"
        ]
      },
      {
        "num": 4,
        "title": "The Thirteen Colonies & The Boston Tea Party (1763–1773)",
        "enquiryQuestion": "Why did imperial taxation drive American colonists from loyal British subjects to open rebellion?",
        "disciplinaryFocus": "Causal Sequencing & Narrative Account",
        "sources": "Royal Proclamation of 1763; Stamp Act 1765 Text; Paul Revere Boston Massacre Engraving (1770); 1773 Boston Tea Party Records",
        "keyFigure": "Samuel Adams",
        "figureRole": "Patriot Leader & Organiser of the Sons of Liberty",
        "vocabulary": [
          "Stamp Act",
          "Sons of Liberty",
          "Boycott",
          "No Taxation Without Representation",
          "Customs Duty",
          "Coercive Acts"
        ]
      },
      {
        "num": 5,
        "title": "The American Revolution & The Black Loyalists (1775–1783)",
        "enquiryQuestion": "How did the ideals of the 1776 Revolution contrast with the reality of slavery and imperial defeat?",
        "disciplinaryFocus": "Evaluative Synthesis & Historical Verdict",
        "sources": "Declaration of Independence (1776); Lord Dunmore’s Proclamation (1775); The Book of Negroes (1783); 1783 Treaty of Paris",
        "keyFigure": "Boston King",
        "figureRole": "Enslaved Carpenter, Black Loyalist & Nova Scotia Pioneer",
        "vocabulary": [
          "Declaration of Independence",
          "Black Loyalists",
          "Lord Dunmore’s Proclamation",
          "Sovereignty",
          "Treaty of Paris 1783",
          "Imperial Fracture"
        ]
      },
      {
        "num": 6,
        "title": "The Haitian Revolution & The 1807 Abolition Act (1787–1807)",
        "enquiryQuestion": "Was the 1807 Abolition Act won in Westminster, British homes, or revolutionary Haiti?",
        "disciplinarySkill": "Multi-Causal Weighing & Historical Agency",
        "keyKnowledge": [
          "1787 Abolition Committee, Thomas Clarkson’s 35,000-mile dockside chest & 8,000 Brookes posters",
          "Olaudah Equiano’s 1789 memoir, Sons of Africa, 300,000-household Sugar Boycott & 519 petitions",
          "Toussaint Louverture, Britain’s 40,000 casualties in Saint-Domingue & Haiti’s 1804 independence",
          "James Stephen’s 1806 bill, Wilberforce & the March 1807 Slave Trade Ban (700,000 still enslaved)"
        ],
        "assessmentTask": "Workbook Enquiry Task: 3-Arena Interaction Map (1807 Abolition) & Causal Analysis"
      },
      {
        "num": 7,
        "title": "From 1807 to Emancipation: Resistance, 1833 & The £20m Price Tag (1807–1838)",
        "enquiryQuestion": "Was emancipation in 1833–1838 granted by Parliament, or forced from below at a £20m price?",
        "disciplinarySkill": "Change, Continuity & Synoptic Judgement",
        "keyKnowledge": [
          "West Africa Squadron patrols (HMS Black Joke) & the 10,000-strong 1823 Demerara uprising",
          "Deacon Samuel Sharpe’s 1831–32 Jamaican Baptist War (60,000 strikers across 200 estates)",
          "Elizabeth Heyrick’s women’s societies (1.3m petition signatures) & the 1832 Great Reform Act",
          "£20m compensation to 46,000 slaveholders, unpaid Apprenticeship, James Williams (1837) & 1 August 1838"
        ],
        "assessmentTask": "Workbook Capstone Task: Myth vs Evidence Refutation Grid, Agency Sort & Final Unit Verdict"
      }
    ]
  },
  "industrialisation_and_empire": {
    "unitId": "industrialisation_and_empire",
    "yearGroup": "Key Stage 3",
    "keyStage": "KS3",
    "title": "The Industrial Revolution (1750–1872)",
    "subtitle": "Steam Power, Funtley Ironworks, The Factory System, Urban Sanitation, Chartism & The Expansion of Democracy",
    "overarchingEnquiry": "How did steam, factories, and the fight for democracy transform Britain?",
    "textbookPdf": "/pdfs/industrialisation_and_empire_textbook.pdf",
    "workbookPdf": "/pdfs/industrialisation_and_empire_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "What powered the Industrial Revolution, and how did a Fareham ironmaster change the world?",
        "enquiryQuestion": "How did Henry Cort’s puddling process at Funtley eliminate foreign import dependency and power industrial Britain?",
        "disciplinaryFocus": "Technological Causation & Strategic Innovation",
        "sources": "De Loutherbourg (Coalbrookdale by Night, 1801); 1873 Reverberatory Furnace Cutaway & Henry Cort’s 1783–84 Funtley Patents; 1787 Portsmouth Dockyard Naval Trial Records",
        "keyFigure": "Henry Cort",
        "figureRole": "Fareham Ironmaster & Metallurgical Pioneer",
        "vocabulary": [
          "Puddling Process",
          "Reverberatory Furnace",
          "Grooved Rollers",
          "Wrought Iron",
          "Portsmouth Royal Dockyard",
          "Funtley Ironworks"
        ]
      },
      {
        "num": 2,
        "title": "Was industrial work progress or punishment?",
        "enquiryQuestion": "Why did early Victorian mill masters defend fourteen-hour child labour, and how was state regulation finally won?",
        "disciplinaryFocus": "Source Utility & Forensic Evidence",
        "sources": "Allom (Powerloom Weaving Shed, 1835); 1832 Sadler Committee (Testimony of Matthew Crabtree); 1833 Factory Act Text",
        "keyFigure": "Matthew Crabtree",
        "figureRole": "Former Child Labourer, Blanket Mill Apprentice & Parliamentary Witness",
        "vocabulary": [
          "Factory System",
          "Laissez-Faire",
          "Scavenger",
          "Piecer",
          "Overlooker",
          "Ten Hours Act"
        ]
      },
      {
        "num": 3,
        "title": "Did industrialisation make British towns unlivable?",
        "enquiryQuestion": "Why did it take repeated cholera epidemics and the 1858 Great Stink for Parliament to build civil sanitation?",
        "disciplinaryFocus": "Causation & Consequence / Public Health Policy",
        "sources": "Doré (Over London by Rail, 1872); John Leech (A Court for King Cholera, 1852); Dr John Snow Broad Street Pump Map (1854); Punch (The Silent Highwayman, 1858)",
        "keyFigure": "Sir Edwin Chadwick & Joseph Bazalgette",
        "figureRole": "Public Health Reformer & Chief London Sewer Engineer",
        "vocabulary": [
          "Miasma Theory",
          "Back-to-Back Housing",
          "Cesspool",
          "Great Stink of 1858",
          "Intercepting Sewers",
          "Public Health Act 1875"
        ]
      },
      {
        "num": 4,
        "title": "How did ordinary people fight for a voice?",
        "enquiryQuestion": "Why did working-class Britons demand the People’s Charter, and why did elites resist it in the 1840s?",
        "disciplinaryFocus": "Historical Significance & Popular Resistance",
        "sources": "Cruikshank (Peterloo Massacre, 1819); Captain Swing Hampshire Threat Letters (1830); Kennington Common Chartist Rally Photograph (1848)",
        "keyFigure": "William Lovett & Feargus O’Connor",
        "figureRole": "Chartist Leaders (Moral Force vs Physical Force)",
        "vocabulary": [
          "Peterloo Massacre",
          "Chartism",
          "People’s Charter",
          "Moral Force",
          "Physical Force",
          "Universal Male Suffrage"
        ]
      },
      {
        "num": 5,
        "title": "How did the road to democracy expand?",
        "enquiryQuestion": "How did Britain transition from corrupt rotten boroughs to a secret ballot and an organised labour movement?",
        "disciplinaryFocus": "Change & Continuity / Political Transformation",
        "sources": "1832 Rotten Boroughs Map (Old Sarum); Cruikshank (The Reform Tree, 1832); 1872 Secret Ballot Act Ballot Box; 1888 Bryant & May Matchgirls Strike Records",
        "keyFigure": "Charles Grey, 2nd Earl Grey & Annie Besant",
        "figureRole": "Whig Prime Minister & Matchgirls’ Strike Organiser",
        "vocabulary": [
          "Rotten Borough",
          "Great Reform Act 1832",
          "Secret Ballot Act 1872",
          "Franchise",
          "Trade Unionism",
          "Matchgirls’ Strike 1888"
        ]
      }
    ]
  },
  "age_of_revolutions": {
    "unitId": "age_of_revolutions",
    "yearGroup": "Key Stage 3",
    "keyStage": "KS3",
    "title": "Age of Revolutions & Votes for Women (1789–1928)",
    "subtitle": "French Revolution, 1794 Abolition, Napoleon, 1830–1848 Barricades & Suffrage Campaigns",
    "overarchingEnquiry": "How did people win rights across barricades, abolition decrees, petitions, and ballots from 1789 to 1928?",
    "textbookPdf": "/pdfs/age_of_revolutions_textbook.pdf",
    "workbookPdf": "/pdfs/age_of_revolutions_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "The Fall of the Old Regime (1789)",
        "enquiryQuestion": "Why did France explode into revolution in 1789?",
        "disciplinaryFocus": "Chronological Causal Web & Primary Etching Tour",
        "sources": "Awakening of the Third Estate (1789); Estates Cahier (1789); Sieyès (Jan 1789); Declaration of Rights of Man; Arthur Young & Market Women",
        "keyFigure": "Louis XVI & Paris Market Women",
        "figureRole": "Monarch & Working-Class Crowd Actors",
        "vocabulary": [
          "Ancien Régime",
          "Estates-General",
          "Third Estate",
          "Bastille",
          "Sans-culottes",
          "National Assembly"
        ]
      },
      {
        "num": 2,
        "title": "Liberty, Equality — or Terror? (1791–1794)",
        "enquiryQuestion": "Why did the French Revolution turn radical and violent?",
        "disciplinaryFocus": "Centrepiece Art Halo (David’s Marat) & Contrasting Voices",
        "sources": "Olympe de Gouges (1791); Law of Suspects (1793); Robespierre Speech (Feb 1794); Toussaint Louverture & Abolition Decree (4 Feb 1794); Corday Letter",
        "keyFigure": "Olympe de Gouges, Maximilien Robespierre & Toussaint Louverture",
        "figureRole": "Feminist Playwright, Committee Leader & Haitian General",
        "vocabulary": [
          "Jacobin",
          "Sans-culottes",
          "Guillotine",
          "Reign of Terror",
          "Committee of Public Safety",
          "Abolition Decree"
        ]
      },
      {
        "num": 3,
        "title": "Napoleon Bonaparte (1799–1815)",
        "enquiryQuestion": "Was Napoleon the heir to the French Revolution or a new European tyrant?",
        "disciplinaryFocus": "1812 GIS Map + Paradox Matrix + Goya Witness Tour",
        "sources": "Code Civil (1804); 1802 Slavery Law & Louverture Warning; Goya Third of May (1808); Sgt Bourgogne (1812); Turner Trafalgar & Waterloo",
        "keyFigure": "Napoleon Bonaparte & Francisco de Goya",
        "figureRole": "Emperor of the French & Spanish Eyewitness Painter",
        "vocabulary": [
          "Coup d’État",
          "Code Civil",
          "Emperor",
          "Guerrilla War",
          "Continental System",
          "Waterloo"
        ]
      },
      {
        "num": 4,
        "title": "Revolution Abroad, Reform at Home? (1792–1848)",
        "enquiryQuestion": "Why did revolutions shake Europe (1830 & 1848) while Britain chose gradual reform?",
        "disciplinaryFocus": "Centrepiece Art Halo (Delacroix) & British Women’s Petitions",
        "sources": "Mary Wollstonecraft (1792); Bamford Peterloo Memoir (1819); Newcastle Female Political Union (1839); Kennington Daguerreotype (1848); Vienna Leaflet",
        "keyFigure": "Mary Wollstonecraft & Female Chartists",
        "figureRole": "Rights Pioneer & Northern Women’s Unions",
        "vocabulary": [
          "July Revolution",
          "Peterloo",
          "Great Reform Act",
          "Chartism",
          "Barricade",
          "Springtime of Peoples"
        ]
      },
      {
        "num": 5,
        "title": "From Petitions to “Deeds, Not Words” (1866–1910)",
        "enquiryQuestion": "Why did the Votes for Women movement split into Suffragists and Suffragettes?",
        "disciplinaryFocus": "Dual-Track Living Graph & Women’s Sunday Programme",
        "sources": "Lydia Becker (1868); Women’s Sunday Programme (1908); Millicent Fawcett (1909); Annie Kenney Memoir (1905); Sophia Duleep Singh Tax Record",
        "keyFigure": "Millicent Fawcett, Emmeline Pankhurst, Annie Kenney & Sophia Duleep Singh",
        "figureRole": "NUWSS Leader, WSPU Founder, Mill Worker & Tax Resister",
        "vocabulary": [
          "Suffrage",
          "Suffragist",
          "Suffragette",
          "NUWSS",
          "WSPU",
          "Black Friday"
        ]
      },
      {
        "num": 6,
        "title": "Militancy, Martyrdom & Backlash (1909–1914)",
        "enquiryQuestion": "Did Suffragette militancy help or harm the fight for the vote?",
        "disciplinaryFocus": "Cat & Mouse Poster Halo & 1913 Derby Forensic Clues",
        "sources": "Constance Lytton (“Jane Warton”); Epsom Pathé Film (1913); Punch Jiu-Jitsu (1910); Anti-Suffrage Poster; Cat & Mouse Debate (1913)",
        "keyFigure": "Emily Wilding Davison & Edith Garrud",
        "figureRole": "Martyr at Epsom Derby & Bodyguard Jiu-Jitsu Instructor",
        "vocabulary": [
          "Census Boycott",
          "Hunger Strike",
          "Force-Feeding",
          "Cat and Mouse Act",
          "Jiu-jitsu",
          "Backlash"
        ]
      },
      {
        "num": 7,
        "title": "War, 1918 & the Ten-Year Wait (1914–1928)",
        "enquiryQuestion": "Why did women win partial votes in 1918 before gaining equal votes in 1928?",
        "disciplinaryFocus": "Three-Arena Synthesis & 1918 vs 1928 Statute Audit",
        "sources": "Caroline Webb Woolwich Testimony (1917); Fawcett (1917); Sylvia Pankhurst East End; Hansard Walter Long (1918); Equal Franchise Editorial (1928)",
        "keyFigure": "Sylvia Pankhurst & Lady Nancy Astor",
        "figureRole": "East London Campaigner & First Seated Woman MP",
        "vocabulary": [
          "Canary Girls",
          "Representation of the People Act (1918)",
          "Sylvia Pankhurst",
          "Equal Franchise Act (1928)",
          "Nancy Astor",
          "Revisionist View"
        ]
      }
    ]
  },
  "second_british_empire": {
    "unitId": "second_british_empire",
    "yearGroup": "Key Stage 3",
    "keyStage": "KS3",
    "title": "The Second British Empire & Decolonisation (1783–1965)",
    "subtitle": "Naval Supremacy, Portsmouth Royal Dockyard, De-industrialisation of India, The 1857 Rebellion, The Scramble for Africa, Drain of Wealth & Post-1945 Decolonisation",
    "overarchingEnquiry": "How did naval supremacy, corporate extraction, colonial conquest, and anti-colonial resistance shape the Second British Empire?",
    "textbookPdf": "/pdfs/second_british_empire_textbook.pdf",
    "workbookPdf": "/pdfs/second_british_empire_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Engines of Empire: Mercantilism, Naval Supremacy & Portsmouth Dockyard",
        "enquiryQuestion": "How did mercantilism, Portsmouth Royal Dockyard, and ironclad warships sustain Britain’s global maritime empire?",
        "disciplinaryFocus": "Causation & Strategic Infrastructure",
        "sources": "Walter Crane (Imperial Federation Map, 1886); HMS Warrior at Portsmouth (1860); Navigation Act (1660); Collingwood Trafalgar Dispatch (1805); 1889 Naval Defence Act",
        "keyFigure": "Admiral Lord Nelson & Sir Marc Isambard Brunel",
        "figureRole": "Victor of Trafalgar & Chief Engineer of Portsmouth Block Mills",
        "vocabulary": [
          "Mercantilism",
          "Navigation Acts",
          "Cape Trafalgar",
          "Portsmouth Royal Dockyard",
          "HMS Warrior",
          "Two-Power Standard"
        ]
      },
      {
        "num": 2,
        "title": "The De-industrialisation of India: The Company & Handloom Crisis",
        "enquiryQuestion": "Why did Mughal India collapse from 25% of world textile output to under 2% under East India Company rule?",
        "disciplinaryFocus": "Economic Causation & Consequence",
        "sources": "Benjamin West (Grant of the Diwani, 1765); British Calico Act (1721); Samuel Crompton Spinning Mule; 1840 Select Committee on Bengal Weavers; Bentinck’s Minute (1834)",
        "keyFigure": "Lord William Bentinck & Bengali Handloom Weavers",
        "figureRole": "Governor-General of India & Dhaka Muslin Artisans",
        "vocabulary": [
          "Calico Acts",
          "Treaty of Allahabad",
          "Diwani",
          "Lancashire",
          "De-industrialisation",
          "Handloom Weavers"
        ]
      },
      {
        "num": 3,
        "title": "The 1857 Indian Rebellion: Sepoy Grievance, Rani Lakshmibai & The Raj",
        "enquiryQuestion": "Was the 1857 uprising in India a localised military mutiny over rifle cartridges or a war of national liberation?",
        "disciplinaryFocus": "Historiographical Debate & Multi-Perspective Causation",
        "sources": "Barrackpore Sepoy Deposition (March 1857); Portrait of Rani Lakshmibai; Azamgarh Rebel Proclamation (August 1857); Queen Victoria’s Crown Proclamation (November 1858)",
        "keyFigure": "Rani Lakshmibai of Jhansi",
        "figureRole": "Queen of Jhansi & Leader of 1857–58 Cavalry Resistance",
        "vocabulary": [
          "Doctrine of Lapse",
          "Awadh",
          "Enfield rifle",
          "Sepoys",
          "Rani Lakshmibai",
          "British Raj"
        ]
      },
      {
        "num": 4,
        "title": "The Scramble for Africa & Imperial Ideology: Maxim Guns & Plunder",
        "enquiryQuestion": "Why did European powers partition Africa after 1884, and was it a civilising mission or armed resource theft?",
        "disciplinaryFocus": "Historical Evidence & Ideological Scrutiny",
        "sources": "Adalbert von Rößler (Berlin Conference, 1884); The Maxim Machine Gun (1884); Rudyard Kipling (The White Man’s Burden, 1899); E. D. Morel; King Lobengula’s Protest (1888)",
        "keyFigure": "King Lobengula & E. D. Morel",
        "figureRole": "King of Matabeleland & Anti-Imperial Humanitarian Campaigner",
        "vocabulary": [
          "Scramble for Africa",
          "Berlin Conference (1884–85)",
          "Effective Occupation",
          "Maxim Gun",
          "Paternalism",
          "Chartered Company"
        ]
      },
      {
        "num": 5,
        "title": "Workshop of the World or Age of Extraction (1851–1914)",
        "enquiryQuestion": "How and why do historians disagree fiercely over the legacy of the British Empire?",
        "disciplinaryFocus": "Synoptic Evaluation & Historiographical Debate",
        "sources": "British Real Wage Data (1815–1880); Friedrich Engels (1845); Punch (Capital and Labour, 1843); Dadabhai Naoroji (Poverty and Un-British Rule in India, 1901); Lord Curzon (1901); 1911 Delhi Durbar & Swadeshi Protests (1905–1914)",
        "keyFigure": "Dadabhai Naoroji",
        "figureRole": "First Indian MP in Westminster & Author of the Drain of Wealth Theory",
        "vocabulary": [
          "Historical Interpretations",
          "Optimist School",
          "Pessimist School",
          "Drain Theory",
          "Swadeshi",
          "Delhi Durbar"
        ]
      },
      {
        "num": 6,
        "title": "Decolonisation: India 1947 & Africa’s ‘Wind of Change’ (1930–1965)",
        "enquiryQuestion": "Why did the British Empire collapse so rapidly across Asia and Africa after 1945?",
        "disciplinaryFocus": "Causation, Agency & Turning Points",
        "sources": "Jawaharlal Nehru (Tryst with Destiny, 1947); RAF Port Said Photo (Nov 1956); Kwame Nkrumah (Accra Speech, 1957); Jomo Kenyatta (Kenya Emergency); Harold Macmillan (Wind of Change, 1960)",
        "keyFigure": "Mahatma Gandhi, Kwame Nkrumah & Jomo Kenyatta",
        "figureRole": "Leaders of Indian, Ghanaian & Kenyan Independence Movements",
        "vocabulary": [
          "Decolonisation",
          "Partition",
          "Non-Violent Protest",
          "Suez Crisis",
          "Wind of Change",
          "Commonwealth"
        ]
      }
    ]
  },
  "australia": {
    "unitId": "australia",
    "yearGroup": "Key Stage 3",
    "keyStage": "KS3",
    "title": "Invasion & Survival in Australia (1770–1901)",
    "subtitle": "65,000 Years of Custodianship, Captain Cook, The First Fleet, Frontier Wars, Convict Transportation, Eureka Stockade & Federation",
    "overarchingEnquiry": "Invasion, Settlement, or Survival? How did British colonisation transform Australia?",
    "textbookPdf": "/pdfs/australia_textbook.pdf",
    "workbookPdf": "/pdfs/australia_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Claiming Australia: Captain Cook, Tupaia & The Myth of Terra Nullius (1768–1770)",
        "enquiryQuestion": "What is the significance of Captain Cook’s voyage on the Endeavour in 1768 for the story of colonisation?",
        "disciplinaryFocus": "Causation & Motive",
        "sources": "Cook Endeavour Secret Instructions; Tupaia Polynesian Chart; Botany Bay Landing Sketches (1770)",
        "keyFigure": "Tupaia",
        "figureRole": "Polynesian High Priest, Master Navigator & Diplomatic Intermediary",
        "vocabulary": [
          "Terra Nullius",
          "Custodianship",
          "Songlines",
          "Navigation",
          "Admiralty Instructions",
          "Dispossession"
        ]
      },
      {
        "num": 2,
        "title": "The First Fleet & The Convict Penal Colony (1783–1792)",
        "enquiryQuestion": "Whose story do we tell about the founding of the first British penal colony in Australia?",
        "disciplinaryFocus": "Source Utility & Diversity of Perspective",
        "sources": "First Fleet Transportation Log (1787); Watkin Tench Narrative of the Expedition to Botany Bay (1789); Port Jackson Convict Rations Manifest",
        "keyFigure": "Captain Arthur Phillip",
        "figureRole": "First Governor of New South Wales & Founder of Sydney",
        "vocabulary": [
          "Transportation",
          "Bloody Code",
          "Prison Hulk",
          "Emancipist",
          "Rations",
          "Penal Colony"
        ]
      },
      {
        "num": 3,
        "title": "Frontier Warfare: Smallpox, Bennelong & Pemulwuy’s Resistance (1788–1802)",
        "enquiryQuestion": "Was the colonisation of Australia a story of ‘amity and kindness’ or violent frontier resistance?",
        "disciplinaryFocus": "Causation & Turning Points",
        "sources": "Sydney Gazette Reports on Pemulwuy; Bennelong Letter to Mr Phillips (1796); Smallpox Epidemic Mortality Records (1789)",
        "keyFigure": "Pemulwuy & Bennelong",
        "figureRole": "Bidjigal Guerrilla Leader & Eora Diplomatic Intermediary",
        "vocabulary": [
          "Pemulwuy",
          "Bennelong",
          "Smallpox Epidemic",
          "Frontier Warfare",
          "Guerrilla Ambush",
          "Sovereignty"
        ]
      },
      {
        "num": 4,
        "title": "The Frontier Wars, Pastoral Expansion & The Black War (1803–1840)",
        "enquiryQuestion": "How did pastoral expansion and frontier conflict transform colonial Australia?",
        "disciplinaryFocus": "Historical Interpretations & State Violence",
        "sources": "Governor Arthur Martial Law Proclamation (1828); \"Black Line\" Military Operations Map (1830); Myall Creek Massacre Trial Records (1838)",
        "keyFigure": "Truganini",
        "figureRole": "Nuenonne Woman & Prominent Tasmanian Aboriginal Survivor",
        "vocabulary": [
          "Black War",
          "Martial Law",
          "Squatter",
          "Pastoralism",
          "Myall Creek Massacre",
          "Dispossession"
        ]
      },
      {
        "num": 5,
        "title": "The Gold Rush, Eureka Stockade & The Legacy of Colonisation (1851–Present)",
        "enquiryQuestion": "How did the 1851 Gold Rush and the Eureka Stockade transform Australian society and democracy?",
        "disciplinaryFocus": "Historical Significance & Democratic Transformation",
        "sources": "Eureka Southern Cross Flag (1854); Peter Lalor Eureka Oath Testimony; 1901 Immigration Restriction Act (White Australia Policy)",
        "keyFigure": "Peter Lalor",
        "figureRole": "Commander of the Eureka Stockade Rebel Miners",
        "vocabulary": [
          "Gold Rush",
          "Eureka Stockade",
          "Southern Cross",
          "Diggers’ License",
          "White Australia Policy",
          "Federation 1901"
        ]
      }
    ]
  },
  "great_war": {
    "unitId": "great_war",
    "yearGroup": "Key Stage 3",
    "keyStage": "KS3",
    "title": "Causes of the Great War (1871–1914)",
    "subtitle": "German Unification, Imperial Rivalry, Naval Arms Race, Alliance Systems & The July Crisis",
    "overarchingEnquiry": "Why did a localised assassination in Sarajevo plunge Europe into the industrialised slaughter of the Great War?",
    "textbookPdf": "/pdfs/great_war_textbook.pdf",
    "workbookPdf": "/pdfs/great_war_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "German Unification & The European Balance of Power (1871–1890)",
        "enquiryQuestion": "How did the unification of Germany in 1871 fundamentally disrupt the European balance of power?",
        "disciplinaryFocus": "Change & Continuity / Geopolitical Balance",
        "sources": "Bismarck \"Blood and Iron\" address (1862); Treaty of Frankfurt terms (1871); Bettannier (La Tache Noire, 1887)",
        "keyFigure": "Otto von Bismarck",
        "figureRole": "Chancellor of the German Empire",
        "vocabulary": [
          "Unification",
          "Balance of Power",
          "Alsace-Lorraine",
          "Realpolitik",
          "Revanche",
          "Militarism"
        ]
      },
      {
        "num": 2,
        "title": "Imperial Rivalry & The Moroccan Crises (1884–1911)",
        "enquiryQuestion": "How did colonial competition in Africa bring European great powers to the brink of war?",
        "disciplinaryFocus": "Causation & Consequence / Colonial Clashes",
        "sources": "Punch (The Colossus of Rhodes, 1892); Kaiser Wilhelm II Tangier Proclamation (1905); Mansion House Speech (1911)",
        "keyFigure": "Kaiser Wilhelm II",
        "figureRole": "German Emperor & King of Prussia",
        "vocabulary": [
          "Weltpolitik",
          "Scramble for Africa",
          "Moroccan Crises",
          "Panther Gunboat",
          "Entente Cordiale",
          "Brinkmanship"
        ]
      },
      {
        "num": 3,
        "title": "The Anglo-German Naval Arms Race & HMS Dreadnought (1898–1914)",
        "enquiryQuestion": "Why did the German naval build-up force Britain to abandon its policy of Splendid Isolation?",
        "disciplinaryFocus": "Technological Causation & Strategic Rivalry",
        "sources": "Tirpitz Naval Memorandum (1897); HMS Dreadnought blueprints (Portsmouth 1906); German Naval League Postcards",
        "keyFigure": "Admiral Sir John Fisher & Admiral Alfred von Tirpitz",
        "figureRole": "First Sea Lord & German Navy Secretary",
        "vocabulary": [
          "Dreadnought",
          "Two-Power Standard",
          "Naval Race",
          "Splendid Isolation",
          "Risk Theory",
          "Portsmouth Royal Dockyard"
        ]
      },
      {
        "num": 4,
        "title": "The Alliance Systems & The Balkan Powder Keg (1879–1913)",
        "enquiryQuestion": "Why were the Balkans known as the \"powder keg of Europe\", and how did alliances create mutual trapdoors?",
        "disciplinaryFocus": "Historical Evidence & Geopolitical Systems",
        "sources": "Dual Alliance Treaty Text (1879); Franco-Russian Military Convention (1894); Balkan Wars Boundary Maps (1913)",
        "keyFigure": "Archduke Franz Ferdinand",
        "figureRole": "Heir to the Austro-Hungarian Throne",
        "vocabulary": [
          "Triple Entente",
          "Triple Alliance",
          "Slavic Nationalism",
          "Powder Keg",
          "Annexation Crisis",
          "Mutual Defence"
        ]
      },
      {
        "num": 5,
        "title": "The July Crisis: Sarajevo to War (June–August 1914)",
        "enquiryQuestion": "How did a chain of diplomatic miscalculations and rigid military timetables trigger world war?",
        "disciplinaryFocus": "Causal Sequencing & Turning Points",
        "sources": "Photograph of Gavrilo Princip arrest; Kaiser Wilhelm II \"Blank Cheque\" (5 July 1914); Austro-Hungarian Ultimatum to Serbia",
        "keyFigure": "Gavrilo Princip",
        "figureRole": "Black Hand Nationalist & Assassin of Franz Ferdinand",
        "vocabulary": [
          "Black Hand",
          "July Crisis",
          "Blank Cheque",
          "Schlieffen Plan",
          "Mobilisation",
          "Ultimatum"
        ]
      },
      {
        "num": 6,
        "title": "Summative Assessment Masterclass: Why Did War Break Out in 1914?",
        "enquiryQuestion": "Were long-term structural rivalries (M.A.I.N.) or short-term July 1914 miscalculations most responsible for World War One?",
        "disciplinaryFocus": "Synoptic Causal Evaluation & Historical Interpretations",
        "sources": "Chain of Friendship Cartoon (1914); Bethmann-Hollweg Blank Cheque Dispatch; Grey’s Lamps Going Out Speech (3 August 1914)",
        "keyFigure": "Sir Edward Grey & Theobald von Bethmann-Hollweg",
        "figureRole": "British Foreign Secretary & German Imperial Chancellor",
        "vocabulary": [
          "Militarism",
          "Alliances",
          "Imperialism",
          "Nationalism",
          "Fischer Thesis",
          "Sleepwalkers Debate"
        ]
      }
    ]
  },
  "great_war_part2": {
    "unitId": "great_war_part2",
    "yearGroup": "Key Stage 3",
    "keyStage": "KS3",
    "title": "The Great War (1914–1919)",
    "subtitle": "Industrialised Slaughter, Trench Warfare, The Global Front, Home Front Mobilisation & The Versailles Settlement",
    "overarchingEnquiry": "How did total industrial warfare transform the human experience of soldiers, civilians, and the global order between 1914 and 1919?",
    "textbookPdf": "/pdfs/great_war_part2_textbook.pdf",
    "workbookPdf": "/pdfs/great_war_part2_pupil_workbook.pdf",
    "combinedPdf": "/pdfs/great_war_part2_combined_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "1914 & The Rush to the Colours",
        "enquiryQuestion": "Why were young British men so desperate to volunteer for the slaughter of 1914?",
        "disciplinaryFocus": "Historical Motivation & Social Attitudes",
        "sources": "Lord Kitchener \"Your Country Needs You\" poster; Pals Battalion recruitment diaries; White Feather campaign letters",
        "keyFigure": "Lord Kitchener",
        "figureRole": "Secretary of State for War",
        "vocabulary": [
          "Kitchener’s Army",
          "Pals Battalions",
          "Conscription",
          "Jingoism",
          "Propaganda",
          "Voluntary Enlistment"
        ]
      },
      {
        "num": 2,
        "title": "Trench Warfare, the Somme & Combined Arms (1914–1918)",
        "enquiryQuestion": "Why was the Somme so costly—and does General Haig deserve the blame?",
        "disciplinaryFocus": "Causal Complexity & Tactical Evolution",
        "sources": "British War Office Standard Fire Trench Manual (1914); RAMC Trench Foot & Shell Shock Inspection (1916); Fourth Army Somme Offensive Plan (June 1916); Private George Coppard Memoir (1 July 1916)",
        "keyFigure": "Field Marshal Sir Douglas Haig",
        "figureRole": "Commander-in-Chief of the British Expeditionary Force",
        "vocabulary": [
          "Attrition",
          "Creeping Barrage",
          "No Man’s Land",
          "Somme",
          "Trench Foot",
          "Shell Shock",
          "Hindenburg Line"
        ]
      },
      {
        "num": 3,
        "title": "Global Empire & The Forgotten Fronts (1914–1918)",
        "enquiryQuestion": "Why were over four million colonial and dominion troops erased from popular memory?",
        "disciplinaryFocus": "Historical Diversity & Centre-Periphery Balance",
        "sources": "Indian Corps letters from France (1915); ANZAC Gallipoli diaries; West India Regiment photographic logs",
        "keyFigure": "Sepoy Khudadad Khan VC",
        "figureRole": "First South Asian Recipient of the Victoria Cross",
        "vocabulary": [
          "Indian Army",
          "ANZAC",
          "Gallipoli",
          "Colonial Troops",
          "Non-Combatant Corps",
          "Victoria Cross"
        ]
      },
      {
        "num": 4,
        "title": "The Home Front & Women’s Total War (1914–1918)",
        "enquiryQuestion": "How far did the First World War transform life on Britain’s Home Front?",
        "disciplinaryFocus": "Change & Continuity / State Intervention",
        "sources": "Defence of the Realm Act (DORA) 1914 Text; Munitionettes factory registers; Rationing coupons (1918)",
        "keyFigure": "David Lloyd George",
        "figureRole": "Minister of Munitions & Wartime Prime Minister",
        "vocabulary": [
          "DORA",
          "Munitionettes",
          "Total War",
          "Rationing",
          "Conscientious Objector",
          "Censorship"
        ]
      },
      {
        "num": 5,
        "title": "The Treaty of Versailles & The Flawed Peace (1918–1919)",
        "enquiryQuestion": "Did the Treaty of Versailles solve the problems of 1914, or create the nightmares of 1939?",
        "disciplinaryFocus": "Synoptic Assessment & Historical Significance",
        "sources": "Treaty of Versailles War Guilt Clause 231; German delegation protest speech (Brockdorff-Rantzau); Dyson cartoon (1919)",
        "keyFigure": "Georges Clemenceau & Woodrow Wilson",
        "figureRole": "Prime Minister of France & US President",
        "vocabulary": [
          "Article 231",
          "Reparations",
          "Diktat",
          "Demilitarisation",
          "League of Nations",
          "Self-Determination"
        ]
      }
    ]
  },
  "interwar_ww2": {
    "unitId": "interwar_ww2",
    "yearGroup": "Key Stage 3",
    "keyStage": "KS3",
    "title": "Interwar Dictatorships & The Second World War (1919–1945)",
    "subtitle": "Collapse of Democracy, Appeasement, 1940 Survival & The Blitz, Global Turning Points, Commonwealth Forces & Pacific 1945",
    "overarchingEnquiry": "How did interwar dictatorships spark a global total war, and how did Britain, the Commonwealth, and Allied coalitions survive and shape the post-1945 world?",
    "textbookPdf": "/pdfs/interwar_ww2_textbook.pdf",
    "workbookPdf": "/pdfs/interwar_ww2_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Democracy vs Dictatorship in Interwar Europe (1919–1933)",
        "enquiryQuestion": "Why did democracy collapse across much of Europe after 1919?",
        "disciplinaryFocus": "Similarity & Difference / Comparison Matrix",
        "sources": "March on Rome (1922); Wall Street Crash press; Enabling Act (1933); Stalin Five-Year Plan posters",
        "keyFigure": "Benito Mussolini, Joseph Stalin & Adolf Hitler",
        "figureRole": "Fascist, Communist & Nazi Dictators",
        "vocabulary": [
          "Democracy",
          "Dictatorship",
          "Fascism",
          "Great Depression",
          "Totalitarianism",
          "Enabling Act"
        ]
      },
      {
        "num": 2,
        "title": "Appeasement & The Road to War (1933–1939)",
        "enquiryQuestion": "Was appeasement a fatal mistake or a desperate gamble for time?",
        "disciplinaryFocus": "Historical Interpretations (Guilty Men vs Modern Archives)",
        "sources": "Low cartoons; Munich Agreement (Sept 1938); Chamberlain ‘Peace for Our Time’ dispatch; Nazi–Soviet Pact (Aug 1939)",
        "keyFigure": "Neville Chamberlain & Winston Churchill",
        "figureRole": "British Prime Minister (1937–40) & Critic of Appeasement",
        "vocabulary": [
          "Appeasement",
          "Anschluss",
          "Sudetenland",
          "Munich Agreement",
          "Nazi–Soviet Pact",
          "Rearmament"
        ]
      },
      {
        "num": 3,
        "title": "1940 Survival, Battle of Britain & The Blitz (1940–1941)",
        "enquiryQuestion": "How did Britain survive 1940—and did the “Blitz Spirit” really unite the nation?",
        "disciplinaryFocus": "Evidential Enquiry (Official Press vs Mass Observation)",
        "sources": "Dunkirk evacuation photographs; Battle of Britain radar ops; Daily Express Oct 1940 vs Mass Observation diaries; LCC Bomb Damage Map",
        "keyFigure": "Hugh Dowding & Nella Last",
        "figureRole": "Fighter Command Chief & Mass Observation Diarist",
        "vocabulary": [
          "Blitzkrieg",
          "Dunkirk",
          "Dowding System",
          "The Blitz",
          "Mass Observation",
          "Evacuation"
        ]
      },
      {
        "num": 4,
        "title": "Global Turning Points — Stalingrad, El Alamein & D-Day (1941–1944)",
        "enquiryQuestion": "Why was the war decided at Stalingrad, El Alamein, and Normandy?",
        "disciplinaryFocus": "Chronological Causal Web & Counterfactual Removal",
        "sources": "Battle of the Atlantic convoy charts; El Alamein photographs; Stalingrad Soviet combat dispatches; Normandy June 1944 landing logs",
        "keyFigure": "Georgy Zhukov, Bernard Montgomery & Dwight D. Eisenhower",
        "figureRole": "Soviet, British & Supreme Allied Commanders",
        "vocabulary": [
          "Operation Barbarossa",
          "Stalingrad",
          "El Alamein",
          "Enigma",
          "Operation Overlord",
          "Second Front"
        ]
      },
      {
        "num": 5,
        "title": "Global Empire & Commonwealth Forces in WWII (1939–1945)",
        "enquiryQuestion": "Why could Britain not have won without the Empire and Commonwealth?",
        "disciplinaryFocus": "Global Significance & Colonial Voices",
        "sources": "Squadron Leader Ulric Cross accounts; West/East African 81st & 14th Army Burma dispatches; 1943 Bengal Famine inquiry",
        "keyFigure": "Ulric Cross DFC & Khudadad/14th Army",
        "figureRole": "Trinidadian RAF Navigator & South Asian/African Allied Forces",
        "vocabulary": [
          "Commonwealth",
          "14th Army",
          "Kohima & Imphal",
          "Bengal Famine",
          "Caribbean RAF",
          "Decolonisation"
        ]
      },
      {
        "num": 6,
        "title": "The Pacific War, Hiroshima & 1945 Aftermath (1941–1945)",
        "enquiryQuestion": "Did the atomic bomb end the Second World War—or trigger the Cold War?",
        "disciplinaryFocus": "Consequence Shockwaves & Ethical Judgement",
        "sources": "USS Arizona Pearl Harbor archive; Potsdam Conference records; Oct 1945 Hiroshima ruins; Setsuko Thurlow Hibakusha testimony",
        "keyFigure": "Harry S. Truman & Setsuko Thurlow",
        "figureRole": "US President & Hiroshima Survivor (Hibakusha)",
        "vocabulary": [
          "Pearl Harbor",
          "Kamikaze",
          "Potsdam Conference",
          "Manhattan Project",
          "Hibakusha",
          "Cold War"
        ]
      }
    ]
  },
  "pre_1066_britain": {
    "unitId": "pre_1066_britain",
    "yearGroup": "Year 7 (Autumn 1)",
    "keyStage": "KS3",
    "title": "Before 1066: Thinking Like a Historian & Early Britain",
    "subtitle": "Induction & Pre-1066 Bridge — Iron Age Power, Roman Voices, Kingdoms, Vikings & the Eve of 1066",
    "overarchingEnquiry": "How do historians use buried objects, chronicles, and competing interpretations to uncover Britain before 1066?",
    "textbookPdf": "/pdfs/pre_1066_britain_textbook.pdf",
    "workbookPdf": "/pdfs/pre_1066_britain_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Iron Age Power & Roman Voices (c. 400 BC – AD 410)",
        "enquiryQuestion": "What can buried Iron Age treasures, curse tablets, and Roman histories reveal about Britain before AD 410 — and what do they leave out?",
        "disciplinaryFocus": "evidence",
        "sources": "Battersea Shield; Julius Caesar (54 BC); Tacitus Agricola (AD 98); Aquae Sulis Lead Curse Tablet; Hoxne Hoard (AD 407–408)",
        "keyFigure": "Queen Cartimandua & Julius Caesar",
        "figureRole": "Brigantes Ruler & Roman Author",
        "vocabulary": ["Hillfort", "BC / BCE & AD / CE", "Client Ruler", "Curse Tablet", "Provenance"]
      },
      {
        "num": 2,
        "title": "Kingdoms, Faith & Global Links (c. AD 410 – 796)",
        "enquiryQuestion": "How far did Britain change between the end of Roman rule and the reign of King Offa (c. AD 410–796)?",
        "disciplinaryFocus": "change_continuity",
        "sources": "Sutton Hoo Byzantine Bucket; Bede (AD 731); Aberlemno Pictish Stone; Pillar of Eliseg; Offa’s Gold Dinar",
        "keyFigure": "Abbess Hild, Bede & King Offa",
        "figureRole": "Monastic Scholars & Mercian Ruler",
        "vocabulary": ["Byzantium", "Monastery", "Dinar", "Picts", "Continuity"]
      },
      {
        "num": 3,
        "title": "Alfred, Æthelflæd & Making England (AD 871 – 954)",
        "enquiryQuestion": "Why did Wessex and Mercia survive the Viking wars and forge one Kingdom of England?",
        "disciplinaryFocus": "causation",
        "sources": "Alfred Jewel; Pastoral Care Preface (c. 890); Mercian Register (913–918); Charter S416 & Brunanburh; Burghal Hidage",
        "keyFigure": "King Alfred, Lady Æthelflæd & King Æthelstan",
        "figureRole": "Wessex & Mercian Leaders",
        "vocabulary": ["Burh", "Fyrd", "Old English", "Danelaw", "Charter"]
      },
      {
        "num": 4,
        "title": "Raiders, Traders & the \"Dark Ages\" Myth (c. AD 866 – 1035)",
        "enquiryQuestion": "Why do historians disagree about whether pre-1066 Britain was a violent \"Dark Age\" or a connected golden age?",
        "disciplinaryFocus": "interpretations",
        "sources": "Cuerdale Hoard (c. 905); Gosforth Cross; Wulfstan Sermon (1014); Cnut’s Letter (1027); Henry of Huntingdon (c. 1129)",
        "keyFigure": "King Cnut & Archbishop Wulfstan",
        "figureRole": "North Sea Ruler & Chronicler",
        "vocabulary": ["Hacksilver", "Interpretation", "North Sea Empire", "Thing", "Traditional vs Modern View"]
      },
      {
        "num": 5,
        "title": "Emma, Godwin & the Prize of 1066 (c. 1002 – Jan 1066)",
        "enquiryQuestion": "How significant was England’s royal system — and Emma of Normandy’s cross-Channel ties — in making 1066 a crown worth fighting for?",
        "disciplinaryFocus": "significance",
        "sources": "Edward Silver Penny; Edward Wax-Sealed Writ; Encomium Emmae Reginae; Vita Ædwardi; Cotton Tiberius Ploughing Scene",
        "keyFigure": "Queen Emma, Earl Godwin & Edward the Confessor",
        "figureRole": "Royal Patron & Succession Figures",
        "vocabulary": ["Shire", "Sheriff", "Royal Writ", "Patron", "Succession Crisis"]
      }
    ]
  },
  "medieval_lives_and_wars": {
    "unitId": "medieval_lives_and_wars",
    "yearGroup": "Year 7",
    "keyStage": "KS3",
    "title": "Medieval Lives, Faith, Women & Divided Kingdoms (1100–1485)",
    "subtitle": "Closing Ofsted’s Missing 15th Century — Parish Faith, Medieval Women, Four Nations, Agincourt & Joan of Arc, and Bosworth 1485",
    "overarchingEnquiry": "How did ordinary faith, bold women, Four Nations conflicts, and disputed wars shape medieval Britain between 1100 and 1485?",
    "textbookPdf": "/pdfs/medieval_lives_and_wars_textbook.pdf",
    "workbookPdf": "/pdfs/medieval_lives_and_wars_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Parish Faith, Calendars & Lived Belief (c. 1150–1485)",
        "enquiryQuestion": "How far did the parish church shape everyday medieval life beyond fear of Hell?",
        "disciplinaryFocus": "evidence",
        "sources": "Salisbury Doom Painting; Très Riches Heures (August); Churchwardens’ Accounts; Rural Parish Will; Swan Misericord",
        "keyFigure": "Village Churchwardens & Parish Guilds",
        "figureRole": "Ordinary Community Organisers",
        "vocabulary": ["Parish", "Doom Painting", "Purgatory", "Churchwarden", "Church-Ale"]
      },
      {
        "num": 2,
        "title": "Medieval Women: Agency, Power & Voice (c. 1150–1450)",
        "enquiryQuestion": "How similar were the ways Eleanor of Aquitaine, Margery Kempe, and Margaret Paston exercised power in a man’s world?",
        "disciplinaryFocus": "similarity_difference",
        "sources": "Psalter of Eleanor (c. 1185); Book of Margery Kempe; Margaret Paston Letter (1448); Queen Mary’s Psalter; BL Add MS 61823",
        "keyFigure": "Eleanor of Aquitaine, Margery Kempe & Margaret Paston",
        "figureRole": "Royal, Urban & Gentry Women",
        "vocabulary": ["Agency", "Regent", "Gentry", "Scribe", "Autobiography"]
      },
      {
        "num": 3,
        "title": "Four Nations: Edward I, Wales & Scotland (1277–1406)",
        "enquiryQuestion": "Why did England’s kings conquer Wales yet fail to keep control of Scotland?",
        "disciplinaryFocus": "causation",
        "sources": "Cyfraith Hywel (Peniarth MS 28); Statute of Rhuddlan (1284); Rhuddlan Castle; Declaration of Arbroath (1320); Pennal Letter (1406)",
        "keyFigure": "Llywelyn ap Gruffudd, Robert the Bruce & Owain Glyndŵr",
        "figureRole": "Welsh & Scottish Leaders",
        "vocabulary": ["Four Nations", "Cyfraith Hywel", "Iron Ring", "Schiltron", "Sovereignty"]
      },
      {
        "num": 4,
        "title": "The Hundred Years’ War, Agincourt & Joan of Arc (1337–1453)",
        "enquiryQuestion": "How significant were ordinary archers, siege logistics, and Joan of Arc in deciding the Hundred Years’ War?",
        "disciplinaryFocus": "significance",
        "sources": "1415 Muster Roll Summary; Agincourt Carol MS O.3.58; Bourgeois of Paris Diary; 1429 Joan Sketch & Letter; Joan Miniature",
        "keyFigure": "King Henry V & Joan of Arc",
        "figureRole": "Logistics Ruler & French Turning Point",
        "vocabulary": ["Muster Roll", "Longbow", "Logistics", "Artillery", "Turning Point"]
      },
      {
        "num": 5,
        "title": "The Wars of the Roses & Bosworth 1485 (1453–1485)",
        "enquiryQuestion": "Why do historians disagree about Richard III — and how far did Bosworth 1485 end medieval England?",
        "disciplinaryFocus": "interpretations",
        "sources": "Ghent MS Barnet & Croyland (1486); Richard III Panel & Thomas More (c. 1513); Bosworth Survey (2005–09); Leicester Tomb (2015); Henry VII Portrait (1505)",
        "keyFigure": "King Richard III & King Henry VII",
        "figureRole": "Last Plantagenet & First Tudor",
        "vocabulary": ["Wars of the Roses", "Usurper", "Propaganda", "Livery Badge", "Scoliosis"]
      }
    ]
  },
  "early_modern_empires": {
    "unitId": "early_modern_empires",
    "yearGroup": "Year 8",
    "keyStage": "KS3",
    "title": "Gunpowder & Oceanic Empires (c. 1450–1750)",
    "subtitle": "Ottoman Istanbul & Hurrem Sultan, Mughal India & Nur Jahan, Ming–Qing China & Global Silver, Print & Islamic-to-European Science, Aztec–Inca Worlds, and Why Europe Was Not Yet Number One in 1700",
    "overarchingEnquiry": "How did early modern empires govern diverse worlds—and why was Europe still not the centre of world wealth in 1700?",
    "textbookPdf": "/pdfs/early_modern_empires_textbook.pdf",
    "workbookPdf": "/pdfs/early_modern_empires_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "The Ottoman Empire & Suleiman the Magnificent (1453–1566)",
        "enquiryQuestion": "Why did Ottoman rule expand across three continents and endure for centuries?",
        "disciplinaryFocus": "causation",
        "sources": "Dardanelles Great Bombard (1464); Gentile Bellini’s Mehmed II (1480); Rabbi Eliyahu Capsali (1523); Battle of Mohács Miniature (1526); Hurrem Sultan’s Palace Letter (c. 1530s)",
        "keyFigure": "Sultan Suleiman I & Hurrem Sultan",
        "figureRole": "Ottoman Lawgiver & Imperial Diplomat",
        "vocabulary": ["Sultan", "Devshirme", "Janissaries", "Millet System", "Kanun", "Grand Vizier"]
      },
      {
        "num": 2,
        "title": "Mughal India: Babur, Akbar & Nur Jahan (1526–1658)",
        "enquiryQuestion": "What made Mughal India one of the wealthiest and most significant empires of the early modern world?",
        "disciplinaryFocus": "significance",
        "sources": "Baburnama on Panipat (1526); Akbarnama Presentation Miniature (c. 1590s); Abu’l-Fazl on Sulh-i-kul (c. 1595); Silver Rupee of Empress Nur Jahan (c. 1624); François Bernier on Bengal (1660s)",
        "keyFigure": "Emperor Akbar & Empress Nur Jahan",
        "figureRole": "Toleration Architect & Ruling Empress",
        "vocabulary": ["Sulh-i-kul", "Jizya", "Ibadat Khana", "Mansabdar", "Farman", "Muslin"]
      },
      {
        "num": 3,
        "title": "Ming & Qing China: Zheng He, Forbidden City & Silver (1405–1750)",
        "enquiryQuestion": "How far did China shift from outward sea voyages to a closed land empire between 1405 and 1750?",
        "disciplinaryFocus": "change_continuity",
        "sources": "Zheng He’s Changle Stele (1431); Ma Huan on Calicut (1433); Ming Official Liu Daxia (c. 1477); Ming Blue-and-White Lotus Jar; The Kangxi Emperor With Astronomers (c. 1690–1705)",
        "keyFigure": "Admiral Zheng He & The Kangxi Emperor",
        "figureRole": "Treasure Fleet Admiral & Qing Ruler",
        "vocabulary": ["Treasure Fleet", "Forbidden City", "Single Whip Reform", "Porcelain", "Manchu", "Canton System"]
      },
      {
        "num": 4,
        "title": "Printing Press, Renaissance & Scientific Revolution (1450–1705)",
        "enquiryQuestion": "What were the most far-reaching consequences of the printing press and shared global scholarship for European knowledge?",
        "disciplinaryFocus": "consequence",
        "sources": "Ibn al-Haytham’s Optics Printed in Basel (1572); Copernicus’s Preface (1543); Galileo’s Moon Sketches (1610); Isaac Newton’s Principia (1687); Maria Sibylla Merian’s Suriname Plate (1705)",
        "keyFigure": "Ibn al-Haytham, Galileo Galilei & Maria Sibylla Merian",
        "figureRole": "Optics Pioneer, Astronomer & Naturalist",
        "vocabulary": ["Movable Type", "Renaissance", "Heliocentric", "Empirical Method", "Inquisition", "Royal Society"]
      },
      {
        "num": 5,
        "title": "Aztec & Inca Worlds and Spanish Conquest (1492–1615)",
        "enquiryQuestion": "What can Indigenous codices, khipu cords, and Spanish letters reveal about why Aztec and Inca empires fell and what survived?",
        "disciplinaryFocus": "evidence",
        "sources": "Bernal Díaz on Tenochtitlán (1519); Lienzo de Tlaxcala Showing Malintzin (c. 1552); Florentine Codex on Smallpox (c. 1577); Guaman Poma’s Khipu Accountant (c. 1615); Friar Domingo de Santo Tomás on Potosí (1550)",
        "keyFigure": "Malintzin (Doña Marina) & Felipe Guaman Poma de Ayala",
        "figureRole": "Indigenous Interpreter & Andean Chronicler",
        "vocabulary": ["Chinampas", "Codex", "Khipu", "Mita", "Columbian Exchange", "Smallpox"]
      },
      {
        "num": 6,
        "title": "Ruling Diverse Worlds: Why Europe Was Not Yet Number One (1450–1750)",
        "enquiryQuestion": "Why do modern historians reject the traditional view that Europe already dominated world wealth and power by 1700?",
        "disciplinaryFocus": "interpretations",
        "sources": "Spanish Silver Piece of Eight (1621–1665); Abraham Ortelius’s Atlas Title Page (1570/1606); Traditional Eurocentric View Summary; Kenneth Pomeranz’s Great Divergence (2000); Sanjay Subrahmanyam’s Connected Histories",
        "keyFigure": "Kenneth Pomeranz & Sanjay Subrahmanyam",
        "figureRole": "Global Economic & Connected Historians",
        "vocabulary": ["Eurocentrism", "Great Divergence", "Connected Histories", "Piece of Eight", "Manila Galleon", "Interpretation"]
      }
    ]
  },
  "russia_china_revolutions": {
    "unitId": "russia_china_revolutions",
    "yearGroup": "Year 9",
    "keyStage": "KS3",
    "title": "Revolutions of the East: Russia & China (1900–1976)",
    "subtitle": "Tsarist Collapse & 1917, Stalin’s Terror & Holodomor, Fall of the Qing & Mao’s 1949 Victory, Red China & Great Leap Forward, Cultural Revolution Youth, and Comparing Revolutions From Above vs Below",
    "overarchingEnquiry": "How did revolutions reshape Russia and China between 1900 and 1976—and were they driven mainly from above or below?",
    "textbookPdf": "/pdfs/russia_china_revolutions_textbook.pdf",
    "workbookPdf": "/pdfs/russia_china_revolutions_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Tsarist Collapse & the Two Russian Revolutions (1900–1917)",
        "enquiryQuestion": "Why did Tsarist rule collapse in 1917 and allow the Bolsheviks to seize power?",
        "disciplinaryFocus": "causation",
        "sources": "Father Gapon’s Workers’ Petition (Jan 1905); “The Russian Tsars at Home” Cartoon (1916); Vyborg Women’s Walkout Account (Feb/Mar 1917); Petrograd Soviet Delegates (1917); Armed Red Guards of the Vulkan Factory (1917)",
        "keyFigure": "Petrograd Women Textile Workers & Vladimir Lenin",
        "figureRole": "Grassroots Strikers & Bolshevik Leader",
        "vocabulary": ["Tsar", "Bloody Sunday", "Duma", "Soviet", "Provisional Government", "Bolsheviks"]
      },
      {
        "num": 2,
        "title": "Civil War, Stalin’s Terror & Collectivisation (1918–1939)",
        "enquiryQuestion": "What were the human and industrial consequences of Stalin’s drive to transform the Soviet Union?",
        "disciplinaryFocus": "consequence",
        "sources": "Dmitry Moor “Have You Volunteered?” Poster (1920); Ukrainian Kolkhoz Poster (c. 1930); Ukrainian Holodomor Oral Testimonies (1932–1933); Stalin & Nikolai Yezhov at the Moscow–Volga Canal (1937); Anna Akhmatova’s Prison Queue & Women Workers (1930s)",
        "keyFigure": "Joseph Stalin, Alexandra Kollontai & Anna Akhmatova",
        "figureRole": "Soviet Leader, Reformer & Poet Witness",
        "vocabulary": ["Red Army", "Five-Year Plans", "Collectivisation", "Holodomor", "Great Terror", "Gulag"]
      },
      {
        "num": 3,
        "title": "Fall of the Qing, Warlords & Mao’s 1949 Revolution (1900–1949)",
        "enquiryQuestion": "How far did China change from imperial dynasty to Communist republic between 1900 and 1949?",
        "disciplinaryFocus": "change_continuity",
        "sources": "Dr Sun Yat-sen Portrait (c. 1912); Peking University Students’ Leaflet (4 May 1919); Red Army Long March Survivors in Shaanxi (1936); Chinese Nationalist Soldiers at Shanghai (1937); PLA Rules of Discipline & Eight Points of Attention (1947–1949)",
        "keyFigure": "Dr Sun Yat-sen & Mao Zedong",
        "figureRole": "Republic Founder & Chairman of the PRC",
        "vocabulary": ["Qing Dynasty", "Xinhai Revolution", "May Fourth Movement", "Guomindang", "Long March", "People’s Republic of China"]
      },
      {
        "num": 4,
        "title": "Building Red China: Reform, Women’s Rights & the Great Leap Forward (1949–1962)",
        "enquiryQuestion": "What made 1949–1962 a significant turning point for social reform and human cost in China?",
        "disciplinaryFocus": "significance",
        "sources": "PRC Marriage Law (1 May 1950); Shanghai Literacy Booklets Street Table (1951); “Strike the Sparrows” Four Pests Poster (1958); Lushan Conference Assembly Hall (1959); Marshal Peng Dehuai’s Private Letter of Opinion (14 July 1959)",
        "keyFigure": "Chinese Rural Women (1950 Marriage Law) & Marshal Peng Dehuai",
        "figureRole": "Equality Campaigners & Whistleblower",
        "vocabulary": ["Land Reform Law", "Marriage Law", "People’s Communes", "Backyard Furnaces", "Great Leap Forward", "Great Chinese Famine"]
      },
      {
        "num": 5,
        "title": "The Cultural Revolution: Red Guards, Propaganda & Youth (1966–1976)",
        "enquiryQuestion": "What can state posters, wall newspapers, and eyewitness accounts reveal about the Cultural Revolution?",
        "disciplinaryFocus": "evidence",
        "sources": "“Sunshine of Mao Zedong Thought” Poster (c. 1966); Red Guards Tearing Down a Beijing Watchmaker’s Sign (Aug 1966); Crowds Reading Dazibao Walls (1967); Hangzhou Zhiqing Honour Certificate (c. 1969); Sent-Down Youth Oral Histories (1968–1976)",
        "keyFigure": "China’s Sent-Down Youth (Zhiqing)",
        "figureRole": "Relocated Urban Generation",
        "vocabulary": ["Cultural Revolution", "Little Red Book", "Red Guards", "Four Olds", "Dazibao", "Xiaxiang"]
      },
      {
        "num": 6,
        "title": "Comparing Revolutions: Russia & China in the Twentieth Century (1900–1976)",
        "enquiryQuestion": "Why do historians disagree over whether Russia and China’s revolutions came from above or below?",
        "disciplinaryFocus": "interpretations",
        "sources": "Vera Mukhina’s “Worker and Kolkhoz Woman” (1937); Rural “Barefoot Doctors” in Hunan (1966); The Traditional View (Pipes & Dikötter); The Modern View (Fitzpatrick, Figes & Mitter); Ordinary Lives in Magnitogorsk & Rural Henan",
        "keyFigure": "Richard Pipes, Frank Dikötter, Sheila Fitzpatrick & Rana Mitter",
        "figureRole": "Traditional & Modern Social Historians",
        "vocabulary": ["Totalitarian", "Personality Cult", "The Traditional View", "The Modern View", "Agency", "Command Economy"]
      }
    ]
  },
  "ks3_migration_britain": {
    "unitId": "ks3_migration_britain",
    "yearGroup": "Year 7",
    "keyStage": "KS3",
    "title": "Migration to Britain Through Time (c. AD 43–1905)",
    "subtitle": "Roman Frontier Diversity, Medieval Arrivals, Black Tudors, Huguenots, Ayahs & Lascars, Irish Famine, East End Jews & 1905 Aliens Act",
    "overarchingEnquiry": "How did migration shape Britain—and how far were newcomers welcomed—from Roman times to 1905?",
    "textbookPdf": "/pdfs/ks3_migration_britain_textbook.pdf",
    "workbookPdf": "/pdfs/ks3_migration_britain_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Early Migrants to Britain (c. AD 43–1066)",
        "enquiryQuestion": "What can frontier forts, grave finds, and chronicles reveal about early migrants to Britain?",
        "disciplinaryFocus": "evidence",
        "sources": "Reconstructed Twin-Tower Gate at Arbeia, South Shields; Fourth-Century Roman Army Register on the Aurelian Moors; The Ninth-Century Lindisfarne Grave Marker; The Anglo-Saxon Chronicle on 793 and 876; The Oak Hull of the Gokstad Ship (c. AD 890)",
        "keyFigure": "Regina of Arbeia",
        "figureRole": "Freed British Woman & Wife of Syrian Merchant Barates",
        "vocabulary": [
          "Garrison",
          "Auxiliary",
          "Archaeology",
          "Chronicle",
          "Danelaw",
          "Jorvik"
        ]
      },
      {
        "num": 2,
        "title": "Medieval Migrants in England (1066–1500)",
        "enquiryQuestion": "How similar were the experiences of Norman, Jewish, and Flemish migrants in medieval England?",
        "disciplinaryFocus": "similarity_difference",
        "sources": "Entry From the Great Domesday Book (1086); William of Newburgh on the 1190 York Attack; Medieval Sheep Shearing (Flemish Calendar Scene); Edward III’s Charter to John Kempe of Flanders (1331); London’s German Steelyard on the Thames",
        "keyFigure": "Aaron of Lincoln",
        "figureRole": "Leading Medieval English Jewish Financier",
        "vocabulary": [
          "Moneylender",
          "Charter",
          "Expulsion",
          "Guild",
          "Steelyard",
          "Tallage"
        ]
      },
      {
        "num": 3,
        "title": "Black Tudors, Strangers & Huguenots (1500–1700)",
        "enquiryQuestion": "Why did Black Tudors, Dutch Strangers, and French Huguenots settle in early modern Britain?",
        "disciplinaryFocus": "causation",
        "sources": "John Blanke Asks Henry VIII for Higher Pay (1509); Elizabeth I’s Letters Patent for Norwich (1565); Revocation of the Edict of Nantes (1685); Former Huguenot Weavers’ Houses, Fournier Street; Protestant Print Showing Persecution in France (1686)",
        "keyFigure": "John Blanke",
        "figureRole": "Free Black Tudor Royal Trumpeter",
        "vocabulary": [
          "Petition",
          "Strangers",
          "Huguenot",
          "Refugee",
          "Silk Loom",
          "Denizen"
        ]
      },
      {
        "num": 4,
        "title": "Black Georgians, Ayahs & Lascars (1700–1850)",
        "enquiryQuestion": "How significant were Black Georgians, Ayahs, and Lascar sailors in shaping Britain’s ports and ideas of freedom?",
        "disciplinaryFocus": "significance",
        "sources": "Olaudah Equiano Appeals to Readers (1789); Letters of the Late Ignatius Sancho (1784 Edition); Lord Mansfield on Somerset v Stewart (1772); Group of Ayahs at the Hackney Hostel; Inquiry on Lascar Sailors in London (1814)",
        "keyFigure": "Reasonable Blackman",
        "figureRole": "Free Black Tudor Silk Weaver",
        "vocabulary": [
          "Abolitionist",
          "Ayah",
          "Lascar",
          "Plantation",
          "East India Company",
          "Voter"
        ]
      },
      {
        "num": 5,
        "title": "Irish Famine, East End Jews & 1905 (1845–1905)",
        "enquiryQuestion": "How far did Britain’s welcome for migrants change between the Irish Famine and the 1905 Aliens Act?",
        "disciplinaryFocus": "change_continuity",
        "sources": "Vessels Entering Newly Opened Albert Dock, Liverpool; Liverpool Magistrate Edward Rushton (1847); Phil May’s “Petticoat Lane” in Punch Almanack (1897); Israel Zangwill, Children of the Ghetto (1892); Key Rules of the 1905 Aliens Act",
        "keyFigure": "Olaudah Equiano",
        "figureRole": "Formerly Enslaved Sailor, Writer & Abolitionist",
        "vocabulary": [
          "Famine",
          "Navvy",
          "Pogrom",
          "Sweatshop",
          "Aliens Act",
          "Asylum"
        ]
      },
      {
        "num": 6,
        "title": "Welcoming or Hostile? The Big Debate (c. AD 43–1905)",
        "enquiryQuestion": "Why do historians disagree about whether Britain was mostly welcoming or hostile to migrants before 1905?",
        "disciplinaryFocus": "interpretations",
        "sources": "Daniel Defoe, The True-Born Englishman (1701); The Old Dutch House, King Street, Sandwich; William Hogarth, “Noon” (1738); The Pavilion Theatre, Whitechapel Road; Debating the Aliens Bill (1905)",
        "keyFigure": "Ignatius Sancho",
        "figureRole": "Shopkeeper, Composer, Writer & Voter",
        "vocabulary": [
          "Interpretation",
          "Hostility",
          "Integration",
          "Tolerance",
          "Heritage",
          "Melting Pot"
        ]
      }
    ]
  },
  "ks3_local_history_detective": {
    "unitId": "ks3_local_history_detective",
    "yearGroup": "Modular KS3 (Years 7–9)",
    "keyStage": "KS3",
    "title": "Local History Detective Toolkit: Landscapes, Archives & Public Memory",
    "subtitle": "Map Regression, Adopt a House & School Logbooks, War Memorials & 1941 Blitz, Critical Oral History & Contested Public Memory",
    "overarchingEnquiry": "How can landscapes, archives, oral testimonies, and public monuments test national history on our own doorstep?",
    "enquiries": [
      {
        "num": 1,
        "title": "Peeling Back the Map: Landscapes & the Anywhere Principle",
        "enquiryQuestion": "How far did modern planning transform Milton Keynes’s earlier landscape, and what continuity survived beneath?",
        "disciplinaryFocus": "change_continuity",
        "sources": "1881–1886 OS Sheet 009; Watling Street Milestone; 1978 Concrete Cows; 1086 Domesday Entry; W. G. Hoskins (1955)",
        "keyFigure": "W. G. Hoskins",
        "figureRole": "Pioneer of Landscape History",
        "vocabulary": ["Palimpsest", "Map Regression", "New Town", "Tithe Map", "Ordnance Survey", "Domesday Book"]
      },
      {
        "num": 2,
        "title": "Behind the Front Door: Adopt a House, Censuses & School Logbooks",
        "enquiryQuestion": "What can Victorian census returns and school logbooks in Dundee reveal about working families — and what do they hide?",
        "disciplinaryFocus": "evidence",
        "sources": "1881 Census Enumerator Page; Verdant Works Courtyard; Lochee 1901 Household Summary; Dundee School Board Report; Jute Mill Shift Description",
        "keyFigure": "Helen Southwood",
        "figureRole": "School Archives Educator",
        "vocabulary": ["Census Schedule", "Enumerator", "Record Linkage", "Jute", "Half-Timer", "School Logbook", "Archival Silence"]
      },
      {
        "num": 3,
        "title": "Names in Stone, Streets in Flames: Total War on Belfast’s Doorstep",
        "enquiryQuestion": "What were the most far-reaching consequences of the two World Wars for Belfast’s streets, shipyards, and families?",
        "disciplinaryFocus": "consequence",
        "sources": "Henham 1914–1918 Memorial Tablet; WW1 Bronze Plaque; Belfast Blitz 1941 Summary; Ditchers Account; Éamon de Valera Statement",
        "keyFigure": "Sir Fabian Ware",
        "figureRole": "Founder of the CWGC",
        "vocabulary": ["War Memorial", "Total War", "Ditchers", "Harland and Wolff", "CWGC", "Easter Tuesday"]
      },
      {
        "num": 4,
        "title": "Memory Versus Minutes: Critical Oral History in Cardiff’s Tiger Bay",
        "enquiryQuestion": "How differently did official council records and residents’ oral histories portray Butetown’s Tiger Bay and its 1960s demolition?",
        "disciplinaryFocus": "similarity_difference",
        "sources": "Uher 4000 Field Recorder; 1960s Council Clearance Summary; Butetown Resident Memories; BHAC 1988 Summary; Alessandro Portelli (1991)",
        "keyFigure": "Dr Glenn Jordan & Alessandro Portelli",
        "figureRole": "Community Archivist & Oral Historian",
        "vocabulary": ["Oral History", "Slum Clearance", "Subjectivity", "Cross-Checking", "Butetown", "Loudoun Square", "Informed Consent"]
      },
      {
        "num": 5,
        "title": "Who Owns the Plinth? Statues, Street Names & Contested Public Memory",
        "enquiryQuestion": "Why do historians and local communities disagree so sharply about what should happen to contested monuments?",
        "disciplinaryFocus": "interpretations",
        "sources": "Colston Statue in M Shed; Henry Dundas Portrait; We Are Bristol Commission (2022); Historic England Retain and Explain; Historians’ Presentism Caution",
        "keyFigure": "Edward Colston & Sir Geoff Palmer",
        "figureRole": "Historical Figure & Review Chair",
        "vocabulary": ["Public Memory", "Commemoration", "Contested Heritage", "Retain and Explain", "Listed Building", "Plinth", "Presentism"]
      }
    ]
  },
  "stuarts_civil_war": {
    "unitId": "stuarts_civil_war",
    "yearGroup": "Year 8",
    "keyStage": "KS3",
    "title": "A World Turned Upside Down: Stuarts, Civil War, Witchcraft & 1689 (1603–1689)",
    "subtitle": "Union of the Crowns, Gunpowder Plot, Wars of the Three Kingdoms, Witchcraft Trials, Cromwell in Ireland, Plague, Great Fire & 1689 Bill of Rights",
    "overarchingEnquiry": "How did Scotland, Ireland, and England challenge royal power—and reshape Britain—between 1603 and 1689?",
    "enquiries": [
      {
        "num": 1,
        "title": "Two Crowns & The Gunpowder Plot (1603–1625)",
        "enquiryQuestion": "Why did the union of Scotland and England fail to prevent the Gunpowder Plot and growing mistrust of Stuart rule?",
        "disciplinaryFocus": "causation",
        "sources": "The Monteagle Letter (1605); Guy Fawkes’s Signature Before and After Torture (1605); King James I Addresses Parliament (1610); The Commons Protestation (1621); Summary of the 1609 Ulster Plantation Orders",
        "keyFigure": "King James VI & I",
        "figureRole": "King of Scotland, England & Ireland",
        "vocabulary": ["Union of the Crowns", "Divine Right", "Recusant", "Conspiracy", "Plantation", "Protestation"]
      },
      {
        "num": 2,
        "title": "One King, Three Kingdoms: The Slide to Civil War (1625–1642)",
        "enquiryQuestion": "How similar were the rebellions against Charles I across Scotland, Ireland, and England between 1637 and 1642?",
        "disciplinaryFocus": "similarity_difference",
        "sources": "Charles I in Three Positions by Van Dyck (1635–36); John Hampden Portrait (1637); The Scottish National Covenant (1638); Grievances of the Ulster Rebellion (1641); The Grand Remonstrance (1641)",
        "keyFigure": "Jenny Geddes (Tradition)",
        "figureRole": "Legendary Edinburgh Market Trader",
        "vocabulary": ["Personal Rule", "Ship Money", "National Covenant", "Presbyterian", "Grand Remonstrance", "Three Kingdoms"]
      },
      {
        "num": 3,
        "title": "Civil War, Levellers & Regicide (1642–1649)",
        "enquiryQuestion": "What were the most dramatic consequences of Parliament’s Civil War victory for soldiers, ordinary women, and the King?",
        "disciplinaryFocus": "consequence",
        "sources": "An Agreement of the People (1647); Colonel Thomas Rainsborough at Putney (1647); The Leveller Women’s Petition (1649); Death Warrant of Charles I (1649); Gerrard Winstanley, True Levellers Standard (1649)",
        "keyFigure": "Elizabeth Lilburne & London Petitioners",
        "figureRole": "Radical Printer & Women’s Petition Organisers",
        "vocabulary": ["New Model Army", "Levellers", "Putney Debates", "Diggers", "Regicide", "Commonwealth"]
      },
      {
        "num": 4,
        "title": "Fear in the Villages: Witchcraft Trials (1645–1647)",
        "enquiryQuestion": "What can court pamphlets, woodcuts, and James VI’s writings reveal about why witchcraft accusations exploded during the Civil War?",
        "disciplinaryFocus": "evidence",
        "sources": "James VI & I, Daemonologie (1597 / 1603); Examination of Elizabeth Clarke (1645); Matthew Hopkins, The Discovery of Witches (1647); Rev. John Gaule, Select Cases of Conscience (1646); Ralph Gardiner on Newcastle’s Witchfinder (1655)",
        "keyFigure": "Elizabeth Clarke",
        "figureRole": "Accused Widow at Manningtree (1645)",
        "vocabulary": ["Daemonologie", "Familiar", "Witchfinder", "Watching", "Pamphlet", "Assize"]
      },
      {
        "num": 5,
        "title": "Cromwell, Ireland & The Republic (1649–1660)",
        "enquiryQuestion": "Why do historians disagree so sharply about Oliver Cromwell’s rule across England, Scotland, and Ireland?",
        "disciplinaryFocus": "interpretations",
        "sources": "Oliver Cromwell on Drogheda (1649); Act for the Settling of Ireland (1652); Thomas Hobbes, Leviathan Frontispiece (1651); Jewish Resettlement Petition (1655–56); Two Summarised Verdicts on Cromwell",
        "keyFigure": "Oliver Cromwell",
        "figureRole": "Cavalry Commander & Lord Protector",
        "vocabulary": ["Protectorate", "Lord Protector", "Garrison", "Resettlement", "Toleration", "Interpretation"]
      },
      {
        "num": 6,
        "title": "Plague, Fire & 1689: How Far Did Britain Change? (1660–1689)",
        "enquiryQuestion": "How far did Britain’s monarchy and everyday life change between the 1660 Restoration and the 1689 Bill of Rights?",
        "disciplinaryFocus": "change_continuity",
        "sources": "London Bill of Mortality (Sept 1665); Samuel Pepys Diary on the Great Fire (Sept 1666); Trial of the Seven Bishops (1688); The Bill of Rights (Dec 1689); The Battle of the Boyne (July 1690)",
        "keyFigure": "Samuel Pepys",
        "figureRole": "Navy Official & Restoration Diarist",
        "vocabulary": ["Restoration", "Bills of Mortality", "Rebuilding Act", "Seven Bishops", "Bill of Rights", "Claim of Right"]
      }
    ]
  },
  "medieval_world_connected": {
    "unitId": "medieval_world_connected",
    "yearGroup": "Key Stage 3",
    "keyStage": "KS3",
    "title": "The Medieval World Connected: Baghdad, Silk Roads, Crusades & Mali (c. 900–1500)",
    "subtitle": "Baghdad, Cairo & Córdoba, Monsoon Silk Roads, First Crusade, Outremer, Mansa Musa’s Mali & Pre-1500 Africa",
    "overarchingEnquiry": "Why was the medieval world far more connected—and less centred on Western Europe—than old textbooks claimed?",
    "textbookPdf": "/pdfs/medieval_world_connected_textbook.pdf",
    "workbookPdf": "/pdfs/medieval_world_connected_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Baghdad, Cairo and Córdoba (c. 900–1100)",
        "enquiryQuestion": "Why did ideas and trade flourish across Baghdad, Cairo and Córdoba even as political power fractured?",
        "disciplinaryFocus": "Similarity & Difference / 3-City Comparison Matrix",
        "sources": "Al-Biruni Kitab al-Hind (c. 1030); Met Ivory Pyxis; Cairo Genizah letters (c. 1060); Ibn Bashkuwal on Lubna; Fatimid Eagle Bowl",
        "keyFigure": "Lubna of Córdoba, Al-Biruni & Nahray ibn Nissim",
        "figureRole": "Palace Scholar, Astronomer & Merchant-Scholar",
        "vocabulary": [
          "Caliphate",
          "Dar al-Islam",
          "Al-Andalus",
          "Astrolabe",
          "Cairo Genizah",
          "Arabic Paper"
        ]
      },
      {
        "num": 2,
        "title": "Highways of Silk, Silver and Ideas (c. 900–1350)",
        "enquiryQuestion": "Does the medieval Eurasian and Indian Ocean network deserve the name “The Silk Road”?",
        "disciplinaryFocus": "Consequence Shockwaves & Historians’ Contrast (Frankopan vs Hansen)",
        "sources": "Al-Idrisi World Map (1154); Zhao Rugua (1225); Mongol Paiza (Met CC0); Rabban Bar Sauma (1288); Arabic Dioscorides (1224)",
        "keyFigure": "Muhammad al-Idrisi, Zhao Rugua & Rabban Bar Sauma",
        "figureRole": "Sicilian Geographer, Song Customs Official & Mongol Envoy",
        "vocabulary": [
          "Monsoon Winds",
          "Caravanserai",
          "Pax Mongolica",
          "Paiza",
          "Relays",
          "Black Death"
        ]
      },
      {
        "num": 3,
        "title": "The First Crusade (1095–1099)",
        "enquiryQuestion": "Why did the First Crusade mean salvation to some and catastrophe to others?",
        "disciplinaryFocus": "Causation Web & Multi-Perspective Check",
        "sources": "Urban II at Clermont (1095); Alexios I & Anna Komnene; Solomon bar Simson (1096 Mainz); Ascalon Genizah Letter (1100); al-Sulami",
        "keyFigure": "Anna Komnene, Kalonymos ben Meshullam & al-Sulami",
        "figureRole": "Byzantine Historian, Mainz Leader & Damascene Jurist",
        "vocabulary": [
          "Seljuk Turks",
          "Alexios I",
          "Remission of Sins",
          "Pogrom",
          "Mainz Resistance",
          "Ransom"
        ]
      },
      {
        "num": 4,
        "title": "Coexistence, Diplomacy and Conflict in Outremer (1099–1291)",
        "enquiryQuestion": "Was Outremer defined more by eternal holy war or by pragmatic coexistence and exchange?",
        "disciplinaryFocus": "Historical Interpretations Audit (Runciman vs Cobb)",
        "sources": "Usama ibn Munqidh; Ibn Jubayr Rihla (1184); Baha al-Din letters; Luttrell Psalter myth (c. 1330); Shajar al-Durr Dinar (1250)",
        "keyFigure": "Queen Melisende, Usama ibn Munqidh & Shajar al-Durr",
        "figureRole": "Jerusalem Queen, Syrian Nobleman & Mamluk Sultan",
        "vocabulary": [
          "Outremer",
          "Melisende Psalter",
          "Hudna",
          "Hattin",
          "Jaffa Truce",
          "Mamluk"
        ]
      },
      {
        "num": 5,
        "title": "Mansa Musa, Mali and Timbuktu (c. 1235–1450)",
        "enquiryQuestion": "What does Mansa Musa’s Mali reveal about power, faith and connection in West Africa?",
        "disciplinaryFocus": "Primary Extract Margin Audit & Myth-Busting",
        "sources": "Al-Umari (1337–38); Ibn Battuta Rihla (1352–53); Sunjata Oral Epic; Timbuktu Folio; Great Mosque of Djenné",
        "keyFigure": "Sundiata Keita, Mansa Musa & Ibn Battuta",
        "figureRole": "Founder of Mali, Emperor & Maghribi Judge",
        "vocabulary": [
          "Griot (Jeli)",
          "Bilad al-Sudan",
          "Banco Masonry",
          "Timbuktu",
          "Catalan Atlas",
          "Taghaza Salt"
        ]
      },
      {
        "num": 6,
        "title": "Connected Worlds Before 1500: Songhai, Benin and Great Zimbabwe (c. 1350–1500)",
        "enquiryQuestion": "How connected was the world before 1500—and was Western Europe really at its centre?",
        "disciplinaryFocus": "Integrated GIS Afro-Eurasia Map & Significance Matrix",
        "sources": "Great Zimbabwe Enclosure; Kilwa Coins; Benin Embassy to Lisbon (c. 1485–86); Songhai Records; Fra Mauro Map (c. 1450)",
        "keyFigure": "Sultan al-Hasan ibn Sulaiman, Oba Ozolua & Askia Muhammad I",
        "figureRole": "Kilwa Ruler, Oba of Benin & Songhai Emperor",
        "vocabulary": [
          "Great Zimbabwe",
          "Kilwa",
          "Longquan Celadon",
          "Trade of Equals",
          "Eurocentrism",
          "Orientalism"
        ]
      }
    ]
  },
  "the_shoah": {
    "unitId": "the_shoah",
    "yearGroup": "Key Stage 3",
    "keyStage": "KS3",
    "title": "The Shoah: Systematic Persecution & The Holocaust (1933–1945)",
    "subtitle": "Pre-War Life, Racial Antisemitism, Ghettos, Einsatzgruppen, Extermination Camps & Resistance",
    "overarchingEnquiry": "How did a modern, civilised European state conceive and execute the industrialised murder of six million Jewish people?",
    "textbookPdf": "/pdfs/the_shoah_textbook.pdf",
    "workbookPdf": "/pdfs/the_shoah_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Pre-War Diversity & Antisemitism",
        "enquiryQuestion": "Who were the Jews of Europe before the rise of Nazism, and what vibrant cultural diversity was destroyed?",
        "disciplinaryFocus": "Humanising the Past & Challenging Monolithic Stereotypes",
        "sources": "Pre-1939 family and community photographs from Białystok, E. Gitlin's Nalewki Street bookstore in Warsaw, Łódź, Berlin, and Salonika",
        "keyFigure": "Emanuel Ringelblum",
        "figureRole": "Historian & Chronicler of the Warsaw Ghetto Oyneg Shabes Archive",
        "vocabulary": [
          "Shtetl",
          "Assimilation",
          "Yiddish",
          "Orthodoxy",
          "Pluralism",
          "Diaspora"
        ]
      },
      {
        "num": 2,
        "title": "Stripping Rights & Kristallnacht (1933–1939)",
        "enquiryQuestion": "How were German Jews systematically stripped of their citizenship, livelihoods, and legal rights between 1933 and 1938?",
        "disciplinaryFocus": "Causal Sequencing & Legal Discrimination",
        "sources": "Nuremberg Laws statutory text (1935); Boycott of Jewish businesses photos (April 1933); Kristallnacht telegraph orders (1938)",
        "keyFigure": "Victor Klemperer",
        "figureRole": "Dresden University Professor & Diarist of the Nazi Regime",
        "vocabulary": [
          "Antisemitism",
          "Nuremberg Laws",
          "Mischlinge",
          "Reichsbürgergesetz",
          "Kristallnacht",
          "Aryanisation"
        ]
      },
      {
        "num": 3,
        "title": "WWII Outbreak & Ghettoisation (1939–1941)",
        "enquiryQuestion": "How did the Nazi invasion of Poland trap Jewish communities inside sealed urban ghettos, and how did inhabitants fight to preserve human dignity?",
        "disciplinaryFocus": "Causation & Secret Underground Evidence",
        "sources": "Heydrich Schnellbrief (Sept 1939); Warsaw Ghetto Wall Ordinances; Emanuel Ringelblum Oyneg Shabes Milk-Can Archive",
        "keyFigure": "Emanuel Ringelblum & Janusz Korczak",
        "figureRole": "Founder of the Oyneg Shabes Archive & Warsaw Orphanage Director",
        "vocabulary": [
          "Ghettoisation",
          "Judenrat",
          "Oyneg Shabes",
          "Smuggling",
          "Starvation Ration",
          "Spiritual Defiance"
        ]
      },
      {
        "num": 4,
        "title": "Barbarossa & The Holocaust by Bullets (1941–1942)",
        "enquiryQuestion": "Why did Operation Barbarossa in June 1941 mark the transition from persecution and confinement to systematic mass murder?",
        "disciplinaryFocus": "Turning Point Analysis & Perpetrator Evidence",
        "sources": "Operation Barbarossa Decrees (1941); Einsatzgruppen Operational Situation Reports; Babi Yar Ravine Testimony (Sept 1941)",
        "keyFigure": "Dina Pronicheva",
        "figureRole": "Survivor & Eyewitness of the Babi Yar Massacre in Kyiv",
        "vocabulary": [
          "Operation Barbarossa",
          "Einsatzgruppen",
          "Holocaust by Bullets",
          "Babi Yar",
          "Auxiliary Police",
          "Radicalisation"
        ]
      },
      {
        "num": 5,
        "title": "The \"Final Solution\" & Armed Resistance (1942–1944)",
        "enquiryQuestion": "How did the Nazi regime industrialise mass murder at extermination camps, and how did Jewish fighters mount armed resistance?",
        "disciplinaryFocus": "Bureaucratic Evidence & Historical Agency",
        "sources": "Wannsee Protocol (Jan 1942); Auschwitz Album Photographs; Mordechai Anielewicz’s Final Warsaw Ghetto Letter (April 1943); Roza Robota Resistance Record",
        "keyFigure": "Mordechai Anielewicz & Roza Robota",
        "figureRole": "Warsaw Ghetto Uprising Commander & Auschwitz Underground Couriers",
        "vocabulary": [
          "Wannsee Conference",
          "Operation Reinhard",
          "Auschwitz-Birkenau",
          "Warsaw Ghetto Uprising",
          "Treblinka & Sobibor Revolts",
          "Sonderkommando"
        ]
      },
      {
        "num": 6,
        "title": "Responsibility, Complicity & Rescue across Europe",
        "enquiryQuestion": "Why did some Europeans collaborate in deportations while courageous individuals and communities risked death to rescue Jews?",
        "disciplinaryFocus": "Moral Complexity & Comparative Context",
        "sources": "Vichy Vel’ d’Hiv Roundup Records (1942); Danish Fishing-Boat Rescue Accounts (Oct 1943); Irena Sendler & Żegota Testimonies; Le Chambon-sur-Lignon",
        "keyFigure": "Irena Sendler & Raoul Wallenberg",
        "figureRole": "Polish Żegota Rescuer & Swedish Diplomat in Budapest",
        "vocabulary": [
          "Complicity",
          "Collaboration",
          "Bystander",
          "Righteous Among the Nations",
          "Żegota",
          "Danish Rescue (1943)"
        ]
      },
      {
        "num": 7,
        "title": "Liberation, Aftermath & Legacy of Memory (1944–1948)",
        "enquiryQuestion": "What did the liberating armies confront in 1945, and how did the world attempt to seek justice at Nuremberg?",
        "disciplinaryFocus": "Synoptic Evaluation & Historical Legacy",
        "sources": "British Army film footage of Bergen-Belsen liberation (Richard Dimbleby); 1945–46 Nuremberg International Military Tribunal transcripts",
        "keyFigure": "Ben Helfgott & Primo Levi",
        "figureRole": "Holocaust Survivor, British Olympian & Chronicler of Survival",
        "vocabulary": [
          "Liberation",
          "Displaced Persons",
          "Nuremberg Trials",
          "Crimes Against Humanity",
          "Genocide",
          "Survivor Testimony"
        ]
      }
    ]
  },
  "cold_war": {
    "unitId": "cold_war",
    "yearGroup": "Key Stage 3",
    "keyStage": "KS3",
    "title": "The Cold War & Global Flashpoints (1945–1991)",
    "subtitle": "Superpower Rivalry, Nuclear Brinkmanship, Proxy Wars, Ideological Conflict & The Collapse of the Soviet Union",
    "overarchingEnquiry": "Why did the ideological clash between Capitalism and Communism bring humanity to the brink of nuclear destruction without direct superpower war?",
    "textbookPdf": "/pdfs/cold_war_textbook.pdf",
    "workbookPdf": "/pdfs/cold_war_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Ideological Clash: Why Could Capitalism and Communism Never Peacefully Coexist?",
        "enquiryQuestion": "Why did competing American capitalist democracy and Soviet Marxist-Leninist communism breed deep mutual suspicion even before 1945?",
        "disciplinaryFocus": "Ideological Causation & Conceptual Contrast",
        "sources": "1917 Bolshevik Revolution Decrees; Western Intervention in Russian Civil War (1918–20); Kennan Long Telegram & Novikov Telegram (1946)",
        "keyFigure": "Harry S. Truman & Joseph Stalin",
        "figureRole": "President of the United States & General Secretary of the USSR",
        "vocabulary": [
          "Capitalism",
          "Communism",
          "One-Party State",
          "Free Market",
          "Ideology",
          "Grand Alliance"
        ]
      },
      {
        "num": 2,
        "title": "Yalta to Potsdam (1945): How Did Wartime Allies Become Bitter Rivals?",
        "enquiryQuestion": "Why did the Grand Alliance fracture so rapidly between the Yalta Conference (February 1945) and Potsdam (July–August 1945)?",
        "disciplinaryFocus": "Diplomatic Turning Points & Causal Shift",
        "sources": "Yalta Declaration on Liberated Europe (Feb 1945); Trinity Atomic Test Report (July 1945); Potsdam Protocols; Soviet Buffer Zone Maps",
        "keyFigure": "Winston Churchill, Harry S. Truman & Joseph Stalin",
        "figureRole": "Allied Leaders at the 1945 Post-War Conferences",
        "vocabulary": [
          "Yalta Conference",
          "Potsdam Conference",
          "Atomic Monopoly",
          "Buffer Zone",
          "Sphere of Influence",
          "Reparations"
        ]
      },
      {
        "num": 3,
        "title": "The Iron Curtain & The Berlin Blockade (1948–1949): The First Flashpoint",
        "enquiryQuestion": "How did Truman’s policy of containment trigger the first major crisis of the Cold War in divided Berlin?",
        "disciplinaryFocus": "Causal Sequencing & Brinkmanship",
        "sources": "Truman Doctrine Address to Congress (1947); Berlin Airlift flight logs and photographs; NATO Founding Treaty (1949)",
        "keyFigure": "General Lucius D. Clay",
        "figureRole": "US Military Governor of Germany & Director of the Berlin Airlift",
        "vocabulary": [
          "Containment",
          "Truman Doctrine",
          "Marshall Plan",
          "Berlin Blockade",
          "Berlin Airlift",
          "NATO"
        ]
      },
      {
        "num": 4,
        "title": "Nuclear Brinkmanship: The Cuban Missile Crisis (1962)",
        "enquiryQuestion": "How close did the world truly come to nuclear annihilation during the thirteen days of October 1962?",
        "disciplinaryFocus": "Historical Evidence & High-Stakes Decision-Making",
        "sources": "CIA U-2 reconnaissance photos of Cuban missile sites; Declassified Kennedy-Khrushchev telegram correspondence (Oct 1962)",
        "keyFigure": "John F. Kennedy & Nikita Khrushchev",
        "figureRole": "President of the United States & First Secretary of the CPSU",
        "vocabulary": [
          "MAD (Mutually Assured Destruction)",
          "ICBM",
          "Cuban Missile Crisis",
          "Naval Quarantine",
          "Defcon 2",
          "Hotline"
        ]
      },
      {
        "num": 5,
        "title": "Proxy Wars: Why Did the Superpowers Fight in Asia (Korea & Vietnam)?",
        "enquiryQuestion": "Why did the superpowers fight through proxy conflicts across Asia, and why was US intervention in Vietnam a failure?",
        "disciplinaryFocus": "Multi-Perspective Causation & Military Reality",
        "sources": "UN Resolution 83 on Korea (1950); Gulf of Tonkin Resolution (1964); My Lai investigation testimonies; Anti-war rally prints",
        "keyFigure": "Ho Chi Minh",
        "figureRole": "President of North Vietnam & Revolutionary Leader",
        "vocabulary": [
          "Proxy War",
          "Domino Theory",
          "38th Parallel",
          "Viet Cong",
          "Tet Offensive",
          "Guerilla Warfare"
        ]
      },
      {
        "num": 6,
        "title": "Fall of the Berlin Wall (1989) & Collapse of the Soviet Union (1991)",
        "enquiryQuestion": "Did internal economic exhaustion or Western military pressure cause the sudden collapse of Soviet Communism?",
        "disciplinaryFocus": "Synoptic Assessment & Historiographical Debate",
        "sources": "Helsinki Final Act (1975); Mikhail Gorbachev Perestroika speeches (1986); Television footage of Berlin Wall opening (Nov 1989)",
        "keyFigure": "Mikhail Gorbachev & Ronald Reagan",
        "figureRole": "Last General Secretary of the USSR & 40th US President",
        "vocabulary": [
          "Brezhnev Doctrine",
          "Glasnost",
          "Perestroika",
          "Berlin Wall",
          "Solidarity",
          "Dissolution of USSR"
        ]
      },
      {
        "num": 7,
        "title": "Assessment: Was the Cold War Ever Truly 'Cold'?",
        "enquiryQuestion": "To what extent is the term \"Cold War\" misleading given global proxy bloodshed, nuclear crises, and domestic repression (1945–1991)?",
        "disciplinaryFocus": "Synoptic Interpretation & Terminological Critique",
        "sources": "George Orwell \"You and the Atomic Bomb\" (1945); Global Proxy Casualty Ledger (Korea, Vietnam, Afghanistan); 1963 Partial Test Ban Treaty",
        "keyFigure": "George Orwell & Global Cold War Witnesses",
        "figureRole": "Political Essayist Who Coined the Term \"Cold War\" (1945)",
        "vocabulary": [
          "Long Peace",
          "Global South",
          "Mutually Assured Destruction",
          "Proxy Conflict",
          "Brinkmanship",
          "Historical Interpretations"
        ]
      }
    ]
  },
  "post_war_britain": {
    "unitId": "post_war_britain",
    "yearGroup": "Key Stage 3",
    "keyStage": "KS3",
    "title": "Rights, Protest & Modern Britain (1897–1995)",
    "subtitle": "Women’s Suffrage, The Welfare State & NHS, Windrush, The Bristol Bus Boycott, Nuclear Protest & 1967–1995 Equality Struggles",
    "overarchingEnquiry": "How did campaigning, total war, migration, nuclear anxiety, and grassroots solidarity transform rights and daily life in modern Britain?",
    "textbookPdf": "/pdfs/post_war_britain_textbook.pdf",
    "workbookPdf": "/pdfs/post_war_britain_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Votes for Women: Suffragists, Suffragettes & The 1918 Act",
        "enquiryQuestion": "Were constitutional Suffragists (NUWSS), militant Suffragettes (WSPU), or women’s WWI war work most effective in winning the vote?",
        "disciplinaryFocus": "Causal Weighing & Campaign Effectiveness",
        "sources": "NUWSS Constitutional Petitions; WSPU \"Deeds Not Words\" Banner; 1913 Cat and Mouse Act Poster; Representation of the People Act (1918)",
        "keyFigure": "Millicent Fawcett & Emmeline Pankhurst",
        "figureRole": "Leader of the NUWSS & Founder of the WSPU",
        "vocabulary": [
          "Suffragists (NUWSS)",
          "Suffragettes (WSPU)",
          "Deeds Not Words",
          "Cat and Mouse Act (1913)",
          "Munitionettes",
          "1918 Representation Act"
        ]
      },
      {
        "num": 2,
        "title": "1945: Building the Welfare State & The NHS",
        "enquiryQuestion": "Why did the British public reject Churchill in 1945 in favour of Labour’s universal Welfare State?",
        "disciplinaryFocus": "Causation & Social Transformation",
        "sources": "Beveridge Report (\"Five Giants\", 1942); 1948 Ministry of Health NHS leaflets; Aneurin Bevan speeches",
        "keyFigure": "Aneurin Bevan & Clement Attlee",
        "figureRole": "Minister of Health (Architect of NHS) & Prime Minister",
        "vocabulary": [
          "Welfare State",
          "NHS",
          "Beveridge Report",
          "Five Giants",
          "Nationalisation",
          "Post-War Consensus"
        ]
      },
      {
        "num": 3,
        "title": "The Windrush Generation & Post-War Commonwealth Migration",
        "enquiryQuestion": "How did British immigration policy contrast with the lived experiences of arriving Caribbean citizens?",
        "disciplinaryFocus": "Historical Perspectives & Diversity of Experience",
        "sources": "HMT Empire Windrush passenger manifest (June 1948); British Nationality Act 1948; Contemporary newsreels and housing signs",
        "keyFigure": "Sam King MBE",
        "figureRole": "RAF Veteran, Windrush Passenger & First Black Mayor of Southwark",
        "vocabulary": [
          "Windrush",
          "British Nationality Act 1948",
          "Colour Bar",
          "Commonwealth",
          "Repatriation",
          "Immigration Act 1971"
        ]
      },
      {
        "num": 4,
        "title": "The 1963 Bristol Bus Boycott & British Civil Rights",
        "enquiryQuestion": "How did the Bristol Bus Boycott directly catalyse Britain’s 1965 Race Relations Act?",
        "disciplinaryFocus": "Historical Significance & Grassroots Direct Action",
        "sources": "Bristol Omnibus Company employment records; Paul Stephenson press interviews (1963); Hansard Race Relations Act 1965",
        "keyFigure": "Paul Stephenson OBE & Roy Hackett",
        "figureRole": "Civil Rights Leaders & Boycott Organisers",
        "vocabulary": [
          "Bristol Bus Boycott",
          "Colour Bar",
          "Race Relations Act 1965",
          "Direct Action",
          "Grassroots Protest",
          "Civil Rights"
        ]
      },
      {
        "num": 5,
        "title": "The Cold War on the Home Front: Nuclear Anxiety & Popular Culture",
        "enquiryQuestion": "How did the threat of nuclear war shape British protest movements, government civil defence, and popular culture?",
        "disciplinaryFocus": "Social & Cultural Impact Analysis",
        "sources": "CND Aldermaston March Photographs (1958); Protect and Survive Government Booklet (1980); Greenham Common Women’s Peace Camp Records (1981–83); BBC Threads (1984)",
        "keyFigure": "Bertrand Russell & Greenham Common Campaigners",
        "figureRole": "Founding President of CND & Anti-Nuclear Peace Activists",
        "vocabulary": [
          "CND (1958)",
          "Aldermaston Marches",
          "Four-Minute Warning",
          "Protect and Survive",
          "Greenham Common",
          "Nuclear Deterrence"
        ]
      },
      {
        "num": 6,
        "title": "Equal Pay, LGBTQ+, Unions & Disability (1967–1995)",
        "enquiryQuestion": "How did grassroots protest win equal pay, LGBTQ+, union, and disability rights (1967–1995)?",
        "disciplinaryFocus": "Causal Significance & Grassroots Solidarity",
        "sources": "Ford Dagenham Assembly Plant (1973); Sexual Offences Act 1967; Jayaben Desai Grunwick Speech (1976); Coal Not Dole Solidarity Rally (1984); Disability Discrimination Act 1995",
        "keyFigure": "Barbara Castle MP, Jayaben Desai & Mark Ashton",
        "figureRole": "Employment Secretary, Grunwick Strike Leader & LGSM Co-Founder",
        "vocabulary": [
          "Equal Pay Act 1970",
          "Decriminalisation (1967)",
          "Section 28",
          "Flying Picket",
          "LGSM Solidarity",
          "Social Model of Disability"
        ]
      }
    ]
  },
  "us_civil_rights": {
    "unitId": "us_civil_rights",
    "yearGroup": "Key Stage 3 (Year 9)",
    "keyStage": "KS3",
    "title": "US Civil Rights & Global Protest (1954–1968)",
    "subtitle": "Jim Crow, Montgomery, Student Sit-Ins, Birmingham, Selma, Black Power & Britain’s 1963 Bristol Bus Boycott",
    "overarchingEnquiry": "How did ordinary campaigners break segregation in the USA—and how far did their struggle reshape protest across the Atlantic?",
    "textbookPdf": "/pdfs/us_civil_rights_textbook.pdf",
    "workbookPdf": "/pdfs/us_civil_rights_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Jim Crow, Brown v. Board and Emmett Till (1954–1955)",
        "enquiryQuestion": "Why was segregation so hard to break, and why did 1954–55 spark mass anger?",
        "disciplinaryFocus": "Law vs Lived Reality & Visual Source Halo",
        "sources": "Russell Lee Oklahoma Water Cooler (1939); Brown v. Board Opinion (1954); Mose Wright Trial Testimony (1955)",
        "keyFigure": "Thurgood Marshall & Mamie Till-Mobley",
        "figureRole": "NAACP Chief Counsel & Activist Mother",
        "vocabulary": [
          "Jim Crow Laws",
          "Segregation",
          "NAACP",
          "Brown v. Board",
          "Lynching",
          "White Citizens’ Councils"
        ]
      },
      {
        "num": 2,
        "title": "Montgomery and the Little Rock Nine (1955–1957)",
        "enquiryQuestion": "How did a city bus boycott and nine teenagers force Washington to intervene?",
        "disciplinaryFocus": "Myth Refutation & Federal Intervention",
        "sources": "Federal Court Exhibit A Bus 2857 Seating Plan (1956); MIA Boycott Flyer; Eisenhower Little Rock Speech (1957)",
        "keyFigure": "Rosa Parks & Martin Luther King Jr.",
        "figureRole": "Montgomery NAACP Secretary & MIA Spokesman",
        "vocabulary": [
          "Bus Boycott",
          "Jo Ann Robinson",
          "Browder v. Gayle",
          "Little Rock Nine",
          "Orval Faubus",
          "101st Airborne"
        ]
      },
      {
        "num": 3,
        "title": "Sit-Ins and Freedom Rides (1960–1961)",
        "enquiryQuestion": "Why did students and young activists transform the pace of civil rights protest?",
        "disciplinaryFocus": "Spatial Route Mapping & Direct Action",
        "sources": "Durham Woolworth Sit-In Photo (1960); SNCC Rules of Protest; Core Freedom Riders Anniston Ruins (1961)",
        "keyFigure": "Ella Baker & Diane Nash",
        "figureRole": "SNCC Mentor & Nashville Student Leader",
        "vocabulary": [
          "Sit-In",
          "SNCC",
          "Ella Baker",
          "CORE",
          "Freedom Rides",
          "Parchman Farm"
        ]
      },
      {
        "num": 4,
        "title": "Birmingham and the March on Washington (1963)",
        "enquiryQuestion": "How did children, television, and 250,000 marchers force a federal Civil Rights Bill?",
        "disciplinaryFocus": "Causal Escalation & Moral Crisis",
        "sources": "Letter from Birmingham Jail (16 Apr 1963); Kelly Ingram Park Dogs Photo; March on Washington Crowd",
        "keyFigure": "Fred Shuttlesworth & Lyndon B. Johnson",
        "figureRole": "Birmingham Pastor & 36th US President",
        "vocabulary": [
          "Project C",
          "Bull Connor",
          "Children’s Crusade",
          "March on Washington",
          "Filibuster",
          "Civil Rights Act 1964"
        ]
      },
      {
        "num": 5,
        "title": "Freedom Summer, Selma and the Vote (1964–1965)",
        "enquiryQuestion": "Why was winning the vote even harder than passing the 1964 Civil Rights Act?",
        "disciplinaryFocus": "Law vs Danger Tracking & Voting Rights",
        "sources": "DOJ Edmund Pettus Bridge Photo (7 Mar 1965); Fannie Lou Hamer Testimony; Alice Irby Poll Tax Receipt (1966)",
        "keyFigure": "Fannie Lou Hamer & John Lewis",
        "figureRole": "MFDP Vice-Chair & SNCC Chairman",
        "vocabulary": [
          "Literacy Tests",
          "Freedom Summer",
          "Fannie Lou Hamer",
          "Bloody Sunday",
          "Voting Rights Act 1965",
          "Poll Tax"
        ]
      },
      {
        "num": 6,
        "title": "Malcolm X, Black Power and the North (1964–1968)",
        "enquiryQuestion": "Why did many Black Americans challenge non-violence after 1965?",
        "disciplinaryFocus": "Regional Paradox (South vs North) & Ideology",
        "sources": "MLK & Malcolm X at US Capitol (1964); Watts Uprising Photo; Kerner Commission Findings (1968)",
        "keyFigure": "Malcolm X & Stokely Carmichael",
        "figureRole": "Northern Spokesman & Black Power Leader",
        "vocabulary": [
          "Malcolm X",
          "De Facto Segregation",
          "Black Power",
          "Black Panther Party",
          "Kerner Commission",
          "Fair Housing Act 1968"
        ]
      },
      {
        "num": 7,
        "title": "Global Protest — Bristol, Britain and Mexico City (1963–1968)",
        "enquiryQuestion": "How far did US Civil Rights inspire—and connect with—protest beyond America?",
        "disciplinaryFocus": "Historians’ Debate & Transatlantic Agency",
        "sources": "Bristol University Student March Photo (1963); Claudia Jones Gazette; Mexico City Olympic Salute Plaque",
        "keyFigure": "Claudia Jones & Paul Stephenson",
        "figureRole": "Carnival Founder & Bristol Boycott Leader",
        "vocabulary": [
          "Colour Bar",
          "Claudia Jones",
          "Bristol Bus Boycott",
          "Paul Stephenson",
          "Race Relations Act 1965",
          "Olympic Salute 1968"
        ]
      }
    ]
  },
  "ks2_ww2": {
    "unitId": "ks2_ww2",
    "yearGroup": "Key Stage 2",
    "keyStage": "KS2",
    "title": "World War II & The Home Front (1933–1945)",
    "subtitle": "Outbreak, Evacuation, Pre-War Life, Kindertransport, Rescuers, The Blitz, Rationing, Women at War, Codebreakers, VE Day & The Windermere Children",
    "overarchingEnquiry": "How did ordinary families and children across Britain and Europe experience and survive the Second World War?",
    "textbookPdf": "/pdfs/ks2_ww2_textbook.pdf",
    "sowPdf": "/pdfs/ks2_ww2_scheme_of_work.pdf",
    "workbookPdf": "/pdfs/ks2_ww2_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Outbreak 1939 & Home Front Mobilisation",
        "enquiryQuestion": "Why did British families carry gas masks and black out windows in 1939?",
        "disciplinaryFocus": "Cause & Consequence / Preparing the Home Front",
        "sources": "IWM Classroom Gas Mask Drill (1939); Chamberlain 3 September Wireless Broadcast",
        "keyFigure": "Neville Chamberlain",
        "figureRole": "Prime Minister of the United Kingdom (1937–1940)",
        "vocabulary": [
          "Home Front",
          "Blackout",
          "Gas Mask",
          "ARP Warden"
        ]
      },
      {
        "num": 2,
        "title": "Operation Pied Piper & British Evacuation",
        "enquiryQuestion": "What was it like for evacuated children to be sent away in 1939?",
        "disciplinaryFocus": "Similarity & Difference / Diversity of Experience",
        "sources": "IWM Station Departure Photo; 1939 Evacuation Map & Luggage Label",
        "keyFigure": "City Evacuees & Rural Host Families",
        "figureRole": "1.5 Million Children & Mothers in Operation Pied Piper",
        "vocabulary": [
          "Evacuee",
          "Operation Pied Piper",
          "Billeting Officer",
          "Reception Area"
        ]
      },
      {
        "num": 3,
        "title": "Pre-War Jewish Life & Rights Lost (1933–1938)",
        "enquiryQuestion": "How were Jewish children’s everyday rights taken away in Nazi Germany?",
        "disciplinaryFocus": "Change & Continuity / Humanising the Past",
        "sources": "1935 Jewish Boys’ Football Team Photo; c. 1935–1937 Anti-Jewish Exclusion Sign (\"Jews are not served here\") & Nov 1938 School Ban",
        "keyFigure": "European Jewish Families of the 1930s",
        "figureRole": "Settled Neighbours, Pupils & Citizens Before 1939",
        "vocabulary": [
          "Prejudice",
          "Citizenship",
          "Nuremberg Laws",
          "Kristallnacht"
        ]
      },
      {
        "num": 4,
        "title": "One Small Suitcase — The Kindertransport (1938–1939)",
        "enquiryQuestion": "How did 10,000 Kindertransport children travel alone to safety in Britain?",
        "disciplinaryFocus": "Historical Significance & Primary Testimony",
        "sources": "Harwich Arrival Photo (Dec 1938); Vera Löwyová's (Vera Schaufeld) Doll, Diary & Route Map",
        "keyFigure": "Vera Löwyová (later Vera Schaufeld)",
        "figureRole": "Nine-Year-Old Kindertransport Refugee from Prague",
        "vocabulary": [
          "Refugee",
          "Kindertransport",
          "Unaccompanied",
          "Guarantor"
        ]
      },
      {
        "num": 5,
        "title": "Rescuing 669 Children from Prague (1938–1939)",
        "enquiryQuestion": "How did ordinary volunteers rescue 669 children from Prague before war began?",
        "disciplinaryFocus": "Moral Courage & Individual Agency",
        "sources": "Nicholas Winton's Prague Scrapbook & Foster Cards; Prague Station Photos",
        "keyFigure": "Sir Nicholas Winton & Trevor Chadwick",
        "figureRole": "Volunteer Organisers of the Czech Kindertransport",
        "vocabulary": [
          "Upstander",
          "Bystander",
          "Visa",
          "Humanitarian"
        ]
      },
      {
        "num": 6,
        "title": "The Blitz & Air Raid Shelters (1940–1941)",
        "enquiryQuestion": "How did British families keep safe when bombs fell during the Blitz?",
        "disciplinaryFocus": "Cause & Consequence / Community Resilience",
        "sources": "Garden Anderson Shelter Photo; Underground Tube Shelterers & Blitz Map",
        "keyFigure": "Auxiliary Firefighters & ARP Wardens",
        "figureRole": "Civil Defence Volunteers Across Bombed British Cities",
        "vocabulary": [
          "The Blitz",
          "Anderson Shelter",
          "Morrison Shelter",
          "Incendiary Bomb"
        ]
      },
      {
        "num": 7,
        "title": "Dig for Victory & Wartime Rationing (1940–1945)",
        "enquiryQuestion": "Why did Britain ration food and ask families to ‘Dig for Victory’?",
        "disciplinaryFocus": "Cause & Consequence / Fair Shares on the Home Front",
        "sources": "1940 Ministry of Food Ration Books; \"Dig for Victory\" Poster & Convoy Map",
        "keyFigure": "Lord Woolton",
        "figureRole": "Minister of Food (1940–1943)",
        "vocabulary": [
          "Rationing",
          "Coupon",
          "Convoy",
          "Allotment"
        ]
      },
      {
        "num": 8,
        "title": "Women at War (1941–1945)",
        "enquiryQuestion": "How did women’s work on farms and in factories keep Britain fighting?",
        "disciplinaryFocus": "Social Change & Wartime Contribution",
        "sources": "Women's Land Army Watercolour & Poster; Munitions & Aircraft Factory Photos",
        "keyFigure": "Land Girls, Lumberjills & Canary Girls",
        "figureRole": "Conscripted & Volunteer Women Across Wartime Britain",
        "vocabulary": [
          "Conscription",
          "Munitions",
          "Women's Land Army",
          "Lumberjills"
        ]
      },
      {
        "num": 9,
        "title": "Secret Codebreakers & Bletchley Park (1941–1945)",
        "enquiryQuestion": "How did secret codebreakers at Bletchley Park help win the war?",
        "disciplinaryFocus": "Historical Significance / Science, Teamwork & Secrecy",
        "sources": "German Enigma Cipher Machine; Turing-Welchman Bombe Operated by Wrens",
        "keyFigure": "Alan Turing & The Women of Station X",
        "figureRole": "Mathematicians, Engineers & Wrens at Bletchley Park",
        "vocabulary": [
          "Cipher",
          "Enigma",
          "Bombe",
          "Official Secrets Act"
        ]
      },
      {
        "num": 10,
        "title": "VE Day, Rebuilding Britain & Remembrance (1945)",
        "enquiryQuestion": "Why did VE Day bring both street parties and sadness across Britain?",
        "disciplinaryFocus": "Historical Interpretation / Rebuilding & Remembrance",
        "sources": "Trafalgar Square Crowd & Battersea Children Photos (8 May 1945); Cenotaph",
        "keyFigure": "Winston Churchill",
        "figureRole": "Wartime Prime Minister of the United Kingdom (1940–1945)",
        "vocabulary": [
          "VE Day",
          "Unconditional Surrender",
          "VJ Day",
          "Remembrance"
        ]
      },
      {
        "num": 11,
        "title": "After the War — The Windermere Children (1945)",
        "enquiryQuestion": "How did 300 child survivors rebuild their lives by Lake Windermere?",
        "disciplinaryFocus": "Post-War Recovery, Oral History & Historical Fiction",
        "sources": "Calgarth Estate Archive Photos (Aug 1945); Tom Palmer's After the War",
        "keyFigure": "Arek Hersh, Ben Helfgott & Marie Paneth",
        "figureRole": "Child Survivors & Care Staff at Calgarth Estate ('45 Aid Society)",
        "vocabulary": [
          "Liberation",
          "Sanctuary",
          "Rehabilitation",
          "Testimony"
        ]
      }
    ]
  },
  "ks2_romans": {
    "unitId": "ks2_romans",
    "yearGroup": "Key Stage 2",
    "keyStage": "KS2",
    "title": "The Romans in Britain — Invasion, Resistance & Legacy (55 BC–AD 410)",
    "subtitle": "Iron Age Hillforts & Roundhouses, Emperor Claudius's AD 43 Invasion, Queen Boudicca's Iceni Rebellion, Hadrian's Wall & Diverse Soldiers, Roman Towns & Baths, and Rome's Lasting Legacy",
    "overarchingEnquiry": "How did the Roman Empire conquer Britain and change life on our island forever?",
    "textbookPdf": "/pdfs/ks2_romans_textbook.pdf",
    "sowPdf": "/pdfs/ks2_romans_scheme_of_work.pdf",
    "workbookPdf": "/pdfs/ks2_romans_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Celtic Britain Before the Romans (c. 500 BC – AD 43)",
        "enquiryQuestion": "Who were the Iron Age Celts, and how did they live before the Roman legions arrived?",
        "disciplinaryFocus": "Evidential Understanding & Challenging Stereotypes",
        "sources": "Maiden Castle Ramparts (Dorset); Butser Roundhouse; Snettisham Great Torc; Battersea Shield",
        "keyFigure": "Iron Age Celtic Craftworkers & Druids",
        "figureRole": "Tribal Communities of Pre-Roman Britain (Iceni, Catuvellauni, Brigantes)",
        "vocabulary": [
          "Tribe",
          "Hillfort",
          "Roundhouse",
          "Wattle and Daub",
          "Torc",
          "Druids"
        ]
      },
      {
        "num": 2,
        "title": "Why Did Emperor Claudius Invade Britain in AD 43?",
        "enquiryQuestion": "Why did Emperor Claudius send 40,000 Roman soldiers and war elephants across the sea in AD 43?",
        "disciplinaryFocus": "Causation & Military Motivation",
        "sources": "Berlin Marble Bust of Claudius; Richborough Fort; Testudo Formation; Cassius Dio Book 60",
        "keyFigure": "Emperor Claudius & Caratacus",
        "figureRole": "Roman Emperor (AD 41–54) & Catuvellauni Resistance Leader",
        "vocabulary": [
          "Emperor",
          "Legionary",
          "Auxiliary",
          "Testudo",
          "Scutum",
          "Province"
        ]
      },
      {
        "num": 3,
        "title": "Boudicca's Rebellion — Why Did the Iceni Rise Up? (AD 60–61)",
        "enquiryQuestion": "Why did Queen Boudicca lead a huge rebellion against Rome in AD 60, and why did it fail?",
        "disciplinaryFocus": "Cause, Consequence & Source Provenance",
        "sources": "Tacitus Annals 14.31; Colchester Roman Wall; Red Burnt Destruction Layer; London Wall",
        "keyFigure": "Queen Boudicca of the Iceni",
        "figureRole": "Leader of the AD 60–61 British Uprising Against Rome",
        "vocabulary": [
          "Rebellion",
          "Ally",
          "Iceni",
          "Governor",
          "Destruction Layer",
          "Bias"
        ]
      },
      {
        "num": 4,
        "title": "Hadrian's Wall & Diverse Soldiers on the Frontier (AD 122–400)",
        "enquiryQuestion": "Why did Emperor Hadrian build a 73-mile stone wall across northern Britain, and who guarded it?",
        "disciplinaryFocus": "Similarity, Difference & Diverse Frontier Voices",
        "sources": "Claudia Severa Vindolanda Tablet 291; Milecastle 39 & Housesteads Fort; Tombstone of Regina (Arbeia)",
        "keyFigure": "Emperor Hadrian, Claudia Severa, Regina & Barates",
        "figureRole": "Officer's Wife at Vindolanda, Frontier Builders & Multicultural Couple at South Shields",
        "vocabulary": [
          "Frontier",
          "Milecastle",
          "Garrison",
          "Vindolanda Tablets",
          "Moorish",
          "Aramaic"
        ]
      },
      {
        "num": 5,
        "title": "Life in Roman Towns — Roads, Baths & Villas",
        "enquiryQuestion": "How did Roman roads, bathhouses, and stone towns transform everyday life in Britain?",
        "disciplinaryFocus": "Change & Continuity (Town vs. Countryside)",
        "sources": "Blackstone Edge Roman Road; Great Bath & Lead Curse Tablet (Aquae Sulis); Fishbourne & Chedworth Hypocaust",
        "keyFigure": "Romano-British Citizens & Rural Farmers",
        "figureRole": "Townspeople of Aquae Sulis & Countryside Roundhouse Communities",
        "vocabulary": [
          "Camber",
          "Forum",
          "Basilica",
          "Aqueduct",
          "Hypocaust",
          "Mosaic"
        ]
      },
      {
        "num": 6,
        "title": "Farewell to the Legions — What Was Rome's Lasting Legacy? (AD 410 & Beyond)",
        "enquiryQuestion": "Why did the Roman army leave Britain around AD 410, and what did the Romans leave behind for us today?",
        "disciplinaryFocus": "Historical Significance & Long-Term Legacy",
        "sources": "Gold Solidus of Honorius & Zosimus 6.10 (AD 410); Hoxne & Mildenhall Hoards; York Multangular Tower",
        "keyFigure": "Emperor Honorius",
        "figureRole": "Western Roman Emperor Who Told British Towns to Defend Themselves (AD 410)",
        "vocabulary": [
          "Hoard",
          "Legacy",
          "Castra",
          "Latin",
          "Roman Numerals",
          "Calendar"
        ]
      }
    ]
  },
  "ks1_toys_homes_seaside": {
    "unitId": "ks1_toys_homes_seaside",
    "yearGroup": "Year 1 (Ages 5–6)",
    "keyStage": "KS1",
    "title": "Toys, Homes & Seaside Holidays",
    "subtitle": "Me & Growing Up, Toys Long Ago, Wood/Tin/Plastic, Inside Old Homes, Seaside Holidays, and Living-Memory Detectives",
    "overarchingEnquiry": "How have toys, homes, and seaside holidays changed since Grandma and Grandad were young?",
    "textbookPdf": "/pdfs/ks1_toys_homes_seaside/ks1_toys_homes_seaside_storybook.pdf",
    "sowPdf": "/pdfs/ks1_toys_homes_seaside/ks1_toys_homes_seaside_teacher_quick_card.pdf",
    "workbookPdf": "/pdfs/ks1_toys_homes_seaside/ks1_toys_homes_seaside_floorbook_topic_pack.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "How Have I Changed?",
        "enquiryQuestion": "How have I changed since I was a baby?",
        "disciplinaryFocus": "Then & Now",
        "vocabulary": [
          "past",
          "present"
        ]
      },
      {
        "num": 2,
        "title": "Toys From Long Ago",
        "enquiryQuestion": "What toys did children play with long ago?",
        "disciplinaryFocus": "Old Picture",
        "vocabulary": [
          "toy",
          "old"
        ]
      },
      {
        "num": 3,
        "title": "Wood, Tin & Plastic",
        "enquiryQuestion": "How can we tell an old toy from a new toy?",
        "disciplinaryFocus": "Spot the Clue",
        "vocabulary": [
          "material",
          "plastic"
        ]
      },
      {
        "num": 4,
        "title": "Inside Old Homes",
        "enquiryQuestion": "How were homes different long ago?",
        "disciplinaryFocus": "What Changed?",
        "vocabulary": [
          "kettle",
          "phone"
        ]
      },
      {
        "num": 5,
        "title": "Seaside Holidays!",
        "enquiryQuestion": "How were seaside trips different long ago?",
        "disciplinaryFocus": "Then & Now",
        "vocabulary": [
          "seaside",
          "holiday"
        ]
      },
      {
        "num": 6,
        "title": "Living-Memory Detective!",
        "enquiryQuestion": "How do we know about toys and homes long ago?",
        "disciplinaryFocus": "Why It Matters",
        "vocabulary": [
          "memory",
          "past"
        ]
      }
    ]
  },
  "ks1_local_history_doorstep": {
    "unitId": "ks1_local_history_doorstep",
    "yearGroup": "Year 1 (Ages 5–6)",
    "keyStage": "KS1",
    "title": "History on Our Doorstep (Local Clues & Royal Postboxes)",
    "subtitle": "Our Street Long Ago, Royal Red Postboxes (VR–CIIIR), 1894 Schools & Slates, Maps & Stone Dates, Town Travel, and Our Town’s Story",
    "overarchingEnquiry": "What clues on our local streets show how our town changed over time?",
    "textbookPdf": "/pdfs/ks1_local_history_doorstep/ks1_local_history_doorstep_storybook.pdf",
    "sowPdf": "/pdfs/ks1_local_history_doorstep/ks1_local_history_doorstep_teacher_quick_card.pdf",
    "workbookPdf": "/pdfs/ks1_local_history_doorstep/ks1_local_history_doorstep_floorbook_topic_pack.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Our Street Long Ago",
        "enquiryQuestion": "What clues show our street changed over time?",
        "disciplinaryFocus": "Then & Now",
        "vocabulary": [
          "local",
          "change"
        ]
      },
      {
        "num": 2,
        "title": "Royal Red Postboxes",
        "enquiryQuestion": "How do red postboxes tell us their age?",
        "disciplinaryFocus": "Spot the Clue",
        "vocabulary": [
          "cypher",
          "local"
        ]
      },
      {
        "num": 3,
        "title": "Schools Long Ago",
        "enquiryQuestion": "How was school different over 120 years ago?",
        "disciplinaryFocus": "What Changed?",
        "vocabulary": [
          "slate",
          "change"
        ]
      },
      {
        "num": 4,
        "title": "Maps & Stone Dates",
        "enquiryQuestion": "How do old maps and stone dates tell stories?",
        "disciplinaryFocus": "Spot the Clue",
        "vocabulary": [
          "map",
          "plaque"
        ]
      },
      {
        "num": 5,
        "title": "Buses, Boats & Trains",
        "enquiryQuestion": "How did travel around towns change over time?",
        "disciplinaryFocus": "Then & Now",
        "vocabulary": [
          "canal",
          "change"
        ]
      },
      {
        "num": 6,
        "title": "Our Town’s Story!",
        "enquiryQuestion": "How can we share our town’s history story?",
        "disciplinaryFocus": "Why It Matters",
        "vocabulary": [
          "plaque",
          "local"
        ]
      }
    ]
  },
  "ks1_castles_and_monarchs": {
    "unitId": "ks1_castles_and_monarchs",
    "yearGroup": "Year 1 (Ages 5–6)",
    "keyStage": "KS1",
    "title": "Castles, Kings & Queens (1066–Today)",
    "subtitle": "Mottes & White Tower, Moats & Towers, Inside a Castle Home, Queens Long Ago, Modern Monarchs & Celebrations, and Castles vs Palaces",
    "overarchingEnquiry": "How did castles and royal homes change from stone towers to bright palaces?",
    "textbookPdf": "/pdfs/ks1_castles_and_monarchs/ks1_castles_and_monarchs_storybook.pdf",
    "sowPdf": "/pdfs/ks1_castles_and_monarchs/ks1_castles_and_monarchs_teacher_quick_card.pdf",
    "workbookPdf": "/pdfs/ks1_castles_and_monarchs/ks1_castles_and_monarchs_floorbook_topic_pack.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Why Build a Castle?",
        "enquiryQuestion": "Why did kings build castles long ago?",
        "disciplinaryFocus": "Why It Happened",
        "vocabulary": [
          "castle",
          "motte"
        ]
      },
      {
        "num": 2,
        "title": "Moats & Tall Towers",
        "enquiryQuestion": "What parts made a stone castle strong?",
        "disciplinaryFocus": "Spot the Clue",
        "vocabulary": [
          "moat",
          "castle"
        ]
      },
      {
        "num": 3,
        "title": "Inside a Castle Home",
        "enquiryQuestion": "What was life like inside a busy castle?",
        "disciplinaryFocus": "Then & Now",
        "vocabulary": [
          "feast",
          "castle"
        ]
      },
      {
        "num": 4,
        "title": "Queens Long Ago",
        "enquiryQuestion": "Who were two famous Queens from long ago?",
        "disciplinaryFocus": "Special People",
        "vocabulary": [
          "monarch",
          "crown"
        ]
      },
      {
        "num": 5,
        "title": "Monarchs Today!",
        "enquiryQuestion": "Who are our modern monarchs and how do we celebrate?",
        "disciplinaryFocus": "Why It Matters",
        "vocabulary": [
          "crown",
          "monarch"
        ]
      },
      {
        "num": 6,
        "title": "Castles & Palaces",
        "enquiryQuestion": "How do castles and palaces compare today?",
        "disciplinaryFocus": "Then & Now",
        "vocabulary": [
          "palace",
          "castle"
        ]
      }
    ]
  },
  "ks1_great_fire_of_london": {
    "unitId": "ks1_great_fire_of_london",
    "yearGroup": "Year 2 (Ages 6–7)",
    "keyStage": "KS1",
    "title": "The Great Fire of London (1666)",
    "subtitle": "London Long Ago, Pudding Lane, Samuel Pepys’s Secret Diary, Buckets & Firebreaks, Rebuilding in Brick, and The Monument Today",
    "overarchingEnquiry": "Why did a tiny bakery fire burn down so much of London — and how did London change after?",
    "textbookPdf": "/pdfs/ks1_great_fire_of_london/ks1_great_fire_of_london_storybook.pdf",
    "sowPdf": "/pdfs/ks1_great_fire_of_london/ks1_great_fire_of_london_teacher_quick_card.pdf",
    "workbookPdf": "/pdfs/ks1_great_fire_of_london/ks1_great_fire_of_london_floorbook_topic_pack.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "London Long Ago (1666)",
        "enquiryQuestion": "What was London like before the fire?",
        "disciplinaryFocus": "Then & Now",
        "vocabulary": [
          "timber",
          "spread",
          "bakery"
        ]
      },
      {
        "num": 2,
        "title": "A Spark in Pudding Lane",
        "enquiryQuestion": "Why did the fire spread so fast?",
        "disciplinaryFocus": "Why It Happened",
        "vocabulary": [
          "bakery",
          "spread",
          "timber"
        ]
      },
      {
        "num": 3,
        "title": "Samuel Pepys’s Secret Diary",
        "enquiryQuestion": "How do we know what happened in 1666?",
        "disciplinaryFocus": "Diary Clue",
        "vocabulary": [
          "diary",
          "spread"
        ]
      },
      {
        "num": 4,
        "title": "Buckets, Hooks & Firebreaks!",
        "enquiryQuestion": "How did people try to stop the Great Fire?",
        "disciplinaryFocus": "Then & Now",
        "vocabulary": [
          "firebreak",
          "spread"
        ]
      },
      {
        "num": 5,
        "title": "Rebuilding a Brick City",
        "enquiryQuestion": "How did London change after the fire?",
        "disciplinaryFocus": "What Changed?",
        "vocabulary": [
          "brick",
          "timber"
        ]
      },
      {
        "num": 6,
        "title": "Remembering 1666",
        "enquiryQuestion": "How do we remember the Great Fire today?",
        "disciplinaryFocus": "Why It Matters",
        "vocabulary": [
          "monument",
          "brick"
        ]
      }
    ]
  },
  "ks1_nurses_who_changed_history": {
    "unitId": "ks1_nurses_who_changed_history",
    "yearGroup": "Year 2 (Ages 6–7)",
    "keyStage": "KS1",
    "title": "Nurses & Healers: Florence Nightingale & Mary Seacole (1854–1860)",
    "subtitle": "Old & New Hospitals, Florence Nightingale, Scutari Lamp & Rose Chart, Mary Seacole, The British Hotel, and Two Ways to Remember",
    "overarchingEnquiry": "How did Florence Nightingale and Mary Seacole help sick soldiers in different ways?",
    "textbookPdf": "/pdfs/ks1_nurses_who_changed_history/ks1_nurses_who_changed_history_storybook.pdf",
    "sowPdf": "/pdfs/ks1_nurses_who_changed_history/ks1_nurses_who_changed_history_teacher_quick_card.pdf",
    "workbookPdf": "/pdfs/ks1_nurses_who_changed_history/ks1_nurses_who_changed_history_floorbook_topic_pack.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Old & New Hospitals",
        "enquiryQuestion": "How were old hospitals different from today?",
        "disciplinaryFocus": "Then & Now",
        "vocabulary": [
          "hospital",
          "clean"
        ]
      },
      {
        "num": 2,
        "title": "Meet Florence Nightingale",
        "enquiryQuestion": "Who was Florence Nightingale and why did she travel?",
        "disciplinaryFocus": "Special People",
        "vocabulary": [
          "healer",
          "hospital"
        ]
      },
      {
        "num": 3,
        "title": "The Lamp at Scutari",
        "enquiryQuestion": "How did Florence make Scutari hospital better?",
        "disciplinaryFocus": "Why It Happened",
        "vocabulary": [
          "lamp",
          "clean"
        ]
      },
      {
        "num": 4,
        "title": "Meet Mary Seacole",
        "enquiryQuestion": "Who was Mary Seacole and where did she travel?",
        "disciplinaryFocus": "Special People",
        "vocabulary": [
          "doctress",
          "healer"
        ]
      },
      {
        "num": 5,
        "title": "The British Hotel",
        "enquiryQuestion": "How did Mary Seacole help soldiers in her own way?",
        "disciplinaryFocus": "Same & Different",
        "vocabulary": [
          "healer",
          "doctress"
        ]
      },
      {
        "num": 6,
        "title": "Two Ways to Remember",
        "enquiryQuestion": "How do we remember Florence and Mary today?",
        "disciplinaryFocus": "Why It Matters",
        "vocabulary": [
          "statue",
          "remember"
        ]
      }
    ]
  },
  "ks1_pioneers_flight_exploration": {
    "unitId": "ks1_pioneers_flight_exploration",
    "yearGroup": "Year 2 (Ages 6–7)",
    "keyStage": "KS1",
    "title": "Up, Up & Away! Pioneers of Flight & Exploration (1903–1969)",
    "subtitle": "1783 Balloon, Wright Brothers, Kitty Hawk 1903, Bessie Coleman 1921, Amelia Earhart 1932, and Apollo 11 Moon Landing 1969",
    "overarchingEnquiry": "How did brave inventors and pilots take humans from fields to the Moon in 66 years?",
    "textbookPdf": "/pdfs/ks1_pioneers_flight_exploration/ks1_pioneers_flight_exploration_storybook.pdf",
    "sowPdf": "/pdfs/ks1_pioneers_flight_exploration/ks1_pioneers_flight_exploration_teacher_quick_card.pdf",
    "workbookPdf": "/pdfs/ks1_pioneers_flight_exploration/ks1_pioneers_flight_exploration_floorbook_topic_pack.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Dreaming of Wings (1783)",
        "enquiryQuestion": "How did humans first float into the sky?",
        "disciplinaryFocus": "Then & Now",
        "vocabulary": [
          "flight",
          "inventor"
        ]
      },
      {
        "num": 2,
        "title": "The Wright Brothers",
        "enquiryQuestion": "How did the Wright brothers learn to build wings?",
        "disciplinaryFocus": "Why It Happened",
        "vocabulary": [
          "glider",
          "inventor"
        ]
      },
      {
        "num": 3,
        "title": "Twelve Seconds in 1903!",
        "enquiryQuestion": "What happened at Kitty Hawk in December 1903?",
        "disciplinaryFocus": "Why It Matters",
        "vocabulary": [
          "aeroplane",
          "pilot"
        ]
      },
      {
        "num": 4,
        "title": "Bessie Coleman (1921)",
        "enquiryQuestion": "How did Bessie Coleman break rules in the sky?",
        "disciplinaryFocus": "Special People",
        "vocabulary": [
          "pilot",
          "explore"
        ]
      },
      {
        "num": 5,
        "title": "Amelia Earhart (1932)",
        "enquiryQuestion": "How did Amelia Earhart fly across the ocean?",
        "disciplinaryFocus": "Same & Different",
        "vocabulary": [
          "explore",
          "aeroplane"
        ]
      },
      {
        "num": 6,
        "title": "Footprints on the Moon!",
        "enquiryQuestion": "How did humans reach the Moon in 1969?",
        "disciplinaryFocus": "Then & Now",
        "vocabulary": [
          "astronaut",
          "explore"
        ]
      }
    ]
  },
  "ks2_stone_to_iron_age": {
    "unitId": "ks2_stone_to_iron_age",
    "yearGroup": "Key Stage 2",
    "keyStage": "KS2",
    "title": "Stone Age to Iron Age Britain — Hunter-Gatherers to Hillforts (c. 800,000 BC–AD 43)",
    "subtitle": "Ice Age Flint & Sunken Doggerland, Neolithic Farming & Skara Brae, Stonehenge & Durrington Walls, Bronze Age & The Amesbury Archer, Must Farm ('Britain's Pompeii'), and Iron Age Celtic Hillforts",
    "overarchingEnquiry": "How did life in Britain transform from Ice Age hunter-gatherers to Neolithic farmers, Bronze Age metalworkers, and Iron Age hillfort tribes?",
    "textbookPdf": "/pdfs/ks2_stone_to_iron_age_textbook.pdf",
    "sowPdf": "/pdfs/ks2_stone_to_iron_age_scheme_of_work.pdf",
    "workbookPdf": "/pdfs/ks2_stone_to_iron_age_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Ice Age Hunters & Sunken Doggerland (c. 800,000–4000 BC)",
        "enquiryQuestion": "How did hunter-gatherers survive the Ice Age, and how did Britain become an island?",
        "disciplinaryFocus": "Archaeological Inference & Environmental Change",
        "sources": "Palaeolithic Flint Handaxe; Creswell Crags Cave; Cheddar Man; Star Carr Antler Mask & Doggerland Map",
        "keyFigure": "Cheddar Man & Star Carr Hunters",
        "figureRole": "Mesolithic Hunter-Gatherers of Somerset & Yorkshire (c. 9000–8300 BC)",
        "vocabulary": [
          "Prehistory",
          "Palaeolithic",
          "Flint Knapping",
          "Mesolithic",
          "Hunter-Gatherer",
          "Doggerland"
        ]
      },
      {
        "num": 2,
        "title": "The First Farmers & Skara Brae (c. 4000–2500 BC)",
        "enquiryQuestion": "How did farming change everyday life in Britain, and what did the storm uncover at Skara Brae?",
        "disciplinaryFocus": "Change & Continuity (Settled Village Life)",
        "sources": "Polished Stone Axe; Flint Sickle; West Kennet Long Barrow; Skara Brae Stone Dresser, Beds & Village",
        "keyFigure": "Villagers of Skara Brae",
        "figureRole": "Neolithic West Kennet Builders & Orkney Stone House Villagers (c. 3650–2500 BC)",
        "vocabulary": [
          "Neolithic",
          "Agriculture",
          "Domesticate",
          "Polished Stone Axe",
          "Skara Brae",
          "Long Barrow"
        ]
      },
      {
        "num": 3,
        "title": "Secrets of Stonehenge — Giant Stones & Winter Feasts (c. 3000–2200 BC)",
        "enquiryQuestion": "How and why did prehistoric communities build Stonehenge without wheels, cranes, or metal tools?",
        "disciplinaryFocus": "Historical Interpretation & Prehistoric Engineering",
        "sources": "Stonehenge Sarsen Trilithons & Heel Stone; RAF 1928 Aerial Henge Photo; Durrington Walls Houses",
        "keyFigure": "Stonehenge Engineers & Durrington Pilgrims",
        "figureRole": "Builders of the Sarsen Circle & Welsh Bluestone Ring (c. 3000–2500 BC)",
        "vocabulary": [
          "Henge",
          "Megalith",
          "Bluestone",
          "Sarsen",
          "Trilithon",
          "Solstice"
        ]
      },
      {
        "num": 4,
        "title": "Enter the Bronze Age — Beakers, Metal & The Amesbury Archer (c. 2500–1200 BC)",
        "enquiryQuestion": "Who was the Amesbury Archer, and how did bronze metalwork transform prehistoric Britain?",
        "disciplinaryFocus": "Scientific Archaeology & Technological Change",
        "sources": "Amesbury Archer Grave; Bell Beaker Pots; Two-Piece Bronze Axe Mould; Great Orme Mine; Mold Gold Cape",
        "keyFigure": "The Amesbury Archer",
        "figureRole": "Alpine-Born Early Bronze Age Traveller & Metalworker Near Stonehenge (c. 2300 BC)",
        "vocabulary": [
          "Beaker People",
          "Smelting",
          "Alloy",
          "Bronze",
          "Mould",
          "Isotope"
        ]
      },
      {
        "num": 5,
        "title": "\"Britain's Pompeii\" — Everyday Life at Must Farm (c. 1200–800 BC)",
        "enquiryQuestion": "What does the burnt stilt village at Must Farm reveal about everyday Bronze Age families?",
        "disciplinaryFocus": "Evidential Preservation & Challenging Stereotypes",
        "sources": "Must Farm Stilt Dig, Hafted Bronze Axes, Charred Pot & Eel Trap; Dover Boat; Rhyd-y-Gorse Shield",
        "keyFigure": "Bronze Age Fenland Families of Must Farm",
        "figureRole": "River-Stilt Carpenters, Weavers & Traders in Cambridgeshire (c. 850 BC)",
        "vocabulary": [
          "Stilt House",
          "Waterlogged",
          "Socketed Axe",
          "Loom",
          "Causeway",
          "Votive Offering"
        ]
      },
      {
        "num": 6,
        "title": "Iron Age Celts & Giant Hillforts — On the Eve of Rome (c. 800 BC–AD 43)",
        "enquiryQuestion": "How did iron tools, roundhouses, and giant hillforts shape Celtic Britain before the Romans arrived?",
        "disciplinaryFocus": "Similarity, Difference & Synoptic Comparison",
        "sources": "Stone-Bronze-Iron Diagram; Maiden Castle Ramparts; Butser Roundhouses; Snettisham Torc; Battersea Shield",
        "keyFigure": "Iron Age Celtic Blacksmiths & Tribal Elders",
        "figureRole": "Builders of Maiden Castle & Makers of Snettisham Gold (c. 800 BC–AD 43)",
        "vocabulary": [
          "Iron Ore",
          "Blacksmith",
          "Roundhouse",
          "Rotary Quern",
          "Hillfort",
          "Torc"
        ]
      }
    ]
  },
  "ks2_anglo_saxons_vikings": {
    "unitId": "ks2_anglo_saxons_vikings",
    "yearGroup": "Key Stage 2",
    "keyStage": "KS2",
    "title": "Anglo-Saxons & Vikings — Struggle for the Kingdom of England (AD 410–1066)",
    "subtitle": "North Sea Settlement, Sutton Hoo & Monasteries, Lindisfarne AD 793 & Longships, Alfred the Great & The Danelaw, Viking Jorvik, and Athelstan, Cnut & 1066",
    "overarchingEnquiry": "How did Anglo-Saxon kingdoms and Viking invaders struggle and unite to create the Kingdom of England between AD 410 and 1066?",
    "textbookPdf": "/pdfs/ks2_anglo_saxons_vikings_textbook.pdf",
    "sowPdf": "/pdfs/ks2_anglo_saxons_vikings_scheme_of_work.pdf",
    "workbookPdf": "/pdfs/ks2_anglo_saxons_vikings_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "After the Romans Left — Angles, Saxons & Jutes (c. AD 410–600)",
        "enquiryQuestion": "Who were the Angles, Saxons, and Jutes, and why did they cross the North Sea to settle in Britain after AD 410?",
        "disciplinaryFocus": "Cause & Consequence / Push & Pull Migration",
        "sources": "Nydam Oak Boat; West Stow Timber Hall & Weaving House; Bede Book I.15; Saucer Brooch & Urn",
        "keyFigure": "Anglo-Saxon Settlers & Cyning Rulers",
        "figureRole": "Builders of the Seven Kingdoms (Heptarchy)",
        "vocabulary": [
          "Angles, Saxons & Jutes",
          "Push & Pull",
          "Timber Hall",
          "Heptarchy",
          "Ceorl",
          "Pagan"
        ]
      },
      {
        "num": 2,
        "title": "Ship Burials & Monasteries — Sutton Hoo & Christian Monks (c. AD 597–750)",
        "enquiryQuestion": "What does the Sutton Hoo ship burial reveal about Anglo-Saxon kings, and how did Christianity change Britain?",
        "disciplinaryFocus": "Evidential Understanding & Archaeological Inference",
        "sources": "Sutton Hoo Mound 1, Helmet & Garnet Clasps; St Martin's Canterbury; Lindisfarne Gospels; Jarrow",
        "keyFigure": "King Raedwald, Edith Pretty, Basil Brown & Venerable Bede",
        "figureRole": "East Anglian Ruler, 1939 Excavators & Northumbrian Historian",
        "vocabulary": [
          "Ship Burial",
          "Garnet",
          "Missionary",
          "Monastery",
          "Vellum",
          "Illuminated"
        ]
      },
      {
        "num": 3,
        "title": "Fury of the Northmen — Lindisfarne & The Great Heathen Army (AD 793–878)",
        "enquiryQuestion": "Why did Viking raiders cross the sea from Scandinavia in AD 793, and how did the Great Heathen Army nearly conquer all England?",
        "disciplinaryFocus": "Cause, Consequence & Maritime Technology",
        "sources": "Anglo-Saxon Chronicle AD 793; Gokstad Longship; Lindisfarne Raider Stone; Cuerdale Silver Hoard",
        "keyFigure": "Monks of Lindisfarne, Ivar the Boneless & Halfdan",
        "figureRole": "Scholars of Holy Island & Commanders of the AD 865 Great Heathen Army",
        "vocabulary": [
          "Viking",
          "Clinker-Built",
          "Draught",
          "Monastery",
          "Great Heathen Army",
          "Hoard"
        ]
      },
      {
        "num": 4,
        "title": "Alfred the Great, Burhs & the Danelaw — Saving Wessex (AD 871–899)",
        "enquiryQuestion": "How did King Alfred save Wessex in AD 878, and why do historians call him 'Alfred the Great'?",
        "disciplinaryFocus": "Historical Significance & Leadership",
        "sources": "Athelney Marshes; Wareham Burh Ramparts; The Alfred Jewel; Anglo-Saxon Chronicle Manuscript",
        "keyFigure": "King Alfred the Great & King Guthrum",
        "figureRole": "King of Wessex (AD 871–899) & Baptised Ruler of the Danelaw",
        "vocabulary": [
          "Fyrd",
          "Burh",
          "Treaty",
          "Danelaw",
          "Chronicle",
          "Aestel"
        ]
      },
      {
        "num": 5,
        "title": "Life in Jorvik & the Danelaw — Were the Vikings Only Fierce Raiders? (c. AD 876–1000)",
        "enquiryQuestion": "What does archaeology from Jorvik (York) reveal about everyday Viking settlers, traders, and craftworkers?",
        "disciplinaryFocus": "Source Provenance & Challenging Stereotypes",
        "sources": "Coppergate Street & Helmet; Carved Antler Comb; Islamic Silver Dirhams; Tynwald / Gosforth Cross",
        "keyFigure": "Craftworkers, Merchants & Law-Speakers of Jorvik",
        "figureRole": "Anglo-Scandinavian Families of the Danelaw",
        "vocabulary": [
          "Jorvik",
          "Coppergate",
          "Dirham",
          "Thing",
          "Karl & Thrall",
          "Old Norse"
        ]
      },
      {
        "num": 6,
        "title": "Aethelflaed, Athelstan, Cnut & 1066 — Struggle for England (AD 900–1066)",
        "enquiryQuestion": "How did Anglo-Saxon and Viking rulers forge one united Kingdom of England — and why did it all change in 1066?",
        "disciplinaryFocus": "Unification, Change & Turning Points",
        "sources": "Aethelflaed Statue; Portrait of King Athelstan (c. AD 934); Cnut Liber Vitae; Bayeux Tapestry & Hastings",
        "keyFigure": "Aethelflaed, King Athelstan, King Cnut & Harold Godwinson",
        "figureRole": "Makers of United England & Defenders of 1066",
        "vocabulary": [
          "Unification",
          "Danegeld",
          "North Sea Empire",
          "Witan",
          "Housecarl",
          "Shield Wall"
        ]
      }
    ]
  },
  "ks2_ancient_egypt": {
    "unitId": "ks2_ancient_egypt",
    "yearGroup": "Key Stage 2",
    "keyStage": "KS2",
    "title": "Ancient Egypt — The River Nile, Pyramids, Pharaohs & The Afterlife (c. 3100–30 BC)",
    "subtitle": "River Cradles & The Nile, Giza Pyramids & Deir el-Medina, Scribes & Rosetta Stone, Mummification & Book of the Dead, Hatshepsut & Ramesses II, and Tutankhamun & Cleopatra",
    "overarchingEnquiry": "What were the greatest achievements of Ancient Egypt across 3,000 years beside the River Nile, and how can historians prove them?",
    "textbookPdf": "/pdfs/ks2_ancient_egypt_textbook.pdf",
    "sowPdf": "/pdfs/ks2_ancient_egypt_scheme_of_work.pdf",
    "workbookPdf": "/pdfs/ks2_ancient_egypt_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Four River Cradles & The Gift of the Nile — Why Did Ancient Egypt Flourish? (c. 3500–2700 BC)",
        "enquiryQuestion": "Where did the earliest river civilisations grow, and why did Ancient Egypt flourish beside the River Nile?",
        "disciplinaryFocus": "Chronology & Geographical Significance",
        "sources": "Mesopotamian Clay Cuneiform Tablet from Ancient Sumer; Tomb of Ipuy Wall Painting of an Egyptian Shaduf Gardener; Carved Siltstone Narmer Palette Showing Egypt’s Unification; Painted Wooden Tomb Model of a Nile River Boat with Oarsmen",
        "keyFigure": "King Narmer",
        "figureRole": "Founder of the First Dynasty & Unifier of Upper and Lower Egypt",
        "vocabulary": [
          "Civilisation",
          "Inundation",
          "Kemet",
          "Shaduf",
          "Papyrus"
        ]
      },
      {
        "num": 2,
        "title": "Pyramids of Giza & The Great Sphinx — How Were Giant Stone Tombs Built? (c. 2670–2500 BC)",
        "enquiryQuestion": "Why and how did Old Kingdom Egyptians build giant stone pyramids and the Great Sphinx at Giza?",
        "disciplinaryFocus": "Cause, Consequence & Historical Evidence",
        "sources": "Giant Stepped Core Limestone Blocks of Pharaoh Khufu’s Great Pyramid at Giza; Ancient Egyptian Metal Stone-Working Chisel Used by Masons; Carved Diorite Statue of Pharaoh Khafre Protected by the Horus Falcon; Painting of the Great Sphinx Half-Buried in Desert Sand at Giza",
        "keyFigure": "Pharaoh Khufu & Architect Imhotep",
        "figureRole": "Master Pyramid Pioneers of Saqqara & the Great Pyramid at Giza",
        "vocabulary": [
          "Pharaoh",
          "Pyramid",
          "Quarry",
          "Limestone",
          "Sphinx"
        ]
      },
      {
        "num": 3,
        "title": "Scribes, Hieroglyphs & Everyday Life — How Did Ordinary Egyptians Live? (c. 2500–1200 BC)",
        "enquiryQuestion": "How did everyday life differ across Egypt’s social pyramid, and how did historians finally crack hieroglyphs?",
        "disciplinaryFocus": "Similarity, Difference & Primary Sources",
        "sources": "The Rosetta Stone Carved in Three Scripts; Ancient Egyptian Medical Papyrus Scroll Written in Red and Black Ink; Glazed Blue Faience Senet Game Board and Playing Pieces; Pair of Woven Papyrus and Palm-Leaf Egyptian Sandals",
        "keyFigure": "Pharaoh Hatshepsut",
        "figureRole": "Female New Kingdom Pharaoh, Master Builder & Peaceful Red Sea Trader",
        "vocabulary": [
          "Vizier",
          "Scribe",
          "Hieroglyphs",
          "Senet",
          "Cartouche"
        ]
      },
      {
        "num": 4,
        "title": "Gods, Mummies & Weighing the Heart — What Did Egyptians Believe About Death? (c. 2000–1000 BC)",
        "enquiryQuestion": "What did Ancient Egyptians believe happened after death, and why did they make mummies?",
        "disciplinaryFocus": "Beliefs, Values & Source Inference",
        "sources": "Black & Gold Jackal Shrine Statue of Anubis; Set of Four Carved Limestone Canopic Jars; Protective Scarab Beetle Heart Amulet; Bright Blue Glazed Faience Shabti Servant Figurines",
        "keyFigure": "Pharaoh Ramesses II",
        "figureRole": "Chariot Commander at Kadesh, Peace-Maker & Monumental Builder (\"Ramesses the Great\")",
        "vocabulary": [
          "Polytheistic",
          "Mummification",
          "Natron",
          "Canopic Jars",
          "Shabti"
        ]
      },
      {
        "num": 5,
        "title": "Hatshepsut, Nefertiti & Ramesses II — Who Were Egypt's Mightiest New Kingdom Rulers? (c. 1500–1213 BC)",
        "enquiryQuestion": "What made Hatshepsut, Nefertiti, and Ramesses II three of Ancient Egypt's most remarkable New Kingdom rulers?",
        "disciplinaryFocus": "Historical Significance & Interpretations",
        "sources": "Red Granite Sphinx Statue of Female Pharaoh Hatshepsut; Painted Limestone Bust of Queen Nefertiti from Amarna; Colossal Carved Limestone Statue of Pharaoh Ramesses II; Baked Clay Tablet of the Kadesh Peace Treaty",
        "keyFigure": "Pharaoh Tutankhamun",
        "figureRole": "18th Dynasty Boy-Pharaoh Whose Nearly Intact Tomb Amazed the Modern World",
        "vocabulary": [
          "New Kingdom",
          "Expedition",
          "Frankincense",
          "Chariot",
          "Peace Treaty"
        ]
      },
      {
        "num": 6,
        "title": "Tutankhamun's Tomb & Cleopatra VII — How Did Ancient Egypt End & Live On? (1332–30 BC & AD 1922)",
        "enquiryQuestion": "Why did Tutankhamun's hidden tomb survive until 1922, and how did Cleopatra VII's reign end pharaonic Egypt?",
        "disciplinaryFocus": "Archaeological Discovery & Change Over Time",
        "sources": "Tutankhamun’s Gilded Wooden Throne from Tomb KV62; Ancient Marble Portrait Bust of Queen Cleopatra VII; Silver Coin Stamped with Queen Cleopatra VII’s Portrait & Greek Title; 1923 Photograph of Howard Carter Inspecting Tutankhamun’s Golden Shrine",
        "keyFigure": "Queen Cleopatra VII",
        "figureRole": "Multi-Lingual Scholar-Queen of Alexandria & Final Active Ruler of Pharaonic Egypt",
        "vocabulary": [
          "Valley of the Kings",
          "Excavation",
          "Sarcophagus",
          "Ptolemaic",
          "Dynasty"
        ]
      }
    ]
  },
  "ks2_ancient_greece": {
    "unitId": "ks2_ancient_greece",
    "yearGroup": "Key Stage 2",
    "keyStage": "KS2",
    "title": "Ancient Greece — City-States, Democracy, Myths & Lasting Legacy (c. 800–146 BC)",
    "subtitle": "Mountains & Sea Trade, Athens vs Sparta, Olympian Gods & Ancient Olympics, Marathon, Thermopylae & Salamis, Golden Age Theatre, Philosophy & Medicine, and Alexander & Lasting Legacy",
    "overarchingEnquiry": "How was life organised across Greek city-states, and how did Ancient Greek ideas shape the modern Western world?",
    "textbookPdf": "/pdfs/ks2_ancient_greece_textbook.pdf",
    "sowPdf": "/pdfs/ks2_ancient_greece_scheme_of_work.pdf",
    "workbookPdf": "/pdfs/ks2_ancient_greece_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Mountains, Islands & Rival Poleis — Why Was Ancient Greece Divided Into City-States? (c. 800–500 BC)",
        "enquiryQuestion": "Why did geography divide Ancient Greece into rival city-states, and what shared culture still united all Greeks?",
        "disciplinaryFocus": "Chronology & Geographical Causation",
        "sources": "Carved Stone Lion Gate at Bronze Age Mycenae; Ancient Greek Stone Inscription Carved in Capital Letters; Silver Athenian Tetradrachm Coin with Owl & Olive Sprig; Painted Attic Red-Figure Pottery Drinking Cup",
        "keyFigure": "Pericles of Athens",
        "figureRole": "Athenian Democratic Statesman, Orator & Patron of the Parthenon on the Acropolis",
        "vocabulary": [
          "Polis",
          "Acropolis",
          "Agora",
          "Alphabet",
          "Hellenes"
        ]
      },
      {
        "num": 2,
        "title": "Athens vs Sparta — Where Would You Rather Grow Up in Ancient Greece? (c. 508–430 BC)",
        "enquiryQuestion": "How did democratic Athens and warrior Sparta govern their cities differently, and whose lives were freer in each polis?",
        "disciplinaryFocus": "Similarity, Difference & Civic Comparison",
        "sources": "Inscribed Marble Portrait Bust of Athenian Leader Pericles; Broken Athenian Pottery Ostrakon Scratched with 'Cimon, Son of Miltiades'; Slotted Marble Kleroterion Machine for Picking Athenian Jurors by Lot; Hammered Bronze Corinthian Hoplite Warrior Helmet",
        "keyFigure": "King Leonidas & Themistocles",
        "figureRole": "Spartan Warrior-King of Thermopylae & Athenian Naval Architect of Victory at Salamis",
        "vocabulary": [
          "Democracy",
          "Ostrakon",
          "Kleroterion",
          "Metics",
          "Agoge"
        ]
      },
      {
        "num": 3,
        "title": "Mount Olympus, Myths & The Ancient Olympics — How Did Religion Shape Greek Life? (776–400 BC)",
        "enquiryQuestion": "How did belief in the Olympian gods inspire Greek temples, hero myths, and the Ancient Olympic Games?",
        "disciplinaryFocus": "Beliefs, Culture & Source Evidence",
        "sources": "Over-Life-Size Greek Bronze Statue of Zeus or Poseidon; Marble Statue Copy of Phidias's Giant Athena Parthenos Holding Nike; Black-Figure Greek Clay Amphora Showing Heracles Battling the Hydra; Black-Figure Prize Amphora Showing Barefoot Greek Sprinters Racing",
        "keyFigure": "Socrates",
        "figureRole": "Barefoot Athenian Philosopher & Pioneer of Question-Led Critical Thinking",
        "vocabulary": [
          "Mount Olympus",
          "Parthenon",
          "Oracle",
          "Sacred Truce",
          "Kotinos"
        ]
      },
      {
        "num": 4,
        "title": "Marathon, Thermopylae & Salamis — How Did Tiny City-States Defeat the Persian Empire? (490–479 BC)",
        "enquiryQuestion": "How did tiny, rival Greek city-states unite to defeat the mighty Persian Empire between 490 and 479 BC?",
        "disciplinaryFocus": "Cause, Consequence & Turning Points",
        "sources": "Black-Figure Greek Vase Showing Hoplite Warriors in Battle; Glazed Brick Palace Frieze of Persian Immortals Archers from Susa; Carved Marble Statue of a Crested Spartan Warrior Linked to Leonidas; Marble Portrait Bust of Athenian Naval Commander Themistocles",
        "keyFigure": "Aristotle",
        "figureRole": "Philosopher, Pioneer of Natural Science, Founder of the Lyceum & Tutor to Alexander",
        "vocabulary": [
          "Empire",
          "Hoplite",
          "Phalanx",
          "Trireme",
          "Strait"
        ]
      },
      {
        "num": 5,
        "title": "Theatre, Philosophy, Maths & Medicine — How Did Greek Thinkers Change Human Knowledge? (c. 460–322 BC)",
        "enquiryQuestion": "How did Ancient Greek playwrights, philosophers, doctors, and mathematicians transform human knowledge?",
        "disciplinaryFocus": "Significance & History of Ideas",
        "sources": "Ancient Greek Terracotta Theatre Mask Roundels with Open Mouths; Ancient Marble Portrait Head of Athenian Philosopher Socrates; Carved Marble Portrait Bust of Philosopher & Scientist Aristotle; Inscribed Marble Portrait Bust of Greek Physician Hippocrates of Kos",
        "keyFigure": "Hippocrates of Kos",
        "figureRole": "Greek Physician, Medical Teacher & \"Father of Clinical Medicine\"",
        "vocabulary": [
          "Amphitheatre",
          "Tragedy",
          "Comedy",
          "Philosopher",
          "Geometry"
        ]
      },
      {
        "num": 6,
        "title": "Alexander the Great & Our World Today — What Is Ancient Greece’s Lasting Legacy? (336–146 BC & Today)",
        "enquiryQuestion": "How did Alexander the Great spread Greek culture, and what is Ancient Greece’s lasting legacy in our world today?",
        "disciplinaryFocus": "Change, Continuity & Lasting Legacy",
        "sources": "Silver Tetradrachm Coin Showing Alexander Wearing Heracles’s Lion Skin; Architectural Diagram Comparing Greek Doric, Ionic & Corinthian Column Capitals; Hellenistic Bronze Statue of the Galloping Racehorse & Jockey of Artemision; Black-Figure Panathenaic Prize Amphora Celebrating Greek Athletic Competition",
        "keyFigure": "Alexander the Great",
        "figureRole": "King of Macedon, Unbeaten Commander & Founder of the Hellenistic World",
        "vocabulary": [
          "Macedon",
          "Hellenistic",
          "Alexandria",
          "Column",
          "Legacy"
        ]
      }
    ]
  },
  "ks2_early_islamic_baghdad": {
    "unitId": "ks2_early_islamic_baghdad",
    "yearGroup": "Key Stage 2",
    "keyStage": "KS2",
    "title": "Early Islamic Civilisation — Round City of Baghdad, Silk Roads & House of Wisdom (c. AD 750–1258)",
    "subtitle": "Caliph al-Mansur’s Round City, House of Wisdom & Paper, Al-Khwarizmi, Astrolabes & Hospitals, Silk Road Bazaars & Viking Dirhams, Geometric Art & Everyday Life, and Siege of 1258 & Global Legacy",
    "overarchingEnquiry": "Why was the Round City of Baghdad a world crossroads of trade, books, mathematics, and medicine around AD 900?",
    "textbookPdf": "/pdfs/ks2_early_islamic_baghdad_textbook.pdf",
    "sowPdf": "/pdfs/ks2_early_islamic_baghdad_scheme_of_work.pdf",
    "workbookPdf": "/pdfs/ks2_early_islamic_baghdad_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Crossroads of the World — Why Did Caliph al-Mansur Build the Round City of Baghdad? (AD 750–800)",
        "enquiryQuestion": "Why did Caliph al-Mansur build the Round City of Baghdad, and how did it compare with Britain around AD 900?",
        "disciplinaryFocus": "Chronology, Geography & Contrast With Britain c. AD 900",
        "sources": "Golden Dome and Geometric Tilework of the Dome of the Rock, Jerusalem; Marble Courtyard and Double Arches of the Great Mosque of Damascus; Bab al-Wastani — Surviving Medieval Abbasid Brick City Gate in Baghdad; Abbasid Gold Dinar Coin Minted Under Caliph Harun al-Rashid",
        "keyFigure": "Caliph Abu Ja'far al-Mansur",
        "figureRole": "Second Abbasid Caliph & Visionary Founder of the Round City of Baghdad",
        "vocabulary": [
          "Caliph",
          "Abbasid",
          "Canals",
          "Madinat al-Salam",
          "Anglo-Saxon"
        ]
      },
      {
        "num": 2,
        "title": "Inside the House of Wisdom — How Did Paper & Translators Rescue World Knowledge? (c. AD 800–1000)",
        "enquiryQuestion": "How did cheap paper and Baghdad’s House of Wisdom rescue and expand world knowledge?",
        "disciplinaryFocus": "Historical Significance & Cultural Exchange",
        "sources": "11th-Century Kufic Arabic Qur’an Page Written on Rag Paper With Gold Medallions; Medieval Arabic Manuscript Page From Translator Hunayn ibn Ishaq’s Medical Guide; Turquoise Tiled Domes of Samarkand — The Silk Road Oasis Where Paper-Making Spread West; Astronomer Abd al-Rahman al-Sufi’s Arabic Book of Fixed Stars — Orion Page",
        "keyFigure": "Caliph Harun al-Rashid & Queen Zubayda",
        "figureRole": "Fifth Abbasid Caliph & Royal Patroness of Scholars, Hospitals & Desert Water Engineering",
        "vocabulary": [
          "House of Wisdom",
          "Parchment",
          "Samarkand",
          "Translation Movement",
          "Patrons"
        ]
      },
      {
        "num": 3,
        "title": "Zero, Algebra, Astrolabes & Free Hospitals — What Did Golden Age Scientists Discover? (c. AD 820–1050)",
        "enquiryQuestion": "How did Golden Age mathematicians, astronomers, engineers, and doctors change world science forever?",
        "disciplinaryFocus": "Significance & History of Science",
        "sources": "Arabic Manuscript Page From Muhammad al-Khwarizmi’s Kitab al-Jabr With Geometric Squares; Finely Engraved Islamic Brass Planispheric Astrolabe; Illustrated Page of Surgical Tools From Al-Zahrawi’s Medical Encyclopedia; 1224 Baghdad Manuscript Painting of Doctors & Pharmacists Mixing Herbal Medicines",
        "keyFigure": "Muhammad ibn Musa al-Khwarizmi",
        "figureRole": "House of Wisdom Mathematician, Astronomer & \"Father of Algebra\"",
        "vocabulary": [
          "Algebra",
          "Algorithm",
          "Astrolabe",
          "Camera Obscura",
          "Bimaristan"
        ]
      },
      {
        "num": 4,
        "title": "Silk Road Caravans, Dhows & Viking Dirhams — How Far Did Baghdad's Traders Reach? (c. AD 850–1000)",
        "enquiryQuestion": "How did land caravans and sea dhows make Baghdad a trading superpower, and how did Islamic coins reach Britain?",
        "disciplinaryFocus": "Consequence, Trade & Global Connections",
        "sources": "Painted Arab Dhow Ship Sailing the Indian Ocean; Abbasid Silver Dirham Coin Stamped with Kufic Arabic Script; Fragrant Cardamom, Star Anise, Mace & Cumin Traded into Baghdad’s Bazaars; Carved Early Islamic Cut-Glass Perfume Flask",
        "keyFigure": "Fatima al-Fihri & Mariam al-Asturlabi",
        "figureRole": "Pioneering Female Patron of Learning & Master Maker of Brass Astrolabes",
        "vocabulary": [
          "Bazaar",
          "Caravanserai",
          "Dhow",
          "Sakk",
          "Dirham"
        ]
      },
      {
        "num": 5,
        "title": "Geometric Tilework, Calligraphy & Chess — What Was Everyday Life Like in Baghdad c. AD 900?",
        "enquiryQuestion": "How did Baghdad’s families keep cool, eat, worship, create dazzling art, and relax around AD 900?",
        "disciplinaryFocus": "Similarity, Difference & Cultural Life",
        "sources": "9th-Century Abbasid Cobalt-Blue-on-White Glazed Ceramic Bowl; 10th-Century White Ceramic Bowl Ringed with Kufic Arabic Calligraphy; Woven Islamic Silk Brocade Textile with Interlocking Geometric Stars; Complete 32-Piece Glazed Ceramic Shatranj Chess Set",
        "keyFigure": "Ibn al-Haytham",
        "figureRole": "Physicist, Astronomer, Pioneer of Optics & Champion of the Scientific Method",
        "vocabulary": [
          "Windcatcher",
          "Hammam",
          "Geometric",
          "Arabesque",
          "Calligraphy"
        ]
      },
      {
        "num": 6,
        "title": "The 1258 Siege of Baghdad & Our World Today — Did the Golden Age Really Disappear? (AD 1258 & Today)",
        "enquiryQuestion": "Why did Baghdad fall in 1258, how did Golden Age ideas survive, and how do they shape our lives today?",
        "disciplinaryFocus": "Causation, Consequence & Lasting Legacy",
        "sources": "Counterweight Siege Trebuchet Hurling Stones at Brick Walls; Medieval Stone Bridge & Walled City of Toledo in Spain; Rare Medieval Islamic Brass Spherical Astrolabe; Medieval Arabic Scientific Diagram of the Human Eye & Optic Nerves",
        "keyFigure": "Al-Razi & Al-Zahrawi",
        "figureRole": "Chief Baghdad Hospital Physician & Pioneering Surgeon of Al-Andalus",
        "vocabulary": [
          "Siege",
          "Trebuchet",
          "Al-Andalus",
          "Renaissance",
          "Legacy"
        ]
      }
    ]
  },
  "ks2_maya_civilisation": {
    "unitId": "ks2_maya_civilisation",
    "yearGroup": "Key Stage 2",
    "keyStage": "KS2",
    "title": "The Ancient Maya — Rainforest Cities, Calendar Maths, Cacao & Pok-ta-Pok (c. 2000 BC–AD 1500)",
    "subtitle": "Rainforest Cenotes & Maize, Step-Pyramids & Pakal at Palenque, Glyphs, Codices & Number Zero, Tortillas, Cacao & Pok-ta-Pok, Maize Gods & Chichén Itzá, and AD 900 Mystery & Living Maya",
    "overarchingEnquiry": "How did the Maya build dazzling stone cities, writing, and astronomy in the rainforest without metal tools or wheels?",
    "textbookPdf": "/pdfs/ks2_maya_civilisation_textbook.pdf",
    "sowPdf": "/pdfs/ks2_maya_civilisation_scheme_of_work.pdf",
    "workbookPdf": "/pdfs/ks2_maya_civilisation_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Cities in the Rainforest — How Did the Maya Build Thriving Cities in Mesoamerica? (c. 2000 BC–AD 600)",
        "enquiryQuestion": "How did the Maya build thriving stone cities in Mesoamerica without metal tools or wheels?",
        "disciplinaryFocus": "Chronology, Geography & Contrast With Britain c. AD 900",
        "sources": "Multi-Coloured Mesoamerican Maize Cobs; Botanical Diagram of Three Sisters Companion Planting; Traditional Yucatec Maya Limestone and Palm-Thatch Family House; Emerald-Green Resplendent Quetzal of the Cloud Forests",
        "keyFigure": "King K'inich Janaab' Pakal of Palenque",
        "figureRole": "K'uhul Ajaw of Palenque & Builder of the Temple of the Inscriptions",
        "vocabulary": [
          "Mesoamerica",
          "Obsidian",
          "Cenote",
          "Chultun",
          "Maize"
        ]
      },
      {
        "num": 2,
        "title": "Step Pyramids & Jade Kings — How Were Rival Maya City-States Ruled? (c. AD 250–900)",
        "enquiryQuestion": "Were the Classic Maya ruled as one empire, and what reveals the power of their kings and queens?",
        "disciplinaryFocus": "Similarity, Difference & Archaeological Evidence",
        "sources": "Green Jade Mosaic Funerary Mask of King Pakal; Carved and Painted Limestone Relief of an Enthroned Maya Ajaw; Painted Royal Court Murals at Bonampak; Classic Maya Clay Figurine of an Ornate Noble from Jaina Island",
        "keyFigure": "Lady Six Sky & Royal Maya Queens",
        "figureRole": "Warrior-Queen Regents, Dynasty Builders & Sacred Ceremony Leaders",
        "vocabulary": [
          "City-state",
          "Ajaw",
          "Corbelled vault",
          "Jade",
          "Stelae"
        ]
      },
      {
        "num": 3,
        "title": "Glyphs, Bark-Paper Books & Zero — Why Were Maya Scribes & Astronomers So Brilliant? (c. AD 300–900)",
        "enquiryQuestion": "Why do historians celebrate Maya scribes, mathematicians, and astronomers as world pioneers?",
        "disciplinaryFocus": "Significance & History of Maths and Writing",
        "sources": "Painted Fig-Bark Page from the Dresden Codex Showing Maya Numbers; Twelve Carved Limestone Hieroglyphic Blocks from Palenque; Accordion-Folded Fig-Bark Pages of the Madrid Codex; Classic Maya Painted Cylinder Vase With Rim Band of Glyphs",
        "keyFigure": "Jasaw Chan K'awiil I of Tikal",
        "figureRole": "Restorer of Tikal’s Power & Patron of the Great Plaza Pyramids",
        "vocabulary": [
          "Glyphs",
          "Codices",
          "Base-20",
          "El Caracol",
          "Tzolk'in"
        ]
      },
      {
        "num": 4,
        "title": "Maize Tortillas, Frothy Cacao & Pok-ta-Pok — What Was Everyday Maya Life Like? (c. AD 600–900)",
        "enquiryQuestion": "What did Classic Maya people eat, trade, and play in everyday life between AD 600 and 900?",
        "disciplinaryFocus": "Everyday Life, Trade & Material Culture",
        "sources": "Sliced Ripe Cacao Pods & Valuable Chocolate Beans; Classic Maya Cylindrical Cacao Drinking Vessel; Giant Carved Stone Pok-ta-Pok Ring at Chichén Itzá; Classic Maya Terracotta Figurine of a Pok-ta-Pok Ballplayer",
        "keyFigure": "Classic Maya Scribes & Astronomers",
        "figureRole": "Keepers of Glyphs, Base-20 Zero, Bark-Paper Codices & Star Tables",
        "vocabulary": [
          "Metate",
          "Cacao",
          "Obsidian",
          "Jade",
          "Pok-ta-Pok"
        ]
      },
      {
        "num": 5,
        "title": "Maize Gods, Rain Caves & Chichén Itzá — How Did Maya Beliefs Shape Their World? (c. AD 600–1200)",
        "enquiryQuestion": "What did the Maya believe about creation and the gods, and how did beliefs shape Chichén Itzá?",
        "disciplinaryFocus": "Beliefs, Architecture & Cultural Meaning",
        "sources": "Carved Greenstone Ceremonial Ballgame Yoke Showing the Maize God; Tall Terracotta God-Effigy Incense Burner from Palenque; Carved Green Jade Royal Chest Plaque of an Enthroned Ruler; Maya Ceramic Ceremonial Figure Painted with Vibrant \"Maya Blue\"",
        "keyFigure": "Frederick Catherwood & Maya Rediscovery",
        "figureRole": "London-Born Architect-Artist Who Introduced Maya Cities to the Wider World",
        "vocabulary": [
          "Popol Vuh",
          "Xibalba",
          "Chaac",
          "Kukulkan",
          "Equinox"
        ]
      },
      {
        "num": 6,
        "title": "The AD 900 Mystery & Living Maya Today — Did the Maya Really Vanish? (c. AD 800–Present)",
        "enquiryQuestion": "Why were southern Maya cities abandoned around AD 900, and why is the \"vanished Maya\" story a myth?",
        "disciplinaryFocus": "Multi-Causal Explanation & Challenging Misconceptions",
        "sources": "Flaked Volcanic Obsidian Blades & Ceremonial Flint Eccentrics; Towering Temple I (Temple of the Great Jaguar) at Tikal; Living Maya Woman Weaving on a Backstrap Loom in Guatemala; Hand-Dyed Rainbow Weaving Threads at Chichicastenango Maya Market",
        "keyFigure": "Living Maya Weavers, Farmers & Scholars Today",
        "figureRole": "Contemporary Guardians of Mayan Languages, Maize Farming, Weaving & History",
        "vocabulary": [
          "Drought",
          "Deforestation",
          "Multi-causal",
          "Postclassic",
          "Huipil"
        ]
      }
    ]
  },
  "ks2_crime_and_punishment": {
    "unitId": "ks2_crime_and_punishment",
    "yearGroup": "Key Stage 2",
    "keyStage": "KS2",
    "title": "Crime & Punishment Through Time — Roman Courts to Modern Forensics (AD 43–Present)",
    "subtitle": "Roman Twelve Tables & Bath Curse Tablets, Saxon Tithings, Wergild & Ordeals, Norman Forest Laws, Henry II’s Juries & Magna Carta, Tudor Vagrants, 1605 Plot & Witch Trials, Smugglers, Highwaymen & Bloody Code, and 1829 Peelers, Prisons & 1984 DNA",
    "overarchingEnquiry": "How and why have crimes, policing, trials, and punishments changed across 2,000 years of British history?",
    "textbookPdf": "/pdfs/ks2_crime_and_punishment_textbook.pdf",
    "sowPdf": "/pdfs/ks2_crime_and_punishment_scheme_of_work.pdf",
    "workbookPdf": "/pdfs/ks2_crime_and_punishment_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Roman Law, Twelve Tables and Bath Curse Tablets (AD 43–410)",
        "enquiryQuestion": "How did the Romans catch thieves and judge crimes in Britain without a police force?",
        "disciplinaryFocus": "Evidence, Change & Social Rank in Roman Britain",
        "sources": "Folded Roman Lead Curse Tablet From Aquae Sulis (Bath); Roman Bronze Steelyard Balance Beam; Roman Legionary Amphitheatre at Caerleon",
        "keyFigure": "Magistrates & Citizens of Aquae Sulis",
        "figureRole": "Keepers of Written Roman Basilica Law & Votive Curse Pleas",
        "vocabulary": [
          "Twelve Tables",
          "Magistrate",
          "Vigiles",
          "Aquae Sulis",
          "Curse Tablet"
        ]
      },
      {
        "num": 2,
        "title": "Anglo-Saxon Tithings, Wergild and Trial by Ordeal (AD 410–1066)",
        "enquiryQuestion": "Were Anglo-Saxon laws fair community rules or painful superstitions?",
        "disciplinaryFocus": "Community Justice, Compensation & Belief",
        "sources": "Old English Royal Law Code in Textus Roffensis; Medieval Illumination of Sounding a Horn Alarm; Cold-Water Ordeal Woodcut (1584)",
        "keyFigure": "King Alfred the Great",
        "figureRole": "Compiler of the Written Old English Law Code (Domboc)",
        "vocabulary": [
          "Tithing",
          "Hue and Cry",
          "Wergild",
          "Hundred Court",
          "Trial by Ordeal"
        ]
      },
      {
        "num": 3,
        "title": "Norman Forest Laws, Sanctuary and Royal Courts (1066–1485)",
        "enquiryQuestion": "How did Norman kings and medieval royal judges change English justice after 1066?",
        "disciplinaryFocus": "Continuity & Change Across 1066",
        "sources": "Bronze Lion-Head Sanctuary Knocker on Durham Cathedral; Original 1215 Sheepskin Exemplar of Magna Carta; Wooden Street Pillory Engraving",
        "keyFigure": "King Henry II",
        "figureRole": "Architect of English Common Law & Twelve-Person Juries",
        "vocabulary": [
          "Forest Laws",
          "Poaching",
          "Common Law",
          "Magna Carta",
          "Sanctuary"
        ]
      },
      {
        "num": 4,
        "title": "Tudor Vagrants, High Treason and Witchcraft Trials (1485–1700)",
        "enquiryQuestion": "Why did Tudor and Stuart rulers fear vagrants, plotters, and accused witches so fiercely?",
        "disciplinaryFocus": "Causation, Fear & Changing Attitudes",
        "sources": "Elizabethan Woodcut of Vagabonds Whipped Behind a Cart (1567); Guy Fawkes’s Sheet-Iron Dark Lantern (1605); Matthew Hopkins Woodcut (1647)",
        "keyFigure": "Guy Fawkes & the 1605 Conspirators",
        "figureRole": "Gunpowder Plotters Caught Guarding 36 Barrels Beneath Parliament",
        "vocabulary": [
          "Vagrant",
          "Poor Law",
          "High Treason",
          "Ducking Stool",
          "Superstition"
        ]
      },
      {
        "num": 5,
        "title": "Smugglers, Highwaymen and The Bloody Code (1700–1820)",
        "enquiryQuestion": "Why did Britain pass over 200 death-penalty laws—and why did juries stop using them?",
        "disciplinaryFocus": "Cause, Consequence & Unintended Outcomes",
        "sources": "Eighteenth-Century Flintlock Horse Pistol; Newgate Prison Gatehouse Engraving; Transported Tasmanian Convict Bill Thompson in Leg Irons",
        "keyFigure": "Elizabeth Fry",
        "figureRole": "Quaker Prison Reformer Who Pioneered Rehabilitation at Newgate",
        "vocabulary": [
          "Smuggling",
          "Highwayman",
          "Bloody Code",
          "Transportation",
          "Rehabilitation"
        ]
      },
      {
        "num": 6,
        "title": "Peel’s 1829 Bobbies, Victorian Prisons and Forensics (1829–Present)",
        "enquiryQuestion": "How have uniformed police, prison reform, and forensic science transformed justice since 1829?",
        "disciplinaryFocus": "Synoptic Change, Prevention & Science",
        "sources": "Painted 19th-Century Wooden Police Truncheons & Rattle; Brixton Prison Tread-Mill Engraving (1822); Modern Forensic DNA Profiling Tank",
        "keyFigure": "Sir Robert Peel & Professor Sir Alec Jeffreys",
        "figureRole": "Founder of the 1829 Metropolitan Police & Discoverer of 1984 DNA Profiling",
        "vocabulary": [
          "Peelers",
          "Policing by Consent",
          "Separate System",
          "Forensics",
          "DNA Profiling"
        ]
      }
    ]
  },
  "ks2_kingdom_of_benin": {
    "unitId": "ks2_kingdom_of_benin",
    "yearGroup": "Key Stage 2",
    "keyStage": "KS2",
    "title": "The Kingdom of Benin — Rainforest Earthworks, Royal Oba Court & Master Bronzes (c. AD 900–1897)",
    "subtitle": "Ogiso Kings & 16,000 km Iya Earthworks, Oba Ewuare’s Golden City, Igun Street Lost-Wax Brass Plaques, Queen Mother Idia & Igue Court Life, Portuguese Manilla Trade & Olfert Dapper, and 1897 Invasion & Modern Restitution",
    "overarchingEnquiry": "How did the rainforest Kingdom of Benin build giant earthworks, a sacred royal court, and world-famous brass sculptures?",
    "textbookPdf": "/pdfs/ks2_kingdom_of_benin_textbook.pdf",
    "sowPdf": "/pdfs/ks2_kingdom_of_benin_scheme_of_work.pdf",
    "workbookPdf": "/pdfs/ks2_kingdom_of_benin_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Rainforest Kingdom — Ogiso Rulers, Red-Earth Walls and Anglo-Saxon Contrast (c. AD 900–1180)",
        "enquiryQuestion": "How did Edo communities build a vast rainforest kingdom by AD 900?",
        "disciplinaryFocus": "Similarity, Contrast and Early State Building",
        "sources": "Source A: Sculpted Terracotta Head From Benin City’s Brass-Casters’ Quarter; Source B: Pair of Ceremonial Leaf-Shaped Iron Eben Swords From Benin; Source C: Freshly Harvested Bunches of West African Oil-Palm Fruit",
        "keyFigure": "Oba Ewuare the Great (r. c. AD 1440–1473)",
        "figureRole": "Warrior-Rebuilder of Golden Benin City, Nine Fortified Gates and Royal Craft Guilds",
        "vocabulary": [
          "Edo",
          "Ogiso",
          "Iya",
          "Laterite",
          "Palm Oil"
        ]
      },
      {
        "num": 2,
        "title": "From Ogiso to Oba — Ewuare the Great and Golden Benin City (c. AD 1180–1500)",
        "enquiryQuestion": "How did Oba Ewuare the Great turn Benin City into a golden capital?",
        "disciplinaryFocus": "Cause, Consequence and Urban Planning",
        "sources": "Source A: Royal Benin Brass Plaque of a Court Leader, Guards and Horn-Blower; Source B: Cast Brass Statue of a Royal Benin Court Horn-Blower (c. 1550–1680); Source C: Panoramic Architectural Drawing of Benin City’s Straight Avenues (1897)",
        "keyFigure": "Queen Mother (Iyoba) Idia (c. AD 1500–1550)",
        "figureRole": "Wise Political Strategist, Military Supporter and First Crowned Queen Mother of Benin",
        "vocabulary": [
          "Oba",
          "Ife",
          "Dynasty",
          "Coral Beads",
          "Guild"
        ]
      },
      {
        "num": 3,
        "title": "Lost-Wax Masterpieces — Igun Street Brass-Casters, Ivory and Coral (c. AD 1400–1700)",
        "enquiryQuestion": "How did Igun Street artists cast brass plaques to record Benin’s history?",
        "disciplinaryFocus": "Technology, Craftsmanship and Visual Evidence",
        "sources": "Source A: Benin Brass Pillar Plaque of a Court Official Holding a Tribute Box; Source B: Lost-Wax Cast Brass Cockerel (Okpa) for a Queen Mother’s Altar; Source C: Royal Benin Double-Cylinder Carved Ivory Armlet (18th Century)",
        "keyFigure": "Oba Esigie (r. c. AD 1504–1550)",
        "figureRole": "Diplomat-King Who Expanded Portuguese Trade, Lisbon Embassies and Lost-Wax Art",
        "vocabulary": [
          "Benin Bronzes",
          "Brass",
          "Igun Street",
          "Lost-Wax Casting",
          "Crucible"
        ]
      },
      {
        "num": 4,
        "title": "Sacred Court Rituals — The Oba, Queen Mother Idia and Everyday Edo Life (c. AD 1500–1700)",
        "enquiryQuestion": "What was life like inside the Oba’s court and Edo rainforest villages?",
        "disciplinaryFocus": "Beliefs, Female Leadership and Everyday Life",
        "sources": "Source A: Sixteenth-Century Carved Ivory Pendant Mask of Queen Mother Idia; Source B: Royal Benin Cast Brass Leopard With Raised Ring Spots; Source C: Quadrangular Cast Brass Altar Bell (Eroro) With Human Face",
        "keyFigure": "The Royal Brass-Casters’ Guild of Igun Street (Igun Eronmwon)",
        "figureRole": "Hereditary Master Sculptors of Benin’s Lost-Wax Brass Plaques, Heads and Leopards",
        "vocabulary": [
          "Iyoba",
          "Olokun",
          "Mudfish",
          "Igue Festival",
          "Ancestral Altar"
        ]
      },
      {
        "num": 5,
        "title": "Global Traders — Brass Manillas, Cowrie Shells and European Visitors (c. AD 1485–1850)",
        "enquiryQuestion": "Why were European visitors so amazed by Benin’s trade and wide streets?",
        "disciplinaryFocus": "Global Connections and Historical Interpretations",
        "sources": "Source A: Benin Brass Plaque of Two Portuguese Merchants Holding Manillas; Source B: Edo-Portuguese Carved Ivory Saltcellar for Export Trade (c. 1525–1600); Source C: Copperplate Engraving From Olfert Dapper’s Description of Africa (1668)",
        "keyFigure": "Oba Ovonramwen Nogbaisi (r. AD 1888–1914)",
        "figureRole": "Defender of Benin’s Sovereignty During the February 1897 British Invasion",
        "vocabulary": [
          "Gwato Port",
          "Ambassador",
          "Manillas",
          "Cowrie Shells",
          "Olfert Dapper"
        ]
      },
      {
        "num": 6,
        "title": "1897 British Invasion, Looted Bronzes and Living Edo Heritage Today (1897–Present)",
        "enquiryQuestion": "Why did Britain invade Benin in 1897, and should looted bronzes return?",
        "disciplinaryFocus": "Consequence, Ethics and Living Heritage",
        "sources": "Source A: British Expedition Officers Seated Amidst Seized Benin Bronzes (Feb 1897); Source B: Eyewitness Photograph of Burning Compounds in Benin City (February 1897); Source C: Contemporary Igun Street Brass Plaque Celebrating Returned Regalia (2021)",
        "keyFigure": "Oba Ewuare II and Living Edo Restitution Champions (2016–Present)",
        "figureRole": "Fortieth Oba of Benin Leading Living Edo Culture and Welcoming Returned Bronzes",
        "vocabulary": [
          "Oba Ovonramwen",
          "1897 Benin Raid",
          "Looting",
          "Restitution",
          "Oba Ewuare II"
        ]
      }
    ]
  },
  "ks2_victorian_britain": {
    "unitId": "ks2_victorian_britain",
    "yearGroup": "Key Stage 2",
    "keyStage": "KS2",
    "title": "Victorian Britain — Steam Railways, Factories, Workhouses & Classrooms (1837–1901)",
    "subtitle": "Queen Victoria, Brunel’s Railways & 1840 Penny Black, Cotton Mills & Coal-Mine Children, Union Workhouses, Shaftesbury & Dr Barnardo, Board Schools & Welsh Slates, 1851 Crystal Palace, Seacole & Lovelace, and Seaside Holidays & Legacy",
    "overarchingEnquiry": "How did steam power, factory reform, compulsory schools, and new inventions transform childhood and daily life under Queen Victoria?",
    "textbookPdf": "/pdfs/ks2_victorian_britain_textbook.pdf",
    "sowPdf": "/pdfs/ks2_victorian_britain_scheme_of_work.pdf",
    "workbookPdf": "/pdfs/ks2_victorian_britain_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Young Queen Victoria, Steam Railways and Shrinking Britain (1837–1860)",
        "enquiryQuestion": "How did steam railways and penny post shrink Queen Victoria’s Britain?",
        "disciplinaryFocus": "Cause, Consequence and Technological Change",
        "sources": "Source A: George and Robert Stephenson’s Steam Locomotive Rocket (Science Museum, London); Source B: Sheet of 1840 \"Penny Black\" Postage Stamps Bearing Young Queen Victoria’s Profile; Source C: Surviving Red Cast-Iron Victorian Pillar Box Stamped \"V.R.\" (Victoria Regina)",
        "keyFigure": "Queen Victoria (1819–1901)",
        "figureRole": "Constitutional Monarch Whose Reign Saw Steam, Reform and Modern Britain Emerge",
        "vocabulary": [
          "Locomotive",
          "Railway Mania",
          "Railway Time",
          "Penny Black",
          "Constitutional Monarch"
        ]
      },
      {
        "num": 2,
        "title": "Chimneys, Cotton Mills and Children Underground (1837–1850)",
        "enquiryQuestion": "Why was factory and coal-mine work so dangerous for Victorian children?",
        "disciplinaryFocus": "Historical Empathy and Primary Testimony",
        "sources": "Source A: Thomas Allom’s Engraving of a Lancashire Power-Loom Weaving Shed (1835); Source B: Official Royal Commission Woodcut of Child \"Hurriers\" Hauling a Coal Tub (1842); Source C: Sir Humphry Davy’s Wire-Gauze Miner’s Safety Lamps (Science Museum, London)",
        "keyFigure": "Isambard Kingdom Brunel (1806–1859)",
        "figureRole": "Master Victorian Engineer of Railways, Bridges, Tunnels and Iron Ocean Steamships",
        "vocabulary": [
          "Cottonopolis",
          "Piecer",
          "Scavenger",
          "Trapper",
          "Hurrier"
        ]
      },
      {
        "num": 3,
        "title": "Workhouses, Ragged Schools and Champions of Reform (1834–1880)",
        "enquiryQuestion": "How did Victorian reformers rescue children from workhouses, pits, and streets?",
        "disciplinaryFocus": "Social Reform, Law and Significance",
        "sources": "Source A: George Cruikshank’s Etching \"Oliver Asking for More\" in Oliver Twist (1838); Source B: Archival Photograph of Rescued Children Outside a Dr Barnardo’s Home; Source C: Nineteenth-Century Engraving of a Whitechapel Ragged School in East London",
        "keyFigure": "Anthony Ashley-Cooper, 7th Earl of Shaftesbury (1801–1885)",
        "figureRole": "Parliamentary Champion of Child Miners, Mill Workers, Chimney Sweeps and Ragged Schools",
        "vocabulary": [
          "Workhouse",
          "Gruel",
          "Oakum",
          "Factory Inspector",
          "Ragged School"
        ]
      },
      {
        "num": 4,
        "title": "Inside a Victorian Classroom — Slates, Drill and the 1870 School Act (1870–1901)",
        "enquiryQuestion": "What was daily life really like inside a strict Victorian classroom?",
        "disciplinaryFocus": "Similarity and Difference Across Everyday Childhood",
        "sources": "Source A: Wooden-Framed Victorian Classroom Writing Slate (c. 1890–1900); Source B: Class Photograph of Pupils at Orange Street Board School, Southwark, London (1894); Source C: Wooden-Framed Ten-Wire Classroom Counting Abacus",
        "keyFigure": "Dr Thomas John Barnardo (1845–1905)",
        "figureRole": "Founder of Free East End Ragged Schools and Homes for Destitute Children",
        "vocabulary": [
          "Board School",
          "Three Rs",
          "Copperplate",
          "Dunce’s Cap",
          "Drill"
        ]
      },
      {
        "num": 5,
        "title": "Workshop of the World — The 1851 Crystal Palace and Dazzling Inventions (1851–1901)",
        "enquiryQuestion": "Why did the 1851 Crystal Palace and new inventions amaze the world?",
        "disciplinaryFocus": "Significance and Scientific Innovation",
        "sources": "Source A: Colour Lithograph of the Great Exhibition Transept Inside the Crystal Palace (1851); Source B: Nineteenth-Century Carbon-Filament Incandescent Lightbulb and Brass Socket; Source C: Single-Needle Victorian Railway Electric Telegraph Instrument",
        "keyFigure": "Mary Seacole (1805–1881)",
        "figureRole": "Jamaican-Scottish Nurse, Herbal Healer and Founder of the Crimean British Hotel",
        "vocabulary": [
          "Crystal Palace",
          "Workshop of the World",
          "Electric Telegraph",
          "Incandescent Bulb",
          "Algorithm"
        ]
      },
      {
        "num": 6,
        "title": "Rich and Poor Homes, Seaside Holidays and Victoria’s 63-Year Legacy (1850–1901)",
        "enquiryQuestion": "How much had daily life changed across Britain by January 1901?",
        "disciplinaryFocus": "Synoptic Change, Continuity and Social Contrast",
        "sources": "Source A: High-Wheeled Victorian \"Penny-Farthing\" Bicycle (Coventry Transport Museum); Source B: Photograph of the Royal Engineers Team at the First FA Cup Final (1872); Source C: Silver Half-Crown Coin Struck for Queen Victoria’s Jubilee (1887)",
        "keyFigure": "Ada Lovelace (1815–1852)",
        "figureRole": "Victorian Mathematician Who Published the World’s First Computer Algorithm (1843)",
        "vocabulary": [
          "Back-to-Back Houses",
          "Bank Holidays",
          "Bathing Machine",
          "Penny-Farthing",
          "Diamond Jubilee"
        ]
      }
    ]
  },
  "ks2_local_history_detective": {
    "unitId": "ks2_local_history_detective",
    "yearGroup": "Key Stage 2",
    "keyStage": "KS2",
    "title": "History on Our Doorstep — Local History Detective Toolkit (Roman Towns to Living Memory)",
    "subtitle": "Roman, Saxon & Viking Place-Names & 1880s OS Maps, Tudor-to-Victorian High Street Architecture & V.R. Postboxes, 1881 Census & School Logbooks, Canals, Mills & Stations, CWGC War Memorials, and Oral History & Heritage Trails",
    "overarchingEnquiry": "How can maps, buildings, archives, memorials, and living memories unlock the history on our own doorstep?",
    "textbookPdf": "/pdfs/ks2_local_history_detective_textbook.pdf",
    "sowPdf": "/pdfs/ks2_local_history_detective_scheme_of_work.pdf",
    "workbookPdf": "/pdfs/ks2_local_history_detective_pupil_workbook.pdf",
    "enquiries": [
      {
        "num": 1,
        "title": "Secret Code in Place-Names and Old Ordnance Survey Maps",
        "enquiryQuestion": "How do place-names and old maps unlock secret history on our doorstep?",
        "disciplinaryFocus": "Chronology, Etymology and Cartographic Comparison",
        "sources": "Source A: Large-Scale 1880s Ordnance Survey Town Plan of Gloucester; Source B: Carved Ordnance Survey Benchmark Arrow Cut Into Stonework; Source C: Great and Little Domesday Books (1086 Survey of England)",
        "keyFigure": "King William I and the 1086 Domesday Commissioners",
        "figureRole": "Creators of the 1086 Domesday Book Recording Over 13,000 English Towns and Villages",
        "vocabulary": [
          "Castra",
          "Domesday Book",
          "Ordnance Survey",
          "Benchmark",
          "Trig Pillar"
        ]
      },
      {
        "num": 2,
        "title": "Reading Buildings on the High Street — Timber, Brick and Royal Cyphers",
        "enquiryQuestion": "How can timber frames, brickwork, and postboxes date a British street?",
        "disciplinaryFocus": "Architectural Observation and Material Culture",
        "sources": "Source A: Hexagonal Victorian \"V.R.\" Penfold Cast-Iron Pillar Postbox; Source B: Carved Stone Building Datestone (\"Mechanics Institute 1874\"); Source C: Faded Painted Brick \"Ghost Sign\" (\"Consumers Teas Always Please\")",
        "keyFigure": "Major-General William Roy (1726–1790)",
        "figureRole": "Scottish Military Surveyor Whose Precision Triangulation Founded Britain’s Ordnance Survey",
        "vocabulary": [
          "Jetty",
          "Sash Window",
          "Royal Cypher",
          "Datestone",
          "Ghost Sign"
        ]
      },
      {
        "num": 3,
        "title": "Voices From Number 12 — Censuses, Parish Books and School Logbooks",
        "enquiryQuestion": "What can censuses, parish books, and school logbooks reveal about past families?",
        "disciplinaryFocus": "Archival Social History and Record Linkage",
        "sources": "Source A: Handwritten 1881 Census Enumerator Page (Thistle Grove Lane, Chelsea); Source B: Handwritten 1863 Parish Baptism Register Entry; Source C: Carved 1728 English Churchyard Headstone of Robert and Mary May",
        "keyFigure": "Dr William Farr (1807–1883)",
        "figureRole": "Victorian Census Pioneer Who Helped Shape Britain’s Every-Ten-Year Household Schedules",
        "vocabulary": [
          "Census",
          "Enumerator",
          "Ostler",
          "Parish Register",
          "School Logbook"
        ]
      },
      {
        "num": 4,
        "title": "How Our Town Earned Its Living — Farms, Canals, Mills and Stations",
        "enquiryQuestion": "How do street names, canals, mills, and stations show past local work?",
        "disciplinaryFocus": "Economic & Transport Fieldwork Across Britain",
        "sources": "Source A: Carved Turnpike Stone Milestone and Horse Trough; Source B: Narrowboat Passing Through Wooden Canal Lock Gates; Source C: Historic Cast-Iron British Street Signs (\"Broad St\" and \"Narrow Lane — No Coaches\")",
        "keyFigure": "Octavia Hill (1838–1912)",
        "figureRole": "Victorian Housing Reformer and Co-Founder of the National Trust Saving Heritage and Green Spaces",
        "vocabulary": [
          "Turnpike",
          "Milestone",
          "Canal Lock",
          "Aqueduct",
          "Branch Line"
        ]
      },
      {
        "num": 5,
        "title": "Names Carved in Stone — Local War Memorials and Commonwealth Records",
        "enquiryQuestion": "How can War Memorials and Commonwealth records trace one local soldier’s story?",
        "disciplinaryFocus": "Commemoration, Empathy and Biographical Research",
        "sources": "Source A: Parish Church 1914–1918 War Memorial Tablet (Henham, Essex); Source B: First World War Bronze Memorial Plaque (\"Dead Man’s Penny\"); Source C: Commonwealth War Graves Headstone of Private J. Graham (Manchester Regiment)",
        "keyFigure": "Major-General Sir Fabian Ware (1869–1949)",
        "figureRole": "Founder of the Commonwealth War Graves Commission Ensuring Equal Honour for Every Fallen Service Person",
        "vocabulary": [
          "War Memorial",
          "Cenotaph",
          "Portland Stone",
          "Regiment",
          "Memorial Plaque"
        ]
      },
      {
        "num": 6,
        "title": "Living Memory, Oral History and Saving Local Heritage",
        "enquiryQuestion": "How do oral history, Blue Plaques, and trails protect local heritage today?",
        "disciplinaryFocus": "Oral History Methodology and Heritage Conservation",
        "sources": "Source A: English Heritage Ceramic Blue Plaque for Octavia Hill (1838–1912); Source B: Archival c. 1900 Street Photograph (Curzon Street, Calne, Wiltshire); Source C: Portable Field Tape Recorder Used for Oral History Interviews",
        "keyFigure": "Community Archivists and Oral Historians (1947–Present)",
        "figureRole": "Guardians of Local Maps, School Logbooks, Listed Building Records and Living Spoken Memories",
        "vocabulary": [
          "Oral History",
          "Decimal Day",
          "National Trust",
          "Blue Plaque",
          "Listed Building"
        ]
      }
    ]
  }
};

export const SCHEMES_OF_WORK_DATA = {
  ...SOW_KS123,
  ...SOW_GCSE_EDEXCEL,
  ...SOW_GCSE_OTHER,
};
